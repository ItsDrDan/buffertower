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
 phAfter,phCurve,waterTwin,cardPredict,waveCount,waveNet,endlessWave,WEAK,RAIN_V,
 cardInd,cardDil,cardDilStrong,cardBench,INDICATORS,molarMass,benchOf,titrSetup,SQUIRT,TITR_ACIDS,TITR_BASES,titrBeaker,titrMax,dipPH,H3PO4_KA,cardICE,cardEqPt,cardIndTitr,specHolds,specMin,SPEC_AMTS,MISCON,misTag,LAB,
 SHOP,buyBuild,upgradeTower,refillPaid,upCost,
 POLY,titrDown,ABG_CASES,ABG_DX,abgMake,abgPH,abgSteps,cardABG,cardABGpH,SETS,setCards,FINAL_POOL,finalCard,AREAS,areaOf,toMC,numTxt,erLevels,WHY,cardWhy,FIELD_CASES,fieldLevels,skTruth,skGrade,newBeaker,REV:null,
 ffHopeless,PAD_LAST,FF_RATE,cardABGcomp,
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
for (const c of ['3A', '1B']) for (const kind of ['acid', 'base', 'pair', 'sa', 'sb', 'pka', 'ph', 'hh', 'cap', 'neut', 'dil', 'ind', 'bench']) {
  const last = []; let rep = 0;
  for (let i = 0; i < 400; i++) { const q = K.cardFor(kind, c, {}); const k = String(q.answer != null ? q.answer : q.num) + '|' + (q.form || ''); if (last.includes(k)) rep++; last.push(k); if (last.length > 3) last.shift(); }
  if (rep > 4) bad(`${c} ${kind}: ${rep} repeats within 3 cards out of 400`);
}

