
/* ---------- painted art (assets/*.webp from ART-BRIEF.md); a missing picture just disappears ---------- */
/* HAVE lists the pictures in assets/ so missing ones are never requested (no 404s); add a name when its picture arrives */
const HAVE=new Set(['logo','bea','hydro','twins','mode-school','mode-siege','mode-endless','oxy','cut-start','cut-capacity','cut-blood','cut-win','mode-daily','mode-check','badge-first','badge-ten','badge-fifty','badge-s5','badge-tower','badge-pairs','badge-catch','badge-lab','badge-exact','badge-clean','badge-school','badge-stars','badge-all','badge-blood','badge-w5','badge-w10','badge-d3','badge-d7','badge-daily','badge-shelf']);
/* phones: Safari's floating bottom bar covers about 60 px, so a revealed card or button stops above it */
const BM=matchMedia('(pointer:coarse)').matches?72:12;
const ART=(n,cls,alt)=>HAVE.has(n)?`<img src="assets/${n}.webp" class="${cls||''}" alt="${alt||''}" onerror="this.remove()">`:'';
const POR={'l-pair':'twins','b-ratio':'twins'};
const SCENE={'l-acid':'cut-start','b-pka':'cut-start','l-cap':'cut-capacity','b-cap':'cut-capacity','lowcap':'cut-capacity','b-blood':'cut-blood','blood2':'cut-blood'};

/* ============================== GAME SETTINGS ============================== */
const GAME_ID='buffertower',GAME_NAME='Buffer Tower Defense',GAME_ICON='🛡️',GAME_KEY='itsdrdan-buffertower';
const COURSES=['3A','1B'];                     /* 3A default; the 1B track lives on the Study Hub only */
const PLAYLIST='PLEaxsqCAZKoCKsxdsJLMbZTqSuBQF2z2f';
const MODES=[{id:'learn',title:'Buffer School',short:'Short lessons, one idea each',icon:'🎓',mb:'#e7f6e9',ma:'#7caf86',group:'Learn'},
 {id:'lab',title:'Buffer Lab',short:'Free play: mix a buffer, add drops, watch',icon:'🧪',mb:'#e8f4f1',ma:'#5aa596',group:'Learn'},
 {id:'siege',title:'Siege Levels',short:'Levels with goals and 3 stars',icon:'🏰',mb:'#f1eafb',ma:'#9a7fcf',group:'Practice'},
 {id:'er',title:'ER Cases',short:'Blood gases: name it, then hold the pH',icon:'🩺',mb:'#fdecec',ma:'#d86a6a',group:'Practice'},
 {id:'field',title:'Field Cases',short:'Oceans, pools, pickles: real buffers',icon:'🌊',mb:'#e4f2fa',ma:'#3f93c4',group:'Practice'},
 {id:'endless',title:'Endless Siege',short:'Waves get harder, no hints',icon:'♾️',mb:'#fde8ec',ma:'#d97a8f',group:'Test yourself'},
 {id:'daily',title:'Daily Siege',short:'Today’s waves: one new run a day',icon:'📅',mb:'#e6f4fb',ma:'#4a9ccc',group:'Test yourself'},
 {id:'check',title:'Skill Check',short:'10 questions, one try each',icon:'📝',mb:'#fff3dc',ma:'#d9a441',group:'Test yourself'},
 {id:'final',title:'Final Exam',short:'15 timed questions, ACS style',icon:'🎓',mb:'#eef0ff',ma:'#6f7bd9',group:'Test yourself'}];
const GROUPS=['Learn','Practice','Test yourself'];
/* Dr. Dan's videos (same timestamps as Proton Swap!) */
const VIDEO_FOR={strength:['tGqiUbBxqec',185,'Strong vs. weak: how many ions form'],ph:['M5gCzKjb0kA',240,'pH, pOH, H⁺ and OH⁻'],inv:['M5gCzKjb0kA',660,'From pH back to [H⁺]'],
 log:['AAOXGkcrUMg',225,'Log sig figs: count decimal places'],conj:['T8Uxtqoi1-8',300,'Finding conjugate acid–base pairs'],stoich:['tbcxL9K3KBU',0,'Practice: neutralization, pH and pOH'],
 buffer:['-UrwKIGAj08',20,'Buffers resist changes in pH'],bufAdd:['-UrwKIGAj08',150,'What a buffer does with added acid'],bufBlood:['-UrwKIGAj08',190,'The blood buffer'],bufCap:['-UrwKIGAj08',800,'Buffer capacity']};
const KIND={acid:{name:'Acid tower',icon:'A',col:'#f29a44',dark:'#c96f1c',short:'Weak acid · catches OH⁻'},base:{name:'Base tower',icon:'B',col:'#2f9e94',dark:'#1f6f68',short:'Conjugate base · catches H₃O⁺'},
 pair:{name:'Buffer tower',icon:'⇄',col:'#8b6bd0',dark:'#5d43a0',short:'Weak acid + its conjugate base · catches both'}};
/* 👁️ color-safe palette (Okabe–Ito): acid orange, base blue, buffer pink. The base half of a tower's ring is dashed in both palettes. */
const PAL={std:{acid:['#f29a44','#c96f1c'],base:['#2f9e94','#1f6f68'],pair:['#8b6bd0','#5d43a0'],la:'#f29a44',lb:'#2fb3a5',sa:'#ffab55',sb:'#45e0cf'},
 cb:{acid:['#e69f00','#8f6200'],base:['#0072b2','#004a75'],pair:['#cc79a7','#8a4470'],la:'#e69f00',lb:'#3d9be0',sa:'#ffc23d',sb:'#56b4e9'}};
let LQ=PAL.std;
const TOUR_STEPS=[['#coursePick','Pick your class. CHEM 1B adds Henderson–Hasselbalch and buffer capacity.'],
 ['#modes','Go in order: Buffer School, then Siege Levels. 🧪 Buffer Lab is free play: mix any buffer and add drops. 🩺 ER Cases: read a patient’s blood gas, name the disorder, then hold the blood’s pH. 🌊 Field Cases: the ocean, a pool, pickles, cells and a fish tank, each held by a real buffer. To test yourself: Endless Siege (earn 🪙 credits to buy builds and upgrade towers), 📅 Daily Siege (new waves every day: keep your 🔥 streak), a 10-question Skill Check where your mistakes come back later, or a timed 🎓 Final Exam that shows which topics to review.'],
 ['#lvRow','Levels. Stars show your best: win, few wrong picks, few leaks.'],
 ['#stage','H₃O⁺ (red) and OH⁻ (blue) flow down the tube into the beaker. The strip at the top shows what the next wave brings. Tap a pad to build a tower: answer its card to earn it.'],
 ['#meter','The beaker’s pH. Keep it inside the band or the level is lost.'],
 ['#curveBox','The pH curve: the purple line is how this beaker’s pH changes as acid or base gets in; the dashed line is plain water. The red dot is where you are now. 📋 Table lists the same numbers as a table.'],
 ['#viewOpts','🎨 Pick the beaker’s indicator: does it change color inside your band? 👁️ Color-safe switches the towers to colors that are easy to tell apart. 🪶 Light mode turns off extra effects so older phones run smoothly (it turns on by itself on a slow phone). 🔬 Zoom (or tap the beaker) shows the buffer one particle at a time. Under the beaker, the indicator’s color is named in words.'],
 ['#actRow','Start each wave here. 💡 Hint shows where to build. 💥 Blast is a strong acid or base: powerful, but extra overshoots. ⏩ If nothing on the board can catch what is left and you have nothing to build, the wave fast-forwards to the beaker.'],
 ['.sidecol','The reaction log shows every catch as an equation.'],['#refPanel','Reference: towers, strong acids and bases, the pH math and Dr. Dan’s method cards.'],['#journey','Your XP, level, 🔥 day streak, skill bars (⭐ = mastered) and badges.'],['#joinF','📡 In class, your teacher may run a Class Battle on the big screen. Type the code here (or scan the QR code) to answer each tower card on your phone.'],['#classBoard','🏆 Class board: join with your class code to compare today’s Daily Siege and this week’s waves. You choose to join; only a nickname shows.']];

/* ================================ ENGINE ================================ */
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,params=new URLSearchParams(location.search);
let ui={};try{ui=JSON.parse(localStorage.getItem(GAME_KEY+'-ui')||'{}')}catch(e){}
const PROJ=params.has('project');   /* 📽️ projector class siege: nothing is saved or sent */
const saveUI=()=>{if(PROJ)return;try{localStorage.setItem(GAME_KEY+'-ui',JSON.stringify(ui))}catch(e){}};ui.lv=ui.lv||{};
const S={mode:MODES.some(m=>m.id===ui.mode)?ui.mode:'learn',course:COURSES.includes(ui.course)?ui.course:COURSES[0],lv:0,def:null,G:null,paused:false,fast:false,
 ov:null,card:null,fx:{beams:[],parts:[],floats:[],shake:0,ripple:0},sel:null,hintPad:null,last:0,t0:Date.now(),logN:{},played:0};
const parseNum=t=>window.ChemParse?ChemParse.parseValue(t):Number(String(t).replace(/,/g,'')),
 dpCount=raw=>{const t=String(raw).replace(/\s+/g,'').replace(/[eE].*$/,'');const m=t.match(/\.(\d*)/);return m?m[1].length:0},
 sfCount=s=>window.ChemParse?ChemParse.sfCount(s):String(s).replace(/[^0-9]/g,'').replace(/^0+/,'').length,
 fmt=(x,s)=>window.ChemParse?ChemParse.fmt(x,s):Number(x.toPrecision(s)).toString();
function toast(t,ms){const e=$('toast');e.innerHTML=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),ms||2800)}
function confetti(){if(RM)return;if(window.ddParty&&ddParty.celebrate())return;const c=['#ff7d73','#70b7e8','#8fd8c8','#f7c968','#b9a3e6'];for(let i=0;i<50;i++){const p=document.createElement('i');p.className='confetti';p.style.left=Math.random()*100+'vw';p.style.background=c[i%5];p.style.animationDelay=Math.random()*.5+'s';document.body.appendChild(p);setTimeout(()=>p.remove(),3600)}}
function sr(t){const e=$('sr');e.textContent='';setTimeout(()=>e.textContent=String(t).replace(/<[^>]+>/g,''),30)}
const MD=s=>window.ddMath&&s?window.ddMath.ts(s):s;   /* OpenStax-style math (italic variables) for worked answers; display only */
/* ---------- sound (made in code; ?mute=1 silences it through embed.js) ---------- */
let AC=null,SND=ui.snd!==false;
function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended'&&!window.ddMuted)AC.resume().catch(()=>{});return AC}
function tone(f,d,type,v,when){const a=ac();if(!a||!SND)return;const t=a.currentTime+(when||0),o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v||.05,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.03)}
function sfx(k){if(!SND)return;try{if(k==='catch')tone(660+Math.random()*120,.07,'triangle',.035);else if(k==='leak')tone(140,.25,'sawtooth',.03);
 else if(k==='build')[0,7,12].forEach((s,i)=>tone(392*Math.pow(2,s/12),.16,'triangle',.05,i*.06));else if(k==='bad')tone(170,.2,'square',.025);
 else if(k==='ding'){tone(880,.15,'sine',.06);tone(1320,.22,'sine',.05,.08)}else if(k==='blast'){tone(90,.5,'sawtooth',.05);tone(60,.6,'sine',.06,.05)}
 else if(k==='win')[0,4,7,12,16,19].forEach((s,i)=>tone(523*Math.pow(2,s/12),.25,'triangle',.06,i*.09));else if(k==='fail')[0,-3,-7].forEach((s,i)=>tone(330*Math.pow(2,s/12),.3,'triangle',.05,i*.14))}catch(e){}}
/* ---------- journey ---------- */
const JK=GAME_KEY+'-journey',jBlank=()=>({v:1,xp:0,correct:0,best:0,streak:0,cards:0,lab:0,towers:0,pairs:0,catches:0,clean:0,exact:0,levels:{},learn:{},endless:{},badges:{},rev:{},check:{},days:{last:'',run:0,best:0},sk:{},daily:{},seen:{}});
let J=jBlank();try{J=Object.assign(jBlank(),JSON.parse(localStorage.getItem(JK)||'{}'))}catch(e){}
S.sess={};
const lvKey=(c,id)=>c+':'+id,lvList=(c,g)=>LEVELS[c][g];
const BADGES=[['first','🌱 First Answer','Answer a card',j=>j.correct>=1],['ten','🔟 Ten Right','10 cards on your own',j=>j.correct>=10],['fifty','🏅 Fifty Right','50 cards on your own',j=>j.correct>=50],
 ['s5','🔥 Hot Streak','5 right in a row',j=>j.best>=5],['tower','🏗️ First Tower','Build a tower',j=>j.towers>=1],['pairs','🟣 Pair Pro','Build 10 buffer towers',j=>j.pairs>=10],
 ['catch','🧲 Proton Catcher','100 catches',j=>j.catches>=100],['lab','🧪 Lab Rat','10 Lab checks right first try',j=>j.lab>=10],['exact','🎯 Exactly Neutral','A blast with nothing left over',j=>j.exact>=1],
 ['clean','🛡️ Not One Drop','Win a level with no leaks',j=>j.clean>=1],['school','🎓 Graduate','Finish Buffer School (either class)',j=>COURSES.some(c=>lvList(c,'learn').every(l=>j.learn[lvKey(c,l.id)]))],
 ['stars','⭐ Three Stars','3 stars on a level',j=>Object.values(j.levels).some(s=>s>=3)],['all','🏰 Siege Master','Clear every Siege Level in one class',j=>COURSES.some(c=>lvList(c,'siege').every(l=>j.levels[lvKey(c,l.id)]))],
 ['blood','🩸 Blood Bank','Win a blood-buffer level',j=>['1B:b-blood','1B:blood2'].some(k=>j.levels[k]||j.learn[k])],['w5','♾️ Wave 5','Reach wave 5 in Endless',j=>Object.values(j.endless).some(w=>w>=5)],['w10','🌊 Wave 10','Reach wave 10 in Endless',j=>Object.values(j.endless).some(w=>w>=10)],
 ['d3','📅 3-Day Streak','Play 3 days in a row',j=>(j.days||{}).best>=3],['d7','🗓️ 7-Day Streak','Play 7 days in a row',j=>(j.days||{}).best>=7],['daily','☀️ Daily Defender','Reach wave 5 in a Daily Siege',j=>Object.values(j.daily||{}).some(x=>x.best>=5)],['shelf','🧴 Buffer Shelf','Build towers from 6 different buffer pairs',j=>Object.keys(j.seen||{}).length>=6]];
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
/* 🔥 day streak: the first right answer of the day counts */
function dayTick(){const t=today(),D=J.days;if(D.last===t)return;const y=new Date(Date.now()-864e5),ys=y.getFullYear()+'-'+String(y.getMonth()+1).padStart(2,'0')+'-'+String(y.getDate()).padStart(2,'0');D.run=D.last===ys?D.run+1:1;D.last=t;D.best=Math.max(D.best,D.run);if(D.run>1)toast(`🔥 ${D.run}-day streak!`)}
/* mastery per skill: the last 8 first tries; 5 or more of the last 6 right = mastered */
function skNote(q,ok){const k=revKey(q);if(!k)return;const s=((J.sk[k]||'')+(ok?'1':'0')).slice(-8);J.sk[k]=s;const e=S.sess[k]=S.sess[k]||{r:0,n:0};e.n++;if(ok)e.r++}
const mastered=s=>s.length>=5&&[...s.slice(-6)].filter(x=>x==='1').length>=5;
function sessTxt(){const ks=Object.keys(S.sess);if(!ks.length)return '';return `<div class="sess"><b>📘 This session:</b> `+ks.map(k=>{const e=S.sess[k];return `${REV_NAME[k]} ${e.r}/${e.n} ${e.r===e.n?'✓':'→ review'}`}).join(' · ')+'</div>'}
function saveJ(){if(PROJ)return;try{localStorage.setItem(JK,JSON.stringify(J))}catch(e){}}
function renderJ(){const l=Math.floor(J.xp/100)+1,i=J.xp%100,D=J.days,live=D.last===today()||(D.run&&Date.now()-new Date(D.last+'T12:00').getTime()<2*864e5);$('jChip').textContent=`Level ${l} • ${J.xp} XP${live&&D.run>1?` · 🔥 ${D.run}`:''}`;
 $('jStreak').innerHTML=`<span>🔥 ${live?D.run:0}-day streak</span><span>Best: ${D.best} day${D.best===1?'':'s'}</span>${J.daily[S.course]&&J.daily[S.course].d===today()?`<span>📅 Today: wave ${J.daily[S.course].best}</span>`:'<span>📅 Today’s Daily Siege is waiting</span>'}`;
 const ks=REV_KINDS.filter(k=>J.sk[k]);$('skills').innerHTML=ks.length?'<h4>🎯 Skills (your last tries)</h4>'+ks.map(k=>{const s=J.sk[k],r=[...s].filter(x=>x==='1').length,m=mastered(s),due=J.rev&&J.rev[k];return `<div class="sk ${m?'m':''}"><b>${m?'⭐ ':''}${REV_NAME[k]}${due?' 🔁':''}</b><span class="bar" role="img" aria-label="${r} of ${s.length} right"><i style="width:${Math.round(r/s.length*100)}%"></i></span><small>${r}/${s.length}</small></div>`}).join(''):'<p class="tip">🎯 Answer cards to see your skills here. ⭐ = mastered (5 of your last 6 right).</p>';$('lvl').textContent='Level '+l;$('xpFill').style.width=i+'%';$('xpTxt').textContent=i+' / 100 XP';
 $('badges').innerHTML=BADGES.map(([id,t,d])=>`<div class="bdg ${J.badges[id]?'got':''}">${ART('badge-'+id)}<div class="bt"><b>${HAVE.has('badge-'+id)?t.replace(/^\S+\s/,''):t}</b>${d}</div></div>`).join('')}
function badgeCheck(){BADGES.forEach(([id,t,,ok])=>{if(!J.badges[id]&&ok(J)){J.badges[id]=1;toast('Badge earned: '+t)}});saveJ();renderJ()}
function xp(n){const before=Math.floor(J.xp/100);J.xp+=n;if(Math.floor(J.xp/100)>before)toast('Level up!')}
/* ---------- stats (track.js): one ddTrack per card ---------- */
function track(o){if(PROJ)return;try{if(window.ddTrack)ddTrack(Object.assign({game:GAME_ID,course:S.course,mode:S.set&&S.mode==='check'?'Assigned set':MODES.find(m=>m.id===S.mode).title,sec:Math.round((Date.now()-S.t0)/1000)},S.trackExtra||{},o))}catch(e){}S.t0=Date.now()}

/* ---------- canvas ---------- */
const cv=$('cv'),cx0=cv.getContext('2d');let cx=cx0,SC=1,DPR=1;
/* draw once into a hidden canvas at screen resolution (board units x0,y0,w,h), then reuse it every frame */
function bake(x0,y0,w,h,fn){const k=SC*DPR,c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w*k));c.height=Math.max(1,Math.ceil(h*k));const t=c.getContext('2d');t.setTransform(k,0,0,k,-x0*k,-y0*k);const keep=cx;cx=t;try{fn()}finally{cx=keep}c.bx=x0;c.by=y0;c.bw=w;c.bh=h;return c}
const put=c=>cx.drawImage(c,c.bx,c.by,c.bw,c.bh);let SPR={};
function fit(){const r=$('stage').getBoundingClientRect();if(!r.width)return false;const d=S.lite?1:Math.min(2,Math.max(window.devicePixelRatio||1,r.width>=420?2:1)),w=Math.round(r.width*d),hh=Math.round(r.height*d);if(w===cv.width&&hh===cv.height)return false;
 DPR=d;cv.width=w;cv.height=hh;SC=r.width/BW;BG=null;SPR={};return true}
let fitQ=0;const refit=()=>{if(fitQ)return;fitQ=requestAnimationFrame(()=>{fitQ=0;if(fit())draw(0)})};
/* ================= 3-D LOOK =================
   A 3/4 view like a classic tower-defense board: a grass field with a stone channel sunk into it, stone build plates,
   rocks, bushes and crystals, and a stone plaza for the beaker. All of that never changes, so it is drawn once per size
   onto a hidden canvas (BG). Every frame adds what moves: the flowing liquid, the portal, towers on pedestals,
   creatures with shadows, glowing shots, the glass beaker and a soft vignette. Depth: things lower on the board are drawn later. */
let BG=null,VIG=null;
const segD=(x,y)=>{let m=1e9;for(const [x0,y0,x1,y1] of SEG){const dx=x1-x0,dy=y1-y0,l2=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-x0)*dx+(y-y0)*dy)/l2));m=Math.min(m,Math.hypot(x-x0-dx*t,y-y0-dy*t))}return m};
const PROPS=(()=>{const r=mulberry(11),out=[];for(let i=0;i<900&&out.length<40;i++){const x=6+r()*348,y=6+r()*408,k=r(),s=.7+r()*.6;
 if(segD(x,y)<30||PADS.some(([px,py])=>Math.hypot(px-x,py-y)<32)||out.some(o=>Math.hypot(o.x-x,o.y-y)<20)||(x<34&&y>30&&y<96))continue;
 out.push({x,y,s,k:k<.38?'rock':k<.72?'bush':k<.86?'crystal':'flower',h:r()})}return out.sort((a,b)=>a.y-b.y)})();
const hexPts=(x,y,R)=>Array.from({length:6},(_,k)=>{const t=k/6*6.283;return [x+Math.cos(t)*R,y+Math.sin(t)*R*.6]});
const ell=(c,x,y,rx,ry)=>{c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,7)};
const shade=(hex,f)=>{const n=parseInt(hex.slice(1),16),m=v=>Math.max(0,Math.min(255,Math.round(f<0?v*(1+f):v+(255-v)*f)));return '#'+[n>>16,n>>8&255,n&255].map(v=>m(v).toString(16).padStart(2,'0')).join('')};
function bgLayer(){if(BG&&BG.width===cv.width&&BG.height===cv.height)return BG;BG=document.createElement('canvas');BG.width=cv.width;BG.height=cv.height;const b=BG.getContext('2d');b.setTransform(DPR*SC,0,0,DPR*SC,0,0);
 /* grass field with soft patches */
 let g=b.createLinearGradient(0,0,0,BH);g.addColorStop(0,'#8fd174');g.addColorStop(.75,'#6fbd5f');g.addColorStop(1,'#5aa851');b.fillStyle=g;b.fillRect(0,0,BW,BH);
 const r=mulberry(5);for(let i=0;i<140;i++){const x=r()*BW,y=r()*BH,s=6+r()*26;b.fillStyle=r()<.5?'rgba(255,255,210,.10)':'rgba(30,90,30,.10)';ell(b,x,y,s,s*.6);b.fill()}
 b.strokeStyle='rgba(40,110,40,.35)';b.lineWidth=1;b.lineCap='round';for(let i=0;i<260;i++){const x=r()*BW,y=r()*BH;b.beginPath();b.moveTo(x,y);b.lineTo(x-1.5,y-4);b.moveTo(x+2,y);b.lineTo(x+3,y-3.5);b.stroke()}
 /* the plaza: a raised stone platform. A darker front face with block seams, a pale curb around the top, and the top paved
    with bricks that vary a little in tone, each with a lit upper edge and a shaded lower edge */
 {const X=10,Y0=414,W=340,H=130,FH=10,rp=mulberry(77),rr2=(x,y,w,h,r)=>{b.beginPath();b.roundRect?b.roundRect(x,y,w,h,r):b.rect(x,y,w,h)};
  b.save();b.shadowColor='rgba(20,50,20,.5)';b.shadowBlur=12;b.shadowOffsetY=6;b.fillStyle='#7c6f58';rr2(X,Y0+FH,W,H,24);b.fill();b.restore();
  g=b.createLinearGradient(0,Y0+H-10,0,Y0+H+FH);g.addColorStop(0,'#a89a80');g.addColorStop(1,'#73664f');b.fillStyle=g;rr2(X,Y0+FH,W,H,24);b.fill();
  b.save();rr2(X,Y0+FH,W,H,24);b.clip();b.strokeStyle='rgba(50,40,28,.35)';b.lineWidth=1;for(let x=X+20;x<X+W;x+=30){b.beginPath();b.moveTo(x,Y0+H-2);b.lineTo(x,Y0+H+FH);b.stroke()}b.restore();
  g=b.createLinearGradient(0,Y0,0,Y0+H);g.addColorStop(0,'#f6efdc');g.addColorStop(1,'#e0d4b8');b.fillStyle=g;rr2(X,Y0,W,H,24);b.fill();
  b.save();rr2(X+6,Y0+6,W-12,H-12,19);b.clip();
  for(let y=Y0+6,row=0;y<Y0+H;y+=16,row++)for(let x=X+6-(row%2)*14;x<X+W;x+=28){const t=shade('#e2d6bb',(rp()-.5)*.14);b.fillStyle=t;b.fillRect(x+.8,y+.8,26.4,14.4);
   b.fillStyle='rgba(255,255,255,.55)';b.fillRect(x+.8,y+.8,26.4,1.1);b.fillStyle='rgba(90,70,40,.28)';b.fillRect(x+.8,y+14,26.4,1.2);b.fillRect(x+26.1,y+.8,1.1,14.4);}
  g=b.createLinearGradient(0,Y0,0,Y0+22);g.addColorStop(0,'rgba(60,45,25,.22)');g.addColorStop(1,'rgba(60,45,25,0)');b.fillStyle=g;b.fillRect(X,Y0,W,22);b.restore();
  b.lineWidth=6;b.strokeStyle='#efe5ca';rr2(X+3,Y0+3,W-6,H-6,21);b.stroke();
  b.lineWidth=1;b.strokeStyle='rgba(255,255,255,.85)';rr2(X+1,Y0+1,W-2,H-2,23);b.stroke();
  b.strokeStyle='rgba(110,90,60,.45)';rr2(X+6.5,Y0+6.5,W-13,H-13,18.5);b.stroke();}
 /* the channel, seen from above and a little south: a soft ground shadow, the outer stone wall face on the near side,
    a beveled rim with mortar seams, then the cut itself: the far inner wall shows above the waterline, with a wet dark
    line where the water meets it, and the water is deeper blue at the edges and bright in the middle */
 const CP=PATH.slice(0,-1).concat([[180,424]]),tp=(dx,dy,c)=>{c=c||b;c.beginPath();CP.forEach(([x,y],i)=>i?c.lineTo(x+dx,y+dy):c.moveTo(x+dx,y+dy))};b.lineJoin='round';b.lineCap='butt';
 b.save();b.shadowColor='rgba(15,40,15,.55)';b.shadowBlur=14;b.shadowOffsetY=8;tp(0,2);b.strokeStyle='#6b5f4b';b.lineWidth=42;b.stroke();b.restore();
 tp(0,6);b.strokeStyle='#6f624e';b.lineWidth=42;b.stroke();tp(0,3.5);b.strokeStyle='#8a7b63';b.lineWidth=42;b.stroke();
 tp(0,-1);b.strokeStyle='#f3ead2';b.lineWidth=40;b.stroke();tp(0,.4);b.strokeStyle='#d8cba8';b.lineWidth=39.4;b.stroke();
 tp(0,0);b.setLineDash([1.4,9]);b.strokeStyle='rgba(110,90,60,.5)';b.lineWidth=39;b.stroke();b.setLineDash([]);
 tp(0,1.2);b.strokeStyle='rgba(255,250,235,.75)';b.lineWidth=31;b.stroke();
 {const T=document.createElement('canvas');T.width=BG.width;T.height=BG.height;const t=T.getContext('2d');t.setTransform(DPR*SC,0,0,DPR*SC,0,0);t.lineJoin='round';t.lineCap='butt';
  const st=(dy,w,col,dash)=>{tp(0,dy,t);t.strokeStyle=col;t.lineWidth=w;if(dash)t.setLineDash(dash);t.stroke();t.setLineDash([])};
  st(0,29,'#5b4e3d');t.globalCompositeOperation='source-atop';
  st(-3,29,'rgba(255,235,190,.22)');st(0,29,'rgba(35,25,15,.35)',[1,7]);
  st(5.2,29,'rgba(8,18,30,.55)');st(6.6,29,'#1d5a8c');st(7.2,22,'#2f7cb8');st(7.6,14,'#3f95cf');st(8,5,'rgba(170,228,255,.5)');
  b.save();b.setTransform(1,0,0,1,0,0);b.drawImage(T,0,0);b.restore()}
 /* a stone spout lip where the channel pours into the beaker */
 {const sx=180,sy=424;b.fillStyle='#6f624e';ell(b,sx,sy+3,21,6.5);b.fill();b.fillStyle='#d8cba8';ell(b,sx,sy,21,6);b.fill();b.fillStyle='#1d5a8c';ell(b,sx,sy+1.5,13.5,3.6);b.fill();b.fillStyle='rgba(170,228,255,.5)';ell(b,sx,sy+1.5,5,1.4);b.fill();b.lineCap='round'}
 /* stone build plates: thick hexagonal slabs. Each visible side face is shaded by which way it faces (light comes from
    the upper left), the top is lit across, the middle is sunk a little with a carved ring and spokes, and moss sits on the edges */
 const LA=-2.36,lit=a=>Math.cos(a-LA),poly=(c,pts)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()};
 PADS.forEach(([px,py],pi)=>{const R=20,H=8,P=hexPts(px,py,R),rm=mulberry(40+pi);
  g=b.createRadialGradient(px+4,py+H+4,3,px+4,py+H+4,R+10);g.addColorStop(0,'rgba(15,35,15,.5)');g.addColorStop(1,'rgba(15,35,15,0)');b.fillStyle=g;ell(b,px+4,py+H+4,R+10,R*.6+6);b.fill();
  for(let k=0;k<6;k++){const a0=k/6*6.283,a1=a0+1.047,m=(a0+a1)/2;if(Math.sin(m)<=0)continue;const [x0,y0]=P[k],[x1,y1]=P[(k+1)%6];
   b.fillStyle=shade('#958b78',lit(m)*.3-.08);poly(b,[[x0,y0],[x1,y1],[x1,y1+H],[x0,y0+H]]);b.fill();
   b.strokeStyle='rgba(60,50,40,.3)';b.lineWidth=.6;b.beginPath();b.moveTo(x0+(x1-x0)*.5,y0+(y1-y0)*.5);b.lineTo(x0+(x1-x0)*.5,y0+(y1-y0)*.5+H);b.stroke()}
  g=b.createLinearGradient(px-R,py-R*.6,px+R*.7,py+R*.6);g.addColorStop(0,'#efe9dc');g.addColorStop(1,'#b3a994');b.fillStyle=g;poly(b,P);b.fill();
  b.strokeStyle='rgba(255,255,255,.75)';b.lineWidth=1;b.beginPath();[3,4,5,0].forEach((k,i)=>{const [x,y]=P[k];i?b.lineTo(x,y):b.moveTo(x,y)});b.stroke();
  const I=hexPts(px,py+.6,R*.72);g=b.createLinearGradient(px-R,py-R*.5,px+R,py+R*.5);g.addColorStop(0,'#c9c0ad');g.addColorStop(1,'#d9d1c0');b.fillStyle=g;poly(b,I);b.fill();
  b.lineWidth=1.3;for(let k=0;k<6;k++){const a0=k/6*6.283,m=a0+.5236,[x0,y0]=I[k],[x1,y1]=I[(k+1)%6];b.strokeStyle=Math.sin(m)<0?'rgba(70,60,45,.5)':'rgba(255,255,255,.7)';b.beginPath();b.moveTo(x0,y0);b.lineTo(x1,y1);b.stroke()}
  const eng=(f)=>{b.strokeStyle='rgba(90,78,60,.55)';b.lineWidth=1.1;f(0);b.strokeStyle='rgba(255,255,255,.55)';b.lineWidth=.7;f(.8)};
  eng(o=>{b.beginPath();b.ellipse(px,py+o,6,3.6,0,0,7);b.stroke();for(let a=0;a<6;a++){const t=a/6*6.283;b.beginPath();b.moveTo(px+Math.cos(t)*7.5,py+o+Math.sin(t)*4.5);b.lineTo(px+Math.cos(t)*11,py+o+Math.sin(t)*6.6);b.stroke()}});
  for(let m=0;m<3;m++){const k=Math.floor(rm()*6),[x0,y0]=P[k],[x1,y1]=P[(k+1)%6],t=rm(),mx=x0+(x1-x0)*t,my=y0+(y1-y0)*t;if(rm()<.5)continue;
   [[0,0,2.6],[2.2,.6,2],[-2,.8,1.8]].forEach(([dx,dy,r0])=>{g=b.createRadialGradient(mx+dx-.6,my+dy-.8,.2,mx+dx,my+dy,r0);g.addColorStop(0,'#a6dd7a');g.addColorStop(1,'#4b8f3b');b.fillStyle=g;b.beginPath();b.arc(mx+dx,my+dy,r0,0,7);b.fill()})}
  b.strokeStyle='rgba(70,60,45,.4)';b.lineWidth=.7;if(rm()<.6){const [x0,y0]=P[Math.floor(rm()*6)];b.beginPath();b.moveTo(x0,y0);b.lineTo(x0+(px-x0)*.18+1.5,y0+(py-y0)*.18);b.lineTo(x0+(px-x0)*.3,y0+(py-y0)*.3+1);b.stroke()}});
 /* props, back to front: faceted rocks, round bushes made of shaded leaf balls, crystal prisms, small flowers */
 for(const p of PROPS){const {x,y,s}=p,rp=mulberry(Math.floor(p.h*1e6)+7);
  g=b.createRadialGradient(x+2,y+2,1,x+2,y+2,11*s);g.addColorStop(0,'rgba(15,45,15,.42)');g.addColorStop(1,'rgba(15,45,15,0)');b.fillStyle=g;ell(b,x+2,y+2,11*s,4.2*s);b.fill();
  if(p.k==='rock'){const n=7,cy=y-4*s,Pp=[],Q=[];for(let i=0;i<n;i++){const t=i/n*6.283+rp()*.5,r0=(7+rp()*3)*s;Pp.push([x+Math.cos(t)*r0,cy+Math.sin(t)*r0*.72+(Math.sin(t)>0?2.5*s:0)])}
   for(const [px2,py2] of Pp)Q.push([x-1*s+(px2-x)*.6,cy-3.4*s+(py2-cy)*.5]);
   b.fillStyle='#9a968c';poly(b,Pp);b.fill();
   for(let i=0;i<n;i++){const j=(i+1)%n,mx=(Pp[i][0]+Pp[j][0])/2-x,my=(Pp[i][1]+Pp[j][1])/2-cy,a=Math.atan2(my,mx);b.fillStyle=shade('#c2beb4',lit(a)*.32);poly(b,[Pp[i],Pp[j],Q[j],Q[i]]);b.fill();b.strokeStyle='rgba(60,58,52,.25)';b.lineWidth=.5;b.stroke()}
   g=b.createLinearGradient(x-6*s,cy-8*s,x+4*s,cy);g.addColorStop(0,'#f1efe9');g.addColorStop(1,'#bdb9af');b.fillStyle=g;poly(b,Q);b.fill();
   b.strokeStyle='rgba(70,66,58,.5)';b.lineWidth=.7;poly(b,Pp);b.stroke();
   if(rp()<.5){b.fillStyle='rgba(120,170,80,.75)';ell(b,Q[0][0]-1,Q[0][1]+1,2.6*s,1.2*s);b.fill()}}
  else if(p.k==='bush'){const balls=[[-6,-4,6.5],[6,-4,6.5],[0,-5,7.5],[-3,-11,6.5],[4,-11,6],[0,-15,5]].map(([dx,dy,r0])=>[x+dx*s,y+dy*s,r0*s]).sort((a,c)=>a[1]-a[2]-(c[1]-c[2]));
   b.fillStyle='#2f6e2c';ell(b,x,y-2*s,11*s,4*s);b.fill();
   for(const [bx2,by2,r0] of balls){g=b.createRadialGradient(bx2-r0*.4,by2-r0*.45,r0*.1,bx2,by2,r0*1.05);g.addColorStop(0,'#bdeb8e');g.addColorStop(.55,'#5fae47');g.addColorStop(1,'#2c6a2a');b.fillStyle=g;b.beginPath();b.arc(bx2,by2,r0,0,7);b.fill();
    b.strokeStyle='rgba(30,80,30,.45)';b.lineWidth=.7;for(let q=0;q<4;q++){const t=rp()*6.283,rr0=r0*(.3+rp()*.5);b.beginPath();b.arc(bx2+Math.cos(t)*rr0,by2+Math.sin(t)*rr0,1.6*s,.3,2.4);b.stroke()}
    b.strokeStyle='rgba(225,255,190,.55)';b.lineWidth=.9;b.beginPath();b.arc(bx2,by2,r0-.8,3.5,4.6);b.stroke()}
   if(p.h>.6){[[-4,-8],[3,-12],[1,-4],[6,-6]].forEach(([dx,dy])=>{const bx2=x+dx*s,by2=y+dy*s;g=b.createRadialGradient(bx2-.5,by2-.6,.1,bx2,by2,1.8);g.addColorStop(0,'#ffd0d0');g.addColorStop(1,'#d63a3a');b.fillStyle=g;b.beginPath();b.arc(bx2,by2,1.7,0,7);b.fill()})}}
  else if(p.k==='crystal'){const col=p.h<.5?['#efe6ff','#b59cf5','#6b46c8']:['#e6fffa','#86e6d6','#24938d'];
   b.save();b.globalCompositeOperation='lighter';g=b.createRadialGradient(x,y-3,1,x,y-3,14*s);g.addColorStop(0,col[1]+'66');g.addColorStop(1,col[1]+'00');b.fillStyle=g;ell(b,x,y-3,14*s,8*s);b.fill();b.restore();
   [[-5,1,3.6,12,-.25],[6,2,3.2,10,.3],[1,0,4.4,18,.05],[-1,3,2.6,7,-.5]].sort((a,c)=>a[1]-c[1]).forEach(([dx,dy,w,h,tl])=>{const bx2=x+dx*s,by2=y+dy*s-1,tx=bx2+Math.sin(tl)*h*s,ty=by2-Math.cos(tl)*h*s,W2=w*s;
    b.fillStyle=col[1];poly(b,[[bx2-W2,by2],[bx2,by2+W2*.45],[tx,ty]]);b.fill();
    b.fillStyle=col[2];poly(b,[[bx2,by2+W2*.45],[bx2+W2,by2],[tx,ty]]);b.fill();
    b.fillStyle=col[0];poly(b,[[bx2-W2,by2],[bx2-W2*.35,by2+W2*.2],[tx,ty]]);b.globalAlpha=.7;b.fill();b.globalAlpha=1;
    b.strokeStyle='rgba(255,255,255,.85)';b.lineWidth=.7;b.beginPath();b.moveTo(bx2,by2+W2*.45);b.lineTo(tx,ty);b.stroke();
    b.strokeStyle='rgba(40,20,80,.35)';b.lineWidth=.5;poly(b,[[bx2-W2,by2],[bx2,by2+W2*.45],[bx2+W2,by2],[tx,ty]]);b.stroke()})}
  else{const c0=p.h<.5?['#fff2b0','#ffd23f','#d49b00']:['#ffe3f0','#f9a8d4','#d0609a'];
   b.strokeStyle='#3f8f3a';b.lineWidth=1.1;b.beginPath();b.moveTo(x,y);b.quadraticCurveTo(x-1.5*s,y-3*s,x,y-7*s);b.stroke();
   b.fillStyle='#4f9a3f';b.beginPath();b.ellipse(x+2*s,y-3*s,2.4*s,1*s,-.5,0,7);b.fill();
   for(let a=0;a<5;a++){const t=a*1.26-.3,ppx=x+Math.cos(t)*2.4*s,ppy=y-7*s+Math.sin(t)*1.7*s;g=b.createRadialGradient(ppx-.5,ppy-.6,.1,ppx,ppy,2*s);g.addColorStop(0,c0[0]);g.addColorStop(.6,c0[1]);g.addColorStop(1,c0[2]);b.fillStyle=g;b.beginPath();b.ellipse(ppx,ppy,2*s,1.5*s,t,0,7);b.fill()}
   b.fillStyle='#b5651d';b.beginPath();b.arc(x,y-7*s,1.2*s,0,7);b.fill();b.fillStyle='rgba(255,255,255,.7)';b.beginPath();b.arc(x-.4,y-7.4*s,.45*s,0,7);b.fill()}}
 /* the entry cave */
 b.fillStyle='#5b5145';b.beginPath();b.roundRect?b.roundRect(-14,32,38,58,16):b.rect(-14,32,38,58);b.fill();g=b.createLinearGradient(0,32,0,90);g.addColorStop(0,'#9a8c78');g.addColorStop(1,'#6e6252');b.fillStyle=g;b.beginPath();b.roundRect?b.roundRect(-14,30,36,56,15):b.rect(-14,30,36,56);b.fill();
 b.fillStyle='#1b1328';b.beginPath();b.roundRect?b.roundRect(-10,44,26,36,11):b.rect(-10,44,26,36);b.fill();
 VIG=document.createElement('canvas');VIG.width=cv.width;VIG.height=cv.height;const v=VIG.getContext('2d');v.setTransform(DPR*SC,0,0,DPR*SC,0,0);
 g=v.createRadialGradient(BW/2,BH*.45,BH*.35,BW/2,BH*.5,BH*.78);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(10,25,20,.38)');v.fillStyle=g;v.fillRect(0,0,BW,BH);
 g=v.createLinearGradient(0,0,0,90);g.addColorStop(0,'rgba(255,250,220,.22)');g.addColorStop(1,'rgba(255,250,220,0)');v.fillStyle=g;v.fillRect(0,0,BW,90);
 return BG}
