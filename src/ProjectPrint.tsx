import { memo } from 'react';

// These prints sit inside the glass, behind the title. Reuse a single
// path per family of contours so the carousel stays cheap to composite.
export const ProjectPrint = memo(function ProjectPrint({index}:{index:number}){
  const id='print-'+index;
  const kind=index%5;
  const paths=[
    'M-30 272 Q130 -30 320 198 T680 122',
    'M-36 195 C130 -120 370 480 638 126',
    'M-56 293 Q282 40 678 200',
    'M300 20 A175 158 0 1 0 301 20 Z',
    'M-36 309 L113 125 190 197 334 62 509 226 639 80'
  ];
  return <svg aria-hidden="true" className="project-print" viewBox="0 0 600 360" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id={id} x1="0" x2="1" y1="0" y2=".3">
        <stop stopColor="#fdfcff"/><stop offset=".38" stopColor="#b5fbff" stopOpacity=".12"/>
        <stop offset=".64" stopColor="#fff" stopOpacity=".08"/><stop offset="1" stopColor="#fff7b7"/>
      </linearGradient>
      <path id={id+'-line'} d={paths[kind]}/>
    </defs>
    <g fill="none" stroke={'url(#'+id+')'} strokeWidth=".84">
      {Array.from({length:50},(_,j)=>{
        const n=j-25;
        const transform=[
          'rotate('+n*1.85+' 292 180)',
          'translate(0 '+n*4+') rotate('+n*1.03+' 300 180)',
          'translate(0 '+n*5+') skewY('+n*.64+')',
          'rotate('+n*4+' 300 180) translate('+n*4+' 0)',
          'translate(0 '+n*5+') skewX('+n*.88+')'
        ][kind];
        return <use key={j} href={'#'+id+'-line'} transform={transform}/>;
      })}
    </g>
  </svg>;
});
