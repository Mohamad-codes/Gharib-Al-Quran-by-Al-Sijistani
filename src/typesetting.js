// Position combining stop signs on their preceding word to avoid isolated marks.
// Keep word numbering and the underlying Unicode sequence of marks intact.
function displayTokens(tokens){
  const out=[];
  for(const t of tokens){
    const prev=out.at(-1);
    // The line feed splits the final tāʾ marbūṭah of دَائِرَة in 5:52.
    // Join for shaping only. Subsequent glossary ordinals are unchanged.
    const split=t.key==='5:52' && t.pos===13 && prev?.pos===12;
    if(split || /^[\u06d6-\u06dc]$/u.test(t.value)&&prev?.pos&&prev.key===t.key)
      out[out.length-1]={...prev,value:prev.value+t.value};
    else out.push(t);
  }
  return out;
}
module.exports={displayTokens};