new (window.ResizeObserver||function(){this.observe=()=>{}})(refit).observe($('stage'));addEventListener('resize',refit);
/* universal indicator colors (Proton Swap!'s pH Lab) */
function universal(pH){const C=[[0,'#d93b3b'],[2,'#ee6a3a'],[4,'#f4a53b'],[5.5,'#f0d43c'],[7,'#5db85a'],[8.5,'#2fa6a0'],[10,'#3b6fd0'],[12,'#5b45b0'],[14,'#7a2f9a']];
 let i=0;while(i<C.length-2&&pH>C[i+1][0])i++;const [a,ca]=C[i],[b,cb]=C[i+1],t=Math.max(0,Math.min(1,(pH-a)/(b-a)));
 const mix=(x,y)=>Math.round(parseInt(x,16)+(parseInt(y,16)-parseInt(x,16))*t).toString(16).padStart(2,'0');
 return '#'+mix(ca.slice(1,3),cb.slice(1,3))+mix(ca.slice(3,5),cb.slice(3,5))+mix(ca.slice(5,7),cb.slice(5,7))}
/* 🎨 the beaker's indicator: universal, or one real indicator that changes color only over its own range */
const ICOL={red:'#d93b3b',yellow:'#f2d33c',blue:'#2f5fd0',pink:'#e0459a',colorless:'#d7e9f3',green:'#3fae5a',orange:'#f08a2c'};
/* the color halfway through the change (bromothymol blue is green at pH 7) */
const IMID={mo:'orange',bcg:'green',mr:'orange',btb:'green',pr:'orange'};
const mixHex=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)+(parseInt(b.slice(i,i+2),16)-parseInt(a.slice(i,i+2),16))*t).toString(16).padStart(2,'0')).join('');
function indColor(pH){const i=IND[S.ind];if(!i)return universal(pH);const x=Math.max(0,Math.min(1,(pH-i.lo)/(i.hi-i.lo))),t=x*x*(3-2*x),a=ICOL[i.ca],z=ICOL[i.cb],m=IMID[i.id]?ICOL[IMID[i.id]]:mixHex(a,z,.5);return t<.5?mixHex(a,m,t*2):mixHex(m,z,t*2-1)}   /* one color below the range, the other above, a smooth change inside it */
function indTip(){const e=$('indTip'),G=S.G;if(!e)return;const i=IND[S.ind];if(!i){e.innerHTML='🎨 Universal indicator: a different color for every pH.';return}const b=G&&G.band;
 let v='';if(b&&!S.def.titr){const over=Math.min(b[1],i.hi)-Math.max(b[0],i.lo);v=over>0.2?' ✓ It changes inside your band, so you’ll see the pH drift.':` ✗ Your band is ${b[0].toFixed(2)}–${b[1].toFixed(2)}: it stays ${b[1]<i.lo?i.ca:i.cb} the whole time, so you won’t see trouble coming.`}
 e.innerHTML=`🎨 <b>${i.name}</b>: ${i.ca} below pH ${i.lo.toFixed(1)}, ${i.cb} above ${i.hi.toFixed(1)}.${v}`}
function rr(x,y,w,h,r){cx.beginPath();cx.moveTo(x+r,y);cx.arcTo(x+w,y,x+w,y+h,r);cx.arcTo(x+w,y+h,x,y+h,r);cx.arcTo(x,y+h,x,y,r);cx.arcTo(x,y,x+w,y,r);cx.closePath()}
function flowPath(){cx.beginPath();PATH.slice(0,-1).concat([[180,415]]).forEach(([x,y],i)=>i?cx.lineTo(x,y):cx.moveTo(x,y))}
function tubePath(){cx.beginPath();PATH.forEach(([x,y],i)=>i?cx.lineTo(x,y):cx.moveTo(x,y))}
function draw(dt){dt=dt==null?1/60:dt;const G=S.G;if(!cv.width)return;const now=performance.now()/1000;cx.setTransform(1,0,0,1,0,0);cx.drawImage(bgLayer(),0,0);cx.setTransform(DPR*SC,0,0,DPR*SC,0,0);
 const shake=S.fx.shake>0&&!RM?Math.sin(now*60)*S.fx.shake*2.5:0;cx.save();cx.translate(shake,0);
 /* flowing liquid in the channel */
 cx.lineJoin='round';cx.lineCap='round';cx.save();cx.translate(0,7.4);flowPath();cx.strokeStyle='rgba(200,240,255,.55)';cx.lineWidth=2.2;cx.setLineDash([4,18]);cx.lineDashOffset=RM?0:-now*26;cx.stroke();
 flowPath();cx.strokeStyle='rgba(120,200,255,.35)';cx.lineWidth=5;cx.setLineDash([10,30]);cx.lineDashOffset=RM?0:-now*18;cx.stroke();cx.setLineDash([]);cx.restore();
 /* the swirling portal in the cave */
 {const g=cx.createRadialGradient(3,62,1,3,62,16);const p=.6+.4*Math.sin(now*3);g.addColorStop(0,`rgba(214,170,255,${.9*p})`);g.addColorStop(.5,'rgba(130,80,220,.45)');g.addColorStop(1,'rgba(40,20,80,0)');cx.fillStyle=g;cx.beginPath();cx.arc(3,62,16,0,7);cx.fill();
  if(!RM){cx.strokeStyle='rgba(230,210,255,.7)';cx.lineWidth=1.2;for(let i=0;i<3;i++){cx.beginPath();cx.arc(3,62,5+i*3.5,now*(2+i)+i*2,now*(2+i)+i*2+2.2);cx.stroke()}}}
 const ph=G?phNow(G):7,band=G&&G.band?G.band:[6,8];
 drawBeaker(ph,now);drawGauge(ph,band);
 if(!G){cx.restore();cx.setTransform(1,0,0,1,0,0);cx.drawImage(VIG,0,0);return}
 /* range of the chosen tower or the hint pad */
 const showR=S.sel!=null?S.sel:S.hintPad;if(showR!=null){const [px,py]=PADS[showR],pu=1+.03*Math.sin(now*4);cx.fillStyle='rgba(139,107,208,.16)';cx.strokeStyle='rgba(120,90,200,.85)';cx.lineWidth=2;cx.setLineDash([6,5]);cx.lineDashOffset=-now*12;ell(cx,px,py,RANGE*pu,RANGE*pu);cx.fill();cx.stroke();cx.setLineDash([])}
 /* empty plates that can be built on glow and show a floating + */
 PADS.forEach(([px,py],i)=>{if(G.towers[i])return;const can=G.builds>0&&S.def.kinds.length&&G.state!=='win'&&G.state!=='fail';if(!can)return;const glow=S.hintPad===i||S.def.learn,a=glow?(RM?.9:.55+.45*Math.sin(now*5)):.35;
  cx.strokeStyle=glow?`rgba(255,205,60,${a})`:`rgba(255,255,255,${a})`;cx.lineWidth=glow?3:2;cx.beginPath();hexPts(px,py,19).forEach(([x,y],k)=>k?cx.lineTo(x,y):cx.moveTo(x,y));cx.closePath();cx.stroke();
  const fy=py-10+(RM?0:Math.sin(now*3+i)*2);cx.fillStyle='rgba(30,40,50,.18)';ell(cx,px,py+1,6,2.5);cx.fill();cx.fillStyle=glow?'#ffcf3f':'#ffffff';cx.strokeStyle='rgba(60,70,80,.55)';cx.lineWidth=1;cx.beginPath();cx.arc(px,fy,7,0,7);cx.fill();cx.stroke();
  cx.fillStyle='#4f6476';cx.font='900 12px Inter,system-ui,sans-serif';cx.textAlign='center';cx.fillText('+',px,fy+4.2)});
 /* towers and creatures, back to front */
 const items=[];for(const p in G.towers)items.push([PADS[p][1]+6,()=>drawTower(+p,G.towers[p],now)]);
 for(const c of G.cr){if(c.dead)continue;const [x,y]=posAt(c.d);items.push([y,()=>drawCreature(c,x,y,now)])}
 items.sort((a,b)=>a[0]-b[0]).forEach(i=>i[1]());
 /* glowing shots, sparks, rings, floating words */
 cx.save();cx.globalCompositeOperation='lighter';
 S.fx.shots=(S.fx.shots||[]).filter(s=>{s.t+=dt;if(s.t>=s.dur){if(!s.hit){s.hit=1;pop(s.x1,s.y1,s.col,7);(S.fx.rings=S.fx.rings||[]).push({x:s.x1,y:s.y1,t:0,col:s.col})}return false}return true});
 for(const s of S.fx.shots){const k=s.t/s.dur,arc=Math.sin(k*Math.PI)*14,x=s.x0+(s.x1-s.x0)*k,y=s.y0+(s.y1-s.y0)*k-arc,k2=Math.max(0,k-.25),tx=s.x0+(s.x1-s.x0)*k2,ty=s.y0+(s.y1-s.y0)*k2-Math.sin(k2*Math.PI)*14;
  const tg=cx.createLinearGradient(tx,ty,x,y);tg.addColorStop(0,'rgba(255,255,255,0)');tg.addColorStop(1,s.col);cx.strokeStyle=tg;cx.lineWidth=3.5;cx.beginPath();cx.moveTo(tx,ty);cx.lineTo(x,y);cx.stroke();
  const g=cx.createRadialGradient(x,y,0,x,y,8);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.35,s.col);g.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=g;cx.beginPath();cx.arc(x,y,8,0,7);cx.fill()}
 S.fx.rings=(S.fx.rings||[]).filter(r=>(r.t+=dt)<.35);for(const r of S.fx.rings){cx.globalAlpha=1-r.t/.35;cx.strokeStyle=r.col;cx.lineWidth=2.5;ell(cx,r.x,r.y,4+r.t*50,(4+r.t*50)*.6);cx.stroke()}cx.globalAlpha=1;
 S.fx.parts=S.fx.parts.filter(p=>(p.t-=dt)>0);for(const p of S.fx.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=60*dt;cx.globalAlpha=Math.min(1,p.t*2);cx.fillStyle=p.col;cx.beginPath();cx.arc(p.x,p.y,p.r,0,7);cx.fill()}cx.globalAlpha=1;cx.restore();
 S.fx.floats=S.fx.floats.filter(f=>(f.t-=dt)>0);for(const f of S.fx.floats){cx.globalAlpha=Math.min(1,f.t*1.5);cx.font=`900 ${Math.max(12,11/SC|0)}px Inter,system-ui,sans-serif`;cx.textAlign='center';const fy=f.y-(1-(1-f.t)*(1-f.t))*26,tw=cx.measureText(f.s).width+12,th=Math.max(12,11/SC|0)+6,fx=Math.max(tw/2+2,Math.min(BW-tw/2-2,f.x));cx.fillStyle='rgba(255,255,255,.92)';cx.beginPath();if(cx.roundRect)cx.roundRect(fx-tw/2,fy-th+4,tw,th,th/2);else cx.rect(fx-tw/2,fy-th+4,tw,th);cx.fill();cx.lineWidth=1.5;cx.strokeStyle=f.col||'#22313b';cx.globalAlpha*=.6;cx.stroke();cx.globalAlpha=Math.min(1,f.t*1.5);cx.fillStyle=f.col||'#22313b';cx.fillText(f.s,fx,fy)}cx.globalAlpha=1;
 S.fx.beams=[];
 if(S.fx.shake>0)S.fx.shake=Math.max(0,S.fx.shake-dt*2);if(S.fx.ripple>0)S.fx.ripple=Math.max(0,S.fx.ripple-dt*1.2);
 cx.restore();cx.setTransform(1,0,0,1,0,0);cx.drawImage(VIG,0,0);cx.setTransform(DPR*SC,0,0,DPR*SC,0,0);
 /* wave banner: a ribbon that slides in, holds, and fades */
 /* danger glow: when the pH is in the outer fifth of the band during a wave, the board's edge pulses red (acidic) or blue (basic) */
 if(G&&G.state==='wave'&&G.band){const ph=phNow(G),b=G.band,w=b[1]-b[0],e=Math.min(ph-b[0],b[1]-ph)/w;if(e<.2){const k=(.2-Math.max(0,e))/.2,pl=RM?1:.75+.25*Math.sin(performance.now()/180),col=ph-b[0]<b[1]-ph?'230,57,70':'37,99,235';
  const gr=cx.createRadialGradient(BW/2,BH/2,Math.min(BW,BH)*.38,BW/2,BH/2,Math.max(BW,BH)*.62);gr.addColorStop(0,`rgba(${col},0)`);gr.addColorStop(1,`rgba(${col},${(.45*k*pl).toFixed(3)})`);cx.fillStyle=gr;cx.fillRect(0,0,BW,BH)}}
 const bn=S.fx.banner;if(bn&&(bn.t-=dt)>0){const k=bn.t>1.35?(1.6-bn.t)/.25:bn.t<.35?bn.t/.35:1,y=150,w=220*Math.min(1,k*1.2);cx.globalAlpha=Math.min(1,k);
  cx.save();cx.shadowColor='rgba(0,0,0,.35)';cx.shadowBlur=8;cx.shadowOffsetY=3;const g=cx.createLinearGradient(0,y-22,0,y+22);g.addColorStop(0,bn.c==='g'?'#33a866':'#5b47c9');g.addColorStop(1,bn.c==='g'?'#1d7a45':'#3a2a96');cx.fillStyle=g;
  cx.beginPath();cx.moveTo(BW/2-w/2-14,y-20);cx.lineTo(BW/2+w/2+14,y-20);cx.lineTo(BW/2+w/2,y);cx.lineTo(BW/2+w/2+14,y+20);cx.lineTo(BW/2-w/2-14,y+20);cx.lineTo(BW/2-w/2,y);cx.closePath();cx.fill();cx.restore();
  cx.strokeStyle='#f7c948';cx.lineWidth=2;cx.stroke();cx.fillStyle='#fff';cx.font='900 21px Inter,system-ui,sans-serif';cx.textAlign='center';cx.fillText(bn.s,BW/2,y+(bn.sub?2:7));
  if(bn.sub){cx.font='800 10px Inter,system-ui,sans-serif';cx.fillStyle='#ffe28a';cx.fillText(bn.sub,BW/2,y+15)}cx.globalAlpha=1}
 if(S.paused&&!S.ov&&G.state==='wave'){cx.fillStyle='#1d243077';cx.fillRect(0,0,BW,BH);cx.fillStyle='#fff';cx.font='900 26px Inter,system-ui,sans-serif';cx.textAlign='center';cx.fillText('Paused',BW/2,BH/2)}}
/* a thick glass beaker on the plaza: colored light pools on the stone, a back wall and rim behind the liquid, a liquid
   cylinder that is darker at its edges and toward the bottom, a lit surface with rings, the channel pouring in from the
   back, then the front glass: two outlines for the wall thickness, a rolled rim, highlight streaks and graduation marks */
function drawBeaker(ph,now){const bx=122,by=440,bw=116,bh=100,cxm=bx+bw/2,col=indColor(ph),rx=bw/2,ry=10,ri=rx-3.5,ryi=ry-1.2,bot=by+bh-12,wob=RM?0:Math.sin(now*3)*(.6+S.fx.ripple*3),
  G=S.G,rise=G&&G.B&&S.def?Math.max(0,Math.min(20,(G.B.V/(S.def.beaker.V||0.1)-1)*22)):0,liq=by+28-rise+wob;
 const body=(r,yy)=>{const e=ry*r/rx;cx.beginPath();cx.moveTo(cxm-r,yy);cx.lineTo(cxm-r,bot);cx.ellipse(cxm,bot,r,e,0,Math.PI,0,true);cx.lineTo(cxm+r,yy)};
 let g=cx.createRadialGradient(cxm+6,bot+9,4,cxm+6,bot+9,rx+16);g.addColorStop(0,'rgba(25,30,25,.45)');g.addColorStop(1,'rgba(25,30,25,0)');cx.fillStyle=g;ell(cx,cxm+6,bot+9,rx+16,15);cx.fill();
 cx.save();cx.globalCompositeOperation='lighter';g=cx.createRadialGradient(cxm-4,bot+12,2,cxm-4,bot+12,rx);g.addColorStop(0,col+'55');g.addColorStop(1,col+'00');cx.fillStyle=g;ell(cx,cxm-4,bot+12,rx+4,12);cx.fill();cx.restore();
 body(rx,by);cx.closePath();g=cx.createLinearGradient(bx,0,bx+bw,0);g.addColorStop(0,'rgba(205,222,238,.5)');g.addColorStop(.45,'rgba(245,250,255,.28)');g.addColorStop(1,'rgba(150,172,192,.55)');cx.fillStyle=g;cx.fill();
 cx.strokeStyle='rgba(95,115,135,.7)';cx.lineWidth=3.5;cx.beginPath();cx.ellipse(cxm,by,rx-1.5,ry,0,Math.PI,Math.PI*2);cx.stroke();
 cx.strokeStyle='rgba(255,255,255,.35)';cx.lineWidth=1;cx.beginPath();cx.ellipse(cxm,by+1.5,ri,ryi,0,Math.PI*1.05,Math.PI*1.95);cx.stroke();
 /* the stream from the channel */
 const sg=cx.createLinearGradient(cxm-7,0,cxm+7,0);sg.addColorStop(0,'rgba(40,110,170,.75)');sg.addColorStop(.4,'rgba(130,200,245,.85)');sg.addColorStop(1,'rgba(30,90,150,.75)');cx.fillStyle=sg;cx.fillRect(cxm-7,by-15,14,liq-by+15);
 if(!RM){cx.strokeStyle='rgba(230,248,255,.7)';cx.lineWidth=1.3;cx.setLineDash([3,7]);cx.lineDashOffset=-now*60;for(const dx of [-3.5,0,3]){cx.beginPath();cx.moveTo(cxm+dx,by-15);cx.lineTo(cxm+dx,liq);cx.stroke()}cx.setLineDash([])}
 /* liquid body */
 cx.save();body(ri,liq);cx.ellipse(cxm,liq,ri,ryi,0,0,Math.PI);cx.closePath();cx.clip();
 g=cx.createLinearGradient(cxm-ri,0,cxm+ri,0);g.addColorStop(0,shade(col,-.4));g.addColorStop(.28,shade(col,.18));g.addColorStop(.6,col);g.addColorStop(1,shade(col,-.5));cx.fillStyle=g;cx.globalAlpha=.94;cx.fillRect(cxm-rx,liq-ry,bw,bh);cx.globalAlpha=1;
 g=cx.createLinearGradient(0,liq,0,bot+ry);g.addColorStop(0,'rgba(255,255,255,.08)');g.addColorStop(1,'rgba(0,10,20,.28)');cx.fillStyle=g;cx.fillRect(cxm-rx,liq-ry,bw,bh);
 g=cx.createLinearGradient(cxm-ri*.62,0,cxm-ri*.3,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.16)');g.addColorStop(1,'rgba(255,255,255,0)');cx.fillStyle=g;cx.fillRect(cxm-ri,liq,ri,bh);
 if(!RM){cx.fillStyle='rgba(255,255,255,.6)';for(let i=0;i<9;i++){const span=bot-liq-4,t=(now*(12+i*3)+i*23)%span,x=cxm-ri+10+((i*29)%(2*ri-20))+Math.sin(now*2+i)*2;cx.beginPath();cx.arc(x,bot-t,1+(i%3)*.6,0,7);cx.fill()}}
 if(ui.cb)liquidPattern(colorName(ph),cxm-rx,liq-ry,bw,bh);
 cx.restore();
 /* lit surface with rings spreading from the stream */
 g=cx.createRadialGradient(cxm-ri*.35,liq-2,2,cxm,liq,ri);g.addColorStop(0,shade(col,.55));g.addColorStop(1,shade(col,.12));cx.fillStyle=g;ell(cx,cxm,liq,ri,ryi);cx.fill();
 cx.save();ell(cx,cxm,liq,ri,ryi);cx.clip();const rings=RM?1:3;for(let k=0;k<rings;k++){const t=RM?.5:((now*.7+k/rings)%1),r0=8+t*(ri-8);cx.strokeStyle=`rgba(255,255,255,${(1-t)*(.35+S.fx.ripple*.5)})`;cx.lineWidth=1.2;ell(cx,cxm,liq,r0,r0*ryi/ri);cx.stroke()}
 cx.fillStyle='rgba(255,255,255,.75)';for(let k=0;k<5;k++){const a=k*1.26+now*2;cx.beginPath();cx.arc(cxm+Math.cos(a)*6,liq+Math.sin(a)*2,1.4,0,7);cx.fill()}cx.restore();
 cx.strokeStyle=shade(col,.7);cx.lineWidth=1.1;ell(cx,cxm,liq,ri,ryi);cx.stroke();
 /* front glass */
 body(rx,by);cx.strokeStyle='#5f7486';cx.lineWidth=2.4;cx.stroke();body(ri,by+2);cx.strokeStyle='rgba(255,255,255,.4)';cx.lineWidth=1;cx.stroke();
 cx.strokeStyle='rgba(255,255,255,.55)';cx.lineWidth=2.2;cx.beginPath();cx.ellipse(cxm,bot+1.5,rx-2.5,ry-1,0,Math.PI*.15,Math.PI*.85);cx.stroke();
 g=cx.createLinearGradient(bx+3,0,bx+24,0);g.addColorStop(0,'rgba(255,255,255,.8)');g.addColorStop(1,'rgba(255,255,255,0)');cx.fillStyle=g;cx.fillRect(bx+5,by+8,16,bh-26);
 cx.fillStyle='rgba(255,255,255,.45)';cx.fillRect(bx+bw-12,by+12,3,bh-34);
 cx.strokeStyle='rgba(80,100,120,.55)';cx.lineWidth=1;for(let i=1;i<4;i++){const y=bot-i*17;cx.beginPath();cx.ellipse(cxm,y,rx-1,ry,0,Math.PI*.2,Math.PI*.36);cx.stroke()}
 g=cx.createLinearGradient(0,by-ry,0,by+ry);g.addColorStop(0,'#eef5fb');g.addColorStop(1,'#93a8ba');cx.strokeStyle=g;cx.lineWidth=4.5;cx.beginPath();cx.ellipse(cxm,by,rx-1.5,ry,0,0,Math.PI);cx.stroke();
 cx.strokeStyle='rgba(255,255,255,.9)';cx.lineWidth=1.1;cx.beginPath();cx.ellipse(cxm,by-.8,rx-2,ry-.6,0,Math.PI*.15,Math.PI*.6);cx.stroke();
 cx.save();cx.shadowColor='rgba(0,0,0,.3)';cx.shadowBlur=5;cx.shadowOffsetY=2;cx.fillStyle='rgba(255,255,255,.93)';rr(cxm-44,by+44,88,42,10);cx.fill();cx.restore();
 cx.fillStyle='#22313b';cx.textAlign='center';cx.font='900 19px Inter,system-ui,sans-serif';cx.fillText('pH '+ph.toFixed(2),cxm,by+64);const cn=colorName(ph);cx.font=`800 ${cn.length>13?9:10.5}px Inter,system-ui,sans-serif`;cx.fillStyle='#4a5a66';cx.fillText('🎨 '+cn,cxm,by+79)}
/* the pH gauge: a brass-framed glass column on a stone plinth. Inside, the indicator colors around the band; the band is
   held by two brass clamps, and a brass pointer with a shadow shows the beaker's pH */
function drawGauge(ph,band){const w=Math.max(1.2,(band[1]-band[0])),g0=band[0]-w,g1=band[1]+w,gx=28,gy=432,gh=104,cxg=gx+8,Y=p=>gy+gh-(Math.max(g0,Math.min(g1,p))-g0)/(g1-g0)*gh;
 const key='g'+band.join(),G2=SPR[key]||(SPR[key]=bake(0,408,112,152,()=>gaugeBase(band,w,g0,g1,gx,gy,gh,cxg,Y)));put(G2);let g;
 const ny=Y(ph),out=ph<band[0]||ph>band[1];cx.save();cx.shadowColor='rgba(0,0,0,.4)';cx.shadowBlur=3;cx.shadowOffsetX=1.5;cx.shadowOffsetY=2;
 g=cx.createLinearGradient(0,ny-6,0,ny+6);g.addColorStop(0,out?'#ff9a90':'#fff0b8');g.addColorStop(.5,out?'#d9443a':'#d3a443');g.addColorStop(1,out?'#8a1f18':'#6b4c1a');cx.fillStyle=g;
 cx.beginPath();cx.moveTo(gx+1,ny);cx.lineTo(gx-10,ny-6.5);cx.lineTo(gx-8,ny);cx.lineTo(gx-10,ny+6.5);cx.closePath();cx.fill();cx.restore();
 cx.strokeStyle='rgba(255,255,255,.95)';cx.lineWidth=1.4;cx.beginPath();cx.moveTo(gx,ny);cx.lineTo(gx+16,ny);cx.stroke();cx.strokeStyle='rgba(0,0,0,.45)';cx.lineWidth=.8;cx.beginPath();cx.moveTo(gx,ny+1.2);cx.lineTo(gx+16,ny+1.2);cx.stroke()}
function gaugeBase(band,w,g0,g1,gx,gy,gh,cxg,Y){
 let g=cx.createRadialGradient(cxg+5,gy+gh+12,2,cxg+5,gy+gh+12,26);g.addColorStop(0,'rgba(30,25,15,.45)');g.addColorStop(1,'rgba(30,25,15,0)');cx.fillStyle=g;ell(cx,cxg+5,gy+gh+12,26,8);cx.fill();
 cyl(cxg,gy+gh+4,15,5,6,'#9c9180','#d6cdb9');
 const brass=(x0,x1)=>{const b2=cx.createLinearGradient(x0,0,x1,0);b2.addColorStop(0,'#6b4c1a');b2.addColorStop(.25,'#e9c873');b2.addColorStop(.55,'#b98a37');b2.addColorStop(1,'#5a3f14');return b2};
 cx.save();cx.shadowColor='rgba(40,30,10,.4)';cx.shadowBlur=6;cx.shadowOffsetX=3;cx.shadowOffsetY=2;cx.fillStyle=brass(gx-6,gx+22);rr(gx-6,gy-10,28,gh+16,8);cx.fill();cx.restore();
 cx.strokeStyle='rgba(255,240,200,.6)';cx.lineWidth=1;rr(gx-5.5,gy-9.5,27,gh+15,7.5);cx.stroke();
 cx.fillStyle='#2c2416';rr(gx-1.5,gy-1.5,19,gh+3,5);cx.fill();
 cx.save();rr(gx,gy,16,gh,4);cx.clip();for(let i=0;i<gh;i+=2){cx.fillStyle=universal(g0+(gh-i)/gh*(g1-g0));cx.fillRect(gx,gy+i,16,2.2)}
 g=cx.createLinearGradient(gx,0,gx+16,0);g.addColorStop(0,'rgba(0,0,0,.35)');g.addColorStop(.25,'rgba(255,255,255,.35)');g.addColorStop(.45,'rgba(255,255,255,.05)');g.addColorStop(1,'rgba(0,0,0,.4)');cx.fillStyle=g;cx.fillRect(gx,gy,16,gh);
 cx.fillStyle='rgba(255,255,255,.8)';cx.fillRect(gx+3.5,gy+3,1.6,gh-6);
 cx.fillStyle='rgba(255,255,255,.14)';cx.fillRect(gx,Y(band[1]),16,Y(band[0])-Y(band[1]));
 cx.strokeStyle='rgba(20,20,20,.45)';cx.lineWidth=.8;for(let v=Math.ceil(g0*2)/2;v<=g1;v+=.5){const y=Y(v);cx.beginPath();cx.moveTo(gx+11,y);cx.lineTo(gx+16,y);cx.stroke()}cx.restore();
 g=cx.createLinearGradient(0,gy-12,0,gy-2);g.addColorStop(0,'#fff3c4');g.addColorStop(1,'#a77a2a');cx.fillStyle=g;ell(cx,cxg,gy-9,13,3.5);cx.fill();
 cx.fillStyle='#4a3510';cx.font='900 8.5px Inter,system-ui,sans-serif';cx.textAlign='center';cx.fillText('pH',cxg,gy-2.5);
 const clamp=y=>{const c2=cx.createLinearGradient(0,y-2.4,0,y+2.4);c2.addColorStop(0,'#fff0b8');c2.addColorStop(.5,'#d3a443');c2.addColorStop(1,'#6b4c1a');cx.fillStyle=c2;cx.save();cx.shadowColor='rgba(0,0,0,.35)';cx.shadowBlur=2;cx.shadowOffsetY=1.5;rr(gx-4,y-2.4,24,4.8,2);cx.fill();cx.restore()};
 clamp(Y(band[1]));clamp(Y(band[0]));
 const bf=Math.max(9.5,10.5/SC);cx.font=`800 ${bf}px Inter,system-ui,sans-serif`;cx.textAlign='left';[band[1],band[0]].forEach(v=>{const t=v.toFixed(2),ty=Y(v),tw=cx.measureText(t).width+8;cx.save();cx.shadowColor='rgba(0,0,0,.25)';cx.shadowBlur=3;cx.shadowOffsetY=1.5;cx.fillStyle='rgba(255,255,255,.95)';rr(gx+23,ty-bf*.72,tw,bf+3.5,5);cx.fill();cx.restore();cx.fillStyle='#22313b';cx.fillText(t,gx+27,ty+3.4)})}
