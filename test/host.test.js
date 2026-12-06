import test from 'node:test';import assert from 'node:assert/strict';
import {Client} from '@modelcontextprotocol/sdk/client/index.js';
import {StdioClientTransport} from '@modelcontextprotocol/sdk/client/stdio.js';
import {mkdtempSync,rmSync,cpSync,readFileSync,mkdirSync,readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
for(const host of ['codex','claude'])test('relocated '+host+' plugin starts bundled stdio server without the source checkout',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'ctree-host-'));
 const plugin=join(dir,'installed plugin');
 cpSync(fileURLToPath(new URL('../plugins/'+host,import.meta.url)),plugin,{recursive:true});
 assert.deepEqual(readdirSync(join(plugin,'skills')).sort(),['ascii','inline-map','map']);
 for(const name of ['ascii','inline-map','map'])assert.match(readFileSync(join(plugin,'skills',name,'SKILL.md'),'utf8'),new RegExp('^---\\nname: '+name+'\\n'));
 const config=JSON.parse(readFileSync(join(plugin,host==='codex'?'mcp.json':'.mcp.json'),'utf8')).mcpServers.ctree;
 const args=config.args.map(arg=>arg.replace(host==='codex'?'${PLUGIN_ROOT}':'${CLAUDE_PLUGIN_ROOT}',plugin));
 const client=new Client({name:'host-smoke',version:'1'});
 // Resolve only the host placeholders. No dependency checkout or npm installation is present.
 const transport=new StdioClientTransport({command:config.command,args,cwd:dir,env:{CTREE_DATA:join(dir,'data')}});
 try{await client.connect(transport);
 const record=await client.callTool({name:'ctree_checkpoint',arguments:{conversation:'host-demo',node:'A',type:'objective',title:'Test icons'}});
 assert.equal(JSON.parse(record.content[0].text).nodes[0].title,'Test icons');
 const tree=await client.callTool({name:'ctree_tree',arguments:{conversation:'host-demo'}});assert.match(tree.content[0].text,/Test icons.*current/);
 const ascii=await client.callTool({name:'ctree_tree',arguments:{conversation:'host-demo',ascii:true}});
 assert.match(ascii.content[0].text,/Test icons.*<- current/);
 assert.match(ascii.content[0].text,/^[\x20-\x7e\n]+$/);
 const map=await client.callTool({name:'ctree_map',arguments:{conversation:'host-demo'}});
 assert.equal(JSON.parse(map.content[0].text).head,'A');
 const res=await client.readResource({uri:'ui://conversation-tree/map.html'});assert.match(res.contents[0].text,/<html/);
 const prompt=await client.callTool({name:'ctree_continue',arguments:{conversation:'host-demo',node:'A'}});
 assert.match(JSON.parse(prompt.content[0].text).prompt,/Test icons/);
 const exported=await client.callTool({name:'ctree_export_html',arguments:{conversation:'host-demo'}});
 assert.match(readFileSync(JSON.parse(exported.content[0].text).path,'utf8'),/id="branch-snapshot"/);
 }finally{await client.close();rmSync(dir,{recursive:true,force:true})}
});
