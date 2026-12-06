import test from 'node:test';import assert from 'node:assert/strict';
import {createPluginConfig} from '../src/plugin-config.ts';
test('host manifests use portable plugin metadata, local MCP and no embedded token',()=>{
 const config=createPluginConfig('/project/branch','/usr/local/bin/node');
 assert.equal(config.codex.mcpServers.branch.type,'stdio');
 assert.deepEqual(config.codex.mcpServers.branch.args,['/project/branch/src/mcp.ts']);
 assert.equal(config.claude.mcpServers.branch.command,'/usr/local/bin/node');
 assert.doesNotMatch(JSON.stringify(config),/BRANCH_TOKEN/);
});
