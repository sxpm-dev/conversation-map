import test from 'node:test';import assert from 'node:assert/strict';
import {Graph} from '../packages/core/src/index.ts';
import {renderTree,parseTranscript} from '../src/terminal.ts';
test('terminal tree aligns branches, status symbols and current topic without raw ANSI in host output',()=>{
 const g=new Graph([{id:'1',conversation:'a',node:'A',type:'objective',title:'Weekend plans'},{id:'2',conversation:'a',node:'B',type:'objective',title:'Choose a destination',parent:'A',status:'completed',outcome:'Beach selected'},{id:'3',conversation:'a',node:'C',type:'objective',title:'Find a place to stay',parent:'A',status:'blocked'},{id:'4',conversation:'a',node:'D',type:'objective',title:'Compare hotels',parent:'C',status:'pending'},{id:'5',conversation:'a',node:'C',type:'focus'}]);
 const output=renderTree(g.view(),'C');
 assert.match(output,/├─ ✅ Choose a destination.*Done/);
 assert.match(output,/└─ 🔴 Find a place to stay.*Blocked.*current/);
 assert.match(output,/   └─ 🟡 Compare hotels.*Pending/);
 assert.match(output,/Recent changes:[\s\S]*Find a place to stay.*revisit/);
 assert.doesNotMatch(output,/\x1b|HEAD|Choose a destination \(objective\)/);
 const ascii=renderTree(g.view(),'C','',{unicode:false});
 assert.match(ascii,/^[\x00-\x7f]*$/);assert.match(ascii,/Blocked/);
 const colored=renderTree(g.view(),'C','',{color:true});
 assert.match(colored,/\x1b\[31m/);
});
test('terminal wraps long titles at the requested width and retains Unicode',()=>{
 const g=new Graph([{id:'1',conversation:'a',node:'A',type:'objective',title:'A long conversation about cafés and weekend plans with plenty of words'}]);
 const output=renderTree(g.view(),'A','',{width:38});
 assert.match(output,/cafés/);
 assert.ok(output.split('\n').every(line=>Array.from(line).length<=38));
});
test('JSONL ignores incomplete final record only',()=>{
 assert.deepEqual(parseTranscript('{"role":"user","text":"hello"}\n{"role":'),[{role:'user',text:'hello'}]);
 assert.throws(()=>parseTranscript('bad\n{}\n'));
});
test('companion configuration accepts local origins only',async()=>{
 const {companionOrigin}=await import('../src/local.ts');
 assert.equal(companionOrigin('http://127.0.0.1:4731/'),'http://127.0.0.1:4731');
 assert.equal(companionOrigin('http://localhost:5000'),'http://127.0.0.1:5000');
 assert.throws(()=>companionOrigin('https://example.invalid'),/local companion/);
 assert.throws(()=>companionOrigin('http://127.0.0.1:4731/path'),/local companion/);
});
