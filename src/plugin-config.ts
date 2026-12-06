import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {mkdirSync,writeFileSync,cpSync,rmSync} from 'node:fs';
export function createPluginConfig(root:string,node:string){
 const server={command:node,args:[join(root,'src/mcp.ts')]};
 return {codex:{$schema:'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json',mcpServers:{branch:{type:'stdio',...server}}},claude:{mcpServers:{branch:server}}};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const root=fileURLToPath(new URL('../',import.meta.url)),out=join(root,'integrations/generated'),c=createPluginConfig(root,process.execPath);
 function json(path:string,value:unknown){writeFileSync(path,JSON.stringify(value,null,2)+'\n')}
 for(const host of ['codex','claude']){
  const dir=join(out,host);mkdirSync(dir,{recursive:true});cpSync(join(root,'integrations/skills'),join(dir,'skills'),{recursive:true});
  writeFileSync(join(dir,'README.md'),'# Branch Conversation\n\nExplore the objectives, decisions, evidence and outcomes in a long AI conversation. Enable the plugin for the conversation you choose. Codex or Claude launches the bundled stdio tool process automatically; no HTTP server or credentials are required. Invoke the tree skill to view ASCII history in a terminal or an embedded decision map in a compatible desktop host. Use branch_continue to prepare a prompt from a checkpoint. Transcript capture is opt-in.\n');
  const meta={name:'branch-conversation',version:'0.1.7',description:'Decision maps and continuation checkpoints for long AI conversations.'};
  if(host==='codex'){
   rmSync(join(dir,'plugin.json'),{force:true});rmSync(join(dir,'mcp.json'),{force:true});
   mkdirSync(join(dir,'.codex-plugin'),{recursive:true});
   json(join(dir,'.codex-plugin/plugin.json'),{...meta,skills:'./skills/',mcpServers:'./.mcp.json',interface:{displayName:'Branch Conversation',shortDescription:'Explore conversation decisions and branches',category:'Productivity'}});
   json(join(dir,'.mcp.json'),c.claude);
  }
  else{mkdirSync(join(dir,'.claude-plugin'),{recursive:true});json(join(dir,'.claude-plugin/plugin.json'),meta);json(join(dir,'.mcp.json'),c.claude)}
 }
 json(join(out,'claude-desktop-config.json'),c.claude);
 const marketplace=join(out,'.agents/plugins');mkdirSync(marketplace,{recursive:true});
 json(join(marketplace,'marketplace.json'),{name:'branch-local',interface:{displayName:'Branch Conversation'},plugins:[{name:'branch-conversation',source:{source:'local',path:'./codex'},policy:{installation:'AVAILABLE',authentication:'ON_INSTALL'},category:'Productivity'}]});
 console.log('Generated local host plugin packages at '+out+' (no host settings modified).');
}
