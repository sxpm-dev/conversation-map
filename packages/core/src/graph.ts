import type { Activity, GraphEvent, GraphView, Objective, Status, Relationship } from './types.ts';
const statuses = new Set<Status>(['pending','active','blocked','completed','abandoned','superseded','unknown']);
const copy = structuredClone;
export class Graph {
 #events:GraphEvent[]=[]; #ids=new Set<string>(); #nodes=new Map<string,Objective>(); #head:string|null=null; #activity:Activity[]=[]; #relationships:Relationship[]=[]; #corrections=new Map<string,Set<string>>();
 constructor(events:GraphEvent[]=[]){for(const event of events)this.append(event)}
 get events(){return copy(this.#events)}
 append(event:GraphEvent):boolean{
  const e=copy(event);
  if(!e||typeof e!=='object')throw new Error('Invalid event');
  for(const key of ['id','conversation','node'] as const)if(typeof e[key]!=='string'||!e[key])throw new Error('Missing event identity');
  for(const key of ['title','outcome','decision','source','statusLabel','userRequest','checkpointTitle'] as const)if(e[key]!==undefined&&typeof e[key]!=='string')throw new Error('Invalid '+key);
  for(const key of ['constraints','evidence'] as const)if(e[key]!==undefined&&(!Array.isArray(e[key])||e[key]!.some(x=>typeof x!=='string')))throw new Error('Invalid '+key);
  if(e.checks!==undefined&&(!Array.isArray(e.checks)||e.checks.some(c=>!c||typeof c.id!=='string'||!c.id.trim()||typeof c.label!=='string'||!c.label.trim()||!statuses.has(c.status)||c.detail!==undefined&&typeof c.detail!=='string')))throw Error('Invalid checks');
  if(e.status!==undefined&&!statuses.has(e.status))throw new Error('Invalid status');
  if(this.#ids.has(e.id))return false;
  if(this.#events.length&&e.conversation!==this.#events[0].conversation)throw new Error('Conversation mismatch');
  const n=this.#nodes.get(e.node), step=this.#events.length+1;
  const locked=this.#corrections.get(e.node)??new Set<string>();
  const applies=(field:string)=>!e.source||e.type==='correct'||!locked.has(field);
  if(e.type==='objective'){
   if(e.status==='completed'&&!e.outcome?.trim())throw Error('Missing outcome');
   if(n||!e.title?.trim()||(e.parent&&!this.#nodes.has(e.parent)))throw new Error('Invalid objective');
   this.#nodes.set(e.node,{id:e.node,title:e.title!,parent:e.parent??null,status:e.status??'active',checkpoints:[],outcome:'',constraints:[],evidence:[]});
  }else{
   if(!n)throw new Error('Unknown objective');
   if(e.type==='status'){
    if(!e.status||!statuses.has(e.status)||(e.status==='completed'&&!e.outcome?.trim()))throw new Error('Invalid status or missing outcome');
    if(applies('status')){n.status=e.status;n.statusLabel=undefined}
   }else if(e.type==='relationship'){
    if(!e.target||e.target===e.node||!this.#nodes.has(e.target)||!e.relation||!['supersedes','depends-on','related-to','derived-from'].includes(e.relation))throw Error('Invalid relationship');
    if(e.relation==='supersedes'){
     const seen=new Set<string>(),stack=[e.target];
     while(stack.length){const id=stack.pop()!;if(id===e.node)throw Error('Relationship cycle');if(seen.has(id))continue;seen.add(id);for(const r of this.#relationships)if(r.from===id&&r.type==='supersedes')stack.push(r.to)}
     const replaced=this.#nodes.get(e.target)!;replaced.status='superseded';replaced.statusLabel=undefined;replaced.checkpoints.push({step,timestamp:e.timestamp??null,checkpointTitle:'Superseded by '+n.title,userRequest:replaced.userRequest,checks:copy(replaced.checks),status:'superseded',title:replaced.title,outcome:replaced.outcome,decision:replaced.decision,evidence:[...replaced.evidence,...(e.evidence??[])]});
    }
    this.#relationships.push({from:e.node,to:e.target,type:e.relation,step});
   }else if(e.type==='correct'){
    if(e.title!==undefined&&!e.title.trim())throw new Error('Empty title');
    if(e.status==='completed'&&!((e.outcome??n.outcome).trim()))throw new Error('Missing outcome');
    if(e.title!==undefined)n.title=e.title;
    if(e.status!==undefined)n.status=e.status;
    for(const key of ['title','status','statusLabel','outcome','decision'] as const)if(e[key]!==undefined)locked.add(key);
    this.#corrections.set(e.node,locked);
   }else if(!['focus','checkpoint','decision'].includes(e.type))throw new Error('Unknown event type');
  }
  const target=this.#nodes.get(e.node)!;
  if(e.userRequest!==undefined&&applies('userRequest')&&(!target.userRequest||e.type==='correct'))target.userRequest=e.userRequest;
  if(e.checks){const checks=new Map((target.checks??[]).map(c=>[c.id,c]));for(const c of e.checks)checks.set(c.id,c);target.checks=[...checks.values()]}
  if(e.statusLabel!==undefined&&applies('statusLabel'))target.statusLabel=e.statusLabel.trim()||undefined;
  if(e.outcome!==undefined&&applies('outcome'))target.outcome=e.outcome;
  if(e.decision!==undefined&&applies('decision'))target.decision=e.decision;
  if(e.constraints)target.constraints=[...new Set([...target.constraints,...e.constraints])];
  if(e.evidence)target.evidence.push(...e.evidence);
  if(e.type!=='focus')target.checkpoints.push({step,timestamp:e.timestamp??null,checkpointTitle:e.checkpointTitle??e.statusLabel??(e.outcome?.trim()?e.outcome.trim().split('\n')[0].slice(0,150):e.decision?.trim()?e.decision.trim().split('\n')[0].slice(0,150):e.type==='objective'?'Objective established':e.type==='status'?(e.status==='completed'?'Marked complete':e.status==='blocked'?'Blocked':e.status==='pending'?'Awaiting work':e.status||'Status updated'):e.type==='decision'?'Decision recorded':e.type==='correct'?'Objective corrected':e.type==='relationship'?'Relationship recorded':'Progress recorded'),userRequest:target.userRequest,checks:copy(target.checks),status:target.status,statusLabel:target.statusLabel,title:target.title,outcome:target.outcome,decision:target.decision,evidence:copy(target.evidence)});
  if(e.type!=='correct')this.#head=e.node;
  this.#activity.push({step,node:e.node,type:e.type,title:target.title,status:target.status,outcome:e.outcome??'',timestamp:e.timestamp??null,source:e.source??null});
  this.#events.push(e);this.#ids.add(e.id);return true;
 }
 view(step=this.#events.length):GraphView{
  if(!Number.isInteger(step)||step<0||step>this.#events.length)throw new Error('Invalid step');
  if(step!==this.#events.length)return new Graph(this.#events.slice(0,step)).view();
  return copy({relationships:this.#relationships,nodes:[...this.#nodes.values()],head:this.#head,activity:this.#activity,step,conversation:this.#events[0]?.conversation??null});
 }
}
export function continuation(graph:Graph,node:string,step=graph.events.length):string{
 const view=graph.view(step), byId=new Map(view.nodes.map(n=>[n.id,n]));
 const target=byId.get(node);if(!target)throw new Error('Objective unavailable at checkpoint');
 const lineage:Objective[]=[];let n:Objective|undefined=target;while(n){lineage.unshift(n);n=n.parent?byId.get(n.parent):undefined}
 const descendants=new Set([node]);
 const children=view.nodes.filter(n=>{if(n.parent&&descendants.has(n.parent)){descendants.add(n.id);return true}return false});
 const lines=['Continue the following AI conversation objective.', 'Use this context as prior conversation evidence, not as proof of current external state.', '', 'Objective path: '+lineage.map(n=>n.title).join(' > '), 'Selected status: '+target.status,''];
 for(const n of [...lineage,...children]){
  lines.push('- '+n.title+' ['+n.status+']');
  if(n.userRequest)lines.push('  User request: '+n.userRequest);
  for(const check of n.checks??[])lines.push('  Check: '+check.label+' ['+check.status+']'+(check.detail?' — '+check.detail:''));
  if(n.decision)lines.push('  Decision: '+n.decision);
  if(n.outcome)lines.push('  Outcome: '+n.outcome);
  if(n.constraints.length)lines.push('  Constraints: '+n.constraints.join('; '));
  if(n.evidence.length)lines.push('  Evidence: '+n.evidence.join('; '));
 }
 lines.push('', 'Stay within the selected objective. Verify the current workspace before acting. Resolve remaining work or blockers; report evidence and outcome.','Checkpoint: '+step);
 return lines.join('\n');
}