/* a stone drum seen from above-left: lit side band, darker right side, lighter top */
function cyl(x,yT,rx,ry,h,side,top,edge){const g=cx.createLinearGradient(x-rx,0,x+rx,0);g.addColorStop(0,shade(side,.12));g.addColorStop(.3,shade(side,.32));g.addColorStop(.75,shade(side,-.18));g.addColorStop(1,shade(side,-.42));
 cx.fillStyle=g;cx.beginPath();cx.moveTo(x-rx,yT);cx.lineTo(x-rx,yT+h);cx.ellipse(x,yT+h,rx,ry,0,Math.PI,0,true);cx.lineTo(x+rx,yT);cx.closePath();cx.fill();
 const t=cx.createLinearGradient(x-rx,yT-ry,x+rx*.6,yT+ry);t.addColorStop(0,shade(top,.3));t.addColorStop(1,shade(top,-.12));cx.fillStyle=t;ell(cx,x,yT,rx,ry);cx.fill();
 cx.strokeStyle=edge||'rgba(255,255,255,.55)';cx.lineWidth=.9;cx.beginPath();cx.ellipse(x,yT,rx-.5,ry-.4,0,Math.PI*.95,Math.PI*1.9);cx.stroke()}
/* a shaded sphere: key light top-left, shade at the bottom-right, blue bounce light from the water, a sharp highlight */
function sph(x,y,r,hi,mid,lo){if(cx===cx0){const k='s'+r+hi+mid+lo,s=SPR[k]||(SPR[k]=bake(-r-1,-r-1,2*r+2,2*r+2,()=>sph0(0,0,r,hi,mid,lo)));cx.drawImage(s,x+s.bx,y+s.by,s.bw,s.bh);return}sph0(x,y,r,hi,mid,lo)}
function sph0(x,y,r,hi,mid,lo){let g=cx.createRadialGradient(x-r*.35,y-r*.42,r*.05,x-r*.1,y-r*.1,r*1.08);g.addColorStop(0,hi);g.addColorStop(.5,mid);g.addColorStop(1,lo);cx.fillStyle=g;cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();
 g=cx.createRadialGradient(x-r*.25,y-r*.3,r*.55,x,y,r);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(10,20,40,.3)');cx.fillStyle=g;cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();
 cx.strokeStyle='rgba(170,225,255,.6)';cx.lineWidth=Math.max(1,r*.13);cx.beginPath();cx.arc(x,y,r-cx.lineWidth/2,Math.PI*.18,Math.PI*.78);cx.stroke();
 cx.fillStyle='rgba(255,255,255,.45)';cx.beginPath();cx.ellipse(x-r*.32,y-r*.4,r*.42,r*.26,-.6,0,7);cx.fill();
 cx.fillStyle='rgba(255,255,255,.95)';cx.beginPath();cx.ellipse(x-r*.38,y-r*.48,r*.16,r*.1,-.6,0,7);cx.fill()}
/* a tower: a two-tier stone pedestal (the top tier wears the tower's color), a glass flask with real volume (back wall, liquid
   with a curved surface, bubbles, front glass highlights), and a capped nozzle that turns to its last target */
function drawTower(i,T,now){const [px,py]=PADS[i],K=KIND[T.kind],lv=T.lv||0;cx.save();{const s=(1+T.fx*.1)*(1+.07*lv);if(s!==1){cx.translate(px,py+6);cx.scale(s,s);cx.translate(-px,-py-6)}}
 let g=cx.createRadialGradient(px+4,py+9,2,px+4,py+9,24);g.addColorStop(0,'rgba(15,30,15,.45)');g.addColorStop(1,'rgba(15,30,15,0)');cx.fillStyle=g;ell(cx,px+4,py+9,26,11);cx.fill();
 cyl(px,py,18,7,6,'#a59c8b','#d8d0bf');
 cx.strokeStyle='rgba(60,50,40,.35)';cx.lineWidth=.8;for(const a of [.45,1.15,1.95,2.65]){const sx=px+18*Math.cos(a),sy=py+7*Math.sin(a);cx.beginPath();cx.moveTo(sx,sy);cx.lineTo(sx,sy+6);cx.stroke()}
 cyl(px,py-4,14,5.4,4,shade(K.col,-.1),'#e6dfd0','rgba(255,255,255,.7)');
 if(lv){cx.strokeStyle='#e9b824';cx.lineWidth=1.6;cx.beginPath();cx.ellipse(px,py,14,5.4,0,.1,Math.PI-.1);cx.stroke();
  for(let k=0;k<lv;k++){const sx=px+(k-(lv-1)/2)*7,sy=py+3.2;const g2=cx.createRadialGradient(sx-.7,sy-.8,.2,sx,sy,2.6);g2.addColorStop(0,'#fff6c2');g2.addColorStop(.6,'#f2c230');g2.addColorStop(1,'#9c6f00');cx.fillStyle=g2;cx.beginPath();cx.moveTo(sx,sy-2.8);cx.lineTo(sx+2.4,sy);cx.lineTo(sx,sy+2.8);cx.lineTo(sx-2.4,sy);cx.closePath();cx.fill()}}
 const tot=T.cap,fa=T.ha/tot,fb=T.a/tot;cx.lineCap='round';cx.strokeStyle='rgba(60,50,40,.35)';cx.lineWidth=3.6;ell(cx,px,py-4,11,4.1);cx.stroke();cx.lineWidth=2.6;
 if(fa>0){cx.strokeStyle=LQ.la;cx.beginPath();cx.ellipse(px,py-4,11,4.1,0,Math.PI*.5,Math.PI*.5+fa*Math.PI*2);cx.stroke()}
 if(fb>0){cx.strokeStyle=LQ.lb;cx.lineCap='butt';cx.setLineDash([2.4,1.5]);cx.beginPath();cx.ellipse(px,py-4,11,4.1,0,Math.PI*.5+fa*Math.PI*2,Math.PI*.5+(fa+fb)*Math.PI*2);cx.stroke();cx.setLineDash([])}cx.lineCap='butt';
 const top=py-38,nk=top+11,bot=py-8,W=14,nw=4.5,wAt=y=>y<nk?nw:nw+(W-nw)*(y-nk)/(bot-nk);
 const fl=()=>{cx.beginPath();cx.moveTo(px-nw,top);cx.lineTo(px-nw,nk);cx.lineTo(px-W,bot);cx.ellipse(px,bot,W,4.4,0,Math.PI,0,true);cx.lineTo(px+nw,nk);cx.lineTo(px+nw,top);cx.closePath()};
 fl();g=cx.createLinearGradient(px-W,0,px+W,0);g.addColorStop(0,'rgba(200,220,235,.55)');g.addColorStop(.5,'rgba(240,248,255,.35)');g.addColorStop(1,'rgba(150,175,195,.6)');cx.fillStyle=g;cx.fill();
 cx.save();fl();cx.clip();cx.strokeStyle='rgba(90,110,130,.35)';cx.lineWidth=1;cx.beginPath();cx.ellipse(px,bot,W-1.5,3.8,0,Math.PI,0);cx.stroke();
 const span=bot+4-(nk+2),lv1=bot+4-span*fa,lv2=bot+4-span*(fa+fb);
 const liq=(y0,y1,col)=>{if(y1-y0<.3)return;const lg=cx.createLinearGradient(px-W,0,px+W,0);lg.addColorStop(0,shade(col,-.28));lg.addColorStop(.32,shade(col,.22));lg.addColorStop(.7,col);lg.addColorStop(1,shade(col,-.45));cx.fillStyle=lg;cx.fillRect(px-W-1,y0,2*W+2,y1-y0+.5)};
 liq(lv1,bot+6,LQ.la);liq(lv2,lv1,LQ.lb);
 if(fa>0&&fb>0){const w=wAt(lv1);cx.strokeStyle='rgba(255,255,255,.35)';cx.lineWidth=.8;cx.beginPath();cx.ellipse(px,lv1,w-.5,w*.3,0,0,Math.PI);cx.stroke()}
 if(fa+fb>.02){const w=wAt(lv2),sc=fb>0?LQ.lb:LQ.la;cx.fillStyle=shade(sc,.4);ell(cx,px,lv2,w-.4,Math.max(.8,w*.3));cx.fill();cx.strokeStyle=shade(sc,.65);cx.lineWidth=.7;cx.stroke();
  if(!RM)for(let b=0;b<3;b++){const t=((now*.6+b*.37+i*.11)%1),by=bot+2-t*(bot+2-lv2),bx=px-6+b*6+Math.sin(now*3+b)*1.2;if(by>lv2+2){cx.fillStyle='rgba(255,255,255,.55)';cx.beginPath();cx.arc(bx,by,.9+b*.3,0,7);cx.fill()}}}
 cx.restore();
 cx.strokeStyle='rgba(255,255,255,.85)';cx.lineWidth=2;cx.lineCap='round';cx.beginPath();cx.moveTo(px-nw+1.6,top+3);cx.lineTo(px-nw+1.6,nk+1);cx.lineTo(px-W+4,bot-2);cx.stroke();
 cx.strokeStyle='rgba(255,255,255,.5)';cx.lineWidth=1.2;cx.beginPath();cx.moveTo(px+W-4.5,bot-4);cx.lineTo(px+W-6.5,bot-9);cx.stroke();cx.lineCap='butt';
 fl();cx.strokeStyle=shade(K.dark,-.1);cx.lineWidth=1.8;cx.stroke();
 cx.strokeStyle='rgba(255,255,255,.75)';cx.lineWidth=1.2;ell(cx,px,top,nw+1,1.6);cx.stroke();
 const ang=T.aim!=null?T.aim:-Math.PI/2;cx.save();cx.translate(px,top-5);cx.rotate(ang+Math.PI/2);g=cx.createLinearGradient(-2.6,0,2.6,0);g.addColorStop(0,shade(K.col,.3));g.addColorStop(1,shade(K.col,-.45));cx.fillStyle=g;cx.fillRect(-2.6,-10,5.2,9);cx.fillStyle=shade(K.col,-.55);ell(cx,0,-10,2.6,1.2);cx.fill();cx.restore();
 cyl(px,top-6,7,2.6,6,K.col,shade(K.col,.2),'rgba(255,255,255,.75)');
 if(T.fx>.5){cx.save();cx.globalCompositeOperation='lighter';const fg=cx.createRadialGradient(px,top-8,0,px,top-8,13);fg.addColorStop(0,'rgba(255,255,255,.9)');fg.addColorStop(1,'rgba(255,255,255,0)');cx.fillStyle=fg;cx.beginPath();cx.arc(px,top-8,13,0,7);cx.fill();cx.restore()}
 const lab=T.pair&&PAIR[T.pair]?(T.kind==='base'?PAIR[T.pair].base:T.kind==='acid'?PAIR[T.pair].acid:'⇄ '+PAIR[T.pair].acid):K.icon;const lf=Math.max(9,10.5/SC);cx.font=`800 ${lf}px Inter,system-ui,sans-serif`;cx.textAlign='center';
 const tw=cx.measureText(lab).width+10;cx.fillStyle='rgba(255,255,255,.94)';rr(px-tw/2,py+11,tw,lf+4,6);cx.fill();cx.strokeStyle=K.col;cx.lineWidth=1.2;cx.stroke();cx.fillStyle=K.dark;cx.fillText(lab,px,py+13+lf*.85);
 if((T.kind!=='base'&&T.ha<1)||(T.kind!=='acid'&&T.a<1)){const t=T.ha<1?'no HA':'no A⁻';cx.font=`900 ${Math.max(10,11.5/SC)}px Inter,system-ui,sans-serif`;cx.lineWidth=3;cx.strokeStyle='#fff';cx.strokeText(t,px,top-14);cx.fillStyle='#d9443a';cx.fillText(t,px,top-14)}
 cx.restore()}
/* creatures hover over the liquid: they bob, squash a little, cast a shadow that shrinks as they rise, and look where they are going */
function drawCreature(c,x,y0,now){const ph=now*6+c.wob*6,lift=RM?0:Math.sin(ph),h=7+lift*2,y=y0-h,sq=RM?1:1+Math.cos(ph)*.05;
 const [nx,ny]=posAt(c.d+4),dl=Math.hypot(nx-x,ny-y0)||1,lx=(nx-x)/dl,ly=(ny-y0)/dl;
 const sh=r=>{const k=1-lift*.12,key='h'+r,s=SPR[key]||(SPR[key]=bake(-r,-r*.4,2*r,r*.8,()=>{const g=cx.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'rgba(5,25,50,.45)');g.addColorStop(1,'rgba(5,25,50,0)');cx.fillStyle=g;ell(cx,0,0,r,r*.4);cx.fill()}));cx.drawImage(s,x+2-r*k,y0+3-r*.4*k,2*r*k,r*.8*k)};
 const body=(r,a,b,c2,fn)=>{cx.save();cx.translate(x,y+r);cx.scale(1/sq,sq);cx.translate(-x,-y-r);sph(x,y,r,a,b,c2);if(fn)fn(r);cx.restore()};
 const eyes=(r,mouth)=>{const ex=r*.33,ey=y-r*.1,er=r*.24;for(const s of [-1,1]){const g=cx.createRadialGradient(x+s*ex-er*.3,ey-er*.4,0,x+s*ex,ey,er);g.addColorStop(0,'#fff');g.addColorStop(1,'#d6dde6');cx.fillStyle=g;cx.beginPath();cx.arc(x+s*ex,ey,er,0,7);cx.fill();
   cx.fillStyle='#1d2430';cx.beginPath();cx.arc(x+s*ex+lx*er*.45,ey+ly*er*.45,er*.5,0,7);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.arc(x+s*ex+lx*er*.45-er*.2,ey+ly*er*.45-er*.22,er*.18,0,7);cx.fill()}
  if(mouth){cx.strokeStyle='rgba(255,255,255,.95)';cx.lineWidth=r*.17;cx.lineCap='round';cx.beginPath();cx.moveTo(x-r*.27,y+r*.45);cx.lineTo(x+r*.27,y+r*.45);if(mouth==='+'){cx.moveTo(x,y+r*.18);cx.lineTo(x,y+r*.72)}cx.stroke();cx.lineCap='butt'}};
 const tag=(t,r,col,stroke)=>{cx.font=`900 ${Math.round(r*.78)}px Inter,system-ui,sans-serif`;cx.textAlign='center';if(stroke){cx.lineWidth=3;cx.strokeStyle=stroke;cx.strokeText(t,x,y+r*.3)}cx.fillStyle=col;cx.fillText(t,x,y+r*.3)};
 if(c.k==='Na'||c.k==='Cl'){sh(10);body(8.5,'#ffffff','#c3cbd3','#7d8791',r=>tag(c.k==='Na'?'Na⁺':'Cl⁻',r*.9,'#3e4a55'));return}
 if(c.k==='W'){sh(12);cx.save();cx.globalAlpha=.6;body(10.5,'#fff6ea','#f2c08e','#c47f3e');cx.restore();
  sph(x,y+1,5,'#ffd6a8','#e98d3a','#a8561a');cx.fillStyle='rgba(255,255,255,.7)';cx.beginPath();cx.arc(x,y,10.5,Math.PI*1.1,Math.PI*1.45);cx.lineWidth=1.2;cx.strokeStyle='rgba(255,255,255,.8)';cx.stroke();
  cx.font=`900 ${Math.max(6.5,8/SC)}px Inter,system-ui,sans-serif`;cx.textAlign='center';cx.lineWidth=2.4;cx.strokeStyle='rgba(255,255,255,.9)';cx.strokeText('HA',x,y-6);cx.fillStyle='#7a400c';cx.fillText('HA',x,y-6);return}
 if(c.k==='B'){sh(12);cx.save();cx.globalAlpha=.6;body(10.5,'#eef8ff','#9cc9ef','#4f86b8');cx.restore();
  sph(x,y+1,5,'#d9ecff','#5a9be0','#25588f');cx.lineWidth=1.2;cx.strokeStyle='rgba(255,255,255,.8)';cx.beginPath();cx.arc(x,y,10.5,Math.PI*1.1,Math.PI*1.45);cx.stroke();
  cx.font=`900 ${Math.max(6.5,8/SC)}px Inter,system-ui,sans-serif`;cx.textAlign='center';cx.lineWidth=2.4;cx.strokeStyle='rgba(255,255,255,.9)';cx.strokeText('NH₃',x,y-6);cx.fillStyle='#1d4f86';cx.fillText('NH₃',x,y-6);return}
 if(c.k==='D'){sh(9);const r=7,top=y-r*1.6;cx.beginPath();cx.moveTo(x,top);cx.bezierCurveTo(x+r*.9,y-r*.6,x+r,y+r*.1,x+r,y+r*.45);cx.arc(x,y+r*.45,r,0,Math.PI);cx.bezierCurveTo(x-r,y+r*.1,x-r*.9,y-r*.6,x,top);cx.closePath();
  const g=cx.createRadialGradient(x-r*.35,y,r*.1,x,y+r*.3,r*1.3);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.5,'rgba(150,215,250,.88)');g.addColorStop(1,'rgba(55,135,205,.92)');cx.fillStyle=g;cx.fill();cx.strokeStyle='rgba(40,100,160,.75)';cx.lineWidth=1;cx.stroke();
  cx.fillStyle='rgba(255,255,255,.9)';ell(cx,x-r*.38,y-r*.05,r*.2,r*.38);cx.fill();
  cx.font=`900 ${Math.max(6.5,7.5/SC)}px Inter,system-ui,sans-serif`;cx.textAlign='center';cx.lineWidth=2.4;cx.strokeStyle='rgba(255,255,255,.9)';cx.strokeText('H₂O',x,y+r*2.35);cx.fillStyle='#1d5a8c';cx.fillText('H₂O',x,y+r*2.35);return}
 if(c.k==='X'){const R=12+Math.min(10,c.n*1.1);sh(R*1.2);const ring=(front)=>{cx.strokeStyle=front?'rgba(160,205,255,.95)':'rgba(90,140,210,.6)';cx.lineWidth=2.4;cx.beginPath();cx.ellipse(x,y+1,R*1.55,R*.42,-.18,front?0:Math.PI,front?Math.PI:Math.PI*2);cx.stroke()};
  const minis=[];if(!RM)for(let i=0;i<4;i++){const a=now*2.2+i*1.571;minis.push([Math.sin(a),x+Math.cos(a)*R*1.55,y+1+Math.sin(a)*R*.42-Math.cos(a)*R*.28])}
  ring(false);minis.filter(m=>m[0]<0).forEach(m=>sph(m[1],m[2],2.8,'#d4e8ff','#4f8fe0','#1f4f94'));
  body(R,'#cfe4ff','#2f6fc7','#0f2f63',r=>{eyes(r);cx.strokeStyle='#0d2550';cx.lineWidth=r*.1;cx.lineCap='round';cx.beginPath();cx.moveTo(x-r*.5,y-r*.42);cx.lineTo(x-r*.15,y-r*.3);cx.moveTo(x+r*.5,y-r*.42);cx.lineTo(x+r*.15,y-r*.3);cx.stroke();cx.lineCap='butt'});
  ring(true);minis.filter(m=>m[0]>=0).forEach(m=>sph(m[1],m[2],2.8,'#d4e8ff','#4f8fe0','#1f4f94'));
  cx.font='900 10px Inter,system-ui,sans-serif';cx.textAlign='center';cx.lineWidth=3;cx.strokeStyle='rgba(10,30,70,.85)';cx.strokeText(c.n+' OH⁻',x,y+R*.75);cx.fillStyle='#fff';cx.fillText(c.n+' OH⁻',x,y+R*.75);return}
 const H=c.k==='H';sh(13);body(11,H?'#ffd0c8':'#d6e8ff',H?'#e0483f':'#3b7fd9',H?'#7d1d18':'#173f7c',r=>eyes(r,H?'+':'-'))}
function pop(x,y,col,n){if(RM||S.lite)return;for(let i=0;i<(n||8);i++){const a=Math.random()*6.28,v=30+Math.random()*60;S.fx.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,r:1.5+Math.random()*2,col,t:.5+Math.random()*.3})}}

/* ---------- loop ---------- */
function loop(ts){requestAnimationFrame(loop);if(document.hidden){S.last=ts;return}const G=S.G;let dt=Math.min(.05,(ts-(S.last||ts))/1000);S.last=ts;
 if(S.lite)S.fx.shake=0;else if(ui.liteAuto!==0&&!PROJ&&G&&G.state==='wave'&&!S.paused&&!S.ov&&!S.off){const P=S.perf=S.perf||{n:0,t:0};P.n++;P.t+=dt;if(P.n>=90){if(P.t/P.n>1/28)setLite(true,true);S.perf={n:0,t:0}}}
 if(G&&G.state!=='wave'&&S.mmsg===FF_MSG)ffNote(G,false);if(G&&G.state==='wave'&&!S.paused&&!S.ov&&!document.hidden){const ff=ffHopeless(G);ffNote(G,ff);let t=dt*(ff?FF_RATE:S.fast?2:1);while(t>0){const h=Math.min(.025,t);t-=h;onEvents(step(G,h));if(G.state!=='wave')break}hudLive()}
 for(const p in (G&&G.towers)||{})if(G.towers[p].fx>0)G.towers[p].fx=Math.max(0,G.towers[p].fx-dt*4);
 S.acc=(S.acc||0)+dt;if((S.ov||S.off)&&S.acc<.08)return;draw(S.acc);S.acc=0}
if(window.IntersectionObserver)new IntersectionObserver(es=>{const v=es[0].isIntersecting;S.off=!v;if(!v&&S.G&&S.G.state==='wave'&&!S.paused&&!S.ov){S.paused=true;hud();toast('⏸ Paused: the board scrolled away.')}},{threshold:.25}).observe($('stage'));
function onEvents(ev){const G=S.G;for(const e of ev){
 if(e.k==='catch'){const [px,py]=PADS[e.pad],[x,y]=posAt(e.c.d),p=PAIR[e.T.pair]||PAIR.acetic,H=e.c.k==='H'||e.c.k==='W';(S.fx.shots=S.fx.shots||[]).push({x0:px,y0:py-40,x1:x,y1:y-3,t:0,dur:.16,col:H?LQ.sb:LQ.sa});e.T.aim=Math.atan2(y-(py-36),x-px);e.T.fx=1;
  S.fx.floats.push({x,y:y-10,s:H?'A⁻ → HA':'HA → A⁻',t:.8,col:H?KIND.base.dark:KIND.acid.dark});sfx('catch');J.catches++;
  const key=e.pad+e.c.k;if(!S.logN[key]){S.logN[key]=1;if(e.c.k==='B')log(`🟠 ${p.acid} caught a weak base: ${p.acid} + NH₃ → ${p.base} + NH₄⁺`);else if(e.c.k==='W')log(`🟢 ${p.base} caught a weak acid: ${p.base} + CH₃COOH → ${p.acid} + CH₃COO⁻`);else if(e.c.k==='X')log(`🟠 ${p.acid} chipped the boss: ${p.acid} + OH⁻ → ${p.base} + H₂O (${e.c.n} OH⁻ left in it)`);else log(H?`🟢 ${p.base} caught H₃O⁺: ${p.base} + H₃O⁺ → ${p.acid} + H₂O`:`🟠 ${p.acid} caught OH⁻: ${p.acid} + OH⁻ → ${p.base} + H₂O`)}}
 else if(e.k==='leak'&&S.def.sandbox){S.fx.ripple=1;drawCurve();sbRead()}
 else if(e.k==='leak'){S.fx.shake=1;S.fx.ripple=1;sfx('leak');const H=e.c.k==='H'||e.c.k==='W';drawCurve();
  log(`${e.c.k==='B'?'🩵 A weak base, NH₃ (¼ OH⁻),':e.c.k==='W'?'🟤 A weak acid (¼ H₃O⁺)':e.c.k==='X'?`💀 The boss (${e.c.n} OH⁻)`:H?'🔴 H₃O⁺':'🔵 OH⁻'} fell into the beaker: pH ${e.ph.toFixed(2)}${G.B.type==='water'?'':G.B.a<1&&H?' (the beaker’s base part is used up)':G.B.ha<1&&!H?' (the beaker’s acid part is used up)':''}`,'bad');sr(`Leak. pH ${e.ph.toFixed(2)}`)}
 else if(e.k==='rain'){const B=G.B;S.fx.ripple=Math.max(S.fx.ripple,.6);S.fx.floats.push({x:180,y:430,s:'+10 mL H₂O',t:.9,col:'#1d5a8c'});drawCurve();
  if(!S.logN.rain){S.logN.rain=1;log(`🌧️ Rain: +10 mL of water (the beaker now holds ${Math.round(B.V*1000)} mL). pH ${e.ph0.toFixed(2)} → ${e.ph.toFixed(2)}. ${B.type==='water'?(Math.abs(e.ph0-7)>0.05?'Plain water: the extra '+(e.ph0<7?'acid':'base')+' gets more dilute, so the pH moves toward 7.':'Plain water with nothing extra in it stays at pH 7.00.'):'A buffer: [HA] and [A⁻] drop by the same factor, so their ratio (and the pH) barely move.'}`)}}
 else if(e.k==='dry'){const T=e.T,p=PAIR[T.pair]||PAIR.acetic,H=e.c.k==='H'||e.c.k==='W';log(`⚠️ A tower ran out of ${H?p.base:p.acid}, so it can’t catch ${H?'H₃O⁺':'OH⁻'}: <b>buffer capacity</b>. ${S.def.refill?'Tap it to refill, or build another.':'Build another tower.'}`,'warn')}
 else if(e.k==='wave'&&S.def.titr){titrStep()}
 else if(e.k==='wave'&&S.def.sandbox){sbDone()}
 else if(e.k==='wave'){S.logN={};if(!S.def.check)wkAdd(1);S.fx.banner={s:`Wave ${e.n} cleared!`,sub:[S.def.perWave?`+${S.def.perWave} build`:'',e.coins?`+${e.coins} credits`:''].filter(Boolean).join(' · '),t:1.6,c:'g'};if(S.def.endless)saveRun(e.n);predictNote();sfx('ding');(S.off?toast:log)(`🌊 Wave ${e.n} cleared!${S.def.perWave?` +${S.def.perWave} build`:''}${e.coins?` +${e.coins} 🪙`:''}`);if(e.coins)log(`🪙 +${e.coins} credits for the wave${e.coins>5?' (5 of them for no leaks)':''}. You have ${S.G.coins}.`);xp(5);saveJ();renderJ();prepUI()}
 else if(e.k==='win'){predictNote();win()}else if(e.k==='fail')fail(e.ph)}}
function hudLive(){const G=S.G;if(!G)return;$('hScore').textContent=G.score;$('hCoins').textContent=G.coins;meter()}
function meter(msg){const G=S.G;if(!G)return;const ph=phNow(G),b=G.band||[6,8],edge=Math.min(ph-b[0],b[1]-ph)/(b[1]-b[0]);
 const m=$('meter');const cls='meter '+(edge<0?'bad':edge<.18?'warn':'');if(m.className!==cls)m.className=cls;
 if(msg!=null)S.mmsg=msg;const key=ph.toFixed(2)+'|'+S.mmsg+'|'+b;if(m._k===key)return;m._k=key;m.innerHTML=`<span class="ph">pH ${ph.toFixed(2)}</span><span class="msg">${S.mmsg||''}</span><span class="tg">${S.def&&S.def.sandbox?'buffer zone':'band'}<br><b>${b[0].toFixed(2)}–${b[1].toFixed(2)}</b></span>`}
function log(h,k){h=cbTxt(h);const L=$('log');if(L.querySelector('.empty'))L.innerHTML='';const li=document.createElement('li');li.className=k||'';li.innerHTML=h;L.prepend(li);while(L.children.length>40)L.lastChild.remove()}

/* ---------- levels ---------- */
const PAPER=m=>m==='check'||m==='final';
function defsNow(){if(S.mode==='check'&&S.set&&SETS[S.set])return [Object.assign({},ENDLESS[S.course],{id:'set',t:SETS[S.set].t,check:true,set:S.set,blasts:0,shop:false})];
 if(S.mode==='final')return [Object.assign({},ENDLESS[S.course],{id:'final',t:'Final Exam',check:true,final:true,blasts:0,shop:false})];if(S.mode==='er')return erLevels(S.course);if(S.mode==='field')return fieldLevels(S.course);return S.mode==='check'?[Object.assign({},ENDLESS[S.course],{id:'check',t:'Skill Check',check:true,blasts:0,shop:false})]:S.mode==='endless'?[ENDLESS[S.course]]:S.mode==='daily'?[Object.assign({},ENDLESS[S.course],{id:'daily',t:'Daily Siege',daily:true})]:S.mode==='lab'?[Object.assign({},LAB,{course:S.course})]:lvList(S.course,S.mode==='learn'?'learn':'siege')}
function buildLv(){const ds=defsNow();if(S.mode==='endless'||S.mode==='daily'||PAPER(S.mode)||S.mode==='lab'){$('lvRow').innerHTML='';$('lvRow').hidden=true;return}$('lvRow').hidden=false;
 $('lvRow').innerHTML=ds.map((d,i)=>{const k=lvKey(S.course,d.id),st=S.mode==='learn'?(J.learn[k]?'✓':''):'★'.repeat(J.levels[k]||0);
  return `<button type="button" class="lv ${i===S.lv?'on':''}" aria-pressed="${i===S.lv}" data-i="${i}" title="${esc(d.t)}" aria-label="Level ${i+1}: ${esc(d.t)}${st?', '+(S.mode==='learn'?'done':st.length+' stars'):''}">${i+1}<small>${st||'·'}</small></button>`}).join('');
 $('lvRow').querySelectorAll('.lv').forEach(b=>b.onclick=()=>{S.lv=+b.dataset.i;ui.lv[S.course+S.mode]=S.lv;saveUI();buildLv();loadLevel()})}
function buildModes(){const fresh=!J.xp&&!J.correct;$('modes').innerHTML=GROUPS.map(g=>[g,MODES.filter(m=>m.group===g)]).map(([g,ms],gi)=>`<div class="dd-mgroup" style="--n:${ms.length}"><h3 class="dd-group"><i>${gi+1}</i>${g}</h3>`+ms.map(m=>`<button type="button" class="mode ${m.id===S.mode?'on':''}" aria-pressed="${m.id===S.mode}" data-m="${m.id}" style="--mb:${m.mb};--ma:${m.ma}">${(mi=>HAVE.has(mi)?`<span class="ic art"><img src="assets/${mi}.webp" alt="" onerror="this.parentNode.classList.remove('art');this.parentNode.textContent='${m.icon}'"></span>`:`<span class="ic">${m.icon}</span>`)('mode-'+(m.id==='learn'?'school':m.id))}<b>${m.title}${fresh&&m===MODES[0]?'<span class="dd-start">Start here</span>':''}</b><small>${m.short}${m.id==='check'&&dueKinds().length?` · 🔁 ${dueKinds().length} to review`:''}${m.id==='daily'?(J.daily[S.course]&&J.daily[S.course].d===today()?` · today: wave ${J.daily[S.course].best}`:' · 🆕 today'):''}${m.id==='endless'&&J.endless[S.course]?` · best: wave ${J.endless[S.course]}`:''}${m.id==='final'&&(J.final||{})[S.course]!=null?` · best: ${J.final[S.course]}/15`:''}</small></button>`).join('')+'</div>').join('');
 $('modes').querySelectorAll('.mode').forEach(b=>b.onclick=()=>{ppStop();S.set=null;S.mode=b.dataset.m;ui.mode=S.mode;saveUI();S.lv=ui.lv[S.course+S.mode]||0;buildModes();buildLv();loadLevel();goTop()})}
function buildCourses(){$('coursePick').innerHTML=COURSES.map(c=>`<button type="button" class="${c===S.course?'on':''}" aria-pressed="${c===S.course}" data-c="${c}">CHEM ${c}</button>`).join('');
 $('coursePick').querySelectorAll('button').forEach(b=>b.onclick=()=>{ppStop();if(S.set&&SETS[S.set].c&&SETS[S.set].c!==b.dataset.c)S.set=null;S.course=b.dataset.c;ui.course=S.course;saveUI();S.lv=ui.lv[S.course+S.mode]||0;buildCourses();buildLv();buildRef();loadLevel();boardShow()})}
const LAND=matchMedia('(orientation:landscape) and (max-height:500px)');
/* sideways phones scroll to the board itself (the level row would push the beaker off screen); btgo lets cards fill the screen from now on */
function goTop(){document.body.classList.add('btgo');const t=()=>$(LAND.matches?'stagecol':'practice');if(window.ddView){ddView.toQuestion(t(),{behavior:'auto'});if(!ddView.inCanvas())setTimeout(()=>ddView.toQuestion(t(),{behavior:'auto'}),250)}}
function goalTxt(){const d=S.def,G=S.G,b=G&&G.band;const keep=b?`keep pH ${b[0].toFixed(2)}–${b[1].toFixed(2)}`:'keep the pH in its band';
 return d.sandbox?'🧪 Free play: mix a buffer, add drops, watch the pH.':d.titr?({wb:'🎯 Add HCl until the pH drops. Then find the pKb.',dip:'🎯 Add NaOH through both jumps. Then find pKa₂.',carb:'🎯 Add HCl through both drops. Then find pKa₁.',gly:'🎯 Add NaOH past both steps. Then find pKa₂ and the pI.'}[d.titr]||'🎯 Add NaOH until the pH jumps. Then find the pKa.'):d.daily?`📅 Today’s waves (the same all day) · ${keep}`:d.endless?`♾️ Last as many waves as you can · ${keep}`:`🎯 Hold ${d.waves.length} wave${d.waves.length>1?'s':''} · ${keep}`}
