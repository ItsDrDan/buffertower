/* Buffer Tower Defense chemistry check: node tools/check.js [index.html]
   Loads the CORE block (between CORE-START and CORE-END) and checks:
   1. every Ka against OpenStax Chemistry 2e (Appendix H acids, Appendix I bases: Ka = Kw/Kb); pKa = −log Ka
   2. every buffer pair is a real conjugate pair: same atoms except one H, charge one lower, and the acid is weak
   3. the SUBST list is the same as Proton Swap!'s (acidbase/tools/src/1-data.js), when that clone is next to this one
   4. every card type, 3,000 times: 4 different choices, the answer is one of them, every wrong choice has a reason,
      and no wrong choice is also right (checked by rule, not by the card's own words)
   5. every typed answer: pH, pOH, [H₃O⁺], H–H ratio and buffer pH recomputed from the numbers in the prompt;
      pH decimal places = sig figs of the concentration (Dr. Dan's log rule); the shown answer passes its own check
   6. Henderson–Hasselbalch agrees with the full charge-balance solver (solveH) for every 1B beaker
   7. levels: ids, waves, gates, bands; 1B targets have a pair within pKa ± 1; the starting pH is inside the band
   8. a simple bot (right answers, best pads, no blasts) plays every level 20 times and must win most of them */
const fs = require('fs'), path = require('path');
const file = process.argv[2] || path.join(__dirname, '..', 'index.html');
const src = fs.readFileSync(file, 'utf8');
const core = src.split('/*CORE-START*/')[1].split('/*CORE-END*/')[0];
const K = new Function(core + `
return {KW,PAIRS,PAIR,pKa2,SUBST,SUB,STRONG_ANION,BAD_PAIRS,parseSp,isConjPair,cardAcid,cardBase,cardPair,cardStrong,cardNeut,cardPH,cardPKa,cardRatio,cardHH,cardCap,cardFor,
 LEVELS,ENDLESS,parseWave,newGame,startWave,step,placeTower,refill,blast,setBeaker,phNow,beakerPH,solveH,HH,PADS,PAD_COVER,PLEN,CAP,leak,inBand,stars,hhBeaker,
 phAfter,phCurve,waterTwin,cardPredict,waveCount,waveNet,endlessWave,WEAK,
 SHOP,buyBuild,upgradeTower,refillPaid,upCost,
 setRng:f=>{RNG=f},mulberry};`)();
let fails = 0; const bad = m => { fails++; if (fails < 60) console.log('  ✗ ' + m); };
const near = (a, b, t) => Math.abs(a - b) <= t;
const plain = s => String(s).replace(/<[^>]+>/g, '');
const SUPD = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const fromSup = s => Number(s.replace(/⁻/g, '-').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, c => SUPD.indexOf(c)));
const sci = s => { const m = s.match(/([\d.]+) × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/); return m ? { v: Number(m[1]) * 10 ** fromSup(m[2]), sf: m[1].replace('.', '').replace(/^0+/, '').length } : null; };
K.setRng(K.mulberry(20261216));

console.log('1. Ka values (OpenStax Chemistry 2e, App. H and I) and pKa');
const OPENSTAX = { acetic: 1.8e-5, formic: 1.8e-4, hf: 6.4e-4, nitrous: 4.6e-4, hypo: 2.9e-8, carbonic: 4.3e-7, phos: 6.2e-8, bicarb: 4.7e-11,
  ammonium: 1.0e-14 / 1.8e-5, methyl: 1.0e-14 / 4.4e-4, blood: 7.9e-7 /* body value at 37 °C, pKa 6.10; same as Proton Swap!'s Buffer Lab */ };
for (const p of K.PAIRS) {
  if (!(p.id in OPENSTAX)) { bad(p.id + ' has no source value here'); continue; }
  if (!near(p.Ka / OPENSTAX[p.id], 1, 1e-9)) bad(`${p.id} Ka ${p.Ka} vs ${OPENSTAX[p.id]}`);
  if (!near(p.pKa, -Math.log10(p.Ka), 1e-12)) bad(p.id + ' pKa');
}
const SHOWN_PKA = { acetic: 4.74, formic: 3.74, hf: 3.19, nitrous: 3.34, hypo: 7.54, carbonic: 6.37, phos: 7.21, bicarb: 10.33, ammonium: 9.26, methyl: 10.64, blood: 6.10 };
for (const [id, v] of Object.entries(SHOWN_PKA)) if (K.pKa2(K.PAIR[id]) !== v) bad(`${id} shown pKa ${K.pKa2(K.PAIR[id])} vs hand value ${v}`);

