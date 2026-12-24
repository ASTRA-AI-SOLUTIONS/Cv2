// Give the canopy a full extra viewport before the emblem passes through.
export const workStart = 4.15;
export function storyTime(scroll:number){
  if(scroll<.42) return scroll;
  if(scroll<2.62) return .42+(scroll-.42)/2.2;
  return scroll-1.2;
}
export const interval = .92;
export const workEnd = (count:number) => workStart + Math.max(0, count-1)*interval;
export const storyLength = (count:number) => workEnd(count)+4.6;
export const ease = (a:number,b:number,x:number) => {
  const k = Math.max(0,Math.min(1,(x-a)/(b-a)));
  return k*k*(3-2*k);
};

// All positions are in viewport heights. The canvas and DOM use the same playhead.
export function compose(stage:HTMLElement,s:number,count:number) {
  const end = storyTime(workEnd(count));
  const progress=stage.querySelector<HTMLElement>('.track i');
  if(progress)progress.style.transform='translateY('+Math.min(1,s/(end+3.6))*840+'%)';
  const opacity = (selector:string, value:number, offset:number) => {
    const el = stage.querySelector<HTMLElement>(selector);
    if (!el) return;
    el.style.opacity = String(value);
    el.style.visibility = value < .01 ? 'hidden' : 'visible';
    el.style.transform = 'translateY('+offset+'vh)';
  };
  opacity('.scroll-cue',1-ease(.01,.25,s),0);
  opacity('.title-shot',ease(1.62,1.94,s)*(1-ease(2.34,2.7,s)),(2.12-s)*32);
  opacity('.deck',ease(2.44,2.91,s)*(1-ease(end+.22,end+.91,s)),
    92*(1-ease(2.39,2.95,s))-108*ease(end+.08,end+.98,s));
  opacity('.work-index',ease(2.6,2.98,s)*(1-ease(end+.26,end+.96,s)),0);
  opacity('.lab-title',ease(end+1.71,end+2.1,s)*(1-ease(end+2.43,end+2.84,s)),0);
  opacity('.end-link',ease(end+3.05,end+3.48,s),0);
  const index=(s-storyTime(workStart))/interval;
  const mobile = stage.clientWidth < 760;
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
