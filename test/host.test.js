import test from 'node:test';import assert from 'node:assert/strict';
import {Client} from '@modelcontextprotocol/sdk/client/index.js';
import {StdioClientTransport} from '@modelcontextprotocol/sdk/client/stdio.js';
import {createPluginConfig} from '../src/plugin-config.ts';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
test('generated host MCP configuration starts real stdio server and accesses graph',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'branch-host-'));
 const config=createPluginConfig(fileURLToPath(new URL('../',import.meta.url)),process.execPath).claude.mcpServers.branch;
 const client=new Client({name:'host-smoke',version:'1'});
 const transport=new StdioClientTransport({...config,env:{BRANCH_DATA:dir,BRANCH_URL:'http://127.0.0.1:1',BRANCH_TOKEN:''}});
 try{await client.connect(transport);
 const record=await client.callTool({name:'branch_checkpoint',arguments:{conversation:'host-demo',node:'A',type:'objective',title:'Test icons'}});
 assert.equal(JSON.parse(record.content[0].text).nodes[0].title,'Test icons');
 const tree=await client.callTool({name:'branch_tree',arguments:{conversation:'host-demo'}});assert.match(tree.content[0].text,/Test icons.*HEAD/);
 const map=await client.callTool({name:'branch_map',arguments:{conversation:'host-demo'}});
 assert.equal(JSON.parse(map.content[0].text).head,'A');
 const prompt=await client.callTool({name:'branch_continue',arguments:{conversation:'host-demo',node:'A'}});
 assert.match(JSON.parse(prompt.content[0].text).prompt,/Test icons/);
 }finally{await client.close();rmSync(dir,{recursive:true,force:true})}
});