console.log('2. Every buffer pair is a conjugate pair with a weak acid');
const STRONG = ['HCl', 'HBr', 'HI', 'HNO₃', 'H₂SO₄', 'HClO₄'];
for (const p of K.PAIRS) {
  if (!K.isConjPair(p.acid, p.base)) bad(`${p.acid} / ${p.base} is not one H⁺ apart`);
  if (STRONG.includes(p.acid)) bad(p.acid + ' is strong');
  if (p.Ka > 1e-2) bad(p.acid + ' Ka too big to be weak');
}
/* the checker itself must say no to these */
[['H₂CO₃', 'CO₃²⁻'], ['HCl', 'Cl⁻x'], ['CH₃COOH', 'F⁻'], ['NH₃', 'NH₄⁺'], ['HNO₂', 'NO₃⁻'], ['H₃PO₄', 'HPO₄²⁻']].forEach(([a, b]) => { if (K.isConjPair(a, b)) bad('isConjPair said yes to ' + a + ' / ' + b); });
[['HCl', 'Cl⁻'], ['NH₄⁺', 'NH₃'], ['H₂PO₄⁻', 'HPO₄²⁻'], ['HCO₃⁻', 'CO₃²⁻'], ['H₃O⁺', 'H₂O'], ['H₂O', 'OH⁻']].forEach(([a, b]) => { if (!K.isConjPair(a, b)) bad('isConjPair said no to ' + a + ' / ' + b); });
for (const [t] of K.BAD_PAIRS) { const [a, b] = t.split(' / '); if (K.isConjPair(a, b) && !STRONG.includes(a)) bad('BAD_PAIRS has a real weak pair: ' + t); }

console.log('3. SUBST matches Proton Swap!');
const ab = path.join(__dirname, '..', '..', 'acidbase', 'tools', 'src', '1-data.js');
if (fs.existsSync(ab)) {
  const t = fs.readFileSync(ab, 'utf8'), m = t.match(/const SUBST=(\[[\s\S]*?\]\]);/);
  const theirs = m ? new Function('return ' + m[1])() : null;
  if (!theirs) bad('could not read SUBST in ' + ab);
  else if (JSON.stringify(theirs) !== JSON.stringify(K.SUBST)) bad('SUBST differs from acidbase (copy it again)');
  else console.log('  same ' + theirs.length + ' rows');
} else console.log('  (acidbase clone not found: skipped)');

