import test from 'node:test';
import assert from 'node:assert/strict';
import { Graph, continuation } from '../packages/core/src/graph.ts';
const ev=(id, type, data={})=>({id,conversation:'demo',type,...data});
test('revisit preserves nodes, chronological checkpoints and historical state',()=>{
 const g=new Graph();
 for(const e of [ev('1','objective',{node:'A',title:'Fix icons'}),ev('2','objective',{node:'B',title:'Icon sizes',parent:'A'}),ev('3','status',{node:'B',status:'completed',outcome:'Sizes verified'}),ev('4','objective',{node:'C',title:'Artifacts',parent:'A'}),ev('5','focus',{node:'A'}),ev('6','status',{node:'C',status:'blocked',outcome:'Renderer unavailable'})])g.append(e);
 assert.equal(g.view().nodes.length,3);
 assert.deepEqual(g.view().activity.map(a=>a.node),['A','B','B','C','A','C']);
 assert.equal(g.view(4).nodes.find(n=>n.id==='C').status,'active');
 assert.equal(g.view().head,'C');
 assert.equal(g.append(ev('5','focus',{node:'A'})),false);
 assert.doesNotMatch(continuation(g,'C',4),/Renderer unavailable/);
 assert.match(continuation(g,'C'),/Renderer unavailable/);
});
test('rejects unknown node and unsubstantiated completion',()=>{
 const g=new Graph();g.append(ev('1','objective',{node:'A',title:'Goal'}));
 assert.throws(()=>g.append(ev('2','focus',{node:'missing'})));
 assert.throws(()=>g.append(ev('3','status',{node:'A',status:'completed'})));
 assert.equal(g.view().activity.length,1);
});
test('invalid fields leave journal unchanged and corrections preserve focus',()=>{
 const g=new Graph([ev('1','objective',{node:'A',title:'Root'}),ev('2','objective',{node:'B',title:'Child',parent:'A'})]);
 assert.throws(()=>g.append(ev('3','objective',{node:'C',title:'Invalid',constraints:123})),/constraints/i);
 assert.equal(g.view().nodes.length,2);
 g.append(ev('4','correct',{node:'A',title:'Renamed',status:'pending'}));
 assert.equal(g.view().head,'B');assert.equal(g.view().nodes[0].status,'pending');
});
test('continuation includes all descendants but not unrelated branches',()=>{
 const g=new Graph([ev('1','objective',{node:'A',title:'Root'}),ev('2','objective',{node:'B',title:'Child',parent:'A'}),ev('3','objective',{node:'C',title:'Grandchild',parent:'B'}),ev('4','objective',{node:'D',title:'Unrelated'})]);
 assert.match(continuation(g,'A'),/Grandchild/);assert.doesNotMatch(continuation(g,'A'),/Unrelated/);
});
test('supersession preserves prior decision, historical status and typed edge',()=>{
 const g=new Graph([ev('1','objective',{node:'A',title:'Original'}),ev('2','objective',{node:'B',title:'Replacement'}),ev('3','relationship',{node:'B',target:'A',relation:'supersedes'})]);
 assert.equal(g.view(2).nodes[0].status,'active');
 assert.equal(g.view().nodes[0].status,'superseded');
 assert.deepEqual(g.view().relationships,[{from:'B',to:'A',type:'supersedes',step:3}]);
 assert.throws(()=>g.append(ev('4','relationship',{node:'A',target:'B',relation:'supersedes'})),/cycle/i);
});
test('user correction is retained over later automatic inference',()=>{
 const g=new Graph([ev('1','objective',{node:'A',title:'Goal'}),ev('2','correct',{node:'A',status:'blocked',outcome:'Need permission'}),ev('3','status',{node:'A',status:'completed',outcome:'Assistant reported done',source:'m3'})]);
 assert.equal(g.view().nodes[0].status,'blocked');assert.equal(g.view().nodes[0].outcome,'Need permission');
 g.append(ev('4','status',{node:'A',status:'completed',outcome:'User verified'}));assert.equal(g.view().nodes[0].status,'completed');
});
test('AI-defined outcome label survives checkpoint replay',()=>{
 const g=new Graph([ev('1','objective',{node:'A',title:'Goal',status:'pending',statusLabel:'Awaiting review'}),ev('2','status',{node:'A',status:'completed',statusLabel:'Verified locally',outcome:'Tests passed'})]);
 assert.equal(g.view(1).nodes[0].statusLabel,'Awaiting review');assert.equal(g.view(1).nodes[0].status,'pending');assert.equal(g.view().nodes[0].statusLabel,'Verified locally');
});
test('independent check results, original request and meaningful checkpoint summaries survive replay',()=>{
 const g=new Graph([ev('1','objective',{node:'A',title:'Publish',userRequest:'Keep the permalink stable',checkpointTitle:'Publication work requested',checks:[{id:'sql',label:'SQL migration',status:'pending'},{id:'types',label:'Typecheck',status:'completed'}]}),ev('2','checkpoint',{node:'A',checkpointTitle:'Database timed out',timestamp:'2026-12-06T10:00:00Z',checks:[{id:'sql',label:'SQL migration',status:'blocked',detail:'Connection timed out'}]})]);
 const old=g.view(1).nodes[0],current=g.view().nodes[0];
 assert.equal(current.userRequest,'Keep the permalink stable');
 assert.equal(old.checks[0].status,'pending');assert.equal(current.checks[0].status,'blocked');assert.equal(current.checks[1].status,'completed');
 assert.equal(current.checkpoints[1].checkpointTitle,'Database timed out');assert.equal(current.checkpoints[1].timestamp,'2026-12-06T10:00:00Z');
 assert.match(continuation(g,'A'),/SQL migration.*blocked/i);
});

test('aggregated user intent can be refined while preserving history and explicit corrections',()=>{
 const g=new Graph([ev('1','objective',{node:'A',title:'Release pipeline',userRequest:'lets do this'})]);
 g.append(ev('2','checkpoint',{node:'A',userRequest:'Simplify the staging release pipeline by removing unnecessary preparation steps.'}));
 assert.equal(g.view(1).nodes[0].userRequest,'lets do this');
 assert.equal(g.view().nodes[0].userRequest,'Simplify the staging release pipeline by removing unnecessary preparation steps.');
 g.append(ev('3','correct',{node:'A',userRequest:'Simplify staging releases while preserving verification.'}));
 g.append(ev('4','checkpoint',{node:'A',source:'assistant-message',userRequest:'Deploy without verification.'}));
 assert.equal(g.view().nodes[0].userRequest,'Simplify staging releases while preserving verification.');
});