function loadLevel(){ppStop();const ds=defsNow();if(S.lv>=ds.length)S.lv=0;const d=ds[S.lv];S.def=d;S.G=newGame(d,d.daily?+today().replace(/-/g,'')%1e6+(S.course==='1B'?7:0):(Date.now()%1e6)+1);S.titr=null;
 if(d.titr){const T=titrSetup(Date.now()%1e6+1,d.titr);S.G.B=titrBeaker(T);S.G.band=d.band;S.titr=Object.assign(T,{pts:[[0,phNow(S.G)]],half:false,tn:POLY[T.kind]?POLY[T.kind].tn:T.kind==='wb'?'HCl':'NaOH',max:titrMax(T)})}
 if(d.sandbox){S.G.B=sbBeaker();S.G.band=sbBand()}$('sbPanel').hidden=!d.sandbox;if(d.sandbox)sbInit();S.titrQ=0;S.sel=null;S.hintPad=null;S.logN={};S.paused=false;S.mmsg='';
 $('modeTitle').innerHTML=`${esc(d.set?'📋 Assigned set':MODES.find(m=>m.id===S.mode).title)}<small>${S.mode==='endless'||S.mode==='daily'||PAPER(S.mode)||S.mode==='lab'?'CHEM '+S.course+(d.daily?' · '+today():''):`Level ${S.lv+1}: ${esc(d.t)}`}</small>`;
 $('log').innerHTML='<li class="empty">Catches and leaks show up here.</li>';$('sideTip').innerHTML=d.tip||'';
 buildPads();video(d.video||(S.course==='1B'?'buffer':'strength'));hud();meter(d.learn?'':d.sandbox?'Add drops under the board.':d.titr?'':'Tap a pad to build.');document.body.classList.toggle('checkmode',!!d.check);S.curveKey='';drawCurve();if(d.check)return d.final?finalIntro():d.set?setIntro():checkIntro();if(d.er)return erIntro();if(d.field)return fieldIntro();intro()}
function wavePrev(){const e=$('wavePrev'),G=S.G,d=S.def;if(!e)return;if(!G||G.state!=='prep'||d.titr||d.check||G.wave>=G.nWaves||(d.beaker.type==='hh'&&!G.B)){e.hidden=true;return}
 const n=waveCount(waveText(G,G.wave)),ch=(c,fg,t,l)=>`<span><i style="background:${c};color:${fg}">${t}</i>${l}</span>`,out=[];
 if(n.H)out.push(ch('#e5544b','#fff','+',`${n.H} H₃O⁺`));if(n.O)out.push(ch('#3d7fd6','#fff','−',`${n.O} OH⁻`));if(n.W)out.push(ch('#f4c9a0','#8a4b12','HA',`${n.W} weak acid`));if(n.B)out.push(ch('#9cc9ef','#1d4f86','N',`${n.B} NH₃`));
 if(n.D)out.push(ch('#8fd0f5','#1d5a8c','💧',`${n.D} rain`));if(n.S)out.push(ch('#c3cbd3','#3e4a55','·',`${n.S} spectators`));if(n.X)out.push(ch('#25569b','#fff','X',`boss: ${d.boss} OH⁻`));
 const h=`<b>Wave ${G.wave+1}:</b>${out.join('')}`;if(e._h!==h){e._h=h;e.innerHTML=h;e.setAttribute('aria-label','Next wave: '+out.join(', ').replace(/<[^>]+>/g,' '))}e.hidden=false}
function hud(){const G=S.G,d=S.def;btSync();wavePrev();indTip();$('hScore').textContent=G.score;$('hCoinsBox').hidden=!d.shop;$('hCoins').textContent=G.coins;$('hBuilds').textContent=G.builds;$('hWave').textContent=d.sandbox?'—':d.titr?String(G.wave):d.endless||!isFinite(G.nWaves)?String(G.wave+1):`${Math.min(G.wave+1,G.nWaves)}/${G.nWaves}`;{const l=$('hWave').nextElementSibling;if(l)l.textContent=d.titr?'💧 Squirts':'🌊 Wave'}$('goal').innerHTML=goalTxt();
 const mb=$('mainBtn');mb.disabled=G.state==='win'||G.state==='fail'||!!S.ov;mb.textContent=d.sandbox?'↺ Start over':d.titr?(G.state==='wave'?(S.titrQ?`💧 Adding… (+${S.titrQ} more)`:'💧 Adding…'):`💧 Add ${S.titr.tn} (0.40 mmol)`):G.state==='wave'?(S.paused?'▶ Resume':'⏸ Pause'):(G.wave?`▶ Wave ${G.wave+1}`:'▶ Start wave 1');
 if(d.titr){$('blastBtn').hidden=false;$('blastBtn').textContent='🎯 '+foundTxt(S.titr.kind);$('blastBtn').disabled=G.state!=='prep'||G.wave<2||!!S.ov}
 else{$('blastBtn').hidden=!d.blasts;$('blastBtn').textContent=`💥 Blast ×${G.blasts}`;$('blastBtn').disabled=G.blasts<1||G.state!=='wave'}$('playHint').disabled=d.endless||G.state==='win'||G.state==='fail';
 document.querySelectorAll('.pad').forEach((p,i)=>{const T=G.towers[i];p.classList.toggle('built',!!T);p.setAttribute('aria-label',T?`${KIND[T.kind].name} on pad ${i+1}: ${Math.floor(T.ha)} weak acid, ${Math.floor(T.a)} base left`:`Pad ${i+1}: empty${G.builds>0&&d.kinds.length?', tap to build':''}`)})}
function buildPads(){$('pads').innerHTML=PADS.map(([x,y],i)=>`<button type="button" class="pad" data-p="${i}" style="left:${x/BW*100}%;top:${y/BH*100}%"></button>`).join('');
 $('pads').insertAdjacentHTML('beforeend',`<button type="button" class="beakbtn" id="beakBtn" aria-label="Zoom into the beaker: see the buffer one particle at a time" style="left:${180/BW*100}%;top:${490/BH*100}%;width:${110/BW*100}%;height:${88/BH*100}%"></button>`);$('beakBtn').onclick=zoomOpen;
 $('pads').querySelectorAll('.pad').forEach(b=>b.onclick=()=>padTap(+b.dataset.p))}

/* ---------- overlays (cards pause the game) ---------- */
const cbTxt=h=>ui.cb?h.replace(/🟢/g,'🔵'):h;   /* color-safe mode: base towers are blue */
function ovShow(h,kind){h=cbTxt(h);if(!S.ov){const a=document.activeElement;S.opener=a&&a!==document.body&&!$('ovBox').contains(a)?a:null}S.ov=kind||'box';S.ovAt=performance.now();$('pads').inert=true;$('actRow').inert=true;$('ovBox').innerHTML=h;$('ov').classList.remove('hidden');$('stage').classList.add('ovopen');$('practice').classList.add('ovopen');$('mainBtn').disabled=true;
 if(window.ddView)setTimeout(()=>{try{ddView.reveal($('ovBox'),{block:'nearest',keep:$('stage'),margin:BM})}catch(e){}},30);
 setTimeout(()=>{if(!S.ov)return;const f=$('ovBox').querySelector('.num,.dd-btn,.nopt,.kind');if(f&&!('ontouchstart' in window))f.focus({preventScroll:true});else if(!$('ovBox').contains(document.activeElement))$('ovBox').focus({preventScroll:true})},60)}
/* a fast double tap must not answer the card that just opened under the finger */
$('ovBox').addEventListener('click',e=>{if(e.isTrusted&&performance.now()-(S.ovAt||0)<350&&e.target.closest('button')){e.stopPropagation();e.preventDefault()}},true);
function ovHide(){S.ov=null;document.body.classList.add('btgo');$('ov').classList.add('hidden');$('stage').classList.remove('ovopen');$('practice').classList.remove('ovopen');$('ovBox').innerHTML='';S.card=null;$('pads').inert=false;$('actRow').inert=false;hud();
 /* phones: the Start button below the board must not stay under Safari's bottom bar */
 if(BM>12&&window.ddView&&S.G&&S.G.state==='prep')try{ddView.reveal($('actRow'),{block:'nearest',keep:$('stage'),margin:BM})}catch(e){}
 setTimeout(()=>{const o=S.opener;if(!S.ov&&o&&document.contains(o)&&!o.disabled&&!('ontouchstart' in window))o.focus({preventScroll:true})},0)}
const methodH=id=>window.ddMethod&&id&&ddMethod.has(id)?ddMethod.html(id):'';
function intro(){const d=S.def,G=S.G;
 const setup=d.beaker.type==='hh'&&d.beaker.ha==null&&!d.sandbox,same=setup&&!d.endless&&S.lastBeaker&&S.lastBeaker.id===d.id&&S.lastBeaker.course===S.course?S.lastBeaker:null,shopTip=d.shop?`<p class="tip">🪙 <b>Credits</b>: +1 for each catch, +5 for each wave, +5 more for a wave with no leaks. Tap a tower to <b>upgrade</b> it (more buffer = more capacity) or refill it. With no builds left, tap an empty pad to buy one (${SHOP.build} 🪙).</p>`:'';const body=d.intro||(d.daily?'Today’s waves are the same all day, for everyone in your class: compare with a friend. Your best wave today is saved. Come back tomorrow for new waves.\n\n'+(S.course==='1B'?'Choose a buffer for a random target pH, set its ratio, then hold.':'Plain water, no buffer. Hold off wave after wave.'):d.endless?(S.course==='1B'?'Choose a buffer for a random target pH, set its ratio, then hold off wave after wave. No hints here.':'Plain water, no buffer. Hold off wave after wave. No hints here.'):d.tip||'Build towers, start the wave, keep the pH in the band.');
 ovShow(`${SCENE[d.id]?ART(SCENE[d.id],'scene'):d.learn?ART(POR[d.id]||'bea','por'):''}<p class="ovk">${d.sandbox?'Free play':d.learn?'Lesson':d.endless?'Test yourself':'Level'} ${d.endless||d.sandbox?'':S.lv+1}</p><h3 id="ovT">${esc(d.t)}</h3><p>${MD(body)}</p>${shopTip}
  ${d.beaker.type==='water'?'<p class="tip">The beaker holds plain water (no buffer). Each creature that falls in is 1.0 × 10⁻⁸ mol in 100 mL.</p>':d.beaker.type==='buf'?`<p class="tip">The beaker holds a ${esc(PAIR[d.beaker.pair].name)} buffer.</p>`:''}
  <div class="ovgoal">${setup?'First set up the beaker. Then: ':''}${goalTxt()}</div>${d.learn&&d.method?methodH(d.method):''}
  <button type="button" class="dd-btn" id="goBtn">${setup?'Set up the beaker →':'Let’s go ▶'}</button>${same?`<div class="row2"><button type="button" class="dd-btn-quiet" id="sameBtn">↻ Same beaker as last time (${PAIR[same.pid].acid} / ${PAIR[same.pid].base})</button></div>`:''}`,'intro');
 $('goBtn').onclick=()=>{ovHide();if(setup)setupBeaker();else if(d.titr)skStart(prepUI);else prepUI()};
 if(same)$('sameBtn').onclick=()=>{ovHide();G.target=same.T;setBeaker(G,same.pid,same.ratio);log(`🧪 Same beaker: ${PAIR[same.pid].acid} / ${PAIR[same.pid].base}, ratio ${same.ratio.toPrecision(2)} → pH ${phNow(G).toFixed(2)}`);hud();meter('');prepUI()}}
/* 1B: pick the pair for the target, then the ratio (Henderson–Hasselbalch) */
function setupBeaker(){const d=S.def,G=S.G;let T=d.beaker.target;if(T==null){const p=pick(PAIRS.filter(x=>!x.body));T=Math.round((p.pKa+rnd(-30,30)/100)*100)/100}G.target=T;
 const nSet=d.spec?3:2;askCard(cardPKa(T),{title:`Set up the beaker: 1 of ${nSet}`,noHint:d.endless,go:'Next: set the ratio →',done:q=>{const pid=q.pair;askCard(cardRatio(pid,T),{title:`Set up the beaker: 2 of ${nSet}`,noHint:d.endless,go:d.spec?'Next: how much buffer →':'Fill the beaker →',done:q2=>{
  if(d.spec)return specAmount(pid,q2.num,T);setBeaker(G,pid,q2.num);S.lastBeaker={id:d.id,course:S.course,pid,ratio:q2.num,T};log(`🧪 Beaker set: ${PAIR[pid].acid} / ${PAIR[pid].base}, ratio ${q2.num.toPrecision(2)} → pH ${phNow(G).toFixed(2)}`);hud();meter('');prepUI()}})}})}
/* 📐 Build to spec: the third setup step is how many mmol to make */
function specAmount(pid,ratio,T){const d=S.def,G=S.G,p=PAIR[pid];
 ovShow(`<p class="ovk">Set up the beaker: 3 of 3</p><h3 id="ovT">How many mmol of buffer?</h3><p>Total mmol of ${p.acid} + ${p.base}, at your ratio ${ratio.toPrecision(2)}. More holds more, but costs more. ★ goes to the <b>leanest</b> build that still holds.</p>
  <p class="tip">Coming: ${d.waves.map((w,i)=>`wave ${i+1}: ${waveWords(w,d)}`).join(' · ')}. Each one is 0.10 mmol. Band ${G.target.toFixed(2)} ± ${d.band.toFixed(2)}.</p>
  <div class="amts">${SPEC_AMTS.map(a=>{const ha=a/(1+ratio);return `<button type="button" class="kind" data-a="${a}" style="--kc:#5aa596"><i>${a}</i><b>${a.toFixed(1)} mmol</b><small>${ha.toFixed(2)} ${p.acid} + ${(a-ha).toFixed(2)} ${p.base}</small></button>`}).join('')}</div>`,'kinds');
 $('ovBox').querySelectorAll('.amts .kind').forEach(b=>b.onclick=()=>{const a=+b.dataset.a,mn=specMin(d,pid,ratio);ovHide();setBeaker(G,pid,ratio,a);G.spec={pid,ratio,amt:a,min:mn};G.lean=mn!=null&&a===mn;
  log(`📐 Built ${a.toFixed(1)} mmol of ${p.acid} / ${p.base}, ratio ${ratio.toPrecision(2)} → pH ${phNow(G).toFixed(2)}. Room: ${Math.floor(G.B.a)} H₃O⁺, ${Math.floor(G.B.ha)} OH⁻.`);hud();meter('');prepUI()})}
function specNote(won){const G=S.G,s=G.spec;if(!s)return '';const p=PAIR[s.pid],far=Math.abs(pKa2(p)-G.target)>1;
 if(won)return `<p>📐 You built <b>${s.amt} mmol</b> of ${p.acid} / ${p.base}. ${s.amt===s.min?'That is the leanest build that holds: ★':`It held. <b>${s.min} mmol</b> would have held too: leaner costs less.`}</p>`;
 return `<p>📐 ${s.amt} mmol of ${p.acid} / ${p.base} was not enough: one side ran low. ${s.min!=null?`With your pair and ratio, <b>${s.min} mmol</b> is the leanest build that holds.`:'With this pair and ratio, even 12 mmol fails.'}${far?` Its pKa (${pKa2(p).toFixed(2)}) is more than 1 from the target, so one side starts small: pick a pair closer to pH ${G.target.toFixed(2)}.`:''}</p>`}
function prepUI(){if(S.def.sandbox){hud();drawCurve();sbRead();return meter('Add drops below and watch.')}
 if(S.def.titr){hud();drawCurve();const t=S.titr,G=S.G;return meter(G.wave?`${(G.wave*SQUIRT*0.1).toFixed(2)} mmol ${t.tn} added. ${G.wave>=4?(POLY[t.kind]?({carb:'Both drops?',gly:'Both steps?'}[t.kind]||'Both jumps?')+' Tap 🎯.':'Found the jump? Tap 🎯.'):'Keep adding.'}`:`Tap 💧 to add ${t.tn}.`)}
 hud();drawCurve();const G=S.G,d=S.def,ups=d.shop&&Object.values(G.towers).some(T=>upCost(T)!=null&&G.coins>=upCost(T));meter(G.wave===0?(d.kinds.length&&G.builds?'Tap a glowing pad to build.':'Tap ▶ Start wave.'):ups?`Wave cleared. You have ${G.coins} 🪙: tap a tower to upgrade it, or ▶ Start.`:d.shop&&!G.builds&&G.coins>=SHOP.build?`Wave cleared. ${SHOP.build} 🪙 buys a build: tap an empty pad.`:'Wave cleared. Build or refill, then start the next wave.')}

/* ---------- cards ---------- */
function askCard(q,o){o=o||{};if(S.bt&&S.bt.live&&!o.local)return btAsk(q,o);S.card={q,o,missed:false,assisted:false,sel:null,done:false};const d=S.def;
 if(q.type==='mc'){/* keep the shuffled order the card made */}
 const body=q.type==='mc'?`<div class="nopts" role="group" aria-label="Choices">${q.options.map((x,i)=>`<button type="button" class="nopt" data-k="${esc(x)}">${x}</button>`).join('')}</div>`
  :q.type==='pt'?`<div class="ptwrap"><canvas id="ptCv" class="ptcv" tabindex="0" role="img" aria-label="Your titration curve. Tap a point, or use the arrow keys or the list below."></canvas><p class="ptsel" id="ptSel">Tap a point on the curve.</p>
   <label class="ptlist">Or pick a reading: <select id="ptPick"><option value="">Choose…</option>${q.pts.map(([u,ph])=>`<option value="${u}">${(u*0.1).toFixed(2)} mmol ${q.tn} → pH ${ph.toFixed(2)}</option>`).join('')}</select></label></div>`
  :`<div class="numrow"><input id="numIn" class="num" inputmode="${q.dp!=null||q.sf?'decimal':'text'}" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" placeholder="Your answer" aria-label="Your answer"><span class="unit">${q.unit||''}</span></div><p class="tip">${q.dp!=null?`Round to <b>${q.dp} decimal place${q.dp>1?'s':''}</b>.`:q.sf?`Give <b>${q.sf} significant figures</b>. Scientific notation: type 3.2E-5, or use × 10ⁿ.`:''}</p>${q.sf?`<div class="kpad" id="kPad" role="group" aria-label="Number keys"><button type="button" data-ins="E">× 10ⁿ</button><button type="button" data-ins="-">−</button><button type="button" data-ins="del" aria-label="Delete">⌫</button></div><p class="kprev" id="kPrev" aria-live="polite"></p>`:''}`;
 ovShow(`<p class="ovk">${esc(o.title||'Earn it')}</p><p class="prompt" id="ovT">${MD(q.prompt)}</p>${body}
  <div class="cardbtns"><button type="button" class="dd-btn" id="cCheck">Check</button>${o.noHint?'':`<button type="button" class="dd-btn-soft ${q.type==='mc'?'hintmc':'dd-hint'}" id="cHint">💡 Hint</button>`}${o.stakes?'':'<button type="button" class="dd-btn-soft dd-show" id="cShow">👀 Show</button>'}</div>
  <div class="nfb" id="nfb" role="status" aria-live="polite"></div>${o.cancel&&!o.stakes?'<button type="button" class="dd-btn-quiet" id="cCancel" style="margin-top:8px">✕ Not now</button>':''}`,'card');
 $('ovBox').querySelectorAll('.nopt').forEach(b=>b.onclick=()=>{if(S.card.done)return;$('ovBox').querySelectorAll('.nopt').forEach(x=>x.classList.toggle('sel',x===b));S.card.sel=b.dataset.k;cardCheck()});
 $('cCheck').onclick=cardCheck;if($('cHint'))$('cHint').onclick=()=>{$('nfb').innerHTML=`<div class="hintx">💡 ${MD(q.hint)}${VIDEO_FOR[q.video]?` <button class="linkbtn" onclick="openVideo('${q.video}')">🎥 Watch Dr. Dan</button>`:''}</div>`};
 if($('cShow'))$('cShow').onclick=()=>cardDone(true);if($('cCancel'))$('cCancel').onclick=()=>{ovHide();if(o.cancel)o.cancel()};
 const ni=$('numIn');if(ni)ni.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();cardCheck()}});
 if(q.type==='mc')$('cCheck').hidden=true;  /* a choice checks itself: one tap */
 if(q.type==='pt'){const cv=$('ptCv');ptDraw();cv.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect(),L=S.card.ptL;if(!L)return;const u=(e.clientX-r.left-L.L)/L.PW*q.xmax;let best=null;for(const [x] of q.pts)if(best==null||Math.abs(x-u)<Math.abs(best-u))best=x;ptPick(best)});
  cv.addEventListener('keydown',e=>{const xs=q.pts.map(z=>z[0]),i=xs.indexOf(S.card.sel);if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();ptPick(xs[Math.max(0,Math.min(xs.length-1,i<0?0:i+(e.key==='ArrowRight'?1:-1)))])}else if(e.key==='Enter'){e.preventDefault();cardCheck()}});
  $('ptPick').onchange=()=>{if($('ptPick').value!=='')ptPick(+$('ptPick').value)}}
 if($('kPad')){const n=$('numIn'),ins=v=>{if(n.disabled)return;const a=n.selectionStart==null?n.value.length:n.selectionStart,b=n.selectionEnd==null?a:n.selectionEnd;
   if(v==='del'){const k=a===b?Math.max(0,a-1):a;n.value=n.value.slice(0,k)+n.value.slice(b);n.setSelectionRange(k,k)}else{n.value=n.value.slice(0,a)+v+n.value.slice(b);n.setSelectionRange(a+v.length,a+v.length)}kPrev()};
  $('kPad').querySelectorAll('button').forEach(b=>{b.addEventListener('pointerdown',e=>e.preventDefault());b.onclick=()=>ins(b.dataset.ins)});n.addEventListener('input',kPrev)}
 /* typed cards: calc.v2.js adds its Calculator button next to the .dd-hint button by itself */
}
/* the typed number, read back in scientific notation */
function kPrev(){const n=$('numIn'),e=$('kPrev');if(!n||!e)return;const m=n.value.replace(/\s/g,'').match(/^(-?\d*\.?\d+)[eE]([-+]?\d+)$/);e.innerHTML=m?`You typed <b>${m[1].replace('-','−')} × 10<sup>${m[2].replace('+','').replace('-','−')}</sup></b>`:''}
/* the tap card's own copy of the curve */
function ptDraw(){const c=S.card;if(!c||c.q.type!=='pt')return;const q=c.q,cv=$('ptCv');if(!cv)return;const W=cv.clientWidth||300,Hh=cv.clientHeight||180,dpr=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(W*dpr);cv.height=Math.round(Hh*dpr);
 const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,Hh);const L=28,T=8,PW=W-L-12,PH=Hh-T-22,X=u=>L+u/q.xmax*PW,Y=p=>T+PH-Math.max(0,Math.min(14,p))/14*PH;c.ptL={L,PW};
 x.strokeStyle='#e6ecf2';x.lineWidth=1;x.fillStyle='#6b7884';x.font='700 10px Inter,system-ui,sans-serif';x.textAlign='right';for(let ph=0;ph<=14;ph+=2){x.beginPath();x.moveTo(L,Y(ph));x.lineTo(L+PW,Y(ph));x.stroke();x.fillText(ph,L-4,Y(ph)+3)}
 x.textAlign='center';for(let m=0;m<=q.xmax*0.1+1e-9;m+=1)x.fillText(m,X(m*10),Hh-6);x.textAlign='left';x.fillText(`mmol ${q.tn} →`,L+4,T+10);
 x.strokeStyle='#6a4fc4';x.lineWidth=2.2;x.beginPath();q.pts.forEach(([u,ph],i)=>i?x.lineTo(X(u),Y(ph)):x.moveTo(X(u),Y(ph)));x.stroke();
 for(const [u,ph] of q.pts){x.fillStyle='#6a4fc4';x.beginPath();x.arc(X(u),Y(ph),3.4,0,7);x.fill()}
 const ring=(u,col)=>{const z=q.pts.find(p=>p[0]===u);if(!z)return;x.strokeStyle=col;x.lineWidth=3;x.beginPath();x.arc(X(u),Y(z[1]),8,0,7);x.stroke();x.setLineDash([3,3]);x.lineWidth=1.5;x.beginPath();x.moveTo(X(u),T);x.lineTo(X(u),T+PH);x.stroke();x.setLineDash([])};
 if(c.sel!=null&&!(c.done&&+c.sel===q.target))ring(+c.sel,c.done?'#d9443a':'#f0b429');if(c.done)ring(q.target,'#2f8f5a')}
function ptPick(u){const c=S.card;if(!c||c.done||c.q.type!=='pt'||u==null)return;c.sel=u;const z=c.q.pts.find(p=>p[0]===u);$('ptSel').innerHTML=`Picked: <b>${(u*0.1).toFixed(2)} mmol ${c.q.tn}</b> → pH ${z[1].toFixed(2)}. Tap <b>Check</b>.`;$('ptPick').value=String(u);ptDraw()}
function cardMiss(slip,msg,tag){const c=S.card;c.tries=(c.tries||0)+1;msg+=coach(tag);if(!c.missed){c.missed=true;S.G.wrong++;skNote(c.q,false);track({topic:c.q.topic,correct:false,slip});revMiss(c.q)}J.streak=0;sfx('bad');$('nfb').innerHTML=`<div class="bad">${msg}</div>`;
 if(c.o.stakes){/* Endless (Test yourself): a wrong first try loses this build; the reason still shows */c.done=true;if(PROJ)S.pr.push({t:c.q.topic,miss:c.tries,shown:false});$('ovBox').querySelectorAll('.nopt').forEach(b=>{b.disabled=true;if(b.dataset.k===c.q.answer)b.classList.add('right')});if($('numIn'))$('numIn').disabled=true;['cCheck','cHint','cShow','cCancel'].forEach(id=>{if($(id))$(id).hidden=true});$('ovBox').querySelectorAll('.dd-calc-btn').forEach(b=>b.hidden=true);
  $('nfb').innerHTML=`<div class="bad">${msg.replace(/ Try another\.$/,'')}<br><b>${c.o.lostTxt||'Test mode: this build is lost.'}</b> Right answer: <b>${c.q.type==='mc'?c.q.answer:c.q.dp!=null?c.q.num.toFixed(c.q.dp):esc(fmt(c.q.num,c.q.sf))}</b>.</div>${methodH(c.q.method)}<button type="button" class="dd-btn" id="cGo">${esc(c.o.lostGo||'Back to the siege →')}</button>`;$('cGo').onclick=()=>{const o=c.o;ovHide();if(o.lost)o.lost()};return}
 if(window.ddView)try{ddView.reveal($('nfb'),{block:'nearest',keep:$('ovBox'),margin:BM})}catch(e){}}
function cardCheck(){const c=S.card;if(!c||c.done)return;const q=c.q;
 if(q.type==='pt'){if(c.sel==null)return $('nfb').innerHTML='<div class="bad">Tap a point on the curve first (or pick a reading from the list).</div>';if(+c.sel!==q.target){const r=q.reasonFor(+c.sel);return cardMiss('titr','🔎 '+MD(r)+' Try another.',misTag(r))}return cardDone(false)}
 if(q.type==='mc'){if(!c.sel)return;if(c.sel!==q.answer){const b=$('ovBox').querySelector(`.nopt[data-k="${CSS.escape(c.sel)}"]`);if(b){b.classList.add('wrong');b.disabled=true}
   return cardMiss(q.kind,'🔎 '+MD(q.whyNot[c.sel]||'Not quite.')+' Try another.',misTag(q.whyNot[c.sel]))}return cardDone(false)}
 const raw=$('numIn').value,v=parseNum(raw);if(!Number.isFinite(v))return $('nfb').innerHTML=`<div class="bad">${window.ChemParse?ChemParse.notNumberMsg(raw,'4.74 or 3.2E-5'):'Type a number, like 4.74 or 3.2E-5.'}</div>`;
 const okVal=q.dp!=null?Math.abs(v-q.num)<=q.tol:(Math.abs(v-q.num)<=Math.abs(q.num)*q.tol||Math.abs(v-Number(q.num.toPrecision(q.sf)))<=Math.abs(q.num)*1e-9);
 if(!okVal){let extra='';if(q.kind==='ph'&&q.topic==='pH from [OH⁻]'&&Math.abs(v-(14-q.num))<=q.tol*2)extra=' That’s the <b>pOH</b>. Now pH = 14.00 − pOH.';
  else if(q.kind==='ph'&&Math.abs(v+q.num)<=q.tol*2)extra=' Watch the sign: pH = <b>−</b>log[H₃O⁺], so it comes out positive.';
  else if(q.kind==='ratio'&&Math.abs(v-1/q.num)<=Math.abs(1/q.num)*q.tol)extra=' That’s [acid]/[base], upside down. The log term is [base]/[acid].';
  else if((q.kind==='hh'||q.kind==='hhAdd')&&q.pair&&Math.abs(v-(2*pKa2(PAIR[q.pair])-q.num))<=0.02)extra=' The log term is upside down: use log(base / acid).';
  else if(q.kind==='hhAdd'&&Math.abs(v-HH(pKa2(PAIR[q.pair]),q.b,q.a))<=0.011)extra=' That’s the pH <b>before</b> the leak. Do the reaction first, then Henderson–Hasselbalch.';
  else if(q.poh!=null&&Math.abs(v-q.poh)<=0.03)extra=' That’s the <b>pOH</b>. Now pH = 14.00 − pOH.';
  else if(q.strongPH!=null&&Math.abs(v-q.strongPH)<=0.03)extra=' That treats it as a strong acid or base that breaks apart 100%. Only a small part ionizes: use K and an ICE table.';
  else if(q.halfPH!=null&&Math.abs(v-q.halfPH)<=0.03)extra=' That’s the pH at <b>half-way</b> (pH = pKa). At equivalence all of it has reacted.';
  else if(q.seven&&Math.abs(v-7)<=0.05)extra=' Only a strong acid + strong base gives 7 at equivalence. Here the conjugate is left, and it is not neutral.';
  else if(q.alsoPKa!=null&&Math.abs(v-q.alsoPKa)<=0.015)extra=' That’s the pKa of BH⁺. Now pKb = 14.00 − pKa.';
  else if(q.abgNo!=null&&Math.abs(v-q.abgNo)<=0.02)extra=' You used PaCO₂ itself, without the 0.0301.';
  return cardMiss(q.kind==='ph'?'calc':q.kind,'🔎 Not quite.'+extra+(/^ That’s the pKa of BH/.test(extra)?'':' '+MD(q.hint)),extra?misTag(extra):null)}
 if(q.dp!=null&&dpCount(raw)!==q.dp){if(!c.missed){c.missed=true;skNote(q,false);track({topic:q.topic,correct:false,slip:'decimals'})}return $('nfb').innerHTML=`<div class="bad">✏️ Your math is right! Now round to <b>${q.dp} decimal place${q.dp>1?'s':''}</b>.${q.kind==='ph'?' For pH, the decimal places match the sig figs in the concentration.':''}</div>`}
 if(q.sf&&sfCount(raw)!==q.sf){if(!c.missed){c.missed=true;skNote(q,false);track({topic:q.topic,correct:false,slip:'sigfigs'})}return $('nfb').innerHTML=`<div class="bad">✏️ Your math is right! Now give <b>${q.sf} sig figs</b> (like ${esc(fmt(q.num,q.sf))}).</div>`}
 cardDone(false)}
function cardDone(shown){const c=S.card;if(!c||c.done)return;c.done=true;const q=c.q;if(PROJ)S.pr.push({t:q.topic,miss:c.tries||0,shown:!!shown});if(shown){c.assisted=true;S.G.shown++}
 if(!c.missed)track({topic:q.topic,correct:!shown,slip:shown?'shown':''});
 const first=!shown&&!c.missed;if(!c.missed)skNote(q,first);if(first&&!c.o.stakes){const rk=revKey(q);if(rk&&revDue(rk)){revRight(rk);toast(`🔁 Review done: ${REV_NAME[rk]}${J.rev[rk]?' (back once more in 3 days)':' ✓'}`);buildModes()}}if(first){dayTick();J.correct++;J.streak++;J.best=Math.max(J.best,J.streak);if(q.kind==='ph'||q.kind==='hh'||q.kind==='hhAdd')J.lab++;xp(10+Math.min(J.streak,5)*2)}else if(shown){J.streak=0;xp(2)}else xp(4);
 J.cards++;saveJ();renderJ();badgeCheck();
 $('ovBox').querySelectorAll('.nopt').forEach(b=>{b.disabled=true;if(b.dataset.k===q.answer)b.classList.add('right')});if($('numIn'))$('numIn').disabled=true;if($('ptPick'))$('ptPick').disabled=true;if($('kPad'))$('kPad').hidden=true;
 ['cCheck','cHint','cShow','cCancel'].forEach(id=>{if($(id))$(id).hidden=true});$('ovBox').querySelectorAll('.dd-calc-btn').forEach(b=>b.hidden=true);sfx(shown?'bad':'ding');if(q.type==='pt')ptDraw();
 const ans=q.type==='pt'?`Answer: <b>${q.answer} ${esc(q.tn)}</b><br>`:q.type==='num'?`Answer: <b>${q.dp!=null?q.num.toFixed(q.dp):esc(fmt(q.num,q.sf))}${q.unit?' '+q.unit:''}</b><br>`:'';
 $('nfb').innerHTML=`<div class="good">${shown?'👀 ':first?'✅ Right! ':'✅ Got it. '}${ans}${MD(q.why)}${shown?'<br><small>Shown: no XP for this one.</small>':''}</div>${methodH(q.method)}<button type="button" class="dd-btn" id="cGo">${esc(c.o.go||'Back to the siege →')}</button>`;
 $('cGo').onclick=()=>{const o=c.o;ovHide();if(o.done)o.done(q,first)};$('cGo').focus({preventScroll:true});
 if(window.ddView)try{ddView.reveal($('cGo'),{block:'nearest',keep:$('ovBox'),margin:BM})}catch(e){}}
function cardKind(kind){const d=S.def;if(d.card==='pick')return kind;if(d.card==='mix'){const lab=S.course==='1B'?'hh':'ph';return revDue(lab)&&!revDue(kind)?lab:RNG()<.5?kind:lab}return d.card}
function liveCtx(){const G=S.G;return {live:G.B&&G.B.type==='water'?beakerH(G.B):null,beaker:G.B,target:G.target}}

