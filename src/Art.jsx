import React, { useLayoutEffect, useRef } from 'react';
const icons = {
  expand: <path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>,
  words: <><path d="M12 6Q8 3 2 4.5v14Q8 17 12 20q4-3 10-1.5v-14Q16 3 12 6ZM12 6v14"/><path d="M5 9q2-.5 4 .5M5 12q2-.5 4 .5M15 9.5q2-1 4-.5M15 12.5q2-1 4-.5"/></>,
  down: <path d="m6 9 6 6 6-6"/>,
  left: <path d="m15 5-7 7 7 7"/>,
  right: <path d="m9 5 7 7-7 7"/>,
  close: <path d="M6 6l12 12M18 6 6 18"/>,
  mushaf: <><path d="M12 6Q8 3 2 4.5v14Q8 17 12 20q4-3 10-1.5v-14Q16 3 12 6ZM12 6v14"/></>,
  ayah: <><path d="M8.5 5H21M8.5 12H21M8.5 19H21"/><path strokeWidth="3.1" d="M3.3 5h.1M3.3 12h.1M3.3 19h.1"/></>,
  bookmark: <path d="M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-4.8L5 21Z"/>,
  saved: <><path d="M4 8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v13l-6-4-6 4z"/><path d="M8 3h10a2 2 0 0 1 2 2v12"/></>,
  settings: <><path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/></>,
  search: <><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></>,
  link: <><path d="M13 4h7v7m0-7L10 14m-1-9H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></>,
  plus: <path d="M5 12h14M12 5v14"/>, minus: <path d="M5 12h14"/>,
  check: <path d="m4 12 5 5 11-11"/>,
  index: <><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 3v18m4-12h5m-5 4h4"/></>,
  moon: <path d="M20.7 14.6A9.1 9.1 0 0 1 9.4 3.3a9.1 9.1 0 1 0 11.3 11.3Z"/>,
};
export function Icon({name,size=21,fill=false}) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill={fill?'currentColor':'none'} stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>;
}

function star(r,small=r*.76,count=8) {
  return Array.from({length:count*2},(_,i)=>{
    const a=i*Math.PI/count, length=i%2?small:r;
    return [(Math.cos(a)*length).toFixed(2),(Math.sin(a)*length).toFixed(2)].join(',');
  }).join(' ');
}
const eight = Array.from({length:8},(_,i)=>i*45);
// The Amiri font has asymmetric ascenders and descenders. Its CSS line box
// is a poor guide to where the visible ink sits. Measure the shaped string
// relative to its baseline, then place that box at the centre of the frame.
const inkBoxes=new Map();
let pen;
function Ink({label, className}) {
  const ref=useRef(null);
  useLayoutEffect(()=>{
    const node=ref.current;
    if(!node || !document.fonts?.load) return;
    let live=true;
    function center(){
      if(!live)return;
      if(!inkBoxes.has(label)){
        pen ||= document.createElement('canvas').getContext('2d');
        if(!pen)return;
        pen.font='120px Quran';pen.direction='rtl';
        pen.textAlign='center';pen.textBaseline='alphabetic';
        const m=pen.measureText(label);
        const {actualBoundingBoxLeft:l, actualBoundingBoxRight:r, actualBoundingBoxAscent:a, actualBoundingBoxDescent:d}=m;
        if(!Number.isFinite(l+r+a+d)||a+d<=0||l+r<=0)return;
        inkBoxes.set(label,[-l,-a,l+r,a+d].join(' '));
      }
      node.setAttribute('viewBox',inkBoxes.get(label));
    }
    if(inkBoxes.has(label)||document.fonts.check('120px Quran',label)) center();
    else document.fonts.load('120px Quran',label).then(center).catch(()=>{});
    return ()=>{live=false};
  },[label]);
  return <svg ref={ref} className={className} viewBox="-300 -110 600 145"
    preserveAspectRatio="xMidYMid meet" role="img" aria-label={label}>
    <text fontFamily="Quran,serif" textAnchor="middle" direction="rtl" x="0" y="0"
      fontSize="120" fontWeight="400" fill="currentColor">{label}</text>
  </svg>;
}

