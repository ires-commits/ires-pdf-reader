'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const js = fs.readFileSync('ires-pdf-reader/assets/reader.js', 'utf8');
const create = vm.runInNewContext(js.slice(js.indexOf('function createScientificPrefetch('),
 js.indexOf('async function render(')) + ';createScientificPrefetch', {AbortController, setTimeout});
const wait = () => new Promise(resolve => setTimeout(resolve, 10));

(async () => {
 const calls = [], cache = new Map(), pending = new Map();
 let active = true, current = 4, generation = 1;
 const pageSet = new Set([1, 2, 4, 5, 6, 8]);
 const queue = create({cache, isActive: () => active, visible: () => current, pages: () => pageSet,
  generation: () => generation, load: (number, signal) => {
   calls.push(number);
   return new Promise(resolve => pending.set(number, {resolve, signal}));
  }});
 const first = queue.get(4);
 queue.schedule();
 queue.schedule();
 await wait();
 assert.deepEqual(calls, [4, 5]);
 current = 5;
 const joined = queue.get(5);
 assert.strictEqual(joined, queue.get(5));
 pending.get(4).resolve('page four');
 pending.get(5).resolve('page five');
 assert.equal(await first, 'page four');
 assert.equal(await joined, 'page five');
 await wait();
 assert.deepEqual(calls, [4, 5, 6]);
 for (const number of [6, 8, 1, 2]) {
  assert.equal(calls.at(-1), number);
  pending.get(number).resolve(number === 8 ? null : 'English '+number);
  await wait();
 }
 assert.deepEqual(calls, [4, 5, 6, 8, 1, 2]);
 assert.equal(cache.get('en:5'), 'page five');
 assert.equal(cache.has('en:8'), false);
 queue.schedule();
 await wait();
 assert.equal(calls.length, 6);

 const retry = queue.get(8);
 await wait();
 const abandoned = pending.get(8);
 active = false;
 generation++;
 queue.reset();
 assert.equal(abandoned.signal.aborted, true);
 active = true;
 const fresh = queue.get(8);
 await wait();
 abandoned.resolve('obsolete');
 assert.equal(await retry, null);
 assert.equal(cache.has('en:8'), false);
 pending.get(8).resolve('new session');
 assert.equal(await fresh, 'new session');
 assert.equal(cache.get('en:8'), 'new session');
 console.log('PASS: foreground priority, sequential lookahead, shared cache, bounded retries and cancellation');
})().catch(error => { console.error(error); process.exitCode = 1; });
