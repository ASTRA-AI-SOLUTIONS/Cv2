// Gallery scroll distances are measured from the top of the work section.
export const interval=.46;
export const workEnd=(count:number)=>2.95+Math.max(0,count-1)*.92;
export const storyLength=(count:number)=>Math.max(0,count-1)*interval+1;
export const ease = (a:number,b:number,x:number) => {
  const k = Math.max(0,Math.min(1,(x-a)/(b-a)));
  return k*k*(3-2*k);
};

// The canvas and DOM use the same playhead.
export function compose(stage:HTMLElement,s:number,count:number) {
  const end = workEnd(count);
  const progress=stage.querySelector<HTMLElement>('.track i');
  if(progress)progress.style.transform='translateY('+ease(2.4,end+1,s)*840+'%)';
  const opacity = (selector:string, value:number, offset:number) => {
    const el = stage.querySelector<HTMLElement>(selector);
    if (!el) return;
    el.style.opacity = String(value);
    el.style.visibility = value < .01 ? 'hidden' : 'visible';
    el.style.transform = 'translateY('+offset+'vh)';
  };
  const mobile = stage.clientWidth <= 760;
  opacity('.deck',ease(2.44,2.91,s),
    92*(1-ease(2.39,2.95,s))+14*ease(end,end+1,s));
  opacity('.work-index',ease(2.6,2.98,s)*(1-ease(end+.26,end+.96,s)),0);
  const index=(Math.min(s,end)-2.95)/.92;
  stage.querySelectorAll<HTMLElement>('.project-glass').forEach((el,i)=>{
    const d=i-index, a=Math.min(1.43,Math.max(-1.43,d*1.17)), distance=Math.abs(d);
    const x=Math.sin(a)*(mobile?89:61);
    const z=(Math.cos(a)-1)*(mobile?42:46);
    el.style.transform='translate3d('+x+'vw,'+d*6+'vh,'+z+'vw) rotateY('+a*30+'deg)';
    el.style.opacity=String(1-ease(1.1,1.65,distance));
    el.style.visibility=distance>1.65?'hidden':'inherit';
    el.style.zIndex=String(100-Math.round(distance*30));
  });
  stage.querySelectorAll<HTMLElement>('.work-index button').forEach((el,i)=>{
    el.setAttribute('aria-current',String(i===Math.min(count-1,Math.max(0,Math.round(index)))));
  });
}
