import {readFileSync,writeFileSync,existsSync,readdirSync} from 'node:fs';import {resolve,dirname,extname} from 'node:path';
const root=resolve('.'),base='https://ryomensukuna25.github.io/06-Art-Transforms-Lives/';
const mime={'.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'};
function data(p){return 'data:'+(mime[extname(p)]||'application/octet-stream')+';base64,'+readFileSync(p).toString('base64')}
function local(path,dir){const p=resolve(dir,path.split('?')[0]);return p.startsWith(root+'/')&&existsSync(p)?p:null}
for(const [file,out] of [['index.html','Home-review.html'],['contact/index.html','Contact-review.html']]){const full=resolve(file),dir=dirname(full);let h=readFileSync(full,'utf8');
h=h.replace(/<link\b[^>]*href="([^"]+\.css(?:\?[^"]*)?)"[^>]*>/g,(m,url)=>{const p=local(url,dir);if(!p)return m;let css=readFileSync(p,'utf8').replace(/url\(\s*['"]?([^)'"]+)['"]?\s*\)/g,(m,u)=>{if(u.startsWith('data:')||u.startsWith('http')||u.startsWith('#'))return m;const f=local(u,dirname(p));return f?'url("'+data(f)+'")':m});return '<style>'+css+'</style>'});
h=h.replace(/<script\b[^>]*src="([^"]+\.js(?:\?[^"]*)?)"[^>]*><\/script>/g,(m,url)=>{const p=local(url,dir);if(!p)return m;return '<script defer src="data:text/javascript;base64,'+readFileSync(p).toString('base64')+'"></script>'});
h=h.replace(/(src|href)="([^"]+\.(?:webp|png|jpg|svg))"/g,(m,k,u)=>{const p=local(u,dir);return p?k+'="'+data(p)+'"':m});h=h.replace(/href="(?!#|https?:|mailto:|tel:|data:)([^\"]+)"/g,(m,u)=>'href="'+new URL(u,base+(file.startsWith('contact')?'contact/':'')).href+'"');writeFileSync('approval-qa/'+out,h)}
