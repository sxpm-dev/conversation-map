import test from 'node:test';import assert from 'node:assert/strict';
import {Graph,extractSemantic} from '../packages/core/src/index.ts';
test('host semantic model can produce multiple evidence-backed objectives from one message',async()=>{
 const messages=[{id:'m1',role:'user',text:'Fix icons and polish previews'}];
 const result=await extractSemantic('a',messages,async context=>{
  assert.equal(context.messages[0].id,'m1');
  return [{type:'objective',node:'icons',title:'Fix icons',source:'m1'},{type:'objective',node:'previews',title:'Polish previews',parent:'icons',source:'m1'}];
 });
 assert.equal(new Graph(result).view().nodes.length,2);
});
test('semantic model cannot invent source evidence or completion',async()=>{
 const messages=[{id:'m1',role:'user',text:'Fix icons'}];
 await assert.rejects(extractSemantic('a',messages,async()=>[{type:'objective',node:'A',title:'Fix icons',source:'invented'}]),/source/i);
 await assert.rejects(extractSemantic('a',messages,async()=>[{type:'objective',node:'A',title:'Fix icons',source:'m1'},{type:'status',node:'A',status:'completed',source:'m1'}]),/outcome/i);
});
