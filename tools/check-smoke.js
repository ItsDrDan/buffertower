#!/usr/bin/env node
/* Browser smoke test (Playwright, Chromium). At a phone size (375×812, touch) and a desktop size (1280×900):
   every level of both classes is loaded and played a little through the real page (intro, beaker setup,
   one tower card, a wave, a predict card where there is one), then Endless and a full Skill Check.
   It fails on any console error or page error, anything wider than the screen, or a card button that
   can't be seen. Shared scripts from itsdrdan.github.io are served from the sibling clones (../games …);
   track.js is stubbed and every other site is blocked, so nothing is sent anywhere.
   Usage: NODE_PATH=/path/to/node_modules node tools/check-smoke.js   (github/run-checks.js does this) */
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), SIB = path.join(ROOT, '..');
const page0 = 'file://' + path.join(ROOT, 'index.html');
const SIZES = [['phone', { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }], ['desktop', { viewport: { width: 1280, height: 900 } }]];
let fails = 0, checks = 0; const ok = (c, m) => { checks++; if (!c) { fails++; console.log('FAIL', m); } };

/* runs inside the page: answers whatever card is open (right answer), returns false if none */
const HELPERS = `
window.__ans=()=>{const c=S.card;if(!c||c.done)return false;const q=c.q;
 if(q.type==='mc'){const b=[...document.querySelectorAll('#ovBox .nopt')].find(b=>b.dataset.k===q.answer);b.click()}
 else if(q.type==='pt'){S.card.sel=q.target;cardCheck()}
 else{document.getElementById('numIn').value=q.dp!=null?q.num.toFixed(q.dp):q.num.toPrecision(q.sf);cardCheck()}
 const go=document.getElementById('cGo');const r=go&&go.getBoundingClientRect();window.__goOK=!!go&&r.width>0&&r.right<=innerWidth+1&&r.left>=-1;go.click();return true};
window.__wide=()=>document.documentElement.scrollWidth<=innerWidth+1;
window.__ovBad=[];window.__ovFits=()=>{if(!S.ov)return true;const bx=document.getElementById('ovBox'),r=bx.getBoundingClientRect();let ok=r.width>0&&r.left>=-1&&r.right<=innerWidth+1;if(document.documentElement.scrollWidth>innerWidth+1){ok=false;__ovBad.push(S.ov+': page wider than screen')}
 bx.querySelectorAll('a,button,input,select').forEach(e=>{const q=e.getBoundingClientRect();if(!q.width||getComputedStyle(e).visibility==='hidden')return;if(q.left<r.left-1||q.right>r.right+1){ok=false;__ovBad.push(S.ov+': '+(e.id||e.textContent.trim().slice(0,20))+' sticks out')}if(innerWidth<700&&/INPUT|SELECT/.test(e.tagName)&&e.type!=='range'&&e.type!=='checkbox'&&parseFloat(getComputedStyle(e).fontSize)<16){ok=false;__ovBad.push(S.ov+': '+(e.id||e.type)+' under 16px (iOS zoom)')}});return ok};`;

