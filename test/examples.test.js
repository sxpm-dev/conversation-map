import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Graph} from '../packages/core/src/index.ts';
import {renderTree} from '../src/terminal.ts';
function view(name){return new Graph(JSON.parse(readFileSync(new URL('../fixtures/'+name+'.json',import.meta.url),'utf8'))).view()}
function ancestry(v,node){const result=[];for(let at=v.nodes.find(n=>n.id===node);at;at=v.nodes.find(n=>n.id===at.parent))result.push(at.id);return result}
test('sample conversations have meaningful depth and cross-topic dependencies',()=>{
 const large=view('event-demo'),multi=view('multi-topic-demo'),simple=view('weekend-demo');
 assert.ok(Math.max(...large.nodes.map(n=>ancestry(large,n.id).length))>=6);
 assert.ok(Math.max(...simple.nodes.map(n=>ancestry(simple,n.id).length))>=4);
 const links=multi.relationships.filter(r=>r.type==='depends-on'&&ancestry(multi,r.from).at(-1)!==ancestry(multi,r.to).at(-1));
 assert.equal(links.length,2);
 assert.equal(links[0].to,links[1].to);
 assert.ok(ancestry(multi,links[0].to).length>=4);
 const terminal=renderTree(multi,multi.head);
 assert.match(terminal,/Connections:/);assert.match(terminal,/Confirm the gift booking.*depends on.*Coordinate Thursday evening/s);
 assert.match(terminal,/Reserve rehearsal time.*depends on.*Coordinate Thursday evening/s);
});
