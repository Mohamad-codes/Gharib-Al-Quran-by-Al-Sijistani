// Forms are keyed by surah, ayah and FIRST word of the excerpt, even when
// the user selects another word within the same phrase. Never change mushaf text.
const forms=require('./tashkeel.json');
const levels=[['off','Off'],['source','Shamela'],['guided','Guided']];
const validLevel=mode=>levels.some(([value])=>mode===value)?mode:'guided';
const plain=s=>s.replace(/[\u064B-\u0652\u0670]/gu,'');

function explain(item,level) {
  const clean=plain(item.meaning);
  const mode=validLevel(level);
  if(mode==='off')return {text:clean,kind:'off'};
  const [book,aid]=forms[item.key+':'+item.start]||[];
  // A changed glossary entry must never silently display an outdated wording.
  if(mode==='guided' && aid && plain(aid)===clean)return {text:aid,kind:'guided'};
  if(book && plain(book)===clean)return {text:book,kind:'source'};
  return {text:clean,kind:'unmarked'};
}
module.exports={levels,validLevel,plain,explain};
