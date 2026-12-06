import {useMemo,useRef,useState,useEffect,useLayoutEffect} from 'react';
import type {GraphView,Objective,Status} from '@conversation-tree/core';
export interface Selection {node:string;step:number}
export interface MapProps {view:GraphView;selected?:string|null;onSelect:(node:string)=>void;query?:string;zoom?:number;collapsed?:readonly string[];onToggleCollapse?:(node:string)=>void}
export const statusIcon={completed:'✓',active:'●',blocked:'!',pending:'○',abandoned:'×',superseded:'↗',unknown:'?'};
export const MAP_NODE_HEIGHT=112;
export const MAP_NODE_CENTER=MAP_NODE_HEIGHT/2;
export function nodePreview(node:Objective){
 const title=node.title.trim().toLowerCase();
 return [node.outcome,node.decision,node.userRequest].map(v=>v?.trim().replace(/\s+/g," ")).find(v=>v&&v.toLowerCase()!==title)??"";
}
/** Measure intrinsic card sizes in layout pixels, independently of map zoom. */
export function useNodeHeights(ref:React.RefObject<HTMLElement|null>,nodes:Objective[]){
 const [heights,setHeights]=useState<ReadonlyMap<string,number>>(new Map());
 useLayoutEffect(()=>{
  const root=ref.current;if(!root)return;
  const cards=Array.from(root.querySelectorAll<HTMLElement>('[data-map-card]'));
  const measure=()=>{const next=new Map(cards.map(card=>[card.dataset.mapCard!,card.offsetHeight]));setHeights(old=>old.size===next.size&&[...next].every(([id,h])=>old.get(id)===h)?old:next)};
  const observer=new ResizeObserver(measure);cards.forEach(card=>observer.observe(card));measure();return()=>observer.disconnect();
 },[ref,nodes]);
 return heights;
}
export function layout(nodes:Objective[],heights:ReadonlyMap<string,number>=new Map()){
 const children=new Map<string|null,Objective[]>();
 for(const n of nodes){const a=children.get(n.parent)??[];a.push(n);children.set(n.parent,a)}
 const positions=new Map<string,{x:number;y:number;height:number;center:number}>();let row=0,maxDepth=0;
 const maxHeight=Math.max(75,...nodes.map(n=>heights.get(n.id)||MAP_NODE_HEIGHT));
 const pitch=maxHeight+26;
 function walk(n:Objective,depth:number):number{
  maxDepth=Math.max(maxDepth,depth);
  const kids=children.get(n.id)??[];
  const ys=kids.map(k=>walk(k,depth+1));
  const center=ys.length?(ys[0]+ys[ys.length-1])/2:row++*pitch+44+maxHeight/2;
  const height=heights.get(n.id)||MAP_NODE_HEIGHT;
  positions.set(n.id,{x:36+depth*254,y:center-height/2,height,center});return center;
 }
 for(const n of children.get(null)??[])walk(n,0);
 return {positions,width:Math.max(300,(maxDepth+1)*254+36),height:Math.max(220,row*pitch+62)};
}
export function DecisionMap({view,selected,onSelect,query='',zoom=1,collapsed=[],onToggleCollapse}:MapProps){
 const visible=useMemo(()=>{const hidden=new Set<string>();return view.nodes.filter(n=>{if(n.parent&&(hidden.has(n.parent)||collapsed.includes(n.parent))){hidden.add(n.id);return false}return true})},[view.nodes,collapsed]);
 const ref=useRef<HTMLDivElement>(null);const heights=useNodeHeights(ref,visible);const l=useMemo(()=>layout(visible,heights),[visible,heights]);
 useEffect(()=>{if((selected||view.head)&&ref.current){const element=Array.from(ref.current.querySelectorAll<HTMLElement>('[data-node]')).find(e=>e.dataset.node===(selected||view.head));element?.scrollIntoView({block:'nearest',inline:'nearest',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}},[view.head,selected]);
 return <div className="bc-map" ref={ref} aria-label="Decision graph"><div className="bc-map-inner" style={{width:l.width*zoom,height:l.height*zoom}}><div className="bc-canvas" style={{width:l.width,height:l.height,transform:'scale('+zoom+')'}}><svg className="bc-edges" width={l.width} height={l.height} aria-hidden="true">{visible.filter(n=>n.parent).map(n=>{const a=l.positions.get(n.parent!)!,b=l.positions.get(n.id)!;return <path key={n.id} className={n.id===view.head?'bc-edge-head':''} d={`M ${a.x+212} ${a.center} C ${a.x+234} ${a.center}, ${b.x-22} ${b.center}, ${b.x} ${b.center}`}/>})}{view.relationships.filter(r=>l.positions.has(r.from)&&l.positions.has(r.to)).map(r=>{const a=l.positions.get(r.from)!,b=l.positions.get(r.to)!;return <path key={r.step} className={'bc-relation bc-relation-'+r.type} d={`M ${a.x+106} ${a.y+a.height} Q ${(a.x+b.x)/2+106} ${Math.max(a.y+a.height,b.y+b.height)+25} ${b.x+106} ${b.y+b.height}`}><title>{r.type}</title></path>})}</svg>{visible.map(n=>{const p=l.positions.get(n.id)!;return <div key={n.id} className="bc-node-wrap" style={{position:'absolute',left:p.x,top:p.y,height:p.height}}><button data-map-card={n.id} data-node={n.id} onClick={()=>onSelect(n.id)} aria-pressed={selected===n.id} className={'bc-node '+(selected===n.id?'bc-selected ':'')+(view.head===n.id?'bc-head ':'')+(query&&!JSON.stringify(n).toLowerCase().includes(query.toLowerCase())?'bc-dim':'')} style={{left:0,top:0}}><strong>{n.title}</strong>{nodePreview(n)&&<span className="bc-node-preview">{nodePreview(n)}</span>}<span className={'bc-status bc-'+n.status}>{statusIcon[n.status]} {n.status} <span className="bc-checkpoint-count">{n.checkpoints.length} cp</span></span></button>{onToggleCollapse&&view.nodes.some(c=>c.parent===n.id)&&<button className="bc-collapse" aria-label={(collapsed.includes(n.id)?'Expand ':'Collapse ')+n.title} onClick={()=>onToggleCollapse(n.id)}>{collapsed.includes(n.id)?'+':'−'}</button>}</div>})}</div></div>{!view.nodes.length&&<p className="bc-empty">No objectives at this checkpoint.</p>}</div>
}
export function ConversationMinimap({view,selected,onSelect}:MapProps){
 const l=useMemo(()=>layout(view.nodes),[view.nodes]);
 return <svg className="bc-minimap" viewBox={`0 0 ${l.width} ${l.height}`} aria-label="Conversation minimap">{view.nodes.filter(n=>n.parent).map(n=>{const a=l.positions.get(n.parent!)!,b=l.positions.get(n.id)!;return <path key={n.id} d={`M${a.x+212} ${a.center} L${b.x} ${b.center}`}/>})}{view.nodes.map(n=>{const p=l.positions.get(n.id)!;return <rect key={n.id} className={'bc-mini-node bc-'+n.status+(n.id===selected?' bc-mini-selected':'')} x={p.x} y={p.y} width={212} height={p.height} rx={8} role="button" tabIndex={0} aria-label={n.title} onClick={()=>onSelect(n.id)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onSelect(n.id)}}}/>})}</svg>
}
export function ActivityTimeline({view,step,onSelect}:{view:GraphView;step:number;onSelect:(selection:Selection)=>void}){
 return <div className="bc-timeline" aria-label="Activity timeline">{view.activity.map(a=><button key={a.step} className={'bc-event '+(a.step===step?'bc-current':'')} onClick={()=>onSelect({node:a.node,step:a.step})}><span className="bc-event-number">{String(a.step).padStart(2,'0')}</span><span><strong>{a.title}</strong><small>{a.type==='focus'?'Revisited':a.type==='objective'?'Started':a.type==='status'?a.status:a.type}</small></span><span className={'bc-status bc-'+a.status}>{statusIcon[a.status]}</span></button>)}</div>
}
export function CheckpointInspector({node,onContinue,onCheckpoint,onSource,onCorrect}:{node?:Objective;onContinue:(selection:Selection)=>void;onCheckpoint?:(selection:Selection)=>void;onSource?:(id:string)=>void;onCorrect?:(node:Objective,changes:{title:string;status:Status;outcome:string})=>void}){
 const [editing,setEditing]=useState(false);
 const [title,setTitle]=useState(''),[status,setStatus]=useState<Status>('active'),[outcome,setOutcome]=useState('');
 useEffect(()=>setEditing(false),[node?.id]);
 if(!node)return <p className="bc-empty">Select an objective to inspect its history.</p>;
 const last=node.checkpoints.at(-1);
 return <div className="bc-inspector"><div className={'bc-status bc-'+node.status}>{statusIcon[node.status]} {node.status}</div><h2>{node.title}</h2>{onCorrect&&<button className="bc-checkpoint" onClick={()=>{setTitle(node.title);setStatus(node.status);setOutcome(node.outcome);setEditing(e=>!e)}}>Correct objective</button>}{editing&&<form className="bc-correction" onSubmit={e=>{e.preventDefault();onCorrect?.(node,{title,status,outcome});setEditing(false)}}><label>Title<input value={title} required onChange={e=>setTitle(e.target.value)}/></label><label>Status<select value={status} onChange={e=>setStatus(e.target.value as Status)}>{Object.keys(statusIcon).map(s=><option key={s}>{s}</option>)}</select></label><label>Outcome<textarea value={outcome} required={status==='completed'} onChange={e=>setOutcome(e.target.value)}/></label><button className="bc-primary" type="submit">Save correction</button></form>}{node.decision&&<><h3>Decision</h3><p>{node.decision}</p></>}{node.outcome&&<><h3>Outcome</h3><p>{node.outcome}</p></>}{node.constraints.length>0&&<><h3>Constraints</h3><p>{node.constraints.join('\n')}</p></>}<h3>Checkpoint history</h3>{node.checkpoints.map(c=><button className="bc-checkpoint" key={c.step} onClick={()=>onCheckpoint?.({node:node.id,step:c.step})}><span>#{String(c.step).padStart(2,'0')}</span><span>{c.status}</span></button>)}{node.evidence.length>0&&<><h3>Source evidence</h3>{node.evidence.map((e,i)=><button className="bc-checkpoint" key={i} onClick={()=>onSource?.(e)}>{e}</button>)}</>}<button className="bc-primary" onClick={()=>onContinue({node:node.id,step:last?.step??0})}>Continue from here →</button></div>
}

export function CommitStrip({view,step,onSelect}:{view:GraphView;step:number;onSelect:(selection:Selection)=>void}){
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{ref.current?.querySelector<HTMLElement>('[aria-current="step"]')?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})},[step]);
 return <div className="bc-commit-strip" ref={ref} aria-label="Conversation commits">{view.activity.map(a=><button key={a.step} aria-current={a.step===step?'step':undefined} title={a.title+' · '+a.type} onClick={()=>onSelect({node:a.node,step:a.step})}><span className={'bc-commit-dot bc-'+a.status}>{a.type==='focus'?'↶':statusIcon[a.status]}</span><small>{String(a.step).padStart(2,'0')}</small><span className="bc-commit-title">{a.title}</span></button>)}</div>
}
