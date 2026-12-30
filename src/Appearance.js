// Separate font faces keep the chosen outlines intact in browsers and native WebViews.
export const scripts=[
  ['Madina','DigitalKhatt Madina'],
  ['Kitab','Kitab'],
  ['KitabSemi','Kitab SemiBold'],
  ['KitabBold','Kitab Bold'],
  ['Quran','Amiri Quran']
];
export {papers} from './papers';
export const juzNames=['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر','الثالث عشر','الرابع عشر','الخامس عشر','السادس عشر','السابع عشر','الثامن عشر','التاسع عشر','العشرون','الحادي والعشرون','الثاني والعشرون','الثالث والعشرون','الرابع والعشرون','الخامس والعشرون','السادس والعشرون','السابع والعشرون','الثامن والعشرون','التاسع والعشرون','الثلاثون'];
const face=(family,src,format='ttf',weight='400')=>
  '@font-face{font-family:"'+family+'";src:url(data:font/'+format+';base64,'+src+') format("'+(format==='ttf'?'truetype':format)+'");font-weight:'+weight+';font-display:block}';
export const fontFace=[
  face('Quran',require('./font.json')),
  face('Kitab',require('./kitab.json')),
  face('KitabSemi',require('./kitabSemi.json')),
  face('KitabBold',require('./kitabBold.json')),
  face('Madina',require('./madina.json'),'woff2'),
  face('DM Sans',require('./sans.json'),'ttf','100 1000')
].join('');
export const highlights=[['ink','Subtle'],['amber','Amber'],['touch','On tap']];
export const pick=(options,key)=>options.find(x=>x[0]===key)?.[0]||options[0][0];
