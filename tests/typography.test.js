const test=require('node:test');
const assert=require('node:assert/strict');
const {starts}=require('../src/indexQuran');
const {displayTokens}=require('../src/typesetting');
const Quran=require('../src/editions').getEdition('1439');
test('Print layout preserves every source token, ayah and glossary position',()=>{
  let original=0;
  for(const page of Quran.data){
    const rows=page.rows;
    assert.equal(rows.length,page.number<=2?8:15);
    for(const row of rows.filter(r=>r.tokens)){
      assert(!row.tokens[0].end);
      const tokens=displayTokens(row.tokens);
      assert.equal(tokens.map(t=>t.value).join(''),row.tokens.map(t=>t.value).join(''));
      const ordinals=ts=>ts.filter(t=>t.pos).map(t=>[t.key,t.pos]);
      assert.deepEqual(ordinals(tokens),ordinals(row.tokens.filter(t=>!(t.key==='5:52'&&t.pos===13))));
      original+=tokens.filter(t=>t.end).length;
    }
  }
  assert.equal(original,6236);
});
test('An-Nahl 276 has the expected medallions on lines 3 and 10',()=>{
  const page=Quran.data[275],rows=page.rows;
  assert.equal(page.juz,14);
  assert.equal(rows[2].tokens.at(-1).value,'٨٠');
  assert.equal(rows[9].tokens.at(-1).value,'٨٤');
  assert.equal(rows[14].tokens.at(-1).value,'٨٧');
  assert.equal(require('../src/editions').getEdition('1422').data[275].rows[3].tokens[0].value,'٨٠');
  assert.equal(starts.length,30);
  starts.forEach((start,i)=>assert.equal(Quran.data[start-1].juz,i+1));
});
test('All five offline font faces are bundled',()=>{
  for (const [file,len] of [['kitab',264300],['kitabSemi',77488],['kitabBold',260088],['madina',807648],['font',null]]){
    const binary=Buffer.from(require('../src/'+file+'.json'),'base64');
    if(len)assert.equal(binary.length,len);
    assert.equal(binary.readUInt32BE(),file==='madina'?0x774f4632:0x10000);
  }
});
