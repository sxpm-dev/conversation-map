import {Graph,extract,continuation,type Message,type GraphEvent,type GraphView} from '@conversation-tree/core';
/** Host-owned, serverless graph calculation for custom AI chats. */
export function calculateConversation(id:string,messages:Message[]):Graph {
 return new Graph(extract(id,messages));
}
export class ConversationTreeClient {
 constructor(private baseUrl:string,private token:string){}
 private async request<T>(path:string,method='GET',data?:unknown):Promise<T>{
  const r=await fetch(this.baseUrl.replace(/\/$/,'')+path,{method,headers:{Authorization:'Bearer '+this.token,'Content-Type':'application/json'},body:data===undefined?undefined:JSON.stringify(data)});
  if(!r.ok)throw new Error('Conversation Tree API: '+r.status+' '+await r.text());
  return r.json() as Promise<T>;
 }
 graph(id:string,step?:number){return this.request<GraphView>('/api/conversations/'+encodeURIComponent(id)+(step===undefined?'':'?step='+step))}
 ingest(id:string,events:GraphEvent[]){return this.request<GraphView>('/api/conversations/'+encodeURIComponent(id)+'/ingest','POST',{events})}
 import(id:string,records:Message[]){return this.request<GraphView>('/api/conversations/'+encodeURIComponent(id)+'/import','POST',{provider:'generic',records})}
 continuation(id:string,node:string,step?:number){return this.request<{prompt:string}>('/api/conversations/'+encodeURIComponent(id)+'/continuation','POST',{node,step})}
}
export {Graph,extract,continuation};
export type {Message,GraphEvent,GraphView};

/** Compatibility alias for earlier integrations. */
export {ConversationTreeClient as BranchClient};