/* ---------- building ---------- */
/* long levels: tap a tower to upgrade or refill it with credits (each one still costs a card) */
function shopTower(i){const G=S.G,d=S.def,T=G.towers[i],p=PAIR[T.pair]||PAIR.acetic,K=KIND[T.kind],lv=T.lv||0,uc=upCost(T),nc=uc==null?0:T.kind==='pair'?Math.round(T.cap*1.5/2)*2:Math.round(T.cap*1.5);S.sel=i;
 const canUp=uc!=null&&G.coins>=uc,canRf=G.coins>=SHOP.refill,tHA=T.kind==='acid'?T.cap:T.kind==='pair'?T.cap/2:0,tA=T.kind==='base'?T.cap:T.kind==='pair'?T.cap/2:0,full=T.ha>=tHA-1e-9&&T.a>=tA-1e-9;
 ovShow(`<p class="ovk">Pad ${i+1} · you have ${G.coins} 🪙</p><h3 id="ovT">${K.name}: ${T.kind==='base'?p.base:T.kind==='acid'?p.acid:p.acid+' / '+p.base}</h3>
  <p><span class="lvpips">${'★'.repeat(lv+1)}${'☆'.repeat(SHOP.max-lv)}</span> Level ${lv+1} of ${SHOP.max+1} · holds <b>${T.cap}</b><br>🟠 Weak acid (${p.acid}) left: <b>${Math.floor(T.ha)}</b> · catches OH⁻<br>🟢 Conjugate base (${p.base}) left: <b>${Math.floor(T.a)}</b> · catches H₃O⁺</p>
  ${uc==null?'<p class="tip">Fully upgraded.</p>':`<p class="tip">⬆️ <b>Upgrade</b> = more mol of ${T.kind==='base'?p.base:T.kind==='acid'?p.acid:p.acid+' and '+p.base}${T.kind==='pair'?' at the same ratio':''}. More buffer means more <b>capacity</b> (${T.cap} → ${nc}); ${T.kind==='pair'?'the pH it holds stays the same, because pH depends on the ratio':'it catches more before it runs dry'}. It also fills the tower.</p>`}
  <div class="shopbtns">${uc!=null?`<button type="button" class="${canUp?'dd-btn':'dd-btn-quiet'}" id="upBtn" ${canUp?'':'disabled'}>⬆️ Upgrade to level ${lv+2} (${uc} 🪙)</button>`:''}
  <button type="button" class="${!canUp&&canRf&&!full?'dd-btn':'dd-btn-quiet'}" id="rfBtn" ${canRf&&!full?'':'disabled'}>🔄 Refill (${SHOP.refill} 🪙)${full?' · already full':''}</button>
  <button type="button" class="dd-btn-quiet" id="xBtn">✕ Close</button></div>
  ${!canUp&&uc!=null?`<p class="tip">Earn 🪙: +1 per catch, +5 per wave, +5 more for a wave with no leaks.</p>`:''}`,'tower');
 const pay=(title,cost,act,msg)=>askCard(cardFor(cardKind(T.kind),S.course,liveCtx()),{title,noHint:d.endless,stakes:d.endless,lost:()=>{S.sel=null;G.coins=Math.max(0,G.coins-cost);log(`❌ Wrong first try (Test mode): the ${cost} 🪙 are spent.`,'bad');hud()},cancel:()=>{S.sel=null},done:()=>{act();S.sel=null;sfx('build');pop(PADS[i][0],PADS[i][1]-20,'#f2c230',16);log(msg());hud()}});
 $('xBtn').onclick=()=>{S.sel=null;ovHide()};
 if($('upBtn')&&canUp)$('upBtn').onclick=()=>pay('Upgrade: earn it',uc,()=>upgradeTower(G,i),()=>`⬆️ Pad ${i+1} upgraded to level ${T.lv+1}: holds ${T.cap} (${uc} 🪙).`);
 if(canRf&&!full)$('rfBtn').onclick=()=>pay('Refill: earn it',SHOP.refill,()=>refillPaid(G,i),()=>`🔄 Refilled pad ${i+1} (${SHOP.refill} 🪙).`)}
function padTap(i){const G=S.G,d=S.def;if(S.ov||G.state==='win'||G.state==='fail')return;const T=G.towers[i];S.hintPad=null;
 if(T&&d.shop)return shopTower(i);
 if(T){S.sel=i;const p=PAIR[T.pair]||PAIR.acetic,K=KIND[T.kind];const can=d.refill&&G.builds>0;
  ovShow(`<p class="ovk">Pad ${i+1}</p><h3 id="ovT">${K.name}: ${T.kind==='base'?p.base:T.kind==='acid'?p.acid:p.acid+' / '+p.base}</h3>
   <p>🟠 Weak acid (${p.acid}) left: <b>${Math.floor(T.ha)}</b> · catches OH⁻<br>🟢 Conjugate base (${p.base}) left: <b>${Math.floor(T.a)}</b> · catches H₃O⁺</p>
   <p class="tip">${EQ.acid(p)}<br>${EQ.base(p)}</p>${d.refill?'':'<p class="tip">Refills are not on in this level.</p>'}
   ${can?'<button type="button" class="dd-btn" id="rfBtn">🔄 Refill it (answer a card)</button>':d.refill?'<p class="tip">No builds left to refill with. You get more after each wave.</p>':''}<div class="row2"><button type="button" class="dd-btn-quiet" id="xBtn">✕ Close</button></div>`,'tower');
  $('xBtn').onclick=()=>{S.sel=null;ovHide()};if($('rfBtn'))$('rfBtn').onclick=()=>{askCard(cardFor(cardKind(T.kind),S.course,liveCtx()),{title:'Refill: earn it',noHint:d.endless,stakes:d.endless,lost:()=>{G.builds--;S.sel=null;log('❌ Build lost (Test mode: wrong first try).','bad');hud()},cancel:()=>{S.sel=null},done:()=>{refill(G,i);G.builds--;S.sel=null;sfx('build');log(`🔄 Refilled the ${K.name.toLowerCase()} on pad ${i+1}.`);hud()}})};return}
 if(!d.kinds.length)return toast('No towers in this lesson: just watch the beaker.');
 if(G.builds<1){if(!d.shop)return toast('No builds left. You get more after each wave.');if(G.coins<SHOP.build)return toast(`No builds left. Earn 🪙 credits: ${SHOP.build} buys a build (you have ${G.coins}).`);
  ovShow(`<p class="ovk">Pad ${i+1} · no builds left</p><h3 id="ovT">Buy a build?</h3><p>You have <b>${G.coins} 🪙</b>. A build costs <b>${SHOP.build} 🪙</b>. You still answer a card to place the tower.</p><div class="shopbtns"><button type="button" class="dd-btn" id="buyBtn">🧱 Buy a build (${SHOP.build} 🪙)</button><button type="button" class="dd-btn-quiet" id="xBtn">✕ Not now</button></div>`,'tower');
  $('xBtn').onclick=ovHide;$('buyBtn').onclick=()=>{buyBuild(G);sfx('build');log(`🧱 Bought a build for ${SHOP.build} 🪙.`);hud();ovHide();padTap(i)};return}
 let go=k=>{const ck=cardKind(k),rv=revDue(ck);return askCard(cardFor(ck,S.course,Object.assign(liveCtx(),rv&&rv.pair?{pair:rv.pair}:{})),{title:`${rv?'🔁 Review · ':''}${KIND[k].name}: earn it`,noHint:d.endless,stakes:d.endless,lost:()=>{G.builds--;log('❌ Build lost (Test mode: wrong first try).','bad');hud()},cancel:()=>{},done:q=>{
  const pid=q.pair&&PAIR[q.pair]?q.pair:G.B&&G.B.pair?(PAIR[G.B.pair].body?'carbonic':G.B.pair):'acetic';
  const big=!!S.big&&k==='pair'&&G.builds>=2;S.big=false;placeTower(G,i,k,pid,big);G.builds-=big?2:1;if(big)log('🟣 Double buffer tower: twice the capacity.');J.towers++;if(k==='pair'){J.pairs++;if(!J.seen[pid]){J.seen[pid]=1;toast(`🧴 New on your Buffer Shelf: ${PAIR[pid].acid} / ${PAIR[pid].base}`);buildRef()}}saveJ();badgeCheck();sfx('build');pop(PADS[i][0],PADS[i][1],KIND[k].col,14);
  const p=PAIR[pid];log(`🏗️ ${KIND[k].name} on pad ${i+1}: ${k==='acid'?p.acid:k==='base'?p.base:p.acid+' / '+p.base}`);hud();meter(G.state==='wave'?'':G.builds?'Build again, or ▶ Start the wave.':'Ready: ▶ Start the wave.')}})};
 const go0=go;go=k=>{if(S.course==='1B'&&k==='pair'&&G.builds>=2){ovShow(`<p class="ovk">Buffer tower · ${G.builds} builds left</p><h3 id="ovT">How much buffer?</h3><p>Both have the same ratio. More buffer = more <b>capacity</b>, but it costs more.</p>
  <div class="sizes"><button type="button" class="kind" data-s="1" style="--kc:#8b6bd0"><i>6</i><b>Regular</b><small>3 HA + 3 A⁻ · 1 build</small></button><button type="button" class="kind" data-s="2" style="--kc:#5a3fa8"><i>12</i><b>Double</b><small>6 HA + 6 A⁻ · 2 builds</small></button></div>
  <div class="row2"><button type="button" class="dd-btn-quiet" id="xBtn">✕ Not now</button></div>`,'kinds');$('xBtn').onclick=ovHide;$('ovBox').querySelectorAll('.sizes .kind').forEach(b=>b.onclick=()=>{S.big=b.dataset.s==='2';go0(k)});return}S.big=false;go0(k)};
 if(d.kinds.length===1)return go(d.kinds[0]);
 ovShow(`<p class="ovk">Pad ${i+1} · ${G.builds} build${G.builds>1?'s':''} left</p><h3 id="ovT">Which tower?</h3><div class="kinds">${d.kinds.map(k=>`<button type="button" class="kind" data-k="${k}" style="--kc:${KIND[k].col}"><i>${KIND[k].icon}</i><b>${KIND[k].name}</b><small>${KIND[k].short}</small></button>`).join('')}</div>
  <div class="row2"><button type="button" class="dd-btn-quiet" id="xBtn">✕ Not now</button></div>`,'kinds');
 $('xBtn').onclick=ovHide;$('ovBox').querySelectorAll('.kind').forEach(b=>b.onclick=()=>go(b.dataset.k))}

/* ---------- waves, blasts, hints ---------- */
function mainTap(){const G=S.G,d=S.def;if(S.ov)return;if(d.sandbox)return sbFill();if(d.titr&&G.state==='wave'){S.titrQ=Math.min(3,(S.titrQ||0)+1);hud();return}   /* a tap during a squirt queues the next one (no pause in a titration) */
 if(G.state==='wave'){if(performance.now()-(S.waveAt||0)<450)return;S.paused=!S.paused;hud();return}if(G.state!=='prep')return;
 if(d.titr){if(G.wave*SQUIRT>=S.titr.max)return toast(`That’s plenty: past the jump the pH just levels off. Tap 🎯 ${foundTxt(S.titr.kind)}.`);startWave(G);S.waveAt=performance.now();S.paused=false;meter(`💧 ${S.titr.tn} going in…`);hud();sfx('ding');return}
 if(d.beaker.type==='hh'&&!G.B)return setupBeaker();
 const n=G.wave+1;if((d.gate||[]).includes(n)||(d.endless&&n>1&&n%3===0)){askCard(cardFor(d.gateKind||(S.course==='1B'?'hh':'ph'),S.course,liveCtx()),{title:`${d.gateKind==='dil'?'🌧️ Rain check':'🧪 Lab check'} before wave ${n}`,noHint:d.endless,go:`▶ Start wave ${n}`,done:(q,first)=>{if(first){G.builds++;toast('🧪 Lab check right: +1 build!')}go()}});return}
 if(d.predict&&G.predFor!==G.wave){G.predFor=G.wave;const q=cardPredict(G.B,waveText(G,G.wave),d);askCard(q,{title:`🔮 Predict before wave ${n}`,go:`▶ Watch wave ${n}`,done:(q2,first)=>{G.pred={after:q2.after,said:q2.type==='num'?q2.num:q2.after,first};go()}});return}
 go();function go(){startWave(G);S.waveAt=performance.now();S.paused=false;S.hintPad=null;meter('');hud();sfx('ding');S.fx.banner={s:d.endless||!isFinite(G.nWaves)?`Wave ${G.wave+1}`:`Wave ${G.wave+1} of ${G.nWaves}`,sub:/X/.test(G.waveStr)?'💀 Boss wave':'',t:1.6};if(/X/.test(G.waveStr)){const m=`💀 Boss wave! A blob of ${d.boss} OH⁻ comes last, like a drop of NaOH. Each catch by an acid side chips off one OH⁻. If it reaches the beaker, all that is left falls in at once.`;log(m,'warn');toast(m)}if(window.ddView&&matchMedia('(max-width:700px)').matches)try{ddView.reveal($('stage'),{block:'nearest',margin:BM})}catch(e){}}}
function blastTap(){const G=S.G,d=S.def;if(d.titr)return titrFound();if(S.ov||G.state!=='wave'||G.blasts<1)return;
 ovShow(`<p class="ovk">💥 ${G.blasts} blast${G.blasts>1?'s':''} left · each one is ${d.blastN} units</p><h3 id="ovT">Which blast?</h3>
  <div class="kinds"><button type="button" class="kind" data-k="sa" style="--kc:#e5544b"><i>H⁺</i><b>Strong acid blast</b><small>${d.blastN} H₃O⁺ · cancels OH⁻ on the tube</small></button><button type="button" class="kind" data-k="sb" style="--kc:#3d7fd6"><i>OH</i><b>Strong base blast</b><small>${d.blastN} OH⁻ · cancels H₃O⁺ on the tube</small></button></div>
  <p class="tip">On the tube now: ${G.cr.filter(c=>c.k==='H').length} H₃O⁺, ${G.cr.filter(c=>c.k==='O'||c.k==='X').reduce((s,c)=>s+c.n,0)} OH⁻. Extra blast falls into the beaker.</p><div class="row2"><button type="button" class="dd-btn-quiet" id="xBtn">✕ Not now</button></div>`,'kinds');
 $('xBtn').onclick=ovHide;$('ovBox').querySelectorAll('.kind').forEach(b=>b.onclick=()=>{const k=b.dataset.k;askCard(cardStrong(k),{title:'Blast: earn it',noHint:d.endless,go:'💥 Fire!',cancel:()=>{},done:()=>{
  const r=blast(G,k),A=k==='sa'?'H₃O⁺':'OH⁻',C=k==='sa'?'OH⁻':'H₃O⁺';sfx('blast');S.fx.shake=1;r.hits.forEach(c=>{const [x,y]=posAt(c.d);pop(x,y,k==='sa'?'#e5544b':'#3d7fd6',10)});
  if(r.left===0){J.exact++;saveJ();badgeCheck()}
  const msg=`💥 ${r.n} ${A} met ${r.hit} ${C}: ${r.hit} pair${r.hit===1?'':'s'} cancel (H₃O⁺ + OH⁻ → 2 H₂O). ${r.left?`<b>${r.left} ${A} left over</b> fell into the beaker: pH ${phNow(G).toFixed(2)}.`:'Nothing left over: a perfect neutralization!'}`;log(msg,r.left?'warn':'');toast(msg);hud();meter('')}})})}
function playHint(){const G=S.G,d=S.def;if(S.ov||d.endless)return;
 if(G.state==='prep'&&!G.B&&d.beaker.type==='hh')return meter('First set up the beaker: tap ▶.');
 if(d.sandbox)return meter('💡 '+pick(['Try equal mmol of HA and A⁻, then add 5 H₃O⁺: the pH barely moves. Now try plain water.','Make a tiny buffer (0.5 + 0.5 mmol) and add 5 H₃O⁺: watch one side run out.','Set 5.0 mmol A⁻ and 0.5 mmol HA (10 : 1): the pH sits 1 unit above the pKa.','Add water: the ratio stays the same, so a buffer’s pH barely moves.']));
 if(d.titr){const t=S.titr;return meter('💡 '+(t.pts.length<3?(t.kind==='wb'?'Add HCl a few times and watch the curve fall slowly: that flat part is the buffer region (B and BH⁺).':'Add NaOH a few times and watch the curve rise slowly: that flat part is the buffer region.'):t.kind==='dip'?'H₃PO₄ has two jumps, each taking the same mmol of NaOH. Keep going until the second jump levels off near pH 11 to 12.':t.kind==='carb'?'CO₃²⁻ takes two H⁺, each with the same mmol of HCl. Keep going until the second drop levels off near pH 2.':t.kind==='gly'?'Glycine gives up two H⁺, each with the same mmol of NaOH. The first jump is big; the second step is gentle. Keep going until the pH levels off near 12.':'Look for one squirt that moves the pH a lot (several units). The middle of that jump is equivalence. Add one or two more to see it level off.'))}
 const next=parseWave(d.endless?'H4O4':(d.waves[G.wave]||d.waves[d.waves.length-1]),1).reduce((o,k)=>(o[k]=(o[k]||0)+1,o),{});
 next.H=(next.H||0)+(next.W||0);next.O=(next.O||0)+(next.X||0)*(d.boss||0)+(next.B||0);
 let hH=0,hO=0;for(const p in G.towers){hH+=G.towers[p].a;hO+=G.towers[p].ha}const nH=(next.H||0)-hH,nO=(next.O||0)-hO;
 const free=PADS.map((_,i)=>i).filter(i=>!G.towers[i]).sort((a,b)=>PAD_COVER[b]-PAD_COVER[a]);
 const dry=Object.keys(G.towers).find(p=>(nH>0&&G.towers[p].a<1&&G.towers[p].kind!=='acid')||(nO>0&&G.towers[p].ha<1&&G.towers[p].kind!=='base'));
 let m;if(!d.kinds.length)m='No towers here: watch how much the beaker’s own buffer can take.';
 else if(G.builds<1)m=nH>0||nO>0?`This wave has ${next.H||0} H₃O⁺ and ${next.O||0} OH⁻. Your towers can catch ${Math.floor(hH)} H₃O⁺ and ${Math.floor(hO)} OH⁻. ${d.blasts&&G.blasts?'Save the 💥 blast for a crowd.':'Clear this wave to earn a build.'}`:'Your towers can handle this wave. ▶ Start it!';
 else if(d.refill&&dry!=null){S.hintPad=+dry;m=`The tower on pad ${+dry+1} is used up on one side. Tap it to refill.`}
 else{S.hintPad=free[0];const k=d.kinds.includes('pair')&&nH>0&&nO>0?'pair':nO>nH&&d.kinds.includes('acid')?'acid':d.kinds.includes('base')&&nH>0?'base':d.kinds.includes('acid')?'acid':d.kinds[0];
  m=`Next wave: ${next.H||0} H₃O⁺, ${next.O||0} OH⁻. Try a ${KIND[k].name.toLowerCase()} on the glowing pad: it reaches two lanes of the tube.`}
 meter('💡 '+m);log('💡 '+m,'warn');toast('💡 '+m,5000);sr(m)}

/* ---------- 📈 the live pH curve (x: OH⁻ in minus H₃O⁺ in, like a titration with base) ---------- */
const cvC=$('curve'),cvX=cvC.getContext('2d');
function drawCurve(){const G=S.G;if(!G||!cvC)return;if(S.def&&S.def.titr)return drawTitrCurve();const B=G.B,key=B?[B.ha,B.a,B.xs,G.net,G.band,cvC.clientWidth].join():'none';if(key===S.curveKey)return;S.curveKey=key;
 const W=cvC.clientWidth||300,Hh=cvC.clientHeight||130,dpr=Math.min(2,window.devicePixelRatio||1);cvC.width=Math.round(W*dpr);cvC.height=Math.round(Hh*dpr);const c=cvX;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,Hh);
 cvC.style.display=B?'':'none';$('curveBox').querySelector('.cvl').style.display=B?'':'none';
 if(!B){$('curveTxt').textContent='Set up the beaker to see its curve.';curveTable();return}
 const room=k=>{let n=0;const b=cloneB(B);while(n<400){leak(b,k,1);if(!inBand(G,beakerPH(b)))break;n++}return n},rH=room('H'),rO=room('O');
 const net=G.net,lo=Math.floor(Math.min(-12,net-rH-5)),hi=Math.ceil(Math.max(12,net+rO+5)),R=(hi-lo)/2,L=30,T=6,PW=W-L-6,PH=Hh-T-20;
 const start=phCurve(B,lo-net,hi-net,R/40).map(([k,p])=>[k+net,p]),water=B.type==='water'?null:phCurve(waterTwin(B,net),lo-net,hi-net,R/40).map(([k,p])=>[k+net,p]);
 const all=start.map(p=>p[1]).concat(G.band);let y0=Math.max(0,Math.floor(Math.min(...all))-1),y1=Math.min(14,Math.ceil(Math.max(...all))+1);if(y1-y0<4){y0=Math.max(0,y0-1);y1=Math.min(14,y1+1)}
 const X=k=>L+(k-lo)/(hi-lo)*PW,Y=p=>T+PH-(Math.max(y0,Math.min(y1,p))-y0)/(y1-y0)*PH;
 c.fillStyle='#5db85a2e';c.fillRect(L,Y(G.band[1]),PW,Y(G.band[0])-Y(G.band[1]));
 c.strokeStyle='#e6ecf2';c.lineWidth=1;c.fillStyle='#6b7884';c.font='700 10px Inter,system-ui,sans-serif';c.textAlign='right';
 const st=y1-y0>6?2:1;for(let p=Math.ceil(y0);p<=y1;p+=st){c.beginPath();c.moveTo(L,Y(p));c.lineTo(L+PW,Y(p));c.stroke();c.fillText(p,L-4,Y(p)+3)}
 c.strokeStyle='#b8c3cd';c.beginPath();c.moveTo(X(0),T);c.lineTo(X(0),T+PH);c.stroke();
 c.textAlign='center';c.fillText('← H₃O⁺ added',L+PW*.22,Hh-5);c.fillText('OH⁻ added →',L+PW*.78,Hh-5);if(X(0)>L+PW*.36&&X(0)<L+PW*.64)c.fillText('start',X(0),Hh-5);
 const line=(pts,col,w,dash)=>{c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash||[]);c.beginPath();pts.forEach(([k,p],i)=>i?c.lineTo(X(k),Y(p)):c.moveTo(X(k),Y(p)));c.stroke();c.setLineDash([])};
 if(water)line(water,'#9aa6b1',1.6,[4,3]);line(start,'#6a4fc4',2.6);
 const ph=phNow(G),out=!inBand(G,ph);c.fillStyle=out?'#d9443a':'#2f8f5a';c.beginPath();c.arc(X(net),Y(ph),4.5,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=1.5;c.stroke();
 $('cvWater').hidden=!water;
 $('curveTxt').textContent=`${S.def&&S.def.sandbox?(B.type==='water'?'Within pH 6–8':'Within pKa ± 1'):'Room left'}: ${rH} H₃O⁺ · ${rO} OH⁻`;
 cvC.setAttribute('aria-label',`pH curve. Now pH ${ph.toFixed(2)}. The beaker can take ${rH} more H₃O⁺ or ${rO} more OH⁻ before leaving the band.`);curveTable()}
/* 📋 the curve as a table (v2.2): readable by screen readers and on a far-away projector */
function curveTable(){const box=$('cvTab');if(!box||box.hidden)return;const G=S.G,t=S.titr,d=S.def;let h;
 if(d&&d.titr&&t)h=`<table class="cvt"><caption>Your titration readings</caption><thead><tr><th scope="col">mmol ${t.tn}</th><th scope="col">pH</th><th scope="col">Change</th></tr></thead><tbody>${t.pts.map(([u,p],i)=>{const dd=i?p-t.pts[i-1][1]:0;return `<tr><td>${(u*0.1).toFixed(2)}</td><td>${p.toFixed(2)}</td><td>${i?(dd<0?'−':'+')+Math.abs(dd).toFixed(2):'start'}</td></tr>`}).join('')}</tbody></table>`;
 else if(G&&G.B){const B=G.B,tw=B.type!=='water';h=`<table class="cvt"><caption>pH if more gets in, from now (each is one creature)</caption><thead><tr><th scope="col">Added</th><th scope="col">This beaker</th>${tw?'<th scope="col">Plain water</th>':''}<th scope="col">In the band?</th></tr></thead><tbody>${[-8,-6,-4,-2,-1,0,1,2,4,6,8].map(k=>{const ph=phAfter(B,k);return `<tr class="${k?'':'now'}"><td>${k<0?`+${-k} H₃O⁺`:k>0?`+${k} OH⁻`:'now'}</td><td>${ph.toFixed(2)}</td>${tw?`<td>${phAfter(waterTwin(B,G.net),k).toFixed(2)}</td>`:''}<td>${inBand(G,ph)?'✓ yes':'✗ out'}</td></tr>`}).join('')}</tbody></table>`}
 else h='<p class="tip">Set up the beaker to see its numbers.</p>';box.innerHTML=h}
new (window.ResizeObserver||function(){this.observe=()=>{}})(()=>{S.curveKey='';drawCurve()}).observe($('curveBox'));
/* 🔮 after a predicted wave: what you said vs what the beaker reads */
function predictNote(){const G=S.G,P=G&&G.pred;if(!P)return;G.pred=null;const ph=phNow(G),ok=Math.abs(P.said-ph)<=0.015;
 const m=`🔮 Predicted pH ${P.said.toFixed(2)} · the beaker reads <b>${ph.toFixed(2)}</b>${ok?' ✅':''}${ok&&Math.abs(P.said-ph)>0.004?' (Henderson–Hasselbalch is a very close estimate)':''}${P.first?'':' (you needed help on that one)'}`;log(m,ok?'':'warn');toast(m)}
/* level results for the class report: which levels are too hard */
function trackLevel(won,st){const G=S.G,d=S.def;if(d.check)return;track({topic:`Level: ${d.endless?'Endless Siege':d.t}`,correct:won,slip:won?'':'fail',level:lvKey(S.course,d.id),leaks:G.leaks,stars:st,wave:G.wave+1})}

/* ---------- 📝 Skill Check + mistakes that come back (1 day, then 3 days) ---------- */
const REV_KINDS=['acid','base','pair','sa','sb','neut','ph','hh','pka','ratio','cap','dil','ind','bench','ice','eqpt','abg','why','field'],DAY=864e5;
const revKey=q=>{const k=q.kind==='hhAdd'?'hh':q.kind;return REV_KINDS.includes(k)?k:null};
const REV_NAME={acid:'Weak acids',base:'Conjugate bases',pair:'Buffer pairs',sa:'Strong acids',sb:'Strong bases',neut:'Neutralization',ph:'pH math',hh:'Henderson–Hasselbalch',pka:'Choosing a buffer (pKa)',ratio:'Buffer ratio',cap:'Buffer capacity',dil:'Dilution',ind:'Indicators',bench:'Making a buffer',ice:'Weak acid/base pH (ICE)',eqpt:'pH at equivalence',abg:'Blood gases',why:'Why? (buffer ideas)',field:'Buffers in the real world'};
function revMiss(q){const k=revKey(q);if(!k)return;J.rev=J.rev||{};J.rev[k]={due:Date.now()+DAY,step:0,c:S.course,pair:q.pair||null};saveJ()}
function revDue(k){const r=J.rev&&J.rev[k];return r&&r.due<=Date.now()&&(!r.c||r.c===S.course)?r:null}
function dueKinds(){const r=J.rev||{},now=Date.now();return Object.keys(r).filter(k=>r[k].due<=now&&(!r[k].c||r[k].c===S.course))}
function revRight(k){const r=J.rev||{};if(!r[k]||r[k].due>Date.now())return;if(r[k].step>=1)delete r[k];else r[k]={due:Date.now()+3*DAY,step:1,c:r[k].c,pair:r[k].pair};saveJ()}
const CHECK_POOL={'3A':['acid','base','pair','sa','sb','neut','ph','ph','ph','pair','base','acid','dil','ind','bench','abg','why','field'],'1B':['pka','ratio','hh','hh','cap','pair','hh','ratio','ph','base','pka','cap','bench','dil','ind','ice','eqpt','ice','abg','why','field']};
function checkIntro(){const due=dueKinds(),best=(J.check||{})[S.course];
 ovShow(`<p class="ovk">Test yourself · CHEM ${S.course}</p><h3 id="ovT">📝 Skill Check</h3><p>10 questions, <b>one try each</b>, no hints. Like a quiz: see what you really know.</p>
  ${due.length?`<p class="tip">🔁 <b>${due.length} mistake${due.length>1?'s':''} came back</b> for review: ${due.map(k=>REV_NAME[k]).join(', ')}. Get one right now and it returns once more in 3 days; right again and it’s done.</p>`:'<p class="tip">Anything you miss (here or in the game) comes back in a day, then in 3 days: here, and in the cards you get when you build.</p>'}
  ${best!=null?`<p class="tip">Your best: ${best}/10</p>`:''}<button type="button" class="dd-btn" id="goBtn">Start ▶</button>`,'intro');$('goBtn').onclick=()=>{ovHide();checkStart()}}
function checkStart(){const due=dueKinds().slice(0,4),pool=shuf(CHECK_POOL[S.course]),list=due.slice();for(const k of pool){if(list.length>=10)break;list.push(k)}while(list.length<10)list.push(pick(pool));
 S.chk={list:shuf(list),i:0,score:0,miss:[]};checkNext()}
function checkNext(){const C=S.chk;if(C.i>=C.list.length)return checkEnd();const k=C.list[C.i];let q=null;for(let t=0;t<30;t++){const c=cardFor(k,S.course,{exact:1});if(!c)continue;q=c;if(revKey(c)===k)break}
 q=Object.assign({},q,{prompt:q.prompt.replace(/^(🧪 <b>Lab check<\/b>: |Build an? [^:]+: )/,'').replace(/^./,c=>c.toUpperCase())});
 askCard(q,{title:`📝 Skill Check · ${C.i+1} of 10`,noHint:true,stakes:true,lostTxt:'One try per question.',lostGo:C.i<9?'Next question →':'See my score →',go:C.i<9?'Next question →':'See my score →',
  lost:()=>{C.miss.push(q.topic);C.i++;checkNext()},done:(q2,first)=>{if(first){C.score++;revRight(k)}else C.miss.push(q.topic);C.i++;checkNext()}})}
function checkEnd(){const C=S.chk;J.check=J.check||{};J.check[S.course]=Math.max(J.check[S.course]||0,C.score);xp(C.score*5);saveJ();renderJ();badgeCheck();buildModes();
 track({topic:'Skill Check',correct:C.score>=8,slip:C.score>=8?'':'below 8',score:C.score});if(C.score>=8){sfx('win');if(window.ddParty)ddParty.big();confetti()}
 const miss=[...new Set(C.miss)];
 ovShow(`<p class="ovk">Skill Check · CHEM ${S.course}</p><h3 id="ovT">${C.score>=9?'Excellent!':C.score>=7?'Nice work':'Keep practicing'}</h3><div class="chkres">${C.score}/10</div>
  ${miss.length?`<p><b>To review:</b> ${miss.map(esc).join(' · ')}</p><p class="tip">🔁 These come back in your next Skill Check tomorrow.</p>`:'<p>No misses. 🎉</p>'}${sessTxt()}
  <button type="button" class="dd-btn" id="goBtn">↻ New Skill Check</button><div class="row2"><button type="button" class="dd-btn-quiet" id="toSiege">🏰 Back to the siege</button></div>`,'end');
 $('goBtn').onclick=()=>{ovHide();checkStart()};$('toSiege').onclick=()=>{S.mode='siege';ui.mode='siege';S.lv=ui.lv[S.course+'siege']||0;saveUI();buildModes();buildLv();loadLevel()}}

/* ---------- win and lose ---------- */
function win(){const G=S.G,d=S.def,st=d.endless?0:stars(G),k=lvKey(S.course,d.id);sfx('win');btSync('🏆 The class held the beaker: level cleared!');trackLevel(true,st);if(window.ddParty)ddParty.big();confetti();
 if(d.learn)J.learn[k]=1;else if(!d.endless)J.levels[k]=Math.max(J.levels[k]||0,st);if(!G.leaks&&!d.endless)J.clean++;xp(d.learn?20:30+st*10);saveJ();badgeCheck();buildLv();
 const ds=defsNow(),nextI=S.lv+1<ds.length?S.lv+1:null;
 ovShow(`${nextI==null&&!d.endless?ART('cut-win','scene'):ART('bea','por')}<p class="ovk">${d.learn?'Lesson done':'Level cleared'}</p><h3 id="ovT">${esc(d.t)}</h3>${d.learn?'':`<div class="stars" aria-label="${st} of 3 stars">${'★'.repeat(st)}${'☆'.repeat(3-st)}</div>`}
  ${d.spec?specNote(true):''}${d.titr||d.spec?'':`<p>🧲 ${G.caught} caught · 💧 ${G.leaks} leaked · pH stayed ${G.minPH.toFixed(2)}–${G.maxPH.toFixed(2)}</p>`}
  ${d.learn?'':`<p class="tip">★ win · ★ no more than 1 wrong pick (and no 👀 Show) · ★ ${d.spec?'the leanest build that holds':d.star3+' or fewer leaks'}</p>`}${skResult()}${winLesson(d)}${sessTxt()}
  ${nextI!=null?`<button type="button" class="dd-btn" id="nxBtn">Next: ${esc(ds[nextI].t)} →</button>`:d.learn?`<button type="button" class="dd-btn" id="toSiege">On to Siege Levels →</button>`:''}<div class="row2"><button type="button" class="dd-btn-quiet" id="rpBtn">↻ Play again</button>${PROJ?'<button type="button" class="dd-btn-quiet" id="prBtn">📋 Class report</button>':''}</div>`,'end');if($('prBtn'))$('prBtn').onclick=projReport;
 if($('nxBtn'))$('nxBtn').onclick=()=>{S.lv=nextI;ui.lv[S.course+S.mode]=S.lv;saveUI();buildLv();loadLevel()};
 if($('toSiege'))$('toSiege').onclick=()=>{S.mode='siege';ui.mode='siege';S.lv=ui.lv[S.course+'siege']||0;saveUI();buildModes();buildLv();loadLevel()};$('rpBtn').onclick=loadLevel}
