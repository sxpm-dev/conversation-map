import test from 'node:test';
import assert from 'node:assert/strict';
import { extract, normalize } from '../packages/core/src/extraction.ts';
import { Graph } from '../packages/core/src/graph.ts';
test('explicit user steering and assistant outcomes produce branching and revisit',()=>{
 const messages=[
 {id:'1',role:'user',text:'Fix icons'},
 {id:'2',role:'user',text:'Also improve artifacts'},
 {id:'3',role:'assistant',text:'Blocked: renderer unavailable'},
 {id:'4',role:'user',text:'Back to fix icons'},
 {id:'5',role:'assistant',text:'Fixed: icons are consistent'},
 ];
 const g=new Graph(extract('demo',messages));
 assert.equal(g.view().nodes.length,2);
 assert.equal(g.view().nodes[1].parent,g.view().nodes[0].id);
 assert.equal(g.view().nodes[1].status,'blocked');
 assert.equal(g.view().nodes[0].status,'completed');
 assert.equal(g.view().head,g.view().nodes[0].id);
});
test('normalizes provider messages without importing tool instructions',()=>{
 const r=normalize('claude',[{type:'user',uuid:'1',message:{content:[{type:'text',text:'Fix icons'}]}},{type:'assistant',uuid:'2',message:{content:[{type:'tool_use',name:'shell'}]}}]);
 assert.equal(r.length,1);assert.equal(r[0].text,'Fix icons');
});
test('routine clarification and completion statements do not create extra objectives',()=>{
 const messages=[{id:'a',role:'user',text:'Please fix the icons'},{id:'b',role:'assistant',text:'Should I use the existing sizes?'},{id:'c',role:'user',text:'Yes, keep the existing sizes.'},{id:'d',role:'assistant',text:'I fixed the icons and verified the alignment.'},{id:'e',role:'user',text:'Instead, improve the artifacts'}];
 const view=new Graph(extract('demo',messages)).view();
 assert.equal(view.nodes.length,2);assert.equal(view.nodes[0].status,'superseded');assert.equal(view.relationships[0].type,'supersedes');
});
test('Codex and Claude transcript fixtures yield equivalent decision graph',()=>{
 const a=[{type:'response_item',payload:{type:'message',role:'user',content:[{type:'input_text',text:'Fix icons'}]}},{type:'response_item',payload:{type:'message',role:'assistant',content:[{type:'output_text',text:'Fixed: aligned'}]}}];
 const b=[{type:'user',uuid:'1',message:{content:[{type:'text',text:'Fix icons'}]}},{type:'assistant',uuid:'2',message:{content:[{type:'text',text:'Fixed: aligned'}]}}];
 for(const [provider,records] of [['codex',a],['claude',b]]){const g=new Graph(extract(provider,normalize(provider,records)));assert.equal(g.view().nodes[0].title,'Fix icons');assert.equal(g.view().nodes[0].status,'completed')}
});
