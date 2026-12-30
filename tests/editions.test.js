const test=require('node:test');
const assert=require('node:assert/strict');
const {indexQuran}=require('../src/indexQuran');
const {getEdition,restoreReading,years,meanings,chapters,entries,validSize,swipeStep}=require('../src/editions');
const source=indexQuran(require('../src/pages.json'),chapters);
const layouts=require('../src/layouts.json');
for(const year of years)test(year+' preserves every verse, word, stop sign and glossary position',()=>{
  const q=getEdition(year);
  assert.equal(q.data.length,604);
  assert.deepEqual(Object.keys(q.byKey),Object.keys(source.byKey));
  const headings=[];
  let basmalas=0,markers=0,links=0;
  for(const p of q.data){
    assert.equal(p.rows.length,p.number<=2?8:15);
    const tokens=p.rows.flatMap(r=>r.tokens||[]);
    assert.deepEqual(tokens,p.verses.flatMap(v=>source.byKey[v.key].tokens));
    for(const v of p.verses){
      assert.equal(q.byKey[v.key].number,p.number);
      if(v.a===1)assert.equal(q.first[v.s],p.number);
    }
    for(const row of p.rows){
      if(row.title)headings.push(row.title);
      else if(row.bismillah)basmalas++;
      else for(const t of row.tokens){
        if(t.end)markers++;
        if(t.pos&&meanings[t.key+':'+t.pos])links++;
      }
    }
  }
  assert.deepEqual(headings,Array.from({length:114},(_,i)=>i+1));
  assert.equal(basmalas,112);
  assert.equal(markers,6236);
  assert.equal(links,2516);
  assert.equal(q.counts.reduce((a,b)=>a+b),entries.length);
});
test('Madinah printings have distinct line and page breaks',()=>{
  const [a,b,c]=years.map(getEdition);
  const changes=(x,y)=>Object.keys(x.byKey).filter(k=>x.byKey[k].number!==y.byKey[k].number).length;
  assert.equal(changes(a,b),0);
  assert.equal(changes(b,c),56);
  assert.notDeepEqual(layouts['1422'][275],layouts['1439'][275]);
  assert.notDeepEqual(layouts['1405'][275],layouts['1422'][275]);
  assert.equal(c.byKey['5:77'].number,121);
  assert.equal(a.byKey['5:77'].number,120);
});
test('Old numeric bookmarks migrate by ayah, even when the new page number differs',()=>{
  const saved=restoreReading({number:121,marks:[121,0,121,605,'bad']});
  assert.deepEqual(saved,{edition:'1439',number:120,anchor:'5:77',marks:['5:77']});
  const old=restoreReading({...saved,edition:'1405'});
  assert.equal(old.number,121);
  assert.deepEqual(restoreReading({...old,edition:'1439'}),saved);
  assert.equal(restoreReading({edition:'bad'}).number,1);
});
test('Size defaults to 30 and accepts integers from 18 through 48',()=>{
  for(const n of [undefined,0,17,49,32.5,null,'38'])assert.equal(validSize(n),30);
  for(let n=18;n<=48;n++)assert.equal(validSize(n),n);
});
test('Right advances, left returns, brief or vertical gestures do neither',()=>{
  assert.equal(swipeStep(100,-12),1);
  assert.equal(swipeStep(-90,22),-1);
  assert.equal(swipeStep(25,1),0);
  assert.equal(swipeStep(66,110),0);
});
test('Page turns distinguish a flick from a slow partial drag',()=>{
  for(const sign of [-1,1]){
    assert.equal(swipeStep(sign*40,1,390,60),sign);
    assert.equal(swipeStep(sign*40,1,390,400),0);
    assert.equal(swipeStep(sign*28,0,390,40),0);
    assert.equal(swipeStep(sign*60,60,390,60),0);
    assert.equal(swipeStep(sign*78,10,390,900),sign);
    assert.equal(swipeStep(sign*78,10,820,900),0);
    assert.equal(swipeStep(sign*135,10,1024,900),sign);
  }
});
