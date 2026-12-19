/* node tools/make-vet.js → ../vet.html (build.js runs it)
   A one-page checklist for Dr. Dan to vet the game before it goes on the Study Hub: every mode, lesson, level
   and card type, each with a link straight to it and a check box (kept in this browser only). Built from the CORE block. */
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),core=src.split('/*CORE-START*/')[1].split('/*CORE-END*/')[0];
const K=new Function(core+'return {LEVELS}')();
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const plain=s=>String(s||'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim(),cut=(s,n)=>s.length>n?s.slice(0,n-1).replace(/\s\S*$/,'')+'…':s;
const CARDS=[['acid','Acid tower: weak acids','3A'],['base','Base tower: conjugate bases','3A'],['pair','Buffer tower: conjugate pairs','3A'],['sa','Strong acid blast','3A'],['sb','Strong base blast','3A'],['neut','Neutralization','3A'],
 ['ph','pH math (Lab check)','3A'],['dil','Dilution (Rain check)','3A'],['ind','Choosing an indicator','3A'],['bench','Making a buffer at the bench (grams)','3A'],
 ['pka','Choosing a buffer by pKa','1B'],['ratio','Buffer ratio (Henderson–Hasselbalch)','1B'],['hh','Henderson–Hasselbalch after a leak','1B'],['cap','Buffer capacity','1B'],['ice','Weak acid/base pH (ICE table)','1B'],['eqpt','pH at the equivalence point','1B'],['abg','Blood gases (ER Cases)','1B'],['why','Why? cards (pick the reason)','3A'],['why','Why? cards, with the 1B ideas too','1B'],['field','Field Case cards (ocean, pool, pickles, cells, tank)','3A'],['field','Field Case cards, 1B versions','1B']];
let n=0;const row=(href,title,note)=>`<li><label><input type="checkbox" data-k="${++n}"><span><a href="${esc(href)}" target="_blank" rel="noopener">${esc(title)}</a>${note?`<small>${esc(note)}</small>`:''}</span></label></li>`;
const sec=(h,rows)=>`<section><h2>${h}</h2><ol>${rows.join('')}</ol></section>`;
const out=[];
out.push(sec('Modes',[
 row('./?mute=1&course=3A&mode=lab','🧪 Buffer Lab (free play), CHEM 3A','Pick a pair and mmol, add H₃O⁺, OH⁻ or water. Try plain water too.'),
 row('./?mute=1&course=1B&mode=lab','🧪 Buffer Lab, CHEM 1B','Same, with the Henderson–Hasselbalch readout.'),
 row('./?mute=1&course=3A&mode=endless','♾️ Endless Siege (CHEM 3A)','Credits, upgrades, bosses every 5th wave; no hints; a wrong first try loses the build.'),
 row('./?mute=1&course=1B&mode=endless','♾️ Endless Siege (CHEM 1B)',''),
 row('./?mute=1&course=3A&mode=daily','📅 Daily Siege (CHEM 3A)','Same waves for everyone today; feeds the class board.'),
 row('./?mute=1&course=3A&mode=check','📝 Skill Check (CHEM 3A)','10 cards, one try each; misses come back later.'),
 row('./?mute=1&course=1B&mode=check','📝 Skill Check (CHEM 1B)',''),
 row('./?mute=1&project&mode=daily','📽️ Projector class siege','The class calls A–D. 📋 Class report (top bar) lists what the room missed. Nothing saved.'),
 row('./?mute=1&course=3A&mode=er','🩺 ER Cases (CHEM 3A)','8 patients: acidosis or alkalosis, which disorder, Le Chatelier shift, compensation; then hold the blood at 7.35–7.45.'),
 row('./?mute=1&course=1B&mode=er','🩺 ER Cases (CHEM 1B)','Same, but the first card computes the pH: 6.10 + log([HCO₃⁻] / (0.0301 × PaCO₂)).'),
 row('./?mute=1&course=3A&mode=final','🎓 Final Exam (CHEM 3A)','15 four-choice questions in 22:30, one try; results by topic with 📚 Review links.'),
 row('./?mute=1&course=1B&mode=final','🎓 Final Exam (CHEM 1B)','Typed cards become four choices; the wrong choices are the usual slips (pOH, upside-down log, half-way pH…).'),
 row('./?mute=1&course=1B&set=hh-1b','📋 Assigned set link (Henderson–Hasselbalch, CHEM 1B)','Everyone gets the same 10 cards; the score goes to the class report as “Set: …”. All set links: More tips → 📋 Assignable sets.'),
 row('./?mute=1&course=3A&mode=siege','📋 Curve table · 🪶 Light mode · × 10ⁿ keys','Under the curve: 📋 Table. Under the board: 🪶 Light mode. A typed [H₃O⁺] card shows the × 10ⁿ / − / ⌫ keys.'),
 row('./?mute=1&course=3A&mode=field','🌊 Field Cases (CHEM 3A)','5 cases (ocean, pool, pickles, PBS for cells, fish tank): 3 cards each, then hold that real buffer.'),
 row('./?mute=1&course=1B&mode=field','🌊 Field Cases (CHEM 1B)','Same cases with Henderson–Hasselbalch cards: seawater ratio, % HClO in a pool, brine pH, PBS ratio, tank capacity.'),
 row('./?mute=1&course=1B&mode=learn&level=4','✏️ Sketch it first (CHEM 1B Titration Run)','Before the run: drag 4 points to predict the curve. After the run: orange dashes on the real curve and a reason for each point.'),
 row('./?mute=1&course=3A&mode=siege','🔬 Particle zoom · 🎨 color in words','Tap the beaker (or 🔬 Zoom under the board): + H₃O⁺ / + OH⁻ shows each catch. Under the beaker the indicator color is named; 👁️ Color-safe adds a pattern.'),
 row('./?mute=1&course=1B&own=hh3.why2.field2&t=Sample%20set','🛠️ Make-your-own set link','A sample of the new teacher set maker (More tips → 📋 Assignable sets → Make your own set).'),
 row('./?project&mode=siege','📡 Class Battle (projector + phones)','On the projector bar: 📡 Class Battle shows a code and QR. Phones join at ?join=CODE; each tower card goes to the phones and needs 60% right. Needs a real class test with phones.')]));
for(const c of ['3A','1B'])for(const [g,label] of [['learn','Buffer School'],['siege','Siege Levels']])
 out.push(sec(`CHEM ${c} · ${label}`,K.LEVELS[c][g].map((l,i)=>row(`./?mute=1&course=${c}&mode=${g}&level=${i+1}`,`${i+1}. ${plain(l.t)}`,cut(plain(l.intro||l.tip||(l.waves||[]).join(' · ')),150)))));
out.push(sec('Card types (one random card each; “Another one” shows a new one)',CARDS.map(([k,t,c])=>row(`./?mute=1&course=${c}&try=${k}`,`${t} (CHEM ${c})`,''))));
const html=`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Buffer Tower Defense · vetting checklist</title><style>
body{font:16px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;color:#1f2a33;background:#f6f8fb;margin:0;padding:16px}main{max-width:820px;margin:auto}
h1{font-size:22px;margin:0 0 4px}p.lead{margin:0 0 12px;color:#4c5a65}section{background:#fff;border:1px solid #dde4ec;border-radius:14px;padding:10px 14px;margin:12px 0}h2{font-size:17px;margin:4px 0 8px}
ol{list-style:none;margin:0;padding:0}li{border-top:1px solid #eef2f6}li:first-child{border-top:0}label{display:flex;gap:10px;align-items:flex-start;padding:8px 0;cursor:pointer}
input{width:22px;height:22px;flex:none;margin-top:2px}a{font-weight:700;color:#3b4bc4}small{display:block;color:#5b6873;font-size:13.5px}li.done a{color:#5a8f63}
.bar{position:sticky;top:0;background:#f6f8fb;padding:8px 0;display:flex;gap:10px;align-items:center;flex-wrap:wrap}.bar b{font-size:18px}button{min-height:40px;border-radius:10px;border:2px solid #cfd8e2;background:#fff;font-weight:700;padding:6px 12px;cursor:pointer}
</style></head><body><main><h1>🛡️ Buffer Tower Defense · vetting checklist</h1>
<p class="lead">Every mode, lesson, level and card type, with a link straight to it. Tick each one when it looks right. Ticks stay in this browser only. Links open muted in a new tab.</p>
<div class="bar"><b id="cnt"></b><button type="button" id="clr">Clear ticks</button><a href="./">← Back to the game</a></div>
${out.join('\n')}
<p class="lead">Built from the game’s level list by tools/make-vet.js.</p></main>
<script>const K='itsdrdan-buffertower-vet';let s={};try{s=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}
const bx=[...document.querySelectorAll('input[data-k]')],up=()=>{bx.forEach(b=>b.closest('li').classList.toggle('done',b.checked));document.getElementById('cnt').textContent=bx.filter(b=>b.checked).length+' of '+bx.length+' checked'};
bx.forEach(b=>{b.checked=!!s[b.dataset.k];b.onchange=()=>{s[b.dataset.k]=b.checked;try{localStorage.setItem(K,JSON.stringify(s))}catch(e){}up()}});
document.getElementById('clr').onclick=()=>{s={};try{localStorage.removeItem(K)}catch(e){}bx.forEach(b=>b.checked=false);up()};up();</script></body></html>`;
fs.writeFileSync(path.join(__dirname,'..','vet.html'),html);console.log('wrote vet.html',n,'items');
