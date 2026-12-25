import { useMemo } from 'react';
import * as THREE from 'three';

type Uniforms = Record<string,THREE.IUniform>;

// Build curved, folded leaflets in the local frame of each stem. Keep the
// understory in one draw call, including both sides of the river.
function foliage(){
  let seed=8391;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const xyz:number[]=[], uv:number[]=[], ids:number[]=[];
  const V=THREE.Vector3;
  function strip(points:THREE.Vector3[],width:number,leaf:boolean){
    const start=xyz.length/3;
    for(let i=0;i<points.length;i++){
      const t=i/(points.length-1);
      const axis=points[Math.min(i+1,points.length-1)].clone().sub(points[Math.max(i-1,0)]);
      const side=new V(-axis.y,axis.x,0).normalize();
      const w=width*(leaf?Math.pow(Math.sin(t*Math.PI),.78):1-.65*t);
      for(let j=-1;j<=1;j++){
        const p=points[i].clone().addScaledVector(side,w*j);
        if(j===0)p.z+=w*.45;
        xyz.push(p.x,p.y,p.z);
        uv.push(j,t);
        if(i&&j<1){
          const k=start+3*i+j+1;
          ids.push(k-3,k,k+1,k-3,k+1,k-2);
        }
      }
    }
  }
  for(const side of [-1,1]){
    for(let i=0;i<14;i++){
      const z=.1+rand()*.66;
      const top=i<7;
      const root=new V(side*(1.18+rand()*.34),top?1.31:-1.26,z);
      const length=.55+rand()*.54;
      const tip=new V(side*(.46+rand()*.7),root.y+(top?-1:1)*length,z+.17*rand());
      const curve=new THREE.QuadraticBezierCurve3(root,
        new V(root.x*.98,tip.y+(top?.45:.29),z-.16),tip);
      strip(curve.getPoints(35),.006,false);
      for(let j=1;j<22;j++){
        const t=j/22;
        const o=curve.getPoint(t);
        const tangent=curve.getTangent(t);
        const across=new V(-tangent.y,tangent.x,0).normalize();
        const len=(.09+.22*Math.sin(t*Math.PI))*(.85+rand()*.35);
        for(const flip of [-1,1]){
          const end=o.clone().addScaledVector(tangent,len*.59).addScaledVector(across,len*flip*.84);
          end.y-=len*.42;
          end.z+=(rand()-.5)*.22;
          const mid=o.clone().lerp(end,.6);
          mid.y+=len*.31;
          mid.z+=.058;
          strip(new THREE.QuadraticBezierCurve3(o,mid,end).getPoints(9),len*.072,true);
        }
      }
    }
    for(let i=0;i<7;i++){
      const x=side*(.46+rand()*.8), z=rand()*.53;
      const vine=Array.from({length:55},(_,j)=>new V(
        x+.082*Math.sin(i+j*.112)+.024*Math.sin(.22*j),1.54-j*.037,z+.045*Math.cos(j*.2)));
      strip(vine,.004+rand()*.006,false);
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(ids);
  g.computeVertexNormals();
  return g;
}

const vertexShader=`
uniform float time,mx,my,aspect,travel;
varying vec2 blade;
varying vec3 N,pos;
void main(){
  N=normal;
  blade=uv;
  vec3 p=position;
  float reach=smoothstep(.52,1.61,travel);
  p.x*=aspect;
  p.x+=.018*sin(4.*p.y+time*.86+p.z*9.);
  p.xy-=.06*vec2(mx,my)*p.z;
  p.y+=sin(p.x*5.+time*.74)*.012;
  p.xy*=.81+.47*reach*p.z;
  pos=p;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const fragmentShader=`
uniform float time,jungle,travel;
varying vec2 blade;
varying vec3 N,pos;
void main(){
  float vein=pow(max(0.,1.-abs(blade.x)),10.);
  vec3 n=normalize(N);
  vec3 l=normalize(vec3(.42,.75,.24)-pos);
  float glow=pow(max(0.,dot(n,l)),3.);
  float shine=pow(max(0.,dot(reflect(-l,n),vec3(0.,0.,1.))),16.);
  float ridge=.7+.3*sin(78.*blade.y-abs(blade.x)*5.);
  float sun=.5+.5*sin(pos.x*11.+pos.y*7.+sin(time*.43+pos.z));
  vec3 rgb=vec3(.007,.022,.017)+vec3(.20,.28,.035)*(glow+.15*vein)*ridge*sun;
  rgb+=vec3(1.,.8,.27)*shine*.58;
  float edge=1.-smoothstep(.61,1.,abs(blade.x));
  gl_FragColor=vec4(rgb,jungle*(.025+.035*edge));
}`;

// Sample the canopy at the particle origins so leaves separate into
// matching fragments during the cut to the title.
const pollen=`
uniform sampler2D forest;
uniform float time,aspect,travel,jungle,density;
varying vec3 color;
varying float alpha;
void main(){
  vec2 p=position.xy;
  vec2 crop=min(vec2(1.),vec2(aspect/1.7778,1.7778/aspect));
  vec3 leaf=textureLod(forest,.5+p*crop*.5,1.).rgb;
  float seed=position.z;
  float d=1.-jungle;
  float age=time*.43+seed*68.;
  float lift=smoothstep(1.31,1.92,travel);
  vec2 drift=vec2(sin(age+p.y*6.),cos(age*.73+p.x*8.));
  p+=drift*(.008+d*.37)*seed;
  p.y+=lift*(.6+seed*.75);
  color=leaf*vec3(1.2,.92,.55)+vec3(.22,.12,.012);
  alpha=(.13+d*.28)*(.55+.45*sin(age*2.))*smoothstep(.0,.36,jungle);
  gl_Position=vec4(p,0.,1.);
  gl_PointSize=density*(1.+2.*seed+step(.987,seed)*6.);
}`;
export function Canopy({u}:{u:Uniforms}){
  const leaves=useMemo(foliage,[]);
  const particles=useMemo(()=>{
    const p=new Float32Array(32000*3);
    for(let i=0;i<p.length;i+=3){
      p[i]=Math.random()*2-1;
      p[i+1]=Math.random()*2-1;
      p[i+2]=Math.random();
    }
    return p;
  },[]);
  const surface=useMemo(()=>new THREE.ShaderMaterial({
    uniforms:u,vertexShader,fragmentShader,transparent:true,side:THREE.DoubleSide,depthWrite:false,forceSinglePass:true
  }),[u]);
  const sparks=useMemo(()=>new THREE.ShaderMaterial({
    uniforms:u,vertexShader:pollen,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,
    fragmentShader:`varying vec3 color;varying float alpha;
      void main(){vec2 p=gl_PointCoord-.5;gl_FragColor=vec4(color,alpha*exp(-13.*dot(p,p)));}`
  }),[u]);
  return <>
    <mesh geometry={leaves} material={surface} renderOrder={1} frustumCulled={false}/>
    <points material={sparks} renderOrder={2} frustumCulled={false}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[particles,3]}/></bufferGeometry>
    </points>
  </>;
}
