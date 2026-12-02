// Roman Krmicek portfolio · page chrome: index, section art, skills graph, contact form
{
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const SECS=[['dissertation','Dissertation'],['data-tools','Data tools'],['web','Web'],['experience','Experience'],['education','Education'],['contact','Contact']];
document.getElementById('toc').innerHTML=SECS.map(([id,t],i)=>`<li><a href="#${id}">${t}<span>0${i+1}</span></a></li>`).join('');
const side=document.getElementById('side');side.innerHTML=SECS.map(([id,t])=>`<a href="#${id}" data-id="${id}">${t}<i></i></a>`).join('');
let seed=11;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
document.querySelectorAll('.burst').forEach(el=>{let o='';const cx=300+R()*500,cy=190+R()*110;for(let i=0;i<16;i++){const a=R()*6.283,r=80+R()*320,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r*.7;o+=`<line x1="${cx}" y1="${cy}" x2="${x.toFixed(0)}" y2="${y.toFixed(0)}" stroke="#86ab9b" stroke-width=".6" opacity=".5"/>`;o+=i%4==0?`<rect x="${(x-4).toFixed(0)}" y="${(y-4).toFixed(0)}" width="8" height="8" fill="#ff6a2b"/>`:`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="1.5" fill="#bcd3c7"/>`}
 el.innerHTML=`<svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMid slice"><circle cx="${cx}" cy="${cy}" r="5" fill="none" stroke="#f4f1ea"/>${o}</svg>`});

{const L=[[3,25],[5,75],[3,125],[2,175]];let o='';const pts=L.map(([n,x])=>Array.from({length:n},(_,i)=>[x,50+(i-(n-1)/2)*18]));
 for(let l=0;l<pts.length-1;l++)for(const a of pts[l])for(const b of pts[l+1])o+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#86ab9b" stroke-width=".7" opacity=".6"/>`;
 pts.flat().forEach(([x,y],i)=>o+=`<circle cx="${x}" cy="${y}" r="4" fill="${i==10?'#ff6a2b':'#0f4a37'}" stroke="#f4f1ea"/>`);document.getElementById('nn').innerHTML=o}
// ---------- contact form (Netlify Forms) ----------
const cf=document.getElementById('cf'),cfmsg=document.getElementById('cfmsg');
cf.addEventListener('submit',async e=>{e.preventDefault();cfmsg.textContent='Sending…';
 try{const r=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(new FormData(cf)).toString()});
  if(!r.ok)throw 0;cf.reset();cfmsg.textContent='Thanks. I’ll reply by email.'}catch(_){cfmsg.textContent='That didn’t send. Please try again in a moment.'}});

// ---------- skills graph ----------
const map=document.getElementById('map'),cv=document.getElementById('mapcv'),ctx=cv.getContext('2d');
const PROJ=[['diss','Vending dissertation','dissertation',['Python','Computer vision','OpenCV','Recommender systems','Privacy by design','Machine learning']],
 ['feednorm','feednorm','data-tools',['Python','YAML','Data cleaning','E-commerce']],
 ['shopify','Shopify sync','data-tools',['Python','REST APIs','Shopify','E-commerce']],
 ['xrp','XRP tracker','data-tools',['Python','REST APIs','SQLite','Time series']],
 ['jessie','Jessie James site','web',['HTML & CSS','JavaScript','Design','Netlify']],
 ['hc','Human Creation','web',['HTML & CSS','JavaScript','Design','Netlify','SEO']],
 ['msc','MSc modules','education',['Machine learning','Statistics','SQL','Software engineering']],
 ['svc','Technical services','experience',['Team leadership','Process improvement']]];
