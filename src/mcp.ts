import {McpServer} from '@modelcontextprotocol/sdk/server/mcp.js';
import {StdioServerTransport} from '@modelcontextprotocol/sdk/server/stdio.js';
import {z} from 'zod';
import {randomUUID} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {localRequest,localDataDir} from './local.ts';
import {renderTree} from './terminal.ts';
import {exportHtml} from './html-export.ts';
import type {GraphView,GraphEvent} from '../packages/core/src/index.ts';
import {readFileSync} from 'node:fs';
type Request=(path:string,method?:string,data?:unknown)=>Promise<unknown>;
const identity=z.string().regex(/^[-\w]{1,128}$/);
const output=(data:unknown)=>({content:[{type:'text' as const,text:JSON.stringify(data,null,2)}]});
const mapOutput=(data:unknown)=>({ ...output(data),content:[...output(data).content,{type:'text' as const,text:'Interactive map data delivered to the graphical host. Text JSON is the widget payload, not a rendering failure. Do not produce or call an ASCII tree in the graphical application.'}]});
export function createBranchMcp(request:Request,exportDir=localDataDir()){
 const server=new McpServer({name:'branch-conversation',version:'0.1.7'},{instructions:'Graphical clients: after branch_map or branch_map_inline succeeds, the tool returns JSON for the widget. Do not infer rendering failure from a text payload, and do not produce an ASCII tree. Only terminal/text-only clients use branch_tree.'});
 server.registerTool('branch_list',{description:'List captured conversation maps.',inputSchema:{}},async()=>output(await request('/conversations')));
 server.registerTool('branch_graph',{description:'Inspect decision graph and chronological focus history.',inputSchema:{conversation:identity,step:z.number().int().nonnegative().optional()}},async({conversation,step})=>output(await request('/conversations/'+conversation+(step===undefined?'':'?step='+step))));
 server.registerTool('branch_tree',{description:'Show the ASCII decision tree and chronological revisit history in terminal Codex.',inputSchema:{conversation:identity,step:z.number().int().nonnegative().optional()}},async({conversation,step})=>{const view=await request('/conversations/'+conversation+(step===undefined?'':'?step='+step)) as GraphView;return {content:[{type:'text',text:renderTree(view,view.head)}]}});
 const uri='ui://branch-conversation/map.html';
 server.registerResource('branch-map',uri,{mimeType:'text/html;profile=mcp-app'},async()=>({contents:[{uri,mimeType:'text/html;profile=mcp-app',text:readFileSync(new URL('../dist-widget/index.html',import.meta.url),'utf8'),_meta:{'openai/ui':{preferredDisplayMode:'fullscreen',availableDisplayModes:['fullscreen']}}}]}));
 server.registerTool('branch_workspace',{title:'Branch Conversation',description:'Open the conversation library in the desktop sidebar or conversation panel.',inputSchema:{},_meta:{ui:{resourceUri:uri,visibility:['app']},'openai/ui':{entrypoints:[{type:'global'},{type:'thread'}]}}},async()=>mapOutput({conversations:await request('/conversations')}));
 server.registerTool('branch_map',{description:'Open an interactive decision map, replay timeline and continuation inspector in supported graphical clients.',inputSchema:{conversation:identity},_meta:{ui:{resourceUri:uri}}},async({conversation})=>mapOutput(await request('/conversations/'+conversation)));
 const inlineUri='ui://branch-conversation/inline.html';
 server.registerResource('branch-inline-map',inlineUri,{mimeType:'text/html;profile=mcp-app'},async()=>({contents:[{uri:inlineUri,mimeType:'text/html;profile=mcp-app',text:readFileSync(new URL('../dist-widget/index.html',import.meta.url),'utf8').replace('</head>','<meta name="branch-presentation" content="inline"></head>'),_meta:{'openai/ui':{preferredDisplayMode:'inline',availableDisplayModes:['inline','fullscreen']}}}]}));
 server.registerTool('branch_map_inline',{description:'Render the interactive map directly inline only when the user explicitly requests an inline graph or $tree inline.',inputSchema:{conversation:identity},_meta:{ui:{resourceUri:inlineUri}}},async({conversation})=>mapOutput(await request('/conversations/'+conversation)));
 server.registerTool('branch_export_html',{description:'Create a self-contained interactive local HTML snapshot for JetBrains Air, IDEs or unsupported MCP UI hosts. Return the local file path; open it in the IDE HTML preview or browser. No server required.',inputSchema:{conversation:identity}},async({conversation})=>{const data=await request('/conversations/'+conversation+'/export') as {events:GraphEvent[]};return output(exportHtml(exportDir,conversation,data.events))});
 server.registerTool('branch_checkpoint',{description:'Record a meaningful objective, revisit, decision or evidenced outcome in an existing conversation. Do not create checkpoints for every message.',inputSchema:{conversation:identity,node:identity,type:z.enum(['objective','focus','decision','checkpoint','status','relationship','correct']),title:z.string().optional(),parent:identity.optional(),target:identity.optional(),relation:z.enum(['supersedes','depends-on','related-to','derived-from']).optional(),status:z.enum(['pending','active','blocked','completed','abandoned','superseded','unknown']).optional(),statusLabel:z.string().max(100).optional().describe('AI-defined concise outcome label such as Verified locally, Awaiting review, or Needs reproduction; choose a matching lifecycle category for color.'),userRequest:z.string().optional().describe('Original user request, verbatim where available; do not invent.'),checkpointTitle:z.string().max(160).optional().describe('Short factual event summary, not just status or objective title.'),checks:z.array(z.object({id:identity,label:z.string().min(1),status:z.enum(['pending','active','blocked','completed','abandoned','superseded','unknown']),detail:z.string().optional()})).optional().describe('Independent named checks; update by stable ID, preserve other checks.'),decision:z.string().optional(),outcome:z.string().optional(),evidence:z.array(z.string()).optional()}},async({conversation,...event})=>output(await request('/conversations/'+conversation+'/ingest','POST',{events:[{...event,id:randomUUID(),conversation,timestamp:new Date().toISOString()}]})));
 server.registerTool('branch_continue',{description:'Prepare a prompt for a selected objective/checkpoint. Does not launch or change external state.',inputSchema:{conversation:identity,node:identity,step:z.number().int().nonnegative().optional()}},async({conversation,node,step})=>output(await request('/conversations/'+conversation+'/continuation','POST',{node,step})));
 return server;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const server=createBranchMcp(localRequest());
 await server.connect(new StdioServerTransport());
}
