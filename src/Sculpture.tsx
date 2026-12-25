import { useMemo, useRef, type RefObject } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { Canopy } from './Canopy';
import { Storm } from './Storm';
import { compose, ease, workEnd } from './story';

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
uniform float time, travel, fire, gallery, jungle;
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
    color=mix(color,reflected*1.34+rim*.9+.28*white+.15*bands,jungle*.39);
  }
  color+=fire*vec3(.85,.48,.14);
  color=mix(color,(prism*.34+vec3(.26,.21,.43))*(bands+.22+.26*sin(12.*local.y+4.*local.x))+rim*.54+white*.45,gallery);
  float fresnel=pow(1.-abs(dot(N,V)),1.5);
  vec3 sky=mix(vec3(.04,.09,.18),vec3(1.,.73,.89),smoothstep(-.24,.19,R.y));
  color=mix(color,sky,.18*fresnel);
  color+=vec3(.47,.67,.96)*pow(1.-abs(R.y),18.)*.65;
  gl_FragColor=vec4(color/(1.+.17*color),1.);
}`;

export function Sculpture({container,light}:{container:RefObject<HTMLDivElement|null>,light:boolean}) {
  const forest=useLoader(THREE.TextureLoader,'/canopy.png');
  const canopy=useRef<THREE.Group>(null!);
  const column=useRef<THREE.Group>(null!);
  const playhead=useRef(0);
  const effectLevel=useRef(0);
  const u=useMemo(()=>({forest:{value:forest},...Object.fromEntries(
    'jungle mx my time aspect travel fire gallery paper density'.split(' ').map(k=>[k,{value:0}])
  )}) as Record<string,THREE.IUniform>,[forest]);
  const metal=useMemo(()=>new THREE.ShaderMaterial({uniforms:u,vertexShader,fragmentShader}),[u]);
  useFrame(({viewport,size,pointer},dt)=>{
    const el=container.current;
    if(!el) return;
    const t=u.time.value+=Math.min(.05,dt);
    const h=viewport.height/2;
    const aspect=u.aspect.value=size.width/size.height;
    const mobile=size.width<760;
    const ch=Math.max(1,el.clientHeight);
    u.mx.value=pointer.x*aspect;
    u.my.value=pointer.y;
    u.density.value=viewport.dpr;
    u.paper.value=Number(light);

    const movie=el.querySelector<HTMLElement>('.movie');
    const expEl=el.querySelector<HTMLElement>('#experience');
    const skillsEl=el.querySelector<HTMLElement>('#skills');

    // Keep the canopy + warm mist screen effect active from Professional Experience all the way through Core Skills.
    let targetEffect=0;
    let spanProgress=0;
    if(expEl && skillsEl){
      const startY=Math.max(0,expEl.offsetTop-ch*.65);
      const endY=skillsEl.offsetTop+skillsEl.offsetHeight-ch*.2;
      const fadeIn=ease(startY,startY+ch*.45,el.scrollTop);
      const fadeOut=movie ? 1-ease(endY-ch*.1,endY+ch*.45,el.scrollTop) : 1;
      targetEffect=fadeIn*fadeOut;
      spanProgress=Math.max(0,Math.min(1,(el.scrollTop-startY)/Math.max(1,endY-startY)));
    }
    const effect=effectLevel.current=THREE.MathUtils.damp(effectLevel.current,targetEffect,10,dt);

    if(!movie){
      const target=expEl && skillsEl ? .2+spanProgress*1.05 : Math.min(.4,el.scrollTop/ch*.4);
      const s=playhead.current=THREE.MathUtils.damp(playhead.current,target,10,dt);
      u.travel.value=s;
      u.jungle.value=effect;
      canopy.current.visible=effect>.001;
      canopy.current.scale.setScalar(h);
      u.fire.value=.48*effect;
      u.gallery.value=0;
      column.current.visible=false;
      return;
    }

    const count=Number(movie.dataset.count) || 1;
    const end=workEnd(count);
    const work=movie.parentElement!;
    const distance=(el.scrollTop-work.offsetTop)/ch;
    const preWork=expEl && skillsEl ? .2+spanProgress*1.05 : Math.min(2,el.scrollTop/ch*2.6);
    const target=Math.max(preWork,2.95+2*distance);
    const s=playhead.current=THREE.MathUtils.damp(playhead.current,target,12,dt);
    if(s<end+4.7)compose(movie,s,count);
    u.travel.value=s;
    const g=u.gallery.value=ease(2.39,2.94,s)*(1-ease(.15,.95,s-end));
    const activeEffect=expEl && skillsEl ? effect*(1-g) : ease(.14,.89,s)*(1-ease(1.16,1.83,s));
    u.jungle.value=activeEffect;
    canopy.current.visible=activeEffect>.001;
    canopy.current.scale.setScalar(h);
    u.fire.value=.48*activeEffect;
    column.current.visible=g>.005;
    column.current.scale.setScalar(h*(mobile?.46:1));
    const after=s-end;
    column.current.position.y=h*(2.43*(1-ease(.15,.95,after))*(-1+ease(2.37,2.93,s))+2.58*ease(.15,.97,after));
    if(column.current.visible)column.current.children.forEach((piece,i)=>{
      const y=(i-21)*.076;
      piece.position.set(.083*Math.sin(y*4.+t*.65)+.056*Math.sin(i*52.),mobile?1.55*y:y,.09*Math.cos(i*8.));
      piece.rotation.set(.36*Math.cos(i*7.+t*.35),i*.51+t*.24+s*2.6,.31*Math.sin(i*9.));
    });
  });
  return <>
    <Storm u={u} light={light}/>
    <group ref={canopy}><Canopy u={u}/></group>
    <group ref={column}>
      {Array.from({length:43},(_,i)=><mesh key={i} material={metal}
        scale={[.22+.084*Math.cos(i*7.),.105,.18+.07*Math.sin(i)]}>
        <icosahedronGeometry args={[1,0]}/>
      </mesh>)}
    </group>
  </>;
}