const nodes=[],edges=[],by={};
PROJ.forEach(([id,label,sec])=>{const n={id,label,sec,p:1,deg:0};nodes.push(n);by[id]=n});
PROJ.forEach(([id,,,sk])=>sk.forEach(s=>{if(!by['s:'+s]){const n={id:'s:'+s,label:s,p:0,deg:0};nodes.push(n);by[n.id]=n}const a=by[id],b=by['s:'+s];a.deg++;b.deg++;edges.push([a,b])}));
const nbr=new Map(nodes.map(n=>[n,new Set()]));edges.forEach(([a,b])=>{nbr.get(a).add(b);nbr.get(b).add(a)});
let W=0,H=0,dpr=1,small=false,init=false;
function size(){const w=map.clientWidth,h=map.clientHeight;if(!w||!h)return;dpr=Math.min(2,devicePixelRatio||1);cv.width=w*dpr;cv.height=h*dpr;small=w<560;
 if(!init){nodes.forEach((n,i)=>{const a=i/nodes.length*6.283,r=(n.p?.22:.38)*Math.min(w,h);n.x=w/2+Math.cos(a)*r*(w/h>1.3?1.4:1);n.y=h/2+Math.sin(a)*r;n.vx=n.vy=0});init=true}else nodes.forEach(n=>{n.x*=w/W;n.y*=h/H});W=w;H=h}
new ResizeObserver(size).observe(map);
const m={x:-1e4,y:-1e4,in:false};let drag=null,downAt=null,hover=null,auto=0,lastAuto=0,parts=[];
function sim(){const k=Math.min(W,H),rest=k*(small?.14:.12),rep=k*k*(small?.012:.02);
 for(let i=0;i<nodes.length;i++){const a=nodes[i];for(let j=i+1;j<nodes.length;j++){const b=nodes[j];let dx=a.x-b.x,dy=a.y-b.y,d2=dx*dx+dy*dy||.01;if(d2>k*k*.5)continue;const f=rep/d2/Math.sqrt(d2);a.vx+=dx*f;a.vy+=dy*f;b.vx-=dx*f;b.vy-=dy*f}}
 edges.forEach(([a,b])=>{const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,f=(d-rest)*.012;a.vx+=dx/d*f;a.vy+=dy/d*f;b.vx-=dx/d*f;b.vy-=dy/d*f});
 const ax=W/(W+H)*2,ay=H/(W+H)*2;
 nodes.forEach(n=>{n.vx+=(W/2-n.x)*.0016*ay;n.vy+=(H/2-n.y)*.0016*ax;if(!reduce){n.vx+=(Math.random()-.5)*.08;n.vy+=(Math.random()-.5)*.08}
  if(m.in&&!drag){const dx=n.x-m.x,dy=n.y-m.y,d=Math.hypot(dx,dy);if(d<80&&d>18&&n!==hover){const f=(1-d/80)*.5;n.vx+=dx/d*f;n.vy+=dy/d*f}}
  n.vx*=.86;n.vy*=.86;if(n===drag)return;n.x+=n.vx;n.y+=n.vy;const pad=n.p?70:34;n.x=Math.max(pad,Math.min(W-pad,n.x));n.y=Math.max(24,Math.min(H-44,n.y))})}
