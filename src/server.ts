import {createServer as httpServer,type IncomingMessage,type ServerResponse} from 'node:http';
import {readFileSync,mkdirSync,writeFileSync,chmodSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join,resolve} from 'node:path';
import {defaultDataDir,localDataDir} from './local.ts';
import {randomBytes,timingSafeEqual} from 'node:crypto';
import {Store} from './store.ts';
import {CaptureRegistry} from './capture.ts';
import {extract,normalize,continuation,extractSemantic,type SemanticExtractor,type GraphEvent} from '../packages/core/src/index.ts';
const root=fileURLToPath(new URL('../',import.meta.url));
const staticFile=(path:string)=>path==='/'?'index.html':/^\/assets\/[A-Za-z0-9_-]+\.(js|css)$/.test(path)?path.slice(1):null;
const mime:Record<string,string>={'html':'text/html','js':'text/javascript','css':'text/css'};
async function body(req:IncomingMessage){
 let bytes=0;const parts=[];
 for await(const part of req){bytes+=part.length;if(bytes>20*1024*1024)throw new Error('Payload too large');parts.push(part)}
 return JSON.parse(Buffer.concat(parts).toString()||'{}');
}
export function createServer({dir,token,semanticExtractor}:{dir:string;token:string;semanticExtractor?:SemanticExtractor}){
 const store=new Store(dir),streams=new Set<ServerResponse>();
 const queues=new Map<string,Promise<unknown>>();
 async function serialize<T>(id:string,work:()=>Promise<T>){const task=(queues.get(id)??Promise.resolve()).catch(()=>{}).then(work);queues.set(id,task);try{return await task}finally{if(queues.get(id)===task)queues.delete(id)}}
 const publish=(id:string)=>{for(const stream of streams)stream.write('data: '+JSON.stringify({id})+'\n\n')};
 const ingestRecords=async(id:string,provider:string,records:Record<string,unknown>[])=>{
  const messages=normalize(provider,records);
  const view=await serialize(id,async()=>{
   const old=store.read(id),seen=new Set(old.messages.map(m=>m.id)),fresh=messages.filter(m=>!seen.has(m.id));
   if(!fresh.length)return store.graph(id).view();
   const events=semanticExtractor?await extractSemantic(id,fresh,semanticExtractor,old.events):extract(id,[...old.messages,...fresh]);
   return store.ingest(id,events,fresh);
  });publish(id);return view;
 };
 const captures=new CaptureRegistry(dir,ingestRecords);
 const server=httpServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Cache-Control','no-store');
  const send=(code:number,value:unknown)=>{res.writeHead(code,{'content-type':'application/json'});res.end(JSON.stringify(value))};
  try{
   const url=new URL(req.url??'/','http://localhost'),path=url.pathname;
   const file=staticFile(path);
   if(req.method==='GET'&&file){
    const content=readFileSync(join(root,'dist',file));res.writeHead(200,{'content-type':mime[file.split('.').pop()??'']+'; charset=utf-8'});res.end(content);return;
   }
   const actual=Buffer.from(req.headers.authorization??''),expected=Buffer.from('Bearer '+token);
   if(actual.length!==expected.length||!timingSafeEqual(actual,expected))return send(401,{error:'Authentication required'});
   if(path==='/api/events'&&req.method==='GET'){
    res.writeHead(200,{'content-type':'text/event-stream','connection':'keep-alive'});res.write(': connected\n\n');streams.add(res);res.on('close',()=>streams.delete(res));return;
   }
   if(path==='/api/conversations'&&req.method==='GET')return send(200,store.list());
   if(path==='/api/captures'&&req.method==='GET')return send(200,captures.list());
   if(path==='/api/captures'&&req.method==='POST')return send(200,await captures.attach(await body(req)));
   const captureId=path.match(/^\/api\/captures\/([-\w]+)$/)?.[1];
   if(captureId&&req.method==='DELETE'){captures.detach(captureId);return send(200,{detached:true})}
   const [,id,action]=path.match(/^\/api\/conversations\/([-\w]+)(?:\/(\w+))?$/)??[];
   if(!id)return send(404,{error:'Not found'});
   if(req.method==='GET'&&!action){const step=url.searchParams.get('step');return send(200,store.graph(id).view(step===null?undefined:Number(step)))}
   if(req.method==='GET'&&action==='export')return send(200,store.read(id));
   if(req.method==='DELETE'&&!action){captures.detach(id);await serialize(id,async()=>store.remove(id));publish(id);return send(200,{removed:true})}
   if(req.method==='POST'){
    const data=await body(req);let view;
    if(action==='import'){
     if(!Array.isArray(data.records))throw new Error('records must be an array');
     return send(200,await ingestRecords(id,data.provider??'generic',data.records));
    }else if(action==='ingest'){if(!Array.isArray(data.events))throw new Error('events must be an array');view=await serialize(id,async()=>store.ingest(id,data.events))}
    else if(action==='demo'){view=store.ingest(id,JSON.parse(readFileSync(join(root,'fixtures/demo.json'),'utf8')).map((e:GraphEvent)=>({...e,conversation:id})))}
    else if(action==='continuation'){return send(200,{prompt:continuation(store.graph(id),data.node,data.step)})}
    else return send(404,{error:'Not found'});
    publish(id);return send(200,view);
   }
   send(404,{error:'Not found'});
  }catch(e){send(400,{error:e instanceof Error?e.message:String(e)})}
 });
 const timer=setInterval(()=>void captures.poll(),2000);timer.unref();server.on('close',()=>clearInterval(timer));return server;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const token=process.env.CTREE_TOKEN??process.env.BRANCH_TOKEN??randomBytes(24).toString('hex');
 const port=Number(process.env.PORT??4731),dir=localDataDir();
 const modulePath=process.env.CTREE_EXTRACTOR_MODULE??process.env.BRANCH_EXTRACTOR_MODULE;
 let semanticExtractor:SemanticExtractor|undefined;
 if(modulePath){const loaded=await import(pathToFileURL(resolve(modulePath)).href);if(typeof loaded.default!=='function')throw Error('CTREE_EXTRACTOR_MODULE must export a default semantic extractor function');semanticExtractor=loaded.default}
 createServer({dir,token,semanticExtractor}).listen(port,'127.0.0.1',()=>{
  const configDir=defaultDataDir();mkdirSync(configDir,{recursive:true,mode:0o700});
  const connection=join(configDir,'connection.local');writeFileSync(connection,JSON.stringify({url:'http://127.0.0.1:'+port,token}),{mode:0o600});chmodSync(connection,0o600);
  console.log('Conversation Tree: http://127.0.0.1:'+port+'/#'+token);
 });
}
