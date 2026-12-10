#!/usr/bin/env node
import {readFileSync} from 'node:fs';
import {join} from 'node:path';

import {createInterface} from 'node:readline/promises';
import {stdin,stdout} from 'node:process';
import {localRequest,defaultDataDir,companionOrigin} from './local.ts';
import {Graph,normalize,extract,continuation,type GraphEvent} from '../packages/core/src/index.ts';
import {renderTree,parseTranscript,terminalText,ascii} from './terminal.ts';
const [command,...args]=process.argv.slice(2);
let config:{url?:string;token?:string}={};try{config=JSON.parse(readFileSync(join(defaultDataDir(),'connection.local'),'utf8'))}catch{}
const url=process.env.CTREE_URL??process.env.BRANCH_URL??config.url??'http://127.0.0.1:4731',token=process.env.CTREE_TOKEN??process.env.BRANCH_TOKEN??config.token;
const local=localRequest();
async function request(path:string,method='GET',data?:unknown){
 if(!path.startsWith('/captures'))return local(path,method,data);
 if(!token)throw Error('Persistent background transcript capture is optional; use watch for serverless capture');
 const r=await fetch(companionOrigin(url)+'/api'+path,{method,redirect:'error',headers:{Authorization:'Bearer '+token,'content-type':'application/json'},body:data===undefined?undefined:JSON.stringify(data)});
 if(!r.ok)throw Error(await r.text());return r.json();
}
async function importFile(id:string,provider:string,path:string){
 return request('/conversations/'+encodeURIComponent(id)+'/import','POST',{provider,records:parseTranscript(readFileSync(path,'utf8'))});
}
async function viewGraph(g:Graph){
 let step=g.view().step,selected=g.view().head,query='';
 const unicode=(process.env.CTREE_ASCII??process.env.BRANCH_ASCII)!=='1'&&process.env.TERM!=='dumb';
 const treeOptions={unicode,color:stdout.isTTY&&!('NO_COLOR' in process.env)&&process.env.TERM!=='dumb',width:stdout.columns??88};
 if(!stdin.isTTY){console.log(renderTree(g.view(),selected,'',treeOptions));return}
 const rl=createInterface({input:stdin,output:stdout});
 try{while(true){
  const view=g.view(step);const node=view.nodes.find(n=>n.id===selected);
  console.log('\n'+renderTree(view,selected,query,treeOptions));
  if(node)console.log('\n'+(unicode?terminalText:ascii)(node.title+'\n'+(node.decision??'')+'\n'+node.outcome));
  const input=(await rl.question('\n[j/k select, n/p replay, /search, c prompt, q quit] > ')).trim();
  if(input==='q')break;
  if(input==='c'&&selected)console.log('\n'+continuation(g,selected,step)+'\n');
  else if(input==='n'||input==='p'){step=Math.max(0,Math.min(g.view().step,step+(input==='n'?1:-1)));selected=g.view(step).head}
  else if(input==='j'||input==='k'){const index=view.nodes.findIndex(n=>n.id===selected);selected=view.nodes[Math.max(0,Math.min(view.nodes.length-1,index+(input==='j'?1:-1)))]?.id??null}
  else if(input.startsWith('/'))query=input.slice(1);
 }}finally{rl.close()}
}
async function main(){
 switch(command){
  case 'track':{const [id,provider,path]=args;console.log(await request('/captures','POST',{id,provider,path}));break}
  case 'untrack':console.log(await request('/captures/'+encodeURIComponent(args[0]),'DELETE'));break;
  case 'captures':console.log(await request('/captures'));break;
  case 'import':case 'watch':{
   const [id,provider,path]=args;if(!id||!['generic','codex','claude'].includes(provider)||!path)throw Error('Usage: import|watch ID generic|codex|claude FILE');
   const update=async()=>{const view=await importFile(id,provider,path);console.log('Captured '+view.step+' events in '+id)};
   await update();if(command==='watch'){let busy=false;setInterval(async()=>{if(busy)return;busy=true;try{await update()}catch(e){console.error(String(e))}finally{busy=false}},2000)}break}
  case 'list':console.log(await request('/conversations'));break;
  case 'view':{const id=args[0];const events:GraphEvent[]=id==='demo'?JSON.parse(readFileSync(new URL('../fixtures/demo.json',import.meta.url),'utf8')):(await request('/conversations/'+encodeURIComponent(id)+'/export')).events;await viewGraph(new Graph(events));break}
  case 'prompt':{const [id,node,step]=args;console.log((await request('/conversations/'+encodeURIComponent(id)+'/continuation','POST',{node,step:step===undefined?undefined:Number(step)})).prompt);break}
  case 'offline':{const [provider,path]=args;const messages=normalize(provider,parseTranscript(readFileSync(path,'utf8')));await viewGraph(new Graph(extract('offline',messages)));break}
  default:console.log('Conversation Tree\n  view demo|ID     Interactive decision tree\n  offline PROVIDER FILE   View without server\n  import ID PROVIDER FILE\n  watch ID PROVIDER FILE  Live transcript capture (Ctrl-C to stop)\n  track ID PROVIDER ABSOLUTE_FILE   Persistent live tracking\n  untrack ID    Stop tracking\n  captures      List active captures\n  list\n  prompt ID NODE [STEP]\nNative tracking, import, watch, view and prompt work without an HTTP server. Only optional persistent background capture uses the companion.');
 }
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
