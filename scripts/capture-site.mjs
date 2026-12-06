import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {createServer} from 'node:http';
import {chromium} from '@playwright/test';
import {Graph,continuation} from '../packages/core/src/index.ts';
import {renderTree} from '../src/terminal.ts';
const root=resolve(import.meta.dirname,'..'),out=resolve(root,'site/assets');
mkdirSync(out,{recursive:true});
const events=JSON.parse(readFileSync(resolve(root,'fixtures/launch-demo.json'),'utf8'));
const graph=new Graph(events),view=graph.view(),widget=readFileSync(resolve(root,'dist-widget/index.html'),'utf8');
const safe=s=>s.replace(/</g,'\\u003c');
const snapshot=widget.replace('</head>', '<script type="application/json" id="branch-snapshot">'+safe(JSON.stringify({events}))+'</script></head>');
mkdirSync(resolve(root,'site/examples'),{recursive:true});
// Public examples are generated separately by build:site; this script only refreshes README images.
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const shellCss='*{box-sizing:border-box}body{margin:0;background:#191919;color:#e9e9e9;font:16px/1.55 -apple-system,BlinkMacSystemFont,Segoe UI,sans-serif}header{height:52px;border-bottom:1px solid #393939;display:flex;align-items:center;padding:0 23px;font-size:14px;color:#aaa}header b{color:#ddd;margin-left:20px;font-weight:500}.dots{letter-spacing:5px;color:#888}main{display:flex;height:calc(100vh - 52px)}article{padding:30px;width:310px;border-right:1px solid #393939;flex:none}article h2{font-size:17px;font-weight:600}article p{color:#bcbcbc;font-size:14px}.bubble{padding:12px 16px;background:#292929;border-radius:12px;margin:20px 0;display:block;color:#eee;font-size:14px}iframe{border:0;display:block;min-width:0;flex:1;width:100%;height:100%}.inline{max-width:920px;margin:auto;padding:20px 30px}.inline iframe{height:480px}.inline p{font-size:14px;color:#aaa}.terminal{padding:32px 40px;font:15px/1.7 ui-monospace,SFMono-Regular,Menlo,monospace;white-space:pre-wrap}.prompt{color:#a69df2}';
const terminal=renderTree(view,view.head);
function shell(mode){
const content=mode==='terminal'?'<div class="terminal"><span class="prompt">ctree_tree · launch-demo</span>\n\n'+esc(terminal)+'</div>':mode==='inline'?'<div class="inline"><span class="bubble">Show the current conversation map inline.</span><iframe id="app" sandbox="allow-scripts"></iframe><p>Decision map at the current checkpoint.</p></div>':'<main><article><h2>Workspace release</h2><span class="bubble">Let’s review what is still blocking the release.</span><p>The publication transaction is implemented, and focused tests passed. The database integration check remains blocked.</p><span class="bubble">Show the conversation map.</span><p>Opened Conversation Tree.</p></article><iframe id="app" sandbox="allow-scripts"></iframe></main>';
return '<!doctype html><html lang="en"><meta charset="utf-8"><style>'+shellCss+'</style><header><span class="dots">● ● ●</span><b>'+(mode==='terminal'?'Terminal · Conversation Tree':'AI chat · Workspace release')+'</b></header>'+content+'</html>';
}
const server=createServer((req,res)=>{res.setHeader('content-type','text/html; charset=utf-8');res.end(req.url==='/widget-inline'?widget.replace('</head>','<meta name="branch-presentation" content="inline"></head>'):req.url==='/widget'?widget:shell(req.url.slice(1)))});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({channel:'chrome'});
try{
for(const [mode,width,height] of [['sidebar',1440,820],['inline',1000,700],['terminal',1000,520]].filter(([mode])=>!process.argv.includes('--terminal-only')||mode==='terminal')){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,colorScheme:'dark',locale:'en-US',timezoneId:'UTC'});
 await page.goto(url+'/'+mode);
 if(mode!=='terminal'){
 await page.evaluate(({view,url,mode,prompt})=>{
 const iframe=document.getElementById('app');const respond=message=>iframe.contentWindow.postMessage(message,'*');
 window.addEventListener('message',event=>{if(event.source!==iframe.contentWindow)return;const m=event.data;
 if(m.method==='ui/initialize')respond({jsonrpc:'2.0',id:m.id,result:{protocolVersion:m.params.protocolVersion,hostInfo:{name:'Conversation Tree demo host',version:'1'},hostCapabilities:{serverTools:{}},hostContext:{theme:'dark',displayMode:mode==='inline'?'inline':'fullscreen'}}});
 if(m.method==='ui/notifications/initialized'){respond({jsonrpc:'2.0',method:'ui/notifications/tool-input',params:{arguments:{conversation:'launch-demo'}}});respond({jsonrpc:'2.0',method:'ui/notifications/tool-result',params:{content:[{type:'text',text:JSON.stringify(view)}]}})}
 if(m.method==='tools/call')respond({jsonrpc:'2.0',id:m.id,result:{content:[{type:'text',text:JSON.stringify(m.params.name==='ctree_continue'?{prompt}:view)}]}});
 });iframe.src=url+(mode==='inline'?'/widget-inline':'/widget');
 },{view,url,mode,prompt:continuation(graph,'publish')});
 const frame=page.frameLocator('#app');
 await frame.getByRole('button',{name:/Keep published links stable/}).waitFor();
 if(mode==='sidebar'){await frame.getByRole('button',{name:/Keep published links stable/}).click();await frame.getByRole('heading',{name:'Keep published links stable'}).waitFor();await page.waitForTimeout(300)}
 }
 await page.screenshot({path:resolve(out,mode+'.png'),animations:'disabled'});await page.close();
}
}finally{await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r))}
