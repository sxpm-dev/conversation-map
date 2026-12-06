import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {Graph, type GraphEvent} from '../packages/core/src/index.ts';
export function exportHtml(dir:string,conversation:string,events:GraphEvent[]){
 if(!/^[-\w]{1,128}$/.test(conversation))throw Error('Invalid conversation ID');
 const graph=new Graph(events),view=graph.view();
 if(view.conversation!==conversation)throw Error('No saved graph for this conversation');
 const output=join(dir,'exports');mkdirSync(output,{recursive:true,mode:0o700});
 const path=join(output,conversation+'-'+view.step+'.html');
 // JSON script elements are parsed as raw text; escape the opening angle bracket.
 const payload=JSON.stringify({events}).replace(/</g,'\\u003c');
 const html=readFileSync(new URL('../dist-widget/index.html',import.meta.url),'utf8').replace('</head>', '<script type="application/json" id="branch-snapshot">'+payload+'</script></head>');
 writeFileSync(path,html,{mode:0o600});
 return {path,url:pathToFileURL(path).href,conversation,step:view.step,nodes:view.nodes.length};
}
