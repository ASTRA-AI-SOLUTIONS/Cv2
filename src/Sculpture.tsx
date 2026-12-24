import { useMemo, useRef, type RefObject } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { Canopy } from './Canopy';
import { Storm } from './Storm';
import { compose, ease, storyTime, workEnd } from './story';

const vertexShader=`
varying vec3 normalV, eye, local;
void main(){
  vec4 p=modelViewMatrix*vec4(position,1.);
  normalV=normalMatrix*normal;
  eye=-p.xyz;
  local=position;
  gl_Position=projectionMatrix*p;
}`;
const fragmentShader=`
uniform float time, travel, fire, gallery, room, jungle;
uniform sampler2D forest;
varying vec3 normalV,eye,local;
void main(){
  vec3 N=normalize(normalV), V=normalize(eye), R=reflect(-V,N);
  float rim=pow(1.-abs(dot(V,N)),3.);
  float a=R.y+.29*R.x+.15*sin(R.x*4.+time*.45);
  float bands=smoothstep(.64,.87,sin(10.*a))+.48*smoothstep(.54,.74,cos(17.*R.x));
  vec3 prism=.53+.47*cos(7.*a+vec3(0.,2.,4.)+time*.43);
  // Filter narrow highlight bands on the far side of the chrome rim.
  float footprint=smoothstep(.18,.9,fwidth(a));
  bands=mix(bands,.39,footprint);
  float white=pow(max(0.,sin(3.*R.x+R.z*2.+time)),8.);
  vec3 color=vec3(.062,.065,.093)+(.22+.46*prism)*bands+rim*.74+white*.67;
  float glow=smoothstep(1.29,1.96,travel);
  color=mix(color*.86+.098,color+vec3(.39,.37,.33)*(.7+bands),glow);
  if(jungle>.001){
    vec3 reflected=textureLod(forest,.5+.48*R.xy,2.5).rgb;
    color=mix(color,reflected*1.34+rim*.9+.28*white+.15*bands,jungle*.86);
  }
  color+=fire*vec3(.85,.48,.14);
  color=mix(color,(prism*.34+vec3(.26,.21,.43))*(bands+.22+.26*sin(12.*local.y+4.*local.x))+rim*.54+white*.45,max(gallery,room));
  float fresnel=pow(1.-abs(dot(N,V)),1.5);
  vec3 sky=mix(vec3(.04,.09,.18),vec3(1.,.73,.89),smoothstep(-.24,.19,R.y));
  color=mix(color,sky,.18*fresnel);
  color+=vec3(.47,.67,.96)*pow(1.-abs(R.y),18.)*.65;
  gl_FragColor=vec4(color/(1.+.17*color),1.);
}`;

// Two bevelled strokes form the initials inside the rotating seal.
function monogram(){
  const i=new THREE.Shape();
  i.moveTo(-.44,.44); i.lineTo(-.32,.44); i.lineTo(-.32,-.42);
  i.lineTo(-.44,-.42); i.closePath();
  const j=new THREE.Shape();
  j.moveTo(-.04,.44); j.lineTo(.45,.44); j.lineTo(.45,-.14);
  j.bezierCurveTo(.45,-.56,-.17,-.56,-.17,-.14);
  j.lineTo(-.17,-.06); j.lineTo(-.05,-.06); j.lineTo(-.05,-.14);
  j.bezierCurveTo(-.05,-.4,.33,-.4,.33,-.14);
  j.lineTo(.33,.32); j.lineTo(-.04,.32); j.closePath();
  const geo=new THREE.ExtrudeGeometry([i,j],{depth:.078,bevelThickness:.026,bevelSize:.018,bevelSegments:5,curveSegments:36});
  geo.center();
  return geo;
}

