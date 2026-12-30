// Word ordinals start at one. Pause signs and medallions never consume an ordinal.
const digits = '٠١٢٣٤٥٦٧٨٩';
const western = s => s.replace(/[٠-٩]/g, c => String(digits.indexOf(c)));
const eastern = n => String(n).replace(/\d/g, c => digits[+c]);
const starts = [1,22,42,62,82,102,121,142,162,182,201,222,242,262,282,302,322,342,362,382,402,422,442,462,482,502,522,542,562,582];
function indexQuran(pages, chapters) {
  let s=1, a=1, at=0, verse, markers=0;
  const byKey={}, first=[];
  const data = pages.map((lines,i)=>{
    const number=i+1, verses=[], rows=[];
    let blanks=0;
    for (const raw of lines) {
      if(!raw) { blanks++; continue; }
      if(a===1 && at===0) {
        first[s]=number;
        // A surah title can occupy the last line of the preceding leaf.
        if (s===1 || s===2 || s===9 || blanks>=2) rows.push({title:s});
        if(s!==1 && s!==9) rows.push({bismillah:true});
      }
      const tokens=[];
      for(const value of raw.trim().split(/\s+/)) {
        const key=s+':'+a;
        if(!verse) {
          verse={s,a,key,number,words:[],tokens:[]};
          byKey[key]=verse;
          verses.push(verse);
        }
        const end=/^[٠-٩]+$/.test(value);
        const word=/[ء-يٱ]/.test(value);
        const token={value,key,end,pos:word?++at:0};
        if(word) verse.words.push(value);
        tokens.push(token);
        verse.tokens.push(token);
        if(end) {
          if(+western(value)!==a || !at) throw Error('Invalid verse boundary at '+key);
          markers++;
          verse=null;
          at=0;
          if(a===chapters[s-1][2]) {s++;a=1;} else a++;
        }
      }
      rows.push({tokens});
      blanks=0;
    }
    if(blanks) rows.push({title:s});
    if(verse) throw Error('Unexpected split verse on page '+number);
    return {number,verses,rows,juz:starts.filter(p=>p<=number).length};
  });
  if(s!==115 || data.length!==604 || markers!==6236) throw Error('Incomplete Mushaf');
  return {data,byKey,first};
}
function attachMeanings(index,entries) {
  const links=Object.create(null);
  for (const [key,start,end,page,meaning,method] of entries) {
    const verse=index.byKey[key];
    if(!verse || !verse.words[end-1] || start<1 || start>end) throw Error('Invalid range '+key);
    const item={key,start,end,page,meaning,method,phrase:verse.words.slice(start-1,end).join(' ')};
    for(let i=start;i<=end;i++){
      const id=key+':'+i;
      if(links[id]) throw Error('Overlapping entry '+id);
      links[id]=item;
    }
  }
  return links;
}
module.exports={starts,indexQuran,attachMeanings,western,eastern};
