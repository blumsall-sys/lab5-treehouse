import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
const runtime=JSON.parse(readFileSync('public/content/runtime.json'));
test('streaming manifest references complete, correctly sized deployable files',()=>{
 for(const asset of [...runtime.world.files,...['environment','host','terminal','decoder'].map(key=>runtime[key])]){
  assert.ok(asset.path.startsWith('assets/optimized/'));
  assert.equal(statSync(`public/${asset.path}`).size,asset.bytes,asset.path);
 }
 assert.equal(runtime.world.lodLevels,3);
 assert.ok(runtime.host.bytes+runtime.terminal.bytes<10_000_000);
 assert.deepEqual(runtime.host.animations,['IDLE ACTION','TALKING ACTION']);
});
test('full-detail export preserves all interior and protected splat records',()=>{
 const report=JSON.parse(readFileSync('docs/SPLAT_PRESERVATION.json'));
 assert.equal(report.protected_unchanged,true);
 const interior=report.splats['Rustic wooden studio with sunset'];
 assert.equal(interior.source,interior.retained);
 assert.equal(report.total_retained,2773408);
});
