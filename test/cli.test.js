import test from 'node:test';import assert from 'node:assert/strict';
import {Graph} from '../packages/core/src/index.ts';
import {renderTree,parseTranscript} from '../src/terminal.ts';
test('ASCII graph preserves branches and revisit timeline',()=>{
 const g=new Graph([{id:'1',conversation:'a',node:'A',type:'objective',title:'Root'},{id:'2',conversation:'a',node:'B',type:'objective',title:'Child',parent:'A'},{id:'3',conversation:'a',node:'A',type:'focus'}]);
 const output=renderTree(g.view(),'A');
 assert.match(output,/Root.*HEAD/);assert.match(output,/Child/);assert.match(output,/A > B > A/);assert.match(output,/^[\x00-\x7f]*$/);
});
test('JSONL ignores incomplete final record only',()=>{
 assert.deepEqual(parseTranscript('{"role":"user","text":"hello"}\n{"role":'),[{role:'user',text:'hello'}]);
 assert.throws(()=>parseTranscript('bad\n{}\n'));
});
