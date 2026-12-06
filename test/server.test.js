import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from '../src/server.ts';
test('authenticated API imports, reads and prepares continuation',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'branch-api-'));
 const server=createServer({dir,token:'secret'});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port;
 const headers={authorization:'Bearer secret','content-type':'application/json'};
 try{
 assert.equal((await fetch(url+'/api/conversations')).status,401);
 const response=await fetch(url+'/api/conversations/a/import',{method:'POST',headers,body:JSON.stringify({provider:'generic',records:[{id:'1',role:'user',text:'Fix icons'}]})});
 assert.equal(response.status,200);
 const view=await response.json();
 assert.equal(view.nodes[0].title,'Fix icons');
 const prompt=await fetch(url+'/api/conversations/a/continuation',{method:'POST',headers,body:JSON.stringify({node:view.head})}).then(r=>r.json());
 assert.match(prompt.prompt,/Fix icons/);
 }finally{await new Promise(r=>server.close(r));rmSync(dir,{recursive:true,force:true})}
});
test('configured semantic callback processes only new source messages',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'branch-semantic-'));
 let calls=0;
 const server=createServer({dir,token:'secret',semanticExtractor:async ({messages,graph})=>{calls++;return messages.map(m=>({type:graph.nodes.length?'checkpoint':'objective',node:'A',title:'Semantic objective',source:m.id}))}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port+'/api/conversations/a/import',headers={authorization:'Bearer secret','content-type':'application/json'};
 try{const records=[{id:'1',role:'user',text:'Long conversation'}];
 for(let i=0;i<2;i++){const r=await fetch(url,{method:'POST',headers,body:JSON.stringify({records})});assert.equal(r.status,200);assert.equal((await r.json()).nodes[0].title,'Semantic objective')}
 assert.equal(calls,1);
 }finally{await new Promise(r=>server.close(r));rmSync(dir,{recursive:true,force:true})}
});
