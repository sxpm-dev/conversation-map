import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {Graph,continuation,type GraphEvent} from '../../packages/core/src/index.ts';
for(const variant of ['panel','workspace','inline','inline-opener'])test('MCP widget '+variant,async({page})=>{
 const workspace=variant==='workspace',inline=variant==='inline'||variant==='inline-opener';
 const events=JSON.parse(readFileSync(new URL('../../fixtures/demo.json',import.meta.url),'utf8')) as GraphEvent[];
 const g=new Graph(events),view=g.view(),html=readFileSync(new URL('../../dist-widget/index.html',import.meta.url),'utf8');
 const htmlResource=variant==='inline'?html.replace('</head>','<meta name="branch-presentation" content="inline"></head>'):html;
 const server=createServer((req,res)=>{res.writeHead(200,{'content-type':'text/html'});res.end(req.url==='/widget'?htmlResource:'<iframe id="app" sandbox="allow-scripts" style="width:100%;height:800px"></iframe>')});
 await new Promise<void>(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+(server.address() as {port:number}).port;
 try{
 await page.goto(url+'/host');
 await page.evaluate(({view,prompt,url,workspace,inline})=>{
  const iframe=document.getElementById('app') as HTMLIFrameElement;
  const respond=(message:unknown)=>iframe.contentWindow!.postMessage(message,'*');
  addEventListener('message',event=>{
   if(event.source!==iframe.contentWindow)return;
   const m=event.data
   if(m.method==='ui/initialize')respond({jsonrpc:'2.0',id:m.id,result:{protocolVersion:m.params.protocolVersion,hostInfo:{name:'Test host',version:'1'},hostCapabilities:{serverTools:{}},hostContext:inline?{displayMode:"inline"}:{}}});
   if(m.method==='ui/notifications/initialized'){respond({jsonrpc:'2.0',method:'ui/notifications/tool-input',params:{arguments:{conversation:'demo'}}});respond({jsonrpc:'2.0',method:'ui/notifications/tool-result',params:{content:[{type:'text',text:JSON.stringify(workspace?{conversations:[{id:"demo",title:"Demo conversation",count:view.nodes.length,step:view.step}]}:view)}]}})}
   if(m.method==='tools/call')respond({jsonrpc:'2.0',id:m.id,result:{content:[{type:'text',text:JSON.stringify(m.params.name==='branch_continue'?{prompt}:view)}]}});
  });
  iframe.src=url+'/widget';
 },{url,view,prompt:continuation(g,'F'),workspace,inline});
 const frame=page.frameLocator('#app');
 if(variant==='inline-opener'){await expect(frame.getByRole('button',{name:'Open Branch map'})).toBeVisible();await expect(frame.getByRole('button',{name:/Fix renderer/})).toHaveCount(0);return}
 await expect(frame.getByRole('button',{name:/Fix renderer/})).toBeVisible();
 await frame.getByRole('button',{name:/Fix renderer/}).click();
 await expect(frame.getByRole('heading',{name:'Fix renderer'})).toBeVisible();
 if(process.env.BRANCH_VISUAL_CHECK){await page.locator('#app').screenshot({path:'/tmp/branch-widget-'+(workspace?'workspace':'panel')+'.png'});await page.setViewportSize({width:620,height:760});await page.locator('#app').screenshot({path:'/tmp/branch-widget-narrow-'+(workspace?'workspace':'panel')+'.png'});}
 if(workspace)await expect(frame.getByLabel('Conversation',{exact:true})).toHaveValue('demo');
 if(variant==='inline'){await expect(frame.getByRole('button',{name:'Refresh map'})).toHaveCount(0);await expect(frame.getByRole('switch',{name:'Live'})).toHaveCount(0)}else{await expect(frame.getByRole('button',{name:'Refresh map'})).toBeDisabled();await frame.getByRole('switch',{name:'Live'}).click();await expect(frame.getByRole('button',{name:'Refresh map'})).toBeEnabled()}
 await page.frames().find(f=>f.url().endsWith('/widget'))!.evaluate(()=>{Object.defineProperty(navigator,'clipboard',{value:{write:async()=>{},writeText:async()=>{}},configurable:true})});
 await frame.getByRole('button',{name:'Copy prompt to start from here'}).click();
 await expect(frame.getByRole('status')).toHaveText('Prompt copied');
 await frame.getByRole('button',{name:'Close details'}).click();
 await expect(frame.getByRole('heading',{name:'Fix renderer'})).toHaveCount(0);
 }finally{server.closeAllConnections();await new Promise<void>(r=>server.close(()=>r()))}
});