console.log('4–5. Cards (3,000 of each)');
const weakAcidF = new Set(K.PAIRS.map(p => p.acid)), baseF = new Set(K.PAIRS.map(p => p.base));
const cat = f => K.SUB[f] ? K.SUB[f][1] : null;
function mcOK(q, tag) {
  if (q.type !== 'mc') return bad(tag + ' not mc');
  if (q.options.length !== 4) bad(`${tag}: ${q.options.length} options`);
  if (new Set(q.options).size !== q.options.length) bad(tag + ': repeated option');
  if (!q.options.includes(q.answer)) bad(tag + ': answer not an option');
  for (const o of q.options) if (o !== q.answer && !(q.whyNot[o] && q.whyNot[o].length > 20)) bad(`${tag}: no reason for "${o}"`);
  if (!q.hint || !q.why) bad(tag + ': hint/why missing');
  if (/undefined|NaN(?!O)|null/.test(q.prompt + q.why + q.hint + Object.values(q.whyNot).join(''))) bad(tag + ': undefined/NaN in text: ' + plain(q.why));
}
function numOK(q, tag, expect) {
  if (!Number.isFinite(q.num)) return bad(tag + ' answer not finite');
  if (expect != null && Math.abs(q.num - expect) > (q.dp ? 0.0005 : Math.abs(expect) * 1e-6)) bad(`${tag}: answer ${q.num} vs recomputed ${expect} · ${plain(q.prompt)}`);
  if (q.dp != null) { const shown = Number(q.num.toFixed(q.dp)); if (Math.abs(shown - q.num) > q.tol) bad(`${tag}: rounded answer ${shown} fails tol ${q.tol}`); if (!plain(q.why).includes(q.num.toFixed(q.dp))) bad(tag + ': worked answer does not show ' + q.num.toFixed(q.dp)); }
  /* sf answers: the correctly rounded value always counts (the page accepts it), so only the tolerance has to be sane */
  if (q.sf != null && !(q.tol > 0 && q.tol < 0.05)) bad(tag + ' tolerance');
  if (/undefined|NaN(?!O)/.test(q.prompt + q.why)) bad(tag + ': undefined/NaN in text');
}
const forms = { acid: 0, base: 0, pair: 0 };
for (let i = 0; i < 3000; i++) {
  for (const c of ['3A', '1B']) {
    /* flipped forms (v1.9): the answer is the conjugate of the tower's species, checked by formula rule; no wrong choice is */
    const turnOK = (q, tag, from, want) => { if (q.answer !== want) bad(`${tag}: answer ${q.answer} is not ${want}`);
      if (!K.isConjPair(...(tag === 'acid-turn' || tag === 'pair-partner' ? [from, q.answer] : [q.answer, from]))) bad(`${tag}: ${from} / ${q.answer} not a conjugate pair`);
      q.options.filter(o => o !== q.answer).forEach(o => { if (o !== from && (tag === 'base-turn' ? K.isConjPair(o, from) : K.isConjPair(from, o))) bad(`${tag}: wrong choice ${o} also pairs with ${from}`); });
      Object.entries(q.whyNot).forEach(([o, r]) => { if (new RegExp('(^|[^A-Za-z0-9₀-₉])' + q.answer.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![A-Za-z0-9₀-₉⁺⁻])').test(plain(r))) bad(`${tag}: the reason for ${o} gives away the answer ${q.answer}`); }); };
    let q = K.cardAcid(c); mcOK(q, 'acid');
    if (q.form === 'turn') { forms.acid++; turnOK(q, 'acid-turn', K.PAIR[q.pair].acid, K.PAIR[q.pair].base); } else {
    if (cat(q.answer) !== 'WA' || !weakAcidF.has(q.answer)) bad('acid answer not a weak acid: ' + q.answer);
    q.options.filter(o => o !== q.answer).forEach(o => { if (cat(o) === 'WA') bad('acid card: wrong choice is also a weak acid: ' + o); }); }
    q = K.cardBase(c); mcOK(q, 'base');
    if (q.form === 'turn') { forms.base++; turnOK(q, 'base-turn', K.PAIR[q.pair].base, K.PAIR[q.pair].acid); } else {
    if (!baseF.has(q.answer)) bad('base answer not a conjugate base: ' + q.answer);
    q.options.filter(o => o !== q.answer).forEach(o => { if (baseF.has(o) || cat(o) === 'WB') bad('base card: wrong choice also catches H₃O⁺: ' + o); }); }
    q = K.cardPair(c); mcOK(q, 'pair');
    if (c === '3A' && K.PAIR[q.pair].lvl !== '3A') bad('3A pair card used a 1B pair');
    if (q.form === 'partner') { forms.pair++; turnOK(q, 'pair-partner', K.PAIR[q.pair].acid, K.PAIR[q.pair].base); } else {
    const [a, b] = q.answer.split(' / '); if (!K.isConjPair(a, b) || STRONG.includes(a)) bad('pair answer not a weak conjugate pair: ' + q.answer);
    q.options.filter(o => o !== q.answer).forEach(o => { const [x, y] = o.split(' / '); if (K.isConjPair(x, y) && !STRONG.includes(x)) bad('pair card: wrong choice is a real buffer: ' + o); }); }
  }
  for (const k of ['sa', 'sb']) {
    const q = K.cardStrong(k); mcOK(q, k);
    if (cat(q.answer) !== (k === 'sa' ? 'SA' : 'SB')) bad(k + ' answer wrong: ' + q.answer);
    q.options.filter(o => o !== q.answer).forEach(o => { if (cat(o) === cat(q.answer)) bad(k + ': wrong choice is also strong: ' + o); });
  }
  { const q = K.cardNeut(); mcOK(q, 'neut'); const m = plain(q.prompt).match(/blast of (\d+) (\S+) hits (\d+) (\S+)/); const n = +m[1], mm = +m[3];
    const want = `${Math.abs(n - mm)} ${n > mm ? m[2] : m[4]} left`; if (q.answer !== want) bad(`neut answer ${q.answer} vs ${want}`); }
  { const q = K.cardCap(); mcOK(q, 'cap'); const side = /H₃O⁺/.test(plain(q.prompt).split('most')[1]) ? 1 : 0;
    const amt = o => Number(o.match(/([\d.]+) mmol/g)[side].split(' ')[0]); q.options.filter(o => o !== q.answer).forEach(o => { if (amt(o) >= amt(q.answer)) bad('cap: wrong choice holds as much: ' + o); }); }
  { const q = K.cardPKa(); mcOK(q, 'pka'); const p = K.PAIR[q.pair];
    if (Math.abs(K.pKa2(p) - q.target) > 1) bad(`pka: answer ${p.id} is more than 1 from ${q.target}`);
    q.options.filter(o => o !== q.answer).forEach(o => { const v = Number(o.match(/pKa ([\d.]+)\)/)[1]); if (Math.abs(v - q.target) <= 1) bad('pka: wrong choice is within 1: ' + o); }); }
  /* typed 3A pH cards, recomputed from the prompt */
  for (const kind of ['phH', 'phOH', 'hPH', 'pohPH', 'phHCl']) {
    const q = K.cardPH(kind), t = plain(q.prompt); let exp;
    if (kind === 'phH' || kind === 'phOH') { const s = sci(t); exp = -Math.log10(s.v); if (kind === 'phOH') exp = 14 - exp; if (q.dp !== s.sf) bad(`${kind}: ${s.sf} sig figs but ${q.dp} decimal places`); }
    else if (kind === 'hPH') { const ph = Number(t.match(/pH (\d+\.\d\d)/)[1]); exp = 10 ** -ph; if (q.sf !== 2) bad('hPH: 2 decimal places → 2 sf'); }
    else if (kind === 'pohPH') { exp = 14 - Number(t.match(/pH (\d+\.\d\d)/)[1]); }
    else { const c = t.match(/a ([\d.]+) M/)[1]; exp = -Math.log10(Number(c)); const sf = c.replace('.', '').replace(/^0+/, '').length; if (q.dp !== sf) bad(`phHCl ${c}: ${sf} sf vs ${q.dp} dp`); if (Number(c) < 1e-3) bad('phHCl: below 0.001 should be scientific'); }
    numOK(q, kind, exp);
  }
  { const h = 10 ** -(5 + Math.random() * 3), q = K.cardPH('live', h), s = sci(plain(q.prompt)); numOK(q, 'live', -Math.log10(s.v)); }
  { const q = K.cardRatio(), t = plain(q.prompt); const T = Number(t.match(/pH (\d+\.\d\d)/)[1]), pk = Number(t.match(/pKa (\d+\.\d\d)/)[1]); numOK(q, 'ratio', 10 ** (T - pk)); }
  { const q = K.cardHH(); if (!q) { bad('cardHH gave nothing'); continue; } const t = plain(q.prompt); const m = t.match(/([\d.]+) mmol \S+ and ([\d.]+) mmol \S+ \(pKa ([\d.]+)\)/); let a = +m[1], b = +m[2]; const pk = +m[3];
    const add = t.match(/Then ([\d.]+) mmol (H₃O⁺|OH⁻)/); if (add) { const x = +add[1]; if (add[2] === 'H₃O⁺') { b -= x; a += x; } else { a -= x; b += x; } if (a <= 0 || b <= 0) bad('hhAdd uses up a side: ' + t); }
    numOK(q, q.kind, pk + Math.log10(b / a));
    /* H–H vs the full charge balance (0.100 L): within 0.02 */
    const p = K.PAIR[q.pair], exact = -Math.log10(K.solveH(b / 1000, (a + b) / 1000, p.Ka, 0.1)); if (Math.abs(exact - (p.pKa + Math.log10(b / a))) > 0.011) bad(`H–H vs exact for ${t}: ${exact.toFixed(3)}`); }
}

console.log(`  flipped forms: ${forms.acid} acid, ${forms.base} base, ${forms.pair} pair (of 6,000 each)`);
for (const f of ['acid', 'base', 'pair']) if (forms[f] < 1200 || forms[f] > 2400) bad(`flipped ${f} cards: ${forms[f]} of 6,000 (want about 30%)`);
/* no repeats: cardFor never gives the same answer (and form) twice within 3 cards of the same kind */
for (const c of ['3A', '1B']) for (const kind of ['acid', 'base', 'pair', 'sa', 'sb', 'pka', 'ph', 'hh', 'cap', 'neut']) {
  const last = []; let rep = 0;
  for (let i = 0; i < 400; i++) { const q = K.cardFor(kind, c, {}); const k = String(q.answer != null ? q.answer : q.num) + '|' + (q.form || ''); if (last.includes(k)) rep++; last.push(k); if (last.length > 3) last.shift(); }
  if (rep > 4) bad(`${c} ${kind}: ${rep} repeats within 3 cards out of 400`);
}
console.log('6–7. Levels');
const ids = new Set();
for (const c of ['3A', '1B']) for (const g of ['learn', 'siege']) for (const l of K.LEVELS[c][g]) {
  const tag = `${c} ${l.id}`; if (ids.has(c + l.id)) bad('repeated id ' + tag); ids.add(c + l.id);
  l.waves.forEach(w => { if (!/^([HOSWX]\d*)+$/.test(w)||(/X/.test(w)&&!l.boss)) bad(tag + ' bad wave ' + w); });
  l.gate.forEach(n => { if (n < 1 || n > l.waves.length) bad(tag + ' gate out of range ' + n); });
  if (l.gate.length && l.card === 'pick') bad(tag + ' gates need a calc card type');
  l.kinds.forEach(k => { if (!K.CAP[k]) bad(tag + ' unknown tower ' + k); });
  if (!l.kinds.length && l.builds) bad(tag + ' builds but no towers');
  const G = K.newGame(l, 1);
  if (l.beaker.type === 'hh' && l.beaker.target != null) {
    const T = l.beaker.target, p = K.PAIRS.filter(x => !x.body).sort((x, y) => Math.abs(x.pKa - T) - Math.abs(y.pKa - T))[0];
    if (Math.abs(K.pKa2(p) - T) > 1) bad(tag + ' no pair within 1 of ' + T);
    const q = K.cardPKa(T); if (q.options.length !== 4) bad(tag + ' pKa card has ' + q.options.length + ' choices');
    K.setBeaker(G, p.id, 10 ** (T - K.pKa2(p)));
    const ph = K.phNow(G); if (Math.abs(ph - T) > 0.02) bad(`${tag}: beaker set to ${ph.toFixed(3)}, target ${T}`);
  }
  if (!G.band) continue;
  const ph0 = K.phNow(G); if (!K.inBand(G, ph0)) bad(`${tag}: starts at pH ${ph0.toFixed(2)} outside ${G.band}`);
  /* how many leaks of each kind the beaker can take */
  const room = k => { const B = JSON.parse(JSON.stringify(G.B)); let n = 0; const g = { B, band: G.band }; while (n < 500) { K.leak(B, k); const p = K.beakerPH(B); if (!K.inBand(g, p)) break; n++; } return n; };
  l._room = `${room('H')} H₃O⁺ / ${room('O')} OH⁻`;
}

console.log('7b. Predictions, the pH curve, weak acids and the boss');
{ /* leak in fractions = leak in one go; an H then an OH puts the beaker back */
  const B = K.hhBeaker('acetic', 1, 10), C = Object.assign({}, B); K.leak(C, 'H', 0.25); K.leak(C, 'H', 0.25); K.leak(C, 'H', 0.5); const D = Object.assign({}, B); K.leak(D, 'H', 1);
  if (!near(K.beakerPH(C), K.beakerPH(D), 1e-9)) bad('fractional leaks do not add up');
  K.leak(D, 'O', 1); if (!near(K.beakerPH(D), K.beakerPH(B), 1e-9)) bad('H then OH does not return the beaker');
  if (!near(K.beakerPH(K.waterTwin(B, 0)), 7, 0.01)) bad('water twin is not pH 7');
  const cv = K.phCurve(B, -20, 20); for (let i = 1; i < cv.length; i++) if (cv[i][1] < cv[i - 1][1] - 1e-9) bad('pH curve is not rising at ' + cv[i][0]);
  const W = { type: 'water', pair: null, ha: 0, a: 0, xs: 0, u: 1e-8, V: 0.1 }, w1 = Object.assign({}, W), h1 = Object.assign({}, W); K.leak(w1, 'H', K.WEAK); K.leak(h1, 'H', 1);
  if (!(7 - K.beakerPH(w1) < 7 - K.beakerPH(h1))) bad('a weak acid should move water less than H₃O⁺');
  for (let n = 1; n <= 25; n++) if (!/^([HOWX]\d*)+$/.test(K.endlessWave(n))) bad('endless wave ' + n);
}
for (const c of ['3A', '1B']) for (const g of ['learn', 'siege']) for (const l of K.LEVELS[c][g]) {
  if (!l.predict) continue; if (l.kinds.length) bad(l.id + ' predicts but has towers');
  for (let s = 1; s <= 30; s++) { K.setRng(K.mulberry(s * 13)); const G = K.newGame(l, s);
    if (!G.B) { const T = l.beaker.target, p = K.PAIRS.filter(x => !x.body).sort((x, y) => Math.abs(x.pKa - T) - Math.abs(y.pKa - T))[0]; K.setBeaker(G, p.id, 10 ** (T - K.pKa2(p))); }
    for (let w = 0; w < l.waves.length; w++) { const q = K.cardPredict(G.B, l.waves[w], l);
      if (q.type === 'mc') { if (q.options.length < 3 || new Set(q.options).size !== q.options.length) bad(l.id + ' predict choices'); if (q.answer !== 'pH ' + q.after.toFixed(2)) bad(l.id + ' predict answer'); }
      else if (!near(q.num, q.after, 0.011)) bad(`${l.id} predict H–H ${q.num.toFixed(3)} vs exact ${q.after.toFixed(3)}`);
      K.startWave(G); for (let t = 0; t < 300 && G.state === 'wave'; t += 0.05) K.step(G, 0.05);
      if (!near(K.phNow(G), q.after, 1e-6)) bad(`${l.id} wave ${w + 1}: beaker ${K.phNow(G).toFixed(3)}, predicted ${q.after.toFixed(3)}`);
      if (G.state === 'fail') { bad(l.id + ' predict level fails with no towers'); break; } } }
  K.setRng(Math.random);
}

console.log('7c. Credits: earning and spending');
{ const E = K.ENDLESS['3A'], G = K.newGame(E, 3); K.placeTower(G, 0, 'pair', 'acetic'); K.placeTower(G, 3, 'pair', 'acetic'); K.placeTower(G, 6, 'pair', 'acetic');
  K.startWave(G); for (let t = 0; t < 300 && G.state === 'wave'; t += 0.05) K.step(G, 0.05);
  if (G.state !== 'prep') bad('endless wave 1 should clear with three buffer towers (' + G.state + ')');
  const want = G.caught + 5 + (G.leaks ? 0 : 5); if (G.coins !== want) bad(`credits after wave 1: ${G.coins}, expected ${want}`);
  G.coins = 100; const T = G.towers[0], cap0 = T.cap; T.ha = 0; T.a = 1;
  if (!K.upgradeTower(G, 0)) bad('upgrade refused with 100 credits'); if (G.coins !== 100 - K.SHOP.up[0]) bad('upgrade cost');
  if (!(T.cap > cap0) || T.ha !== T.cap / 2 || T.a !== T.cap / 2) bad('upgrade should raise capacity and fill both sides evenly: ' + JSON.stringify(T));
  K.upgradeTower(G, 0); if (K.upgradeTower(G, 0)) bad('upgrade past the max level'); if (T.lv !== K.SHOP.max) bad('tower level');
  const b0 = G.builds; G.coins = K.SHOP.build - 1; if (K.buyBuild(G)) bad('bought a build without enough credits');
  G.coins = K.SHOP.build; if (!K.buyBuild(G) || G.builds !== b0 + 1 || G.coins !== 0) bad('buy a build');
  T.a = 0; G.coins = K.SHOP.refill; if (!K.refillPaid(G, 0) || T.a !== T.cap / 2 || G.coins !== 0) bad('paid refill');
  for (const k of ['acid', 'base']) { const H = K.newGame(E, 1); H.coins = 999; K.placeTower(H, 1, k, 'acetic'); K.upgradeTower(H, 1); K.upgradeTower(H, 1); if (H.towers[1].cap !== 12) bad(k + ' tower at level 2 should hold 12, holds ' + H.towers[1].cap); }
  const L = K.LEVELS['3A'].siege.find(l => l.id === 'drip'), D = K.newGame(L, 1); K.placeTower(D, 0, 'acid', 'acetic'); D.coins = 99; if (K.upgradeTower(D, 0) || K.buyBuild(D)) bad('no shop on a short level');
  /* the same ratio at higher capacity keeps the pH the beaker would hold: an upgraded pair tower is still a 1:1 pair */
}

console.log('8. Bot plays every level (20 seeds)');
function bot(l, seed, weak) {
  const G = K.newGame(l, seed);
  if (l.beaker.type === 'hh' && l.beaker.target != null) { const T = l.beaker.target, p = K.PAIRS.filter(x => !x.body).sort((x, y) => Math.abs(x.pKa - T) - Math.abs(y.pKa - T))[0]; K.setBeaker(G, p.id, 10 ** (T - K.pKa2(p))); }
  /* strong bot: best pads first. weak bot: pads in a shuffled order and no refills (a rough stand-in for a new player) */
  const r = K.mulberry(seed * 7 + 3), order = weak ? K.PADS.map((_, i) => [r(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]) : K.PADS.map((_, i) => i).sort((a, b) => K.PAD_COVER[b] - K.PAD_COVER[a]);
  let guard = 0;
  while (G.state !== 'win' && G.state !== 'fail' && guard++ < 200) {
    if (G.state === 'prep') {
      const w = K.parseWave(l.waves[G.wave], 1).reduce((o, k) => (o[k] = (o[k] || 0) + 1, o), {});
      while (G.builds > 0) {
        let hHave = 0, oHave = 0; for (const p in G.towers) { hHave += G.towers[p].a; oHave += G.towers[p].ha; }
        const needH = (w.H || 0) + (w.W || 0) - hHave, needO = (w.O || 0) + (w.X || 0) * (l.boss || 0) - oHave;
        const free = order.find(i => !G.towers[i]);
        const kind = l.kinds.includes('pair') && needH > 0 && needO > 0 ? 'pair' : needO > needH && l.kinds.includes('acid') ? 'acid' : l.kinds.includes('base') && needH > 0 ? 'base' : l.kinds.includes('acid') ? 'acid' : l.kinds[0];
        const dry = Object.keys(G.towers).find(p => (needH > 0 && G.towers[p].a < 1 && G.towers[p].kind !== 'acid') || (needO > 0 && G.towers[p].ha < 1 && G.towers[p].kind !== 'base'));
        if (l.refill && !weak && dry != null) K.refill(G, dry); else if (free != null && kind) K.placeTower(G, free, kind, 'acetic'); else break;
        G.builds--;
      }
      K.startWave(G);
    }
    for (let t = 0; t < 400 && G.state === 'wave'; t += 0.05) {
      K.step(G, 0.05);
      if (G.blasts > 0 && G.state === 'wave' && !G.spawn.length) { const o = G.cr.filter(c => c.k === 'O' || c.k === 'X').reduce((s, c) => s + c.n, 0), h = G.cr.filter(c => c.k === 'H').length; if (o >= l.blastN) K.blast(G, 'sa'); else if (h >= l.blastN) K.blast(G, 'sb'); }
    }
  }
  return G;
}
const rows = [];
for (const c of ['3A', '1B']) for (const g of ['learn', 'siege']) for (const l of K.LEVELS[c][g]) {
  let wins = 0, leaks = 0, three = 0, weakW = 0; for (let s = 1; s <= 20; s++) { const G = bot(l, s); if (G.state === 'win') { wins++; if (K.stars(G) === 3) three++; } leaks += G.leaks; if (bot(l, s, true).state === 'win') weakW++; }
  rows.push(`  ${c} ${(g + ' ' + l.id).padEnd(16)} wins ${String(wins).padStart(2)}/20  ★★★ ${String(three).padStart(2)}  leaks/run ${(leaks / 20).toFixed(1).padStart(4)}  weak bot ${String(weakW).padStart(2)}/20  room ${l._room || ''}`);
  if (wins < 16) bad(`${c} ${l.id}: the bot won only ${wins}/20`);
}
console.log(rows.join('\n'));
console.log(fails ? `\n${fails} problem(s)` : '\nAll checks passed.');
process.exit(fails ? 1 : 0);