async function run() {
  const browser = await chromium.launch();
  for (const [size, opts] of SIZES) for (const course of ['3A', '1B']) {
    const ctx = await browser.newContext({ ...opts, reducedMotion: 'reduce' }); const page = await ctx.newPage(); const errs = [];
    await ctx.route('https://itsdrdan.github.io/**', r => { const u = new URL(r.request().url()), p = path.join(SIB, decodeURIComponent(u.pathname));
      if (u.pathname.endsWith('/track.js')) return r.fulfill({ status: 200, contentType: 'text/javascript', body: '' });
      if (fs.existsSync(p) && fs.statSync(p).isFile()) return r.fulfill({ path: p }); return r.abort(); });
    await ctx.route(/^https?:\/\/(?!itsdrdan\.github\.io)/, r => r.abort());
    page.on('console', m => { if (m.type() === 'error' && !/net::ERR_FAILED|ERR_INTERNET|Failed to load resource/.test(m.text())) errs.push(m.text()); });
    page.on('pageerror', e => errs.push(String(e)));
    await page.goto(page0 + `?mute=1&course=${course}&mode=learn`, { waitUntil: 'load' }); await page.waitForTimeout(500);
    await page.evaluate(HELPERS);
    const tag = `${size} ${course}`;
    ok(await page.evaluate('__wide()'), tag + ': start screen wider than the screen');
    for (const mode of ['learn', 'siege']) {
      const n = await page.evaluate(`LEVELS['${course}']['${mode}'].length`);
      for (let i = 0; i < n; i++) {
        const r = await page.evaluate(`(()=>{const out={};S.mode='${mode}';S.lv=${i};buildModes();buildLv();loadLevel();out.id=S.def.id;out.intro=S.ov==='intro';
          document.getElementById('goBtn').click();if(S.ov==='sketch'){out.skFits=__ovFits();document.getElementById('skGo').click()}let guard=0;while(S.card&&!S.card.done&&guard++<4)__ans();out.go1=window.__goOK!==false;{const am=document.querySelector('#ovBox .amts .kind:last-child');if(am)am.click()}
          const G=S.G;out.beaker=!!G.B;out.fitsA=__ovFits();
          if(S.def.kinds.length&&G.builds>0){const pad=PADS.findIndex((_,i)=>!G.towers[i]);padTap(pad);const k=document.querySelector('#ovBox .kind');if(k)k.click();const sz=document.querySelector('#ovBox .sizes .kind');if(sz)sz.click();out.fitsB=__ovFits();__ans();out.go2=window.__goOK!==false;out.tower=Object.keys(G.towers).length>0}
          mainTap();guard=0;while(S.card&&!S.card.done&&guard++<3)__ans();if(G.state==='prep')mainTap();
          out.wave=G.state==='wave';for(let t=0;t<600&&G.state==='wave';t++)onEvents(step(G,.025));out.state=G.state;out.fitsC=__ovFits();out.wide=__wide();
          out.curve=document.getElementById('curve').width>0&&(S.def.titr?/mmol (NaOH|HCl)/:/^Room left/).test(document.getElementById('curveTxt').textContent);return out})()`);
        const t = `${tag} ${mode} ${r.id}`;
        ok(r.intro, t + ': no intro card'); ok(r.go1 && r.go2 !== false, t + ': a card button is off screen');
        ok(r.beaker, t + ': beaker not set up'); ok(r.wave, t + ': wave did not start');
        ok(r.fitsA && r.fitsB !== false && r.fitsC, t + ': a card is wider than the screen'); ok(r.wide, t + ': page wider than the screen');
        ok(r.curve, t + ': pH curve not drawn'); if (r.tower === false) ok(false, t + ': tower not built');
      }
    }
    /* v2.0: next-wave strip, indicator picker, color-safe colors, class board, the Titration Run (1B) */
    const v2 = await page.evaluate(`(()=>{if(S.ov)ovHide();S.mode='siege';S.lv=0;buildModes();buildLv();loadLevel();document.getElementById('goBtn').click();let g=0;while(S.card&&!S.card.done&&g++<6)__ans();if(S.ov)ovHide();
      const wp=document.getElementById('wavePrev');if(wp.hidden||!/Wave 1/.test(wp.textContent))return 'no next-wave strip: '+wp.textContent;const r=wp.getBoundingClientRect(),st=document.getElementById('stage').getBoundingClientRect();if(r.left<st.left-1||r.right>st.right+1)return 'wave strip wider than the board';
      const sel=document.getElementById('indSel');if(sel.options.length!==8)return 'indicator list';sel.value='pp';sel.dispatchEvent(new Event('change'));if(!/phenolphthalein/.test(document.getElementById('indTip').textContent))return 'indicator tip';
      if(indColor(6)!==indColor(7.5))return 'phenolphthalein should not change below 8';sel.value='uni';sel.dispatchEvent(new Event('change'));
      document.getElementById('cbBtn').click();if(KIND.base.col!=='#0072b2')return 'color-safe base color';document.getElementById('cbBtn').click();if(KIND.base.col!=='#2f9e94')return 'standard colors back';
      if(!document.getElementById('classBoard')||document.getElementById('classBoard').hidden)return 'no class board';
      if('${course}'==='1B'){S.mode='learn';S.lv=LEVELS['1B'].learn.findIndex(l=>l.titr);buildModes();buildLv();loadLevel();document.getElementById('goBtn').click();if(S.ov==='sketch')document.getElementById('skGo').click();if(S.ov)ovHide();const G=S.G,t=S.titr;
        if(!t||G.B.a!==0)return 'titration not set up';document.getElementById('blastBtn').click();if(S.ov)return 'found-the-jump opened too early';
        let n=0;while(n++<40){mainTap();for(let i=0;i<400&&G.state==='wave';i++)onEvents(step(G,.025));if(phNow(G)>11.2)break}
        if(t.pts.length<5)return 'too few titration points';document.getElementById('blastBtn').click();g=0;while(S.card&&!S.card.done&&g++<8){__ans()}
        g=0;while(S.card&&g++<8){if(S.card.done)break;__ans()}if(S.ov!=='end')return 'titration did not finish: '+S.ov;if(!J.learn['1B:b-titr'])return 'titration lesson not marked done';ovHide()}
      return true})()`);
    ok(v2 === true, tag + ': v2.0 ' + v2);
    /* v2.1: Buffer Lab, the coach, (1B) weak-base and H₃PO₄ runs and Build to spec */
    const v21 = await page.evaluate(`(()=>{if(S.ov)ovHide();S.mode='lab';buildModes();buildLv();loadLevel();if(document.getElementById('sbPanel').hidden)return 'lab panel hidden';if(!document.getElementById('lvRow').hidden)return 'lab shows levels';
      document.getElementById('goBtn').click();if(S.ov==='sketch')document.getElementById('skGo').click();if(S.ov)ovHide();const run=()=>{for(let i=0;i<600&&S.G.state==='wave';i++)onEvents(step(S.G,.025))};
      const sel=document.getElementById('sbPair');sel.value='acetic';sel.dispatchEvent(new Event('change'));const p0=phNow(S.G);document.querySelector('#sbDrops [data-w="H5"]').click();document.querySelector('#sbDrops [data-w="H1"]').click();run();const p1=phNow(S.G);
      if(!(p1<p0&&p0-p1<0.3))return 'lab buffer moved '+p0.toFixed(2)+' → '+p1.toFixed(2);if(Math.round(S.G.B.ha)!==56)return 'queued drop lost: HA '+S.G.B.ha;if(!/Capacity/.test(document.getElementById('sbRead').textContent))return 'lab readout';
      sel.value='water';sel.dispatchEvent(new Event('change'));document.querySelector('#sbDrops [data-w="H1"]').click();run();if(Math.abs(phNow(S.G)-3)>0.02)return 'lab water pH '+phNow(S.G).toFixed(2);
      sel.value='acetic';sel.dispatchEvent(new Event('change'));if(!__wide())return 'lab wider than the screen';if(S.G.state==='fail')return 'lab failed';
      J.mis={poh:{n:2,at:0,last:Date.now()}};const q=cardICE(S.course,{base:true,pid:'ammonium',C:0.1});askCard(q,{title:'t'});document.getElementById('numIn').value=q.poh.toFixed(2);cardCheck();
      if(!/pOH/.test(document.getElementById('nfb').textContent)||!document.querySelector('#nfb .coach'))return 'no coach after the 3rd pOH slip';if(!__ovFits())return 'coach too wide';ovHide();
      if('${course}'==='1B'){for(const [k,id] of [['wb','b-titr2'],['dip','b-titr3'],['carb','b-titr4'],['gly','b-titr5']]){S.mode='learn';S.lv=LEVELS['1B'].learn.findIndex(l=>l.titr===k);buildModes();buildLv();loadLevel();document.getElementById('goBtn').click();if(S.ov==='sketch')document.getElementById('skGo').click();if(S.ov)ovHide();const G=S.G,t=S.titr;
          if(!t||t.kind!==k)return 'titration '+k+' not set up';if(/Infinity/.test(document.getElementById('hud').textContent))return k+' HUD says Infinity';let n=0;while(n++<60&&G.wave*SQUIRT<t.max){mainTap();for(let i=0;i<400&&G.state==='wave';i++)onEvents(step(G,.025))}
          if(!/HCl|NaOH/.test(document.getElementById('curveTxt').textContent))return k+' curve text';document.getElementById('blastBtn').click();let g=0,pt=0;while(S.card&&g++<12){if(!__ovFits())return k+' card too wide: '+__ovBad.slice(-3).join(' | ');if(S.card.q.type==='pt'){pt++;const h=document.getElementById('ptCv').getBoundingClientRect().height;if(h<120||h>320)return k+' tap curve height '+h}__ans()}if(pt<2)return k+' tap cards '+pt;
          if(S.ov!=='end')return k+' run did not finish: '+S.ov;if(!J.learn['1B:'+id])return k+' lesson not marked done';ovHide()}
        S.mode='learn';S.lv=LEVELS['1B'].learn.findIndex(l=>l.spec);buildModes();buildLv();loadLevel();document.getElementById('goBtn').click();let g=0;while(S.card&&g++<4)__ans();
        const am=[...document.querySelectorAll('#ovBox .amts .kind')];if(am.length!==6)return 'spec amounts '+am.length;if(!__ovFits())return 'spec amounts too wide';am[5].click();if(!S.G.spec||S.G.spec.amt!==12)return 'spec amount not set';
        let w=0;while(S.G.state!=='win'&&S.G.state!=='fail'&&w++<6){mainTap();if(S.card)__ans();for(let i=0;i<2000&&S.G.state==='wave';i++)onEvents(step(S.G,.025))}
        if(S.G.state!=='win')return 'spec 12 mmol did not hold: '+S.G.state;if(!/would have held too|leanest/.test(document.getElementById('ovBox').textContent))return 'spec note missing';ovHide()}
      return true})()`);
    ok(v21 === true, tag + ': v2.1 ' + v21);
    /* v2.2: curve table, light mode, number keys, tap-the-curve cards, ER Cases, Final Exam, teacher set links */
    const v22 = await page.evaluate(`(()=>{S.mode='siege';S.lv=0;buildModes();buildLv();loadLevel();document.getElementById('goBtn').click();let g=0;while(S.card&&!S.card.done&&g++<6)__ans();if(S.ov)ovHide();
      const tb=document.getElementById('cvTabBtn');tb.click();const rows=document.querySelectorAll('#cvTab tbody tr').length;if(rows<9)return 'curve table rows '+rows;if(!__wide())return 'table too wide';tb.click();if(!document.getElementById('cvTab').hidden)return 'table did not close';
      document.getElementById('liteBtn').click();if(!S.lite||!document.body.classList.contains('lite'))return 'light mode off';const sw=document.getElementById('stage').getBoundingClientRect().width;if(Math.abs(document.getElementById('cv').width-Math.round(sw))>2)return 'light mode canvas not 1x';
      pop(10,10,'#f00',8);if(S.fx.parts.length)return 'light mode still makes particles';document.getElementById('liteBtn').click();if(S.lite)return 'light mode stuck on';
      const qs=cardPH('hPH');askCard(qs,{title:'t'});if(!document.getElementById('kPad'))return 'no number keys on a sci card';const ni=document.getElementById('numIn');ni.value='3.2';ni.setSelectionRange(3,3);document.querySelector('#kPad [data-ins="E"]').click();document.querySelector('#kPad [data-ins="-"]').click();
      ni.value+='5';ni.dispatchEvent(new Event('input'));if(ni.value!=='3.2E-5')return 'keys typed '+ni.value;if(!/10/.test(document.getElementById('kPrev').textContent))return 'no sci preview';if(!__ovFits())return 'keys too wide';ovHide();
      for(const c of ['er']){S.mode=c;S.lv=0;buildModes();buildLv();loadLevel();if(!document.querySelector('#ovBox .abgbox'))return 'ER intro has no blood gas';if(!__ovFits())return 'ER intro too wide';document.getElementById('goBtn').click();
        let n=0;while(S.card&&n++<6){if(!__ovFits())return 'ER card too wide';if(S.card.q.kind!=='abg')return 'ER card kind '+S.card.q.kind;__ans()}if(n!==4)return 'ER cards '+n;if(S.ov)return 'ER overlay still open: '+S.ov;
        if(!/🩺/.test(document.getElementById('log').textContent))return 'ER log';if(S.G.state!=='prep'||S.G.B.pair!=='blood')return 'ER siege not ready';
        let w=0;while(S.G.state!=='win'&&S.G.state!=='fail'&&w++<8){if(S.G.builds>0){padTap(PADS.findIndex((_,i)=>!S.G.towers[i]));const k=document.querySelector('#ovBox .kind[data-k="pair"]')||document.querySelector('#ovBox .kind');if(k)k.click();const sz=document.querySelector('#ovBox .sizes .kind');if(sz)sz.click();__ans();continue}mainTap();if(S.card)__ans();for(let i=0;i<3000&&S.G.state==='wave';i++)onEvents(step(S.G,.025))}
        if(S.G.state==='win'&&!/🩺/.test(document.getElementById('ovBox').textContent))return 'ER win note';if(S.ov)ovHide()}
      S.mode='final';buildModes();buildLv();loadLevel();if(!/Final Exam/.test(document.getElementById('ovBox').textContent))return 'no final intro';document.getElementById('goBtn').click();if(!document.getElementById('ppClock'))return 'no clock';
      let f=0,miss=0;while(S.card&&f++<20){const q=S.card.q;if(q.type!=='mc'||q.options.length!==4)return 'final card not 4 choices';if(!__ovFits())return 'final card too wide';if(f===1){[...document.querySelectorAll('#ovBox .nopt')].find(b=>b.dataset.k!==q.answer).click();miss++;document.getElementById('cGo').click()}else __ans()}
      if(f!==15)return 'final questions '+f;const t=document.getElementById('ovBox').textContent;if(!/14\\/15/.test(t))return 'final score: '+t.slice(0,90);const rv=document.querySelector('#ovBox [data-a]');if(!rv)return 'no review link';if(!__ovFits())return 'final results too wide';
      rv.click();if(S.mode==='final')return 'review did not open a lesson';
      document.getElementById('setsLink').click();if(document.querySelectorAll('#ovBox [data-copy]').length<7)return 'set links';if(!__ovFits())return 'set links too wide';ovHide();return true})()`);
    ok(v22 === true, tag + ': v2.2 ' + v22);
    /* v2.3: Field Cases, Why? cards, particle zoom, color names, sketch, own sets, Class Battle */
    const v23 = await page.evaluate(`(()=>{if(S.ov)ovHide();S.mode='field';S.lv=0;buildModes();buildLv();loadLevel();if(!/Field Case 1/.test(document.getElementById('ovBox').textContent))return 'no field intro';if(!__ovFits())return 'field intro too wide';
      document.getElementById('goBtn').click();let g=0;while(S.card&&g++<4)__ans();if(g!==3)return 'field cards '+g;if(S.ov)ovHide();if(!S.G.B||S.G.B.pair!=='carbonic')return 'field beaker';
      const pad=PADS.findIndex((_,i)=>!S.G.towers[i]);padTap(pad);const k=document.querySelector('#ovBox .kind');if(k)k.click();__ans();if(!Object.keys(S.G.towers).length)return 'field tower';mainTap();if(S.G.state!=='wave')return 'field wave';for(let t=0;t<600&&S.G.state==='wave';t++)onEvents(step(S.G,.025));if(S.ov)ovHide();
      for(let i=0;i<20;i++){const q=cardWhy(S.course);askCard(q,{title:'t'});const w=[...document.querySelectorAll('#ovBox .nopt')].find(b=>b.dataset.k!==q.answer);w.click();if(!/🔎/.test(document.getElementById('nfb').textContent))return 'why: no reason';ovHide()}
      S.mode='siege';S.lv=0;buildModes();buildLv();loadLevel();document.getElementById('goBtn').click();g=0;while(S.card&&!S.card.done&&g++<6)__ans();if(S.ov)ovHide();
      if(!document.getElementById('beakBtn'))return 'no beaker button';document.getElementById('zoomBtn').click();if(S.ov!=='zoom')return 'zoom did not open';if(!__ovFits())return 'zoom too wide';if(document.getElementById('zCv').clientHeight<150)return 'zoom canvas small';
      {const zh=document.getElementById('zCv').getBoundingClientRect().height;if(zh>360||zh<150)return 'zoom canvas is '+Math.round(zh)+' px tall';}const n0=zCount();document.getElementById('zH').click();const n1=zCount();if(S.zoom.water?n1.H!==n0.H+1:(n1.A!==n0.A-1||n1.HA!==n0.HA+1))return 'zoom H did not react: '+JSON.stringify([n0,n1]);if(!/pH [0-9]/.test(document.getElementById('zRead').textContent))return 'zoom no pH: '+document.getElementById('zRead').textContent;
      document.getElementById('xBtn').click();if(S.ov||S.paused)return 'zoom did not close';S.ind='btb';if(colorName(7.0)!=='green'||colorName(5)!=='yellow'||colorName(9)!=='blue')return 'color names';S.ind='uni';
      document.getElementById('setsLink').click();document.querySelector('#ownList input').value='2';document.querySelector('#ownList input').dispatchEvent(new Event('input'));document.getElementById('ownT').value='Quiz <b>1</b>';document.getElementById('ownMake').click();
      const u=document.querySelector('#ownOut code');if(!u||!/own=acid2/.test(u.textContent)||/<b>/.test(u.textContent))return 'own link: '+(u&&u.textContent);if(!__ovFits())return 'own form too wide';ovHide();return true})()`);
    ok(v23 === true, tag + ': v2.3 ' + v23);
    if (course === '3A') { const ff = await page.evaluate(`(async()=>{if(S.ov)ovHide();S.mode='siege';S.lv=0;buildModes();buildLv();loadLevel();if(S.ov)ovHide();document.getElementById('stage').scrollIntoView({block:'center'});await new Promise(r=>setTimeout(r,200));const G=S.G;G.builds=0;G.blasts=0;startWave(G);S.paused=false;
      await new Promise(r=>setTimeout(r,400));if(!ffHopeless(G))return 'not hopeless';if(!document.getElementById('speedBtn').classList.contains('auto'))return 'Fast button not lit';if(G.ffWave!==G.wave)return 'no notice';
      const t0=G.t;await new Promise(r=>setTimeout(r,500));const rate=(G.t-t0)/0.5;if(G.state==='wave'&&rate<2.5)return 'not faster: '+rate.toFixed(2)+' ov='+S.ov+' paused='+S.paused+' hidden='+document.hidden+' same='+(G===S.G);return true})()`); ok(ff === true, tag + ': fast-forward ' + ff); }
    { const jf = await page.evaluate(`(()=>{const f=document.getElementById('joinF'),i=document.getElementById('joinIn');if(!f||!i)return 'no join box';const r=f.getBoundingClientRect();if(r.right>innerWidth+1)return 'join box too wide';if(parseFloat(getComputedStyle(i).fontSize)<16)return 'join input under 16px';i.value='a';f.requestSubmit();if(!/code/.test(document.getElementById('joinMsg').textContent))return 'short code message';return true})()`); ok(jf === true, tag + ': join box ' + jf); }
    if (course === '1B') { const sk = await page.evaluate(`(()=>{if(S.ov)ovHide();S.mode='learn';S.lv=LEVELS['1B'].learn.findIndex(l=>l.titr==='wa');buildModes();buildLv();loadLevel();document.getElementById('goBtn').click();if(S.ov!=='sketch')return 'no sketch';
      const r=document.querySelector('.skrow input[data-i="2"]');r.value='9';r.dispatchEvent(new Event('input'));if(document.getElementById('skV2').textContent!=='9.0')return 'slider';document.getElementById('skGo').click();if(!S.titr.sk||S.titr.sk[2]!==9)return 'sketch not kept';
      S.titr.skShow=true;S.curveKey='';drawCurve();const h=skResult();return /of 4 points close/.test(h)&&(h.match(/<li>/g)||[]).length===4?true:'sketch result'})()`); ok(sk === true, tag + ': sketch ' + sk); }
    for (const [own, want, title] of course === '1B' ? [['hh3.why2', 5, 'My Quiz'], ['hh9.ph30', 20, '']] : [['hh3.ph2', 2, 'Quiz']]) {
      await page.goto(page0 + `?mute=1&course=${course}&own=${own}${title ? '&t=' + encodeURIComponent(title) : ''}`, { waitUntil: 'load' }); await page.waitForTimeout(500); await page.evaluate(HELPERS);
      const o = await page.evaluate(`(()=>{const t=document.getElementById('ovBox').textContent;if(!/Assigned set/.test(t)||!t.includes('${title || 'Your teacher'}'))return 'own intro: '+t.slice(0,80);document.getElementById('goBtn').click();let g=0;while(S.card&&g++<25)__ans();return g===${want}&&new RegExp('${want}/${want}').test(document.getElementById('ovBox').textContent)?true:'own cards '+g})()`);
      ok(o === true, tag + ': own set ' + own + ' ' + o); }
    if (course === '3A') { /* 📡 Class Battle on the same-browser test link (?net=local): a host page and a phone page */
      await page.goto(page0 + '?mute=1&project&net=local&course=3A&mode=siege', { waitUntil: 'load' }); await page.waitForTimeout(500); await page.evaluate(HELPERS);
      await page.evaluate(`localStorage.removeItem('cgnet-local');document.getElementById('goBtn').click();let g=0;while(S.card&&!S.card.done&&g++<6)__ans();if(S.ov)ovHide();document.getElementById('projBat').click()`);
      await page.waitForFunction('S.bt&&document.querySelector(".btcode")', null, { timeout: 8000 }); const code = await page.evaluate('S.bt.code');
      const ph = await ctx.newPage(); ph.on('pageerror', e => errs.push('phone: ' + e.message)); await ph.goto(page0 + `?mute=1&join=${code}&net=local`, { waitUntil: 'load' });
      await ph.waitForSelector('#btpName', { timeout: 8000 }); await ph.fill('#btpName', 'Tester'); await ph.click('#btpJoin');
      await page.waitForFunction('/1 joined/.test(document.getElementById("btWho").textContent)', null, { timeout: 8000 }); ok(await page.evaluate('__ovFits()'), tag + ': battle lobby too wide');
      await page.evaluate(`document.getElementById('btGo').click();S.G.builds=Math.max(1,S.G.builds);padTap(PADS.findIndex((_,i)=>!S.G.towers[i]));const k=document.querySelector('#ovBox .kind');if(k)k.click()`);
      ok(await page.evaluate(`S.ov==='battle'&&document.querySelectorAll('.btopt').length>=2`), tag + ': battle card did not open');
      await ph.waitForSelector('.btp-opts .nopt', { timeout: 8000 }); const ai = await page.evaluate('S.bt.cur.ans'); await ph.click(`.btp-opts .nopt[data-i="${ai}"]`);
      await page.waitForFunction('S.bt.cur&&Object.keys(S.bt.cur.got).length===1', null, { timeout: 8000 }); const t0 = await page.evaluate('Object.keys(S.G.towers).length');
      await page.evaluate('btReveal()'); await page.waitForFunction(`/right/.test(document.getElementById('nfb').textContent)`, null, { timeout: 5000 }).catch(() => {}); {const rv=await page.evaluate(`S.ov+' | '+document.getElementById('nfb').textContent+' | '+JSON.stringify(S.bt.cur&&S.bt.cur.got)+' ans '+(S.bt.cur&&S.bt.cur.ans)+' done '+(S.bt.cur&&S.bt.cur.done)`);ok(/100% right/.test(rv), tag + ': battle reveal: '+rv.slice(0,200));}
      await ph.waitForFunction('/Right!/.test(document.getElementById("btPhone").textContent)||/earned it/.test(document.getElementById("btPhone").textContent)', null, { timeout: 8000 }).catch(async () => ok(false, tag + ': phone did not see the result: ' + (await ph.evaluate(`document.getElementById('btPhone').textContent+' | '+localStorage.getItem('cgnet-local')`)).slice(0, 400)));
      {const bt=await page.evaluate(`(()=>{const b=document.getElementById('cGo');const x=b?b.textContent:'no cGo';if(b)b.click();return Object.keys(S.G.towers).length===${t0 + 1}&&!S.bt.busy?true:x+' towers '+Object.keys(S.G.towers).length+' t0 ${t0} busy '+S.bt.busy+' ov '+S.ov})()`); ok(bt === true, tag + ': battle did not build the tower: ' + bt);}
      
      ok(await ph.evaluate('document.documentElement.scrollWidth<=innerWidth+1'), tag + ': phone page too wide'); await ph.close(); }
    const st = course === '1B' ? 'hh-1b' : 'ph-3a'; const sets = [];
    for (let r = 0; r < 2; r++) { await page.goto(page0 + `?mute=1&course=${course}&set=${st}`, { waitUntil: 'load' }); await page.waitForTimeout(500); await page.evaluate(HELPERS);
      sets.push(await page.evaluate(`(()=>{if(!/Assigned set/.test(document.getElementById('ovBox').textContent))return 'no set intro';document.getElementById('goBtn').click();const ps=[];let g=0;while(S.card&&g++<12){ps.push(S.card.q.prompt);__ans()}
        if(ps.length!==10)return 'set cards '+ps.length;if(!/10\\/10/.test(document.getElementById('ovBox').textContent))return 'set score';return ps.join('|')})()`)); }
    ok(sets[0] === sets[1] && sets[0].length > 40, tag + ': set ' + st + ' not the same twice: ' + String(sets[0]).slice(0, 60));
    await page.goto(page0 + `?mute=1&course=${course}&try=abg`, { waitUntil: 'load' }); await page.waitForTimeout(900);
    ok(await page.evaluate(`!!(S.card&&S.card.q.kind==='abg')`), tag + ': ?try=abg did not open a blood-gas card');
    await page.goto(page0 + `?mute=1&course=${course}&mode=learn`, { waitUntil: 'load' }); await page.waitForTimeout(400); await page.evaluate(HELPERS);
    if (course === '1B') { await page.goto(page0 + '?mute=1&course=1B&try=ice', { waitUntil: 'load' }); await page.waitForTimeout(900);
      ok(await page.evaluate(`!!(S.card&&S.card.q.kind==='ice'&&/Preview/.test(document.getElementById('ovBox').textContent))`), tag + ': ?try=ice did not open an ICE card');
      await page.goto(page0 + `?mute=1&course=${course}&mode=learn`, { waitUntil: 'load' }); await page.waitForTimeout(400); await page.evaluate(HELPERS); }
    else { await page.goto(page0 + '?mute=1&project&course=3A', { waitUntil: 'load' }); await page.waitForTimeout(500); await page.evaluate(HELPERS);
      const pr = await page.evaluate(`(()=>{const j0=localStorage.getItem('itsdrdan-buffertower-journey');document.getElementById('goBtn').click();let g=0;while(S.card&&!S.card.done&&g++<4)__ans();if(S.ov)ovHide();padTap(PADS.findIndex((_,i)=>!S.G.towers[i]));const k=document.querySelector('#ovBox .kind');if(k)k.click();
        if(!S.card)return 'no card in the class siege';const q=S.card.q;if(q.type==='mc')[...document.querySelectorAll('#ovBox .nopt')].find(b=>b.dataset.k!==q.answer).click();else{document.getElementById('numIn').value='999';cardCheck()}if(document.getElementById('cGo'))document.getElementById('cGo').click();else __ans();
        document.getElementById('projRep').click();const t=document.getElementById('ovBox').innerText;if(!/class siege report/i.test(t)||!document.querySelector('.prtab'))return 'no report: '+t.slice(0,80);if(!__ovFits())return 'report too wide';
        if(!/1 wrong call|1\\b/.test(t))return 'report has no wrong call';if(localStorage.getItem('itsdrdan-buffertower-journey')!==j0)return 'projector saved progress';return true})()`);
      ok(pr === true, tag + ': class report ' + pr);
      await page.goto(page0 + `?mute=1&course=${course}&mode=learn`, { waitUntil: 'load' }); await page.waitForTimeout(400); await page.evaluate(HELPERS); }
    /* Endless, then a whole Skill Check (one miss) */
    const e = await page.evaluate(`(()=>{S.mode='endless';buildModes();buildLv();loadLevel();document.getElementById('goBtn').click();let g=0;while(S.card&&!S.card.done&&g++<4)__ans();mainTap();return S.G.state==='wave'||S.G.state==='prep'})()`);
    ok(e, tag + ': Endless did not start');
    /* credits: the chip shows, a tower opens the shop, an upgrade costs a card and raises capacity, no builds + credits = buy one */
    const sh = await page.evaluate(`(()=>{const G=S.G;if(S.ov)ovHide();G.state='prep';G.towers={};placeTower(G,3,'pair','acetic');G.coins=40;G.builds=0;hud();
      if(getComputedStyle(document.getElementById('hCoinsBox')).display==='none')return 'no credits chip';G.towers[3].ha=6;G.towers[3].a=0;padTap(3);if(document.getElementById('rfBtn').disabled)return 'refill off for a tower with no A⁻';ovHide();G.towers[3].ha=3;G.towers[3].a=3;padTap(3);if(!document.getElementById('rfBtn').disabled)return 'refill on for a full tower';const up=document.getElementById('upBtn');if(!up||up.disabled)return 'no upgrade button';
      if(!__ovFits())return 'shop too wide';up.click();let g=0;while(S.card&&!S.card.done&&g++<4)__ans();if(S.ov)ovHide();
      if(G.towers[3].lv!==1||G.coins!==25)return 'upgrade did not apply: lv '+G.towers[3].lv+' coins '+G.coins;
      padTap(0);const buy=document.getElementById('buyBtn');if(!buy)return 'no buy-a-build card';buy.click();if(G.builds!==1||G.coins!==13)return 'buy did not apply';if(S.ov)ovHide();
      return true})()`);
    ok(sh === true, tag + ': credits ' + sh);
    const c = await page.evaluate(`(()=>{S.mode='check';buildModes();buildLv();loadLevel();const intro=S.ov==='intro'&&document.body.classList.contains('checkmode');document.getElementById('goBtn').click();
      for(let i=0;i<10;i++){if(!S.card)return 'no card '+i;if(document.getElementById('cShow')||document.getElementById('cHint'))return 'hint/show in a Skill Check';
        if(i===3){const q=S.card.q;if(q.type==='mc')[...document.querySelectorAll('#ovBox .nopt')].find(b=>b.dataset.k!==q.answer).click();else{document.getElementById('numIn').value='999';cardCheck()}document.getElementById('cGo').click()}else __ans();
        if(!__ovFits())return 'card too wide '+i}
      const txt=document.getElementById('ovBox').innerText;return intro&&/9\\/10/.test(txt)&&Object.keys(J.rev).length>0?true:'end: '+txt.slice(0,80)})()`);
    ok(c === true, tag + ': Skill Check ' + c);
    /* replay: the Skill Check filled the session summary, skills and streak; Daily Siege uses today's seed; Escape closes; endless saves each wave */
    const rp = await page.evaluate(`(()=>{if(!/This session/.test(document.getElementById('ovBox').innerText))return 'no session summary';
      if(!document.querySelector('#skills .sk'))return 'no skill bars';if(!J.days.run||!/streak/.test(document.getElementById('jStreak').textContent))return 'no day streak';
      ovHide();S.mode='daily';buildModes();buildLv();loadLevel();const s1=S.G.seed;loadLevel();if(S.G.seed!==s1||!S.def.daily)return 'daily seed changes';
      document.getElementById('goBtn').click();let g=0;while(S.card&&!S.card.done&&g++<4)__ans();if(S.ov)ovHide();
      padTap(PADS.findIndex((_,i)=>!S.G.towers[i]));if(!S.ov)return 'no tower picker';document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));if(S.ov)return 'Escape did not close';
      onEvents([{k:'wave',n:3,coins:0}]);if(!J.daily[S.course]||J.daily[S.course].best!==3)return 'daily best not saved at the wave';
      if(!document.getElementById('modes').textContent.includes('today: wave 3'))return 'daily tile has no best';return true})()`);
    ok(rp === true, tag + ': replay ' + rp);
    const nc = await page.evaluate(`(()=>{if(S.ov)ovHide();S.mode='siege';S.lv=0;buildModes();buildLv();loadLevel();const v=getComputedStyle(document.getElementById('hCoinsBox')).display;ovHide();return v==='none'})()`);
    ok(nc, tag + ': credits chip shows in a level without credits');
    /* a missed pair comes back in the next build card, and a right answer clears it; 1B retry can keep the beaker */
    const rv = await page.evaluate(`(()=>{S.mode='siege';S.lv=1;buildModes();buildLv();loadLevel();if(S.def.beaker.type==='hh'){ovHide();setupBeaker();let g=0;while(S.card&&g++<6){__ans();}if(S.ov)ovHide()}else ovHide();
      const pid=S.course==='1B'?'formic':'hf';J.rev={pair:{due:Date.now()-1,step:0,c:S.course,pair:pid}};S.G.builds=3;S.def=Object.assign({},S.def,{card:'pick',kinds:['acid','base','pair']});
      padTap(PADS.findIndex((_,i)=>!S.G.towers[i]));const pk=[...document.querySelectorAll('#ovBox .kind')].find(b=>b.dataset.k==='pair');if(!pk)return 'no buffer choice';pk.click();const sz=document.querySelector('#ovBox .sizes .kind');if(sz)sz.click();
      if(!S.card||S.card.q.pair!==pid)return 'review pair not asked: '+(S.card&&S.card.q.pair);if(!/review/i.test(document.getElementById('ovBox').innerText))return 'no review label';
      __ans();if(!J.rev.pair||J.rev.pair.step!==1)return 'review not moved to 3 days';if(S.ov)ovHide();
      if(S.course==='1B'){S.lastBeaker={id:S.def.id,course:'1B',pid:'acetic',ratio:1.0,T:4.74};loadLevel();const b=document.getElementById('sameBtn');if(!b)return 'no same-beaker button';b.click();if(!S.G.B||S.G.B.pair!=='acetic')return 'same beaker not set'}
      return true})()`);
    ok(rv === true, tag + ': review ' + rv);
    const sl = await page.evaluate(`(()=>{if(S.ov)ovHide();J.sk={};S.sess={};const q=cardPH();askCard(q,{title:'t'});document.getElementById('numIn').value=String(q.num.toFixed(q.dp+1));cardCheck();ovHide();return (J.sk.ph||'')==='0'?true:'slip not in skills: '+JSON.stringify(J.sk)})()`);
    ok(sl === true, tag + ': ' + sl);
    { const bad = await page.evaluate('[...new Set(window.__ovBad||[])]'); ok(bad.length === 0, tag + ': layout: ' + bad.slice(0, 8).join(' | ')); }
    ok(errs.length === 0, tag + ': console errors: ' + errs.slice(0, 3).join(' | '));
    await ctx.close();
  }
  await browser.close();
  console.log((fails ? 'FAILED ' : 'OK ') + checks + ' checks, ' + fails + ' failures'); process.exit(fails ? 1 : 0);
}
run();
