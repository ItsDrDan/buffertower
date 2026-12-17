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
 else{document.getElementById('numIn').value=q.dp!=null?q.num.toFixed(q.dp):q.num.toPrecision(q.sf);cardCheck()}
 const go=document.getElementById('cGo');const r=go&&go.getBoundingClientRect();window.__goOK=!!go&&r.width>0&&r.right<=innerWidth+1&&r.left>=-1;go.click();return true};
window.__wide=()=>document.documentElement.scrollWidth<=innerWidth+1;
window.__ovFits=()=>{if(!S.ov)return true;const r=document.getElementById('ovBox').getBoundingClientRect();return r.width>0&&r.left>=-1&&r.right<=innerWidth+1};`;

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
          document.getElementById('goBtn').click();let guard=0;while(S.card&&!S.card.done&&guard++<4)__ans();out.go1=window.__goOK!==false;
          const G=S.G;out.beaker=!!G.B;out.fitsA=__ovFits();
          if(S.def.kinds.length&&G.builds>0){const pad=PADS.findIndex((_,i)=>!G.towers[i]);padTap(pad);const k=document.querySelector('#ovBox .kind');if(k)k.click();const sz=document.querySelector('#ovBox .sizes .kind');if(sz)sz.click();out.fitsB=__ovFits();__ans();out.go2=window.__goOK!==false;out.tower=Object.keys(G.towers).length>0}
          mainTap();guard=0;while(S.card&&!S.card.done&&guard++<3)__ans();if(G.state==='prep')mainTap();
          out.wave=G.state==='wave';for(let t=0;t<600&&G.state==='wave';t++)onEvents(step(G,.025));out.state=G.state;out.fitsC=__ovFits();out.wide=__wide();
          out.curve=document.getElementById('curve').width>0&&/^Room left/.test(document.getElementById('curveTxt').textContent);return out})()`);
        const t = `${tag} ${mode} ${r.id}`;
        ok(r.intro, t + ': no intro card'); ok(r.go1 && r.go2 !== false, t + ': a card button is off screen');
        ok(r.beaker, t + ': beaker not set up'); ok(r.wave, t + ': wave did not start');
        ok(r.fitsA && r.fitsB !== false && r.fitsC, t + ': a card is wider than the screen'); ok(r.wide, t + ': page wider than the screen');
        ok(r.curve, t + ': pH curve not drawn'); if (r.tower === false) ok(false, t + ': tower not built');
      }
    }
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
    ok(errs.length === 0, tag + ': console errors: ' + errs.slice(0, 3).join(' | '));
    await ctx.close();
  }
  await browser.close();
  console.log((fails ? 'FAILED ' : 'OK ') + checks + ' checks, ' + fails + ' failures'); process.exit(fails ? 1 : 0);
}
run();
