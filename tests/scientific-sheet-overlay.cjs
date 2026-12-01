'use strict';
/* Real production fallback: all saved English remains inside the PDF page. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('ires-pdf-reader/assets/reader.js','utf8');
function part(first,last){
 const a=source.indexOf(first),b=source.indexOf(last,a);
 assert.ok(a>=0&&b>a,'Missing production source anchors');
 return source.slice(a,b);
}
const policy=part('function scientificReadingAction(', 'async function render(');
const render=part('  function paintScientificPageSheet(', '  // Share the exact established OCR');
const entry={scientific:true,pdfVerified:true,readingComplete:true,
 scientificText:'Research heading\n\nEnglish paragraph with <script>attack</script> & figures.\nThe full second line remains.',
 ocrOverlay:false,verifiedOverlay:false,partial:false};
const labels={
 original:'Mostra originale',english:'Mostra inglese'
};
function node(tag,cls='',text){
 const classes=new Set(cls.split(/\s+/).filter(Boolean));
 return {tag,cls,text,children:[],dataset:{},attrs:{},style:{setProperty(k,v){this[k]=v;}},
  classList:{contains:x=>classes.has(x),toggle:x=>classes.has(x)?(classes.delete(x),false):(classes.add(x),true)},
  setAttribute(k,v){this.attrs[k]=v;},
  append(...items){this.children.push(...items);},
  querySelector(sel){return sel==='.ires-pdf-page-sheet-text'?this.children.find(x=>x.cls===sel.slice(1)):null;}
 };
}
function evaluate(subject,scale=1){
 const holder=node('section','pdf-slot');
 const state=new Map();
 const sandbox={el:node,holder,number:4,entry:subject,displayScale:scale,uiLang:'it',
  sheetOverlayState:state,
  scientificPagePresentation:e=>vm.runInNewContext(policy+';scientificPagePresentation(entry)',{entry:e})};
 const made=vm.runInNewContext(render+';paintScientificPageSheet(holder,number,entry,displayScale)',sandbox);
 return {made,holder,state,sandbox};
}
const {made,holder,state}=evaluate(entry);
assert.equal(made,true,'Bound, full English reading sheet is rendered');
assert.equal(holder.children.length,1);
const sheet=holder.children[0],toolbar=sheet.children[0],reading=sheet.children[1];
assert.equal(sheet.dataset.overlayMode,'reading-sheet','Fallback is never labeled certified typographic overlay');
assert.equal(reading.children.length,3,'Every saved English paragraph, including all lines, is present');
assert.equal(reading.children[2].text,entry.scientificText.split('\n\n')[1],'Text is passed as plain text, never HTML');
assert.ok(reading.children[2].text.includes('<script>attack</script>'));
assert.equal(sheet.classList.contains('is-showing-original'),false);
toolbar.children[1].onclick();
assert.equal(sheet.classList.contains('is-showing-original'),true);
assert.equal(toolbar.children[1].textContent,labels.english);
toolbar.children[1].onclick();
assert.equal(sheet.classList.contains('is-showing-original'),false);
assert.equal(toolbar.children[1].textContent,labels.original);
assert.equal(state.get(4).showOriginal,false);
assert.equal(evaluate({...entry,pdfVerified:false}).made,false,'Wrong or unchecked PDF identity cannot render sheet');
assert.equal(evaluate({...entry,readingComplete:false}).made,false,'Incomplete English cannot masquerade as integral sheet');
assert.equal(evaluate({...entry,scientificText:''}).made,false,'Empty English does not suppress original PDF');
assert.equal(evaluate({...entry,scientific:false}).made,false,'Ordinary documents are not affected');
console.log('PASS: PDF-hash-bound integral English sheet, original toggle, full text and fail-closed eligibility');
