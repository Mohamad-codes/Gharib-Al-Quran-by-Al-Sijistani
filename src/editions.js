// The text and all glossary keys remain canonical. Only the line and page
// assignments depend on the printing. See licenses/Credits.txt for provenance.
const layouts=require('./layouts.json');
const {indexQuran,attachMeanings,starts}=require('./indexQuran');
const chapters=require('./chapters.json');
const entries=require('./meanings.json');
const source=indexQuran(require('./pages.json'),chapters);
const meanings=attachMeanings(source,entries);
const years=['1439','1422','1405'];
const defaultYear=years[0];
const cache=new Map();

// Each positive count in layouts.json is the number of words plus verse
// medallions. A stop sign stays with its word, and a rub' sign with the next
// word. Negative values are surah titles, zero is the opening basmala.
function buildEdition(year){
  const verses=Object.values(source.byKey);
  let vi=0,ti=0;
  const byKey={},first=[],counts=Array(605).fill(0);
  const data=layouts[year].map((lines,i)=>{
    const number=i+1, onPage=[];
    const rows=lines.map(count=>{
      if(count<0)return {title:-count};
      if(count===0)return {bismillah:true};
      const tokens=[];
      for(let n=0;n<count;n++){
        const v=verses[vi];
        if(!v)throw Error('Excess line units on page '+number);
        if(ti===0){
          if(v.a===1)first[v.s]=number;
          const linked={...v,number};
          byKey[v.key]=linked;
          onPage.push(linked);
        }
        let t;
        // A unit starts at any leading annotation and ends after its
        // associated lexical word (or at a verse number).
        do {
          t=v.tokens[ti++];
          tokens.push(t);
        }while(!t.pos&&!t.end);
        if(t.end){vi++;ti=0;}
        else while(ti<v.tokens.length && !v.tokens[ti].pos&&!v.tokens[ti].end)
          tokens.push(v.tokens[ti++]);
      }
      return {tokens};
    });
    if(ti||!onPage.length)throw Error('Incomplete verse on page '+number);
    return {number,verses:onPage,rows,juz:starts.filter(p=>p<=number).length};
  });
  if(data.length!==604||vi!==6236)throw Error('Incomplete edition '+year);
  for(const [key] of entries)counts[byKey[key].number]++;
  return {year,data,byKey,first,counts};
}
function getEdition(year){
  if(!years.includes(year))throw Error('Unknown Madinah layout');
  if(!cache.has(year))cache.set(year,buildEdition(year));
  return cache.get(year);
}
function startOfPage(index,n){
  return Number.isInteger(n) && index.data[n-1]?.verses[0].key;
}
function restoreReading(saved={}){
  const hasEdition=years.includes(String(saved.edition));
  const edition=hasEdition?String(saved.edition):defaultYear;
  const index=getEdition(edition);
  // Before the edition selector, pages followed the 1405 page boundaries.
  const legacy=hasEdition?index:source;
  const verseKey=k=>typeof k==='string' && Object.hasOwn(index.byKey,k);
  const anchor=verseKey(saved.anchor)?saved.anchor:startOfPage(legacy,saved.number)||'1:1';
  const marks=Array.isArray(saved.marks)?saved.marks:[];
  const bookmarks=[...new Set(marks.map(m=>verseKey(m)?m:startOfPage(legacy,m)).filter(Boolean))];
  return {edition,anchor,marks:bookmarks,number:index.byKey[anchor].number};
}
const DEFAULT_SIZE=30, MIN_SIZE=18, MAX_SIZE=48;
const validSize=n=>Number.isInteger(n)&&n>=MIN_SIZE&&n<=MAX_SIZE?n:DEFAULT_SIZE;
// A rightward drag turns the leaf toward the right and reveals the next page.
function swipeStep(dx,dy,width=320,elapsed=Infinity){
  const distance=Math.abs(dx);
  const threshold=Math.max(55,Math.min(110,width*.19));
  const flick=distance>=32 && elapsed>0 && distance/elapsed>=.5;
  return distance>1.4*Math.abs(dy) && (distance>=threshold||flick)?Math.sign(dx):0;
}
module.exports={getEdition,restoreReading,startOfPage,years,meanings,chapters,entries,
  DEFAULT_SIZE,MIN_SIZE,MAX_SIZE,validSize,swipeStep};
