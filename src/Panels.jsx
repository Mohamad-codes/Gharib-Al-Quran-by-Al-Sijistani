import React, { useEffect, useRef, useState } from 'react';
import { scripts, papers, highlights } from './Appearance';
import { Icon } from './Art';
const { meanings, entries, chapters, years, MIN_SIZE, MAX_SIZE, DEFAULT_SIZE }=require('./editions');
const {levels,explain}=require('./tashkeel');
const {western}=require('./indexQuran');
const trimArabic=text=>western(text).toLowerCase().replace(/[-\s'’]/g,'').replace(/[َ-ٰٟـ]/gu,'').replace(/[أإآٱ]/g,'ا');
const details=(quran,n)=>{
  const vs=quran.data[n-1].verses;
  return chapters[vs[0].s-1][0]+' · '+vs[0].key+' – '+vs.at(-1).key;
};

export function Dialog({title,close,children,variant=''}) {
  const panel=useRef(null);
  useEffect(()=>{
    const node=panel.current,last=document.activeElement;
    node.showModal();
    const item=node.querySelector('input[type=search]')||node.querySelector('.close');
    item?.focus({preventScroll:true});
    return ()=>{node.close(); if(last?.isConnected)last.focus({preventScroll:true});};
  },[]);
  return <dialog ref={panel} className={'sheet '+variant} aria-label={title} onCancel={e=>{e.preventDefault();close();}} onClick={e=>{if(e.target===panel.current)close();}}>
    <div className="interior">
      <div className="bar"><h2>{title}</h2><button className="icon-btn close" onClick={close} aria-label="Close"><Icon name="close"/></button></div>
      {children}
    </div>
  </dialog>;
}
export function Jump({quran,go,current}) {
  const [query,setQuery]=useState('');
  const input=western(query.trim());
  const numeric=/^\d+$/.test(input);
  const verse=/^\d+\s*[:/]\s*\d+$/.test(input)?quran.byKey[input.split(/[:/]/).map(Number).join(':')]:null;
  const list=chapters.map(([name,ar,count],i)=>({name,ar,count,s:i+1,n:quran.first[i+1]}))
    .filter(x=>!input||numeric&&+input===x.s||trimArabic(x.name+' '+x.ar).includes(trimArabic(input)));
  const page=numeric&&+input>=1&&+input<=604?+input:null;
  const first=page||verse?.number||list[0]?.n;
  return <>
    <form className="search" onSubmit={e=>{e.preventDefault();if(first)go(first,verse?.key||(!page&&list[0]?.s+':1'));}}>
      <Icon name="search" size={19}/><input aria-label="Find a surah, page, or verse" type="search" dir="auto" placeholder="Surah, page or verse (e.g. 12:45)" autoComplete="off" value={query} onChange={e=>setQuery(e.target.value)}/>
    </form>
    <div className="panel-scroll" key={query}>
      {page&&<button className="result direct" onClick={()=>go(page)}><Icon name="mushaf"/><span>Page {page}<small>{details(quran,page)}</small></span><Icon name="right" size={17}/></button>}
      {verse&&<button className="result direct" onClick={()=>go(verse.number,verse.key)}><Icon name="ayah"/><span>{chapters[verse.s-1][0]} {verse.key}<small>Page {verse.number}</small></span><Icon name="right" size={17}/></button>}
      {!first&&<p className="empty">No match. Enter a surah name, page 1–604, or surah and ayah separated by a colon.</p>}
      {list.map(x=><button key={x.s} onClick={()=>go(x.n,x.s+':1')} className={'result'+(x.s===current?' current':'')}>
        <span className="s-num">{x.s}</span>
        <span>{x.name}<small>{x.count} ayahs · Page {x.n}</small></span>
        <span lang="ar" dir="rtl" className="surah-ar">{x.ar}</span>
      </button>)}
    </div>
  </>;
}

export function Bookmarks({marks,remove,go,quran}) {
  return <div className="panel-scroll">
    {!marks.length&&<div className="empty"><Icon name="bookmark" size={29}/><h3>No saved pages yet</h3>Tap the bookmark next to the surah name to save a page here.</div>}
    {marks.map(key=>{
      const v=quran.byKey[key];
      return <div key={key} className="saved-line">
        <button className="result" onClick={()=>go(v.number,key)}><span>Page {v.number}<small>{chapters[v.s-1][0]} · {key}</small></span></button>
        <button className="icon-btn" onClick={()=>remove(key)} aria-label={'Remove bookmark '+key}><Icon name="bookmark" fill/></button>
      </div>
    })}
  </div>;
}
function SizePicker({prefs,change,sample}) {
  const size=prefs.size;
  const set=n=>change({size:Math.min(MAX_SIZE,Math.max(MIN_SIZE,n))});
  return <section className="size-picker">
    <div className="size-head">
      <h3 className="setting-title">Quran text size</h3>
      <button className="reset-size" onClick={()=>set(DEFAULT_SIZE)} disabled={size===DEFAULT_SIZE}>Reset to 30</button>
    </div>
    <div className="size-sample" lang="ar" dir="rtl" style={{fontSize:size+'px'}}>{sample}</div>
    <div className="size-row">
      <button className="icon-btn" disabled={size<=MIN_SIZE} onClick={()=>set(size-1)} aria-label="Smaller"><Icon name="minus" size={19}/></button>
      <input type="range" min={MIN_SIZE} max={MAX_SIZE} step="1" value={size} onChange={e=>set(+e.target.value)} aria-label="Quran text size"/>
      <output aria-live="polite">{size}</output>
      <button className="icon-btn" disabled={size>=MAX_SIZE} onClick={()=>set(size+1)} aria-label="Larger"><Icon name="plus" size={19}/></button>
    </div>
    <p className="size-help">{size>DEFAULT_SIZE?'Larger text wraps and scrolls within the same Mushaf page.':'At 30 or below, each Mushaf page fits on screen.'}</p>
  </section>;
}
const modeHelp={
  off:'Vowel marks are hidden in explanations only.',
  source:'Shows only marks found in the book.',
  guided:'Adds reading aids to partial source marks.'
};
function Tashkeel({prefs,change,kind}){
  const level=prefs.tashkeel;
  const note=kind==='unmarked'?'No source marks here. Try Guided.':
    kind==='source' && level==='guided'?'This explanation uses the book’s marks.':modeHelp[level];
  return <section className="tashkeel">
    <div className="vowels-head"><span>Tashkeel</span><span lang="ar" dir="rtl">التَّشْكِيل</span></div>
    <div role="group" aria-label="Explanation tashkeel" className="vowels-level">
      {levels.map(([value,name])=><button type="button" key={value} aria-pressed={value===level}
        onClick={()=>change({tashkeel:value})}>{name}</button>)}
    </div>
    <div className="vowels-info" aria-live="polite">{note}</div>
  </section>;
}
export function Options({prefs,change,onSource,quran,chooseEdition}) {
  const anchor=quran.byKey[prefs.anchor];
  return <div className="panel-scroll options">
    <h3 className="setting-title">Madinah Mushaf · Hafs</h3>
    <div className="hint-options editions" role="group" aria-label="Madinah edition">
      {years.map(year=><button key={year} aria-pressed={year===prefs.edition} onClick={()=>chooseEdition(year)}>{year} AH</button>)}
    </div>
    <div className="edition-page" aria-live="polite"><span>{chapters[anchor.s-1][0]} {anchor.key}</span><span>Page {anchor.number}</span></div>
    <SizePicker prefs={prefs} change={change} sample={quran.byKey['1:2'].words.slice(0,2).join(' ')}/>
    <h3 className="setting-title">Page background</h3>
    <div className="paper-palette" role="group" aria-label="Page background">
      {papers.map(([id,label,color])=><button key={id} onClick={()=>change({paper:id})} aria-pressed={id===prefs.paper}>
        <span className={'swatch '+id} style={{backgroundColor:color,color:id==='night'?'#ead6b0':'#653612'}}>
          {id===prefs.paper&&<Icon name="check" size={18}/>}
        </span>{label}
      </button>)}
    </div>
    <h3 className="setting-title">Quran font</h3>
    <div className="script-options" role="group" aria-label="Quran font">
      {scripts.map(([id,label])=><button key={id} aria-label={label} aria-pressed={prefs.script===id} onClick={()=>change({script:id})}>
        <span className="radio"/><span>{label}</span>
        <span aria-hidden="true" className="type-sample" lang="ar" dir="rtl" style={{fontFamily:id+',Kitab,Quran'}}>{quran.byKey['1:2'].words.slice(0,2).join(' ')}</span>
      </button>)}
    </div>
    <h3 className="setting-title">Word meanings</h3>
    <div className="hint-options" role="group" aria-label="Word meanings">
      {highlights.map(([id,label])=><button key={id} aria-pressed={prefs.hint===id} onClick={()=>change({hint:id})}>{label}</button>)}
    </div>
    <Tashkeel prefs={prefs} change={change}/>
    <h3>About <bdi dir="rtl" lang="ar">غريب القرآن للسجستاني</bdi></h3>
    <p>Choose the 1405, 1422 or 1439 AH Madinah page layout. Each uses the same Quran.com text, your chosen font and the same verse references. Swipe right to advance and left to go back.</p>
    <p>Tap the page to hide or restore the reading controls. Tap a word with a linked meaning for its Arabic explanation from Abū Bakr al-Sijistānī’s <i>Gharīb al-Qurʾān</i>, edited by Muḥammad Adīb ʿAbd al-Wāḥid Jamrān. Each passage links to its printed page on Shamela.</p>
    <p>The {entries.length.toLocaleString('en-US')} entries are a selection. The index combines manual checks and automated matches. Some excerpts are abridged or lightly punctuated. Check the original for the full context.</p>
    <p>Tashkeel applies to explanations and comparisons only. Shamela shows the partial marks matched to the book’s text. Guided adds editorial marks to help with pronunciation. These additions may contain errors and have not been independently reviewed.</p>
    <button className="textlink" onClick={()=>onSource(45)}>Read the book on Shamela <Icon name="link" size={16}/></button>
  </div>;
}
export function WordList({quran,page,select,show,enable}) {
  const list=entries.filter(e=>quran.byKey[e[0]].number===page).map(e=>meanings[e[0]+':'+e[1]]);
  return <div className="panel-scroll">
    {!list.length?<p className="empty">There are no word notes for page {page}.</p>:
      show?<p className="match-note">Select a word to read its explanation.</p>:
      <button className="textlink" onClick={enable}>Show amber highlights</button>}
    {list.map(item=><button className="result glossary" key={item.key+':'+item.start} onClick={()=>select(item)}>
      <span>{item.key}</span><span className="surah-ar" lang="ar" dir="rtl">{item.phrase}</span>
    </button>)}
  </div>;
}

// These comparisons are explicitly linked. No lookup by spelling across the Quran.
const comparisons=[['12:45:7','16:120:4','28:23:7','43:22:7'],['34:46:15','114:6:2'],['2:25:27','39:23:6']];
export function Definition({quran,item,onSource,go,prefs,change}) {
  const {phrase,key,page}=item;
  const rendered=explain(item,prefs.tashkeel);
  const verse=quran.byKey[key];
  const comparison=comparisons.find(group=>group.includes(key+':'+item.start));
  const others=(comparison||[]).map(id=>meanings[id]).filter(other=>other&&other!==item);
  return <div className="panel-scroll definition">
    <div className="word-title" lang="ar" dir="rtl">{phrase}</div>
    <div className="citation">{chapters[verse.s-1][0]} · {key}</div>
    <Tashkeel prefs={prefs} change={change} kind={rendered.kind}/>
    <div className="meaning" lang="ar" dir="rtl" aria-live="polite">{rendered.text}</div>
    <button className="source" onClick={()=>onSource(page)}>
      <Icon name="mushaf" size={23}/><span>Gharīb al-Qurʾān <small>Al-Sijistānī · p. {page} · Shamela</small></span><Icon name="link" size={18}/>
    </button>
    {item.method!=='hand'&&<p className="match-note">Automatically matched. Check the original for context.</p>}
    {others.length>0&&<><h3>In other verses</h3>
      {others.map(v=><button key={v.key} className="result glossary" onClick={()=>go(quran.byKey[v.key].number,v.key,v)}>
        <span>{v.key}</span><span className="surah-ar" lang="ar" dir="rtl">{explain(v,prefs.tashkeel).text}</span></button>)}</>}
  </div>;
}
