import json,math,hashlib,urllib.request,urllib.parse
from pathlib import Path
from PIL import Image,ImageOps,ImageEnhance
p=Path('contact/assets');p.mkdir(exist_ok=True)
def get(url,path):
 req=urllib.request.Request(url,headers={'User-Agent':'OtariAaiWebsite/1.0 (foundation website image attribution)'})
 with urllib.request.urlopen(req,timeout=60) as r: path.write_bytes(r.read())
def photo(name,out):
 path=Path('/tmp')/out.replace('.webp','.jpg');n=name.replace(' ','_');h=hashlib.md5(n.encode()).hexdigest();get('https://upload.wikimedia.org/wikipedia/commons/'+h[0]+'/'+h[:2]+'/'+urllib.parse.quote(n),path)
 im=ImageOps.exif_transpose(Image.open(path)).convert('RGB');im.thumbnail((2000,1600));im=ImageOps.autocontrast(im,cutoff=.4);im=ImageEnhance.Color(im).enhance(1.13);im.save(p/out,'WEBP',quality=88,method=6)
photo('View of River from Parshuram, Chiplun - panoramio.jpg','konkan-cinematic.webp')
photo('Arabian Sea,Ratnagiri.jpg','konkan-coast.webp')
get('https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson',Path('/tmp/ne-states.json'))
data=json.loads(Path('/tmp/ne-states.json').read_text());f=next(x for x in data['features'] if x['properties'].get('name')=='Maharashtra');g=f['geometry'];polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
rings=[poly[0] for poly in polys];pts=[v for ring in rings for v in ring];lo=min(v[0] for v in pts);hi=max(v[0] for v in pts);bottom=min(v[1] for v in pts);top=max(v[1] for v in pts)
sx=math.cos(math.radians((bottom+top)/2));scale=min(350/((hi-lo)*sx),230/(top-bottom));dx=(390-(hi-lo)*sx*scale)/2;dy=(270-(top-bottom)*scale)/2
def proj(v):return ((v[0]-lo)*sx*scale+dx,(top-v[1])*scale+dy)
def path(r):
 a=[proj(v) for v in r];out=[a[0]]
 for v in a[1:]:
  if math.dist(v,out[-1])>.65:out.append(v)
 return 'M'+' L'.join(f'{x:.1f},{y:.1f}' for x,y in out)+'Z'
d=' '.join(path(r) for r in rings if len(r)>4);x,y=proj((73.4910,17.6087));lines=''.join(f'<path d="M-20 {k} Q90 {k-55} 190 {k+5}T410 {k-25}"/>' for k in range(-20,320,17))
svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 270"><defs><linearGradient id="land" x2=".8" y2="1"><stop stop-color="#3a6556"/><stop offset="1" stop-color="#102c36"/></linearGradient><clipPath id="border"><path d="{d}"/></clipPath><radialGradient id="glow"><stop stop-color="#d6b568" stop-opacity=".6"/><stop offset="1" stop-color="#d6b568" stop-opacity="0"/></radialGradient></defs><path d="{d}" fill="url(#land)" stroke="#f1c17a" stroke-width="1.7" stroke-linejoin="round"/><g clip-path="url(#border)"><g fill="none" stroke="#abc58a" opacity=".25">{lines}</g><circle cx="{x:.1f}" cy="{y:.1f}" r="37" fill="url(#glow)"/></g><path d="M{x:.1f},{y:.1f} L{x+40:.1f},{y-25:.1f} H{x+106:.1f}" stroke="#ecc17f" fill="none" stroke-dasharray="3 4"/><text x="{x+44:.1f}" y="{y-32:.1f}" font-family="Arial,sans-serif" font-size="10" fill="#ffe0a0" letter-spacing="1">KONKAN</text></svg>'''
(p/'maharashtra-relief.svg').write_text(svg)
css=Path('contact/contact.css');s=css.read_text();s=s.replace('left:17%;top:65%;width:48px',f'left:{x/390*100:.3f}%;top:{y/270*100:.3f}%;width:48px');css.write_text(s)
