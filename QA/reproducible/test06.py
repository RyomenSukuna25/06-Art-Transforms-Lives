from playwright.sync_api import sync_playwright
from pathlib import Path
import json,sys
p=Path(__file__).resolve().parents[2];qa=p/'QA';qa.mkdir(exist_ok=True)
html=(p/'06-live-preview.html').read_text();out=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(1440,900),(984,470),(1024,600),(768,900),(390,844),(320,568),(1920,1080)]:
  page=b.new_page(viewport={'width':w,'height':h},device_scale_factor=1);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(html,wait_until='load',timeout=25000);page.wait_for_timeout(150);page.locator('.intro-skip').click(force=True);page.wait_for_timeout(400)
  result={'viewport':[w,h],'overflow':page.evaluate('document.documentElement.scrollWidth-innerWidth'),'errors':errors}
  for id,lay in [('journey','.journey-layout'),('gallery','.gallerygrid')]:
   info=page.evaluate('''([id,sel])=>{const e=document.getElementById(id),l=e.querySelector(sel),r=e.getBoundingClientRect();return {pinned:e.classList.contains('pin-ready'),start:r.top+scrollY-(parseFloat(getComputedStyle(l).top)||0),travel:r.height-l.getBoundingClientRect().height,top:parseFloat(getComputedStyle(l).top)||0,sceneHeight:l.clientHeight,scrollHeight:l.scrollHeight,position:getComputedStyle(l).position}}''',[id,lay]);states=[]
   for q in [.08,.48,.86,1.08]:
    page.evaluate('(n)=>window.scrollTo({top:n,behavior:"instant"})',info['start']+info['travel']*q);page.wait_for_timeout(240)
    states.append(page.evaluate('''([id,sel])=>{const e=document.getElementById(id),l=e.querySelector(sel),r=l.getBoundingClientRect();return {stage:id==='journey'?e.dataset.stage:document.querySelector('#galleryindex').textContent,top:Math.round(r.top),bottom:Math.round(r.bottom),progress:e.style.getPropertyValue('--legacy-progress'),y:scrollY}}''',[id,lay]))
    if q==.48 and w in (1440,984,390,320):page.screenshot(path=str(qa/f'{w}-pinned-{id}.jpg'),type='jpeg',quality=85)
   info['samples']=states;result[id]=info
  result['brokenImages']=page.evaluate("[...document.images].filter(i=>i.complete&&!i.naturalWidth).length")
  print(json.dumps(result),flush=True);out.append(result);page.close()
 b.close()
(qa/'signature-pin-tests.json').write_text(json.dumps(out,indent=2))
