import {join} from 'node:path';
import {homedir} from 'node:os';
import {existsSync} from 'node:fs';
import {Store} from './store.ts';
import {normalize,extract,continuation,type GraphEvent} from '../packages/core/src/index.ts';
export const defaultDataDir=(home=homedir())=>{const next=join(home,'.conversation-tree'),legacy=join(home,'.branch-conversation');return existsSync(next)||!existsSync(legacy)?next:legacy};
export const localDataDir=()=>process.env.CTREE_DATA??process.env.BRANCH_DATA??defaultDataDir();
export function companionOrigin(value:string){
 const error=()=>Error('Expected a local companion HTTP origin (127.0.0.1 or localhost)');
 let url:URL;try{url=new URL(value)}catch{throw error()}
 if(url.protocol!=='http:'||!['127.0.0.1','localhost'].includes(url.hostname)||url.username||url.password||url.pathname!=='/'||url.search||url.hash)throw error();
 url.hostname='127.0.0.1';return url.origin;
}
export function localRequest(dir=localDataDir()){
 const store=new Store(dir);
 return async(path:string,method='GET',data?:any):Promise<any>=>{
  const url=new URL(path,'http://local.invalid');
  if(url.pathname==='/conversations'&&method==='GET')return store.list();
  const match=url.pathname.match(/^\/conversations\/([-\w]+)(?:\/(\w+))?$/);
  if(!match)throw Error('Unsupported local operation');
  const [,id,action]=match;
  if(method==='GET'&&!action){const step=url.searchParams.get('step');return store.graph(id).view(step===null?undefined:Number(step))}
  if(method==='GET'&&action==='export')return store.read(id);
  if(method==='POST'&&action==='ingest')return store.ingest(id,data.events as GraphEvent[]);
  if(method==='POST'&&action==='continuation')return {prompt:continuation(store.graph(id),data.node,data.step)};
  if(method==='POST'&&action==='import'){
   const messages=normalize(data.provider??'generic',data.records),old=store.read(id),seen=new Set(old.messages.map(m=>m.id)),fresh=messages.filter(m=>!seen.has(m.id));
   return store.ingest(id,extract(id,[...old.messages,...fresh]),fresh);
  }
  throw Error('Unsupported local operation');
 };
}
