const test=require('node:test');
const assert=require('node:assert/strict');
const {entries,meanings}=require('../src/editions');
const forms=require('../src/tashkeel.json');
const {plain,validLevel,explain}=require('../src/tashkeel');

test('Every reading only changes vowel marks and keeps the original word and source page',()=>{
  assert.equal(Object.keys(forms).length,entries.length);
  let sources=0;
  for(const [key,start,end,page,raw] of entries){
    const id=key+':'+start, item=meanings[id], bare=plain(raw);
    assert.ok(Object.hasOwn(forms,id),id);
    const [book,aid]=forms[id];
    for(const text of [book,aid].filter(Boolean)){
      assert.equal(plain(text),bare,id);
      assert.doesNotMatch(text,/[\u064B-\u0650\u0652]\u0651?[\u064B-\u0650\u0652]|\u0651\u0651/u,id);
    }
    const original=item.phrase;
    assert.equal(explain(item,'off').text,bare);
    assert.equal(explain(item,'source').text,book||bare);
    assert.equal(explain(item,'guided').text,aid||book);
    assert.match(explain(item,'guided').text,/[\u064B-\u0650\u0652]/u,id);
    if(book)sources++;
    for(let i=start;i<=end;i++)assert.equal(meanings[key+':'+i],item);
    assert.equal(item.page,page);
    assert.equal(item.phrase,original);
    assert.equal(item.meaning,raw);
  }
  assert.equal(sources,1242);
});
test('Source and added reading aids stay distinct, including unmarked definitions',()=>{
  const entry=meanings['1:6:1'];
  assert.equal(validLevel(null),'guided');
  assert.equal(validLevel('source'),'source');
  assert.equal(explain(entry,'source').kind,'unmarked');
  assert.equal(explain(entry,'source').text,'أرشدنا.');
  assert.equal(explain(entry,'guided').text,'أَرْشِدْنَا.');
  assert.equal(explain({...entry,meaning:'أخرى.'},'guided').text,'أخرى.');
  assert.equal(plain('أَ إِ آ ؤ ئ ة عَّ جْ تُ تٍ'),'أ إ آ ؤ ئ ة ع ج ت ت');
});
test('Four explanations of ummah still refer to four different occurrences',()=>{
  const ids=['12:45:7','16:120:4','28:23:7','43:22:7'];
  for(const level of ['off','source','guided']){
    const definitions=ids.map(id=>explain(meanings[id],level).text);
    assert.equal(new Set(definitions).size,4);
    assert.deepEqual(definitions.map(plain),['حين وزمان.','رجل جامع للخير يقتدى به.','جماعة.','دين وملة.']);
  }
});