function winLesson(d){const L={'l-acid':'Weak acid + OH⁻ → conjugate base + water. The tower filled up with A⁻ as it worked.','l-base':'Conjugate base + H₃O⁺ → weak acid + water. Cl⁻ could never do that: its acid, HCl, is strong.',
 'l-blast':'Equal amounts of strong acid and strong base cancel. Extra of either one changes the pH a lot.','l-pair':'One tower held both halves of a conjugate pair, so it caught both kinds.',
 'l-weak':'A weak acid only partly ionizes, so it moves the pH less than a strong acid. A conjugate base still takes its H⁺.','l-lab':'pH = −log[H₃O⁺] and [H₃O⁺] = 10<sup>−pH</sup>. The decimal places in the pH match the sig figs in the concentration.',
 'b-pka':'Pick a buffer whose pKa is close to the target pH (within ±1), so the ratio [A⁻]/[HA] stays near 1.','b-ratio':'pH = pKa + log([A⁻]/[HA]). A ratio above 1 puts the pH above the pKa; below 1 puts it under.',
 'b-shift':'Added H₃O⁺ turns A⁻ into HA; added OH⁻ turns HA into A⁻, by the same mmol. The new ratio gives the new pH.','b-predict':'Henderson–Hasselbalch predicted the pH after the wave from the new mmol of HA and A⁻.','b-cap':'More mmol of buffer at the same ratio holds the same pH but takes more acid or base before it breaks.',
 'l-cap':'Buffers have a limit. Once one part is used up, the other kind gets through.','l-beaker':'The buffer swapped A⁻ ⇄ HA with each drop, so the pH barely moved. Water alone would have failed.',
 'b-titr2':'Titrating a weak base with HCl: the pH falls, and half-way gives pKa of BH⁺. pKb = 14.00 − pKa. At equivalence only BH⁺ is left, so the pH is below 7.','b-titr3':'A polyprotic acid gives a jump for each H⁺ it can lose in water. Half-way between jumps, pH = pKa of that step: for H₃PO₄, pKa₂ = 7.21.','b-spec':'pKa near the target, the ratio from Henderson–Hasselbalch, and enough mmol on each side for what comes in: that is how a lab designs a buffer.',
 'b-titr':'At half-way to equivalence, [A⁻] = [HA], so pH = pKa. That is how chemists measure a pKa in the lab. Play again for a new unknown acid.','l-nh3':'A weak base only partly reacts with water, so it moves the pH less than a strong base. A weak acid still takes it: HA + NH₃ → A⁻ + NH₄⁺.','l-rain':'Water changes the volume, not the mol. A buffer’s ratio [A⁻]/[HA] stays the same, so its pH stays put. A strong acid with no buffer moves toward 7.',
 'b-titr4':'Na₂CO₃ takes two H⁺, one per drop: CO₃²⁻ → HCO₃⁻ → H₂CO₃. Half-way between the drops, pH = pKa₁ of carbonic acid (6.37). Two indicators find the two drops: phenolphthalein, then methyl orange.',
 'b-titr5':'Glycine loses the –COOH H⁺ first, then the –NH₃⁺ H⁺. The first equivalence point is the isoelectric point, pI = (pKa₁ + pKa₂) / 2, where glycine has no net charge.',
 'b-blood':'Your blood holds about 20 HCO₃⁻ for every H₂CO₃, so it handles added acid better than added base. Lungs (CO₂) and kidneys help keep it at 7.35–7.45.'};if(d.field&&FIELD[d.field]){const F=FIELD[d.field];return `<p class="tip">${F.icon} ${F.lesson}</p>`}if(d.er&&S.abg){const A=S.abg,acid=A.C.dx[1]==='a';return `<p class="tip">🩺 <b>${ABG_DX[A.C.dx]}</b>: ${A.C.cause} The blood buffer (H₂CO₃ / HCO₃⁻) held while you caught the extra ${acid?'H₃O⁺':'OH⁻'}. In the body, the ${A.C.dx[0]==='r'?'kidneys':'lungs'} do the rest of the fix.</p>`}return L[d.id]?`<p class="tip">💡 ${L[d.id]}</p>`:''}
function saveRun(n){const k=S.course;if(PROJ)return;if(S.def.daily){const t=today(),x=J.daily[k];J.daily[k]={d:t,best:Math.max(x&&x.d===t?x.best:0,n)};boardPost()}else J.endless[k]=Math.max(J.endless[k]||0,n);saveJ();badgeCheck();buildModes()}
function fail(ph){const G=S.G,d=S.def,B=G.B,low=ph<G.band[0];sfx('fail');btSync(`💥 The pH went ${low?'too low':'too high'}: the beaker failed. Watch the big screen.`);trackLevel(false,0);drawCurve();S.fx.shake=1.5;
 if(d.endless){saveRun(G.wave+1);xp(G.wave*5);saveJ()}
 if(d.spec)return ovShow(`${ART(low?'hydro':'oxy','por')}<p class="ovk">The design failed</p><h3 id="ovT">pH went ${low?'below '+G.band[0].toFixed(2):'above '+G.band[1].toFixed(2)}</h3>${specNote(false)}<button type="button" class="dd-btn" id="rpBtn">↻ Redesign it</button>`,'end'),$('rpBtn').onclick=loadLevel;
 let why=low?`Too many H₃O⁺ got in (${G.leakH} H₃O⁺ vs ${G.leakO} OH⁻).`:`Too many OH⁻ got in (${G.leakO} OH⁻ vs ${G.leakH} H₃O⁺).`;
 if(B.type==='water')why+=' Plain water has no buffer, so every drop moves the pH. Catch them on the tube.';
 else if(low&&B.a<1)why+=` The beaker’s ${PAIR[B.pair].base} is used up, so nothing is left to catch H₃O⁺.`;else if(!low&&B.ha<1)why+=` The beaker’s ${PAIR[B.pair].acid} is used up, so nothing is left to catch OH⁻.`;
 else why+=` The leaks pushed the ratio ${PAIR[B.pair].base} : ${PAIR[B.pair].acid} to ${(B.a/B.ha).toFixed(2)}, too far from where it started.`;
 ovShow(`${ART(low?'hydro':'oxy','por')}<p class="ovk">${d.endless?'Game over':'The beaker failed'}</p><h3 id="ovT">pH went ${low?'below '+G.band[0].toFixed(2)+': too acidic':'above '+G.band[1].toFixed(2)+': too basic'}</h3>${d.endless?`<p>You reached <b>wave ${G.wave+1}</b>. ${d.daily?`Best today: wave ${J.daily[S.course].best}. New waves tomorrow.`:`Best: wave ${J.endless[S.course]}.`}</p>`:''}${sessTxt()}<p>${why}</p>
  <p class="tip">The band was ${G.band[0].toFixed(2)}–${G.band[1].toFixed(2)}. 💡 Hint shows where a tower reaches two lanes of the tube.</p><button type="button" class="dd-btn" id="rpBtn">↻ Try again</button>${PROJ?'<div class="row2"><button type="button" class="dd-btn-quiet" id="prBtn">📋 Class report</button></div>':''}`,'end');$('rpBtn').onclick=loadLevel;if($('prBtn'))$('prBtn').onclick=projReport}

/* ---------- reference ---------- */
function buildRef(){const pairs=PAIRS.filter(p=>S.course==='1B'||p.lvl==='3A');
 $('refBody').innerHTML=`<div class="refcard"><b>Towers</b><div>🟠 <b>Weak acid</b> catches OH⁻: HA + OH⁻ → A⁻ + H₂O<br>🟢 <b>Conjugate base</b> catches H₃O⁺: A⁻ + H₃O⁺ → HA + H₂O<br>🟣 <b>Buffer</b> = a weak acid + its own conjugate base (one H⁺ apart)</div></div>
 <div class="refcard"><b>Strong acids and bases (Green Sheet)</b><div>Acids: HCl, HBr, HI, HNO₃, H₂SO₄, HClO₄<br>Bases: LiOH, NaOH, KOH, Ca(OH)₂, Sr(OH)₂, Ba(OH)₂<br>Their partners (Cl⁻, NO₃⁻ …) don’t catch H⁺: no buffer.</div></div>
 <div class="refcard"><b>pH math</b><div>pH = −log[H₃O⁺] · pOH = −log[OH⁻] · pH + pOH = 14.00<br>[H₃O⁺] = 10<sup>−pH</sup><br>Decimal places in the pH = sig figs in the concentration.</div></div>
 ${S.course==='1B'?`<div class="refcard"><b>Henderson–Hasselbalch</b><div>pH = pKa + log([A⁻]/[HA]) · pKa = −log K<sub>a</sub><br>Best within pKa ± 1. Added H₃O⁺: A⁻ down, HA up (by the same mmol). Added OH⁻: the reverse.</div></div>`:''}
 <div class="refcard"><b>Weak acid pairs</b> <small>🧴 Buffer Shelf: ${pairs.filter(p=>J.seen[p.id]).length} of ${pairs.length} built</small><table class="pktab">${pairs.map(p=>`<tr><td>${J.seen[p.id]?'🧴 ':''}${p.acid} / ${p.base}</td><td>${S.course==='1B'?`K<sub>a</sub> ${kaTxt(p)} · pKa ${pKa2(p).toFixed(2)}`:p.real}</td></tr>`).join('')}</table><div class="tip">K<sub>a</sub>: OpenStax <i>Chemistry 2e</i>, Appendices H and I; blood at 37 °C.</div></div>
 <div class="refcard"><b>The beaker</b><div>3A: 100 mL of water; each creature is 1.0 × 10⁻⁸ mol. 1B: each creature is 0.10 mmol. The pH comes from the full charge balance.</div></div>
 <div id="refMethods"></div>`;setTimeout(()=>{const m=$('refMethods');if(m&&window.ddMethod)m.innerHTML=['acid.strong','acid.conj','acid.buffer','acid.pH'].map(methodH).join('')},400)}
/* ---------- video ---------- */
const mmss=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
function video(k){const v=VIDEO_FOR[k];const src=v?`https://www.youtube.com/embed/${v[0]}?start=${v[1]}&rel=0`:`https://www.youtube.com/embed/videoseries?list=${PLAYLIST}&rel=0`;S.vid=k;
 $('vidCard').innerHTML=v?`<small>🎯 Matched to this level</small><b>${esc(v[2])}</b><div class="tip">Starts at ${mmss(v[1])}</div>`:'<small>📺 Course playlist</small>';
 $('player').dataset.want=src;if($('videoPanel').open&&$('player').src!==src)$('player').src=src}
function openVideo(k){if(k)video(k);$('videoPanel').open=true;$('player').src=$('player').dataset.want;if(window.ddView)ddView.reveal($('videoPanel'),{block:'start'})}
$('videoPanel').addEventListener('toggle',()=>{if($('videoPanel').open&&!$('player').src)$('player').src=$('player').dataset.want});

/* ---------- 👁️ colors and 🎨 indicator ---------- */
function setPal(){const P=PAL[ui.cb?'cb':'std'];for(const k of ['acid','base','pair']){KIND[k].col=P[k][0];KIND[k].dark=P[k][1]}LQ=P;SPR={};document.querySelectorAll('.legend i[data-k]').forEach(i=>i.style.background=KIND[i.dataset.k].col)}
/* 🪶 light mode (v2.2): no particles or shake, a 1× canvas. Turns on by itself once if the board runs under ~28 frames a second. */
function setLite(on,auto){S.lite=!!on;ui.lite=S.lite;ui.liteAuto=0;saveUI();document.body.classList.toggle('lite',S.lite);const b=$('liteBtn');if(b)b.setAttribute('aria-pressed',S.lite);S.fx.parts.length=0;cv.width=0;fit();draw(0);
 toast(auto?'🪶 Light mode is on: fewer effects, so the game runs smoothly here. You can turn it off under the pH curve.':S.lite?'🪶 Light mode: fewer effects.':'Full effects.',auto?6000:2500)}
function viewOpts(){$('liteBtn').setAttribute('aria-pressed',!!S.lite);$('liteBtn').onclick=()=>setLite(!S.lite);const sel=$('indSel');sel.innerHTML='<option value="uni">Universal indicator</option>'+INDICATORS.map(i=>`<option value="${i.id}">${i.name} (${i.lo.toFixed(1)}–${i.hi.toFixed(1)})</option>`).join('');sel.value=S.ind;
 sel.onchange=()=>{S.ind=sel.value;ui.ind=S.ind;saveUI();indTip();draw(0)};
 const b=$('cbBtn');b.setAttribute('aria-pressed',!!ui.cb);b.onclick=()=>{ui.cb=!ui.cb;saveUI();b.setAttribute('aria-pressed',ui.cb);setPal();draw(0);toast(ui.cb?'👁️ Color-safe colors: acid towers orange, base towers blue, buffer towers pink. The base half of each ring is dashed, and the beaker gets a pattern for each indicator color.':'Standard colors.')};$('zoomBtn').onclick=zoomOpen}

/* ---------- 🎯 Titration Run (CHEM 1B lesson): squirts of NaOH into an unknown weak acid ---------- */
function titrStep(){const G=S.G,t=S.titr,ph=phNow(G);t.pts.push([G.wave*SQUIRT,ph]);const prev=t.pts[t.pts.length-2][1];
 log(`💧 ${(G.wave*SQUIRT*0.1).toFixed(2)} mmol ${t.tn} added in all: pH <b>${ph.toFixed(2)}</b>${ph-prev>1.5?' ⬆️ a big jump!':prev-ph>1.5?' ⬇️ a big drop!':''}`);sr(`pH ${ph.toFixed(2)}`);S.curveKey='';prepUI();if(S.titrQ>0&&(titrDown(t.kind)?ph>1.5:ph<12.5)&&G.wave*SQUIRT<t.max){S.titrQ--;setTimeout(()=>{if(S.G===G&&G.state==='prep'&&!S.ov)mainTap()},250)}else S.titrQ=0}
/* 👆 tap-the-curve cards (v2.2): the student picks the point on their own curve; a wrong point gets a reason */
function ptCard(o){const t=S.titr,mmT=u=>(u*0.1).toFixed(2)+' mmol';
 return {kind:'titr',type:'pt',topic:o.topic,prompt:o.prompt,target:o.target,answer:mmT(o.target),pts:t.pts.slice(),xmax:t.max,tn:t.tn,hint:o.hint,why:o.why,method:'acid.titration',video:'buffer',
  reasonFor:u=>(o.marks&&o.marks[u])||(Math.abs(u-o.target)===SQUIRT?'Close: one squirt off. '+o.close:u<o.target?o.before:o.after)}}
const foundTxt=k=>({carb:'Found both drops',gly:'Found both steps'})[k]||(POLY[k]?'Found both jumps':'Found the jump');
function titrFound(){const G=S.G,t=S.titr;if(S.ov||!t||G.state!=='prep')return;const last=t.pts[t.pts.length-1][1],x=G.wave*SQUIRT,K=t.kind,N=t.N,two=!!POLY[K];
 const early=K==='wb'?last>3:K==='carb'?(x<2*N+SQUIRT||last>3):two?(x<2*N+SQUIRT||last<10.5):last<11;
 if(early)return toast({wb:'Not yet: past the jump the pH levels off down low (around 1 to 2). Keep adding HCl.',dip:'Not yet: H₃PO₄ has <b>two</b> jumps. Keep adding NaOH until the second one is over and the pH levels off near 11 to 12.',carb:'Not yet: washing soda has <b>two</b> drops. Keep adding HCl until the second one is over and the pH levels off near 2.',gly:'Not yet: glycine gives up <b>two</b> H⁺. Keep adding NaOH until the pH levels off near 11 to 12.'}[K]||'Not yet: past the jump the pH levels off up high (around 11 to 12). Keep adding NaOH.',4000);
 const p=PAIR[t.pid],tn=t.tn,mmT=u=>(u*0.1).toFixed(2)+' mmol',rd=u=>{const z=t.pts.find(q=>q[0]===u);return z?Number(z[1].toFixed(2)):null},near=c=>t.pts.filter(z=>Math.abs(z[0]-c)<=2*SQUIRT).map(z=>`${mmT(z[0])} → pH ${z[1].toFixed(2)}`).join(' · ');
 const mark=()=>{t.half=true;S.curveKey='';drawCurve()},M='acid.titration',V='buffer',cards=[],jump=titrDown(K)?'drop':'jump';
 const tapEq=(T,label,marks,why,after)=>{const sec=/second/.test(label);return {q:ptCard({topic:'Titration: equivalence point',target:T,prompt:`👆 Tap the <b>${label}</b> on your curve: the middle of the ${two?(sec?'second':'first'):'big'} ${jump}.`,marks,
  close:`The middle of a ${jump} is the point where the pH changes a lot on <b>both</b> sides of it. Compare the steps before and after.`,before:`The curve is still fairly flat there: ${sec?'some of the second H⁺ is':'some of the unknown is'} left to react. Look further along, at the steep part.`,after:`By then the ${jump} is over and the pH has leveled off.`,
  hint:`At equivalence, mol ${tn} added = mol of what reacts. On the curve it is the middle of the steep part, where one squirt moves the pH the most.`,why}),after}};
 if(!two){const wb=K==='wb';
  cards.push(tapEq(N,'equivalence point',{[N/2]:`That is the <b>half-way</b> point, where pH = pKa${wb?' of BH⁺':''}: the flat middle of the buffer region. Equivalence is where the pH ${wb?'drops':'shoots up'}.`},`The biggest ${jump} came at <b>${mmT(N)}</b> of ${tn}. There every ${wb?p.base:p.acid} has reacted: mol ${tn} = mol ${wb?p.base:p.acid} = ${mmT(N)}.`));
  cards.push({q:ptCard({topic:'Titration: the half-way point',target:N/2,prompt:`👆 Equivalence took <b>${mmT(N)}</b> of ${tn}. Now tap the <b>half-way</b> point on your curve.`,marks:{[N]:'That is the equivalence point. Half-way uses <b>half</b> as much titrant.'},
   close:`Half-way is exactly half of ${mmT(N)}.`,before:`Half-way is half of ${mmT(N)}: that point is further along.`,after:`Half-way is half of ${mmT(N)}: that point comes earlier.`,hint:`Half of ${mmT(N)}. It sits in the flat middle of the buffer region.`,
   why:`Half of ${mmT(N)} is <b>${mmT(N/2)}</b>. There half the ${wb?'base has become BH⁺, so [B] = [BH⁺]':'HA has become A⁻, so [A⁻] = [HA]'} and pH = pKa${wb?' of BH⁺':''}.`}),after:mark});
 }
 if(K==='carb'){
  cards.push(tapEq(N,'first equivalence point',{[N/2]:'That is half-way to the first drop, where CO₃²⁻ and HCO₃⁻ are equal (pH = pKa₂ = 10.33). The drop comes later.',[2*N]:'That is the <b>second</b> equivalence point. The first drop comes when every CO₃²⁻ has taken one H⁺.'},`The first drop came at <b>${mmT(N)}</b>: every CO₃²⁻ has taken one H⁺ (CO₃²⁻ + H₃O⁺ → HCO₃⁻ + H₂O). So the beaker held ${mmT(N)} of Na₂CO₃.`));
  cards.push(tapEq(2*N,'second equivalence point',{[3*N/2]:'That is half-way between the drops, where pH = pKa₁ of H₂CO₃. The second drop comes later.',[N]:'That is the <b>first</b> drop. The second H⁺ takes the same mmol of HCl again.'},`HCO₃⁻ takes a second H⁺ with the same mmol of HCl (HCO₃⁻ + H₃O⁺ → H₂CO₃ + H₂O), so the second drop is at <b>${mmT(2*N)}</b>, twice the first.`,mark));
  const r=rd(3*N/2);cards.push({q:{kind:'titr',type:'num',topic:'Titration: pKa₁ from half-way',prompt:`📏 Half-way between the drops is <b>${mmT(3*N/2)}</b>. There half the HCO₃⁻ has turned into H₂CO₃, so [HCO₃⁻] = [H₂CO₃] and pH = <b>pKa₁</b> of carbonic acid. What is pKa₁?<br><span style="font-weight:700">Your readings: ${near(3*N/2)}</span>`,
   num:r,dp:2,tol:0.015,hint:`Pick the reading at ${mmT(3*N/2)} (the gold point). That pH is pKa₁.`,why:`At ${mmT(3*N/2)}: [HCO₃⁻] = [H₂CO₃], so pKa₁ = pH = <b>${r.toFixed(2)}</b>. The table value is 6.37 (K<sub>a1</sub> = 4.3 × 10⁻⁷). In blood at 37 °C the same pair has pKa 6.10.`,method:M,video:V}});
  cards.push({q:mc({kind:'titr',topic:'Titration: which pair buffers',prompt:`🧪 At ${mmT(3*N/2)} of HCl (pH ${r.toFixed(2)}), which conjugate pair is the buffer in the beaker?`,answer:'H₂CO₃ / HCO₃⁻',
   wrong:[['HCO₃⁻ / CO₃²⁻','That pair buffers the first flat part, before the first drop (pKa₂ 10.33).'],['H₂CO₃ / CO₃²⁻','Those two differ by two H⁺, so they are not a conjugate pair.'],['H₃O⁺ / H₂O','Extra H₃O⁺ only takes over after the second drop. Here a weak pair holds the pH.']],
   hint:'Between the drops, every CO₃²⁻ has taken one H⁺, and half of those have taken a second.',why:'Past the first drop everything is HCO₃⁻. Half-way to the second drop, half of it has become H₂CO₃: the <b>H₂CO₃ / HCO₃⁻</b> buffer, the same pair that buffers your blood.',method:'acid.buffer',video:V})});
  cards.push({q:cardIndTitr(rd(N),true,'The <b>first</b> equivalence point','pp')});cards.push({q:cardIndTitr(rd(2*N),true,'The <b>second</b> equivalence point','mo')});
 }else if(K==='gly'){
  cards.push(tapEq(N,'first equivalence point',{[N/2]:'That is half-way to the first jump, in the flat acid part. The jump comes later.',[3*N/2]:'That is half-way through the second step, where pH = pKa₂. The first jump comes earlier.'},`The big jump came at <b>${mmT(N)}</b>: every glycine has lost its first H⁺, from the –COOH (H₃N⁺CH₂COOH + OH⁻ → H₃N⁺CH₂COO⁻ + H₂O). The pH there, ${rd(N).toFixed(2)}, is glycine’s isoelectric point.`));
  cards.push({q:ptCard({topic:'Titration: pKa from half-way',target:3*N/2,prompt:`👆 The first H⁺ took <b>${mmT(N)}</b>; the second takes the same again, up to ${mmT(2*N)}. Tap the point where <b>pH = pKa₂</b>: half-way through the second step.`,marks:{[N]:'That is the first equivalence point (the pI), not a pKa.',[2*N]:'That is the end of the second step. pKa₂ is half-way through it.'},
   close:`Half-way through the second step is ${mmT(N)} + half of ${mmT(N)}.`,before:`The second step runs from ${mmT(N)} to ${mmT(2*N)}: its middle is further along.`,after:`The second step runs from ${mmT(N)} to ${mmT(2*N)}: its middle comes earlier.`,hint:`${mmT(N)} + ${mmT(N/2)} = ?`,
   why:`${mmT(N)} + ${mmT(N/2)} = <b>${mmT(3*N/2)}</b>. There half the H₃N⁺CH₂COO⁻ has lost its –NH₃⁺ H⁺, so the two forms are equal and pH = pKa₂.`}),after:mark});
  const r=rd(3*N/2),pI=r2((2.34+r)/2);cards.push({q:{kind:'titr',type:'num',topic:'Titration: pKa₂ from half-way',prompt:`📏 At <b>${mmT(3*N/2)}</b>, [H₂NCH₂COO⁻] = [H₃N⁺CH₂COO⁻], so pH = <b>pKa₂</b>. What is pKa₂?<br><span style="font-weight:700">Your readings: ${near(3*N/2)}</span>`,
   num:r,dp:2,tol:0.015,hint:`Pick the reading at ${mmT(3*N/2)} (the gold point). That pH is pKa₂.`,why:`pKa₂ = pH = <b>${r.toFixed(2)}</b>. The table value is 9.60, for the –NH₃⁺ group.`,method:M,video:V}});
  cards.push({q:mc({kind:'titr',topic:'Titration: amino acid forms',prompt:`🧬 At the first equivalence point (pH ${rd(N).toFixed(2)}), which form of glycine is in the beaker?`,answer:'H₃N⁺CH₂COO⁻ (no net charge)',
   wrong:[['H₃N⁺CH₂COOH (charge +1)','That is glycine in acid, before any NaOH: both H⁺ are still on.'],['H₂NCH₂COO⁻ (charge −1)','That is glycine after the second H⁺ is gone, at high pH.'],['H₂NCH₂COOH (no charges)','The –COOH loses its H⁺ (pKa₁ 2.34) long before the –NH₃⁺ does (pKa₂ 9.60), so this form barely exists in water.']],
   hint:'Which H⁺ goes first: the one on –COOH (pKa₁ 2.34) or the one on –NH₃⁺ (pKa₂ 9.60)?',why:'The –COOH H⁺ goes first. At the first equivalence point every glycine has lost it: H₃N⁺CH₂COO⁻, a <b>zwitterion</b> whose + and − charges cancel. That pH is the <b>isoelectric point</b>.',method:'acid.conj',video:V})});
  cards.push({q:{kind:'titr',type:'num',topic:'Titration: isoelectric point',prompt:`⚖️ Glycine’s pKa₁ is 2.34 (the –COOH). With your pKa₂, ${r.toFixed(2)}, what is the <b>isoelectric point</b>? pI = (pKa₁ + pKa₂) / 2`,num:pI,dp:2,tol:0.015,
   hint:'Average the two pKa values on either side of the neutral form.',why:`pI = (2.34 + ${r.toFixed(2)}) / 2 = <b>${pI.toFixed(2)}</b>. Your curve read pH ${rd(N).toFixed(2)} at the first equivalence point, right next to it. At the pI glycine has no net charge, so it does not move in an electric field: that is how proteins are sorted by electrophoresis.`,method:M,video:V}});
 }else if(K==='dip'){
  cards.push(tapEq(N,'first equivalence point',{[N/2]:'That is half-way to the first jump, where H₃PO₄ and H₂PO₄⁻ are about equal. The jump comes later.',[2*N]:'That is the <b>second</b> equivalence point. The first jump comes when the first H⁺ of every H₃PO₄ is gone.'},`The first jump came at <b>${mmT(N)}</b>: every H₃PO₄ has given up one H⁺ (H₃PO₄ + OH⁻ → H₂PO₄⁻ + H₂O). So the beaker held ${mmT(N)} of H₃PO₄.`));
  cards.push(tapEq(2*N,'second equivalence point',{[3*N/2]:'That is half-way between the jumps, where pH = pKa₂. The second jump comes later.',[N]:'That is the <b>first</b> jump. The second H⁺ takes the same mmol again.'},`Each H⁺ takes the same amount of NaOH: ${mmT(N)} for the first, ${mmT(N)} more for the second (H₂PO₄⁻ + OH⁻ → HPO₄²⁻ + H₂O). So the second jump is at <b>${mmT(2*N)}</b>. The third H⁺ (pKa₃ 12.38) is too weak to give a jump in water.`,mark));
  const r=rd(3*N/2);cards.push({q:{kind:'titr',type:'num',topic:'Titration: pKa₂ from half-way',prompt:`📏 Half-way between the jumps is <b>${mmT(3*N/2)}</b>. There half the H₂PO₄⁻ has turned into HPO₄²⁻, so [HPO₄²⁻] = [H₂PO₄⁻] and pH = <b>pKa₂</b>. What is pKa₂?<br><span style="font-weight:700">Your readings: ${near(3*N/2)}</span>`,
   num:r,dp:2,tol:0.015,hint:`Pick the reading at ${mmT(3*N/2)} (the gold point). That pH is pKa₂.`,why:`At ${mmT(3*N/2)}: [HPO₄²⁻] = [H₂PO₄⁻], so pKa₂ = pH = <b>${r.toFixed(2)}</b>. The table value is 7.21 (K<sub>a2</sub> = 6.2 × 10⁻⁸).`,method:M,video:V}});
  cards.push({q:mc({kind:'titr',topic:'Titration: which pair buffers',prompt:`🧪 At ${mmT(3*N/2)} of NaOH (pH ${r.toFixed(2)}), which conjugate pair is the buffer in the beaker?`,answer:'H₂PO₄⁻ / HPO₄²⁻',
   wrong:[['H₃PO₄ / H₂PO₄⁻','That pair buffers the first flat part, before the first jump (pKa₁ 2.12).'],['HPO₄²⁻ / PO₄³⁻','That pair works near pKa₃ (12.38), after the second jump.'],['H₃PO₄ / HPO₄²⁻','Those two differ by two H⁺, so they are not a conjugate pair.']],
   hint:'Between the first and second jumps, the first H⁺ is gone from every molecule and the second is half gone.',why:'Past the first jump everything is H₂PO₄⁻. Half-way to the second jump, half of it is HPO₄²⁻: the <b>H₂PO₄⁻ / HPO₄²⁻</b> buffer, the one inside your cells (pKa₂ 7.21).',method:'acid.buffer',video:V})});
  cards.push({q:cardIndTitr(rd(2*N),false,'The <b>second</b> equivalence point')});
 }else{
  const wb=K==='wb',conj=wb?p.acid:p.base;
  const r=rd(N/2);
  if(wb){const pkb=r2(14-r);cards.push({q:{kind:'titr',type:'num',topic:'Titration: pKb from half-way',prompt:`📏 Half-way to equivalence is <b>${mmT(N/2)}</b> of HCl. There half the base has turned into its conjugate acid, so [B] = [BH⁺] and the pH there is the <b>pKa of BH⁺</b>. What is the <b>pKb</b> of the base? (pK<sub>a</sub> + pK<sub>b</sub> = 14.00)<br><span style="font-weight:700">Your readings: ${near(N/2)}</span>`,
    num:pkb,dp:2,tol:0.015,alsoPKa:r,hint:`Read the pH at ${mmT(N/2)} (the gold point): that is pKa of BH⁺. Then pKb = 14.00 − pKa.`,why:`At ${mmT(N/2)}: [B] = [BH⁺], so pKa of BH⁺ = pH = ${r.toFixed(2)}.<br>pKb = 14.00 − ${r.toFixed(2)} = <b>${pkb.toFixed(2)}</b>.`,method:M,video:V}});
   const pkbOf=z=>r2(14-pKa2(z)),cand=PAIRS.filter(z=>!z.body&&z.id!==p.id&&Math.abs(pkbOf(z)-pkb)>0.4).sort((a,b)=>Math.abs(pkbOf(a)-pkb)-Math.abs(pkbOf(b)-pkb)),seen=new Set([p.base]),w3=[];
   for(const z of cand){if(w3.length>=3)break;if(seen.has(z.base))continue;seen.add(z.base);w3.push([`${z.base} (pKb ${pkbOf(z).toFixed(2)})`,`pKb ${pkbOf(z).toFixed(2)} is ${Math.abs(pkbOf(z)-pkb).toFixed(2)} away from the ${pkb.toFixed(2)} you measured.`])}
   cards.push({q:mc({kind:'titr',topic:'Titration: name the base',prompt:`🔎 You measured <b>pKb ${pkb.toFixed(2)}</b>. Which weak base is in the beaker?`,answer:`${p.base} (pKb ${pkbOf(p).toFixed(2)})`,wrong:w3,hint:'Pick the base whose pKb is closest to what you measured.',
    why:`It is <b>${p.base}</b> (${p.name}): pKb ${pkbOf(p).toFixed(2)}, so pKa of ${p.acid} = ${pKa2(p).toFixed(2)}. Your ${pkb.toFixed(2)} ${Math.abs(pkb-pkbOf(p))<0.005?'matches':'is close'}: at half-way, pH = pKa of BH⁺.`,method:M,video:V})})}
  else{cards.push({q:{kind:'titr',type:'num',topic:'Titration: pKa from half-way',prompt:`📏 Half-way to equivalence is <b>${mmT(N/2)}</b> of NaOH. There half the HA has turned into A⁻, so [A⁻] = [HA] and pH = pKa + log 1 = <b>pKa</b>. What is the <b>pKa</b>?<br><span style="font-weight:700">Your readings: ${near(N/2)}</span>`,
    num:r,dp:2,tol:0.015,hint:`Pick the reading at ${mmT(N/2)} (the gold point on the curve). That pH is the pKa.`,why:`At ${mmT(N/2)}: [A⁻] = [HA], so pKa = pH = <b>${r.toFixed(2)}</b>.`,method:'acid.buffer',video:V}});
   const cand=PAIRS.filter(z=>!z.body&&z.id!==p.id&&Math.abs(pKa2(z)-r)>0.4).sort((a,b)=>Math.abs(pKa2(a)-r)-Math.abs(pKa2(b)-r)),seen=new Set([p.acid]),w3=[];   /* the nearest acids that a careful reading still rules out */
   for(const z of cand){if(w3.length>=3)break;if(seen.has(z.acid))continue;seen.add(z.acid);w3.push([`${z.acid} (pKa ${pKa2(z).toFixed(2)})`,`pKa ${pKa2(z).toFixed(2)} is ${Math.abs(pKa2(z)-r).toFixed(2)} away from the ${r.toFixed(2)} you measured.`])}
   cards.push({q:mc({kind:'titr',topic:'Titration: name the acid',prompt:`🔎 You measured <b>pKa ${r.toFixed(2)}</b>. Which weak acid is in the beaker?`,answer:`${p.acid} (pKa ${pKa2(p).toFixed(2)})`,wrong:w3,
    hint:'Pick the acid whose pKa is closest to what you measured.',why:`It is <b>${p.name}</b>: pKa ${pKa2(p).toFixed(2)} (K<sub>a</sub> = ${kaTxt(p)}). Your ${r.toFixed(2)} ${Math.abs(r-pKa2(p))<0.005?'matches':'is close'}: at half-way, Henderson–Hasselbalch gives pH = pKa.`,method:'acid.buffer',video:V})})}
  const qe=cardEqPt(S.course,{run:true,pid:t.pid,base:wb,mmol:N/10,V:100});qe.why+=`<br>Your curve read <b>pH ${rd(N).toFixed(2)}</b> at ${mmT(N)}.`;cards.push({q:qe});
  cards.push({q:cardIndTitr(qe.num,wb)});}
 const n=cards.length,go=i=>askCard(cards[i].q,{title:`Titration Run · ${i+1} of ${n}`,go:i<n-1?'Next →':'Finish ✓',done:()=>{if(cards[i].after)cards[i].after();if(i<n-1)go(i+1);else{if(t.sk){t.skShow=true;S.curveKey='';drawCurve()}G.state='win';hud();win()}}});go(0)}
