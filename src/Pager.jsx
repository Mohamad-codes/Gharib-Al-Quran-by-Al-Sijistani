import React, { useLayoutEffect, useRef } from 'react';
const {swipeStep}=require('./editions');

// Only the strip moves during a drag. Neither React nor the text fitter needs
// to run on pointer moves, and the incoming page stays mounted after the turn.
export function Pager({number,total,blocked,onTurn,children}) {
  const viewport=useRef(null);
  const turn=useRef(onTurn);
  useLayoutEffect(()=>{turn.current=onTurn;});

  useLayoutEffect(()=>{
    if(blocked)return;
    const root=viewport.current;
    const strip=root.firstElementChild;
    let start=null, animation=null, suppressClick=false;
    const translate=x=>'translate3d('+x+'px,0,0)';
    const reset=()=>{
      if(animation)animation.cancel();
      animation=null;
      start=null;
      strip.style.transform='';
      strip.removeAttribute('data-moving');
    };
    const settle=(step,span)=>{
      const from=strip.style.transform;
      const to=translate(step*span);
      start=null;
      strip.style.transform=to;
      const finish=()=>{
        // Keep the destination in place until the layout effect cleans up
        // the transform in the same frame as the new page positions.
        if(step)turn.current(number+step);
        else reset();
      };
      if(!strip.animate||matchMedia('(prefers-reduced-motion: reduce)').matches){
        finish();
        return;
      }
      animation=strip.animate([{transform:from},{transform:to}],{
        duration:step?225:175, easing:'cubic-bezier(.2,.7,.25,1)'
      });
      animation.onfinish=finish;
    };
    const cancel=()=>{
      if(start?.dragging)settle(0,start.span);
      else start=null;
    };
    const down=e=>{
      if(!e.isPrimary){cancel();return;}
      if(e.button!==0||animation)return;
      suppressClick=false;
      const width=root.getBoundingClientRect().width;
      const gap=parseFloat(getComputedStyle(strip).columnGap);
      start={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,width,span:width+gap};
    };
    const move=e=>{
      if(!start||start.id!==e.pointerId)return;
      const dx=e.clientX-start.x,dy=e.clientY-start.y;
      if(e.pointerType==='mouse' && !(e.buttons&1)){cancel();return;}
      if(!start.dragging){
        if(Math.max(Math.abs(dx),Math.abs(dy))<9)return;
        suppressClick=true;
        if(Math.abs(dx)<1.4*Math.abs(dy)){start=null;return;}
        root.setPointerCapture(e.pointerId);
        start.dragging=true;
        strip.setAttribute('data-moving','');
      }
      const edge=dx>0?number===total:number===1;
      const distance=edge?Math.min(24,Math.abs(dx)*.14):Math.min(start.span,Math.abs(dx));
      strip.style.transform=translate(Math.sign(dx)*distance);
    };
    const up=e=>{
      if(!start||start.id!==e.pointerId)return;
      if(!start.dragging){start=null;return;}
      const dx=e.clientX-start.x,dy=e.clientY-start.y;
      const step=swipeStep(dx,dy,start.width,e.timeStamp-start.time);
      settle(number+step<1||number+step>total?0:step,start.span);
    };
    const lost=e=>{
      // Capture may move from a word button to the viewport mid-gesture.
      if(e.target===root && start?.id===e.pointerId)cancel();
    };
    // A native horizontal fling can consume the first tap after a turn in
    // Chromium. Intercept only a locked one-finger drag, leaving scroll and zoom native.
    const touchMove=e=>{
      if(start?.dragging && e.touches.length===1 && e.cancelable)e.preventDefault();
    };
    const click=e=>{
      if(e.detail && (suppressClick||animation)){
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const handlers={pointerdown:down,pointermove:move,pointerup:up,
      pointercancel:cancel,lostpointercapture:lost};
    for(const [name,fn] of Object.entries(handlers))root.addEventListener(name,fn);
    root.addEventListener('touchmove',touchMove,{passive:false});
    root.addEventListener('click',click,true);
    window.addEventListener('blur',cancel);
    window.addEventListener('resize',reset);
    return ()=>{
      for(const [name,fn] of Object.entries(handlers))root.removeEventListener(name,fn);
      root.removeEventListener('touchmove',touchMove);
      root.removeEventListener('click',click,true);
      window.removeEventListener('blur',cancel);
      window.removeEventListener('resize',reset);
      reset();
    };
  },[number,total,blocked]);

  return <div className="pager" ref={viewport}>
    <div className="page-strip">
      {[-1,0,1].map(offset=>{
        const n=number+offset;
        if(n<1||n>total)return null;
        return <div key={n} className="page-frame" data-page={n}
          data-position={offset===0?'current':offset===1?'next':'previous'}
          aria-hidden={offset!==0} ref={node=>{if(node)node.inert=offset!==0;}}>
          {children(n,offset===0)}
        </div>;
      })}
    </div>
  </div>;
}