console.log('5b. v2.0 cards: indicators, dilution, bench (3,000 of each)');
const IND = K.INDICATORS, MMV = { NaCH3COO: 82.03, NaHCOO: 68.01, NaF: 41.99, NaNO2: 69.00, NaClO: 74.44, Na2HPO4: 141.96, Na2CO3: 105.99, NH4Cl: 53.49, CH3NH3Cl: 67.52 };
const ascii = f => f.replace(/[₀-₉]/g, c => '₀₁₂₃₄₅₆₇₈₉'.indexOf(c));
for (const [f, m] of [['NaCH₃COO', 82.03], ['NaHCOO', 68.01], ['NaF', 41.99], ['NaNO₂', 69.00], ['NaClO', 74.44], ['Na₂HPO₄', 141.96], ['Na₂CO₃', 105.99], ['NH₄Cl', 53.49], ['CH₃NH₃Cl', 67.52]]) { const M = K.molarMass(f); if (!near(M.m, m, 0.006)) bad(`molar mass ${f} ${M.m} vs ${m}`); if (!near(new Function('return ' + M.txt.replace(/(\d+)\(/g, '$1*('))(), M.m, 0.006)) bad('molar mass sum text ' + f); }
const dils = { buf: 0, strong: 0 };
for (let i = 0; i < 3000; i++) for (const c of ['3A', '1B']) {
  { const q = K.cardInd(); mcOK(q, 'ind'); const T = q.target, find = o => IND.find(x => o.startsWith(x.name + ' ('));
    const a = find(q.answer); if (!(T >= a.lo && T <= a.hi)) bad(`ind: ${q.answer} does not include ${T}`);
    q.options.filter(o => o !== q.answer).forEach(o => { const x = find(o); if (T >= x.lo - 0.3 && T <= x.hi + 0.3) bad(`ind: wrong choice ${o} also changes near ${T}`); }); }
  { const q = K.cardDil(c); mcOK(q, 'dil'); const t = plain(q.prompt);
    if (q.topic === 'Diluting a buffer') { dils.buf++; let ph;
      if (c === '1B') { const m = t.match(/([\d.]+) mmol \S+ and ([\d.]+) mmol \S+ \(pKa ([\d.]+)\)/); ph = +m[3] + Math.log10(+m[2] / +m[1]); } else ph = +t.match(/reads pH (\d+\.\d+)/)[1];
      if (q.answer !== 'pH ' + ph.toFixed(2)) bad(`dil buffer: ${q.answer} vs pH ${ph.toFixed(2)} · ${t}`);
      /* the exact solver agrees: water changes a 1:1-ish buffer's pH by under 0.01 */
      if (c === '1B') { const m = t.match(/([\d.]+) mmol (\S+) and ([\d.]+) mmol (\S+) \(pKa [\d.]+\) in (\d+) mL\. Then (\d+) mL/); const p = K.PAIR[q.pair], V0 = +m[5] / 1000, V1 = V0 + m[6] / 1000;
        const e0 = -Math.log10(K.solveH(+m[3] / 1000, (+m[1] + +m[3]) / 1000, p.Ka, V0)), e1 = -Math.log10(K.solveH(+m[3] / 1000, (+m[1] + +m[3]) / 1000, p.Ka, V1)); if (Math.abs(e1 - e0) > 0.021) bad(`dil: exact pH moved ${(e1 - e0).toFixed(3)} for ${t}`); } }
    else { dils.strong++; const m = t.match(/([\d.]+) mL of ([\d.]+) M (\S+) \(pH ([\d.]+)\) is diluted with water to ([\d.]+) mL/), cc = +m[2] * +m[1] / +m[5], strongA = ['HCl', 'HNO₃', 'HBr'].includes(m[3]);
      const ph = strongA ? -Math.log10(cc) : 14 + Math.log10(cc); if (q.answer !== 'pH ' + ph.toFixed(3)) bad(`dil strong: ${q.answer} vs ${ph.toFixed(3)} · ${t}`);
      const sf = m[2].replace('.', '').replace(/^0+/, '').length; if (sf !== 3) bad('dil strong: concentration needs 3 sig figs ' + m[2]); if (cc < 1e-3 - 1e-12) bad('dil strong: below 0.001 M ' + cc); } }
  { const q = K.cardBench(c); const p = K.PAIR[q.pair], B = K.benchOf(p);
    if (c === '3A') { mcOK(q, 'bench'); if (p.lvl !== '3A') bad('3A bench used ' + p.id);
      const ion = B.fromBase ? p.acid : p.base; if (q.answer !== B.add) bad('bench answer ' + q.answer);
      q.options.filter(o => o !== q.answer).forEach(o => { if (o === p.salt || o === p.asalt) bad('bench wrong choice is the real salt ' + o); }); }
    else { const t = plain(q.prompt), m = t.match(/pH ([\d.]+)\. You have (\d+) mL of ([\d.]+) M .*\(pKa ([\d.]+)\)\. How many grams of (\S+) .*: ([\d.]+) g\/mol/);
      if (!m) { bad('bench prompt ' + t); continue; } const r = 10 ** (+m[1] - +m[4]), n0 = +m[3] * +m[2] / 1000, n = B.fromBase ? n0 / r : n0 * r;
      numOK(q, 'bench', n * +m[6]); if (m[5] !== B.add) bad('bench salt ' + m[5]); if (Math.abs(+m[1] - +m[4]) > 0.5 + 1e-9) bad('bench target outside pKa ± 0.5'); } }
}
console.log(`  dilution cards: ${dils.buf} buffer, ${dils.strong} strong`);
console.log('5c. Titration Run');
{ const L = K.LEVELS['1B'].learn.find(l => l.titr); if (!L) bad('no Titration Run level');
  const ids = new Set(); for (let s = 1; s <= 200; s++) { const { pid, N } = K.titrSetup(s); ids.add(pid); const p = K.PAIR[pid];
    if (N % (2 * K.SQUIRT)) bad('titration: half-way is not a whole number of squirts: ' + N);
    const G = K.newGame(L, s); G.B = { type: 'hh', pair: pid, ha: N, a: 0, xs: 0, u: 1e-4, V: 0.1 }; G.band = L.band;
    const pts = [[0, K.phNow(G)]]; for (let w = 0; w < (2 * N) / K.SQUIRT; w++) { K.startWave(G); for (let t = 0; t < 60 && G.state === 'wave'; t += 0.05) K.step(G, 0.05); if (G.state !== 'prep') { bad(`titration ${pid}: state ${G.state} after squirt ${w + 1}`); break; } pts.push([G.wave * K.SQUIRT, K.phNow(G)]); }
    const half = pts.find(x => x[0] === N / 2)[1]; if (Math.abs(half - p.pKa) > 0.06) bad(`titration ${pid}: half-way pH ${half.toFixed(3)} vs pKa ${p.pKa.toFixed(3)}`);
    let big = 0, at = 0; for (let i = 1; i < pts.length; i++) { const d = pts[i][1] - pts[i - 1][1]; if (d > big) { big = d; at = pts[i][0]; } }
    if (Math.abs(at - N) > K.SQUIRT) bad(`titration ${pid}: biggest jump at ${at}, equivalence ${N}`);
    for (let i = 1; i < pts.length; i++) if (pts[i][1] < pts[i - 1][1]) bad('titration curve falls');
    if (pts[pts.length - 1][1] > L.band[1] || pts[0][1] < L.band[0]) bad(`titration ${pid} leaves the band: ${pts[0][1].toFixed(2)}–${pts[pts.length - 1][1].toFixed(2)}`); }
  if (ids.size !== K.TITR_ACIDS.length) bad('titration: not every acid comes up'); }
console.log('5d. v2.1: weak-base and H₃PO₄ runs, equilibrium cards, titration indicators, build to spec, coach tags');
{ const run = (L, T) => { const G = K.newGame(L, 1); G.B = K.titrBeaker(T); G.band = L.band; const pts = [[0, K.phNow(G)]];
    for (let w = 0; w < K.titrMax(T) / K.SQUIRT; w++) { K.startWave(G); for (let t = 0; t < 60 && G.state === 'wave'; t += 0.05) K.step(G, 0.05); if (G.state !== 'prep') { bad(`titration ${T.kind} ${T.pid}: state ${G.state}`); break; } pts.push([G.wave * K.SQUIRT, K.phNow(G)]); } return pts; };
  const at = (pts, x) => pts.find(p => p[0] === x)[1];
  const Lb = K.LEVELS['1B'].learn.find(l => l.titr === 'wb'), Ld = K.LEVELS['1B'].learn.find(l => l.titr === 'dip'); if (!Lb || !Ld) bad('missing weak-base or H₃PO₄ run');
  const seen = new Set(); for (let s = 1; s <= 60; s++) { const T = K.titrSetup(s, 'wb'); seen.add(T.pid); const p = K.PAIR[T.pid], pts = run(Lb, T);
    if (Math.abs(at(pts, T.N / 2) - p.pKa) > 0.06) bad(`wb ${T.pid}: half-way ${at(pts, T.N / 2).toFixed(3)} vs pKa ${p.pKa.toFixed(3)}`);
    for (let i = 1; i < pts.length; i++) if (pts[i][1] > pts[i - 1][1] + 1e-9) bad('wb curve rises');
    let big = 0, x = 0; for (let i = 1; i < pts.length; i++) { const d = pts[i - 1][1] - pts[i][1]; if (d > big) { big = d; x = pts[i][0]; } } if (Math.abs(x - T.N) > K.SQUIRT) bad(`wb ${T.pid}: jump at ${x}, eq ${T.N}`);
    if (pts[0][1] > Lb.band[1] || pts[pts.length - 1][1] < Lb.band[0]) bad(`wb leaves band ${pts[0][1]}–${pts[pts.length - 1][1]}`);
    if (!(at(pts, T.N + K.SQUIRT) < 3)) bad(`wb ${T.pid}: one squirt past equivalence still reads ${at(pts, T.N + K.SQUIRT).toFixed(2)} (the Found button needs < 3)`);
    const q = K.cardEqPt('1B', { run: true, pid: T.pid, base: true, mmol: T.N / 10, V: 100 }); if (Math.abs(q.num - at(pts, T.N)) > 0.03) bad(`wb eq pH card ${q.num} vs curve ${at(pts, T.N).toFixed(3)}`); if (!(q.num < 7)) bad('wb eq pH not below 7');
    const qi = K.cardIndTitr(q.num, true); if (qi.options.length !== 4) bad('wb indicator card: ' + qi.options.length + ' choices'); }
  if (seen.size !== K.TITR_BASES.length) bad('not every weak base comes up');
  for (let s = 1; s <= 40; s++) { const T = K.titrSetup(s, 'wa'), pts = run(K.LEVELS['1B'].learn.find(l => l.titr === 'wa'), T), q = K.cardEqPt('1B', { run: true, pid: T.pid, base: false, mmol: T.N / 10, V: 100 });
    if (Math.abs(q.num - at(pts, T.N)) > 0.03) bad(`wa eq pH card ${q.num} vs curve ${at(pts, T.N).toFixed(3)}`); if (!(q.num > 7)) bad('wa eq pH not above 7');
    const qi = K.cardIndTitr(q.num, false); if (qi.options.length !== 4) bad('wa indicator card short'); if (!/phenol/.test(qi.answer)) bad('wa indicator: ' + qi.answer); }
  const Ns = new Set(); for (let s = 1; s <= 30; s++) { const T = K.titrSetup(s, 'dip'); Ns.add(T.N); const pts = run(Ld, T);
    if (T.N % (2 * K.SQUIRT)) bad('dip N not a whole number of half squirts');
    const pk2 = -Math.log10(K.H3PO4_KA[1]); if (Math.abs(at(pts, 3 * T.N / 2) - pk2) > 0.06) bad(`dip: second half-way ${at(pts, 3 * T.N / 2).toFixed(3)} vs pKa2 ${pk2.toFixed(3)}`);
    for (let i = 1; i < pts.length; i++) if (pts[i][1] < pts[i - 1][1] - 1e-9) bad('dip curve falls');
    const d = i => pts[i][1] - pts[i - 1][1], ix = x => pts.findIndex(p => p[0] === x);
    if (!(d(ix(T.N)) + d(ix(T.N + K.SQUIRT)) > 2.5)) bad(`dip: first jump too small ${(d(ix(T.N)) + d(ix(T.N + K.SQUIRT))).toFixed(2)}`);
    if (!(d(ix(2 * T.N)) + d(ix(2 * T.N + K.SQUIRT)) > 2)) bad('dip: second jump too small');
    if (pts[pts.length - 1][1] < 10.5 || pts[pts.length - 1][1] > Ld.band[1]) bad('dip end pH ' + pts[pts.length - 1][1].toFixed(2));
    if (at(pts, 2 * T.N + K.SQUIRT) < 10.5) bad(`dip: just past the 2nd jump reads ${at(pts, 2 * T.N + K.SQUIRT).toFixed(2)} (Found needs ≥ 10.5)`);
    if (pts[0][1] < Ld.band[0]) bad('dip start below band'); }
  if (Ns.size < 2) bad('dip: one size only');
  /* equilibrium cards: ICE answers match a brute-force solve, shortcut and quadratic both accepted */
  let iceN = 0, quad = 0; for (let i = 0; i < 400; i++) { const q = K.cardICE('1B'); iceN++; const m = plain(q.prompt).match(/([\d.]+) M/), C = +m[1], k = sci(plain(q.prompt).split('=').pop()).v;
    const base = /weak base/.test(q.topic), x = (-k + Math.sqrt(k * k + 4 * k * C)) / 2, ph = base ? 14 + Math.log10(x) : -Math.log10(x);
    if (Math.abs(ph - q.num) > q.tol) bad(`ICE ${q.pair}: ${q.num} vs exact ${ph.toFixed(3)}`); if (/quadratic/.test(q.why)) quad++; if (q.num < 1 || q.num > 13.5) bad('ICE pH out of range ' + q.num);
    if (base !== (q.num > 7)) bad('ICE base/acid side wrong ' + q.num); }
  if (!quad) bad('ICE: the 5% rule never fails (no quadratic case)');
  for (let i = 0; i < 200; i++) { const q = K.cardEqPt('1B'); const base = /M HCl\./.test(plain(q.prompt)); if (base ? q.num >= 7 : q.num <= 7) bad('eqpt side ' + q.num + ' ' + plain(q.prompt));
    if (!/Total volume/.test(q.why)) bad('eqpt why has no volume step'); }
  for (let x = 3.3; x <= 10.4; x += 0.1) { const q = K.cardIndTitr(x, x < 7); if (!q || q.options.length < 4) bad('indicator for titration at ' + x.toFixed(1) + ' has ' + (q && q.options.length)); }
  /* build to spec: each level can be built, and the smallest that holds is not the smallest choice (the amount matters) */
  for (const c of ['1B']) for (const g of ['learn', 'siege']) for (const l of K.LEVELS[c][g].filter(l => l.spec)) {
    const T = l.beaker.target, best = K.PAIRS.filter(p => !p.body).sort((a, b) => Math.abs(a.pKa - T) - Math.abs(b.pKa - T))[0], ratio = Number((10 ** (T - K.pKa2(best))).toPrecision(2));
    const m = K.specMin(l, best.id, ratio); if (m == null) bad(`spec ${l.id}: nothing holds with ${best.id}`); else if (m === K.SPEC_AMTS[0]) bad(`spec ${l.id}: the smallest amount already holds`);
    const far = K.PAIRS.filter(p => !p.body && Math.abs(p.pKa - T) > 2)[0]; if (far && K.specMin(l, far.id, Number((10 ** (T - K.pKa2(far))).toPrecision(2))) === m) bad(`spec ${l.id}: a far pKa holds as lean as the best one`);
    console.log(`  spec ${l.id}: ${best.acid} ratio ${ratio}, leanest that holds ${m} mmol`); }
  /* coach: every lesson is filled in, and most wrong-answer reasons get a tag */
  for (const m of K.MISCON) if (!m.t || !m.l || !m.id) bad('coach entry incomplete ' + m.id);
  let tagged = 0, all = 0; const untag = {}; for (let i = 0; i < 600; i++) { for (const k of ['acid', 'base', 'pair', 'sa', 'sb', 'neut', 'pka', 'ratio', 'cap', 'dil', 'ind']) { const q = K.cardFor(k, i % 2 ? '1B' : '3A'); if (q.type !== 'mc') continue; for (const r of Object.values(q.whyNot)) { all++; if (K.misTag(r)) tagged++; else untag[k] = (untag[k] || 0) + 1; } } }
  console.log(`  coach tags ${tagged}/${all} wrong-answer reasons (${(100 * tagged / all).toFixed(0)}%); untagged by kind: ${JSON.stringify(untag)}`);
  if (K.LAB.noFail !== true || !K.LAB.sandbox) bad('Buffer Lab def'); }
{ /* rain: the buffer barely moves, plain water with extra acid moves toward 7 */
  const B = K.hhBeaker('acetic', 1, 10), b0 = K.beakerPH(B); B.V += 10 * K.RAIN_V; if (Math.abs(K.beakerPH(B) - b0) > 0.01) bad('rain moved a buffer ' + (K.beakerPH(B) - b0));
  const W = { type: 'water', pair: null, ha: 0, a: 0, xs: 0, u: 1e-8, V: 0.1 }; K.leak(W, 'H', 8); const w0 = K.beakerPH(W); W.V += 10 * K.RAIN_V; const w1 = K.beakerPH(W); if (!(w1 > w0 && w1 < 7)) bad(`rain on acid water: ${w0.toFixed(2)} → ${w1.toFixed(2)}`);
  const G = K.newGame(K.LEVELS['3A'].learn.find(l => l.id === 'l-rain'), 1); const v0 = G.B.V; K.startWave(G); for (let t = 0; t < 300 && G.state === 'wave'; t += 0.05) K.step(G, 0.05); if (!near(G.B.V, v0 + 6 * K.RAIN_V, 1e-9)) bad('rain level: volume ' + G.B.V);
  /* NH₃ creatures count as ¼ OH⁻ and acid towers catch them */
  const H = K.newGame(K.LEVELS['3A'].learn.find(l => l.id === 'l-nh3'), 2); K.placeTower(H, 0, 'acid', 'acetic'); K.startWave(H); let caught = 0; for (let t = 0; t < 300 && H.state === 'wave'; t += 0.05) for (const e of K.step(H, 0.05)) if (e.k === 'catch' && e.c.k === 'B') caught++;
  if (!caught) bad('acid tower caught no NH₃'); if (K.waveNet('B4') !== 4 * K.WEAK) bad('NH₃ net'); }
console.log('5e. v2.2: carbonate and glycine runs, blood gases, assignable sets, the exam converter');
{ const run = T => { const B = K.titrBeaker(T), pts = [[0, K.beakerPH(B)]]; for (let u = K.SQUIRT; u <= K.titrMax(T); u += K.SQUIRT) { K.leak(B, K.titrDown(T.kind) ? 'H' : 'O', K.SQUIRT); pts.push([u, K.beakerPH(B)]); } return pts; }, at = (pts, u) => pts.find(z => z[0] === u)[1];
  for (const kind of ['carb', 'gly']) { const L = K.LEVELS['1B'].learn.find(l => l.titr === kind); if (!L) bad('no ' + kind + ' run');
    for (let s = 1; s <= 20; s++) { const T = K.titrSetup(s, kind), N = T.N, pts = run(T); if (N % (2 * K.SQUIRT)) bad(kind + ': half-way not a whole squirt');
      for (let i = 1; i < pts.length; i++) if (K.titrDown(kind) ? pts[i][1] > pts[i - 1][1] + 1e-9 : pts[i][1] < pts[i - 1][1] - 1e-9) bad(kind + ': curve turns back');
      if (pts[0][1] < L.band[0] || pts[0][1] > L.band[1] || pts[pts.length - 1][1] < L.band[0] || pts[pts.length - 1][1] > L.band[1]) bad(kind + ': leaves the band');
      const pk2 = kind === 'carb' ? 6.37 : 9.60; if (!near(at(pts, 3 * N / 2), pk2, 0.03)) bad(`${kind}: pH at 3N/2 ${at(pts, 3 * N / 2).toFixed(3)} vs ${pk2}`);
      const st = i => Math.abs(at(pts, i) - at(pts, i - K.SQUIRT)) + Math.abs(at(pts, i + K.SQUIRT) - at(pts, i));   /* the middle of a jump: big steps on both sides */
      for (const u of kind === 'carb' ? [N, 2 * N] : [N]) { for (let v = K.SQUIRT; v < K.titrMax(T); v += K.SQUIRT) if (v !== u && v !== N && v !== 2 * N && Math.abs(v - u) > K.SQUIRT && st(v) >= st(u)) { bad(`${kind}: ${v} is as steep as the equivalence point ${u}`); break; } }
      if (kind === 'gly' && !near(at(pts, N), (2.34 + 9.60) / 2, 0.1)) bad('gly: first equivalence pH ' + at(pts, N).toFixed(2) + ' is not near the pI'); } }
  for (const C of K.ABG_CASES) { const acid = C.dx[1] === 'a', resp = C.dx[0] === 'r';
    for (let s = 1; s <= 60; s++) { K.setRng(K.mulberry(s * 7 + 1)); const A = K.abgMake(C.id); if (!A) { bad('abg ' + C.id + ': no numbers'); break; }
      if (!near(A.ph, Math.round(K.abgPH(A.co2, A.hco3) * 100) / 100, 1e-9)) bad('abg pH');
      if (acid ? A.ph > 7.32 : A.ph < 7.48) bad(`abg ${C.id}: pH ${A.ph} not clearly ${acid ? 'acidosis' : 'alkalosis'}`);
      const co2Says = A.co2 > 45 ? 'a' : A.co2 < 35 ? 'l' : '', hSays = A.hco3 < 22 ? 'a' : A.hco3 > 26 ? 'l' : '';   /* the cause moves the same way as the pH; the other value never does */
      if ((resp ? co2Says : hSays) !== C.dx[1]) bad(`abg ${C.id}: the cause value does not point to ${C.dx}`); if ((resp ? hSays : co2Says) === C.dx[1]) bad(`abg ${C.id}: the other value also points to ${C.dx}`);
      for (const c of ['3A', '1B']) for (const q of K.abgSteps(c, A)) { if (q.type === 'mc') { if (q.options.length !== 4 || !q.options.includes(q.answer) || q.options.some(o => o !== q.answer && !q.whyNot[o])) bad('abg card ' + q.topic + ' choices'); }
        else if (!near(q.num, A.ph, 1e-9) || q.dp !== 2) bad('abg pH card'); } } }
  K.setRng(Math.random);
  for (const id in K.SETS) for (const c of K.SETS[id].c ? [K.SETS[id].c] : ['3A', '1B']) { const a = K.setCards(id, c), b = K.setCards(id, c); if (a.length !== 10) bad('set ' + id + ' has ' + a.length);
    if (a.map(q => q.prompt + (q.answer || q.num)).join() !== b.map(q => q.prompt + (q.answer || q.num)).join()) bad('set ' + id + ' ' + c + ' is not the same each time'); }
  for (const c of ['3A', '1B']) { if (K.FINAL_POOL[c].length !== 15) bad('final pool ' + c); for (const k of K.FINAL_POOL[c]) if (!K.AREAS.some(a => a.k.includes(k))) bad('final kind with no topic: ' + k);
    for (const a of K.AREAS) { const g = a.go[c]; if (g && g[0] === 'learn' && !K.LEVELS[c].learn.some(l => l.id === g[1])) bad('review link to a missing lesson: ' + c + ' ' + g[1]); if (g && g[0] === 'er' && !K.erLevels(c).some(l => l.id === g[1])) bad('review link to a missing case'); if (g && g[0] === 'field' && !K.fieldLevels(c).some(l => l.id === g[1])) bad('review link to a missing field case'); }
    for (let i = 0; i < 300; i++) for (const k of K.FINAL_POOL[c]) { const q0 = K.cardFor(k, c, { exact: 1 }), q = q0.type === 'mc' ? K.finalCard(k, c) : K.toMC(q0); if (q.options.length !== 4 || new Set(q.options).size !== 4 || !q.options.includes(q.answer)) { bad(`toMC ${c} ${k}: ${q.options}`); continue; }
      if (q0.type === 'num') { if (q.answer !== K.numTxt(q0.num, q0)) bad('toMC answer text'); for (const o of q.options) if (o !== q.answer && !q.whyNot[o]) bad('toMC choice with no reason'); } } } }

console.log('5f. Why? cards, Field Cases, sketch grading (v2.3)');
{ const mcOK = (q, tag) => { if (q.type === 'mc') { if (q.options.length !== 4 || new Set(q.options).size !== 4 || !q.options.includes(q.answer)) bad(tag + ' options'); for (const o of q.options) if (o !== q.answer && !(q.whyNot[o] || '').length) bad(tag + ' wrong choice with no reason: ' + o); }
    else if (q.type === 'num') { if (!Number.isFinite(q.num) || (q.dp == null && !q.sf)) bad(tag + ' number'); const m = K.toMC(q); if (m.options.length < 3 || !m.options.includes(m.answer)) bad(tag + ' toMC'); } else bad(tag + ' type ' + q.type); if (!q.why || !q.hint) bad(tag + ' needs a hint and a why'); };
  const ids = new Set(); for (const W of K.WHY) { if (ids.has(W.id)) bad('why id twice ' + W.id); ids.add(W.id); if (W.w.length !== 3 || W.w.some(([o, r]) => o === W.a || !r)) bad('why ' + W.id); }
  for (const c of ['3A', '1B']) { const seen = new Set(); for (let i = 0; i < 200; i++) { const q = K.cardWhy(c); seen.add(q.whyId); mcOK(q, 'why ' + c); if (c === '3A' && K.WHY.find(x => x.id === q.whyId).c !== '3A') bad('a 1B why card in 3A'); }
    if (seen.size !== K.WHY.filter(x => c === '1B' || x.c === '3A').length) bad('why pool not all reached ' + c);
    for (const F of K.FIELD_CASES) { const cs = F.cards(c); if (cs.length !== 3) bad(`field ${F.id} ${c}: ${cs.length} cards`); cs.forEach((q, i) => mcOK(q, `field ${F.id} ${c} #${i + 1}`)); }
    for (const l of K.fieldLevels(c)) { const B = K.newBeaker(l), ph = K.beakerPH(B); if (!(ph > l.band[0] && ph < l.band[1])) bad(`${l.id} starts at pH ${ph.toFixed(2)}, outside its band`); if (K.pKa2(K.PAIR[l.beaker.pair]) < l.band[0] - 1.6 || K.pKa2(K.PAIR[l.beaker.pair]) > l.band[1] + 1.6) bad(l.id + ': pKa far from the band'); } }
  for (const kind of ['wa', 'wb']) for (let s = 1; s <= 40; s++) { const T = K.titrSetup(s, kind), tr = K.skTruth(T);
    if (kind === 'wa' ? !(tr[0] < tr[1] && tr[1] < tr[2] && tr[2] < tr[3] && tr[2] > 7) : !(tr[0] > tr[1] && tr[1] > tr[2] && tr[2] > tr[3] && tr[2] < 7)) bad(`sketch truth not in order ${kind} ${s}: ${tr}`);
    if (K.skGrade(T, tr).some(g => !g.ok)) bad('sketch: the true curve does not grade as close');
    const g7 = K.skGrade(T, [7, 7, 7, 7]); if (g7[2].ok || !/not 7/.test(g7[2].why)) bad('sketch: pH 7 at equivalence should get the "not 7" reason'); if (g7.some(g => !g.why)) bad('sketch: a point with no reason'); } }

console.log('6–7. Levels');
const ids = new Set();
for (const c of ['3A', '1B']) for (const g of ['learn', 'siege']) for (const l of K.LEVELS[c][g]) {
  const tag = `${c} ${l.id}`; if (ids.has(c + l.id)) bad('repeated id ' + tag); ids.add(c + l.id);
  l.waves.forEach(w => { if (!/^([HOSWXBD]\d*)+$/.test(w)||(/X/.test(w)&&!l.boss)) bad(tag + ' bad wave ' + w); });
  l.gate.forEach(n => { if (n < 1 || n > l.waves.length) bad(tag + ' gate out of range ' + n); });
  if (l.gate.length && l.card === 'pick' && !l.gateKind) bad(tag + ' gates need a calc card type');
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
  for (let n = 1; n <= 25; n++) if (!/^([HOWXBD]\d*)+$/.test(K.endlessWave(n))) bad('endless wave ' + n);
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
        const needH = (w.H || 0) + (w.W || 0) - hHave, needO = (w.O || 0) + (w.B || 0) + (w.X || 0) * (l.boss || 0) - oHave;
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
  if (l.titr || l.spec) continue;
  let wins = 0, leaks = 0, three = 0, weakW = 0; for (let s = 1; s <= 20; s++) { const G = bot(l, s); if (G.state === 'win') { wins++; if (K.stars(G) === 3) three++; } leaks += G.leaks; if (bot(l, s, true).state === 'win') weakW++; }
  rows.push(`  ${c} ${(g + ' ' + l.id).padEnd(16)} wins ${String(wins).padStart(2)}/20  ★★★ ${String(three).padStart(2)}  leaks/run ${(leaks / 20).toFixed(1).padStart(4)}  weak bot ${String(weakW).padStart(2)}/20  room ${l._room || ''}`);
  if (wins < 16) bad(`${c} ${l.id}: the bot won only ${wins}/20`);
}
for (const c of ['3A', '1B']) for (const l of K.erLevels(c)) { let wins = 0; for (let s = 1; s <= 20; s++) if (bot(l, s).state === 'win') wins++; rows.push(`  ${c} er    ${l.id.padEnd(16)} wins ${String(wins).padStart(2)}/20`); if (wins < 16) bad(`${c} ${l.id}: the bot won only ${wins}/20`); }
for (const c of ['3A', '1B']) for (const l of K.fieldLevels(c)) { let wins = 0; for (let s = 1; s <= 20; s++) if (bot(l, s).state === 'win') wins++; rows.push(`  ${c} field ${l.id.padEnd(16)} wins ${String(wins).padStart(2)}/20`); if (wins < 16) bad(`${c} ${l.id}: the bot won only ${wins}/20`); }
console.log('6. v2.3.2: auto fast-forward when nothing can catch what is left');
{ const L = K.LEVELS['3A'].siege.find(l => l.kinds.includes('acid') && !l.shop) || K.LEVELS['3A'].siege[0];
  const mk = (wave, o) => { const G = K.newGame(Object.assign({}, L, { waves: [wave], refill: !!(o && o.refill) }), 3); G.builds = 0; G.blasts = 0; K.startWave(G); Object.assign(G, o || {}); return G; };
  const t = (want, G, msg) => { if (K.ffHopeless(G) !== want) bad('fast-forward: ' + msg + ' should be ' + want); };
  t(true, mk('O6'), 'no towers, no builds, no blasts');
  t(false, mk('O6', { builds: 1 }), 'a build left');
  t(false, mk('O6', { blasts: 1 }), 'a blast left with OH⁻ coming');
  t(true, mk('B8', { blasts: 1 }), 'a blast left but only weak NH₃ coming (blasts cannot hit it)');
  t(true, mk('S6'), 'only spectators left');
  { const G = mk('O6'); K.placeTower(G, 0, 'acid', 'acetic'); t(false, G, 'a full acid tower ahead of OH⁻'); G.towers[0].ha = 0; G.towers[0].a = 5; t(true, G, 'a dry acid tower (no HA) and only OH⁻'); G.spawn = ['H']; t(false, G, 'a dry acid tower can still catch H₃O⁺ with its A⁻'); }
  { const G = mk('O6', { refill: true }); K.placeTower(G, 0, 'acid', 'acetic'); G.towers[0].ha = 0; G.towers[0].a = 5; G.builds = 1; t(false, G, 'a refill could help'); }
  { const G = mk('O2'); K.placeTower(G, 0, 'acid', 'acetic'); G.spawn = []; G.cr = [{ id: 1, k: 'O', d: K.PLEN - 4, dead: 0, n: 1 }]; t(true, G, 'OH⁻ already past every pad'); G.builds = 1; t(true, G, 'OH⁻ past every pad, even with a build'); }
  { const T = K.LEVELS['1B'].learn.find(l => l.titr); const G = K.newGame(T, 1); G.B = K.titrBeaker(K.titrSetup(1, T.titr)); G.band = T.band; K.startWave(G); t(false, G, 'a Titration Run'); }
  if (!(K.PAD_LAST.every(x => x > 0 && x < K.PLEN))) bad('every pad reaches the path');
  /* the result never changes once hopeless: play a hopeless wave to the end at FF_RATE */
  { const G = mk('O3W2S2'); let flips = 0; for (let i = 0; i < 4000 && G.state === 'wave'; i++) { if (!K.ffHopeless(G)) flips++; K.step(G, 0.025 * K.FF_RATE); } if (flips) bad('hopeless wave stopped being hopeless ' + flips + ' times'); if (G.state === 'wave') bad('hopeless wave never ended'); } }
console.log('7. v2.3.3: review fixes (carbonate indicators, ER compensation, pool %, [H₃O⁺] mantissa)');
{ const strip = h => String(h).replace(/<[^>]+>/g, '');
  /* the carbonate run keys what the lesson teaches: phenolphthalein, then methyl orange; the "why" never names a NaOH titration on a falling run */
  for (const eq of [8.30, 8.34, 8.35, 8.40]) { const q = K.cardIndTitr(eq, true, 'first', 'pp'); if (!/phenolphthalein/.test(q.answer)) bad(`carbonate eq ${eq}: keyed ${q.answer}`); if (/NaOH/.test(strip(q.why))) bad(`carbonate eq ${eq}: why names NaOH`); }
  for (const eq of [3.80, 3.90, 4.00]) { const q = K.cardIndTitr(eq, true, 'second', 'mo'); if (!/methyl orange/.test(q.answer)) bad(`carbonate 2nd eq ${eq}: keyed ${q.answer}`); }
  for (const eq of [8.7, 9.0]) { if (/HCl/.test(strip(K.cardIndTitr(eq, false).why))) bad(`NaOH run eq ${eq}: why names HCl`); }
  /* ER compensation: no wrong choice that is also a real compensation without saying the question asks for the fastest; the wrong-way kidney choice gets the wrong-way reason */
  for (const C of K.ABG_CASES) { const A = K.abgMake(C.id, () => 0.5), q = K.cardABGcomp(A), dx = A.C.dx;
    if (dx[0] === 'm' && !/first, fastest/.test(q.prompt)) bad(`ER ${C.id}: metabolic card does not ask for the first, fastest response`);
    const kidWrongWay = dx === 'ma' ? 'The kidneys get rid of HCO₃⁻' : dx === 'ml' ? 'The kidneys keep HCO₃⁻ and get rid of H⁺' : null;
    if (kidWrongWay && !/wrong way/.test(strip(q.whyNot[kidWrongWay]))) bad(`ER ${C.id}: "${kidWrongWay}" reason: ${strip(q.whyNot[kidWrongWay]).slice(0, 60)}`); }
  /* pool: the shown arithmetic matches the stored answer */
  { const F = K.FIELD_CASES.find(f => f.id === 'pool'), q = F.cards('1B').find(x => /how much is HClO/.test(x.topic)); if (Math.abs(q.num - 100 / 2.8) > 0.01 || !/0\.357 → <b>36%/.test(q.why)) bad(`pool %: num ${q.num}, why ${strip(q.why).slice(0, 50)}`); }
  /* live [H₃O⁺] never prints a 10.0 mantissa */
  for (const h of [9.951e-8, 9.96e-8, 9.999e-6, 9.97e-4]) { const t = strip(K.cardPH('live', h).prompt); if (/10\.0 ×/.test(t)) bad(`live ${h}: ${t.slice(0, 70)}`); }
  rows.push('  v2.3.3 review fixes checked');
}
console.log(rows.join('\n'));
console.log(fails ? `\n${fails} problem(s)` : '\nAll checks passed.');
process.exit(fails ? 1 : 0);
