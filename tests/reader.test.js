const test=require('node:test');
const assert=require('node:assert/strict');
const {indexQuran,attachMeanings,western,eastern}=require('../src/indexQuran');
const pages=require('../src/pages.json');
const chapters=require('../src/chapters.json');
const entries=require('../src/meanings.json');
const q=indexQuran(pages,chapters);
const links=attachMeanings(q,entries);

test('604 complete pages, 114 surahs and 6,236 consecutive ayahs',()=>{
  assert.equal(q.data.length,604);
  assert.equal(Object.keys(q.byKey).length,6236);
  assert.equal(chapters.length,114);
  assert.equal(q.data.flatMap(p=>p.rows).filter(r=>r.title).length,114);
  assert.equal(q.data.flatMap(p=>p.rows).filter(r=>r.bismillah).length,112);
  assert.equal(q.first[1],1);
  assert.equal(q.first[2],2);
  assert.equal(q.first[9],187);
  assert.ok(!q.data[186].rows.some(r=>r.bismillah));
  assert.equal(q.first[114],604);
  for(const [i,[,,count]] of chapters.entries()){
    for(let n=1;n<=count;n++) assert(q.byKey[(i+1)+':'+n]?.words.length>0);
  }
  for(const p of q.data) {
    assert.equal(p.rows.length,p.number<=2?8:15);
    assert.deepEqual(p.verses.flatMap(v=>v.tokens),p.rows.flatMap(r=>r.tokens||[]));
    assert.deepEqual(p.rows.filter(r=>r.tokens).map(r=>r.tokens.map(t=>t.value).join(' ')),
      pages[p.number-1].filter(Boolean).map(s=>s.trim().replace(/\s+/g,' ')));
  }
});

test('each glossary entry binds only to its declared positions',()=>{
  for(const [key,i,j,page,gloss] of entries) {
    assert.ok(page>=45&&page<=540&&Number.isInteger(page));
    assert.ok(gloss.length>1&&/[ء-ي]/.test(gloss)&&!gloss.includes('�'));
    for(let n=i;n<=j;n++) {
      const t=links[key+':'+n];
      assert.equal(t.meaning,gloss);
      assert.equal(t.phrase,q.byKey[key].words.slice(i-1,j).join(' '));
      assert.equal(t.page,page);
    }
  }
  assert.equal(Object.keys(links).length,entries.reduce((sum,[,i,j])=>sum+j-i+1,0));
  assert.throws(()=>attachMeanings(q,[entries[0],entries[0]]),/Overlapping/);
  assert.throws(()=>attachMeanings(q,[['2:1',2,2,45,'x']]),/Invalid/);
});

test('meanings remain specific to the verse and the occurrence',()=>{
  assert.equal(links['12:45:7'].meaning,'حين وزمان.');
  assert.equal(links['16:120:4'].meaning,'رجل جامع للخير يُقتدى به.');
  assert.equal(links['28:23:7'].meaning,'جماعة.');
  assert.equal(links['43:22:7'].meaning,'دين وملّة.');
  assert.equal(links['2:10:3'].phrase,'مَّرَضٌۭ');
  assert.equal(links['2:10:6'],undefined);
  assert.notEqual(links['34:46:15'].meaning,links['114:6:2'].meaning);
  assert.notEqual(links['2:25:27'].meaning,links['39:23:6'].meaning);
  assert.equal(links['1:6:1'].page,96);
  assert.equal(links['2:1:1'].page,45);
  assert.equal(links['2:6:6'].page,46);
  assert.equal(links['2:6:6'].phrase,links['36:10:3'].phrase);
  assert.equal(links['8:54:2'].phrase,'ءَالِ فِرْعَوْنَ');
  assert.equal(links['8:54:13'].phrase,'ءَالَ فِرْعَوْنَ');
  assert.equal(links['8:54:2'].meaning,links['8:54:13'].meaning);
  assert.equal(western('١٢:٤٥'),'12:45');
  assert.equal(eastern(604),'٦٠٤');
});
