'use dom';
import React, { useCallback, useEffect, useState } from 'react';
import { fontFace, scripts, papers, highlights, pick, juzNames } from './Appearance';
import { Icon, PageBadge } from './Art';
import { Leaf, Ayahs } from './Reading';
import { Pager } from './Pager';
const {getEdition,restoreReading,startOfPage,chapters,validSize,DEFAULT_SIZE}=require('./editions');
import { Dialog, Jump, Options, Bookmarks, WordList, Definition } from './Panels';
import './reader.css';

const {validLevel}=require('./tashkeel');
const {eastern,starts}=require('./indexQuran');
const names={juz:'Choose a juz',jump:'Go to',settings:'Reading settings',saved:'Bookmarks',meaning:'Word meaning',words:'Word meanings'};
const valid=n=>Number.isInteger(n)&&n>=1&&n<=604;

function pageInfo(quran,page,focus){
  const first=page.verses[0].s, last=page.verses.at(-1).s;
  const current=focus?quran.byKey[focus].s:first;
  const title=chapters[current-1][0];
  const multiple=first!==last&&!focus;
  const toolbarTitle=multiple?title+' – '+chapters[last-1][0]:title;
  return {first,last,current,title,multiple,toolbarTitle};
}

// The folio and running titles travel with the text in full screen.
const Sheet=React.memo(function Sheet({quran,page,focus,immersive,setDialog,readingOnly,mode,...props}) {
  const {current,toolbarTitle}=pageInfo(quran,page,focus);
  const number=page.number;
  const actions={...props,page,focus};
  const stageClick=e=>{
    if(e.target.closest('button') || window.getSelection?.()?.toString())return;
    readingOnly(!immersive);
  };
  return <>
    {immersive&&<div className="running-head">
      <button lang="ar" dir="rtl" aria-label={'Choose surah, '+toolbarTitle} onClick={()=>setDialog('jump')}>{chapters[current-1][1]}</button>
      <button lang="ar" dir="rtl" aria-label={'Juz '+page.juz} onClick={()=>setDialog('juz')}>الجزء {juzNames[page.juz-1]}</button>
    </div>}
    <div className="stage" onClick={stageClick}>
      {mode==='Mushaf'?<Leaf {...actions}/>:<Ayahs {...actions}/>}
    </div>
    {immersive&&<div className={'folio'+(number%2?' odd':'')}>
      <button className="folio-page" aria-label={'Jump to page, page '+number+' of 604'} onClick={()=>setDialog('jump')}>
        <PageBadge label={eastern(number)} flip={!!(number%2)}/>
      </button>
      <button className="reveal" aria-label="Show reading controls" title="Show reading controls" onClick={()=>readingOnly(false)}>
        <svg viewBox="0 0 36 16" width="28" height="14" aria-hidden="true" fill="currentColor">
          {[8,18,28].map(x=><circle key={x} cx={x} cy="8" r="2"/>)}
        </svg>
      </button>
    </div>}
  </>;
});

