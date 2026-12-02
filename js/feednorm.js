// Roman Krmicek portfolio · feednorm live demo (Python via Pyodide, with a JavaScript port as fallback)
{
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
// JavaScript port of the same engine, so the demo answers instantly and still works where Python can't load
const JS={
 num(v){let s=String(v).replace(/[^0-9,.\-]/g,'');s=s.includes(',')&&!s.includes('.')?s.replace(',','.'):s.replace(/,/g,'');const n=parseFloat(s);return s===''||isNaN(n)?null:n},
 matches(row,c){const m=String(c).match(/^\s*([\w.]+)\s*(==|!=|<=|>=|<|>)\s*(.+?)\s*$/);if(!m)throw new Error("can't read drop_if rule: "+c);
  let [,col,op,val]=m;val=val.replace(/^["']|["']$/g,'');let cell=row[col]??'';const a=JS.num(cell),b=JS.num(val);
  if(a!==null&&b!==null&&['<','>','<=','>='].includes(op)){cell=a;val=b}
  return {'==':cell===val,'!=':cell!==val,'<':cell<val,'>':cell>val,'<=':cell<=val,'>=':cell>=val}[op]},
 apply(v,r){if(['divide','multiply','markup','round'].some(k=>k in r)||r.type==='number'){let n=JS.num(v);if(n===null)return null;
   if('divide' in r)n/=+r.divide;if('multiply' in r)n*=+r.multiply;if('markup' in r)n*=+r.markup;if('round' in r){const f=10**+r.round;n=Math.round(n*f)/f}return n}
  v=String(v);for(const [a,b] of Object.entries(r.replace||{}))v=v.split(String(a)).join(String(b));
  if(r.case==='title')v=v.toLowerCase().replace(/(^|[^\p{L}])(\p{L})/gu,(x,p,c)=>p+c.toUpperCase());else if(r.case==='upper')v=v.toUpperCase();else if(r.case==='lower')v=v.toLowerCase();
  if('prefix' in r)v=r.prefix+v;return v},
 run(csvText,cfgText){const cfg=jsyaml.load(cfgText)||{};const d=cfg.delimiter||',';const lines=csvText.trim().split(/\r?\n/);
  const split=l=>{const o=[];let cur='',q=false;for(const ch of l){if(ch==='"')q=!q;else if(ch===d&&!q){o.push(cur);cur=''}else cur+=ch}o.push(cur);return o.map(s=>s.trim())};
  const cols=lines.length?split(lines[0]):[];const rows=lines.slice(1).filter(l=>l.trim()).map(l=>{const v=split(l);return Object.fromEntries(cols.map((c,i)=>[c,v[i]??'']))});
  const out=[],warnings=[];let dropped=0;const map=cfg.map||{};
  for(const [f,rule] of Object.entries(map)){const src=typeof rule==='string'?rule:(rule||{}).from;if(src&&!cols.includes(String(src)))warnings.push(`"${f}": column "${src}" is not in the file`)}
  rows.forEach((r,i)=>{if((cfg.drop_if||[]).some(c=>JS.matches(r,c))){dropped++;return}const rec={};
   for(let [f,rule] of Object.entries(map)){rule=typeof rule==='string'?{from:rule}:(rule||{});let v=rule.from?(r[String(rule.from)]??''):(rule.value??'');
    if(v===''&&'default' in rule)v=rule.default;v=v!==''?JS.apply(v,rule):'';if(v===null){warnings.push(`line ${i+2}: "${f}" is not a number`);v=''}rec[f]=v}
   for(const f of cfg.required||[])if(rec[f]===''||rec[f]==null)warnings.push(`line ${i+2}: required field "${f}" is empty`);out.push(rec)});
  return {rows:out,warnings,dropped,total:rows.length}}
};
const SAMPLES={
 a:{csv:`PartNo,Description,TradePrice,Weight_g,Discontinued
OF-2001,oil filter m20 thread,8.40,180,N
SH-3310,silicone hose kit 3 piece,41.00,950,N
BP-1180,front brake pads fast road,36.75,1600,N
SP-0042,spark plug set of 4,22.10,240,Y
IC-9001,alloy intercooler core,,5200,N`,
 cfg:`supplier: supplier_a
delimiter: ","
map:
  sku:       PartNo
  title:     { from: Description, case: title }
  price_gbp: { from: TradePrice, markup: 1.35, round: 2 }
  weight_kg: { from: Weight_g, divide: 1000, round: 2 }
  vendor:    { value: Supplier A }
required: [sku, price_gbp]
drop_if:
  - Discontinued == "Y"`},
 b:{csv:`Art.Nr;Bezeichnung;Preis;Gewicht;Status
7710;KUPPLUNGSSATZ VERSTÄRKT;289,90;6,4;AKTIV
7722;SCHWUNGRAD LEICHT;412,00;5,1;AKTIV
7801;ZÜNDKERZE IRIDIUM;11,50;0,1;EOL
7815;LUFTFILTER SPORT;54,25;0,6;AKTIV`,
 cfg:`supplier: supplier_b
delimiter: ";"
map:
  sku:       { from: Art.Nr, prefix: "SB-" }
  title:     { from: Bezeichnung, case: title }
  # sample EUR to GBP rate, then our markup
  price_gbp: { from: Preis, multiply: 0.86, markup: 1.4, round: 2 }
  weight_kg: { from: Gewicht, type: number }
  vendor:    { value: Supplier B }
required: [sku, price_gbp]
drop_if:
  - Status == "EOL"`}
};
const csvin=document.getElementById('csvin'),cfgin=document.getElementById('cfgin'),outtbl=document.getElementById('outtbl'),pystat=document.getElementById('pystat'),warns=document.getElementById('warns'),counts=document.getElementById('counts');
const seg=[...document.querySelectorAll('#demo .seg button')];
let py=null,loading=null,started=false;
const stat=(cls,t)=>{pystat.innerHTML=`<span class="dot ${cls}"></span>${esc(t)}`};
const pick=k=>{seg.forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===k));csvin.value=SAMPLES[k].csv;cfgin.value=SAMPLES[k].cfg;if(started)runEngine()};
seg.forEach(b=>b.addEventListener('click',()=>pick(b.dataset.s)));
pick('a');
const PYV='0.26.4',BASE=`https://cdn.jsdelivr.net/pyodide/v${PYV}/full/`;
function loadPy(){
 if(loading)return loading;
 if(!py)stat('busy','JavaScript port running while Python loads…');
 const timeout=new Promise((_,rej)=>setTimeout(()=>rej(new Error('timed out')),45000));
 loading=Promise.race([timeout,new Promise((res,rej)=>{const s=document.createElement('script');s.src=BASE+'pyodide.js';s.onload=res;s.onerror=()=>rej(new Error('blocked'));document.head.appendChild(s)})
  .then(()=>loadPyodide({indexURL:BASE}))
  .then(async p=>{await p.loadPackage('pyyaml');p.runPython(await (await fetch('/py/feednorm_engine.py')).text());return p})])
  .then(p=>{py=p;stat('ok','Python '+p.runPython('import sys; sys.version.split()[0]')+' running in your browser (Pyodide)');runEngine()})
  .catch(e=>{stat('ok','Running the JavaScript port of the engine (Python unavailable here: '+e.message+')');runEngine()});
 return loading;
}
function runEngine(){
 started=true;if(!py)loadPy();
 try{
  if(!py&&typeof jsyaml==='undefined')throw new Error('Loading…');
  const r=py?JSON.parse(py.globals.get('run')(csvin.value,cfgin.value)):JS.run(csvin.value,cfgin.value);
  const cols=r.rows.length?Object.keys(r.rows[0]):[];
  outtbl.innerHTML=r.rows.length?`<table><thead><tr>${cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${r.rows.map(row=>`<tr>${cols.map(c=>{const v=row[c];return `<td class="${typeof v==='number'?'n':''}">${v===''?'<span class="warn">—</span>':esc(typeof v==='number'&&c.startsWith('price')?v.toFixed(2):v)}</td>`}).join('')}</tr>`).join('')}</tbody></table>`:'<div class="empty">No rows came out. Check the delimiter and the column names in the config.</div>';
  counts.textContent=`${r.total} in · ${r.rows.length} out · ${r.dropped} dropped`;
  warns.textContent=r.warnings.length?`${r.warnings.length} warning${r.warnings.length>1?'s':''}: ${r.warnings.slice(0,3).join(' · ')}${r.warnings.length>3?' …':''}`:'';
 }catch(e){outtbl.innerHTML=`<div class="empty warn">${esc(String(e.message||e).trim().split('\n').filter(Boolean).pop())}</div>`;counts.textContent='';warns.textContent=''}
}
document.getElementById('runbtn').addEventListener('click',runEngine);
let tmr;[csvin,cfgin].forEach(t=>t.addEventListener('input',()=>{clearTimeout(tmr);tmr=setTimeout(runEngine,350)}));
const demoObs=new IntersectionObserver(([e])=>{if(e.isIntersecting){runEngine();demoObs.disconnect()}},{rootMargin:'300px'});
demoObs.observe(document.getElementById('demo'));

}
