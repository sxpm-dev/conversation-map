import {useEffect,useMemo,useState} from 'react';
import {Graph,extract,continuation,type GraphEvent,type Message} from '@branch-conversation/core';
import {DecisionMap,ConversationMinimap,ActivityTimeline,CheckpointInspector,CommitStrip,type Selection} from './components.tsx';
export interface ConversationNavigatorProps {
 conversationId:string;
 /** Pass persisted, validated semantic events, or use the local fallback on messages. */
 events?:GraphEvent[];
 messages?:Message[];
 onContinue:(prompt:string,origin:{conversation:string;node:string;step:number})=>void;
 onSource?:(messageId:string)=>void;
 className?:string;
}
export function useConversationGraph(conversationId:string,messages:Message[]=[],events?:GraphEvent[]){
 return useMemo(()=>new Graph(events??extract(conversationId,messages)),[conversationId,messages,events]);
}
/** Embeddable full navigator. It never sends a prompt automatically or owns host chat state. */
export function ConversationNavigator({conversationId,events,messages,onContinue,onSource,className}:ConversationNavigatorProps){
 const graph=useConversationGraph(conversationId,messages,events);
 const full=useMemo(()=>graph.view(),[graph]);
 const [historical,setHistorical]=useState<number|null>(null),[selected,setSelected]=useState<string|null>(null),[activity,setActivity]=useState(false),[prompt,setPrompt]=useState<string|null>(null),[origin,setOrigin]=useState<Selection|null>(null),[collapsed,setCollapsed]=useState<string[]>([]);
 const step=historical===null?full.step:Math.min(historical,full.step);
 const view=useMemo(()=>graph.view(step),[graph,step]);
 const id=selected&&view.nodes.some(n=>n.id===selected)?selected:view.head;
 useEffect(()=>{setHistorical(null);setSelected(null);setPrompt(null);setOrigin(null);setCollapsed([])},[conversationId]);
 function select(s:Selection){setHistorical(s.step);setSelected(s.node)}
 function prepare(s:Selection){setOrigin(s);setPrompt(continuation(graph,s.node,s.step))}
 return <section className={'bc-navigator '+(className??'')} aria-label="Conversation navigator"><header className="bc-nav-header"><strong>Decision history</strong><button onClick={()=>setActivity(a=>!a)}>{activity?'Map':'Activity'}</button><button onClick={()=>{setHistorical(null);setSelected(null)}}>{historical===null?'● Live':'Return to live'}</button></header><div className="bc-nav-content"><div className="bc-nav-main">{activity?<ActivityTimeline view={full} step={step} onSelect={select}/>:<DecisionMap view={view} selected={id} onSelect={setSelected} collapsed={collapsed} onToggleCollapse={n=>setCollapsed(c=>c.includes(n)?c.filter(x=>x!==n):[...c,n])}/>}</div><aside className="bc-nav-aside"><ConversationMinimap view={view} selected={id} onSelect={setSelected}/><CheckpointInspector node={view.nodes.find(n=>n.id===id)} onContinue={prepare} onCheckpoint={select} onSource={onSource}/></aside></div><CommitStrip view={full} step={step} onSelect={select}/><label className="bc-nav-replay">Replay <input type="range" min={0} max={full.step} value={step} onChange={e=>{const s=Number(e.target.value);setHistorical(s);setSelected(graph.view(s).head)}}/><small>{step}/{full.step}</small></label>{prompt!==null&&origin&&<div className="bc-nav-prompt"><label>Continuation prompt<textarea value={prompt} onChange={e=>setPrompt(e.target.value)}/></label><button onClick={()=>setPrompt(continuation(graph,origin.node,full.step))}>Include current context</button><button onClick={()=>{onContinue(prompt,{conversation:conversationId,...origin});setPrompt(null)}}>Use prepared prompt</button><button onClick={()=>setPrompt(null)}>Cancel</button></div>}</section>
}