function drawTitrCurve(){const t=S.titr;if(!t)return;const key='t'+t.pts.length+t.half+cvC.clientWidth+!!t.skShow;if(key===S.curveKey)return;S.curveKey=key;
 const W=cvC.clientWidth||300,Hh=cvC.clientHeight||130,dpr=Math.min(2,window.devicePixelRatio||1);cvC.width=Math.round(W*dpr);cvC.height=Math.round(Hh*dpr);const c=cvX;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,Hh);cvC.style.display='';
 $('curveBox').querySelector('.cvl').style.display='none';
 const L=30,T=6,PW=W-L-8,PH=Hh-T-20,xmax=t.max,X=u=>L+u/xmax*PW,Y=p=>T+PH-Math.max(0,Math.min(14,p))/14*PH,N=t.N;
 c.strokeStyle='#e6ecf2';c.lineWidth=1;c.fillStyle='#6b7884';c.font='700 10px Inter,system-ui,sans-serif';c.textAlign='right';
 for(let p=0;p<=14;p+=2){c.beginPath();c.moveTo(L,Y(p));c.lineTo(L+PW,Y(p));c.stroke();c.fillText(p,L-4,Y(p)+3)}
 c.textAlign='center';for(let m=0;m<=xmax*0.1+1e-9;m+=1){c.fillText(m,X(m*10),Hh-5)}/* the axis name goes where the curve is not: wa bottom-right, wb top-right, dip top-left */if(t.kind==='dip'||t.kind==='gly'){c.textAlign='left';c.fillText(`mmol ${t.tn} →`,L+4,T+10)}else{c.textAlign='right';c.fillText(`mmol ${t.tn} →`,L+PW,titrDown(t.kind)?T+10:Hh-16)}
 /* after card 1: dashed lines. Labels sit right of each line, where the curve is not */
 const P2={dip:['1st eq.','pKa₂','2nd eq.'],carb:['1st eq.','pKa₁','2nd eq.'],gly:['pI','pKa₂',null]}[t.kind],marks=!t.half?[]:P2?[[N,P2[0],'#d9443a','#b3261e',0],[3*N/2,P2[1],'#7b5cc4','#5d43a0',1],...(P2[2]?[[2*N,P2[2],'#d9443a','#b3261e',0]]:[])]:[[N/2,'half-way','#7b5cc4','#5d43a0',t.kind!=='wb'],[N,'equivalence','#d9443a','#b3261e',t.kind==='wb']],gold=P2?3*N/2:N/2;
 for(const [u,lab,col,dark,top] of marks){const x=X(u);c.setLineDash([4,3]);c.strokeStyle=col;c.beginPath();c.moveTo(x,T);c.lineTo(x,T+PH);c.stroke();c.setLineDash([]);c.textAlign='left';c.fillStyle=dark;c.fillText(lab,Math.min(x+3,L+PW-c.measureText(lab).width),top?T+10:T+PH-4)}
 c.strokeStyle='#6a4fc4';c.lineWidth=2.4;c.beginPath();t.pts.forEach(([u,p],i)=>i?c.lineTo(X(u),Y(p)):c.moveTo(X(u),Y(p)));c.stroke();
 for(const [u,p] of t.pts){const g=t.half&&u===gold;c.fillStyle=g?'#f0b429':'#6a4fc4';c.beginPath();c.arc(X(u),Y(p),g?4.5:2.6,0,7);c.fill()}
 if(t.skShow&&t.sk){const sp=[0,N/2,N,1.5*N].map((u,i)=>[X(u),Y(t.sk[i])]);c.setLineDash([5,4]);c.strokeStyle='#e07b22';c.lineWidth=2;c.beginPath();sp.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.setLineDash([]);c.fillStyle='#e07b22';for(const [x,y] of sp){c.beginPath();c.arc(x,y,3.5,0,7);c.fill()}c.textAlign='left';c.fillStyle='#b35a10';c.fillText('your sketch',Math.min(sp[0][0]+6,L+PW-60),Math.max(T+10,Math.min(T+PH-4,sp[0][1]-6)))}
 const last=t.pts[t.pts.length-1];$('curveTxt').textContent=`${(last[0]*0.1).toFixed(2)} mmol ${t.tn} · pH ${last[1].toFixed(2)}`;
 cvC.setAttribute('aria-label',`Titration curve so far: ${t.pts.map(([u,p])=>(u*0.1).toFixed(1)+' mmol, pH '+p.toFixed(2)).join('; ')}.`);curveTable()}
/* ---------- 🩺 ER Cases: read the blood gas (cards), then hold the blood's pH ---------- */
function erIntro(){const d=S.def,A=S.abg=abgMake(d.er),n=erLevels(S.course).length;S.abgQ=null;
 ovShow(`<p class="ovk">🩺 ER Case ${S.lv+1} of ${n}</p><h3 id="ovT">${esc(d.t)}</h3><p>${A.C.who}</p><div class="abgbox"><b>Blood gas</b> ${abgVals(A,S.course!=='1B')}</div><p class="tip">${ABG_NORM}</p>
  <div class="ovgoal">Read the blood gas (4 cards). Then hold the blood at pH 7.35–7.45 while the cause keeps pushing.</div><button type="button" class="dd-btn" id="goBtn">Read the blood gas →</button>`,'intro');
 $('goBtn').onclick=()=>{ovHide();erCards(0)}}
function erCards(i){const A=S.abg;if(!i)S.abgQ=abgSteps(S.course,A);const steps=S.abgQ,n=steps.length;
 askCard(steps[i],{title:`🩺 ER Case · card ${i+1} of ${n}`,go:i<n-1?'Next →':'Treat: hold the pH →',done:()=>{if(i<n-1)return erCards(i+1);
  log(`🩺 ${ABG_DX[A.C.dx]}: ${A.C.cause} PaCO₂ ${A.co2} mmHg, HCO₃⁻ ${A.hco3} mmol/L, pH ${A.ph.toFixed(2)}.`);toast('🩺 Now hold the blood at pH 7.35–7.45. Build towers, then ▶ Start.');prepUI()}})}

/* ---------- 🎓 Final Exam and 📋 assigned sets: a run of paper cards, one try each ---------- */
function ppStop(){clearInterval(S.ppT);S.pp=null;S.trackExtra=null}
function finalIntro(){const best=(J.final||{})[S.course],n=FINAL_POOL[S.course].length;
 ovShow(`<p class="ovk">Test yourself · CHEM ${S.course}</p><h3 id="ovT">🎓 Final Exam</h3><p><b>${n} questions</b>, four choices each, <b>one try</b>, no hints. You get <b>${mmss(n*FINAL_SEC)}</b> in all: ${FINAL_SEC} seconds a question, about the pace of the ACS exam.</p>
  <p class="tip">At the end you see your score by topic, with a 📚 link to the lesson for each topic you missed.</p>${best!=null?`<p class="tip">Your best: ${best}/${n}</p>`:''}<button type="button" class="dd-btn" id="goBtn">Start the clock ▶</button>`,'intro');$('goBtn').onclick=()=>{ovHide();ppStart(true)}}
function setIntro(){const D=SETS[S.set];
 ovShow(`<p class="ovk">📋 Assigned set · CHEM ${S.course}</p><h3 id="ovT">${esc(D.t)}</h3><p><b>${D.k.length} questions</b>, one try each, no hints. Everyone with this link gets the same questions.</p><p class="tip">Your score is counted in the class report as “Set: ${esc(D.t)}”. You can try again; every try is counted.</p>
  <button type="button" class="dd-btn" id="goBtn">Start ▶</button><div class="row2"><button type="button" class="dd-btn-quiet" id="toSiege">✕ Not now: play the game</button></div>`,'intro');
 $('goBtn').onclick=()=>{ovHide();ppStart(false)};$('toSiege').onclick=()=>{S.set=null;S.mode='learn';ui.mode='learn';S.lv=ui.lv[S.course+'learn']||0;saveUI();buildModes();buildLv();loadLevel()}}
function ppStart(fin){ppStop();const qs=fin?shuf(FINAL_POOL[S.course]).map(k=>finalCard(k,S.course)):setCards(S.set,S.course);
 S.pp={fin,qs,i:0,score:0,res:[],end:fin?Date.now()+qs.length*FINAL_SEC*1000:0};if(!fin)S.trackExtra={set:S.set};if(fin)S.ppT=setInterval(ppTick,1000);ppNext()}
const ppClock=()=>{const P=S.pp;return P&&P.end?'⏱ '+mmss(Math.max(0,Math.ceil((P.end-Date.now())/1000))):''};
function ppTick(){const P=S.pp;if(!P||!P.end||P.over)return clearInterval(S.ppT);const e=$('ppClock');if(e){e.textContent=ppClock();e.classList.toggle('low',P.end-Date.now()<120e3)}
 if(Date.now()>=P.end){clearInterval(S.ppT);P.skipped=P.qs.length-P.res.length;while(P.res.length<P.qs.length)P.res.push({q:P.qs[P.res.length],ok:false});sfx('bad');ppEnd()}}
function ppNext(){const P=S.pp;if(!P||P.over)return;if(P.i>=P.qs.length)return ppEnd();const q=P.qs[P.i],n=P.qs.length,last=P.i>=n-1,go=last?'See my results →':'Next question →';
 askCard(q,{title:`${P.fin?'🎓 Final Exam':'📋 Set'} · ${P.i+1} of ${n}`,noHint:true,stakes:true,lostTxt:'One try per question.',lostGo:go,go,
  lost:()=>{if(P.over)return;P.res.push({q,ok:false});P.i++;ppNext()},done:(q2,first)=>{if(P.over)return;if(first)P.score++;P.res.push({q,ok:!!first});P.i++;ppNext()}});
 if(P.end){const k=$('ovBox').querySelector('.ovk');if(k)k.insertAdjacentHTML('beforeend',` <span class="ppclock" id="ppClock">${ppClock()}</span>`)}}
function ppEnd(){const P=S.pp;if(!P||P.over)return;P.over=true;clearInterval(S.ppT);S.trackExtra=null;const n=P.qs.length,sc=P.score,pct=Math.round(100*sc/n),D=P.fin?null:SETS[S.set];
 if(P.fin){J.final=J.final||{};J.final[S.course]=Math.max(J.final[S.course]||0,sc);track({topic:'Final Exam',correct:pct>=70,slip:pct>=70?'':'below 70%',score:sc,of:n})}
 else track({topic:'Set: '+D.t,correct:pct>=80,slip:pct>=80?'':'below 80%',score:sc,of:n,set:S.set});
 xp(sc*5);saveJ();renderJ();badgeCheck();buildModes();if(pct>=80){sfx('win');if(window.ddParty)ddParty.big();confetti()}
 const by=new Map();for(const r of P.res){const a=areaOf(r.q.kind),b=by.get(a)||{n:0,ok:0};b.n++;if(r.ok)b.ok++;by.set(a,b)}const rows=[...by].sort((x,y)=>x[1].ok/x[1].n-y[1].ok/y[1].n);
 ovShow(`<p class="ovk">${P.fin?'🎓 Final Exam':'📋 '+esc(D.t)} · CHEM ${S.course}</p><h3 id="ovT">${pct>=90?'Excellent!':pct>=70?'Nice work':'Keep practicing'}</h3><div class="chkres">${sc}/${n} <small>(${pct}%)</small></div>
  <table class="prtab artab"><thead><tr><th>Topic</th><th>Right</th><th></th></tr></thead><tbody>${rows.map(([a,b])=>`<tr class="${b.ok<b.n?'re':''}"><td>${esc(a.t)}</td><td>${b.ok}/${b.n}</td><td>${b.ok<b.n&&a.go[S.course]?`<button type="button" class="dd-btn-quiet" data-a="${AREAS.indexOf(a)}">📚 Review</button>`:'✓'}</td></tr>`).join('')}</tbody></table>
  ${P.skipped?`<p class="tip">⏱ Time ran out with ${P.skipped} question${P.skipped>1?'s':''} left; they count as missed.</p>`:''}<p class="tip">${P.fin?'📚 opens the lesson for a topic you missed. Missed cards also come back in your next Skill Check.':'Your teacher sees this score in the class report.'}</p>${sessTxt()}
  <button type="button" class="dd-btn" id="goBtn">↻ ${P.fin?'New Final Exam':'Try this set again'}</button><div class="row2"><button type="button" class="dd-btn-quiet" id="toSiege">🏰 Back to the siege</button></div>`,'end');
 $('ovBox').querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>goArea(AREAS[+b.dataset.a]));$('goBtn').onclick=()=>{ovHide();ppStart(P.fin)};
 $('toSiege').onclick=()=>{ppStop();S.set=null;S.mode='siege';ui.mode='siege';S.lv=ui.lv[S.course+'siege']||0;saveUI();buildModes();buildLv();loadLevel()}}
function goArea(a){const g=a.go[S.course];if(!g)return;ppStop();S.set=null;S.mode=g[0];ui.mode=S.mode;const i=g[1]?defsNow().findIndex(d=>d.id===g[1]):0;S.lv=Math.max(0,i);ui.lv[S.course+S.mode]=S.lv;saveUI();buildModes();buildLv();loadLevel();goTop()}
/* teachers: the set links */
function setsPanel(){const base=location.href.split(/[?#]/)[0],cls=params.get('class'),url=(id,c)=>`${base}?course=${c}&set=${id}${cls?'&class='+encodeURIComponent(cls):''}`,rows=Object.entries(SETS).filter(([,D])=>!D.own).flatMap(([id,D])=>(D.c?[D.c]:COURSES).map(c=>[id,D,c]));
 ovShow(`<p class="ovk">Teachers</p><h3 id="ovT">📋 Assignable sets</h3><p>Send a link. Everyone who opens it gets the <b>same 10 questions</b>, one try each, and each score shows in your class report as “Set: …”.</p>
  <table class="prtab"><thead><tr><th>Set</th><th>Class</th><th></th></tr></thead><tbody>${rows.map(([id,D,c])=>`<tr><td>${esc(D.t)}</td><td>CHEM ${c}</td><td class="setbtns"><button type="button" class="dd-btn-quiet" data-copy="${esc(url(id,c))}">📋 Copy link</button> <a href="${esc(url(id,c))}">Open</a></td></tr>`).join('')}</tbody></table>
  <h4 class="ownh">🛠️ Make your own set</h4><p>Pick how many of each kind (${OWN_MAX} at most). Everyone with your link gets the same questions, in the same order.</p>
  <div class="ownhead"><label>Class <select id="ownC"><option value="3A">CHEM 3A</option><option value="1B">CHEM 1B</option></select></label><label>Title <input id="ownT" maxlength="40" placeholder="Buffer quiz 1"></label></div>
  <div class="ownlist" id="ownList"></div><p class="ownn" id="ownN"></p><button type="button" class="dd-btn" id="ownMake">Make the link</button><div id="ownOut" aria-live="polite"></div>
  <div class="row2"><button type="button" class="dd-btn-quiet" id="xBtn">✕ Close</button></div>`,'report');
 $('ownC').value=S.course;$('ownC').onchange=ownForm;ownForm();
 $('xBtn').onclick=ovHide;$('ovBox').querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>{const u=b.dataset.copy;try{navigator.clipboard.writeText(u).then(()=>toast('Link copied.'),()=>toast(u,8000))}catch(e){toast(u,8000)}})}

/* ---------- 🧑‍🏫 misconception coach: the same mix-up 3 times (within a week) brings a 30-second lesson, at most once in 2 days per mix-up ---------- */
function coach(tag){if(!tag||PROJ)return '';const c=MISCON.find(x=>x.id===tag);if(!c)return '';J.mis=J.mis||{};const now=Date.now(),m=J.mis[tag]=J.mis[tag]||{n:0,at:0,last:0};if(now-m.last>7*DAY)m.n=0;m.n++;m.last=now;
 if(m.n<3||now-m.at<2*DAY){saveJ();return ''}m.n=0;m.at=now;J.coached=(J.coached||0)+1;saveJ();
 return `<details class="coach" open><summary>🧑‍🏫 Coach: this mix-up came up 3 times. The 30-second fix: <b>${c.t}</b></summary><p>${MD(c.l)}</p></details>`}

/* ---------- 📽️ class siege report (projector only, never saved): which cards the room missed ---------- */
S.pr=[];
function projReport(){if(S.ov==='card')return toast('Finish this card first.');const L=S.pr,n=L.length,first=L.filter(x=>!x.miss&&!x.shown).length,by={};L.forEach(x=>{const b=by[x.t]=by[x.t]||{n:0,miss:0,shown:0};b.n++;b.miss+=x.miss;b.shown+=x.shown?1:0});
 const sc=b=>b.miss+b.shown*2,rows=Object.entries(by).sort((a,b)=>sc(b[1])-sc(a[1])),re=rows.filter(([,b])=>b.miss>=2||b.shown);
 const txt=`Buffer Tower Defense class siege (CHEM ${S.course}, ${today()}): ${n} cards, ${first} right on the first call.\n`+rows.map(([t,b])=>`${t}: ${b.n} card${b.n>1?'s':''}, ${b.miss} wrong call${b.miss===1?'':'s'}${b.shown?', answer shown':''}`).join('\n')+(re.length?`\nReteach: ${re.map(r=>r[0]).join('; ')}`:'');
 ovShow(`<p class="ovk">📽️ Class siege report · this session</p><h3 id="ovT">${n?`${first} of ${n} cards right on the first call (${Math.round(100*first/n)}%)`:'No cards answered yet'}</h3>
  ${n?`<table class="prtab"><thead><tr><th>Card</th><th>Cards</th><th>Wrong calls</th></tr></thead><tbody>${rows.map(([t,b])=>`<tr class="${b.miss>=2||b.shown?'re':''}"><td>${esc(t)}</td><td>${b.n}</td><td>${b.miss}${b.shown?' · 👀 shown':''}</td></tr>`).join('')}</tbody></table>
  <p class="tip">${re.length?`🔁 <b>Reteach</b>: ${re.map(r=>esc(r[0])).join(', ')}.`:'✅ Nothing stood out: every card type took at most one wrong call.'} Nothing here is saved or sent.</p>`:'<p>Play the class siege: each card the room answers shows up here.</p>'}
  <div class="shopbtns">${n?'<button type="button" class="dd-btn" id="prCopy">📋 Copy as text</button>':''}<button type="button" class="dd-btn-quiet" id="prNew">↻ New class siege</button><button type="button" class="dd-btn-quiet" id="xBtn">✕ Close</button></div>`,'report');
 $('xBtn').onclick=ovHide;$('prNew').onclick=loadLevel;if($('prCopy'))$('prCopy').onclick=()=>{try{navigator.clipboard.writeText(txt).then(()=>toast('Copied. Paste it into your notes.'),()=>toast('Copy did not work here.'))}catch(e){toast('Copy did not work here.')}}}

/* ---------- 🧪 Buffer Lab: free play ---------- */
function sbPairs(){return PAIRS.filter(p=>!p.body&&(S.course==='1B'||p.lvl==='3A'))}
function sbState(){const s=ui.sb||{},ok=s.pid==='water'||sbPairs().some(p=>p.id===s.pid);return {pid:ok?s.pid:'acetic',ha:s.ha!=null?s.ha:5,a:s.a!=null?s.a:5}}
function sbBeaker(){const s=sbState();return s.pid==='water'?{type:'water',pair:null,ha:0,a:0,xs:0,u:1e-4,V:0.1}:{type:'hh',pair:s.pid,ha:Math.round(s.ha*10),a:Math.round(s.a*10),xs:0,u:1e-4,V:0.1}}
function sbBand(){const s=sbState();if(s.pid==='water')return [6,8];const k=pKa2(PAIR[s.pid]);return [r2(k-1),r2(k+1)]}
function sbInit(){const s=sbState(),sel=$('sbPair');sel.innerHTML=sbPairs().map(p=>`<option value="${p.id}">${p.acid} / ${p.base} (pKa ${pKa2(p).toFixed(2)})</option>`).join('')+'<option value="water">Plain water (no buffer)</option>';sel.value=s.pid;S.sbQ=[];
 const amt=()=>{const t=sbState(),w=t.pid==='water',p=PAIR[t.pid];$('sbHA').textContent=t.ha.toFixed(1);$('sbA').textContent=t.a.toFixed(1);$('sbAmts').classList.toggle('off',w);$('sbAmts').querySelectorAll('button').forEach(b=>b.disabled=w||(+b.dataset.d<0?t[b.dataset.s]<=0:t[b.dataset.s]>=10));$('sbHAl').textContent=w?'Weak acid':p.acid;$('sbAl').textContent=w?'Conjugate base':p.base};amt();
 sel.onchange=()=>{ui.sb=Object.assign(sbState(),{pid:sel.value});saveUI();amt();sbFill()};
 $('sbAmts').querySelectorAll('button').forEach(b=>b.onclick=()=>{const t=sbState(),k=b.dataset.s;t[k]=Math.max(0,Math.min(10,r2(t[k]+(+b.dataset.d)*0.5)));ui.sb=t;saveUI();amt();sbFill()});
 $('sbDrops').querySelectorAll('button').forEach(b=>b.onclick=()=>sbDrop(b.dataset.w))}
function sbFill(){const G=S.G;if(S.ov)return;G.B=sbBeaker();G.band=sbBand();G.net=0;G.cr=[];G.spawn=[];G.state='prep';S.sbQ=[];S.curveKey='';S.paused=false;const s=sbState();
 log(s.pid==='water'?'🧪 Beaker: 100 mL of plain water, pH 7.00.':`🧪 Beaker: ${s.ha.toFixed(1)} mmol ${PAIR[s.pid].acid} + ${s.a.toFixed(1)} mmol ${PAIR[s.pid].base} in 100 mL → pH ${phNow(G).toFixed(2)}`);prepUI()}
function sbDrop(w){const G=S.G;if(S.ov)return;if(G.state==='wave'){G.spawn.push(...parseWave(w,Date.now()%1e5));S.sbQ.push(w);return}S.sbQ=[w];S.sbPh0=phNow(G);G.sbWave=w;startWave(G);S.waveAt=performance.now();hud();sfx('ding')}
function sbDone(){const G=S.G,ph=phNow(G),n=waveCount(S.sbQ.join('')),parts=[];if(n.H)parts.push(`${n.H} H₃O⁺`);if(n.O)parts.push(`${n.O} OH⁻`);if(n.D)parts.push(`${n.D*10} mL water`);
 log(`➕ ${parts.join(' + ')}: pH ${S.sbPh0.toFixed(2)} → <b>${ph.toFixed(2)}</b>${Math.abs(ph-S.sbPh0)<0.1&&(n.H||n.O)?' (the buffer held)':Math.abs(ph-S.sbPh0)>1?' (a big move)':''}`);S.sbQ=[];S.logN={};prepUI()}
function sbRead(){const e=$('sbRead'),G=S.G;if(!e||!G||!G.B||!S.def.sandbox)return;const B=G.B,ph=phNow(G),mL=Math.round(B.V*1000);let h;
 if(B.type==='water')h=`Plain water, ${mL} mL: no buffer. ${Math.abs(B.xs)<1e-9?'Nothing extra in it: pH <b>7.00</b>.':`${Math.abs(B.xs*0.1).toFixed(2)} mmol extra ${B.xs>0?'H₃O⁺':'OH⁻'} → pH <b>${ph.toFixed(2)}</b>. Every drop counts in full.`}`;
 else{const p=PAIR[B.pair],ha=B.ha*0.1,a=B.a*0.1,k=pKa2(p);h=`<b>${ha.toFixed(2)} mmol ${p.acid}</b> + <b>${a.toFixed(2)} mmol ${p.base}</b> in ${mL} mL → pH <b>${ph.toFixed(2)}</b>.`;
  if(ha<0.005||a<0.005)h+=` ⚠️ ${ha<0.005&&a<0.005?'The beaker is empty of buffer':`The ${ha<0.005?p.acid:p.base} is used up`}: this is no longer a buffer${Math.abs(B.xs)>0.01?`, and ${Math.abs(B.xs*0.1).toFixed(2)} mmol extra ${B.xs>0?'H₃O⁺':'OH⁻'} sets the pH`:''}.`;
  else{const hh=k+Math.log10(a/ha);h+=S.course==='1B'?` Henderson–Hasselbalch: ${k.toFixed(2)} + log(${a.toFixed(2)} / ${ha.toFixed(2)}) = ${hh.toFixed(2)}.${Math.abs(hh-ph)>0.05?' (The full calculation differs a little: one side is very small.)':''}`:` ${a>ha*1.05?`More ${p.base} than ${p.acid}: pH above the pKa (${k.toFixed(2)}).`:ha>a*1.05?`More ${p.acid} than ${p.base}: pH below the pKa (${k.toFixed(2)}).`:`Equal parts: pH = pKa = ${k.toFixed(2)}.`}`;
   h+=` Capacity: ${Math.floor(B.a+1e-9)} more H₃O⁺ or ${Math.floor(B.ha+1e-9)} more OH⁻ before a side runs out.`}}
 if(e._h!==h){e._h=h;e.innerHTML=h}}

/* ---------- 🏆 class board (games/brand/classboard.v1.js): opt-in, nickname only. Today's best Daily Siege wave (one board per class) and waves cleared this week. Boards live at mwboards/bt-<class>, b1-<class>, bw-<class>. ---------- */
let B3=null,B1=null,WKB=null;
const WK_CAP=40;function wkAdd(n){if(PROJ||!n)return;const td=today();J.wk=J.wk&&J.wk.d===td?J.wk:{d:td,n:0};const a=Math.min(n,WK_CAP-J.wk.n);if(a<=0)return;J.wk.n+=a;saveJ();if(WKB)try{WKB.post(a)}catch(e){}}
function boardPost(){const x=J.daily[S.course];if(!x||x.d!==today())return;const b=S.course==='1B'?B1:B3;if(b&&b.score()<x.best)try{b.post(x.best)}catch(e){}}
function boardShow(){if(!$('lbB3'))return;const one=S.course==='1B';$('lbB3').hidden=one;$('lbB1').hidden=!one;$('lbT1').textContent=`📅 Today: Daily Siege (CHEM ${S.course})`}
function boardInit(){const box=$('classBoard');if(!window.ddBoard||!ddBoard.make||PROJ){if(box)box.hidden=true;return}
 const base={id:GAME_KEY,period:'day',mode:'best',unit:'waves',who:'Defender'};
 ddBoard.init(Object.assign({},base,{prefix:'bt-',mount:'#lbB3',what:'best Daily Siege wave today (CHEM 3A)',empty:'No runs yet today. Play 📅 Daily Siege (CHEM 3A) to be first.'}));B3=ddBoard;
 B1=ddBoard.make(Object.assign({},base,{key:'d1b',prefix:'b1-',mount:'#lbB1',what:'best Daily Siege wave today (CHEM 1B)',empty:'No runs yet today. Play 📅 Daily Siege (CHEM 1B) to be first.'}));
 WKB=ddBoard.make({id:GAME_KEY,key:'week',prefix:'bw-',period:'week',mode:'total',mount:'#wkBody',chip:'#lbChip',what:'waves cleared this week',unit:'waves',who:'Defender',empty:'No waves yet this week. Clear a wave in any siege to be first.'});
 for(const c of COURSES){const x=J.daily[c],b=c==='1B'?B1:B3;if(x&&x.d===today()&&b.score()<x.best)try{b.post(x.best)}catch(e){}}
 $('lbTabs').querySelectorAll('[role=tab]').forEach(b=>b.onclick=()=>{const wk=b.id==='lbT2';$('lbT1').setAttribute('aria-selected',!wk);$('lbT2').setAttribute('aria-selected',wk);$('lbBody').hidden=wk;$('wkWrap').hidden=!wk;b.focus()});boardShow()}

/* ---------- 🌊 Field Cases (v2.3): read the case (3 cards), then hold that real buffer ---------- */
function fieldIntro(){const d=S.def,F=FIELD[d.field],n=FIELD_CASES.length;S.fq=null;
 ovShow(`<p class="ovk">${F.icon} Field Case ${S.lv+1} of ${n}</p><h3 id="ovT">${esc(F.t)}</h3><p>${F.who}</p><div class="ovgoal">Read the case (3 cards). Then: ${F.goal}</div><button type="button" class="dd-btn" id="goBtn">Read the case →</button>`,'intro');
 $('goBtn').onclick=()=>{ovHide();fieldCards(0)}}
function fieldCards(i){const F=FIELD[S.def.field];if(!i)S.fq=F.cards(S.course);const steps=S.fq,n=steps.length,p=PAIR[F.pair];
 askCard(steps[i],{title:`${F.icon} Field Case · card ${i+1} of ${n}`,go:i<n-1?'Next →':'Hold the pH →',done:()=>{if(i<n-1)return fieldCards(i+1);
  log(`${F.icon} ${esc(F.t)}: ${p.acid} / ${p.base} (pKa ${pKa2(p).toFixed(2)}) holds this one.`);toast(`${F.icon} Now hold pH ${F.band[0].toFixed(2)}–${F.band[1].toFixed(2)}. Build towers, then ▶ Start.`);prepUI()}})}

/* ---------- ✏️ Sketch it first (v2.3): predict the titration curve, graded after the run ---------- */
const SK_X=[0,.25,.5,.75];
function skStart(then){const t=S.titr;if(!t||(t.kind!=='wa'&&t.kind!=='wb'))return then();S.sk={g:[7,7,7,7],then};
 ovShow(`<p class="ovk">✏️ Before the run</p><h3 id="ovT">Sketch the curve first</h3><p>Drag the 4 points to where you think the pH will be as ${t.tn} goes in: at the <b>start</b>, <b>half-way</b> to equivalence, <b>at equivalence</b>, and <b>past it</b>. After the run you see how close you were.</p>
  <div class="ptwrap"><canvas id="skCv" class="ptcv skcv" role="img" aria-label="Your sketch of the titration curve. The sliders below move each point."></canvas></div>
  <div class="skrows">${SK_PTS.map(([k,l],i)=>`<label class="skrow"><span>${l}</span><input type="range" min="0" max="14" step="0.5" value="7" data-i="${i}" aria-label="${l}: pH"><b id="skV${i}">7.0</b></label>`).join('')}</div>
  <div class="cardbtns"><button type="button" class="dd-btn" id="skGo">Lock in my sketch →</button><button type="button" class="dd-btn-quiet" id="skSkip">Skip</button></div>`,'sketch');
 const cv=$('skCv'),set=(i,v)=>{v=Math.max(0,Math.min(14,Math.round(v*2)/2));S.sk.g[i]=v;const r=$('ovBox').querySelector(`.skrow input[data-i="${i}"]`);if(r)r.value=v;$('skV'+i).textContent=v.toFixed(1);skDraw()};
 $('ovBox').querySelectorAll('.skrow input').forEach(r=>r.oninput=()=>set(+r.dataset.i,+r.value));
 let drag=-1;const at=e=>{const r=cv.getBoundingClientRect(),L=S.sk.L;if(!L)return null;const x=e.clientX-r.left,y=e.clientY-r.top;let bi=0;SK_X.forEach((f,i)=>{if(Math.abs(L.L+f*L.PW-x)<Math.abs(L.L+SK_X[bi]*L.PW-x))bi=i});return {i:bi,v:(L.T+L.PH-y)/L.PH*14}};
 cv.addEventListener('pointerdown',e=>{const a=at(e);if(!a)return;drag=a.i;try{cv.setPointerCapture(e.pointerId)}catch(_){}set(a.i,a.v);e.preventDefault()});
 cv.addEventListener('pointermove',e=>{if(drag<0)return;const a=at(e);if(a)set(drag,a.v)});cv.addEventListener('pointerup',()=>drag=-1);cv.addEventListener('pointercancel',()=>drag=-1);
 $('skGo').onclick=()=>{t.sk=S.sk.g.slice();log(`✏️ Sketch locked in: ${SK_PTS.map(([,l],i)=>l.toLowerCase()+' '+t.sk[i].toFixed(1)).join(', ')}.`);const f=S.sk.then;S.sk=null;ovHide();f()};
 $('skSkip').onclick=()=>{const f=S.sk.then;S.sk=null;ovHide();f()};skDraw()}
function skDraw(){const cv=$('skCv');if(!cv||!S.sk)return;const W=cv.clientWidth||300,Hh=cv.clientHeight||190,dpr=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(W*dpr);cv.height=Math.round(Hh*dpr);
 const c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,Hh);const L=28,T=10,PW=W-L-14,PH=Hh-T-22,Y=p=>T+PH-p/14*PH;S.sk.L={L,T,PW,PH};
 c.strokeStyle='#e6ecf2';c.lineWidth=1;c.fillStyle='#6b7884';c.font='700 10px Inter,system-ui,sans-serif';c.textAlign='right';for(let p=0;p<=14;p+=2){c.beginPath();c.moveTo(L,Y(p));c.lineTo(L+PW,Y(p));c.stroke();c.fillText(p,L-4,Y(p)+3)}
 c.setLineDash([4,4]);c.strokeStyle='#9aa8b4';c.beginPath();c.moveTo(L,Y(7));c.lineTo(L+PW,Y(7));c.stroke();c.setLineDash([]);
 c.textAlign='center';['start','½-way','equiv.','past'].forEach((s,i)=>c.fillText(s,L+SK_X[i]*PW+(i?0:12),Hh-6));c.textAlign='right';c.fillText(`${S.titr.tn} →`,L+PW,Hh-6);
 const pts=S.sk.g.map((v,i)=>[L+SK_X[i]*PW,Y(v)]);c.strokeStyle='#e07b22';c.lineWidth=2.4;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
 pts.forEach(([x,y])=>{c.fillStyle='#e07b22';c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.arc(x,y,8,0,7);c.fill();c.stroke()})}
function skResult(){const t=S.titr;if(!t||!t.sk)return '';const g=skGrade(t,t.sk),n=g.filter(x=>x.ok).length;if(!t.skXp){t.skXp=1;xp(3*n);saveJ();renderJ()}
 return `<div class="sknote"><b>✏️ Your sketch: ${n} of 4 points close</b> (the orange dashes on the curve)<ul>${g.map(x=>`<li>${x.ok?'✅':'🔎'} <b>${x.l}</b>: you said ${x.v.toFixed(1)}. ${x.why}</li>`).join('')}</ul></div>`}

/* ---------- 🔬 Particle zoom (v2.3): what the buffer does, one particle at a time. A what-if: it never changes the game's beaker ---------- */
const ZN=20;
const zPart=t=>({t,x:.08+Math.random()*.84,y:.12+Math.random()*.8,vx:(Math.random()-.5)*.06,vy:(Math.random()-.5)*.06,tg:null,f:0,a:1});
function zBuild(){const Z=S.zoom,B=Z.B0;Z.ps=[];const add=(t,n)=>{for(let i=0;i<n;i++)Z.ps.push(zPart(t))};
 if(!Z.water){const nA=Math.max(0,Math.min(ZN,Math.round(B.a/Z.k)));add('A',nA);add('HA',ZN-nA)}add('W',Z.water?10:5);const xs=B.xs||0;
 if(xs>1e-9)add('H',Math.min(8,Math.max(1,Math.round(xs/Z.k))));if(xs<-1e-9)add('O',Math.min(8,Math.max(1,Math.round(-xs/Z.k))));Z.msg='';zRead()}
