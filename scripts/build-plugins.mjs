import {build} from 'esbuild';
import {cpSync,existsSync,mkdirSync,readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {createPluginConfig} from '../src/plugin-config.ts';

const root=resolve(import.meta.dirname,'..');
const pkg=JSON.parse(readFileSync(join(root,'package.json'),'utf8'));
const name='conversation-tree',marketplace='sxpm-tools';
const description='Explore conversation topics, decisions and progress. Return to any point with a prepared prompt.';
const repository='https://github.com/sxpm-dev/conversation-map';
const website='https://sxpm-dev.github.io/conversation-map/';
const author={name:'sxpm',url:repository};
const listing={
 displayName:'Conversation Tree',shortDescription:'Map your AI conversations',longDescription:description+' Maps are stored on your device. Interactive maps require a compatible graphical host; text and HTML alternatives are available.',
 developerName:'sxpm',category:'Productivity',capabilities:['Skills','MCP Apps'],websiteURL:website,supportURL:repository+'/issues',privacyPolicyURL:website+'privacy.html',termsOfServiceURL:website+'terms.html',logo:'./assets/icon.svg',composerIcon:'./assets/icon.svg',defaultPrompt:['Show me the conversation map.']
};
const json=(file,data)=>{mkdirSync(resolve(file,'..'),{recursive:true});writeFileSync(file,JSON.stringify(data,null,2)+'\n')};
const manifest={name,version:pkg.version,description,author,homepage:website,repository,keywords:['conversation','decision-map','productivity','ai']};
const runtime=join(root,'plugins/codex/server/src/mcp.mjs');
mkdirSync(resolve(runtime,'..'),{recursive:true});
if(!existsSync(join(root,'dist-widget/index.html')))throw Error('Build the widget before packaging.');
await build({
 absWorkingDir:root,entryPoints:['src/mcp.ts'],outfile:runtime,bundle:true,platform:'node',format:'esm',target:'node24',minify:true,
 banner:{js:'import {createRequire as __createRequire} from "node:module"; const require=__createRequire(import.meta.url);'},
 legalComments:'linked',sourcemap:false,
});
const widget=join(root,'dist-widget/index.html');
const readme='# Conversation Tree\n\nOpen the Show Conversation Map skill or ask your AI to show the conversation map. Requires Node.js 24 or newer available on PATH. The bundled MCP server runs on your device; no separate HTTP server, API key, build, or npm install is needed. Graphical rendering depends on the host. Read the privacy policy and user guide at '+website+' before sharing private conversation data.\n';

// Preserve dependency licenses in distributed bundles. The lockfile fixes the dependency versions.
const lock=JSON.parse(readFileSync(join(root,'package-lock.json'),'utf8'));
const notices=['# Third-party notices','The distributed server and widget contain open-source dependencies. The following installed dependency license notices are included for attribution.'];
const seen=new Set();
for(const [path,info] of Object.entries(lock.packages).sort(([a],[b])=>a.localeCompare(b))){
 if(!path.startsWith('node_modules/')||info.link||info.dev||!existsSync(join(root,path)))continue;
 const folder=join(root,path),key=(info.name??path.split('node_modules/').at(-1))+'@'+info.version;
 if(seen.has(key))continue;
 const licenses=readdirSync(folder).filter(file=>/^(?:license|licence|copying|notice)(?:$|[._-])/i.test(file));
 if(!licenses.length)continue;
 seen.add(key);notices.push('\n## '+key);
 for(const file of licenses){try{notices.push('\n'+file+'\n\n'+readFileSync(join(folder,file),'utf8'))}catch{}}
}
for(const host of ['codex','claude']){
 const dir=join(root,'plugins',host);
 mkdirSync(join(dir,'server/dist-widget'),{recursive:true});
 mkdirSync(join(dir,'server/src'),{recursive:true});
 if(host==='claude'){
  cpSync(runtime,join(dir,'server/src/mcp.mjs'));
  if(existsSync(runtime+'.LEGAL.txt'))cpSync(runtime+'.LEGAL.txt',join(dir,'server/src/mcp.mjs.LEGAL.txt'));
 }
 cpSync(widget,join(dir,'server/dist-widget/index.html'));
 rmSync(join(dir,'skills'),{recursive:true,force:true});
 cpSync(join(root,'integrations/skills'),join(dir,'skills'),{recursive:true});
 mkdirSync(join(dir,'assets'),{recursive:true});
 cpSync(join(root,'site/assets/icon.svg'),join(dir,'assets/icon.svg'));
 writeFileSync(join(dir,'README.md'),readme+(host==='claude'?'\nInstall from the GitHub marketplace:\n\n\x60\x60\x60\n/plugin marketplace add sxpm-dev/conversation-map\n/plugin install conversation-tree@sxpm-tools\n\x60\x60\x60\n':''));
 writeFileSync(join(dir,'THIRD_PARTY_NOTICES.md'),notices.join('\n'));
 if(existsSync(join(root,'LICENSE')))cpSync(join(root,'LICENSE'),join(dir,'LICENSE'));
 const configs=createPluginConfig(),config=host==='codex'?{mcpServers:configs.codex.mcpServers}:configs.claude;
 if(host==='codex'){
  json(join(dir,'plugin.json'),{$schema:'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json',...manifest,extensions:{'com.openai':{interface:listing}}});
  json(join(dir,'mcp.json'),{$schema:'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json',...config});
  // Compatibility manifest for desktop versions that discover the legacy package shape.
  json(join(dir,'.codex-plugin/plugin.json'),{...manifest,skills:'./skills/',mcpServers:'./.mcp.json',interface:listing});
  json(join(dir,'.mcp.json'),config);
 }else{
  json(join(dir,'.claude-plugin/plugin.json'),manifest);
  json(join(dir,'.mcp.json'),config);
 }
}
json(join(root,'.agents/plugins/marketplace.json'),{name:marketplace,interface:{displayName:'sxpm tools'},plugins:[{name,source:{source:'local',path:'./plugins/codex'},policy:{installation:'AVAILABLE',authentication:'ON_INSTALL'},category:'Productivity'}]});
json(join(root,'.claude-plugin/marketplace.json'),{name:marketplace,description:'Conversation tools by sxpm',owner:author,plugins:[{name,source:'./plugins/claude',description}]});
console.log('Built portable Codex and Claude plugin packages in plugins/.');
