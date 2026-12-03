'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const js=fs.readFileSync('ires-pdf-reader/assets/reader.js','utf8');
const css=fs.readFileSync('ires-pdf-reader/assets/reader.css','utf8');
function slice(start,end){
 const a=js.indexOf(start),b=js.indexOf(end,a);
 assert.ok(a>=0&&b>a,'Missing code anchor');
 return js.slice(a,b);
}
function node(){const attrs={};return {attrs,setAttribute:(k,v)=>attrs[k]=v};}
const toolsToggle=node(),dockMore=node(),extraTools=node(),classes=new Set();
extraTools.classList={toggle:(name,on)=>on?classes.add(name):classes.delete(name),contains:n=>classes.has(n)};
const panel=slice(' function setToolsOpen(open){',' function toggleEnglish(){');
vm.runInNewContext(panel+';setToolsOpen(true)',{toolsToggle,dockMore,extraTools});
assert.ok(classes.has('is-open'));assert.equal(extraTools.attrs['aria-hidden'],'false');
vm.runInNewContext(panel+';setToolsOpen(false)',{toolsToggle,dockMore,extraTools});
assert.ok(!classes.has('is-open'));assert.equal(extraTools.attrs['aria-hidden'],'true');
const language={value:'fr',onchange(){this.changed=true;}},translate={click(){this.calls=(this.calls||0)+1;}};
vm.runInNewContext(slice(' function toggleEnglish(){',' function focusReaderSearch(){')+';toggleEnglish()', {language,translate});
assert.equal(language.value,'en');assert.equal(language.changed,true);assert.equal(translate.calls,1);
const progressFill={style:{}},progressTrack=node(),availabilityCurrent={dataset:{}};
vm.runInNewContext(slice('  function updateAvailabilityCurrent(){','  function paintAvailabilityMarks(){')+';updateAvailabilityCurrent()', {
 page:5,doc:{numPages:20},progressFill,progressTrack,availabilityMode:()=>'',availabilityCurrent,uiLang:'it'
});
assert.equal(progressFill.style.width,'25%');
assert.equal(progressTrack.attrs['aria-valuenow'],'25');
assert.equal(progressTrack.attrs['aria-valuetext'],'Pagina 5 / 20');

const bookmarkCode=slice('  function syncBookmarkDock(){','  function showBookmarks(){');
const dockBookmark={
 attrs:{},children:[{textContent:'☆'}],querySelector(s){return s==='.ires-pdf-dock-icon'?this.children[0]:null;},
 setAttribute(k,v){this.attrs[k]=v;}
};
const bookmarkCounters={saved:0,shown:0};
const bookmarkState={bookmarks:[],page:5,uiLang:'it',dockBookmark,
 persistBookmarks(){bookmarkCounters.saved++;},showBookmarks(){bookmarkCounters.shown++;}};
vm.runInNewContext(bookmarkCode+';toggleQuickBookmark();syncBookmarkDock()',bookmarkState);
assert.equal(bookmarkState.bookmarks.length,1,'One tap saves without prompting');
assert.equal(dockBookmark.children[0].textContent,'★');
assert.equal(dockBookmark.attrs['aria-pressed'],'true');
vm.runInNewContext(bookmarkCode+';toggleQuickBookmark();syncBookmarkDock()',bookmarkState);
assert.equal(bookmarkState.bookmarks.length,0,'Second tap removes bookmark');
assert.equal(dockBookmark.attrs['aria-pressed'],'false');

for(const call of ['dockEnglish.onclick=toggleEnglish','dockSearch.onclick=focusReaderSearch',
 'dockBookmark.onclick=()=>toggleQuickBookmark()','dockMore.onclick=()=>setToolsOpen',
 'root.addEventListener(\'keydown\'','workspace,mobileDock)'])assert.ok(js.includes(call),call);
for(const rule of ['.ires-pdf-mobile-dock{','grid-template-columns:repeat(5',
 'env(safe-area-inset-bottom','@media(prefers-reduced-motion:reduce)',
 '.ires-pdf-document-progress-fill'])assert.ok(css.includes(rule),rule);
console.log('PASS: responsive Reader chrome and production action handlers');