export default function Reader({initial={},dismiss=0,onSave,onSheet,onSource,onImmersive}) {
  const [prefs,setPrefs]=useState(()=>({
    ...restoreReading(initial),
    script:pick(scripts,initial.script),
    paper:pick(papers,initial.dark?'night':initial.paper),
    hint:pick(highlights,initial.hint||(initial.show===false?'touch':'ink')),
    size:validSize(initial.size),
    tashkeel:validLevel(initial.tashkeel)
  }));
  const [mode,setMode]=useState('Mushaf');
  const [immersive,setImmersive]=useState(true);
  const [seeking,setSeeking]=useState(null);
  const [dialog,setDialog]=useState('');
  const [focus,setFocus]=useState(null);
  const [item,setItem]=useState(null);
  const [notice,setNotice]=useState('');
  const {number,marks,paper,script,hint,edition,size}=prefs;
  const quran=getEdition(edition);
  const counts=quran.counts;
  const dark=paper==='night';
  const page=quran.data[number-1], saved=marks.some(k=>quran.byKey[k].number===number);
  const {first,last,current,title,multiple,toolbarTitle}=pageInfo(quran,page,focus);
  const change=patch=>setPrefs(p=>({...p,...patch}));
  // In a scrolling view the first visible ayah may be far below the page start.
  // Prefer an explicitly selected verse while it is still visible.
  const visibleVerse=()=>{
    const root=document.querySelector('[data-position=current] :is(.large-page,.ayah-scroll)');
    if(!root || root.scrollTop<1)return prefs.anchor;
    const frame=root.getBoundingClientRect();
    let top;
    for(const node of root.querySelectorAll('[data-verse]')){
      const rect=node.getBoundingClientRect();
      if(rect.top>=frame.bottom)break;
      if(rect.bottom<=frame.top+6)continue;
      if(node.dataset.verse===focus)return focus;
      top??=node.dataset.verse;
    }
    return top||prefs.anchor;
  };
  const showSettings=()=>{
    const anchor=visibleVerse();
    if(anchor!==prefs.anchor)change({anchor});
    setDialog('settings');
  };
  const chooseEdition=year=>{
    if(year===edition)return;
    const dest=getEdition(year);
    setSeeking(null);
    if(focus && focus!==prefs.anchor)setFocus(null);
    change({edition:year,number:dest.byKey[prefs.anchor].number});
  };
  const close=()=>{setDialog('');setItem(null);};
  const go=(n,key=null,other=null)=>{
    if(!valid(n))return;
    setFocus(key||null);
    change({number:n,anchor:key||startOfPage(quran,n)});
    if(other)open(other); else close();
  };
  const open=useCallback(entry=>{setItem(entry);setDialog('meaning');},[]);
  const toggle=()=>{
    if(saved){
      const onPage=marks.filter(k=>quran.byKey[k].number===number);
      if(onPage.length>1){setDialog('saved');return;}
      change({marks:marks.filter(k=>k!==onPage[0])});
    }else{
      const anchor=visibleVerse();
      change({anchor,marks:[anchor,...marks]});
    }
    setNotice(saved?'Bookmark removed':'Page '+number+' bookmarked');
  };
  useEffect(()=>{onSave(prefs).catch(()=>setNotice('Unable to save on this device'));},[prefs]);
  useEffect(()=>{onSheet(!!dialog);},[dialog]);
  useEffect(()=>{if(dismiss){if(dialog)close();else setImmersive(false);}},[dismiss]);
  useEffect(()=>{onImmersive?.(immersive);},[immersive]);
  useEffect(()=>{
    const sync=()=>{if(!document.fullscreenElement)setImmersive(false)};
    document.addEventListener('fullscreenchange',sync);
    return ()=>document.removeEventListener('fullscreenchange',sync);
  },[]);
  const readingOnly=useCallback(next=>{
    setNotice('');
    if(next && !onImmersive && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(()=>{});
    } else if(!next && document.fullscreenElement)document.exitFullscreen().catch(()=>{});
    setImmersive(next);
  },[onImmersive]);
  useEffect(()=>{
    if(!notice)return;
    const id=setTimeout(()=>setNotice(''),2100);
    return ()=>clearTimeout(id);
  },[notice]);
  useEffect(()=>{
    const keys=e=>{
      if(dialog||e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='INPUT')return;
      if(e.key==='Escape')readingOnly(false);
      if(e.key==='f')readingOnly(!immersive);
      if(e.key==='ArrowLeft')go(number+1);
      if(e.key==='ArrowRight')go(number-1);
      if(e.key==='/'){e.preventDefault();setDialog('jump');}
    };
    document.addEventListener('keydown',keys);
    return ()=>document.removeEventListener('keydown',keys);
  },[number,dialog,immersive,edition]);
  const setView=label=>{
    if(mode===label)return;
    setMode(label);
    setNotice(label==='Ayah'?'Ayah view':'Mushaf view');
  };
  const commitSeek=e=>{
    const n=Number(e.currentTarget.value);
    setSeeking(null);
    if(n!==number)go(n);
  };
  return <div className={'reader'+(dark?' dark':'')+(immersive?' immersive':'')}
    data-edition={edition} data-size={size} data-script={script} data-paper={paper} data-hint={hint} style={{'--script':script,'--paper':papers.find(x=>x[0]===paper)[2]}}>
    <style>{fontFace}</style>
    {!immersive&&<header>
      <div className="top">
        <div className="tools">
          <button className="icon-btn" title="Reading settings" aria-label="Reading settings" onClick={showSettings}><Icon name="settings"/></button>
          <button className="icon-btn" title="Bookmarks" aria-label="Bookmarks" onClick={()=>setDialog('saved')}><Icon name="saved"/></button>
        </div>
        <button className="chapter" onClick={()=>setDialog('jump')} aria-label={'Choose surah, '+toolbarTitle+', Juz '+page.juz}>
          <span className="chapter-name">
            <span>{title}{multiple&&<span className="chapter-end"> – {chapters[last-1][0]}</span>}</span>
            <Icon name="down" size={14}/>
          </span>
          <small>Juz {page.juz}{multiple&&<span className="chapter-count"> · {last-first+1} surahs</span>}</small>
        </button>
        <div className="tools">
          <button className="icon-btn bookmark" onClick={toggle} aria-label={saved?'Remove bookmark':'Bookmark page'} aria-pressed={saved}><Icon name="bookmark" fill={saved}/></button>
          <button className="icon-btn" title="Full screen" aria-label="Full screen" onClick={()=>readingOnly(true)}><Icon name="expand" size={22}/></button>
        </div>
      </div>
    </header>}
    <main>
      <Pager key={mode+edition} number={number} total={quran.data.length} blocked={!!dialog} onTurn={go}>
        {(n,isCurrent)=><Sheet quran={quran} page={quran.data[n-1]} mode={mode}
          immersive={immersive} setDialog={setDialog} readingOnly={readingOnly}
          anchor={isCurrent?prefs.anchor:startOfPage(quran,n)} focus={isCurrent?focus:null}
          isCurrent={mode==='Ayah'||size>DEFAULT_SIZE?isCurrent:undefined}
          open={open} active={isCurrent?item:null} show script={script} size={size}/>}
      </Pager>
      {notice&&<div className="toast" role="status">{notice}</div>}
    </main>
    {!immersive&&<footer>
      <div className="seek">
        <input type="range" dir="rtl" min="1" max="604" aria-label="Page slider" value={seeking??number}
          style={{'--progress':(((seeking??number)-1)/603*100)+'%'}}
          onChange={e=>setSeeking(+e.target.value)} onPointerUp={commitSeek} onPointerCancel={()=>setSeeking(null)}
          onKeyUp={commitSeek} onBlur={commitSeek}/>
      </div>
      <div className="bottom">
        <div className="switch" role="group" aria-label="Reading mode">
          {['Mushaf','Ayah'].map(label=>
            <button key={label} aria-label={label} title={label} aria-pressed={mode===label} onClick={()=>setView(label)}>
              <Icon name={label.toLowerCase()} size={19}/><span>{label}</span>
            </button>)}
        </div>
        <nav aria-label="Page navigation">
          <button className="turn" disabled={number===604} onClick={()=>go(number+1)} aria-label="Next page"><Icon name="left" size={19}/></button>
          <button className="pagenum" onClick={()=>setDialog('jump')} aria-label={'Jump to page, page '+number+' of 604'}>
            <span aria-live="polite"><strong>{seeking??number}</strong><i>/</i>604</span>
          </button>
          <button className="turn" disabled={number===1} onClick={()=>go(number-1)} aria-label="Previous page"><Icon name="right" size={19}/></button>
        </nav>
        <button className="wordlist" onClick={()=>setDialog('words')} aria-label={'List '+counts[number]+' meanings'} title="Word meanings">
          <Icon name="words" size={20}/><span>Words</span><b>{counts[number]}</b>
        </button>
      </div>
    </footer>}
    {dialog&&<Dialog key={dialog+(item?.key||'')} title={names[dialog]} close={close} variant={dialog}>
      {dialog==='juz'&&<div className="panel-scroll">{starts.map((n,i)=>
        <button key={n} className={'result'+(i+1===page.juz?' current':'')} onClick={()=>go(n)}>
          <span>Juz {i+1}<small>Page {n}</small></span><span className="surah-ar" dir="rtl" lang="ar">الجزء {juzNames[i]}</span>
        </button>)}</div>}
      {dialog==='jump'&&<Jump quran={quran} go={go} current={current}/>}
      {dialog==='saved'&&<Bookmarks quran={quran} marks={marks} remove={key=>change({marks:marks.filter(k=>k!==key)})} go={go}/>}
      {dialog==='meaning'&&<Definition quran={quran} prefs={prefs} change={change} item={item} go={go} onSource={onSource}/>}
      {dialog==='words'&&<WordList quran={quran} page={number} select={open} show={hint!=='touch'} enable={()=>change({hint:'amber'})}/>}
      {dialog==='settings'&&<Options quran={quran} chooseEdition={chooseEdition} prefs={prefs} change={change} onSource={onSource}/>}
    </Dialog>}
  </div>;
}
