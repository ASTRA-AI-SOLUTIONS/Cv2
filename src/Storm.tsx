import { useMemo } from 'react';
import * as THREE from 'three';

const common = `
uniform sampler2D forest;
uniform float jungle,time, aspect, travel, fire, gallery, paper, density;
float hash(vec2 p){
  vec3 p3=fract(p.xyx*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
  vec2 q=floor(p), r=fract(p); r=r*r*(3.-2.*r);
  return mix(mix(hash(q),hash(q+vec2(1,0)),r.x),
             mix(hash(q+vec2(0,1)),hash(q+vec2(1)),r.x),r.y);
}
float mist(vec2 p){
  float f=0.;
  for(int j=0;j<5;j++){
    f+=noise(p)*exp2(-float(j)-1.);
    p=mat2(1.6,-1.3,1.3,1.6)*p+4.3;
  }
  return f;
}
`;
const sky = common+`
varying vec2 coords;
void main(){
  vec2 p=coords*vec2(aspect,1.);
  vec2 q=coords;
  float d=length(p);
  vec3 col=vec3(.014,.021,.038);
  vec3 lilac=vec3(.35,.23,.81);
  vec3 ice=vec3(.18,.54,.63);
  vec3 gold=vec3(1.,.52,.085);
  col+=ice*.32*exp(-4.*length(q-vec2(1.,-.82)));
  col+=vec3(.29,.35,.55)*exp(-5.*length(q+vec2(.96,1.1)));
  col+=lilac*.32*exp(-3.*length(q-vec2(1.,.84)))*gallery;
  float spark=length(p-vec2(-.136,-.133));
  col+=gold*.005/(.003+spark)*exp(-14.*spark)*(1.-smoothstep(.1,.5,travel));
  if(fire>.001 || gallery>.001){
    vec2 r=p;
    r.y+=.94*(1.-smoothstep(.45,1.47,travel));
    float f=mist(r*3.1+vec2(.13*time,travel*1.8));
    float v=mist(r*5.+f*4.-time*.14);
    float haze=pow(v*1.6,3.)*exp(-dot(r,r)*1.65);
    float rays=.05/(.04+abs(r.y+.045*(f-.5)));
    vec3 flame=gold;
    col+=(.29*fire)*flame*(haze*.68+rays)*exp(-abs(r.x));
    col+=vec3(1.,.82,.53)*fire*fire*.58*exp(-6.*length(r*vec2(.54,1.3)));
    col+=gallery*mix(vec3(.19,.26,.94),vec3(1.,.07,.4),smoothstep(-.46,.48,p.x))
      *(haze*.5+.5*exp(-5.*abs(p.x+.25*sin(p.y*4.+time*.35))));
  }
  col=mix(col,vec3(.95,.96,.99)-col.bgr*.43,paper);
  if(jungle>.001){
    vec2 crop=min(vec2(1.),vec2(aspect/1.7778,1.7778/aspect));
    vec2 uv=.5+q*crop*.5;
    vec3 foliage=textureLod(forest,uv,1.6).rgb;
    float luma=dot(foliage,vec3(.26,.64,.10));
    float gate=mist(p*3.+time*.035);
    float lift=smoothstep(.6,1.75,travel);
    float band=1.-smoothstep(.07,.71,abs(q.y+.48-lift*.94+.14*q.x+.31*(gate-.5)));
    float softness=band*(.35+.65*gate)*(1.-smoothstep(.68,1.,abs(q.x)));
    vec3 tint=mix(vec3(.056,.066,.075),vec3(.98,.77,.37),luma);
    vec3 wash=mix(tint,mix(vec3(.43,.49,.39),vec3(1.,.88,.63),luma),paper);
    col=mix(col,wash,softness*jungle*mix(.51,.32,paper));
  }
  col+=.005*(hash(gl_FragCoord.xy)-.5);
  gl_FragColor=vec4(col,1.);
}`;

