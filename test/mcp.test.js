import test from 'node:test';import assert from 'node:assert/strict';
import {Client} from '@modelcontextprotocol/sdk/client/index.js';
import {InMemoryTransport} from '@modelcontextprotocol/sdk/inMemory.js';
import {createBranchMcp} from '../src/mcp.ts';
test('MCP graph and continuation tools use the same API contract',async()=>{
 const calls=[];
 const server=createBranchMcp(async(path,method,data)=>{calls.push({path,method,data});return {prompt:'Continue icons'}});
 const client=new Client({name:'test',version:'1'}),[a,b]=InMemoryTransport.createLinkedPair();
 await server.connect(a);await client.connect(b);
 try{const list=await client.listTools();assert.ok(list.tools.some(t=>t.name==='branch_checkpoint'));
 const r=await client.callTool({name:'branch_continue',arguments:{conversation:'demo',node:'A',step:3}});
 assert.match(r.content[0].text,/Continue icons/);assert.equal(calls[0].path,'/conversations/demo/continuation');assert.equal(calls[0].data.step,3);
 }finally{await client.close();await server.close()}
});
test('embedded MCP map advertises HTML UI resource and returns graph data',async()=>{
 const server=createBranchMcp(async()=>({conversation:'demo',nodes:[],activity:[],relationships:[],step:0,head:null}));
 const client=new Client({name:'test',version:'1'}),[a,b]=InMemoryTransport.createLinkedPair();
 await server.connect(a);await client.connect(b);
 try{const tools=await client.listTools();const tool=tools.tools.find(t=>t.name==='branch_map');
 assert.equal(tool._meta.ui.resourceUri,'ui://branch-conversation/map.html');
 const resource=await client.readResource({uri:tool._meta.ui.resourceUri});
 assert.equal(resource.contents[0].mimeType,'text/html;profile=mcp-app');
 assert.match(resource.contents[0].text,/<script/);
 assert.doesNotMatch(resource.contents[0].text,/<script[^>]*src=/);
 const result=await client.callTool({name:'branch_map',arguments:{conversation:'demo'}});assert.equal(JSON.parse(result.content[0].text).conversation,'demo');
 }finally{await client.close();await server.close()}
});
test('desktop entrypoint opens a conversation library without requiring an argument',async()=>{
 const conversations=[{id:'demo',title:'Example',count:2,step:3}];
 const server=createBranchMcp(async(path)=>{assert.equal(path,'/conversations');return conversations});
 const client=new Client({name:'test',version:'1'}),[a,b]=InMemoryTransport.createLinkedPair();
 await server.connect(a);await client.connect(b);
 try{
 const tool=(await client.listTools()).tools.find(t=>t.name==='branch_workspace');
 assert.deepEqual(tool._meta['openai/ui'].entrypoints,[{type:'global'},{type:'thread'}]);
 const result=await client.callTool({name:'branch_workspace',arguments:{}});
 assert.deepEqual(JSON.parse(result.content[0].text),{conversations});
 }finally{await client.close();await server.close()}
});
test('explicit inline map uses its own presentation resource without changing the graph',async()=>{
 const graph={conversation:'demo',nodes:[],activity:[],relationships:[],step:0,head:null};
 const server=createBranchMcp(async()=>graph);
 const client=new Client({name:'test',version:'1'}),[a,b]=InMemoryTransport.createLinkedPair();
 await server.connect(a);await client.connect(b);
 try{
  const tools=(await client.listTools()).tools;
  const inline=tools.find(t=>t.name==='branch_map_inline');
  assert.equal(inline._meta.ui.resourceUri,'ui://branch-conversation/inline.html');
  const resource=(await client.readResource({uri:inline._meta.ui.resourceUri})).contents[0];
  assert.equal(resource._meta['openai/ui'].preferredDisplayMode,'inline');
  assert.match(resource.text,/name="branch-presentation" content="inline"/);
  const result=await client.callTool({name:'branch_map_inline',arguments:{conversation:'demo'}});
  assert.deepEqual(JSON.parse(result.content[0].text),graph);
 }finally{await client.close();await server.close()}
});
test('HTML export is local, standalone and escapes embedded graph data',async()=>{
 const {mkdtempSync,readFileSync,rmSync}=await import('node:fs');
 const {tmpdir}=await import('node:os');const {join}=await import('node:path');
 const dir=mkdtempSync(join(tmpdir(),'branch-html-'));
 const events=[{id:'1',conversation:'demo',node:'A',type:'objective',title:'Literal </script><tag>'}];
 const server=createBranchMcp(async(path)=>{assert.equal(path,'/conversations/demo/export');return {id:'demo',events,messages:[]}},dir);
 const client=new Client({name:'test',version:'1'}),[a,b]=InMemoryTransport.createLinkedPair();
 await server.connect(a);await client.connect(b);
 try{
  const r=await client.callTool({name:'branch_export_html',arguments:{conversation:'demo'}});
  assert.equal(r.isError??false,false);
  const data=JSON.parse(r.content[0].text),html=readFileSync(data.path,'utf8');
  assert.match(data.url,/^file:/);assert.match(html,/id="branch-snapshot"/);
  assert.doesNotMatch(html,/<\/script><tag>/);
  assert.match(html,/Literal \\u003c\/script/);
 }finally{await client.close();await server.close();rmSync(dir,{recursive:true,force:true})}
});
