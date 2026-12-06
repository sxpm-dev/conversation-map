import type {GraphView,Objective} from '../packages/core/src/index.ts';
// Never pass untrusted transcript control sequences through to a real terminal.
export const terminalText=(s:string)=>s.replace(/[\x00-\x08\x0b-\x1f\x7f-\x9f]/g,'');
export const ascii=(s:string)=>terminalText(s).replace(/[^\x20-\x7e\n]/g,'?');
type TreeOptions={unicode?:boolean;color?:boolean;width?:number};
const statusStyle={
 completed:{icon:'✅',ascii:'+',label:'Done',color:32},
 active:{icon:'🔵',ascii:'*',label:'In progress',color:36},
 pending:{icon:'🟡',ascii:'o',label:'Pending',color:33},
 blocked:{icon:'🔴',ascii:'!',label:'Blocked',color:31},
 superseded:{icon:'🔁',ascii:'~',label:'Superseded',color:90},
 abandoned:{icon:'⚫',ascii:'x',label:'Abandoned',color:90},
 unknown:{icon:'⚪',ascii:'?',label:'Unknown',color:90}
} as const;
const segmenter=new Intl.Segmenter(undefined,{granularity:'grapheme'});
function displayWidth(s:string){let width=0;for(const {segment} of segmenter.segment(s)){width+=/\p{Extended_Pictographic}|[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe10-\ufe6f\uff01-\uff60\uffe0-\uffe6]/u.test(segment)?2:1}return width}
function wrapWords(text:string,budget:number){
 const result:string[]=[];let line='';
 for(const word of text.split(/\s+/).filter(Boolean)){
  if(line&&displayWidth(line+' '+word)>budget){result.push(line);line=''}
  if(displayWidth(word)<=budget){line+=(line?' ':'')+word;continue}
  if(line){result.push(line);line=''}
  for(const {segment} of segmenter.segment(word)){if(line&&displayWidth(line+segment)>budget){result.push(line);line=''}line+=segment}
 }
 if(line)result.push(line);return result.length?result:[''];
}
export function renderTree(view:GraphView,selected:string|null=null,query='',options:TreeOptions={}){
 const unicode=options.unicode!==false,color=options.color===true,width=Math.max(32,Math.min(180,Math.floor(options.width??88)));
 const clean=(text:string)=>{const t=terminalText(text).replace(/\s+/g,' ').trim();return unicode?t:ascii(t)};
 const lines:string[]=[];
 const children=new Map<string|null,Objective[]>();
 for(const n of view.nodes){const a=children.get(n.parent)??[];a.push(n);children.set(n.parent,a)}
 const roots=children.get(null)??[];
 function addWrapped(first:string,rest:string,text:string){
  const budget=Math.max(8,width-Math.max(displayWidth(first),displayWidth(rest)));
  wrapWords(text,budget).forEach((line,i)=>lines.push((i===0?first:rest)+line));
 }
 function walk(n:Objective,prefix:string,last:boolean,root=false){
  const style=statusStyle[n.status]??statusStyle.unknown;
  const branch=root?'':last?(unicode?'└─ ':'\x60-- '):(unicode?'├─ ':'|-- ');
  const connector=root?'':last?(unicode?'   ':'    '):(unicode?'│  ':'|   ');
  const symbol=unicode?style.icon:style.ascii;
  const first=prefix+branch+symbol+' ';
  const rest=prefix+connector+' '.repeat(displayWidth(symbol)+1);
  const current=n.id===view.head?(unicode?' ← current':' <- current'):n.id===selected?(unicode?' ← selected':' <- selected'):'';
  addWrapped(first,rest,clean(n.title)+' ['+style.label+']'+current);
  const kids=children.get(n.id)??[];
  kids.forEach((c,i)=>walk(c,prefix+connector,i===kids.length-1));
 }
 lines.push('Conversation map'+(unicode?' · ':' - ')+view.nodes.length+' '+(view.nodes.length===1?'topic':'topics'),'');
 roots.forEach((n,i)=>{if(i>0)lines.push('');walk(n,'',true,true)});
 if(view.relationships.length){
  lines.push('','Connections:');
  const names=new Map(view.nodes.map(n=>[n.id,clean(n.title)]));
  const relationLabels={'depends-on':'depends on','related-to':'is related to','derived-from':'comes from','supersedes':'replaces'};
  for(const r of view.relationships){const from=names.get(r.from),to=names.get(r.to);if(from&&to)addWrapped('  - ','    ',from+' '+relationLabels[r.type]+' '+to)}
 }
 if(query){const matches=view.nodes.filter(n=>JSON.stringify(n).toLowerCase().includes(query.toLowerCase())).map(n=>clean(n.title));addWrapped('Search: ','        ',matches.join(' | '));}
 // Initial objectives are already visible in the tree; show actual changes and revisits instead.
 const changes=view.activity.filter(a=>a.type!=='objective'),recent=changes.slice(-4);
 const eventLabels:Record<string,string>={focus:'revisit',status:'status update',checkpoint:'checkpoint',decision:'decision',correct:'correction',relationship:'relationship'};
 if(recent.length){lines.push('','Recent changes:'+(changes.length>recent.length?' (last '+recent.length+' of '+changes.length+')':''));for(const a of recent)addWrapped('  - ','    ',clean(a.title)+' ('+(eventLabels[a.type]??a.type)+')')}
 const text=lines.join('\n');
 if(!color)return text;
 const paint=(value:string,code:number)=>'\x1b['+code+'m'+value+'\x1b[0m';
 return text.replace(/\[(Done|In progress|Pending|Blocked|Superseded|Abandoned|Unknown)\]/g,(match,label)=>paint(match,Object.values(statusStyle).find(s=>s.label===label)?.color??90)).replace(/(?:←|<-) current/g,m=>paint(m,36));
}
export function parseTranscript(text:string):Record<string,unknown>[]{
 const trimmed=text.trim();if(!trimmed)return [];
 if(trimmed.startsWith('[')){const value=JSON.parse(trimmed);if(!Array.isArray(value))throw Error('Expected records');return value}
 const lines=text.split('\n'),records:Record<string,unknown>[]=[];
 for(let i=0;i<lines.length;i++){if(!lines[i].trim())continue;try{records.push(JSON.parse(lines[i]))}catch(e){if(i===lines.length-1&&!text.endsWith('\n'))break;throw e}}
 return records;
}
