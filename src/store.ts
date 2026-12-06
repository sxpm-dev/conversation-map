import {mkdirSync,readFileSync,writeFileSync,renameSync,readdirSync,unlinkSync} from 'node:fs';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {Graph,type GraphEvent,type Message} from '../packages/core/src/index.ts';
interface StoredConversation {id:string;events:GraphEvent[];messages:Message[]}
export class Store{
 readonly dir:string;
 constructor(dir:string){this.dir=dir;mkdirSync(dir,{recursive:true,mode:0o700})}
 path(id:string){if(typeof id!=='string'||!/^[-\w]{1,128}$/.test(id))throw new Error('Invalid conversation ID');return join(this.dir,id+'.json')}
 read(id:string):StoredConversation{try{return JSON.parse(readFileSync(this.path(id),'utf8'))}catch(e){if((e as NodeJS.ErrnoException).code==='ENOENT')return {id,events:[],messages:[]};throw e}}
 graph(id:string){return new Graph(this.read(id).events)}
 ingest(id:string,events:GraphEvent[],messages:Message[]=[]){
  const data=this.read(id),g=new Graph(data.events);
  for(const e of events){if(e.conversation!==id)throw new Error('Conversation mismatch');g.append(e)}
  const seen=new Map(data.messages.map(m=>[m.id,m]));
  for(const m of messages)if(!seen.has(m.id))seen.set(m.id,m);
  data.events=g.events;data.messages=[...seen.values()];
  const path=this.path(id),temp=path+'.'+randomUUID()+'.tmp';
  writeFileSync(temp,JSON.stringify(data),{mode:0o600});renameSync(temp,path);
  return g.view();
 }
 list(){return readdirSync(this.dir).filter(f=>/^[-\w]+\.json$/.test(f)).map(f=>{const d=this.read(f.slice(0,-5));const g=new Graph(d.events).view();return {id:d.id,title:g.nodes[0]?.title??d.id,count:g.nodes.length,step:g.step,head:g.head}})}
 remove(id:string){unlinkSync(this.path(id))}
}
