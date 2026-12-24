import { useMemo } from 'react';
import * as THREE from 'three';

const common = `
uniform sampler2D forest;
uniform float jungle,closing,mx,my,dx,dy,time, aspect, travel, fire, gallery, room, tunnel, home, paper, base, density;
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
  col+=lilac*.32*exp(-3.*length(q-vec2(1.,.84)))*(gallery+room);
  float spark=length(p-vec2(-.136,-.133));
  col+=gold*.005/(.003+spark)*exp(-14.*spark)*(1.-smoothstep(.1,.5,travel)+closing);
  if(jungle>.001){
    vec2 crop=min(vec2(1.),vec2(aspect/1.7778,1.7778/aspect));
    vec2 uv=.5+q*crop*.5;
    vec3 canopy=texture2D(forest,uv).rgb;
    float water=1.-smoothstep(.15,.24,uv.y);
    if(water>0.){
      vec2 stream=uv*vec2(42.,350.);
      float glints=noise(stream+vec2(.2*time,1.55*time))*
                   noise(stream*.74-vec2(.43*time,time));
      canopy+=water*vec3(1.,.81,.39)*smoothstep(.37,.75,glints)*exp(-7.*abs(uv.x-.5));
    }
    float gate=mist(p*3.+time*.035);
    float veil=smoothstep(.0,.67,jungle*1.9-.9+gate);
    float rise=1.-smoothstep(1.38,1.92,travel);
    float line=smoothstep(-.12,.12,q.y+.18*q.x+rise*2.9-1.27+.19*gate);
    float ray=noise(vec2((p.x-.74*p.y)*13.,time*.13));
    vec3 shafts=vec3(1.,.8,.37)*pow(ray,4.)*exp(-abs(p.x-.8*p.y))*max(.0,.6+p.y);
    col=mix(col,canopy+shafts*.34,veil*line);
  }
  if(fire>.001 || gallery>.001 || home>.001){
    vec2 r=p;
    r.y+=.94*(1.-smoothstep(.45,1.47,travel))-home*.67;
    float f=mist(r*3.1+vec2(.13*time,travel*1.8));
    float v=mist(r*5.+f*4.-time*.14);
    float haze=pow(v*1.6,3.)*exp(-dot(r,r)*1.65);
    float rays=.05/(.04+abs(r.y+.045*(f-.5)));
    vec3 flame=mix(gold,vec3(.93,.5,.86),home);
    col+=(.66*fire+home)*flame*(haze*.68+rays)*exp(-abs(r.x));
    col+=vec3(1.,.82,.53)*fire*fire*1.7*exp(-6.*length(r*vec2(.54,1.3)));
    col+=gallery*mix(vec3(.19,.26,.94),vec3(1.,.07,.4),smoothstep(-.46,.48,p.x))
      *(haze*.5+.5*exp(-5.*abs(p.x+.25*sin(p.y*4.+time*.35))));
  }
  if(room>.001){
    vec2 r=p; r.y-=base;
    float f=mist(r*3.+time*.08);
    col+=room*(lilac*(.14+f)*exp(-1.62*length(r))+
      vec3(.34,.31,.73)*exp(-5.*abs(abs(r.x)-1.18))*.38);
    float ring=abs(length(r-vec2(0.,.03))-.29);
    col+=room*vec3(.47,.34,.88)*exp(-14.*ring);
    if(r.y<-.44){
      float z=1./(.08-r.y-.41);
      vec2 uv=vec2(r.x*z,z);
      float m=mist(uv*vec2(1.5,4.)+time*.44);
      float water=pow(m*1.63,4.)*exp(-1.7*abs(r.x));
      col=mix(col,(lilac+vec3(.46,.37,.42)*m)*water*.72,room*.95);
    }
  }
  if(tunnel>.001){
    float a=atan(p.y,p.x);
    float hex=cos(mod(a+.523599,1.047198)-.523599);
    float r=max(.025,length(p)*hex);
    vec2 cell=vec2(a*48./3.141593,log(r)*12.+travel*12.);
    cell.x+=.5*mod(floor(cell.y),2.);
    vec2 b=fract(cell)-.5;
    float panel=1.-smoothstep(.32,.48,length(b));
    float glint=hash(floor(cell));
    float pulse=.5+.5*cos(16.*r+time*1.4+sin(3.*a));
    vec3 bronze=mix(vec3(.88,.26,.18),vec3(1.,.8,.48),glint);
    bronze=mix(bronze,vec3(.65,.41,.91),smoothstep(.4,1.4,p.x));
    float band=exp(-95.*abs(r-.24))+.5*exp(-160.*abs(r-.26));
    float tile=(glint*.7+.35*pulse)*panel*smoothstep(.15,.48,r)*(1.-smoothstep(.96,1.48,r));
    col+=tunnel*(bronze*(tile+band)+.12*bronze*exp(-abs(r-.46)*4.));
  }
  vec2 velocity=vec2(dx,dy);
  float speed=length(velocity);
  if(speed>.012){
    vec2 dir=velocity/speed;
    vec2 rel=p-vec2(mx,my);
    float along=-dot(rel,dir);
    float f=clamp(along/min(speed,.38),0.,1.);
    if(f>0. && f<1.){
      float across=dot(rel,vec2(dir.y,-dir.x))+.065*f*f;
      float line=abs(fract(across*96.+.5)-.5);
      col+=vec3(1.,.88,.65)*exp(-17.*line)*exp(-56.*abs(across))*pow(1.-f,.8)*2.4;
    }
  }
  col+=.005*(hash(gl_FragCoord.xy)-.5);
  gl_FragColor=vec4(mix(col,vec3(.95,.96,.99)-col.bgr*.43,paper*(1.-jungle)),1.);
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
  alpha*=1.-jungle*.92;
  if(fire>.001 || home>.001){
    float rad=seed.z*(.32+1.5*fire);
    vec2 cloud=rad*vec2(cos(phase+drift),sin(phase+drift));
    cloud+=.32*vec2(sin(cloud.y*6.+travel*4.),cos(cloud.x*6.-travel*3.));
    cloud+=.25*(seed.x-.5)*vec2(sin(phase*31.),cos(phase*19.));
    cloud.y-=.94*(1.-smoothstep(.45,1.47,travel))-home*.67;
    p=mix(p,cloud,smoothstep(.0,.48,fire+home));
    alpha+=.44*(fire+home);
  }
  if(gallery>.001){
    float h=2.8*y-1.4;
    float spin=h*5.+time*.68+seed.x*4.+travel*3.;
    p=vec2(sin(spin)*(.28+spread*.56)+.17*cos(h*3.+time*.72),h+spread*cos(phase)*.36);
    p.x+=cos(phase)*spread*.23;
    c=mix(vec3(.32,.43,1.),vec3(1.,.13,.46),.5+.5*sin(spin+h*1.6));
    alpha=.73*gallery;
  }else if(room>.001){
    float h=seed.x*2.-1., r=sqrt(1.-h*h);
    float k=phase+time*.34;
    vec3 orb=vec3(cos(k)*r,h,sin(k)*r)*(.32+.024*sin(8.*k+time)*cos(h*10.));
    p=orb.xy+vec2(0.,base+.03);
    c=mix(vec3(.32,.18,.9),vec3(.84,.96,1.),seed.z);
    alpha=room*(.22+.9*step(.78,seed.z))*(1.-smoothstep(.06,.26,abs(orb.z))+.2);
  }else{
    alpha*=1.-smoothstep(1.55,1.86,travel)+home+closing;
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
