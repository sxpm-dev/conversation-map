import {redactText} from './privacy.ts';
import type {GraphEvent, Message} from './types.ts';
// Deterministic browser-safe identifier for source deduplication.
const hash=(s:string)=>{let a=2166136261,b=2246822519;for(let i=0;i<s.length;i++){a=Math.imul(a^s.charCodeAt(i),16777619);b=Math.imul(b^s.charCodeAt(i),3266489917)}return (a>>>0).toString(16).padStart(8,'0')+(b>>>0).toString(16).padStart(8,'0')};
const textOf=(c:unknown):string=>typeof c==='string'?c:Array.isArray(c)?c.filter(x=>['text','input_text','output_text'].includes(x.type)).map(x=>x.text).join('\n'):'';
export function normalize(provider:string,records:Record<string,any>[]):Message[]{
 return records.flatMap((r,i)=>{
  let role,text,id;
  if(provider==='claude'){role=r.type;text=textOf(r.message?.content);id=r.uuid}
  else if(provider==='codex'){
   if(r.type!=='response_item'||r.payload?.type!=='message')return [];
   role=r.payload.role;text=textOf(r.payload.content);id=r.payload.id;
  }else{role=r.role;text=textOf(r.text??r.content);id=r.id}
  if(!['user','assistant'].includes(role)||!text?.trim())return [];
  return [{id:id??hash(JSON.stringify([i,role,text])),role,text:redactText(text),timestamp:r.timestamp??null}];
 });
}
const canonical=(s:string)=>s.toLowerCase().replace(/[^a-z0-9 ]/g,'').replace(/\s+/g,' ').trim();
export function extract(conversation:string,messages:Message[]):GraphEvent[]{
 const events:GraphEvent[]=[], objectives:{id:string;title:string}[]=[];let head:string|null=null;
 for(const m of messages){
  const text=redactText(m.text).trim(), short=text.split(/\n/)[0].slice(0,100);
  if(!text)continue;
  const base={id:hash(conversation+':'+m.id),conversation,source:m.id,timestamp:m.timestamp,evidence:[m.id]};
  if(m.role==='user'){
   const revisit=short.match(/^(?:back to|return to|resume|continue with)\s+(.+)/i);
   const add=short.match(/^(?:also|next|now|additionally)\s*[:,]?\s+(.+)/i);
   const replacement=short.match(/^(?:instead|rather)[:,]?\s+(.+)/i);
   const title=(revisit?.[1]??add?.[1]??replacement?.[1]??short).trim();
   const existing=objectives.find(o=>canonical(o.title)===canonical(title));
   if(existing){head=existing.id;events.push({...base,type:'focus',node:head});continue}
   if(head && /^(yes|no|ok|okay|thanks|go ahead|continue|looks good)(?:[.!\s]*$|[:,])/i.test(short)){
    events.push({...base,type:'decision',node:head,decision:text});continue;
   }
   const id='n-'+hash(conversation+':'+m.id);
   events.push({...base,type:'objective',node:id,title,parent:add?head:null});
   if(replacement&&head)events.push({...base,id:base.id+'-replacement',type:'relationship',node:id,target:head,relation:'supersedes'});
   objectives.push({id,title});head=id;
  }else if(head){
   const status=/^(?:blocked|blocker)\s*:|^I(?: am|'m) blocked\b/i.test(text)?'blocked':/^(?:fixed|completed|done|resolved)\s*:|^I (?:fixed|completed|resolved)\b/i.test(text)?'completed':null;
   if(status)events.push({...base,type:'status',node:head,status,outcome:text});
   else events.push({...base,type:'checkpoint',node:head,decision:text.slice(0,1200)});
  }
 }
 return events;
}