function zoomOpen(){const G=S.G;if(S.ov)return;if(!G||!G.B)return toast('Set up the beaker first.');const B=G.B,water=B.type==='water'||!B.pair;
 const p=water?null:B.pair==='blood'?PAIR.carbonic:PAIR[B.pair],k=water?1:Math.max((B.ha+B.a)/ZN,1e-9);S.zoom={k,p,water,B0:cloneB(B),was:S.paused,ps:[]};S.paused=true;
 const lab=(f,d)=>f.length<=5?f:d,la=water?'':lab(p.acid,'HA'),lb=water?'':lab(p.base,'A⁻');S.zoom.la=la;S.zoom.lb=lb;
 ovShow(`<p class="ovk">🔬 Zoom into the beaker</p><h3 id="ovT">${water?'Plain water: nothing to catch drops':`${p.acid} / ${p.base}, one particle at a time`}</h3>
  <div class="zwrap"><canvas id="zCv" class="zcv" role="img" aria-label="Particles in the beaker"></canvas></div><p class="zread" id="zRead" aria-live="polite"></p>
  <div class="zbtns"><button type="button" class="dd-btn" id="zH">+ H₃O⁺</button><button type="button" class="dd-btn" id="zO">+ OH⁻</button><button type="button" class="dd-btn-quiet" id="zR">↺ Start over</button></div>
  <p class="tip">${water?'Water has no weak acid or base in it, so every H₃O⁺ or OH⁻ stays free and moves the pH.':`${la===p.acid?'':`<b>HA</b> = ${p.acid} · <b>A⁻</b> = ${p.base}. `}${p.base} catches H₃O⁺: ${EQ.base(p)}<br>${p.acid} catches OH⁻: ${EQ.acid(p)}`}<br>Each ball stands for ${water?'one drop':'a share'} of the beaker. This is a what-if: your beaker in the game does not change.</p>
  <div class="row2"><button type="button" class="dd-btn-quiet" id="xBtn">✕ Close</button></div>`,'zoom');
 $('zH').onclick=()=>zAdd('H');$('zO').onclick=()=>zAdd('O');$('zR').onclick=zBuild;$('xBtn').onclick=zClose;zBuild();S.zoom.last=0;requestAnimationFrame(zLoop)}
function zClose(){const Z=S.zoom;if(Z)S.paused=Z.was;S.zoom=null;ovHide();hud()}
function zCount(){const Z=S.zoom,n={HA:0,A:0,H:0,O:0};for(const q of Z.ps)if(n[q.t]!=null&&!q.gone&&!q.tg)n[q.t]++;return n}
function zPH(){const Z=S.zoom,B=Z.B0;if(B.type==='dip')return null;const n=zCount(),c=cloneB(B);if(!Z.water){c.ha=n.HA*Z.k;c.a=n.A*Z.k}c.xs=(n.H-n.O)*Z.k;return beakerPH(c)}
function zRead(){const Z=S.zoom,e=$('zRead');if(!Z||!e)return;const n=zCount(),ph=zPH();
 e.innerHTML=`${Z.water?'':`<b>${Z.la}</b> ${n.HA} · <b>${Z.lb}</b> ${n.A} · `}free H₃O⁺ ${n.H} · free OH⁻ ${n.O}${ph!=null?` → <b>pH ${ph.toFixed(2)}</b>`:''}${Z.msg?`<br>${Z.msg}`:''}`}
function zAdd(t){const Z=S.zoom;if(!Z)return;const q=zPart(t);q.x=.5;q.y=-.05;q.vx=0;q.vy=0;Z.ps.push(q);const want=t==='H'?'A':'HA',foe=t==='H'?'O':'H',p=Z.p;
 const free=Z.ps.filter(z=>!z.gone&&!z.claim&&z!==q),near=list=>list.sort((a,b)=>Math.hypot(a.x-.5,a.y)-Math.hypot(b.x-.5,b.y))[0];
 const tg=near(free.filter(z=>z.t===want))||near(free.filter(z=>z.t===foe))||null;q.tg=tg;if(tg)tg.claim=1;
 Z.msg=tg?(tg.t===want?(t==='H'?`${p.base} + H₃O⁺ → ${p.acid} + H₂O: caught.`:`${p.acid} + OH⁻ → ${p.base} + H₂O: caught.`):'H₃O⁺ + OH⁻ → 2 H₂O: they cancel.')
  :Z.water?`No buffer: the ${t==='H'?'H₃O⁺':'OH⁻'} stays free and the pH moves a lot.`:`No ${t==='H'?p.base:p.acid} left: the ${t==='H'?'H₃O⁺':'OH⁻'} stays free, so the pH ${t==='H'?'drops':'jumps'} fast. The buffer’s capacity is used up.`;
 if(RM||S.lite)zHit(q);sfx(tg?'catch':'leak');zRead()}
function zHit(q){const Z=S.zoom,tg=q.tg;if(!tg){q.tg=null;return}q.gone=1;tg.claim=0;
 if(tg.t==='A'||tg.t==='HA'){tg.t=tg.t==='A'?'HA':'A';tg.f=1}else{tg.gone=1;Z.ps.push(Object.assign(zPart('W'),{x:tg.x,y:tg.y}))}Z.ps.push(Object.assign(zPart('W'),{x:q.x,y:q.y,f:1}));
 Z.ps=Z.ps.filter(z=>!z.gone);const ws=Z.ps.filter(z=>z.t==='W');if(ws.length>12)Z.ps.splice(Z.ps.indexOf(ws[0]),1);zRead()}
function zLoop(ts){const Z=S.zoom;if(!Z||S.ov!=='zoom')return;const dt=Math.min(.05,(ts-(Z.last||ts))/1000);Z.last=ts;
 for(const q of Z.ps){if(q.tg){const dx=q.tg.x-q.x,dy=q.tg.y-q.y,d=Math.hypot(dx,dy);if(d<.045){zHit(q);continue}const v=Math.min(d,1.1*dt);q.x+=dx/d*v;q.y+=dy/d*v;continue}
  if(!RM&&!S.lite){q.vx+=(Math.random()-.5)*.25*dt;q.vy+=(Math.random()-.5)*.25*dt;q.vx=Math.max(-.08,Math.min(.08,q.vx));q.vy=Math.max(-.08,Math.min(.08,q.vy));q.x+=q.vx*dt;q.y+=q.vy*dt;
   if(q.x<.06||q.x>.94){q.vx*=-1;q.x=Math.max(.06,Math.min(.94,q.x))}if(q.y<.1||q.y>.94){q.vy*=-1;q.y=Math.max(.1,Math.min(.94,q.y))}}q.f=Math.max(0,q.f-dt*1.5)}
 zDraw();requestAnimationFrame(zLoop)}
function zDraw(){const Z=S.zoom,cv=$('zCv');if(!Z||!cv)return;const W=cv.clientWidth||300,Hh=cv.clientHeight||220,dpr=Math.min(2,window.devicePixelRatio||1);if(cv.width!==Math.round(W*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(Hh*dpr)}
 const c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,Hh);const ph=zPH(),col=ph!=null?indColor(ph):'#cfe6f3';
 c.fillStyle=col+'33';c.strokeStyle='#5f7486';c.lineWidth=2;c.beginPath();c.roundRect?c.roundRect(4,4,W-8,Hh-8,16):c.rect(4,4,W-8,Hh-8);c.fill();c.stroke();
 const R=Math.max(11,Math.min(17,W/24)),st={HA:[KIND.acid.col,KIND.acid.dark,Z.la],A:[LQ.lb||KIND.base.col,KIND.base.dark,Z.lb],H:['#e0524a','#9e2a24','H₃O⁺'],O:['#3f7fd8','#24508f','OH⁻'],W:['#cfe6f3','#8fb3c9','H₂O']};
 c.textAlign='center';c.textBaseline='middle';
 for(const q of Z.ps){const [f,s,l]=st[q.t],x=8+q.x*(W-16),y=8+q.y*(Hh-16),r=q.t==='W'?R*.72:q.t==='H'||q.t==='O'?R*.95:R;c.globalAlpha=q.t==='W'?.75:1;
  if(q.f>0){c.fillStyle=`rgba(255,226,120,${q.f*.8})`;c.beginPath();c.arc(x,y,r+6,0,7);c.fill()}
  c.fillStyle=f;c.strokeStyle=s;c.lineWidth=2;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.stroke();if(q.t==='H'||q.t==='O'){c.setLineDash([3,2]);c.strokeStyle='#fff';c.beginPath();c.arc(x,y,r+3,0,7);c.stroke();c.setLineDash([])}
  c.fillStyle=q.t==='W'?'#35556b':'#fff';c.font=`800 ${l.length>4?Math.round(r*.62):Math.round(r*.78)}px Inter,system-ui,sans-serif`;c.fillText(l,x,y+.5)}c.globalAlpha=1;c.textBaseline='alphabetic'}

/* ---------- 🎨 the indicator's color, in words (and as a pattern in color-safe mode) ---------- */
const UNI_NAMES=[[0,'red'],[2,'red-orange'],[4,'orange'],[5.5,'yellow'],[7,'green'],[8.5,'blue-green'],[10,'blue'],[12,'indigo'],[14,'purple']];
function colorName(pH){const i=IND[S.ind];if(!i){let b=UNI_NAMES[0];for(const c of UNI_NAMES)if(Math.abs(c[0]-pH)<Math.abs(b[0]-pH))b=c;return b[1]}
 if(pH<=i.lo)return i.ca;if(pH>=i.hi)return i.cb;const x=(pH-i.lo)/(i.hi-i.lo),m=IMID[i.id];if(m)return x<.2?i.ca+' → '+m:x>.8?m+' → '+i.cb:m;return (x<.5?'pale ':'light ')+i.cb}
const PATS={red:'/',orange:'\\',yellow:'.',green:'|',blue:'-',pink:'x',indigo:'//',purple:'//'};
function liquidPattern(name,x0,y0,w,h){const k=name.split(/[ →-]+/).find(s=>PATS[s]);if(!k)return;const p=PATS[k];cx.save();cx.strokeStyle='rgba(20,30,40,.38)';cx.fillStyle='rgba(20,30,40,.4)';cx.lineWidth=1.3;const s=p==='//'?11:7;
 if(p==='.'){for(let y=y0;y<y0+h;y+=6)for(let x=x0+((y/6)%2)*3;x<x0+w;x+=6){cx.beginPath();cx.arc(x,y,1.1,0,7);cx.fill()}}
 else{cx.beginPath();if(p==='|')for(let x=x0;x<x0+w;x+=s){cx.moveTo(x,y0);cx.lineTo(x,y0+h)}if(p==='-')for(let y=y0;y<y0+h;y+=s){cx.moveTo(x0,y);cx.lineTo(x0+w,y)}
  if(p==='/'||p==='//'||p==='x')for(let x=x0-h;x<x0+w;x+=s){cx.moveTo(x,y0+h);cx.lineTo(x+h,y0)}if(p==='\\'||p==='x')for(let x=x0;x<x0+w+h;x+=s){cx.moveTo(x,y0+h);cx.lineTo(x-h,y0)}cx.stroke()}cx.restore()}

/* ---------- 🛠️ make your own set (v2.3): pick how many of each kind; the link carries the list ---------- */
const OWN_K={'3A':['acid','base','pair','sa','sb','neut','ph','dil','ind','bench','abg','why','field'],'1B':['acid','base','pair','sa','sb','neut','ph','hh','pka','ratio','cap','dil','ind','bench','ice','eqpt','abg','why','field']},OWN_MAX=20;
function ownParse(own,c){const ks=[];for(const part of String(own).split('.').slice(0,30)){const m=part.match(/^([a-z]+)(\d{1,2})$/);if(m&&OWN_K[c].includes(m[1]))for(let i=0;i<+m[2]&&ks.length<OWN_MAX;i++)ks.push(m[1])}
 const r=mulberry(setSeed(own+'|'+c));return ks.map(k=>[r(),k]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])}
const ownTitle=t=>String(t||'').replace(/[<>&"]/g,'').replace(/\s+/g,' ').trim().slice(0,40);
function ownForm(){const c=$('ownC').value;$('ownList').innerHTML=OWN_K[c].map(k=>`<label class="ownrow"><span>${REV_NAME[k]}</span><input type="number" min="0" max="5" value="0" data-k="${k}" inputmode="numeric" aria-label="${REV_NAME[k]}: how many"></label>`).join('');
 const tot=()=>{let n=0;$('ownList').querySelectorAll('input').forEach(i=>{const v=Math.max(0,Math.min(5,Math.floor(+i.value||0)));if(String(v)!==i.value&&i.value!=='')i.value=v;n+=v});$('ownN').textContent=`${n} question${n===1?'':'s'}${n>OWN_MAX?`: ${OWN_MAX} at most`:''}`;return n};
 $('ownList').querySelectorAll('input').forEach(i=>i.oninput=tot);tot();$('ownOut').innerHTML='';
 $('ownMake').onclick=()=>{const n=tot();if(!n)return $('ownOut').innerHTML='<p class="bad">Pick at least 1 question.</p>';if(n>OWN_MAX)return $('ownOut').innerHTML=`<p class="bad">${OWN_MAX} questions at most.</p>`;
  const code=[...$('ownList').querySelectorAll('input')].filter(i=>+i.value>0).map(i=>i.dataset.k+Math.floor(+i.value)).join('.'),t=ownTitle($('ownT').value),cls=params.get('class');
  const u=`${location.href.split(/[?#]/)[0]}?course=${c}&own=${code}${t?'&t='+encodeURIComponent(t):''}${cls?'&class='+encodeURIComponent(cls):''}`;
  $('ownOut').innerHTML=`<p class="ownurl"><code>${esc(u)}</code></p><div class="ownbtns"><button type="button" class="dd-btn" id="ownCopy">📋 Copy link</button><a href="${esc(u)}">Open the set ↗</a></div>`;
  $('ownCopy').onclick=()=>{try{navigator.clipboard.writeText(u).then(()=>toast('Link copied.'),()=>toast(u,8000))}catch(e){toast(u,8000)}}}}

/* ---------- 📡 Class Battle (v2.3): the projector runs the siege; each card goes to the students' phones, and the class's % right decides it ----------
   It uses the Final Boss Class Game's link (../finalexam/assets/cgnet.js: Firebase, or ?net=local to test in one browser) and that game's
   database rules (finalexam/tools/firebase-rules.json): games/<code>/{host, made, pub, players, ans}. Only the host writes pub. */
const BT_PASS=60,BT_SEC=40,FB_ASSETS='../finalexam/assets/',JS_LOADED={};
const loadJS=src=>JS_LOADED[src]||(JS_LOADED[src]=new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{delete JS_LOADED[src];no(new Error(src))};document.head.appendChild(s)}));
const btNet=()=>loadJS(FB_ASSETS+'cgnet.js').then(()=>CGNET.open());
const btJoinURL=code=>location.href.split(/[?#]/)[0]+'?join='+code+(params.get('net')==='local'?'&net=local':'');
const btName=n=>window.cgBadName&&cgBadName(n)?'🙈 Player':esc(n);
function btPub(p){const B=S.bt;if(B)B.net.set(`games/${B.code}/pub`,p).catch(()=>{})}
async function btHost(){if(S.ov==='card')return toast('Finish this card first.');if(S.bt)return btLobby(true);let net;
 toast('📡 Opening a class room…');try{net=await btNet()}catch(e){return toast('📡 Could not reach the class link. Check the internet and try again.',5000)}
 const code=CGNET.code(5),B={net,code,names:{},n:0,live:false,busy:false,key:''};
 try{await net.set('games/'+code,{host:net.uid,made:CGNET.TS,pub:{phase:'lobby',src:'buffertower'}})}catch(e){return toast('📡 Could not open a room. Try again.',5000)}
 S.bt=B;B.offP=net.on(`games/${code}/players`,v=>{B.names=v||{};btWho()});loadJS(FB_ASSETS+'namefilter.js').then(btWho,()=>{});btLobby(true)}
function btWho(){const B=S.bt,e=$('btWho');if(!B)return;const ps=Object.values(B.names).filter(p=>p&&p.name);$('projBat').textContent=B.live?`📡 Battle ${B.code} · ${ps.length} 📱`:'📡 Class Battle';if(!e)return;
 e.innerHTML=ps.length?`<b>${ps.length} joined:</b> ${ps.map(p=>btName(p.name)).join(' · ')}`:'Nobody has joined yet.';const g=$('btGo');if(g)g.disabled=!ps.length}
function btLobby(){const B=S.bt;if(!B||S.ov)return;const url=btJoinURL(B.code);
 ovShow(`<p class="ovk">📡 Class Battle</p><h3 id="ovT">Join on your phone</h3><div class="btjoin"><div class="btqr" id="btQR" aria-hidden="true"></div><div><p>Go to <b>${esc(url.replace(/^https?:\/\//,'').split('?')[0])}</b> and type the code, or scan the QR code:</p><p class="btcode">${B.code}</p></div></div>
  <p id="btWho" class="btwho" aria-live="polite"></p><p class="tip">Each tower card goes to every phone. The class needs <b>${BT_PASS}% right</b> to build it, and everyone sees why each wrong answer is wrong. You place the towers and start the waves here. Nothing is graded or saved.</p>
  <div class="shopbtns">${B.live?'<button type="button" class="dd-btn" id="btBack">Back to the battle</button><button type="button" class="dd-btn-quiet" id="btStop">■ End the battle</button>':'<button type="button" class="dd-btn" id="btGo" disabled>▶ Start the battle</button><button type="button" class="dd-btn-quiet" id="btStop">✕ Cancel</button>'}</div>`,'report');
 const q=$('btQR');loadJS(FB_ASSETS+'qrcode.js').then(()=>{try{const qr=qrcode(0,'M');qr.addData(url);qr.make();q.innerHTML=qr.createSvgTag({cellSize:4,margin:2,scalable:true})}catch(e){}},()=>{});btWho();
 if($('btGo'))$('btGo').onclick=()=>{B.live=true;ovHide();btPub({phase:'wait',msg:'The battle is on! Watch the big screen. A question comes each time a tower is built.'});btWho();toast('📡 Battle on: tap a pad, and the card goes to every phone.',4000)};
 if($('btBack'))$('btBack').onclick=ovHide;$('btStop').onclick=()=>{btPub({phase:'end',msg:'The battle is over. Thanks for playing!'});if(B.offP)B.offP();S.bt=null;$('projBat').textContent='📡 Class Battle';ovHide()}}
function btSync(msg){const B=S.bt,G=S.G;if(!B||!B.live||B.busy||!G)return;if(msg)B.hold=Date.now()+5000;else if(B.hold>Date.now()&&G.state!=='wave')return;   /* a result message stays up a few seconds */
 const m=msg||(G.state==='wave'?`🌊 Wave ${G.wave+1} is coming down the tube!`:'Watch the big screen: a question comes each time a tower is built.');if(m===B.key)return;B.key=m;btPub({phase:'wait',msg:m})}
function btAsk(q0,o){const B=S.bt,q=q0.type==='pt'?null:toMC(q0);if(!q||!q.options||q.options.length<2)return askCard(q0,Object.assign({},o,{local:1}));
 const opts=q.options.slice(0,4);if(!opts.includes(q.answer))opts[opts.length-1]=q.answer;const ik='q'+(++B.n),ans=opts.indexOf(q.answer);
 B.busy=true;B.key='';B.cur={q,q0,o,ik,opts,ans,end:Date.now()+BT_SEC*1000,got:{}};S.card=null;
 btPub({phase:'q',ik,q:{p:MD(q.prompt),c:opts.map(x=>MD(x)),t:q.topic,end:B.net.now()+BT_SEC*1000}});
 B.offA=B.net.on(`games/${B.code}/ans/${ik}`,v=>{if(B.cur&&B.cur.ik===ik){B.cur.got=v||{};btQDraw()}});
 ovShow(`<p class="ovk">📡 Class Battle · ${esc(o.title||'Earn it')}</p><p class="prompt" id="ovT">${MD(q.prompt)}</p><div class="btopts">${opts.map((x,i)=>`<div class="btopt" data-i="${i}"><i>${'ABCD'[i]}</i><span>${MD(x)}</span><em class="btbar"><b></b></em><small></small></div>`).join('')}</div>
  <p class="btstat" id="btStat" aria-live="polite"></p><div class="cardbtns"><button type="button" class="dd-btn" id="btRev">Reveal now</button></div><div class="nfb" id="nfb" role="status" aria-live="polite"></div>`,'battle');
 $('btRev').onclick=btReveal;clearInterval(B.tick);B.tick=setInterval(()=>{const C=B.cur;if(!C||C.done)return clearInterval(B.tick);btQDraw();if(Date.now()>=C.end)btReveal()},500);btQDraw()}
function btQDraw(){const B=S.bt,C=B&&B.cur,e=$('btStat');if(!C||C.done||!e)return;const on=Object.values(B.names).filter(p=>p&&p.name&&p.on!==false).length,n=Object.keys(C.got).length;
 e.textContent=`⏱ ${Math.max(0,Math.ceil((C.end-Date.now())/1000))} s · ${n} of ${Math.max(on,n)} answered`;if(on&&n>=on&&Date.now()<C.end-1500)C.end=Date.now()+1500}
function btReveal(){const B=S.bt,C=B&&B.cur;if(!C||C.done)return;C.done=true;clearInterval(B.tick);if(B.offA)B.offA();
 const cnt=[0,0,0,0];Object.values(C.got).forEach(v=>{if(v&&v.a>=0&&v.a<4)cnt[v.a]++});const tot=cnt.reduce((a,b)=>a+b,0),pct=tot?Math.round(100*cnt[C.ans]/tot):0,ok=tot>0&&pct>=BT_PASS,q=C.q;
 let mw=-1;cnt.forEach((n,i)=>{if(i!==C.ans&&n>0&&(mw<0||n>cnt[mw]))mw=i});const wn=C.opts.map(x=>MD((q.whyNot&&q.whyNot[x])||''));
 btPub({phase:'rev',ik:C.ik,q:{p:MD(q.prompt),c:C.opts.map(x=>MD(x)),t:q.topic},r:{a:C.ans,pct,n:tot,ok,why:MD(q.why),x:wn}});if(PROJ)S.pr.push({t:q.topic,miss:ok?0:1,shown:false});
 $('ovBox').querySelectorAll('.btopt').forEach(e=>{const i=+e.dataset.i,n=cnt[i];e.classList.toggle('right',i===C.ans);e.classList.toggle('wrong',i===mw);e.querySelector('.btbar b').style.width=(tot?100*n/tot:0)+'%';e.querySelector('small').textContent=`${n} (${tot?Math.round(100*n/tot):0}%)`});
 $('btRev').hidden=true;$('btStat').textContent=`${tot} answered`;sfx(ok?'ding':'bad');if(ok&&window.ddParty)try{ddParty.small&&ddParty.small()}catch(e){}
 $('nfb').innerHTML=`<div class="${ok?'good':'bad'}">${ok?`✅ <b>${pct}% right</b>: the class earned it!`:tot?`❌ <b>${pct}% right</b>: the class needed ${BT_PASS}%.`:'❌ Nobody answered.'}<br>Answer: <b>${'ABCD'[C.ans]}</b>. ${MD(q.why)}${mw>=0&&wn[mw]?`<br>🔎 Most picked wrong answer, <b>${'ABCD'[mw]}</b>: ${wn[mw]}`:''}</div>${methodH(q.method)}<button type="button" class="dd-btn" id="cGo">${ok||!C.o.cancel?esc(C.o.go||'Build it →'):'No tower this time: back to the siege →'}</button>`;
 $('cGo').onclick=()=>{const o=C.o;B.cur=null;B.busy=false;ovHide();btSync(ok?'✅ The class earned it! Watch the big screen.':'Watch the big screen: the next question comes soon.');if(ok||!o.cancel){if(o.done)o.done(C.q0,ok)}else o.cancel()};$('cGo').focus({preventScroll:true})}
/* the phone: join with a nickname, then answer A–D. Only reads pub and writes its own player row and answers. */
async function btPhone(raw){const code=String(raw).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8),P=$('btPhone');document.body.classList.add('btphone');P.hidden=false;
 const S2={code,me:null,ans:null,pub:null,net:null,name:ui.btName||''};const draw=()=>btPDraw(S2);P.innerHTML=`<div class="btp"><p class="btp-k">🛡️ Buffer Tower Defense · Class Battle</p><p>Connecting…</p></div>`;
 try{S2.net=await btNet()}catch(e){P.innerHTML='<div class="btp"><p class="btp-k">🛡️ Class Battle</p><p>Could not connect. Check your internet, then reload this page.</p></div>';return}
 loadJS(FB_ASSETS+'namefilter.js').catch(()=>{});S2.net.on(`games/${code}/pub`,v=>{const ik=S2.pub&&S2.pub.ik;S2.pub=v;if(!v||v.ik!==ik)S2.ans=null;S2.seen=1;draw()});
 S2.net.on(`games/${code}/players/${S2.net.uid}`,v=>{S2.me=v;draw()});S2.draw=draw;btP=S2;draw()}
let btP=null;
function btPDraw(S2){const P=$('btPhone'),pub=S2.pub,me=S2.me;let h=`<p class="btp-k">🛡️ Class Battle · ${esc(S2.code)}</p>`;
 if(!S2.seen)h+='<p>Connecting…</p>';
 else if(!pub)h+=`<p>No class battle with code <b>${esc(S2.code)}</b> right now. Check the code on the big screen.</p>`;
 else if(pub.phase==='end')h+=`<p class="btp-big">${esc(pub.msg||'The battle is over.')}</p>`;
 else if(!me||!me.name)h+=`<label class="btp-l" for="btpName">Your nickname</label><input id="btpName" class="num" maxlength="16" autocomplete="off" value="${esc(S2.name)}" placeholder="Nickname"><p class="bad" id="btpErr"></p><button type="button" class="dd-btn" id="btpJoin">Join →</button>`;
 else if(pub.phase==='q'&&pub.q){const sel=S2.ans;h+=`<p class="btp-t">${esc(pub.q.t||'')}</p><p class="prompt">${pub.q.p}</p><div class="btp-opts">${pub.q.c.map((x,i)=>`<button type="button" class="nopt${sel===i?' sel':''}" data-i="${i}"><i>${'ABCD'[i]}</i> ${x}</button>`).join('')}</div><p class="tip">${sel==null?'Tap your answer.':`Locked in: <b>${'ABCD'[sel]}</b>. You can change it until the reveal.`}</p>`}
 else if(pub.phase==='rev'&&pub.r){const r=pub.r,mine=S2.ans,right=mine===r.a;h+=`<p class="btp-big">${mine==null?'⏱ No answer this time.':right?'✅ Right!':'❌ Not this time.'}</p><p class="prompt">${pub.q.p}</p><p>Answer: <b>${'ABCD'[r.a]}</b> ${pub.q.c[r.a]}</p>${mine!=null&&!right&&r.x[mine]?`<p class="bad">🔎 You picked <b>${'ABCD'[mine]}</b>: ${r.x[mine]}</p>`:''}<p class="tip">${r.why}</p><p class="btp-class">Class: <b>${r.pct}% right</b> ${r.ok?'· ✅ tower built':'· ❌ no tower'}</p>`}
 else h+=`<p class="btp-big">${esc(pub.msg||'You’re in! Watch the big screen.')}</p><p class="tip">You joined as <b>${esc(me.name)}</b>.</p>`;
 P.innerHTML=`<div class="btp">${h}</div>`;
 if($('btpJoin')){const go=()=>{const n=$('btpName').value.trim().slice(0,16);if(n.length<2)return $('btpErr').textContent='Type a nickname (2 letters or more).';if(window.cgBadName&&cgBadName(n))return $('btpErr').textContent='Pick a different nickname.';
   S2.name=n;ui.btName=n;saveUI();const pth=`games/${S2.code}/players/${S2.net.uid}`;S2.net.set(pth,{name:n,team:-1,t:CGNET.TS,on:true}).then(()=>{try{S2.net.presence(pth+'/on')}catch(e){}},()=>{$('btpErr').textContent='Could not join. Check the code and try again.'})};
  $('btpJoin').onclick=go;$('btpName').addEventListener('keydown',e=>{if(e.key==='Enter')go()})}
 P.querySelectorAll('.btp-opts .nopt').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;S2.ans=i;S2.net.set(`games/${S2.code}/ans/${pub.ik}/${S2.net.uid}`,{a:i,t:CGNET.TS}).catch(()=>{});btPDraw(S2)})}

/* ---------- wiring ---------- */
$('mainBtn').onclick=mainTap;$('blastBtn').onclick=blastTap;$('playHint').onclick=playHint;
/* ⏩ say once a wave why it sped up; the Fast button lights while it runs */
const FF_MSG='⏩ Nothing can catch these: fast-forwarding';
function ffNote(G,ff){const b=$('speedBtn');b.classList.toggle('auto',ff);if(!ff){if(S.mmsg===FF_MSG)meter('');return}if(S.mmsg!==FF_MSG)meter(FF_MSG);
 if(G.ffWave===G.wave)return;G.ffWave=G.wave;log('⏩ No tower on the board can catch what is left, and you have no build, refill or blast that could: the wave fast-forwarded to the beaker.')}
$('speedBtn').onclick=()=>{S.fast=!S.fast;$('speedBtn').setAttribute('aria-pressed',S.fast)};
$('sndBtn').setAttribute('aria-pressed',SND);$('sndBtn').onclick=()=>{SND=!SND;ui.snd=SND;saveUI();$('sndBtn').setAttribute('aria-pressed',SND);$('sndBtn').textContent=SND?'🔊 Sound':'🔇 Sound';if(SND)ac()};
document.addEventListener('pointerdown',()=>ac(),{once:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S.G&&S.G.state==='wave'){S.paused=true;hud()}});
{let armed=0;$('resetBtn').onclick=()=>{if(!armed){$('resetBtn').textContent='Tap again to confirm';armed=setTimeout(()=>{armed=0;$('resetBtn').textContent='Reset progress'},4000);return}clearTimeout(armed);armed=0;J=jBlank();saveJ();$('resetBtn').textContent='Reset progress';renderJ();buildLv();buildModes();buildRef()}}
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target.tagName;if((t==='INPUT'||t==='TEXTAREA')&&e.key!=='Escape')return;
 if(S.ov&&e.key==='Escape'){const x=$('xBtn')||$('cCancel');if(x&&!x.hidden){e.preventDefault();x.click()}}
 else if(S.ov==='card'&&/^[1-4a-dA-D]$/.test(e.key)){const b=$('ovBox').querySelectorAll('.nopt')[/\d/.test(e.key)?e.key-1:'abcd'.indexOf(e.key.toLowerCase())];if(b&&!b.disabled)b.click()}
 else if(!S.ov&&e.key===' '&&e.target===document.body){e.preventDefault();mainTap()}});
if(!matchMedia('(max-width:1000px)').matches){$('journey').open=true}
/* deep links: ?course=3A|1B&mode=learn|siege|endless&level=N */
{const c=(params.get('course')||'').toUpperCase(),m=(params.get('mode')||'').toLowerCase(),l=Math.floor(+params.get('level')||0);if(COURSES.includes(c))S.course=c;if(MODES.some(x=>x.id===m))S.mode=m;
 S.lv=l>0?l-1:(ui.lv[S.course+S.mode]||0);
 const st=params.get('set');if(st&&SETS[st]){S.set=st;if(SETS[st].c)S.course=SETS[st].c;S.mode='check';S.lv=0}
 const own=params.get('own');if(own&&!(st&&SETS[st])){const oc=COURSES.includes(c)?c:'3A',ks=ownParse(own,oc);if(ks.length){const id='own-'+oc+'-'+own;SETS[id]={t:ownTitle(params.get('t'))||'Your teacher’s set',c:oc,k:ks,own:true};S.set=id;S.course=oc;S.mode='check';S.lv=0}}}
S.ind=IND[ui.ind]?ui.ind:'uni';S.lite=!!ui.lite;document.body.classList.toggle('lite',S.lite);setPal();viewOpts();
$('cvTab').hidden=!ui.cvTab;$('cvTabBtn').setAttribute('aria-expanded',!!ui.cvTab);$('cvTabBtn').onclick=()=>{const b=$('cvTab');b.hidden=!b.hidden;ui.cvTab=!b.hidden;saveUI();$('cvTabBtn').setAttribute('aria-expanded',ui.cvTab);curveTable()};
$('setsLink').onclick=e=>{e.preventDefault();setsPanel()};
$('joinF').onsubmit=e=>{e.preventDefault();const c=$('joinIn').value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length<4){$('joinMsg').textContent='Type the code on the big screen.';$('joinIn').focus();return}location.href=btJoinURL(c)};
if(PROJ){document.body.classList.add('proj');$('projBar').hidden=false;$('projRep').onclick=projReport;$('projBat').onclick=btHost;$('projExit').onclick=e=>{e.preventDefault();params.delete('project');location.search=params.toString()};if(!params.get('mode'))S.mode='daily'}
const JOIN=params.get('join');
if(JOIN)btPhone(JOIN);else{buildModes();buildCourses();buildLv();buildRef();renderJ();fit();loadLevel();requestAnimationFrame(loop);boardInit();
 if(!PROJ&&['mode','set','own','try','level'].some(k=>params.get(k)))setTimeout(goTop,60)}   /* deep links (vet.html, Canvas) land on the game, like a tile tap */
/* 🔎 ?try=<card kind> opens one card of that kind (the vetting checklist, vet.html, links here) */
{const tk=params.get('try');if(tk&&!JOIN&&REV_KINDS.includes(tk))setTimeout(()=>{ovHide();askCard(cardFor(tk,S.course,{}),{title:`Preview: ${REV_NAME[tk]} (CHEM ${S.course})`,go:'↻ Another one',done:()=>location.reload()})},400)}
if(window.ddTour)ddTour.init({id:'buffertower',button:'#tourSlot',steps:TOUR_STEPS,isNew:()=>!PROJ&&!JOIN&&!J.xp&&!J.correct&&!params.get('mode')});
/* 📺 Present to class (present.js): ?present or Shift+P sends the tower and blast cards to the Final Boss Class Game */
function cgpMake(n){const out=[],seen=new Set(),ks=S.course==='1B'?['pair','pka','cap','base','acid','sa','sb','dil','ind']:['acid','base','pair','sa','sb','neut','dil','ind','bench'];
 for(let k=0;k<n*20&&out.length<n;k++){const q=cardFor(ks[k%ks.length],S.course);if(!q||q.type!=='mc'||seen.has(q.prompt+q.answer))continue;seen.add(q.prompt+q.answer);const w3=q.options.filter(o=>o!==q.answer).slice(0,3);
  out.push({t:q.topic,q:q.prompt,c:[q.answer,...w3],x:['',...w3.map(o=>q.whyNot[o]||'')],h:q.hint,w:q.why})}return out}
addEventListener('DOMContentLoaded',()=>{if(window.CGPresent)CGPresent.init({src:GAME_NAME,icon:GAME_ICON,get course(){return S.course},make:cgpMake,hostIn:'#practice'})});
</script>
</body></html>
