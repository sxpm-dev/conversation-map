import {readFileSync,writeFileSync,renameSync,statSync,realpathSync,mkdirSync} from 'node:fs';
import {join,extname,isAbsolute} from 'node:path';
import {parseTranscript} from './terminal.ts';
export type CaptureProvider='generic'|'codex'|'claude';
export interface Capture {id:string;provider:CaptureProvider;path:string}
type Handler=(id:string,provider:CaptureProvider,records:Record<string,unknown>[])=>Promise<unknown>;
export class CaptureRegistry {
 private entries=new Map<string,Capture>();private signatures=new Map<string,string>();private errors=new Map<string,string>();private busy=false;
 private configPath:string;private handler:Handler;
 constructor(dir:string,handler:Handler){
  mkdirSync(dir,{recursive:true,mode:0o700});this.configPath=join(dir,'captures.local');this.handler=handler;
  try{for(const e of JSON.parse(readFileSync(this.configPath,'utf8')) as Capture[])this.entries.set(e.id,e)}catch(e){if((e as NodeJS.ErrnoException).code!=='ENOENT')throw e}
 }
 private persist(){const tmp=this.configPath+'.tmp';writeFileSync(tmp,JSON.stringify([...this.entries.values()]),{mode:0o600});renameSync(tmp,this.configPath)}
 list(){return [...this.entries.values()].map(e=>({...e,error:this.errors.get(e.id)??null}))}
 private async refresh(c:Capture){
  const file=statSync(c.path);if(!file.isFile()||file.size>20*1024*1024)throw Error('Transcript is not a file or exceeds 20 MB');
  const signature=file.ino+':'+file.size+':'+file.mtimeMs;
  if(this.signatures.get(c.id)===signature)return;
  await this.handler(c.id,c.provider,parseTranscript(readFileSync(c.path,'utf8')));
  this.signatures.set(c.id,signature);this.errors.delete(c.id)
 }
 async attach(c:Capture){
  if(!/^[-\w]{1,128}$/.test(c.id)||!['generic','codex','claude'].includes(c.provider)||!isAbsolute(c.path)||!['.json','.jsonl'].includes(extname(c.path)))throw Error('Expected conversation ID, provider and absolute JSON/JSONL transcript path');
  if(this.entries.has(c.id))throw Error('Detach the existing capture first');
  const entry={...c,path:realpathSync(c.path)};await this.refresh(entry);this.entries.set(c.id,entry);this.persist();return entry;
 }
 detach(id:string){this.entries.delete(id);this.signatures.delete(id);this.errors.delete(id);this.persist()}
 async poll(){if(this.busy)return;this.busy=true;try{for(const c of this.entries.values())try{await this.refresh(c)}catch(e){this.errors.set(c.id,e instanceof Error?e.message:String(e))}}finally{this.busy=false}}
}
