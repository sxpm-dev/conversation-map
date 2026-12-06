import test from 'node:test';import assert from 'node:assert/strict';
import {createPluginConfig} from '../src/plugin-config.ts';
test('host manifests use portable plugin metadata, local MCP and no embedded token',()=>{
 const config=createPluginConfig();
 assert.equal(config.codex.mcpServers.ctree.type,'stdio');
 assert.deepEqual(config.codex.mcpServers.ctree.args,['${PLUGIN_ROOT}/server/src/mcp.mjs']);
 assert.equal(config.claude.mcpServers.ctree.command,'node');
 assert.deepEqual(config.claude.mcpServers.ctree.args,['${CLAUDE_PLUGIN_ROOT}/server/src/mcp.mjs']);
 assert.doesNotMatch(JSON.stringify(config),/BRANCH_TOKEN|\/Users\/|\/opt\/homebrew/);
});

import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {defaultDataDir} from '../src/local.ts';
test('rename preserves legacy conversation storage without moving or deleting journals',()=>{
 const home=mkdtempSync(join(tmpdir(),'ctree-data-'));
 try{
  assert.equal(defaultDataDir(home),join(home,'.conversation-tree'));
  mkdirSync(join(home,'.branch-conversation'));
  assert.equal(defaultDataDir(home),join(home,'.branch-conversation'));
  mkdirSync(join(home,'.conversation-tree'));
  assert.equal(defaultDataDir(home),join(home,'.conversation-tree'));
 }finally{rmSync(home,{recursive:true,force:true})}
});