function Chamber({metal}:{metal:THREE.Material}){
  const cables=useMemo(()=>Array.from({length:22},(_,i)=>{
    const side=i%2?1:-1;
    const curve=new THREE.CatmullRomCurve3([
      new THREE.Vector3(side*.24,.68,-.14),
      new THREE.Vector3(side*.53,.53-i*.023,Math.sin(i)*.36),
      new THREE.Vector3(side*(.98+.12*Math.sin(i)),.43-i*.033,-.3),
      new THREE.Vector3(side*(1.28+.05*i),1.2,-.8)
    ]);
    return new THREE.TubeGeometry(curve,44,.002+i%3*.001,5,false);
  }),[]);
  return <>
    {cables.map((geometry,i)=><mesh key={i} geometry={geometry} material={metal}/>)}
    {[-1,1].map(x=>[-1,1].map(z=><mesh key={x+':'+z} position={[x*.52,.07,z*.44]} material={metal}>
      <cylinderGeometry args={[.013,.013,1.22,8]}/></mesh>))}
    {[-.5,-.46,.56,.64,.78].map((y,i)=><mesh key={i} position={[0,y,0]} material={metal}>
      <boxGeometry args={[1.17,i===4?.17:.043,1.03]}/></mesh>)}
    {[.38,.43,.49].map(r=><mesh key={r} rotation-x={Math.PI/2} position-y={-.414} material={metal}>
      <torusGeometry args={[r,.009,8,90]}/></mesh>)}
  </>;
}
export function Sculpture({container,light}:{container:RefObject<HTMLDivElement|null>,light:boolean}) {
  const forest=useLoader(THREE.TextureLoader,'/canopy.png');
  const canopy=useRef<THREE.Group>(null!);
  const seal=useRef<THREE.Group>(null!);
  const letters=useRef<THREE.Mesh>(null!);
  const column=useRef<THREE.Group>(null!);
  const chamber=useRef<THREE.Group>(null!);
  const previousPointer=useRef(new THREE.Vector2());
  const playhead=useRef(0);
  const stage=useRef<HTMLElement|null>(null);
  const u=useMemo(()=>({forest:{value:forest},...Object.fromEntries(
    'jungle closing mx my dx dy time aspect travel fire gallery room tunnel home paper base density'.split(' ').map(k=>[k,{value:0}])
  )}) as Record<string,THREE.IUniform>,[forest]);
  const metal=useMemo(()=>new THREE.ShaderMaterial({uniforms:u,vertexShader,fragmentShader}),[u]);
  const mark=useMemo(monogram,[]);
  useFrame(({viewport,size,pointer},dt)=>{
    const el=container.current;
    if(!el) return;
    stage.current ??= el.querySelector('.movie');
    if(!stage.current) return;
    const count=Number(stage.current.dataset.count);
    const end=storyTime(workEnd(count));
    const target=storyTime(el.scrollTop/el.clientHeight);
    const s=playhead.current=THREE.MathUtils.damp(playhead.current,target,12,dt);
    const t=u.time.value+=Math.min(.05,dt);
    const after=s-end;
    const h=viewport.height/2;
    const aspect=u.aspect.value=size.width/size.height;
    const mobile=size.width<760;
    if(s<end+4.7)compose(stage.current,s,count);
    u.mx.value=pointer.x*aspect;
    u.my.value=pointer.y;
    u.dx.value=(pointer.x-previousPointer.current.x)*aspect;
    u.dy.value=pointer.y-previousPointer.current.y;
    previousPointer.current.lerp(pointer,1-Math.exp(-6*dt));
    u.travel.value=s;
    u.density.value=viewport.dpr;
    u.paper.value=Number(light);
    const jungle=u.jungle.value=ease(.38,.94,s)*(1-ease(1.4,1.86,s));
    canopy.current.visible=jungle>.001;
    canopy.current.scale.setScalar(h);
    u.fire.value=ease(1.19,1.53,s)*(1-ease(1.53,1.86,s));
    u.closing.value=ease(3.14,3.61,after)*(1-ease(3.65,4.49,after));
    u.home.value=ease(2.56,3.07,after)*(1-ease(3.02,3.61,after));
    const g=u.gallery.value=ease(2.39,2.94,s)*(1-ease(.15,.95,after));
    const room=u.room.value=ease(.46,1.12,after)*(1-ease(1.56,2.,after));
    const base=u.base.value=-1.8*(1-ease(.43,1.18,after))+1.86*ease(1.53,2.04,after);
    u.tunnel.value=ease(1.65,2.09,after)*(1-ease(2.4,2.93,after));
    const zoom=ease(1.42,2.11,s);
    const exit=ease(2.32,2.84,s);
    const back=ease(2.64,3.39,after);
    seal.current.visible=exit<1||back>0&&after<4.55;
    const radius=after>2.6?.22*back:.19+(mobile?.12:.43)*zoom;
    seal.current.scale.setScalar(h*radius*Math.min(1,aspect*1.56));
    seal.current.position.set(0,h*(after>2.6?1-back+ease(3.6,4.55,after):exit*1.87),0);
    seal.current.rotation.set(.09+pointer.y*.17,
      .19*Math.sin(t*.7)+pointer.x*.27+(back>0?back*6.283:s*3.0+.78*zoom),-.13);
    // Present the same lettering on both faces, switching at the narrow edge.
    letters.current.rotation.y=Math.cos(seal.current.rotation.y)<0 ? Math.PI : 0;
    column.current.visible=g>.005;
    column.current.scale.setScalar(h*(mobile?.46:1));
    column.current.position.y=h*(2.43*(1-ease(.15,.95,after))*(-1+ease(2.37,2.93,s))+2.58*ease(.15,.97,after));
    if(column.current.visible)column.current.children.forEach((piece,i)=>{
      const y=(i-21)*.076;
      piece.position.set(.083*Math.sin(y*4.+t*.65)+.056*Math.sin(i*52.),mobile?1.55*y:y,.09*Math.cos(i*8.));
      piece.rotation.set(.36*Math.cos(i*7.+t*.35),i*.51+t*.24+s*2.6,.31*Math.sin(i*9.));
    });
    chamber.current.visible=room>.006;
    chamber.current.position.y=h*base;
    chamber.current.scale.setScalar(h*(.66+.28*ease(.67,1.4,after))*Math.min(1,aspect*1.3));
    chamber.current.rotation.y=.18*Math.sin(t*.43)+pointer.x*.14;
  });
  return <>
    <Storm u={u} light={light}/>
    <group ref={canopy}><Canopy u={u}/></group>
    <group ref={seal}>
      <mesh material={metal}><torusGeometry args={[1,.061,64,288]}/></mesh>
      <mesh material={metal} position-z={-.05}><torusGeometry args={[.86,.013,20,192]}/></mesh>
      <mesh ref={letters} geometry={mark} material={metal}/>
    </group>
    <group ref={column}>
      {Array.from({length:43},(_,i)=><mesh key={i} material={metal}
        scale={[.22+.084*Math.cos(i*7.),.105,.18+.07*Math.sin(i)]}>
        <icosahedronGeometry args={[1,0]}/>
      </mesh>)}
    </group>
    <group ref={chamber}><Chamber metal={metal}/></group>
  </>;
}
