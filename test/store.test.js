import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {Store} from '../src/store.ts';
test('durable conversation journal, deduplication, atomic invalid batch',()=>{
 const dir=mkdtempSync(join(tmpdir(),'branch-test-'));
 try{
 const s=new Store(dir);
 const e={id:'1',conversation:'a',type:'objective',node:'A',title:'Goal'};
 s.ingest('a',[e]);s.ingest('a',[e]);
 assert.throws(()=>s.ingest('a',[{...e,id:'2',node:'B'},{...e,id:'3',type:'focus',node:'missing'}]));
 assert.equal(new Store(dir).graph('a').view().nodes.length,1);
 assert.equal(s.graph('a').view().activity.length,1);
 assert.deepEqual(s.list().map(x=>x.id),['a']);
 s.remove('a');assert.equal(new Store(dir).list().length,0);
 }finally{rmSync(dir,{recursive:true,force:true})}
});
