export type Status='pending'|'active'|'blocked'|'completed'|'abandoned'|'superseded'|'unknown';
export type EventType='objective'|'status'|'focus'|'checkpoint'|'decision'|'correct'|'relationship';
export type RelationType='supersedes'|'depends-on'|'related-to'|'derived-from';
export interface Relationship {from:string;to:string;type:RelationType;step:number}
export interface ObjectiveCheck {id:string;label:string;status:Status;detail?:string}
export interface GraphEvent {
 id:string;conversation:string;node:string;type:EventType;
 target?:string;relation?:RelationType;
 title?:string;parent?:string|null;status?:Status;statusLabel?:string;outcome?:string;decision?:string;
 userRequest?:string;checkpointTitle?:string;checks?:ObjectiveCheck[];
 constraints?:string[];evidence?:string[];timestamp?:string|null;source?:string;
}
export interface Checkpoint {step:number;timestamp?:string|null;checkpointTitle?:string;userRequest?:string;checks?:ObjectiveCheck[];status:Status;statusLabel?:string;title:string;outcome:string;decision?:string;evidence:string[]}
export interface Objective {id:string;userRequest?:string;checks?:ObjectiveCheck[];title:string;parent:string|null;status:Status;statusLabel?:string;checkpoints:Checkpoint[];outcome:string;decision?:string;constraints:string[];evidence:string[]}
export interface Activity {step:number;node:string;type:EventType;title:string;status:Status;outcome:string;timestamp:string|null;source:string|null}
export interface GraphView {relationships:Relationship[];nodes:Objective[];head:string|null;activity:Activity[];step:number;conversation:string|null}
export interface Message {id:string;role:'user'|'assistant';text:string;timestamp?:string|null}