const dust = common+`
varying vec3 tint;
varying float energy;
void main(){
  vec3 seed=position;
  float id=float(gl_VertexID);
  float phase=seed.y*6.283185;
  float drift=time*.23;
  float spread=pow(seed.x,.72);
  float y=fract(seed.z+.061*time);
  float a=phase+drift+3.*y;
  vec2 p=vec2(cos(a)*spread*(.23+.73*y),-y*1.42-.10+sin(a)*spread*.34);
  float alpha=.55*smoothstep(.07,.55,y)*(1.-smoothstep(.77,1.,spread)*.9);
  vec3 c=mix(vec3(1.,.49,.085),vec3(1.,.97,.82),seed.x);
  if(mod(id,5.)<1.){
    float signX=mod(id,2.)>.5?1.:-1.;
    p.x=signX*.19*sin(y*5.5+.58+.24*sin(time*.61))+.004*(seed.x-.5);
    p.y=-.155-y*1.2;
    alpha=.19;
  }
  alpha*=.36*(1.-jungle*.96);
  if(fire>.001){
    float rad=seed.z*(.32+1.5*fire);
    vec2 cloud=rad*vec2(cos(phase+drift),sin(phase+drift));
    cloud+=.32*vec2(sin(cloud.y*6.+travel*4.),cos(cloud.x*6.-travel*3.));
    cloud+=.25*(seed.x-.5)*vec2(sin(phase*31.),cos(phase*19.));
    cloud.y-=.94*(1.-smoothstep(.45,1.47,travel));
    p=mix(p,cloud,smoothstep(.0,.48,fire));
    alpha+=mix(.13,.055,paper)*fire;
  }
  if(gallery>.001){
    float h=2.8*y-1.4;
    float spin=h*5.+time*.68+seed.x*4.+travel*3.;
    p=vec2(sin(spin)*(.28+spread*.56)+.17*cos(h*3.+time*.72),h+spread*cos(phase)*.36);
    p.x+=cos(phase)*spread*.23;
    c=mix(vec3(.32,.43,1.),vec3(1.,.13,.46),.5+.5*sin(spin+h*1.6));
    alpha=.73*gallery;
  }else{
    alpha*=1.-smoothstep(1.55,1.86,travel);
  }
  float glint=step(.994,hash(vec2(id,3.)));
  energy=alpha*(.65+.35*sin(phase*15.+time*2.4))*mix(1.,3.2,glint);
  tint=mix(c,c*.44,paper);
  gl_Position=vec4(p.x/aspect,p.y,0.,1.);
  gl_PointSize=density*(1.+seed.x*1.2+glint*4.+fire*.84);
}`;
type Uniforms = Record<string,THREE.IUniform>;
export function Storm({u,light}:{u:Uniforms,light:boolean}){
  const seeds=useMemo(()=>Float32Array.from({length:48000*3},()=>Math.random()),[]);
  const skyMaterial=useMemo(()=>new THREE.ShaderMaterial({uniforms:u,depthWrite:false,depthTest:false,
    vertexShader:'varying vec2 coords; void main(){coords=position.xy;gl_Position=vec4(coords,0.,1.);}',
    fragmentShader:sky}),[u]);
  const dustMaterial=useMemo(()=>new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,
    blending:light?THREE.NormalBlending:THREE.AdditiveBlending,vertexShader:dust,
    fragmentShader:`varying vec3 tint; varying float energy;
      void main(){vec2 p=gl_PointCoord-.5;gl_FragColor=vec4(tint,energy*exp(-12.*dot(p,p)));}`}),[u,light]);
  return <>
    <mesh frustumCulled={false} renderOrder={-20} material={skyMaterial}><planeGeometry args={[2,2]}/></mesh>
    <points frustumCulled={false} material={dustMaterial}><bufferGeometry>
      <bufferAttribute attach="attributes-position" args={[seeds,3]}/>
    </bufferGeometry></points>
  </>;
}
