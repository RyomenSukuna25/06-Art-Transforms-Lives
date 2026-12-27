(()=>{'use strict';
const main=document.querySelector('main');if(!main)return;
const home=!!document.querySelector('#home.hero');
const joins=home?[['#story','dark'],['#living-canvas','dark'],['#sc-archive','dark'],['#experience','dark'],['.cream-chapter','cream-in'],['#events','cream-out'],['#vision','dark'],['#support','dark']]:[['#enquiry','dark'],['#location','dark'],['.bottom','dark']];
const ns='http://www.w3.org/2000/svg',W=1440,H=144;
const waves=[];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function still(){return reduced.matches||document.documentElement.classList.contains('motion-paused')||document.documentElement.classList.contains('paused')}
function make(tag,attrs){const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs||{}))el.setAttribute(k,v);return el}
for(const [selector,kind] of joins){const target=main.querySelector(selector);if(!target)continue;
const id='flow-'+waves.length,host=document.createElement('div');host.className='flow-join flow-'+kind;host.dataset.flow=id;host.setAttribute('aria-hidden','true');const svg=make('svg',{viewBox:'0 0 1440 144',preserveAspectRatio:'none'});const defs=make('defs');const grad=make('linearGradient',{id:id+'-gold',x1:'0',y1:'0',x2:'1',y2:'.23'});for(const [offset,color,opacity] of [[0,'#997245',.3],[.18,'#f9cc8c',.7],[.4,'#ffedca',.93],[.62,'#bd8e50',.65],[.82,'#ffe6b7',.92],[1,'#b48b55',.55]])grad.append(make('stop',{offset,'stop-color':color,'stop-opacity':opacity}));defs.append(grad);const sheer=make('linearGradient',{id:id+'-sheer',x1:'0',y1:'0',x2:'.6',y2:'1'});for(const [offset,color,opacity] of [[0,'#ffe3b0',.04],[.45,'#f8d6a1',.55],[1,'#fff3d6',.09]])sheer.append(make('stop',{offset,'stop-color':color,'stop-opacity':opacity}));defs.append(sheer);svg.append(defs);
const boundary=make('path',{fill:'#f5e0c5'});if(kind!=='dark')svg.append(boundary);
const glow=make('path',{class:'fabric-glow',fill:'url(#'+id+'-sheer)'}),band=make('path',{class:'fabric-core',fill:'url(#'+id+'-gold)'}),veil=make('path',{class:'fabric-sheer',fill:'url(#'+id+'-sheer)'}),edge1=make('path',{class:'fabric-edge',stroke:'#ffe6bc','stroke-opacity':'.8'}),edge2=make('path',{class:'fabric-edge',stroke:'#f6bc74','stroke-opacity':'.65'}),edge3=make('path',{class:'fabric-edge',stroke:'#ffedc9','stroke-opacity':'.38'}),highlight=make('path',{class:'fabric-highlight','stroke-opacity':'.45'});svg.append(glow,veil,band,edge1,edge2,edge3,highlight);host.append(svg);target.before(host);waves.push({host,boundary,glow,band,veil,edge1,edge2,edge3,highlight,kind,phase:waves.length*.83,active:true});}
function line(points){return points.map((p,i)=>(i?'L':'M')+p[0].toFixed(2)+','+p[1].toFixed(2)).join(' ')}
function area(a,b){return line(a)+' '+line([...b].reverse()).replace(/^M/,'L')+'Z'}
function geometry(w,t){const p=w.phase,t0=t*.00045;const points=[],upper=[],lower=[],far=[],veil=[],edge=[],glint=[];for(let i=0;i<=96;i++){const x=W*i/96,u=i/96;const y=72+22*Math.sin(u*6.283+p+t0)+12*Math.sin(u*12.566-p*.7-t0*.8);const width=10+14*(.5+.5*Math.sin(u*6.283+p+t0*.74));points.push([x,y]);upper.push([x,y-width*.50]);lower.push([x,y+width*.64]);far.push([x,y+width*1.22+5]);veil.push([x,y-width*1.12-5]);edge.push([x,y-width*.78-3]);glint.push([x,y-width*.31]);}
if(w.kind!=='dark'){const y=w.kind==='cream-in'?H:0;w.boundary.setAttribute('d',line(points)+' L'+W+','+y+' L0,'+y+'Z')}
w.glow.setAttribute('d',area(veil,far));w.veil.setAttribute('d',area(veil,lower));w.band.setAttribute('d',area(upper,lower));w.edge1.setAttribute('d',line(upper));w.edge2.setAttribute('d',line(lower));w.edge3.setAttribute('d',line(edge));w.highlight.setAttribute('d',line(glint));}
const observer='IntersectionObserver'in window?new IntersectionObserver(es=>es.forEach(e=>{const w=waves.find(v=>v.host===e.target);if(w)w.active=e.isIntersecting}),{rootMargin:'200px'}):null;
for(const w of waves){geometry(w,0);observer?.observe(w.host)}
let last=0;function frame(t){if(!document.hidden&&!still()&&t-last>33){last=t;for(const w of waves)if(w.active)geometry(w,t)}requestAnimationFrame(frame)}requestAnimationFrame(frame);
})();
