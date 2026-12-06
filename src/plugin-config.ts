/** Portable package paths are resolved by the host at installation/runtime. */
export function createPluginConfig(){
 const server=(root:string)=>({type:'stdio' as const,command:'node',args:[root+'/server/src/mcp.mjs']});
 return {
  codex:{$schema:'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json',mcpServers:{ctree:server('${PLUGIN_ROOT}')}},
  claude:{mcpServers:{ctree:server('${CLAUDE_PLUGIN_ROOT}')}}
 };
}
