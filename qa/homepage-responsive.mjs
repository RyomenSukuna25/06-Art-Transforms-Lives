import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createServer} from 'node:http';
import {resolve,extname,join} from 'node:path';
const base='4e18eb98e35a84d39e972de6b7027c7bdf6f1e2d';
const old=execFileSync('git',['show',base+':index.html'],{encoding:'utf8'});
const html=readFileSync('index.html','utf8');
const ids=s=>[...s.matchAll(/<section\b[^>]*\bid="([^"]+)"/g)].map(m=>m[1]);
assert.deepEqual(ids(html).filter(x=>!['living-canvas','sc-archive'].includes(x)),ids(old));
for(const path of ['style.css','script.js','otari-aai/index.html','art-and-archive/index.html','the-foundation/index.html','initiatives-and-education/index.html','media-and-resources/index.html','get-involved/index.html','contact/index.html']) assert.equal(readFileSync(path,'utf8'),execFileSync('git',['show',base+':'+path],{encoding:'utf8'}),path+' changed');
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'};
const root=resolve('.');
const server=createServer((req,res)=>{try{let path=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);if(path.endsWith('/'))path+='index.html';const file=resolve(root,'.'+path);if(!file.startsWith(root+'/'))throw Error();const data=readFileSync(file);res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'});res.end(data)}catch{res.writeHead(404);res.end('Not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+'/';
const browser=await chromium.launch({headless:true});
mkdirSync('qa-artifacts',{recursive:true});
const report=[];
const widths=[[1920,1080],[1440,900],[1280,800],[1024,768],[768,1024],[430,932],[390,844],[360,640],[320,568]];
try{
for(const [width,height] of widths){
 const page=await browser.newPage({viewport:{width,height},isMobile:width<=430,hasTouch:width<=430,deviceScaleFactor:1,reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR',width,e.stack)});
 const failed=[];page.on('response',r=>{if(r.url().startsWith(url)&&r.status()>=400&&!r.url().endsWith('favicon.ico'))failed.push(r.url())});
 await page.goto(url,{waitUntil:'load'});
 const skip=page.locator('.intro-skip');if(await skip.isVisible())await skip.click();
 await page.locator('#canvasTools').waitFor({state:'visible',timeout:10000}).catch(async e=>{console.error('INIT',await page.locator('#canvasPortrait').evaluate(i=>({loaded:i.complete,width:i.naturalWidth})),errors,failed);await page.screenshot({path:'qa-artifacts/init-failure.png'});throw e});
 await page.evaluate(async()=>{await document.fonts.ready;for(const img of document.images){img.loading='eager';await img.decode().catch(()=>{})}});
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
 assert(overflow<=1,'horizontal overflow '+width+': '+overflow);
 assert.deepEqual(await page.evaluate(()=>[...document.images].filter(i=>!i.naturalWidth).map(i=>i.getAttribute('src'))),[],'broken images '+width);
 assert.equal(await page.locator('#living-canvas [data-brush]').count(),5);
 assert.equal(await page.locator('#sc-archive .sc-art-card').count(),3);
 for(const id of ids(old).filter(x=>x!=='overture'))assert(await page.locator('#'+id).isVisible(),id+' hidden');
 for(const id of ['living-canvas','sc-archive']){
  const section=page.locator('#'+id);await section.scrollIntoViewIfNeeded();await page.waitForTimeout(150);
  assert(await section.evaluate(e=>e.getBoundingClientRect().width<=innerWidth+1),id+' overflow');
  if([1440,768,390].includes(width))await section.screenshot({path:'qa-artifacts/'+width+'-'+id+'.png',animations:'disabled'});
 }
 if(width===390||width===1440){
  const fig=page.locator('#canvasPicture'),reset=page.locator('#canvasReset'),undo=page.locator('#canvasUndo');
  const pixels=()=>page.locator('#canvasPaint').evaluate(c=>c.toDataURL());
  await reset.click();await page.waitForTimeout(200);
  for(let i=0;i<5;i++){await page.locator('[data-brush="'+i+'"]').click();await fig.scrollIntoViewIfNeeded();const before=await pixels();let b=await fig.boundingBox();
   if(width===390){if(await page.locator('#canvasTouch').getAttribute('aria-pressed')!=='true')await page.locator('#canvasTouch').click();await fig.scrollIntoViewIfNeeded();b=await fig.boundingBox();await fig.tap({position:{x:Math.round(b.width*.70),y:Math.round(b.height*.55)}});}
   else {await page.mouse.move(b.x+b.width*.65,b.y+b.height*.45);await page.mouse.down();await page.mouse.move(b.x+b.width*.83,b.y+b.height*.60,{steps:8});await page.mouse.up();}
   await page.waitForTimeout(130);assert.notEqual(await pixels(),before,'brush '+i+' '+width);assert(await undo.isEnabled());await undo.click();await page.waitForTimeout(130);assert.equal(await pixels(),before,'undo '+i+' '+width);
  }
  await page.locator('[data-medium="glaze"]').click();await fig.scrollIntoViewIfNeeded();if(width===390&&await page.locator('#canvasTouch').getAttribute('aria-pressed')!=='true')await page.locator('#canvasTouch').click();
  const glaze=page.locator('#canvasGlaze'),beforeGlaze=await glaze.evaluate(c=>c.toDataURL());await fig.tap({position:{x:Math.round((await fig.boundingBox()).width*.65),y:Math.round((await fig.boundingBox()).height*.5)}}).catch(async()=>{await fig.click()});await page.waitForTimeout(150);assert.notEqual(await glaze.evaluate(c=>c.toDataURL()),beforeGlaze,'glaze '+width);
  await reset.click();await page.locator('#canvasPlay').click();await page.waitForTimeout(150);assert.equal(await page.locator('#canvasPercent').innerText(),'100%');
  const cards=page.locator('.sc-art-card');if(width===390){await page.locator('#scArchiveNext').click();await page.waitForTimeout(600);assert.equal(await page.locator('#scArchivePosition').innerText(),'02 / 03');}
  await cards.nth(1).click();assert(await page.locator('#scArchiveDialog').evaluate(d=>d.open));assert.equal(await page.locator('#scModalTitle').innerText(),'Sculptures');await page.keyboard.press('ArrowRight');assert.equal(await page.locator('#scModalTitle').innerText(),'First Exhibition');await page.keyboard.press('Escape');assert(!(await page.locator('#scArchiveDialog').evaluate(d=>d.open)));
 }
 const menu=page.locator('.menu');if(await menu.isVisible()){await menu.click();assert.equal(await menu.getAttribute('aria-expanded'),'true');await menu.click();}
 assert.deepEqual(errors,[],'page errors '+width);assert.deepEqual(failed,[],'missing local assets '+width);
 report.push({width,height,overflow,errors,failed,sectionCount:ids(html).length});writeFileSync('qa-artifacts/report.json',JSON.stringify(report,null,2));console.log('PASS '+width+'x'+height);await page.close();
}
const motion=await browser.newPage({viewport:{width:1440,height:900}});await motion.goto(url,{waitUntil:'load'});const intro=motion.locator('#overture');assert(await intro.isVisible(),'intro should play');await motion.locator('.intro-skip').click();await intro.waitFor({state:'hidden',timeout:15000});await motion.close();
}finally{await browser.close();server.close()}
