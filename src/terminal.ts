import type {GraphView,Objective} from '../packages/core/src/index.ts';
export const ascii=(s:string)=>s.replace(/[^\x20-\x7e\n]/g,'?');
export function renderTree(view:GraphView,selected:string|null=null,query=''){
 const lines:string[]=[];
 function walk(n:Objective,prefix:string,last:boolean,root=false){
  lines.push(prefix+(root?'':last?'`-- ':'|-- ')+(n.id===selected?'> ':'  ')+n.title+' ['+n.status.toUpperCase()+']'+(n.id===view.head?' HEAD':''));
  const children=view.nodes.filter(x=>x.parent===n.id);
  children.forEach((c,i)=>walk(c,prefix+(root?'':last?'    ':'|   '),i===children.length-1));
 }
 view.nodes.filter(n=>!n.parent).forEach(n=>walk(n,'',true,true));
 const matches=query?view.nodes.filter(n=>JSON.stringify(n).toLowerCase().includes(query.toLowerCase())).map(n=>n.title):[];
 if(query)lines.push('Search: '+matches.join(' | '));
 lines.push('', 'Activity: '+view.activity.map(a=>a.node).join(' > '));
 return ascii(lines.join('\n'));
}
export function parseTranscript(text:string):Record<string,unknown>[]{
 const trimmed=text.trim();if(!trimmed)return [];
 if(trimmed.startsWith('[')){const value=JSON.parse(trimmed);if(!Array.isArray(value))throw Error('Expected records');return value}
 const lines=text.split('\n'),records:Record<string,unknown>[]=[];
 for(let i=0;i<lines.length;i++){if(!lines[i].trim())continue;try{records.push(JSON.parse(lines[i]))}catch(e){if(i===lines.length-1&&!text.endsWith('\n'))break;throw e}}
 return records;
}
