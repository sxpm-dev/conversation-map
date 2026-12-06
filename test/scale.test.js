import test from 'node:test';import assert from 'node:assert/strict';
import {Graph} from '../packages/core/src/index.ts';
import {layout} from '@conversation-tree/react';
test('large graph positions every node without leaf overlap; thousands of events replay',()=>{
 const events=[{id:'0',conversation:'scale',node:'root',title:'Root',type:'objective'}];
 for(let i=1;i<=250;i++)events.push({id:String(i),conversation:'scale',node:'n'+i,title:'Objective '+i,type:'objective',parent:'root'});
 for(let i=251;i<=2500;i++)events.push({id:String(i),conversation:'scale',node:'n'+(i%250+1),type:'focus'});
 const graph=new Graph(events),view=graph.view(),l=layout(view.nodes);
 assert.equal(l.positions.size,251);
 const children=view.nodes.slice(1).map(n=>l.positions.get(n.id).y).sort((a,b)=>a-b);
 for(let i=1;i<children.length;i++)assert.ok(children[i]-children[i-1]>=75);
 assert.equal(graph.view(1000).step,1000);assert.equal(view.step,2501);
});

test('measured card heights preserve centered edges and prevent overlapping sibling rows',()=>{
 const g=new Graph([{id:'a',conversation:'s',node:'root',type:'objective',title:'Root'},{id:'b',conversation:'s',node:'short',type:'objective',title:'Short',parent:'root'},{id:'c',conversation:'s',node:'tall',type:'objective',title:'Tall',parent:'root'}]);
 const l=layout(g.view().nodes,new Map([['root',64],['short',70],['tall',112]]));
 const root=l.positions.get('root'),a=l.positions.get('short'),b=l.positions.get('tall');
 assert.equal(root.center,(a.center+b.center)/2);
 assert.equal(root.center,root.y+32);
 assert.ok(b.y>=a.y+a.height+26);
});