// The text box stays separate from the ornament, so all three numeral widths
// remain centred when the reader changes typeface or the line is fitted.
function Bloom(){
  return <g stroke="var(--outline)" strokeWidth="1.25" strokeLinejoin="round">
    <path d="M-21-9Q-19-24-9-24L0-33L9-24Q19-24 21-9" fill="var(--leaf-color)"/>
    <path d="M0-21Q-13-22-10-28Q-4-29 0-23Q4-29 10-28Q13-22 0-21Z" fill="var(--rose)"/>
    <path d="M0-23Q-7-28 0-33Q7-28 0-23Z" fill="var(--rose)"/>
    <path d="M0-18C-2-26-19-22-12-16M0-18C2-26 19-22 12-16" fill="none"/>
  </g>;
}
export function Seal({n}){
  return <span className="seal" aria-label={'Ayah '+n}>
    <svg viewBox="-27 -35 54 70" aria-hidden="true">
      <Bloom/><g transform="rotate(180)"><Bloom/></g>
      <ellipse cx="0" cy="0" rx="24.8" ry="19.8" stroke="var(--outline)" strokeWidth="1.8" fill="var(--paper)"/>
      <ellipse cx="0" cy="0" rx="22.5" ry="17.4" stroke="var(--outline)" strokeWidth=".55" fill="none"/>
    </svg>
    <Ink className="seal-number" label={n}/>
  </span>;
}
export function PageBadge({label,flip}) {
  return <span className={'page-badge'+(flip?' flipped':'')}>
    <svg viewBox="0 0 202 62" className="page-art" aria-hidden="true" fill="none" stroke="var(--outline)" strokeLinejoin="round" strokeWidth="1.15">
      <rect x="36" y="5" width="163" height="52" rx="10" fill="var(--leaf-color)"/>
      <rect x="42" y="8.5" width="153" height="45" rx="8" fill="var(--paper)"/>
      {[false,true].map(mirror=><g key={String(mirror)} transform={mirror?'translate(0 62) scale(1 -1)':''}>
        <path d="M181 8C190 17 196 6 190 6Q187 6 189 9M196 20Q191 12 193 11" fill="var(--leaf-color)"/>
        <path d="M26 30Q17 16 24 6Q38 7 39 22C36 1 54 0 62 8Q79 2 87 7Q76 9 82 22C72 21 70 8 64 13C59 23 48 31 26 30Z" fill="var(--leaf-color)"/>
        <path d="M21 31C33 31 38 3 53 7C70 13 44 31 46 17Q48 12 53 15M63 15Q65 26 83 21Q78 34 61 29" fill="var(--paper)"/>
        <path d="M54 31C63 29 69 14 74 28Q79 33 83 25C85 36 66 40 62 30" fill="var(--rose)"/>
        <path d="M12 30Q-3 17 10 16Q12 8 20 17L27 27Q35 8 38 18Q38 25 27 31" fill="var(--rose)"/>
      </g>)}
      <path d="M25 31Q7 19 3 31Q7 43 25 31" fill="var(--rose)"/>
      <path d="M28 31Q42 18 57 31Q42 44 28 31Z" fill="var(--leaf-color)"/>
      <path d="M34 31Q41 25 49 31Q41 37 34 31Z" fill="var(--paper)"/>
      <circle cx="25" cy="31" r="4" fill="var(--gold)"/>
    </svg>
    <Ink className="badge-number" label={label}/>
  </span>;
}

