import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

const count = 72;
const lifetime = 880;
const vertexShader = `
attribute float age;
uniform vec2 resolution;
uniform float clockTime;
varying float vAge;
varying float across;
void main(){
  vAge=age;
  across=position.z;
  gl_Position=vec4(position.xy/resolution*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
}`;

const fragmentShader = `
uniform float clockTime, strength, paper;
varying float vAge, across;
void main(){
  float t=vAge, d=across;
  float wave=sin(22.*t-3.*clockTime)*.055*t;
  float ion=exp(-abs(d-wave)*34.);
  float gas=exp(-13.*d*d);
  float dust=exp(-43.*pow(abs(d-.41*t-wave),2.));
  float strands=.5+.5*sin(d*86.+t*17.+sin(t*14.-clockTime)*4.);
  vec3 blue=mix(vec3(.25,.78,1.),vec3(.07,.28,.84),paper);
  vec3 gold=mix(vec3(1.,.66,.23),vec3(.9,.42,.07),paper);
  vec3 color=mix(blue,gold,smoothstep(.03,.25,d));
  color=mix(color,vec3(1.,.98,.90),ion*.94);
  float power=(ion+.46*gas+.54*dust)*(.76+.24*strands);
  gl_FragColor=vec4(color,strength*min(1.,power*1.48)*(1.-smoothstep(.23,1.,t)));
}`;

function makeTrail(){
  const trail=new THREE.BufferGeometry();
  const coords=new THREE.BufferAttribute(new Float32Array(count*6),3);
  const age=new THREE.BufferAttribute(new Float32Array(count*2),1);
  const faces:number[]=[];
  for(let i=0;i<count;i++){
    const k=i*2;
    age.setX(k,i/(count-1)); age.setX(k+1,i/(count-1));
    if(i)faces.push(k-2,k-1,k,k,k-1,k+1);
  }
  trail.setIndex(faces);
  trail.setAttribute('position',coords);
  trail.setAttribute('age',age);
  const sparks=new THREE.BufferGeometry();
  const dust=new THREE.BufferAttribute(new Float32Array(count*9),3);
  sparks.setAttribute('position',dust);
  return {trail,coords,sparks,dust};
}

export function Comet({light}:{light:boolean}){
  const {trail,coords,sparks,dust}=useMemo(makeTrail,[]);
  const history=useMemo(()=>[] as {x:number,y:number,time:number}[],[]);
  const uniforms=useMemo(()=>({
    resolution:{value:new THREE.Vector2()},clockTime:{value:0},strength:{value:0},paper:{value:0},dpr:{value:1}
  }),[]);
  useEffect(()=>{
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    function move(e:PointerEvent){
      if(e.pointerType==='touch'||reduced.matches)return;
      const time=performance.now();
      if(history.length && time-history[history.length-1].time>lifetime)history.length=0;
      history.push({x:e.clientX,y:e.clientY,time});
      if(history.length>256)history.shift();
    }
    window.addEventListener('pointermove',move);
    return ()=>window.removeEventListener('pointermove',move);
  },[history]);

  useFrame(({size,viewport})=>{
    const now=performance.now();
    const last=history[history.length-1];
    if(!last||now-last.time>=lifetime){
      uniforms.strength.value=0;
      return;
    }
    uniforms.clockTime.value=now*.001;
    uniforms.strength.value=1-THREE.MathUtils.smoothstep(now-last.time,35,lifetime);
    uniforms.paper.value=Number(light);
    uniforms.dpr.value=viewport.dpr;
    uniforms.resolution.value.set(size.width,size.height);
    let j=history.length-1, x=last.x, y=last.y, nx=0, ny=1;
    for(let i=0;i<count;i++){
      const age=i/(count-1), time=last.time-age*lifetime;
      while(j>0 && history[j].time>time)j--;
      const a=history[j], b=history[j+1]??a;
      const ratio=THREE.MathUtils.clamp((time-a.time)/Math.max(1,b.time-a.time),0,1);
      const px=a.x+(b.x-a.x)*ratio, py=a.y+(b.y-a.y)*ratio;
      const len=Math.hypot(px-x,py-y);
      if(len>.01){nx=(py-y)/len;ny=(x-px)/len}
      x=px;y=py;
      const width=10+age*36;
      coords.setXYZ(i*2,x-nx*width,y-ny*width,-1);
      coords.setXYZ(i*2+1,x+nx*width,y+ny*width,1);
      for(let k=0;k<3;k++){
        const n=i*3+k;
        const spread=Math.sin(n*72.17+now*.001)*age*31;
        dust.setXYZ(n,x+nx*spread,y+ny*spread+age*age*18,age);
      }
      if(time<a.time && i>0){
        trail.setDrawRange(0,i*6);
        sparks.setDrawRange(0,i*3);
        break;
      }
      if(i===count-1){trail.setDrawRange(0,i*6);sparks.setDrawRange(0,count*3)}
    }
    coords.needsUpdate=dust.needsUpdate=true;
  });
  return <>
    <mesh geometry={trail} frustumCulled={false} renderOrder={10}>
      <shaderMaterial args={[{uniforms,vertexShader,fragmentShader}]} depthTest={false} depthWrite={false}
        side={THREE.DoubleSide} transparent forceSinglePass/>
    </mesh>
    <points geometry={sparks} frustumCulled={false} renderOrder={11}>
      <shaderMaterial args={[{uniforms}]} transparent depthTest={false} depthWrite={false}
        vertexShader={`
          uniform vec2 resolution;
          uniform float dpr,clockTime;
          varying float opacity,head;
          void main(){
            float id=float(gl_VertexID);
            head=1.-step(.5,id);
            float twinkle=.5+.5*sin(id*73.+clockTime*5.);
            opacity=mix(.76*twinkle*(1.-position.z),1.,head);
            gl_PointSize=dpr*mix(1.+4.*twinkle,44.,head);
            gl_Position=vec4(position.xy/resolution*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
          }`}
        fragmentShader={`
          uniform float strength,paper;
          varying float opacity,head;
          void main(){
            float r=length(gl_PointCoord-.5);
            vec3 halo=mix(vec3(.44,.87,1.),vec3(.06,.26,.93),paper);
            vec3 c=mix(halo,vec3(1.,.96,.72),exp(-85.*r*r));
            gl_FragColor=vec4(c,opacity*strength*(exp(-17.*r*r)*.62+exp(-110.*r*r)));
          }`}/>
    </points>
  </>;
}
