// Roman Krmicek portfolio · simplified vending recommender from the MSc dissertation
{
const CAT={'Cold drinks':['Smoothie','Milkshake','Iced coffee'],'Hot food':['Pizza slice','Toastie','Soup'],'Bakery':['Muffin','Cookie','Croissant'],'Snacks':['Crisps','Protein bar','Nuts']};
const catOf={};for(const [c,l] of Object.entries(CAT))l.forEach(i=>catOf[i]=c);
const ZONES=[['Left',['Smoothie','Milkshake','Crisps']],['Centre',['Pizza slice','Toastie','Protein bar']],['Right',['Muffin','Cookie','Nuts']]];
const ALL=Object.keys(catOf);const HALF=30;// seconds, interest half-life
let P,lookZone=-1,lookStart=0,lastT=performance.now();
const reset=()=>{P={item:{},cat:{},buys:{},seen:{}};lookZone=-1;render();logEl.innerHTML=''};
const shelf=document.getElementById('shelf'),recsEl=document.getElementById('recs'),logEl=document.getElementById('simlog'),lookEl=document.getElementById('simlook');
shelf.innerHTML=ZONES.map(([n,items],z)=>`<div class="zone" data-z="${z}"><div class="zl"><span>${n}</span><span>zone ${z+1}</span></div>${items.map(i=>`<div class="item">${i}<small>${catOf[i]}</small></div>`).join('')}<div class="fix"><b></b></div></div>`).join('');
const zEls=[...shelf.querySelectorAll('.zone')];
const decay=dt=>{const f=Math.pow(.5,dt/HALF);for(const m of [P.item,P.cat])for(const k in m)m[k]*=f};
const log=t=>{const d=document.createElement('div');d.innerHTML=t;logEl.prepend(d);while(logEl.children.length>30)logEl.lastChild.remove()};
const score=i=>{const now=performance.now()/1000;const rec=P.seen[i]!=null?Math.exp(-(now-P.seen[i])/60):0;return 1.0*(P.cat[catOf[i]]||0)+0.6*(P.item[i]||0)+0.8*(P.buys[i]||0)+0.5*rec};
function render(){const ranked=ALL.map(i=>[i,score(i)]).sort((a,b)=>b[1]-a[1]).slice(0,5);const max=Math.max(1e-6,...ranked.map(r=>r[1]));
 recsEl.innerHTML=ranked[0][1]<.01?'<li><span style="color:var(--dim)">No profile yet. Look at a shelf.</span><span></span><span></span></li>':ranked.map(([i,s])=>`<li><span>${i} <small style="color:var(--dim)">${catOf[i]}</small></span><span class="bar"><b style="width:${(s/max*100).toFixed(0)}%"></b></span><span class="sc">${s.toFixed(2)}</span></li>`).join('')}
const start=z=>{if(lookZone===z)return;stop();lookZone=z;lookStart=performance.now();zEls[z].classList.add('look');lookEl.textContent='looking: '+ZONES[z][0].toLowerCase()};
const stop=()=>{if(lookZone<0)return;const dur=(performance.now()-lookStart)/1000;zEls[lookZone].classList.remove('look');zEls[lookZone].querySelector('.fix b').style.width='0';
 if(dur>=0.7){const items=ZONES[lookZone][1],now=performance.now()/1000;items.forEach(i=>{P.item[i]=(P.item[i]||0)+dur/items.length;P.cat[catOf[i]]=(P.cat[catOf[i]]||0)+dur/items.length;P.seen[i]=now});log(`<span class="ev">[GAZE]</span> ${ZONES[lookZone][0].toLowerCase()} ${dur.toFixed(1)} s → interest updated`)}
 else log(`glance ${dur.toFixed(1)} s ignored (under 0.7 s)`);lookZone=-1;lookEl.textContent='not looking';render()};
zEls.forEach((el,z)=>{el.addEventListener('pointerenter',()=>start(z));el.addEventListener('pointerleave',stop);el.addEventListener('pointerdown',e=>{start(z);try{el.releasePointerCapture(e.pointerId)}catch(_){}});el.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')stop()})});
document.getElementById('simbuy').onclick=()=>{const top=ALL.map(i=>[i,score(i)]).sort((a,b)=>b[1]-a[1])[0];if(top[1]<.01){log('nothing to buy yet');return}P.buys[top[0]]=(P.buys[top[0]]||0)+1;log(`<span class="ev">[BUY]</span> ${top[0]}`);render()};
document.getElementById('simreset').onclick=reset;
const tick=t=>{requestAnimationFrame(tick);const dt=(t-lastT)/1000;lastT=t;if(dt>0&&dt<1)decay(dt);
 if(lookZone>=0){const d=(t-lookStart)/1000;zEls[lookZone].querySelector('.fix b').style.width=Math.min(100,d/0.7*100)+'%'}
 if(Math.floor(t/500)!==Math.floor((t-dt*1000)/500))render()};
reset();requestAnimationFrame(tick);
}


