from pathlib import Path
from playwright.sync_api import sync_playwright
import json
p=Path(__file__).resolve().parents[2];html=(p/'06-live-preview.html').read_text();out={}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(360,640),(430,932),(1280,720),(768,900),(1024,600),(1920,1080)]:
  page=b.new_page(viewport={'width':w,'height':h});err=[];page.on('pageerror',lambda e:err.append(str(e)));page.set_content(html,wait_until='load');page.locator('.intro-skip').click(force=True);page.wait_for_timeout(100)
  out[str(w)+'x'+str(h)]=page.evaluate('''()=>{const scenes=['journey','gallery'].map(id=>{const e=document.getElementById(id),l=e.querySelector(id==='journey'?'.journey-layout':'.gallerygrid');return {id,pinned:e.classList.contains('pin-ready'),available:l.clientHeight,scrollHeight:l.scrollHeight}});return {scenes,overflow:document.documentElement.scrollWidth-innerWidth,broken:[...document.images].filter(i=>i.complete&&!i.naturalWidth).length}}''');out[str(w)+'x'+str(h)]['errors']=err;page.close()
 page=b.new_page(viewport={'width':1440,'height':900});err=[];page.on('pageerror',lambda e:err.append(str(e)));page.set_content(html,wait_until='load');page.locator('.intro-skip').click(force=True);page.wait_for_timeout(650)
 page.evaluate('''()=>{let e=document.querySelector('#gallery'),l=e.querySelector('.gallerygrid');scrollTo({top:e.offsetTop-parseFloat(getComputedStyle(l).top)+(e.offsetHeight-l.offsetHeight)*.53,behavior:'instant'})}''');page.wait_for_timeout(900)
 out['archive_reflection']=page.evaluate('''()=>{let c=document.querySelector('.archive-reflection'),a=c.getContext('2d').getImageData(0,0,c.width,c.height).data,n=0;for(let i=3;i<a.length;i+=4)if(a[i])n++;return {nontransparentPixels:n}}''');page.screenshot(path=str(p/'QA'/'1440-signature-gallery.jpg'),type='jpeg',quality=90)
 page.evaluate("document.querySelector('#support').scrollIntoView({block:'center',behavior:'instant'})");page.wait_for_timeout(700);a=page.locator('#reflection').evaluate('c=>c.toDataURL()');page.wait_for_timeout(300);bb=page.locator('#reflection').evaluate('c=>c.toDataURL()');out['lotus_water_changed']=a!=bb;page.screenshot(path=str(p/'QA'/'1440-signature-lotus.jpg'),type='jpeg',quality=90);out['errors']=err
 page.close();b.close()
(p/'QA'/'signature-final-visual-tests.json').write_text(json.dumps(out,indent=2));print(json.dumps(out))
