import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

const count = 48;
const lifetime = 420;

const vertexShader = `
attribute float age;
uniform vec2 resolution;
varying float vAge;
varying float across;
void main(){
  vAge = age;
  across = position.z;
  gl_Position = vec4(position.xy / resolution * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
}`;

const fragmentShader = `
uniform float clockTime, strength, paper;
varying float vAge, across;
void main(){
  float t = vAge;
  float d = abs(across);
  // Crisp hairline ink core with a soft minimal aura
  float core = exp(-d * d * 18.);
  float aura = exp(-d * d * 3.8) * 0.34;
  float shimmer = 0.88 + 0.12 * sin(t * 24. - clockTime * 4.5);

  vec3 darkCore = mix(vec3(0.76, 0.91, 1.0), vec3(0.62, 0.56, 0.98), smoothstep(0.05, 0.85, t));
  vec3 lightCore = mix(vec3(0.14, 0.32, 0.72), vec3(0.52, 0.36, 0.68), smoothstep(0.05, 0.85, t));
  vec3 coreCol = mix(darkCore, lightCore, paper);

  vec3 accent = mix(vec3(0.98, 0.86, 0.62), vec3(0.84, 0.52, 0.18), paper);
  vec3 color = mix(coreCol, accent, smoothstep(0.3, 0.95, d) * 0.45);

  float tailFade = pow(1.0 - t, 1.55);
  float headSmooth = smoothstep(0.0, 0.04, t) * 0.85 + 0.15;
  float alpha = strength * (core * 0.62 + aura * 0.42) * shimmer * tailFade * headSmooth * mix(0.82, 0.62, paper);
  gl_FragColor = vec4(color, alpha);
}`;

function makeTrail() {
  const trail = new THREE.BufferGeometry();
  const coords = new THREE.BufferAttribute(new Float32Array(count * 6), 3);
  const age = new THREE.BufferAttribute(new Float32Array(count * 2), 1);
  const faces: number[] = [];
  for (let i = 0; i < count; i++) {
    const k = i * 2;
    const t = i / (count - 1);
    age.setX(k, t);
    age.setX(k + 1, t);
    if (i) faces.push(k - 2, k - 1, k, k, k - 1, k + 1);
  }
  trail.setIndex(faces);
  trail.setAttribute('position', coords);
  trail.setAttribute('age', age);

  // 1 subtle head glow + sparse delicate micro-sparkles along the ribbon
  const sparks = new THREE.BufferGeometry();
  const dust = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
  sparks.setAttribute('position', dust);
  return { trail, coords, sparks, dust };
}