function Floral() {
  return <g>
    {eight.map(i=><g key={i} transform={'rotate('+i+')'}>
      <path d="M0-3Q-6-8 0-19Q6-8 0-3Z" fill="#b47138" fillOpacity=".56" stroke="#ffe0a2" strokeWidth=".75"/>
      <path d="M0-10Q-3-15 0-20Q3-15 0-10" fill="#f3ce8e"/>
      <circle cy="-23" r="1.25" fill="#efcf98"/>
    </g>)}
    <polygon points={star(8,5)} fill="#ffdd9e"/><circle r="3" fill="#713718"/>
  </g>;
}
export function Heading({name,large=false}) {
  return <div className={'heading'+(large?' large':'')} lang="ar" dir="rtl">
    <svg className="woodcut" viewBox="0 0 560 64" preserveAspectRatio="none" aria-hidden="true">
      <rect x="1" y="1" width="558" height="62" rx="3" fill="var(--gold)"/>
      <rect x="3" y="3" width="554" height="58" rx="2" fill="var(--wood)" stroke="var(--paper)" strokeWidth="1.6"/>
      <rect x="7" y="7" width="546" height="50" rx="1" fill="none" stroke="#eac184" strokeWidth=".8"/>
      {[0,1].map(side=><g key={side} transform={side?'translate(560 0) scale(-1 1)':''}>
        {[0,1,2].map(n=><g key={n} transform={'translate('+(33+n*55)+' 32)'}>
          <path d="M-26 0Q-18-6-16-16Q-6-17 0-25Q6-17 16-16Q18-6 26 0Q18 6 16 16Q6 17 0 25Q-6 17-16 16Q-18 6-26 0Z" fill="none" stroke="#edc281" strokeWidth=".9"/>
          <Floral/>
          <path d="M20-20q-6 10 5 14M20 20q-6-10 5-14M35-20q6 10-5 14M35 20q6-10-5-14" stroke="#ebcc9d" strokeWidth="1.2" fill="none"/>
          <path d="M22-24l6 10 5-10M22 24l6-10 5 10" fill="#cfad69"/>
        </g>)}
      </g>)}
      <path d="M139 32Q153 30 157 19Q176 20 182 6H378Q384 20 403 19Q407 30 421 32Q407 34 403 45Q384 44 378 58H182Q176 44 157 45Q153 34 139 32Z" fill="var(--paper)" stroke="#d6b36c" strokeWidth="2"/>
      <path d="M152 32L161 23Q179 23 185 10H375Q381 23 399 23L408 32L399 41Q381 41 375 54H185Q179 41 161 41Z" fill="none" stroke="var(--gold)" strokeWidth=".85"/>
      {[178,382].map(x=><polygon key={x} transform={'translate('+x+' 32)'} points={star(6,2.7)} fill="var(--gold)"/>)}
    </svg>
    <Ink className="title-ink" label={'سورة '+name}/>
  </div>;
}

export function Corner({side}){
  return <svg className={'corner '+side} viewBox="0 0 76 76" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1">
    <path d="M1 73V1H73M5 56V17Q16 16 17 5H56"/>
    <path d="M12 46C2 25 36 22 28 11Q23 6 20 13Q18 19 24 18M46 12C25 2 22 36 11 28Q6 23 13 20Q19 18 18 24"/>
    <path d="M27 27Q32 17 40 14Q41 22 27 27Q17 32 14 40Q22 41 27 27M33 33Q26 17 20 20Q17 26 33 33M9 49Q17 35 9 32Q5 40 9 49M49 9Q35 17 32 9Q40 5 49 9" fill="currentColor" fillOpacity=".42"/>
    <polygon points={star(6,3)} transform="translate(9 9)" fill="currentColor"/>
    <circle cx="36" cy="36" r="1.3"/><circle cx="62" cy="5" r="1.3"/><circle cx="5" cy="62" r="1.3"/>
  </svg>;
}
export function Divider() {
  return <svg className="divider" viewBox="-90 -12 180 24" fill="none" stroke="currentColor" strokeWidth="1.1" aria-hidden="true">
    <polygon points={star(9,4.7)}/><circle r="2" fill="currentColor"/>
    {[-1,1].map(i=><g key={i} transform={'scale('+i+' 1)'}>
      <path d="M10 0Q16 2 20-3Q25-10 32-6Q24-6 22 0T14 4M19 0Q31 3 38 0H82"/>
      <path d="M30 0Q35-7 45-4Q40 0 30 0" fill="currentColor"/><circle cx="87" r="1.5"/>
    </g>)}
  </svg>;
}
