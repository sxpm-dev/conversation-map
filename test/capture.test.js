import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,appendFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';import {join} from 'node:path';
import {CaptureRegistry} from '../src/capture.ts';
test('capture only explicitly attached files, persists registrations and skips unchanged files',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'branch-capture-'));const path=join(dir,'chat.jsonl');writeFileSync(path,'{"role":"user","text":"Fix icons"}\n');const updates=[];
 try{const registry=new CaptureRegistry(dir,async(id,provider,records)=>updates.push({id,provider,records}));
 await registry.attach({id:'chat',provider:'generic',path});
 await registry.poll();assert.equal(updates.length,1);
 appendFileSync(path,'{"role":"assistant","text":"Fixed: aligned"}\n');
 await registry.poll();assert.equal(updates.length,2);assert.equal(updates[1].records.length,2);
 const restarted=new CaptureRegistry(dir,async()=>{});assert.equal(restarted.list()[0].id,'chat');
 registry.detach('chat');assert.equal(registry.list().length,0);
 }finally{rmSync(dir,{recursive:true,force:true})}
});
