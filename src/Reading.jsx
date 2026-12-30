import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { Heading, Divider, Seal, Corner } from './Art';
const {displayTokens}=require('./typesetting');
const {chapters,meanings,DEFAULT_SIZE}=require('./editions');
const bismillah=require('./pages.json')[0].find(Boolean).trim().replace(/\s+[٠-٩]+$/u,'');

function Token({token,open,show,active}) {
  const {key,pos,value,end}=token;
  if(end)return <Seal n={value}/>;
  // Kitab supplies the two rare signs in 11:41 and 12:11 as complete shaped words.
  const fallback=/[\u06ea\u06eb]/.test(value)?' rare':'';
  const item=show&&pos?meanings[key+':'+pos]:null;
  if(!item) return <span className={(pos?'plain':'pause')+fallback}>{value}</span>;
  return <button type="button" className={'word'+fallback+(item===active?' active':'')}
    data-word={key+':'+pos} onClick={()=>open(item)} aria-haspopup="dialog"
    aria-label={value+' · '+key}>{value}</button>;
}

// Measure after shaping. Keep all words on their source lines and reserve space for marks.
export function fitLines(root,script,sizeSetting=DEFAULT_SIZE) {
  const lines=Array.from(root.querySelectorAll('.line'));
  if (!lines.length) return;
  const intro=root.dataset.opening==='yes';
  const unit=lines[0].parentElement.getBoundingClientRect().height;
  const madina=script==='Madina',amiri=script==='Quran';
  const maxHeight=amiri?1.95:madina?1.88:1.79;
  const maxWidth=intro?(madina?9.25:10.15):(madina?13.25:13.6);
  const base=Math.min(unit/maxHeight,lines[0].parentElement.clientWidth/maxWidth);
  const gap=madina ? .17 : .19;
  lines.forEach(el=>{
    el.style.fontSize=base+'px';
    el.style.gap=gap+'em';
    el.style.transform='none';
  });
  const sizes=lines.map(el=>[el.getBoundingClientRect().width,el.parentElement.clientWidth,el.childElementCount]);
  lines.forEach((el,i)=>{
    const [natural,avail,count]=sizes[i];
    if(!natural||!avail)return;
    const stretch=!intro && natural>avail*.63 && count>2;
    const ratio=(avail-2)/natural;
    if(ratio<1) {
      // Preserve vertical room for diacritics on dense lines.
      const k=Math.max(.83,Math.min(1,ratio*1.10));
      el.style.fontSize=(base*k)+'px';
      el.style.transform='scaleX('+Math.min(1,ratio/k)+')';
    } else if(stretch) {
      const size=base*Math.min(1.045,ratio);
      el.style.fontSize=size+'px';
      el.style.gap=Math.min(size*.55,size*gap+(avail-2-natural*size/base)/(count-1))+'px';
    }
  });
  // Scale from the fitted size so a smaller step is visible even on dense lines.
  if(sizeSetting<DEFAULT_SIZE){
    const ratio=sizeSetting/DEFAULT_SIZE;
    for(const el of lines){
      el.style.fontSize=parseFloat(el.style.fontSize)*ratio+'px';
      if(el.style.gap.endsWith('px'))el.style.gap=parseFloat(el.style.gap)*ratio+'px';
    }
  }
  const final=lines.map((el,i)=>el.getBoundingClientRect().width/(sizes[i][1]-1));
  lines.forEach((el,i)=>{
    if(final[i]>1.001) {
      const k=parseFloat(el.style.transform.slice(7))||1;
      el.style.transform='scaleX('+(k/final[i])+')';
    }
  });
}

export function Leaf(props) {
  return props.size>DEFAULT_SIZE?<LargePage {...props}/>:<FittedPage {...props}/>;
}