export function Comet({ light }: { light: boolean }) {
  const { trail, coords, sparks, dust } = useMemo(makeTrail, []);
  const history = useMemo(() => [] as { x: number; y: number; time: number }[], []);
  const uniforms = useMemo(
    () => ({
      resolution: { value: new THREE.Vector2() },
      clockTime: { value: 0 },
      strength: { value: 0 },
      paper: { value: 0 },
      dpr: { value: 1 },
    }),
    []
  );

  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    function move(e: PointerEvent) {
      if (e.pointerType === 'touch' || reduced.matches) return;
      const time = performance.now();
      if (history.length && time - history[history.length - 1].time > lifetime) history.length = 0;
      history.push({ x: e.clientX, y: e.clientY, time });
      if (history.length > 160) history.shift();
    }
    function leave() {
      history.length = 0;
    }
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerleave', leave);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerleave', leave);
    };
  }, [history]);

  useFrame(({ size, viewport }) => {
    const now = performance.now();
    const last = history[history.length - 1];
    if (!last || now - last.time >= lifetime) {
      uniforms.strength.value = 0;
      return;
    }
    uniforms.clockTime.value = now * 0.001;
    uniforms.strength.value = 1 - THREE.MathUtils.smoothstep(now - last.time, 25, lifetime);
    uniforms.paper.value = Number(light);
    uniforms.dpr.value = viewport.dpr;
    uniforms.resolution.value.set(size.width, size.height);

    let j = history.length - 1;
    let x = last.x;
    let y = last.y;
    let nx = 0;
    let ny = 1;

    for (let i = 0; i < count; i++) {
      const age = i / (count - 1);
      const time = last.time - age * lifetime;
      while (j > 0 && history[j].time > time) j--;
      const a = history[j];
      const b = history[j + 1] ?? a;
      const ratio = THREE.MathUtils.clamp((time - a.time) / Math.max(1, b.time - a.time), 0, 1);
      const px = a.x + (b.x - a.x) * ratio;
      const py = a.y + (b.y - a.y) * ratio;
      const len = Math.hypot(px - x, py - y);
      if (len > 0.01) {
        nx = (py - y) / len;
        ny = (x - px) / len;
      }
      x = px;
      y = py;

      // Taper cleanly from a fine 6.5px ribbon near the cursor to a 1px hairline tip
      const width = (1 - age) * 5.5 + 1.0;
      coords.setXYZ(i * 2, x - nx * width, y - ny * width, -1);
      coords.setXYZ(i * 2 + 1, x + nx * width, y + ny * width, 1);

      // Index 0 is the subtle minimal head glow; remaining points are delicate micro-sparkles
      if (i === 0) {
        dust.setXYZ(0, x, y, 0);
      } else {
        const spread = Math.sin(i * 53.7 + now * 0.0015) * age * 11;
        dust.setXYZ(i, x + nx * spread, y + ny * spread + age * 5, age);
      }

      if (time < a.time && i > 0) {
        trail.setDrawRange(0, i * 6);
        sparks.setDrawRange(0, i);
        break;
      }
      if (i === count - 1) {
        trail.setDrawRange(0, i * 6);
        sparks.setDrawRange(0, count);
      }
    }
    coords.needsUpdate = dust.needsUpdate = true;
  });

  return (
    <>
      <mesh geometry={trail} frustumCulled={false} renderOrder={10}>
        <shaderMaterial
          args={[{ uniforms, vertexShader, fragmentShader }]}
          depthTest={false}
          depthWrite={false}
          side={THREE.DoubleSide}
          transparent
          forceSinglePass
        />
      </mesh>
      <points geometry={sparks} frustumCulled={false} renderOrder={11}>
        <shaderMaterial
          args={[{ uniforms }]}
          transparent
          depthTest={false}
          depthWrite={false}
          vertexShader={`
            uniform vec2 resolution;
            uniform float dpr, clockTime;
            varying float opacity, head;
            void main(){
              float id = float(gl_VertexID);
              head = 1.0 - step(0.5, id);
              float twinkle = 0.5 + 0.5 * sin(id * 41.0 + clockTime * 4.2);
              float sparse = step(0.45, fract(sin(id * 12.9898) * 43758.5453));
              opacity = mix(0.48 * twinkle * sparse * pow(1.0 - position.z, 1.4), 0.72, head);
              gl_PointSize = dpr * mix(1.2 + 2.0 * twinkle, 18.0, head);
              gl_Position = vec4(position.xy / resolution * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
            }`}
          fragmentShader={`
            uniform float strength, paper;
            varying float opacity, head;
            void main(){
              float r = length(gl_PointCoord - 0.5);
              vec3 halo = mix(vec3(0.56, 0.84, 1.0), vec3(0.18, 0.36, 0.78), paper);
              vec3 spark = mix(vec3(1.0, 0.93, 0.78), vec3(0.88, 0.56, 0.22), paper);
              vec3 c = mix(halo, spark, mix(0.55, exp(-45.0 * r * r) * 0.5, head));
              float shape = mix(exp(-28.0 * r * r), exp(-16.0 * r * r) * 0.55 + exp(-90.0 * r * r) * 0.65, head);
              gl_FragColor = vec4(c, opacity * strength * shape * mix(0.95, 0.72, paper));
            }`}
        />
      </points>
    </>
  );
}