const nearest=(x,y,r)=>{let b=null,bd=r;nodes.forEach(n=>{const d=Math.hypot(n.x-x,n.y-y);if(d<bd){bd=d;b=n}});return b};
function frame(t){requestAnimationFrame(frame);if(!W)return;sim();
 let focus=drag||hover;if(!focus&&!m.in&&!reduce){if(t-lastAuto>2600){lastAuto=t;auto=(auto+1)%PROJ.length}focus=nodes[auto]}
 const lit=focus?new Set([focus,...nbr.get(focus)]):null;
 if(focus&&!reduce&&Math.random()<.3){const l=[...nbr.get(focus)];const o=l[(Math.random()*l.length)|0];if(o)parts.push({a:focus,b:o,u:0})}
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#05211a';ctx.fillRect(0,0,W,H);
 ctx.strokeStyle='rgba(244,241,234,.035)';ctx.lineWidth=1;ctx.beginPath();for(let x=0;x<W;x+=40){ctx.moveTo(x+.5,0);ctx.lineTo(x+.5,H)}for(let y=0;y<H;y+=40){ctx.moveTo(0,y+.5);ctx.lineTo(W,y+.5)}ctx.stroke();
 if(m.in&&!drag)nodes.forEach(n=>{const d=Math.hypot(n.x-m.x,n.y-m.y);if(d<130){ctx.strokeStyle=`rgba(255,106,43,${(1-d/130)*.35})`;ctx.beginPath();ctx.moveTo(m.x,m.y);ctx.lineTo(n.x,n.y);ctx.stroke()}});
 edges.forEach(([a,b])=>{const on=lit&&(a===focus||b===focus);ctx.strokeStyle=on?'#ff6a2b':lit?'rgba(188,211,199,.07)':'rgba(188,211,199,.2)';ctx.lineWidth=on?1.5:1;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()});
 parts=parts.filter(p=>(p.u+=.03)<1);parts.forEach(p=>{ctx.globalAlpha=Math.sin(p.u*Math.PI);ctx.fillStyle='#ffc9ad';ctx.beginPath();ctx.arc(p.a.x+(p.b.x-p.a.x)*p.u,p.a.y+(p.b.y-p.a.y)*p.u,2,0,6.3);ctx.fill()});ctx.globalAlpha=1;
 nodes.forEach(n=>{const dim=lit&&!lit.has(n),on=n===focus;ctx.globalAlpha=dim?.28:1;
  if(n.p){const s=on?11:8;ctx.fillStyle=on?'#ff6a2b':'#155a44';ctx.strokeStyle=on?'#ff6a2b':'#f4f1ea';ctx.lineWidth=1.5;ctx.fillRect(n.x-s,n.y-s,s*2,s*2);ctx.strokeRect(n.x-s,n.y-s,s*2,s*2);
   ctx.font='600 12px "JetBrains Mono",monospace';const tw=ctx.measureText(n.label).width;const lx=Math.min(n.x+16,W-tw-6);ctx.fillStyle='rgba(5,33,26,.75)';ctx.fillRect(lx-3,n.y-19,tw+6,16);ctx.fillStyle='#f4f1ea';ctx.fillText(n.label,lx,n.y-7)}
  else{const r=2.5+n.deg*1.1,l=lit&&lit.has(n);ctx.fillStyle=on||l?'#ffc9ad':'#bcd3c7';ctx.beginPath();ctx.arc(n.x,n.y,on?r+2:r,0,6.3);ctx.fill();
   if(!small||l||n.deg>2){ctx.font='11px "JetBrains Mono",monospace';ctx.fillStyle=l?'#ffc9ad':'#86ab9b';ctx.fillText(n.label,n.x+r+5,n.y+4)}}});
 ctx.globalAlpha=1}
requestAnimationFrame(frame);
const loc=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
cv.addEventListener('pointermove',e=>{const [x,y]=loc(e);m.x=x;m.y=y;m.in=true;if(drag){drag.x=x;drag.y=y;drag.vx=drag.vy=0;if(downAt&&Math.hypot(x-downAt[0],y-downAt[1])>5)downAt.moved=true}else{hover=nearest(x,y,small?26:22);cv.style.cursor=hover?(hover.p?'pointer':'grab'):'default'}});
cv.addEventListener('pointerleave',()=>{m.in=false;m.x=m.y=-1e4;if(!drag)hover=null});
cv.addEventListener('pointerdown',e=>{const [x,y]=loc(e);const n=nearest(x,y,small?30:24);if(!n)return;drag=n;hover=n;downAt=[x,y];cv.style.cursor='grabbing';try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointerup',e=>{const n=drag;drag=null;if(n&&downAt&&!downAt.moved&&n.p)document.getElementById(n.sec).scrollIntoView({behavior:reduce?'auto':'smooth'});downAt=null;if(e.pointerType!=='mouse'){m.in=false;hover=null}});

// ---------- side index ----------
const links=[...side.querySelectorAll('a')];
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(l=>l.classList.toggle('on',l.dataset.id===e.target.id))}),{rootMargin:'-25% 0px -70% 0px'});
SECS.forEach(([id])=>{const el=document.getElementById(id);if(el)io.observe(el)});
new IntersectionObserver(([e])=>side.classList.toggle('shown',!e.isIntersecting),{threshold:.15}).observe(document.getElementById('top'));}
