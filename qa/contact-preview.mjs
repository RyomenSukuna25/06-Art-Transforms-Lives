import {readFileSync,writeFileSync} from 'node:fs';
const read=p=>readFileSync(p,'utf8'),data=p=>'data:image/webp;base64,'+readFileSync(p).toString('base64');
let h=read('contact/index.html'),shared=read('style.css'),css=read('contact/contact.css');
for(const f of ['konkan-river.webp','ratnagiri-sunset.webp'])css=css.replaceAll('assets/'+f,data('contact/assets/'+f));
h=h.replace('<link href="../style.css" rel="stylesheet"/>','<style>'+shared+'</style>').replace('<link href="contact.css" rel="stylesheet"/>','<style>'+css+'</style>').replace('<script defer src="../coming-soon.js"></script>','').replace('<script defer src="contact.js"></script>','');
for(const f of ['official-seal.webp','earth-map.webp'])h=h.replaceAll('../assets/'+f,data('assets/'+f));
h=h.replace(/href="\.\.\/([^"]*)"/g,(_,p)=>'href="https://ryomensukuna25.github.io/06-Art-Transforms-Lives/'+p+'"');
h=h.replace('</body>','<script>'+read('coming-soon.js').replace(/<\/script/gi,'<\\/script')+'</script><script>'+read('contact/contact.js').replace(/<\/script/gi,'<\\/script')+'</script></body>');
writeFileSync('contact-qa/Contact-Connect-Live.html',h);
