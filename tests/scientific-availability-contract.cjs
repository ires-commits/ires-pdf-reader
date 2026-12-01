'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'../ires-pdf-reader/assets/reader.js'),'utf8');
const start=source.indexOf('function scientificAvailabilityFromPayload(');
const end=source.indexOf('function scientificReadingAction(',start);
assert(start>0&&end>start,'English manifest normalizer must be independently testable');
const code=source.slice(start,end);
const base={schemaVersion:1,publication_id:93721,pdf_hash:'a'.repeat(64),language:'en',
 translated_pages:[1,3,7,7,0,500,2.4,-5],overlay_pages:[3,3,9,500,0]};
function parse(x,pub=93721,hash='a'.repeat(64),count=100){
 return vm.runInNewContext(code+';scientificAvailabilityFromPayload(payload,pub,hash,count)',{payload:x,pub,hash,count,Set,Number});
}
const result=parse(base);
assert(result);
assert.deepEqual([...result.translated].sort((a,b)=>a-b),[1,3,7]);
assert.deepEqual([...result.overlays],[3],'Overlay must reference stored English and a valid page');
assert.equal(parse({...base,pdf_hash:'b'.repeat(64)}),null,'No stale PDF status');
assert.equal(parse({...base,publication_id:93722}),null,'No different publication');
assert.equal(parse({...base,overlay_pages:null}),null,'Invalid payload cannot mark all pages as missing');
assert.equal(parse(base,93721,'a'.repeat(64),2).overlays.size,0,'No out-of-document pages');
assert.match(source,/scientificAvailabilityApi/);
assert.match(source,/availabilityNext\.onclick/);
assert.match(source,/markAvailabilityThumbnail\(button,n\)/);
assert.match(source,/loadScientificAvailability\(\)\.catch/);
console.log('PASS: hash-bound English availability, conservative overlay badges and reader navigation');
