from playwright.sync_api import sync_playwright
from pathlib import Path
import json,time
p=Path(__file__).resolve().parents[2];qa=p/'QA';html=(p/'06-live-preview.html').read_text();out={}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 # Test direct source if the browser permits it, then the same embedded offline deliverable.
 page=b.new_page(viewport={'width':1440,'height':900});errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
 try:
  page.goto((p/'index.html').as_uri(),wait_until='load',timeout=8000);page.wait_for_timeout(200);out['source_navigation']={'url':page.url,'js':page.evaluate("document.documentElement.classList.contains('js')"),'hero':page.locator('.hero h1').count(),'brokenImages':page.evaluate("[...document.images].filter(i=>i.complete&&!i.naturalWidth).length"),'errors':list(errs)}
 except Exception as e:out['source_navigation']={'error':str(e)}
 page.close()
 for w,h in [(984,470),(1440,900),(390,844),(320,568)]:
  page=b.new_page(viewport={'width':w,'height':h});errs=[];page.on('pageerror',lambda e:errs.append(str(e)));page.set_content(html,wait_until='load',timeout=20000);page.locator('.intro-skip').click(force=True);page.wait_for_timeout(650)
  res={}
  for id,sel in [('journey','.journey-layout'),('gallery','.gallerygrid')]:
   stage=page.evaluate('''([id,sel])=>{const e=document.getElementById(id),l=e.querySelector(sel),r=e.getBoundingClientRect();return [r.top+scrollY-(parseFloat(getComputedStyle(l).top)||0),r.height-l.getBoundingClientRect().height]}''',[id,sel]);vals=[]
   for q in [.12,.51,.89,1.05,.51,.12]:
    page.evaluate('(x)=>scrollTo({top:x,behavior:"instant"})',stage[0]+q*stage[1]);page.wait_for_timeout(180)
    vals.append(page.evaluate('''([id,sel])=>{const e=document.getElementById(id),l=e.querySelector(sel);return [Math.round(l.getBoundingClientRect().top),id==='journey'?Number(e.dataset.stage):document.querySelector('#galleryindex').textContent,e.classList.contains('pin-ready'),l.scrollHeight-l.clientHeight]}''',[id,sel]))
   res[id]=vals
   if w==984 or w==390:
    page.evaluate('(x)=>scrollTo({top:x,behavior:"instant"})',stage[0]+stage[1]*.85);page.wait_for_timeout(850);page.screenshot(path=str(qa/f'{w}-signature-{id}.jpg'),type='jpeg',quality=90)
   if id=='journey':
    page.evaluate('(x)=>scrollTo({top:x,behavior:"instant"})',stage[0]+stage[1]*.4);page.wait_for_timeout(150)
    page.locator('[data-chapter="2"]').click(force=True);page.wait_for_timeout(250);res['manualChapter']=page.evaluate("[document.querySelector('#journey').dataset.stage,Number(document.querySelector('#journey').style.getPropertyValue('--legacy-progress'))]")
   else:
    page.evaluate('(x)=>scrollTo({top:x,behavior:"instant"})',stage[0]+stage[1]*.12);page.wait_for_timeout(200);page.locator('#next').click(force=True);page.wait_for_timeout(350);res['manualGallery']=page.evaluate("[document.querySelector('#galleryindex').textContent,Number(document.querySelector('#gallery').style.getPropertyValue('--legacy-progress'))]")
    page.locator('.artcard[data-pos="0"]').click(force=True);page.wait_for_timeout(200);res['galleryDialog']=page.locator('dialog').evaluate('(d)=>d.open');page.keyboard.press('Escape');page.wait_for_timeout(150)
  # Progress line and its real touchpoints.
  page.evaluate("document.querySelector('#vision').scrollIntoView({block:'center',behavior:'instant'})");page.wait_for_timeout(250);res['thread']=page.evaluate("[document.querySelector('#vision').style.getPropertyValue('--thread-progress'),document.querySelectorAll('.vision-beacons circle.lit').length]")
  if w in (1440,390):page.screenshot(path=str(qa/f'{w}-signature-vision.jpg'),type='jpeg',quality=90)
  if w==1440:
   page.evaluate("document.querySelector('#philosophy').scrollIntoView({block:'center',behavior:'instant'})");page.wait_for_timeout(550);page.screenshot(path=str(qa/'1440-signature-philosophy.jpg'),type='jpeg',quality=90)
  if w<=390:
   page.locator('.menu').click();res['menuOpen']=page.locator('.menu').get_attribute('aria-expanded');page.locator('.menu').click()
  # pause global motion: pinned spacing must disappear.
  page.locator('#motion-toggle').click(force=True);page.wait_for_timeout(150);res['pausedPins']=page.locator('.pin-ready').count();res['overflow']=page.evaluate('document.documentElement.scrollWidth-innerWidth');res['errors']=errs;res['brokenImages']=page.evaluate("[...document.images].filter(i=>i.complete&&!i.naturalWidth).length");out[f'{w}x{h}']=res;print(w,res,flush=True);page.close()
 # Reduced-motion/no-JS layout sanity checks.
 page=b.new_page(viewport={'width':390,'height':844},reduced_motion='reduce');page.set_content(html,wait_until='load');page.wait_for_timeout(150);out['reduced_motion']={'pinned':page.locator('.pin-ready').count(),'introHidden':page.locator('.intro').evaluate("e=>e.classList.contains('is-done')"),'overflow':page.evaluate('document.documentElement.scrollWidth-innerWidth')};page.close()
 page=b.new_page(viewport={'width':390,'height':844},java_script_enabled=False);page.set_content(html,wait_until='load');out['no_js']={'sections':page.locator('main section').count(),'introDisplay':page.locator('.intro').evaluate("e=>getComputedStyle(e).display"),'overflow':page.evaluate('document.documentElement.scrollWidth-innerWidth')};page.close();b.close()
(qa/'signature-interaction-tests.json').write_text(json.dumps(out,indent=2));print('ALL',json.dumps(out['source_navigation']),out['reduced_motion'],out['no_js'])