function FittedPage({page,focus,size,anchor,...actions}) {
  const ref=useRef(null);
  const opening=page.number<=2;
  const script=actions.script;
  useLayoutEffect(()=>{
    const root=ref.current;
    const fit=()=>fitLines(root,script,size);
    fit();
    const observer=new ResizeObserver(fit);
    observer.observe(root);
    let alive=true;
    Promise.all([script,'Kitab','Quran'].map(f=>document.fonts.load('36px '+f,'القرآن')))
      .catch(()=>{}).then(()=>{if(alive&&root.isConnected)fit()});
    return ()=>{alive=false;observer.disconnect()};
  },[page,actions.show,script,size]);
  return <article className={'leaf'+(opening?' opening':'')} aria-label={'Mushaf page '+page.number}>
    <div className="textblock" ref={ref} dir="rtl" lang="ar" data-opening={opening?'yes':'no'} style={{'--reading-ratio':size/DEFAULT_SIZE}}>
      {page.rows.map((row,i)=>row.title?
        <Heading key={i} name={chapters[row.title-1][1]} large={opening}/>:
        row.bismillah?<div key={i} className="basmala">{bismillah}</div>:
        <div key={i} className="linebox">
          <div className="line">
            {displayTokens(row.tokens).map((t,k)=><span className={t.key===focus?'target token':'token'} key={k}>
              <Token token={t} {...actions}/></span>)}
          </div>
        </div>)}
    </div>
    {opening&&<>
      <Divider/>
      {['tl','tr','bl','br'].map(side=><Corner key={side} side={side}/>)}
    </>}
  </article>;
}

// Above the fit setting we preserve the selected edition's page boundaries,
// but allow words to wrap instead of squeezing them or clipping long lines.
function LargePage({page,focus,size,anchor,...actions}){
  const scroll=useRef(null);
  const blocks=[];
  for(const row of page.rows){
    if(!row.tokens)blocks.push(row);
    else if(blocks.at(-1)?.tokens)blocks.at(-1).tokens.push(...row.tokens);
    else blocks.push({tokens:row.tokens.slice()});
  }
  useLayoutEffect(()=>{
    const root=scroll.current;
    const move=()=>{
      if(!root?.isConnected)return;
      const word=(focus || anchor!==page.verses[0].key) && root.querySelector('[data-verse="'+anchor+'"]');
      root.scrollTop=word?root.scrollTop+word.getBoundingClientRect().top-root.getBoundingClientRect().top-10:0;
    };
    move();
    document.fonts.ready.then(move);
  },[page,focus,actions.script,actions.isCurrent]);
  return <article ref={scroll} className="large-page" aria-label={'Mushaf page '+page.number}
    style={{'--reading':size+'px'}} lang="ar" dir="rtl">
    {blocks.map((row,i)=>row.title?
      <Heading key={i} name={chapters[row.title-1][1]} large/>:
      row.bismillah?<div key={i} className="basmala">{bismillah}</div>:
      <div className="verse-text flowing" key={i}>
        {displayTokens(row.tokens).map((token,k)=><React.Fragment key={k}>
          {k>0&&(token.end?'\u00a0':' ')}
          <span data-verse={token.key} className={focus===token.key?'located':''}><Token token={token} {...actions}/></span>
        </React.Fragment>)}
      </div>)}
  </article>
}

export function Ayahs({page,focus,size,anchor,...actions}) {
  const el=useRef(null);
  useEffect(()=>{
    const scroller=el.current;
    const current=(focus || anchor!==page.verses[0].key) && scroller.querySelector('[data-verse="'+anchor+'"]');
    scroller.scrollTop=current?current.offsetTop-8:0;
  },[page,focus,actions.isCurrent]);
  return <article className="ayah-scroll" ref={el} aria-label="Ayahs" style={{'--reading':size+'px'}}>
    {page.verses.map(v=><React.Fragment key={v.key}>
      {v.a===1&&<div className="ayah-title">
        <Heading name={chapters[v.s-1][1]} large/>
        {v.s!==9&&v.s!==1&&<div className="basmala" lang="ar" dir="rtl">{bismillah}</div>}
      </div>}
      <section data-verse={v.key} className={'verse'+(focus===v.key?' target-ayah':'')} aria-label={'Ayah '+v.key}>
        <span className="verse-number">{v.key}</span>
        <div lang="ar" dir="rtl" className="verse-text">
          {displayTokens(v.tokens).map((t,i)=><React.Fragment key={i}><Token token={t} {...actions}/>{' '}</React.Fragment>)}
        </div>
      </section>
    </React.Fragment>)}
  </article>;
}
