import {test,expect} from '@playwright/test';
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {resolve,extname,sep} from 'node:path';
const root=resolve(import.meta.dirname,'../../site');
const types:Record<string,string>={'.html':'text/html; charset=utf-8','.css':'text/css','.png':'image/png','.svg':'image/svg+xml'};
test('product site and documentation work on a project Pages URL, including the demo',async({page})=>{
 const server=createServer((req,res)=>{
  const path=(req.url??'/').split('?')[0].replace(/^\/branch-conversation\//,'');
  const file=resolve(root,path||'index.html');
  if(!file.startsWith(root+sep)){res.writeHead(404);res.end();return}
  try{const bytes=readFileSync(file);res.writeHead(200,{'content-type':types[extname(file)]??'application/octet-stream'});res.end(bytes)}catch{res.writeHead(404);res.end()}
 });
 await new Promise<void>(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+(server.address() as {port:number}).port+'/branch-conversation/';
 const failures:string[]=[];page.on('response',r=>{if(r.status()>=400)failures.push(r.url())});
 try{
  await page.goto(url);
  await expect(page.getByRole('heading',{name:'Find your way back through AI conversations.'})).toBeVisible();
  await expect(page.locator('.hero-shot img')).toHaveJSProperty('complete',true);
  for(const width of [1440,390]){
   await page.setViewportSize({width,height:900});
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
   if(process.env.BRANCH_SITE_SCREENSHOTS)await page.screenshot({path:'/tmp/branch-site-'+width+'.png',fullPage:true});
  }
  await page.getByRole('link',{name:'Install Branch',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Install from source'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Embed in your own chat'})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  await page.goto(url);
  await page.getByRole('link',{name:'Explore the demo'}).click();
  await expect(page.getByRole('button',{name:/Keep published links stable/})).toBeVisible();
  await page.getByRole('button',{name:/Keep published links stable/}).click();
  await expect(page.getByRole('heading',{name:'Keep published links stable'})).toBeVisible();
  await expect(page.getByText('2/3 passed')).toBeVisible();
  expect(failures).toEqual([]);
 }finally{server.closeAllConnections();await new Promise<void>(r=>server.close(()=>r()))}
});
