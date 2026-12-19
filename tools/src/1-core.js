/* ============== CORE (no DOM): chemistry data, question cards, levels and the siege simulation.
   tools/check.js loads this block in Node and checks every pKa, pair, card, pH answer and level. ============== */
/*CORE-START*/
const KW=1.0e-14;
const SUBD='₀₁₂₃₄₅₆₇₈₉',SUPD='⁰¹²³⁴⁵⁶⁷⁸⁹';
const supN=n=>String(n).replace(/[0-9-]/g,c=>c==='-'?'⁻':SUPD[c]);
let RNG=Math.random;                                   /* check.js swaps in a seeded one */
const rnd=(a,b)=>a+Math.floor(RNG()*(b-a+1)),pick=a=>a[Math.floor(RNG()*a.length)],shuf=a=>a.map(x=>[RNG(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
const r2=x=>Math.round(x*100)/100;
/* formula with unicode sub/superscripts → {el:{C:2,H:4,O:2}, q, ok}  (used to prove a pair differs by exactly one H⁺) */
function parseSp(f){let q=0,body=f;const m=f.match(/([⁰¹²³⁴⁵⁶⁷⁸⁹]*)([⁺⁻])$/);
 if(m){const n=m[1]?Number([...m[1]].map(c=>SUPD.indexOf(c)).join('')):1;q=m[2]==='⁺'?n:-n;body=f.slice(0,f.length-m[0].length)}
 body=body.replace(/[₀₁₂₃₄₅₆₇₈₉]/g,c=>String(SUBD.indexOf(c)));const el={};const ok=/^(?:[A-Z][a-z]?\d*)+$/.test(body);
 body.replace(/([A-Z][a-z]?)(\d*)/g,(_,e,n)=>{el[e]=(el[e]||0)+(n?+n:1);return ''});return {el,q,ok}}
/* a conjugate pair: same atoms except one more H on the acid, and one more + charge */
function isConjPair(acid,base){const A=parseSp(acid),B=parseSp(base);if(!A.ok||!B.ok)return false;if(A.q-B.q!==1)return false;
 const ks=new Set([...Object.keys(A.el),...Object.keys(B.el)]);for(const k of ks){const d=(A.el[k]||0)-(B.el[k]||0);if(k==='H'?d!==1:d!==0)return false}return true}

/* Weak acid / conjugate base pairs. Ka at 25 °C from OpenStax Chemistry 2e, Appendix H (acids) and Appendix I
   (Kb of the base; Ka = Kw / Kb). Blood uses the body value (37 °C, pKa 6.10), the same number as Proton Swap!'s Buffer Lab.
   salt: how the conjugate base goes into the beaker; asalt: how the acid goes in when it is an ion. lvl: '3A' pairs appear in both tracks. */
const PAIRS=[
 {id:'acetic',acid:'CH₃COOH',base:'CH₃COO⁻',salt:'NaCH₃COO',Ka:1.8e-5,src:'App. H',name:'acetic acid / acetate',real:'vinegar',lvl:'3A'},
 {id:'formic',acid:'HCOOH',base:'HCOO⁻',salt:'NaHCOO',Ka:1.8e-4,src:'App. H',name:'formic acid / formate',real:'ant stings',lvl:'3A'},
 {id:'hf',acid:'HF',base:'F⁻',salt:'NaF',Ka:6.4e-4,src:'App. H',name:'hydrofluoric acid / fluoride',real:'etching glass',lvl:'3A'},
 {id:'nitrous',acid:'HNO₂',base:'NO₂⁻',salt:'NaNO₂',Ka:4.6e-4,src:'App. H',name:'nitrous acid / nitrite',real:'cured meats (nitrite)',lvl:'3A'},
 {id:'hypo',acid:'HClO',base:'ClO⁻',salt:'NaClO',Ka:2.9e-8,src:'App. H',name:'hypochlorous acid / hypochlorite',real:'bleach (hypochlorite)',lvl:'3A'},
 {id:'carbonic',acid:'H₂CO₃',base:'HCO₃⁻',salt:'NaHCO₃',Ka:4.3e-7,src:'App. H',name:'carbonic acid / bicarbonate',real:'soda water',lvl:'3A'},
 {id:'ammonium',acid:'NH₄⁺',base:'NH₃',asalt:'NH₄Cl',Ka:KW/1.8e-5,src:'App. I (Kb of NH₃ = 1.8 × 10⁻⁵)',name:'ammonium / ammonia',real:'window cleaner',lvl:'3A'},
 {id:'phos',acid:'H₂PO₄⁻',base:'HPO₄²⁻',salt:'Na₂HPO₄',asalt:'NaH₂PO₄',Ka:6.2e-8,src:'App. H (2nd Ka of H₃PO₄)',name:'dihydrogen phosphate / hydrogen phosphate',real:'inside your cells',lvl:'1B'},
 {id:'bicarb',acid:'HCO₃⁻',base:'CO₃²⁻',salt:'Na₂CO₃',asalt:'NaHCO₃',Ka:4.7e-11,src:'App. H (2nd Ka of H₂CO₃)',name:'bicarbonate / carbonate',real:'washing soda',lvl:'1B'},
 {id:'methyl',acid:'CH₃NH₃⁺',base:'CH₃NH₂',asalt:'CH₃NH₃Cl',Ka:KW/4.4e-4,src:'App. I (Kb of CH₃NH₂ = 4.4 × 10⁻⁴)',name:'methylammonium / methylamine',real:'fishy smells',lvl:'1B'},
 {id:'blood',acid:'H₂CO₃',base:'HCO₃⁻',salt:'NaHCO₃',Ka:7.9e-7,src:'body value at 37 °C (pKa 6.10)',name:'blood: carbonic acid / bicarbonate',real:'your blood (7.35–7.45)',lvl:'1B',body:true}];
const PAIR={};PAIRS.forEach(p=>{p.pKa=-Math.log10(p.Ka);PAIR[p.id]=p});
const pKa2=p=>r2(p.pKa);                                 /* the pKa students see: 2 decimal places (Ka has 2 sig figs) */
const kaTxt=p=>{const e=Math.floor(Math.log10(p.Ka)),m=p.Ka/10**e;return m.toFixed(1)+' × 10'+supN(e)};

/* Substances, copied from Proton Swap! (acidbase/tools/src/1-data.js, SUBST): [formula, category, family, why, name].
   SA strong acid · WA weak acid · SB strong base · WB weak base · N neither. tools/check.js keeps this copy in step. */
const SUBST=[
 ['HCl','SA','binary','is on the strong-acid list: it gives away all of its H⁺ in water','hydrochloric acid (stomach acid)'],
 ['HBr','SA','binary','is on the strong-acid list: it gives away all of its H⁺ in water','hydrobromic acid'],
 ['HI','SA','binary','is on the strong-acid list: it gives away all of its H⁺ in water','hydroiodic acid'],
 ['HNO₃','SA','oxy','is on the strong-acid list: it gives away all of its H⁺ in water','nitric acid'],
 ['H₂SO₄','SA','oxy','is on the strong-acid list: it gives away its H⁺ in water','sulfuric acid (battery acid)'],
 ['HClO₄','SA','oxy','is on the strong-acid list: it gives away all of its H⁺ in water','perchloric acid'],
 ['HF','WA','binary','gives off H⁺, but only a little: HF is not on the strong-acid list','hydrofluoric acid'],
 ['H₂S','WA','binary','gives off a little H⁺: H₂S is not on the strong-acid list','hydrosulfuric acid'],
 ['CH₃COOH','WA','carb','has a –COOH (carboxylic acid) group that gives off a little H⁺','acetic acid (vinegar)'],
 ['HCOOH','WA','carb','has a –COOH group that gives off a little H⁺','formic acid (ant stings)'],
 ['C₆H₅COOH','WA','carb','has a –COOH group that gives off a little H⁺','benzoic acid (a food preservative)'],
 ['CH₃CH(OH)COOH','WA','carb','has a –COOH group that gives off a little H⁺ (its –OH is an alcohol group, not hydroxide)','lactic acid (from hard exercise)'],
 ['H₂CO₃','WA','oxy','gives off a little H⁺: it is not on the strong-acid list','carbonic acid (in soda and blood)'],
 ['H₃PO₄','WA','oxy','gives off a little H⁺: it is not on the strong-acid list','phosphoric acid (in cola)'],
 ['HNO₂','WA','oxy','gives off a little H⁺: it is HNO₂ (nitrous acid), not HNO₃ (nitric acid)','nitrous acid'],
 ['HClO','WA','oxy','gives off a little H⁺: it is HClO, not HClO₄ (perchloric acid)','hypochlorous acid'],
 ['NaOH','SB','oh','is a soluble hydroxide: it releases all of its OH⁻ in water','sodium hydroxide (lye, drain cleaner)'],
 ['KOH','SB','oh','is a soluble hydroxide: it releases all of its OH⁻ in water','potassium hydroxide'],
 ['LiOH','SB','oh','is a soluble hydroxide: it releases all of its OH⁻ in water','lithium hydroxide'],
 ['Ca(OH)₂','SB','oh','is a soluble hydroxide: it releases all of its OH⁻ in water','calcium hydroxide (slaked lime)'],
 ['Ba(OH)₂','SB','oh','is a soluble hydroxide: it releases all of its OH⁻ in water','barium hydroxide'],
 ['Sr(OH)₂','SB','oh','is a soluble hydroxide: it releases all of its OH⁻ in water','strontium hydroxide'],
 ['NH₃','WB','amine','has a lone pair on N that accepts H⁺, which makes only a little OH⁻','ammonia (window cleaner)'],
 ['CH₃NH₂','WB','amine','has an amine group (–NH₂) whose N lone pair accepts H⁺','methylamine'],
 ['CH₃CH₂NH₂','WB','amine','has an amine group (–NH₂) whose N lone pair accepts H⁺','ethylamine'],
 ['(CH₃)₂NH','WB','amine','has an amine N (–NH–) whose lone pair accepts H⁺','dimethylamine (fishy smell)'],
 ['Na₂CO₃','WB','co3','contains the carbonate ion, CO₃²⁻, which accepts H⁺','sodium carbonate (washing soda)'],
 ['NaHCO₃','WB','co3','contains the bicarbonate ion, HCO₃⁻, which accepts H⁺','sodium bicarbonate (baking soda)'],
 ['K₂CO₃','WB','co3','contains the carbonate ion, CO₃²⁻, which accepts H⁺','potassium carbonate'],
 ['NaCl','N','none','is a salt of Na⁺ and Cl⁻: it releases neither H⁺ nor OH⁻','sodium chloride (table salt)'],
 ['KNO₃','N','none','is a salt of K⁺ and NO₃⁻: it releases neither H⁺ nor OH⁻','potassium nitrate'],
 ['CH₃OH','N','none','is an alcohol: its O–H is a covalent bond, so it does not release OH⁻ (or H⁺)','methanol'],
 ['CH₃CH₂OH','N','none','is an alcohol: its O–H is a covalent bond, so it does not release OH⁻ (or H⁺)','ethanol'],
 ['C₆H₁₂O₆','N','none','is a sugar: its –OH groups are alcohol groups, not hydroxide ions','glucose'],
 ['CH₄','N','none','has H atoms, but they are bonded to carbon and are not given off as H⁺','methane'],
 ['CH₃COOCH₃','N','none','is an ester (–COO–): it has no –COOH hydrogen to give off and no amine','methyl acetate (nail polish remover)']];
const SUB={};SUBST.forEach(s=>SUB[s[0]]=s);
const ofCat=c=>SUBST.filter(s=>s[1]===c);
/* strong acids and the anion each leaves behind (too weak a base to take H⁺ back) */
const STRONG_ANION={HCl:'Cl⁻',HBr:'Br⁻',HI:'I⁻','HNO₃':'NO₃⁻','HClO₄':'ClO₄⁻'};
const ANION_OF=Object.fromEntries(Object.entries(STRONG_ANION).map(([a,b])=>[b,a]));
/* look-alike traps from Name That Compound!'s acid families: the weak one and the strong one differ by O atoms */
const LOOKALIKE={'HNO₂':'HNO₃','HClO':'HClO₄'};

/* ---------------- question cards ----------------
   {kind, type:'mc'|'num', topic, prompt, options, answer, whyNot{option:reason}, hint, why, method (ddMethod id), video,
    num: answer, dp (decimal places required) or sf (sig figs required), tol (absolute for dp, relative for sf), unit}
   Every wrong choice carries its own reason. */
const EQ={acid:p=>`${p.acid} + OH⁻ → ${p.base} + H₂O`,base:p=>`${p.base} + H₃O⁺ → ${p.acid} + H₂O`};
const weakAcids=(c)=>PAIRS.filter(p=>!p.body&&!/[⁺⁻]$/.test(p.acid)&&(c==='1B'||p.lvl==='3A'));
const weakBases=(c)=>PAIRS.filter(p=>!p.body&&(c==='1B'||p.lvl==='3A'));
function mc(o){const opts=shuf([o.answer,...o.wrong.map(w=>w[0])]);const whyNot={};o.wrong.forEach(([w,r])=>whyNot[w]=r);
 return Object.assign({type:'mc',options:opts,whyNot},o,{wrong:undefined})}
function wrongFor(f,need){const s=SUB[f];if(!s)return null;const [,c,,w]=s;
 if(need==='acid'){if(c==='SA')return `${f} ${w}. It is already all H₃O⁺ in water, so it would drop the pH by itself. A strong acid is a one-shot 💥 blast, not a tower.`;
  if(c==='SB')return `${f} is a strong base: it adds OH⁻ to the water. It can’t catch OH⁻.`;
  if(c==='WB')return `${f} is a weak base: it ${w}. A base catches H₃O⁺, not OH⁻.`;
  if(c==='N')return `${f} ${w}, so it can’t catch OH⁻.`}
 if(need==='base'){if(c==='SB')return `${f} ${w}. It is already all OH⁻, so it would raise the pH by itself. A strong base is a one-shot 💥 blast, not a tower.`;
  if(c==='SA')return `${f} is a strong acid: it adds H₃O⁺. It can’t catch H₃O⁺.`;
  if(c==='WA')return `${f} is a weak acid: it ${w}. An acid catches OH⁻, not H₃O⁺.`;
  if(c==='N')return `${f} ${w}, so it can’t catch H₃O⁺.`}
 if(need==='sa'){if(c==='WA')return `${f} is a weak acid: it ${w}. Only a little H₃O⁺: no blast.`;
  if(c==='SB'||c==='WB')return `${f} is a base, not an acid: it would add to the OH⁻ problem.`;if(c==='N')return `${f} ${w}.`}
 if(need==='sb'){if(c==='WB')return `${f} is a weak base: it ${w}. Only a little OH⁻: no blast.`;
  if(c==='SA'||c==='WA')return `${f} is an acid, not a base: it would add to the H₃O⁺ problem.`;if(c==='N')return `${f} ${w}.`}
 return null}
function cardAcid(c,pid){const p=weakAcids(c).find(x=>x.id===pid)||pick(weakAcids(c));if(RNG()<.3)return cardAcidTurn(c,p);const pool=[...ofCat('SA'),...ofCat('WB'),...ofCat('N'),...ofCat('SB')].map(s=>s[0]);
 let wrong=shuf(pool).slice(0,3);if(LOOKALIKE[p.acid]&&RNG()<.6)wrong=[LOOKALIKE[p.acid],...wrong.filter(x=>x!==LOOKALIKE[p.acid]).slice(0,2)];
 return mc({kind:'acid',topic:'Weak acids catch OH⁻',prompt:`Build an 🟠 <b>acid tower</b> to catch OH⁻. Which one is a <b>weak acid</b>?`,answer:p.acid,pair:p.id,
  wrong:wrong.map(f=>[f,wrongFor(f,'acid')]),hint:`Strong acids (${Object.keys(STRONG_ANION).join(', ')}, H₂SO₄) are blasts. A tower needs an acid that is <b>not</b> on the strong-acid list.`,
  why:`${p.acid} ${SUB[p.acid]?SUB[p.acid][3]:'is a weak acid'}. Your tower catches OH⁻: <b>${EQ.acid(p)}</b>. Each catch turns one ${p.acid} into its conjugate base, ${p.base}.`,method:'acid.strong',video:'strength'})}
/* flipped cards (v1.9): given the tower, what does each catch turn it into? / which partner makes the buffer? */
const acidOfBase=f=>{const q=PAIRS.find(x=>!x.body&&x.base===f);return q?q.acid:null},baseOfAcid=f=>{const q=PAIRS.find(x=>!x.body&&x.acid===f);return q?q.base:null};
function cardAcidTurn(c,p){const others=shuf([...new Set(weakBases(c).map(x=>x.base))].filter(b=>b!==p.base&&b!==p.acid&&acidOfBase(b)!==p.base)).slice(0,2);
 return mc({kind:'acid',form:'turn',topic:'Weak acids catch OH⁻',prompt:`Your 🟠 <b>acid tower</b> holds ${p.acid}. Each catch: <b>${p.acid} + OH⁻ → ? + H₂O</b>. What does ${p.acid} become?`,answer:p.base,pair:p.id,
  wrong:[[p.acid,`Each catch moves one H⁺ from ${p.acid} to OH⁻, so ${p.acid} can’t stay the same: it loses one H⁺. Which choice is ${p.acid} with one H⁺ removed?`],
   ...others.map(b=>[b,`${b} is the conjugate base of ${acidOfBase(b)}, a different acid. Start from ${p.acid} itself and take one H⁺ (one H and one + charge) off.`])],
  hint:`A weak acid gives one H⁺ to OH⁻. Remove <b>one H</b> from the formula and make the charge <b>one lower</b>.`,
  why:`<b>${EQ.acid(p)}</b>. ${p.acid} gives one H⁺ to OH⁻ and becomes its conjugate base, ${p.base}. That is why an acid tower runs low on ${p.acid} as it catches: it is turning into ${p.base}.`,method:'acid.conj',video:'conj'})}
function cardBaseTurn(c,p){const others=shuf([...new Set(weakBases(c).map(x=>x.acid))].filter(a=>a!==p.acid&&a!==p.base&&baseOfAcid(a)!==p.acid)).slice(0,2);
 return mc({kind:'base',form:'turn',topic:'Conjugate bases catch H₃O⁺',prompt:`Your 🟢 <b>base tower</b> holds ${p.base}. Each catch: <b>${p.base} + H₃O⁺ → ? + H₂O</b>. What does ${p.base} become?`,answer:p.acid,pair:p.id,
  wrong:[[p.base,`Each catch moves one H⁺ from H₃O⁺ onto ${p.base}, so ${p.base} can’t stay the same: it gains one H⁺. Which choice is ${p.base} with one H⁺ added?`],
   ...others.map(a=>[a,`${a} is the acid of a different pair (it goes with ${baseOfAcid(a)}). Start from ${p.base} itself and add one H⁺ (one H and one + charge).`])],
  hint:`A base takes one H⁺ from H₃O⁺. Add <b>one H</b> to the formula and make the charge <b>one higher</b>.`,
  why:`<b>${EQ.base(p)}</b>. ${p.base} takes one H⁺ and turns back into its conjugate acid, ${p.acid}.`,method:'acid.conj',video:'conj'})}
function cardPairPartner(c,p){const ions=Object.values(STRONG_ANION),ion=pick(ions),others=shuf([...new Set(weakBases(c).map(x=>x.base))].filter(b=>b!==p.base&&b!==p.acid&&acidOfBase(b)!==p.base)).slice(0,2);
 return mc({kind:'pair',form:'partner',topic:'Buffer pairs',prompt:`Your 🟣 <b>buffer tower</b> already holds the weak acid <b>${p.acid}</b>. Which one is its <b>own conjugate base</b>, so the tower can catch H₃O⁺ too?`,answer:p.base,pair:p.id,
  wrong:[[ion,`${ion} comes from a <b>strong</b> acid (${ANION_OF[ion]}). It is far too weak a base to catch H₃O⁺, so it can’t be the base half of a buffer.`],
   ...others.map(b=>[b,`${b} is the conjugate base of ${acidOfBase(b)}, not of ${p.acid}. Start from ${p.acid} itself and take one H⁺ off.`])],
  hint:`The conjugate base is the acid with <b>one H⁺ removed</b>: one fewer H, charge one lower.`,
  why:`${p.acid} − H⁺ = <b>${p.base}</b>. Together they buffer: ${EQ.acid(p)} and ${EQ.base(p)}.`,method:'acid.buffer',video:'buffer'})}
function baseOpt(p){return p.base}
function cardBase(c,pid){const p=weakBases(c).find(x=>x.id===pid)||pick(weakBases(c));if(RNG()<.3)return cardBaseTurn(c,p);const pool=[...Object.values(STRONG_ANION).map(a=>['ion',a]),...ofCat('SB').map(s=>['s',s[0]]),...weakAcids(c).filter(x=>x.id!==p.id).map(x=>['s',x.acid]),...ofCat('N').map(s=>['s',s[0]])];
 const wrong=shuf(pool).slice(0,3).map(([k,f])=>[f,k==='ion'?`${f} is the conjugate base of ${ANION_OF[f]}, a <b>strong</b> acid. It is far too weak a base to pull H⁺ back, so it catches nothing.`:wrongFor(f,'base')]);
 return mc({kind:'base',topic:'Conjugate bases catch H₃O⁺',prompt:`Build a 🟢 <b>base tower</b> to catch H₃O⁺. Which one catches H₃O⁺?`,answer:baseOpt(p),pair:p.id,wrong,
  hint:`Look for the conjugate base of a <b>weak</b> acid (or a weak base like NH₃). Cl⁻, Br⁻, I⁻, NO₃⁻ and ClO₄⁻ come from strong acids and don’t catch H⁺.`,
  why:`${p.base} is the conjugate base of the weak acid ${p.acid}${p.salt?` (it goes in as the salt ${p.salt})`:''}. It catches H₃O⁺: <b>${EQ.base(p)}</b>.`,method:'acid.conj',video:'conj'})}
/* wrong buffer pairs, each with its reason. A pair card asks for "a weak acid with its own conjugate base", so every one of these is wrong by definition. */
const BAD_PAIRS=[
 ...Object.entries(STRONG_ANION).map(([a,b])=>[`${a} / ${b}`,`${a} is a <b>strong</b> acid, and ${b} is too weak a base to catch H₃O⁺. A strong acid’s pair can’t buffer.`]),
 ['H₂CO₃ / CO₃²⁻','These differ by <b>two</b> H⁺, so they are not a conjugate pair. A conjugate pair differs by exactly one H⁺ (H₂CO₃ / HCO₃⁻ is a pair).'],
 ['H₃PO₄ / HPO₄²⁻','These differ by <b>two</b> H⁺, so they are not a conjugate pair (H₃PO₄ / H₂PO₄⁻ is a pair).'],
 ['H₂PO₄⁻ / PO₄³⁻','These differ by <b>two</b> H⁺, so they are not a conjugate pair (H₂PO₄⁻ / HPO₄²⁻ is a pair).'],
 ['H₂S / S²⁻','These differ by <b>two</b> H⁺, so they are not a conjugate pair (H₂S / HS⁻ is a pair).'],
 ['HCl / NaOH','A strong acid and a strong base just neutralize each other into salt water. No weak acid, no buffer.'],
 ['CH₃COOH / HCl','Two acids. Nothing here catches H₃O⁺.'],['NH₃ / NaOH','Two bases. Nothing here catches OH⁻.'],
 ['CH₃COOH / F⁻','Not a conjugate pair: CH₃COOH’s conjugate base is CH₃COO⁻, and F⁻ goes with HF.'],
 ['HF / CH₃COO⁻','Not a conjugate pair: HF’s conjugate base is F⁻, and CH₃COO⁻ goes with CH₃COOH.'],
 ['HNO₂ / NO₃⁻','Not a conjugate pair: HNO₂ and NO₃⁻ have different numbers of O atoms. HNO₂ goes with NO₂⁻ (and NO₃⁻ comes from the strong acid HNO₃).'],
 ['CH₃COOH / NaCl','NaCl gives Cl⁻, which comes from a strong acid and can’t catch H₃O⁺. CH₃COOH needs its own conjugate base, CH₃COO⁻.']];
const pairTxt=p=>`${p.acid} / ${p.base}`;
function cardPair(c,pid){const ps=PAIRS.filter(x=>!x.body&&(c==='1B'||x.lvl==='3A')),p=ps.find(x=>x.id===pid)||pick(ps);if(RNG()<.3)return cardPairPartner(c,p);
 return mc({kind:'pair',topic:'Buffer pairs',prompt:`Build a 🟣 <b>buffer tower</b>: pick a <b>weak acid with its own conjugate base</b>.`,answer:pairTxt(p),pair:p.id,wrong:shuf(BAD_PAIRS).slice(0,3),
  hint:`A buffer = a weak acid + its conjugate base. The two formulas differ by exactly <b>one H⁺</b> (one H and one charge), and the acid is <b>not</b> on the strong-acid list.`,
  why:`${p.acid} (weak acid) catches OH⁻ and ${p.base} (its conjugate base) catches H₃O⁺. They differ by one H⁺, so they are a conjugate pair.<br>${EQ.acid(p)}<br>${EQ.base(p)}`,method:'acid.buffer',video:'buffer'})}
function cardStrong(k){const sa=k==='sa',right=pick(ofCat(sa?'SA':'SB'))[0];const pool=sa?[...ofCat('WA'),...ofCat('N'),...ofCat('SB'),...ofCat('WB')]:[...ofCat('WB'),...ofCat('N'),...ofCat('SA'),...ofCat('WA')];
 let wrong=shuf(pool.map(s=>s[0])).slice(0,3);if(sa){const la=Object.entries(LOOKALIKE).find(([w,s])=>s===right);if(la&&RNG()<.7)wrong=[la[0],...wrong.filter(x=>x!==la[0]).slice(0,2)]}
 return mc({kind:k,topic:'Strong vs. weak',prompt:sa?`💥 <b>Acid blast</b>: it wipes out the OH⁻ on screen. Which one is a <b>strong acid</b>?`:`💥 <b>Base blast</b>: it wipes out the H₃O⁺ on screen. Which one is a <b>strong base</b>?`,answer:right,
  wrong:wrong.map(f=>[f,wrongFor(f,k)]),hint:sa?`Strong acids are on the Green Sheet list: HCl, HBr, HI, HNO₃, H₂SO₄, HClO₄.`:`Strong bases are soluble hydroxides of group 1 and Ca, Sr, Ba: NaOH, KOH, LiOH, Ca(OH)₂, Sr(OH)₂, Ba(OH)₂.`,
  why:`${right} ${SUB[right][3]}. ${sa?'All of it becomes H₃O⁺, so it neutralizes OH⁻ one to one: H₃O⁺ + OH⁻ → 2 H₂O.':'All of it becomes OH⁻, so it neutralizes H₃O⁺ one to one: OH⁻ + H₃O⁺ → 2 H₂O.'} Any blast left over goes into the beaker.`,method:'acid.strong',video:'strength'})}
/* neutralization (3A): a blast of n meets m creatures */
function cardNeut(){const sa=RNG()<.5,n=rnd(3,8),m=rnd(2,9);if(n===m)return cardNeut();const B=sa?'H₃O⁺':'OH⁻',C=sa?'OH⁻':'H₃O⁺',left=Math.abs(n-m),who=n>m?B:C;
 const ans=`${left} ${who} left`,opts=new Set([ans]);const wrong=[];
 const add=(t,r)=>{if(!opts.has(t)){opts.add(t);wrong.push([t,r])}};
 add(`${n+m} ${B} left`,`Neutralization uses them up: each H₃O⁺ cancels one OH⁻ (H₃O⁺ + OH⁻ → 2 H₂O). You don’t add them.`);
 add(`${left} ${n>m?C:B} left`,`Check which side was bigger: ${n} ${B} vs ${m} ${C}. The leftover is the one there was more of.`);
 add('Nothing left: pH 7','Only equal amounts cancel completely. '+n+' and '+m+' are not equal.');
 add(`${Math.min(n,m)} ${who} left`,`${Math.min(n,m)} pairs cancel. What is left is the difference, ${Math.max(n,m)} − ${Math.min(n,m)}.`);
 return mc({kind:'neut',topic:'Neutralization',prompt:`A 💥 blast of <b>${n} ${B}</b> hits <b>${m} ${C}</b> on the path. After they neutralize, what is left?`,answer:ans,wrong:wrong.slice(0,3),
  hint:`H₃O⁺ + OH⁻ → 2 H₂O, one to one. Cancel ${Math.min(n,m)} pairs, then see what is left.`,
  why:`${Math.min(n,m)} H₃O⁺ and ${Math.min(n,m)} OH⁻ cancel (H₃O⁺ + OH⁻ → 2 H₂O). ${left} ${who} ${left===1?'is':'are'} left over, and ${left===1?'it goes':'they go'} into the beaker${n>m?' (the blast overshot)':''}.`,method:'acid.reactions',video:'stoich'})}

/* ---- typed pH cards (3A). pH answers: decimal places = sig figs of the concentration (Dr. Dan's log rule). ---- */
const sciTxt=(m,e,sf)=>`${m.toFixed(sf-1)} × 10${supN(-e)}`;
function mant(sf){return sf===2?rnd(11,99)/10:rnd(101,999)/100}
function cardPH(kind,live){kind=kind||pick(['phH','phH','phOH','hPH','pohPH','phHCl']);
 if(kind==='live'&&live){const h=live;let e=Math.ceil(-Math.log10(h)),m=Number((h*10**e).toFixed(1));if(m>=10){m=1.0;e-=1}   /* 9.96 × 10⁻⁸ shows as 1.0 × 10⁻⁷, never 10.0 × 10⁻⁸ */
 const c=m*10**-e,ph=-Math.log10(c);
  return {kind:'ph',type:'num',topic:'pH from [H₃O⁺]',prompt:`🧪 <b>Lab check</b>: the beaker’s probe reads [H₃O⁺] = ${sciTxt(m,e,2)} M. What is the pH?`,num:ph,dp:2,tol:0.006,
   hint:`pH = −log[H₃O⁺]. The concentration has 2 sig figs, so the pH gets <b>2 decimal places</b>.`,why:`pH = −log(${sciTxt(m,e,2)}) = <b>${ph.toFixed(2)}</b> (2 sig figs → 2 decimal places).`,method:'acid.pH',video:'ph'}}
 const sf=rnd(2,3),m=mant(sf);
 if(kind==='phH'||kind==='phOH'){const e=rnd(2,12),c=m*10**-e,lg=-Math.log10(c),oh=kind==='phOH',ph=oh?14-lg:lg;
  return {kind:'ph',type:'num',topic:oh?'pH from [OH⁻]':'pH from [H₃O⁺]',prompt:`🧪 <b>Lab check</b>: [${oh?'OH⁻':'H₃O⁺'}] = ${sciTxt(m,e,sf)} M. What is the <b>pH</b>?`,num:ph,dp:sf,tol:sf===2?0.006:0.0006,
   hint:oh?`First pOH = −log[OH⁻], then pH = 14.00 − pOH. ${sf} sig figs → <b>${sf} decimal places</b>.`:`pH = −log[H₃O⁺]. ${sf} sig figs in the concentration → <b>${sf} decimal places</b> in the pH.`,
   why:oh?`pOH = −log(${sciTxt(m,e,sf)}) = ${lg.toFixed(sf+1)}<br>pH = 14.00 − ${lg.toFixed(sf+1)} = <b>${ph.toFixed(sf)}</b> (${sf} sig figs → ${sf} decimal places).`:`pH = −log(${sciTxt(m,e,sf)}) = <b>${ph.toFixed(sf)}</b> (${sf} sig figs → ${sf} decimal places).`,method:'acid.pH',video:oh?'ph':'log'}}
 if(kind==='hPH'){const ph=rnd(150,1250)/100,h=10**-ph;
  return {kind:'ph',type:'num',topic:'[H₃O⁺] from pH',prompt:`🧪 <b>Lab check</b>: the beaker reads pH ${ph.toFixed(2)}. What is [H₃O⁺] in M? (E notation is fine: 3.2E-5)`,num:h,sf:2,tol:0.012,unit:'M',
   hint:`[H₃O⁺] = 10<sup>−pH</sup> (the inverse log: 2nd, then log). 2 decimal places in the pH → <b>2 sig figs</b>.`,why:`[H₃O⁺] = 10<sup>−${ph.toFixed(2)}</sup> = <b>${sciTxt(Number((h*10**Math.ceil(ph)).toFixed(1)),Math.ceil(ph),2)} M</b> (2 decimal places → 2 sig figs).`,method:'acid.invLog',video:'inv'}}
 if(kind==='pohPH'){const ph=rnd(100,1300)/100,poh=14-ph;
  return {kind:'ph',type:'num',topic:'pOH from pH',prompt:`🧪 <b>Lab check</b>: the beaker reads pH ${ph.toFixed(2)}. What is the <b>pOH</b>?`,num:poh,dp:2,tol:0.006,
   hint:`pH + pOH = 14.00.`,why:`pOH = 14.00 − ${ph.toFixed(2)} = <b>${poh.toFixed(2)}</b>`,method:'acid.pH',video:'ph'}}
 /* phHCl: a strong acid, [H₃O⁺] = its molarity; regular numbers (≥ 0.001) */
 const acid=pick(['HCl','HBr','HNO₃','HClO₄','HI']),e=rnd(2,3),c=Number((m*10**-e).toFixed(e+sf-1)),ph=-Math.log10(c),ctxt=c.toFixed(e+sf-1);
 return {kind:'ph',type:'num',topic:'pH of a strong acid',prompt:`🧪 <b>Lab check</b>: a ${ctxt} M ${acid} solution. What is its pH?`,num:ph,dp:sf,tol:sf===2?0.006:0.0006,
  hint:`${acid} is strong, so [H₃O⁺] = ${ctxt} M. pH = −log[H₃O⁺]. ${sf} sig figs → <b>${sf} decimal places</b>.`,why:`${acid} is a strong acid, so [H₃O⁺] = ${ctxt} M.<br>pH = −log(${ctxt}) = <b>${ph.toFixed(sf)}</b> (${sf} sig figs → ${sf} decimal places).`,method:'acid.pH',video:'ph'}}

/* ---- 1B cards: choose the pair, Henderson–Hasselbalch, buffer capacity ---- */
const HH=(pKa,b,a)=>pKa+Math.log10(b/a);
function cardPKa(target){const ps=PAIRS.filter(p=>!p.body);let p,T;
 if(target!=null){T=target;p=ps.slice().sort((x,y)=>Math.abs(x.pKa-T)-Math.abs(y.pKa-T))[0]}else{p=pick(ps);T=r2(p.pKa+(rnd(-35,35)/100))}
 const far=shuf(ps.filter(x=>Math.abs(pKa2(x)-T)>1.05&&x.acid!==p.acid)),wrong=[];const seen=new Set([p.pKa.toFixed(2)]);
 for(const x of far){if(wrong.length>=3)break;if(seen.has(x.pKa.toFixed(2)))continue;seen.add(x.pKa.toFixed(2));const d=Math.abs(pKa2(x)-T);
  wrong.push([`${pairTxt(x)} (pKa ${pKa2(x).toFixed(2)})`,`pKa ${pKa2(x).toFixed(2)} is ${d.toFixed(2)} units from pH ${T.toFixed(2)}. A buffer works best within pKa ± 1; this far away you’d need a ratio of about ${Math.round(10**d).toLocaleString('en-US')} to 1, so one side would be nearly gone (almost no capacity).`])}
 return mc({kind:'pka',topic:'Choosing a buffer',prompt:`Your beaker must hold <b>pH ${T.toFixed(2)}</b>. Which buffer pair should you use?`,answer:`${pairTxt(p)} (pKa ${pKa2(p).toFixed(2)})`,pair:p.id,target:T,wrong,
  hint:`Pick the pair whose <b>pKa</b> is closest to the target pH (within ±1). Then the acid and base amounts can be close to 1 : 1, the most capacity.`,
  why:`pKa ${pKa2(p).toFixed(2)} is within 1 of pH ${T.toFixed(2)} (pKa = −log K<sub>a</sub>, K<sub>a</sub> = ${kaTxt(p)}). A buffer works best within pKa ± 1, where both parts are in good supply.`,method:'acid.buffer',video:'bufCap'})}
function cardRatio(pid,T){const p=pid?PAIR[pid]:pick(PAIRS.filter(x=>!x.body));if(T==null)T=r2(p.pKa+rnd(-60,60)/100);const pk=pKa2(p),ratio=10**(T-pk);
 return {kind:'ratio',type:'num',topic:'Henderson–Hasselbalch ratio',pair:p.id,target:T,prompt:`Set up the beaker: you need <b>pH ${T.toFixed(2)}</b> with ${pairTxt(p)} (pKa ${pk.toFixed(2)}). What ratio <b>[${p.base}] / [${p.acid}]</b> do you need?`,
  num:ratio,sf:2,tol:0.012,hint:`pH = pKa + log([base]/[acid]), so [base]/[acid] = 10<sup>(pH − pKa)</sup>. Give 2 sig figs.`,
  why:`pH = pKa + log([${p.base}]/[${p.acid}])<br>${T.toFixed(2)} = ${pk.toFixed(2)} + log(ratio)<br>ratio = 10<sup>${(T-pk).toFixed(2)}</sup> = <b>${ratio.toPrecision(2)}</b>${ratio>1?` (more ${p.base} than ${p.acid}, because the target is above the pKa)`:ratio<1?` (more ${p.acid} than ${p.base}, because the target is below the pKa)`:''}.`,method:'acid.buffer',video:'buffer'}}
const mm=x=>x.toFixed(2);
/* H–H is only used where it agrees with the full charge balance (0.100 L) to 0.01; otherwise a new set of numbers
   (live beaker numbers: null, and the page asks a different card) */
function cardHH(p,a,b,addH,addOH){const live=a!=null;for(let t=0;t<60;t++){const q=cardHH1(p,a,b,addH,addOH);const P=PAIR[q.pair];
 const nb=q.addH?q.b-q.x:q.b+q.x,na=q.addH?q.a+q.x:q.a-q.x;const ex=-Math.log10(solveH(nb/1000,(na+nb)/1000,P.Ka,0.1));
 if(na>0&&nb>0&&Math.abs(ex-HH(P.pKa,nb,na))<=0.01)return q;if(live&&t>8)return null}return null}
function cardHH1(p,a,b,addH,addOH){p=p||pick(PAIRS.filter(x=>!x.body));if(a==null){a=rnd(20,90)/10;b=rnd(20,90)/10}
 a=r2(a);b=r2(b);const pk=pKa2(p);let kind='hh',x=0,prompt,why,na=a,nb=b;
 if(addH==null&&addOH==null&&RNG()<.6){if(RNG()<.5){addH=Number((rnd(2,Math.max(2,Math.floor(b*10)-5))/10).toFixed(1))}else{addOH=Number((rnd(2,Math.max(2,Math.floor(a*10)-5))/10).toFixed(1))}}
 if(addH){x=addH;nb=b-x;na=a+x;kind='hhAdd'}else if(addOH){x=addOH;nb=b+x;na=a-x;kind='hhAdd'}
 const ph=HH(pk,nb,na);
 const head=`The beaker holds <b>${mm(a)} mmol ${p.acid}</b> and <b>${mm(b)} mmol ${p.base}</b> (pKa ${pk.toFixed(2)}).`;
 if(kind==='hh'){prompt=`🧪 <b>Lab check</b>: ${head} What is the pH? Round to 2 decimal places.`;why=`pH = pKa + log(mol base / mol acid)<br>pH = ${pk.toFixed(2)} + log(${mm(b)} / ${mm(a)}) = <b>${ph.toFixed(2)}</b><br>Both are in the same beaker, so the volume cancels and mmol work in the ratio.`}
 else if(addH){prompt=`🧪 <b>Lab check</b>: ${head} Then <b>${x.toFixed(2)} mmol H₃O⁺</b> leak in. What is the pH now? Round to 2 decimal places.`;why=`First the reaction: ${EQ.base(p)}<br>${p.base}: ${mm(b)} − ${x.toFixed(2)} = ${mm(nb)} mmol; ${p.acid}: ${mm(a)} + ${x.toFixed(2)} = ${mm(na)} mmol<br>pH = ${pk.toFixed(2)} + log(${mm(nb)} / ${mm(na)}) = <b>${ph.toFixed(2)}</b>`}
 else{prompt=`🧪 <b>Lab check</b>: ${head} Then <b>${x.toFixed(2)} mmol OH⁻</b> leak in. What is the pH now? Round to 2 decimal places.`;why=`First the reaction: ${EQ.acid(p)}<br>${p.acid}: ${mm(a)} − ${x.toFixed(2)} = ${mm(na)} mmol; ${p.base}: ${mm(b)} + ${x.toFixed(2)} = ${mm(nb)} mmol<br>pH = ${pk.toFixed(2)} + log(${mm(nb)} / ${mm(na)}) = <b>${ph.toFixed(2)}</b>`}
 return {kind,type:'num',topic:kind==='hh'?'Henderson–Hasselbalch':'Adding acid or base to a buffer',pair:p.id,prompt,num:ph,dp:2,tol:0.011,a,b,x,addH:!!addH,
  hint:kind==='hh'?`pH = pKa + log([base]/[acid]). Use the mmol of each: the volume cancels.`:`Do the reaction first (mmol before → after), then pH = pKa + log(base/acid).`,why,method:'acid.buffer',video:kind==='hh'?'buffer':'bufAdd'}}
function cardCap(){const p=pick(PAIRS.filter(x=>!x.body)),sa=RNG()<.5;const sets=shuf([[1,1],[4,4],[2,6],[6,2]]),T=sa?'H₃O⁺':'OH⁻';
 const score=s=>sa?s[1]:s[0],best=sets.slice().sort((x,y)=>score(y)-score(x))[0];const txt=s=>`${s[0]}.0 mmol ${p.acid} + ${s[1]}.0 mmol ${p.base}`;
 return mc({kind:'cap',topic:'Buffer capacity',prompt:`Which buffer can soak up the most <b>${T}</b> before it fails?`,answer:txt(best),
  wrong:sets.filter(s=>s!==best).map(s=>[txt(s),`Only ${score(s)}.0 mmol of ${sa?p.base:p.acid} is there to catch ${T}${sa?` (${EQ.base(p)})`:` (${EQ.acid(p)})`}. ${score(best)}.0 mmol beats it.`]),
  hint:`${T} is caught by the ${sa?'conjugate base, '+p.base:'weak acid, '+p.acid}. More of that part = more capacity for ${T}.`,
  why:`${sa?p.base:p.acid} is the part that catches ${T}, and this buffer has the most of it: ${score(best)}.0 mmol. Capacity depends on the <b>amount</b> of each part, not just the ratio.`,method:'acid.buffer',video:'bufCap'})}
/* ---- v2.0 cards: indicators, dilution, making a buffer at the bench ---- */
/* indicator transition ranges (the usual textbook values) and their two colors */
const INDICATORS=[{id:'mo',name:'methyl orange',lo:3.1,hi:4.4,ca:'red',cb:'yellow'},{id:'bcg',name:'bromocresol green',lo:3.8,hi:5.4,ca:'yellow',cb:'blue'},
 {id:'mr',name:'methyl red',lo:4.4,hi:6.2,ca:'red',cb:'yellow'},{id:'btb',name:'bromothymol blue',lo:6.0,hi:7.6,ca:'yellow',cb:'blue'},
 {id:'pr',name:'phenol red',lo:6.8,hi:8.4,ca:'yellow',cb:'red'},{id:'pp',name:'phenolphthalein',lo:8.2,hi:10.0,ca:'colorless',cb:'pink'},
 {id:'tp',name:'thymolphthalein',lo:9.4,hi:10.6,ca:'colorless',cb:'blue'}];
const IND={};INDICATORS.forEach(i=>IND[i.id]=i);
const indTxt=i=>`${i.name} (${i.lo.toFixed(1)}–${i.hi.toFixed(1)})`;
function cardInd(T){for(let t=0;t<40;t++){const x=T!=null?T:rnd(330,1040)/100,mid=i=>(i.lo+i.hi)/2,inn=INDICATORS.filter(i=>x>=i.lo&&x<=i.hi).sort((a,b)=>Math.abs(mid(a)-x)-Math.abs(mid(b)-x)),far=shuf(INDICATORS.filter(i=>x<i.lo-0.3||x>i.hi+0.3));
 if(!inn.length||far.length<3){T=null;continue}const ans=inn[0];
 return mc({kind:'ind',topic:'Choosing an indicator',target:x,prompt:`🎨 Your beaker should stay near <b>pH ${x.toFixed(2)}</b>. Which indicator changes color right around there, so you would <b>see</b> the pH drift?`,answer:indTxt(ans),
  wrong:far.slice(0,3).map(i=>[indTxt(i),`${i.name} changes between pH ${i.lo.toFixed(1)} and ${i.hi.toFixed(1)}. At pH ${x.toFixed(2)} it stays ${x<i.lo?i.ca:i.cb}, so a small drift shows no change at all.`]),
  hint:`An indicator changes color over about 1.5 to 2 pH units (around its own pKa). Pick the one whose range <b>includes</b> pH ${x.toFixed(2)}.`,
  why:`${ans.name} is ${ans.ca} below pH ${ans.lo.toFixed(1)} and ${ans.cb} above pH ${ans.hi.toFixed(1)}. pH ${x.toFixed(2)} is inside that range, so a small drift either way shows up as a color change.`,method:'acid.pH',video:'ph'})}return null}
/* dilution: a buffer's pH stays put (same ratio); a strong acid or base moves toward 7 */
function cardDil(c){if(RNG()<.45)return cardDilStrong();
 /* 1B: only numbers where Henderson–Hasselbalch still matches the full charge balance after the water (within 0.02) */
 let p,V,Wt,a,b,ph,pk;for(let t=0;t<80;t++){p=pick(PAIRS.filter(x=>!x.body&&(c==='1B'||x.lvl==='3A')));V=pick([50,100,200]);Wt=pick([50,100,150,300]);pk=pKa2(p);a=rnd(20,90)/10;b=rnd(20,90)/10;
  if(c!=='1B'){ph=r2(pk+rnd(-40,40)/100);break}ph=pk+Math.log10(b/a);const ex=v=>-Math.log10(solveH(b/1000,(a+b)/1000,p.Ka,v));if(Math.abs(ex(V/1000)-ex((V+Wt)/1000))<=0.02&&Math.abs(ex((V+Wt)/1000)-ph)<=0.03)break}
 const f=(V+Wt)/V,lf=Math.log10(f);
 const f2=x=>'pH '+x.toFixed(2),ans=f2(ph),seen=new Set([ans]),wrong=[],add=(x,r)=>{const t=f2(x);if(!seen.has(t)&&wrong.length<3&&x>0&&x<14){seen.add(t);wrong.push([t,r])}};
 const tw=ph<7?ph+lf:ph-lf;
 add(tw,`That is what a <b>strong</b> acid or base alone would do: ${f.toFixed(1).replace(/\.0$/,'')}× the volume. In a buffer, water lowers [HA] and [A⁻] by the <b>same</b> factor, so [A⁻]/[HA] (and the pH) stay the same.`);
 add(ph<7?ph-lf:ph+lf,`Wrong direction, and too big a change: water adds no H₃O⁺ or OH⁻. It only spreads the same mol of HA and A⁻ into more volume.`);
 add(7,`Water does not neutralize a buffer. The mol of ${p.acid} and ${p.base} are the same after the rain, so their ratio is the same.`);
 add(ph<7?ph+0.3:ph-0.3,`The pH barely moves at all: the ratio of ${p.base} to ${p.acid} is exactly the same after the water.`);
 const head=c==='1B'?`A beaker holds <b>${mm(a)} mmol ${p.acid}</b> and <b>${mm(b)} mmol ${p.base}</b> (pKa ${pk.toFixed(2)}) in ${V} mL.`:`A ${p.name} buffer (${V} mL) reads <b>pH ${ph.toFixed(2)}</b>.`;
 return mc({kind:'dil',topic:'Diluting a buffer',pair:p.id,prompt:`🌧️ ${head} Then <b>${Wt} mL of pure water</b> rains in. What is the pH now?`,answer:ans,wrong,
  hint:c==='1B'?`pH = pKa + log(mol base / mol acid). Water changes the volume, not the mol, so the ratio stays the same.`:`Water lowers both [HA] and [A⁻] by the same factor. What happens to their ratio?`,
  why:c==='1B'?`pH = ${pk.toFixed(2)} + log(${mm(b)} / ${mm(a)}) = <b>${ph.toFixed(2)}</b>, before <b>and</b> after the rain. Both mol stay the same, so the ratio (and the pH) stay the same. Dilution does lower the buffer’s concentration, so a big enough dilution eventually weakens it.`:`Water lowers [${p.acid}] and [${p.base}] by the same factor, so [${p.base}]/[${p.acid}] stays the same and the pH stays about <b>${ph.toFixed(2)}</b>. Plain water with a strong acid in it would have moved toward 7.`,method:'acid.buffer',video:'buffer'})}
function cardDilStrong(){const acid=RNG()<.6,f=pick(['HCl','HNO₃','HBr']),bs=pick(['NaOH','KOH']),c=pick([0.100,0.0500,0.0200,0.0100]),V=pick([10.0,25.0,50.0]),V2=V*10;
 const cs=c===0.1?'0.100':c===0.05?'0.0500':c===0.02?'0.0200':'0.0100',p0=-Math.log10(c),p1=-Math.log10(c/10),ph0=acid?p0:14-p0,ph1=acid?p1:14-p1,f3=x=>'pH '+x.toFixed(3),ans=f3(ph1);
 const wrong=[[f3(ph0),`That is the pH before the water. A strong ${acid?'acid':'base'} has no buffer: the same mol in 10× the volume makes [${acid?'H₃O⁺':'OH⁻'}] 10× smaller, so the pH moves 1 unit.`],
  [f3(acid?ph0-1:ph0+1),`Wrong direction: diluting ${acid?'an acid makes it less acidic, so the pH goes <b>up</b>':'a base makes it less basic, so the pH goes <b>down</b>'} (toward 7).`],
  ['pH 7.000',`Diluting moves the pH toward 7, but 10× the water only makes [${acid?'H₃O⁺':'OH⁻'}] 10× smaller: one pH unit, not all the way to 7.`]];
 return mc({kind:'dil',topic:'Diluting a strong acid or base',prompt:`🌧️ ${V.toFixed(1)} mL of ${cs} M ${acid?f:bs} (pH ${ph0.toFixed(3)}) is diluted with water to ${V2.toFixed(1)} mL. What is the pH now?`,answer:ans,wrong,
  hint:`Same mol, 10× the volume: the concentration is 10× smaller. ${acid?'pH = −log[H₃O⁺]':'pOH = −log[OH⁻], then pH = 14 − pOH'}. 3 sig figs → 3 decimal places.`,
  why:`${acid?'[H₃O⁺]':'[OH⁻]'} = ${cs} M × (${V.toFixed(1)} mL / ${V2.toFixed(1)} mL) = ${(c/10).toPrecision(3)} M<br>${acid?`pH = −log(${(c/10).toPrecision(3)}) = <b>${ph1.toFixed(3)}</b>`:`pOH = −log(${(c/10).toPrecision(3)}) = ${p1.toFixed(3)}; pH = 14 − ${p1.toFixed(3)} = <b>${ph1.toFixed(3)}</b>`}. No buffer, so dilution moves the pH toward 7. A buffer would have stayed put.`,method:'acid.pH',video:'ph'})}
/* making a buffer at the bench. 3A: which salt to add. 1B: how many grams (Henderson–Hasselbalch + molar mass) */
const AM={H:1.008,C:12.01,N:14.01,O:16.00,F:19.00,Na:22.99,P:30.97,Cl:35.45};
function molarMass(f){const {el}=parseSp(f);let m=0;const parts=[];for(const [e,n] of Object.entries(el)){m+=AM[e]*n;const a=AM[e].toFixed(e==='H'?3:2);parts.push(n>1?`${n}(${a})`:a)}return {m:Math.round(m*100)/100,txt:parts.join(' + ')}}
const BENCH=['acetic','formic','hf','nitrous','hypo','ammonium','phos','bicarb','methyl'];
function benchOf(p){const fromBase=!p.salt;return {fromBase,start:fromBase?p.base:p.acid,startTxt:fromBase?p.base:/[⁺⁻]$/.test(p.acid)?`${p.asalt} (it gives ${p.acid})`:p.acid,add:fromBase?p.asalt:p.salt,addIon:fromBase?p.acid:p.base}}
function cardBench(c){const p=PAIR[pick(BENCH.filter(id=>c==='1B'||PAIR[id].lvl==='3A'))],B=benchOf(p);
 if(c!=='1B'){const other=shuf(PAIRS.filter(q=>q.salt&&q.salt!==p.salt&&!q.body&&q.lvl==='3A'))[0];
  const wrong=[['NaCl',B.fromBase?`NaCl gives Na⁺ and Cl⁻, two spectators. Nothing in it is ${p.acid}, the conjugate acid of ${p.base}.`:`NaCl gives Na⁺ and Cl⁻. Cl⁻ comes from the strong acid HCl, so it can’t catch H₃O⁺: no buffer.`],
   [other.salt,B.fromBase?`${other.salt} gives ${other.base}, another base. ${p.base} is already a base; the buffer needs its conjugate <b>acid</b>.`:`${other.salt} gives ${other.base}, the conjugate base of ${other.acid}, not of ${p.acid}. A buffer needs the conjugate of what is already in the beaker.`],
   B.fromBase?['NaOH',`NaOH is a strong base: it adds OH⁻ but no ${p.acid}. Two bases do not make a buffer.`]:['HCl',`HCl is a strong acid: it adds H₃O⁺ but no ${p.base}. Two acids do not make a buffer.`]];
  return mc({kind:'bench',topic:'Making a buffer',pair:p.id,prompt:`🧪 <b>Bench</b>: you have a beaker of <b>${B.startTxt}</b>. What do you add to make it a <b>buffer</b>?`,answer:B.add,wrong,
   hint:`A buffer is a weak ${B.fromBase?'base':'acid'} plus its <b>conjugate ${B.fromBase?'acid':'base'}</b>: the same formula with one H⁺ ${B.fromBase?'more':'fewer'}. Salts are how the ion goes in.`,
   why:`${B.add} dissolves into ${B.fromBase?'Cl⁻ and '+p.acid:'Na⁺ and '+p.base}. ${p.base} is the conjugate base of ${p.acid} (one H⁺ apart), so the beaker now holds a conjugate pair: a buffer.`,method:'acid.buffer',video:'buffer'})}
 const pk=pKa2(p),T=r2(pk+rnd(-50,50)/100),V=pick([100,250,500]),C=pick([0.100,0.150,0.200,0.250]),n0=C*V/1000,r=10**(T-pk),nAdd=B.fromBase?n0/r:n0*r,M=molarMass(B.add),g=nAdd*M.m;
 return {kind:'bench',type:'num',topic:'Making a buffer (grams)',pair:p.id,target:T,prompt:`🧪 <b>Bench</b>: make a buffer at <b>pH ${T.toFixed(2)}</b>. You have ${V} mL of ${C.toFixed(3)} M <b>${B.startTxt}</b> (pKa ${pk.toFixed(2)}). How many <b>grams of ${B.add}</b> do you dissolve in it? (${B.add}: ${M.m.toFixed(2)} g/mol)`,
  num:g,sf:3,tol:0.01,unit:'g',hint:`Ratio first: [${p.base}]/[${p.acid}] = 10<sup>(pH − pKa)</sup>. Then mol ${B.start} = M × L, mol ${B.addIon} from the ratio, then grams = mol × molar mass. 3 sig figs.`,
  why:`[${p.base}]/[${p.acid}] = 10<sup>(${T.toFixed(2)} − ${pk.toFixed(2)})</sup> = ${r.toPrecision(3)}<br>mol ${B.start} = ${C.toFixed(3)} M × ${(V/1000).toFixed(3)} L = ${n0.toPrecision(3)} mol<br>mol ${B.addIon} = ${B.fromBase?`${n0.toPrecision(3)} ÷ ${r.toPrecision(3)}`:`${r.toPrecision(3)} × ${n0.toPrecision(3)}`} = ${nAdd.toPrecision(3)} mol<br>Molar mass of ${B.add} = ${M.txt} = ${M.m.toFixed(2)} g/mol<br>grams = ${nAdd.toPrecision(3)} mol × ${M.m.toFixed(2)} g/mol = <b>${g.toPrecision(3)} g</b>`,method:'acid.buffer',video:'buffer'}}
/* 🎯 Titration Run (1B): an unknown weak acid, NaOH in squirts; find equivalence, then pH = pKa at half-way */
/* v2.1: three kinds. wa = unknown weak acid + NaOH; wb = unknown weak base + HCl (pH falls, pKb from half-way); dip = H₃PO₄ + NaOH (two jumps).
   The titrant is concentrated, so the volume stays 100.0 mL. N = units (0.1 mmol) of the unknown (dip: per proton). */
const TITR_ACIDS=['acetic','formic','hf','nitrous'],TITR_BASES=['ammonium','methyl','hypo'],SQUIRT=4;
const H3PO4_KA=[7.5e-3,6.2e-8,4.2e-13];   /* OpenStax App. H */
const H2CO3_KA=[4.3e-7,4.7e-11];           /* OpenStax App. H */
const GLY_KA=[10**-2.34,10**-9.60];         /* glycine: pKa₁ 2.34 (–COOH), pKa₂ 9.60 (–NH₃⁺), the usual textbook values */
/* v2.2 two-jump runs: dip = H₃PO₄ + NaOH; carb = Na₂CO₃ (washing soda) + HCl, the pH falls (phenolphthalein, then methyl orange);
   gly = glycine hydrochloride (H₃N⁺CH₂COOH) + NaOH: the first equivalence point is the isoelectric point. oh = units of NaOH (or Na⁺ of the salt) net of HCl. */
const POLY={dip:{ks:H3PO4_KA,pid:'phos',tn:'NaOH'},carb:{ks:H2CO3_KA,pid:'bicarb',tn:'HCl',down:true},gly:{ks:GLY_KA,pid:'phos',tn:'NaOH'}};
const titrDown=k=>k==='wb'||k==='carb';
function titrSetup(seed,kind){const r=mulberry(seed||1);kind=kind||'wa';if(POLY[kind])return {kind,pid:POLY[kind].pid,N:[16,24][Math.floor(r()*2)]};
 const ids=kind==='wb'?TITR_BASES:TITR_ACIDS,pid=ids[Math.floor(r()*ids.length)],N=[32,40,48,56][Math.floor(r()*4)];return {kind,pid,N}}
function titrMax(T){return POLY[T.kind]?2*T.N+3*SQUIRT:2*T.N}
function titrBeaker(T){const u=1e-4,V=0.1,P=POLY[T.kind];if(P){const oh=P.down?2*T.N:0;return {type:'dip',ks:P.ks,pair:P.pid,n:T.N,oh,ha:2*T.N-oh,a:oh,xs:0,u,V}}
 return T.kind==='wb'?{type:'hh',pair:T.pid,ha:0,a:T.N,xs:0,u,V}:{type:'hh',pair:T.pid,ha:T.N,a:0,xs:0,u,V}}
/* charge balance for a polyprotic acid with Na⁺ from NaOH: h + Na = Kw/h + C·Σ i·αᵢ */
function polyH(C,Na,Ks){const f=h=>{let t=1,D=1,num=0;for(let i=0;i<Ks.length;i++){t*=Ks[i]/h;D+=t;num+=(i+1)*t}return h+Na-KW/h-C*num/D};
 let lo=-15.5,hi=1.5;for(let i=0;i<80;i++){const m=(lo+hi)/2;if(f(10**m)>0)hi=m;else lo=m}return 10**((lo+hi)/2)}
function dipPH(B){return -Math.log10(polyH(B.n*B.u/B.V,B.oh*B.u/B.V,B.ks||H3PO4_KA))}
const cTxt=v=>{if(v>=1e-3&&v<1e5)return v.toPrecision(3);const e=Math.floor(Math.log10(v)+1e-9),m=v/10**e;return m.toFixed(2)+' × 10'+supN(e)};
const kTxt=K=>{const e=Math.floor(Math.log10(K)+1e-9),m=K/10**e;return m.toFixed(1)+' × 10'+supN(e)};

/* ⚖️ CHEM 1B equilibrium cards: pH of a weak acid or base alone (ICE table), and pH at the equivalence point */
const ICE_ACIDS=['acetic','formic','hf','nitrous','hypo','carbonic'],ICE_BASES=['ammonium','methyl','hypo','acetic','hf'];
function iceSolve(K,C){const x=(-K+Math.sqrt(K*K+4*K*C))/2,ap=Math.sqrt(K*C);return {x,ap,pct:ap/C*100}}
const baseTxt=p=>/[⁺⁻]$/.test(p.base)&&p.salt?`${p.salt}`:p.base;   /* a salt gives the anion base: 0.100 M NaClO */
function cardICE(c,o){o=o||{};const base=o.base!=null?o.base:RNG()<.45,pid=o.pid||pick(base?ICE_BASES:ICE_ACIDS),p=PAIR[pid],C=o.C||pick([0.0500,0.100,0.150,0.200,0.250]);
 const sp=base?p.base:p.acid,K=Number((base?KW/p.Ka:p.Ka).toPrecision(2)),s=iceSolve(K,C),ok5=s.pct<=5,x=ok5?s.ap:s.x,other=ok5?s.x:s.ap;
 const pX=-Math.log10(x),ph=base?14-pX:pX,num=r2(ph),alt=r2(base?14+Math.log10(other):-Math.log10(other)),Cs=C.toPrecision(3);
 const Kn=base?'K<sub>b</sub>':'K<sub>a</sub>',eqn=base?`${sp} + H₂O ⇌ ${p.acid} + OH⁻`:`${sp} + H₂O ⇌ H₃O⁺ + ${p.base}`,ion=base?'OH⁻':'H₃O⁺';
 return {kind:'ice',type:'num',topic:base?'pH of a weak base (ICE table)':'pH of a weak acid (ICE table)',pair:pid,
  prompt:`⚖️ What is the pH of <b>${Cs} M ${base?baseTxt(p):sp}</b>?${base&&baseTxt(p)!==sp?` (It gives ${sp}.)`:''} ${Kn} of ${sp} = ${kTxt(K)}.`,
  num,dp:2,tol:Math.max(0.015,Math.abs(num-alt)+0.006),poh:base?r2(pX):null,strongPH:r2(base?14+Math.log10(C):-Math.log10(C)),
  hint:`ICE table: ${eqn}. ${Kn} = x² / (C − x). Try x ≈ √(${Kn} × C), then check that x is under 5% of C.${base?' Here x is [OH⁻]: find pOH first, then pH = 14.00 − pOH.':' Here x is [H₃O⁺], so pH = −log x.'}`,
  why:`${eqn}<br>I: ${Cs} M · C: −x, +x, +x · E: ${Cs} − x, x, x<br>${Kn} = x² / (${Cs} − x) = ${kTxt(K)}<br>x ≈ √(${kTxt(K)} × ${Cs}) = ${s.ap.toPrecision(2)} M: ${s.pct.toFixed(1)}% of ${Cs}, ${ok5?'under 5%, so the shortcut is fine':`over 5%, so solve the quadratic: x = ${s.x.toPrecision(3)} M`}<br>${base?`[OH⁻] = x, pOH = −log(${cTxt(x)}) = ${pX.toFixed(2)}<br>pH = 14.00 − ${pX.toFixed(2)} = <b>${ph.toFixed(2)}</b>`:`[H₃O⁺] = x, pH = −log(${cTxt(x)}) = <b>${ph.toFixed(2)}</b>`}`,method:'eq.solveConc',video:'ph'}}
/* o.run: from a Titration Run ({pid, base, mmol, V}); otherwise a textbook titration with volumes */
function cardEqPt(c,o){o=o||{};const base=o.base!=null?o.base:RNG()<.35,pid=o.pid||pick(base?['ammonium','methyl']:['acetic','formic','hf','nitrous','hypo']),p=PAIR[pid];
 const start=base?p.base:p.acid,conj=base?p.acid:p.base,tn=base?'HCl':'NaOH';let mm,V,setup;
 if(o.run){mm=o.mmol;V=o.V||100.0;setup=`Your titration reached equivalence: every ${start} has turned into <b>${conj}</b>. The beaker now holds <b>${mm.toFixed(2)} mmol ${conj}</b> in ${V.toFixed(1)} mL.`}
 else{const Va=pick([20.00,25.00,40.00,50.00]),Ca=pick([0.100,0.120,0.150,0.200]),Cb=pick([0.100,0.150,0.200]);mm=Va*Ca;const Vb=mm/Cb;V=Va+Vb;
  setup=`<b>${Va.toFixed(2)} mL of ${Ca.toFixed(3)} M ${base?baseTxt(p):start}</b> is titrated with <b>${Cb.toFixed(3)} M ${tn}</b>.`;o.Vb=Vb;o.Va=Va;o.Ca=Ca;o.Cb=Cb}
 const K=Number((base?p.Ka:KW/p.Ka).toPrecision(2)),Cc=mm/V,x=Math.sqrt(K*Cc),ph=base?-Math.log10(x):14+Math.log10(x),num=r2(ph);
 const Kn=base?'K<sub>a</sub>':'K<sub>b</sub>',Kg=base?`K<sub>a</sub> of ${conj} = ${kTxt(K)}`:`K<sub>a</sub> of ${start} = ${kaTxt(p)}`;
 const steps=o.run?'':`mmol ${start} = ${o.Va.toFixed(2)} mL × ${o.Ca.toFixed(3)} M = ${mm.toFixed(2)} mmol<br>mL ${tn} = ${mm.toFixed(2)} mmol ÷ ${o.Cb.toFixed(3)} M = ${o.Vb.toFixed(2)} mL<br>Total volume = ${o.Va.toFixed(2)} + ${o.Vb.toFixed(2)} = ${V.toFixed(2)} mL<br>`;
 return {kind:'eqpt',type:'num',topic:'pH at the equivalence point',pair:pid,
  prompt:`🎯 ${setup} What is the pH at the <b>equivalence point</b>? (${Kg})`,num,dp:2,tol:0.02,halfPH:pKa2(p),seven:true,
  hint:`At equivalence only ${conj} is left, and it is a weak ${base?'acid':'base'}. [${conj}] = mmol ÷ total mL. ${base?'':'K<sub>b</sub> = K<sub>w</sub> / K<sub>a</sub>. '}Then x = √(${Kn} × [${conj}]) is [${base?'H₃O⁺':'OH⁻'}].`,
  why:`${steps}[${conj}] = ${mm.toFixed(2)} mmol ÷ ${V.toFixed(2)} mL = ${cTxt(Cc)} M<br>${base?`${Kn} = ${kTxt(K)}`:`K<sub>b</sub> = K<sub>w</sub> / K<sub>a</sub> = 1.0 × 10⁻¹⁴ ÷ ${kaTxt(p)} = ${kTxt(K)}`}<br>${conj} + H₂O ⇌ ${base?`H₃O⁺ + ${p.base}`:`${p.acid} + OH⁻`}: x = √(${kTxt(K)} × ${cTxt(Cc)}) = ${cTxt(x)} M<br>${base?`pH = −log(${cTxt(x)}) = <b>${ph.toFixed(2)}</b>. Below 7: a weak base titrated with a strong acid leaves a weak acid behind.`:`pOH = −log(${cTxt(x)}) = ${(-Math.log10(x)).toFixed(2)}, pH = 14.00 − ${(-Math.log10(x)).toFixed(2)} = <b>${ph.toFixed(2)}</b>. Above 7: a weak acid titrated with a strong base leaves a weak base behind.`}`,method:'acid.titration',video:'buffer'}}
/* which indicator fits a titration's equivalence pH. rising: NaOH added (the pH climbs); falling: HCl added */
/* want: the indicator labs use for this jump (the carbonate run: phenolphthalein, then methyl orange), when it has the pH in its range */
function cardIndTitr(eq,falling,what,want){const mid=i=>(i.lo+i.hi)/2,near=(a,b)=>Math.abs(mid(a)-eq)-Math.abs(mid(b)-eq),inn=INDICATORS.filter(i=>eq>=i.lo-0.2&&eq<=i.hi+0.2).sort(near);
 const W=want&&IND[want]&&eq>=IND[want].lo-0.2&&eq<=IND[want].hi+0.2?IND[want]:null,ans=W||inn[0]||INDICATORS.slice().sort(near)[0],far=shuf(INDICATORS.filter(i=>eq<i.lo-0.8||eq>i.hi+0.8)).slice(0,3);
 return mc({kind:'ind',topic:'Choosing an indicator for a titration',target:eq,prompt:`🎨 ${what||'This titration’s equivalence point'} is at <b>pH ${eq.toFixed(2)}</b>. Which indicator should you use, so its color changes right at the jump?`,answer:indTxt(ans),
  wrong:far.map(i=>{const early=falling?i.lo>eq:i.hi<eq;return [indTxt(i),`${i.name} changes between pH ${i.lo.toFixed(1)} and ${i.hi.toFixed(1)}, so it would change color <b>${early?'before':'after'}</b> the equivalence point (pH ${eq.toFixed(2)}): you would stop ${early?'too early':'too late'}.`]}),
  hint:'Pick the indicator whose color-change range includes the pH at equivalence. One drop at the jump moves the pH right through that range.',
  why:`${ans.name} changes between pH ${ans.lo.toFixed(1)} and ${ans.hi.toFixed(1)}. The equivalence pH, ${eq.toFixed(2)}, is in that range, so the color flips with the same drop that makes the pH jump. ${falling?(eq<6.8?'A weak base titrated with HCl ends below 7.':''):(eq>7.2?'A weak acid titrated with NaOH ends above 7.':'')}`,method:'acid.indicators',video:'ph'})}

/* 📐 Build to spec (1B): pick the pair, the ratio, and how many mmol to make. The smallest amount that holds earns ★. */
const SPEC_AMTS=[2,4,6,8,10,12];
function specHolds(def,pid,ratio,total){const B=hhBeaker(pid,ratio,total),G={B,band:bandOf(def,Object.assign({target:def.beaker.target},B))};
 for(const w of def.waves){for(const k of parseWave(w,1)){if(k==='H'||k==='O'){leak(B,k,1);if(!inBand(G,beakerPH(B)))return false}}}return true}
function specMin(def,pid,ratio){for(const a of SPEC_AMTS)if(specHolds(def,pid,ratio,a))return a;return null}

/* 🧑‍🏫 misconception coach: tag each wrong-answer reason; the same mix-up three times brings a 30-second lesson */
const MISCON=[
 {id:'acidbase',re:/is a base, not an acid|is an acid, not a base|catches (H₃O⁺|OH⁻), not|Two (bases|acids)/,t:'Acids catch OH⁻, bases catch H₃O⁺',l:'An <b>acid</b> gives H⁺, so it cancels OH⁻ (HA + OH⁻ → A⁻ + H₂O). A <b>base</b> takes H⁺, so it cancels H₃O⁺ (A⁻ + H₃O⁺ → HA + H₂O). Adding an acid to an acid problem only makes it worse.'},
 {id:'fakeH',re:/alcohol|bonded to carbon|ester|sugar|neither H⁺ nor OH⁻|covalent/,t:'Not every H is acidic, not every OH is hydroxide',l:'Acidic H’s sit on <b>–COOH</b> groups or on the strong-acid list. C–H hydrogens never leave. An alcohol’s –OH (CH₃OH, sugars) is covalent, not OH⁻. Salts like NaCl and KNO₃ are spectators.'},
 {id:'neut',re:/cancel|leftover|equal amounts|don’t add them/,t:'Neutralization: subtract, then see what is left',l:'Each H₃O⁺ cancels one OH⁻. Subtract the smaller amount from the bigger one: the <b>leftover</b> sets the pH. Only equal amounts give exactly 7.'},
 {id:'cap',re:/mmol beats it|is there to catch/,t:'Capacity is the mmol on the catching side',l:'A buffer can only take as much H₃O⁺ as it has A⁻, and as much OH⁻ as it has HA. Compare the <b>mmol</b> coming in with the mmol of that side.'},
 {id:'flip',re:/upside down|\[acid\]\/\[base\]|log\(acid|acid over base/i,t:'The log term is base over acid',l:'pH = pKa + log( <b>[A⁻]</b> / <b>[HA]</b> ). Base on top. More base than acid → the log is positive → pH above pKa. Say it out loud: “base over acid, pH goes up.”'},
 {id:'poh',re:/pOH/,t:'pOH is not pH',l:'[OH⁻] gives <b>pOH</b> first. Then pH = 14.00 − pOH. A basic solution must end with pH above 7: if yours is below 7, you stopped at pOH.'},
 {id:'sign',re:/the sign|comes out positive/i,t:'pH = −log[H₃O⁺]',l:'log of a number below 1 is negative, so the minus sign makes pH positive. [H₃O⁺] = 1.0 × 10⁻³ M → log = −3 → pH = <b>3.00</b>.'},
 {id:'strongweak',re:/strong acid|strong base|too weak|spectator|treats it as|fully ionize|only a small part|no blast|strong-acid list/i,t:'Strong vs. weak',l:'Strong acids and bases (HCl, HBr, HI, HNO₃, HClO₄, NaOH, KOH) break apart <b>100%</b>: [H₃O⁺] = C. Weak ones break apart only a little: you need K and an ICE table. Anions of strong acids (Cl⁻, NO₃⁻) are spectators: they take no H⁺.'},
 {id:'conj',re:/conjugate|one H⁺|differ/i,t:'Conjugate pairs differ by one H⁺',l:'Take <b>one</b> H⁺ off the acid to get its conjugate base: HF → F⁻, NH₄⁺ → NH₃, H₂PO₄⁻ → HPO₄²⁻. The charge drops by exactly one. Two H⁺ apart is not a pair.'},
 {id:'react',re:/before<\/b> the leak|reaction first|Do the reaction/i,t:'Reaction first, then Henderson–Hasselbalch',l:'Added H₃O⁺ turns A⁻ into HA (A⁻ − x, HA + x). Added OH⁻ turns HA into A⁻. Do that in <b>mmol</b> first, then put the new amounts into pH = pKa + log(A⁻/HA).'},
 {id:'dir',re:/wrong direction|goes <b>(down|up)/i,t:'Acid lowers pH, base raises it',l:'Add H₃O⁺ (acid) → pH goes <b>down</b>. Add OH⁻ (base) → pH goes <b>up</b>. A buffer only makes the move smaller; it never reverses it.'},
 {id:'half',re:/half-way/i,t:'Half-way vs. equivalence',l:'<b>Half-way</b>: half the HA is used, [A⁻] = [HA], pH = pKa (flat part of the curve). <b>Equivalence</b>: all of it is used, the pH jumps (steep part). Equivalence uses twice the titrant of half-way.'},
 {id:'seven',re:/gives 7|always 7|= 7 at equivalence/i,t:'Equivalence is not always pH 7',l:'Strong acid + strong base → pH 7.00. Weak acid + NaOH → A⁻ is left, a weak base → pH <b>above</b> 7. Weak base + HCl → BH⁺ is left → pH <b>below</b> 7.'},
 {id:'abg0301',re:/0\.0301|PaCO₂ itself/,t:'Turn PaCO₂ into [H₂CO₃] first',l:'PaCO₂ is a pressure (mmHg). Multiply it by <b>0.0301</b> to get dissolved CO₂ ([H₂CO₃]) in mmol/L. Then pH = 6.10 + log([HCO₃⁻] / [H₂CO₃]). Normal blood: 24 / (0.0301 × 40) = 20, so pH 7.40.'},
 {id:'abgtype',re:/the cause is (respiratory|metabolic)/,t:'Which value moved with the pH?',l:'CO₂ is an acid: <b>high PaCO₂ → acidosis</b>, low → alkalosis (respiratory). HCO₃⁻ is a base: <b>low HCO₃⁻ → acidosis</b>, high → alkalosis (metabolic). The value that moved the same way as the pH is the cause; the other one is the body compensating.'},
 {id:'dil',re:/dilut|toward 7|Water does not neutralize|after the rain|the volume/i,t:'Water changes concentration, not mol',l:'Dilution lowers [HA] and [A⁻] by the same factor, so a buffer’s <b>ratio</b> and pH stay put. A strong acid alone gets less acidic: its pH moves toward 7.'},
 {id:'range',re:/changes between pH|stays (red|yellow|blue|pink|colorless)/i,t:'An indicator’s range',l:'Each indicator flips color over about 1.5 to 2 pH units. Pick one whose range <b>includes</b> the pH you care about (the band, or the equivalence point). Outside its range it shows one flat color.'},
 {id:'pka',re:/within 1|pKa (is )?(far|too)|ratio.*far from 1|units from pH|works best within/i,t:'Pick a pKa near the target',l:'A buffer works best within <b>±1</b> of its pKa, where [A⁻]/[HA] is between 0.1 and 10. Pick the pair whose pKa is closest to the pH you need.'}];
function misTag(msg){const s=String(msg||'');for(const m of MISCON)if(m.re.test(s))return m.id;return null}

/* 🔮 predict the beaker's pH after the next wave, if nothing is caught (towerless levels) */
function waveWords(s,def){const n=waveCount(s),w=[];if(n.H)w.push(`${n.H} H₃O⁺`);if(n.W)w.push(`${n.W} CH₃COOH (¼ each)`);if(n.O)w.push(`${n.O} OH⁻`);if(n.B)w.push(`${n.B} NH₃ (¼ each)`);if(n.X)w.push(`a boss of ${def.boss} OH⁻`);return w.join(' and ')}
function cardPredict(B,s,def){const n=waveCount(s),net=waveNet(s,def),after=phAfter(B,net),now=beakerPH(B);
 if(B.type==='hh'&&B.pair&&!n.W&&!n.X&&!n.B&&(!n.H||!n.O)){const mmolU=B.u*1000,q=cardHH(PAIR[B.pair],B.ha*mmolU,B.a*mmolU,n.H?n.H*mmolU:null,n.O?n.O*mmolU:null);
  if(q){q.kind='predict';q.prompt=q.prompt.replace('🧪 <b>Lab check</b>: ','🔮 <b>Predict</b>: ').replace(/Then <b>([0-9.]+) mmol (H₃O⁺|OH⁻)<\/b> leak in\. What is the pH now\?/,(_,x,ion)=>`The next wave drops ${waveWords(s,def)} = <b>${x} mmol ${ion}</b>, and nothing catches them. What will the pH be after the wave?`).replace(/ Round to 2 decimal places\.$/,'');q.after=after;return q}}
 const water=beakerPH(waterTwin(B,net)),opp=phAfter(B,-net),f=x=>x.toFixed(2),ans=f(after),seen=new Set([ans]),wrong=[];
 const add=(x,r)=>{const t=f(x);if(!seen.has(t)&&wrong.length<3){seen.add(t);wrong.push([`pH ${t}`,r])}};
 add(water,`That’s what <b>plain water</b> would read. A buffer swaps ${net<0?'A⁻ → HA':'HA → A⁻'} with each drop, so the pH moves much less.`);
 add(opp,`Wrong direction: ${net<0?'H₃O⁺ is an acid, so the pH goes <b>down</b>':'OH⁻ is a base, so the pH goes <b>up</b>'}.`);
 add(now,`The pH does move a little: the ratio of base to acid changes with every drop.`);
 add(after+(net<0?-0.6:0.6),`Too big a change for a buffer this full. Only ${Math.abs(net).toFixed(2).replace(/\.00$/,'')} units shift the ratio.`);
 const q=mc({kind:'predict',topic:'Predicting a buffer’s pH',prompt:`🔮 <b>Predict</b>: the beaker reads pH ${f(now)}. The next wave drops ${waveWords(s,def)} into it, and nothing catches them. What will it read after the wave?`,answer:`pH ${ans}`,wrong,
  hint:`A buffer’s pH changes only a little: ${net<0?'H₃O⁺ turns A⁻ into HA, so the pH drops':'OH⁻ turns HA into A⁻, so the pH rises'}, but far less than plain water.`,
  why:`${net<0?'Each H₃O⁺ turns one A⁻ into HA':'Each OH⁻ turns one HA into A⁻'}, so the ratio shifts a little and the pH goes from ${f(now)} to <b>${ans}</b>. Plain water would have gone to ${f(water)}.`,method:'acid.buffer',video:'bufAdd'});q.after=after;return q}

/* which cards each level can ask: 'pick' (tower kind decides), 'ph' (3A Lab check), 'hh' (1B Lab check) */
/* no repeats: the same answer for the same kind does not come back within the last 3 cards of that kind (forced pairs and exact reviews are left alone) */
const RECENT={};function cardFor(kind,course,ctx){ctx=ctx||{};if(ctx.pair||ctx.exact||ctx.live||ctx.beaker)return cardFor1(kind,course,ctx);const R=RECENT[kind]=RECENT[kind]||[];let q;
 for(let t=0;t<16;t++){q=cardFor1(kind,course,ctx);const k=String(q.answer!=null?q.answer:q.num)+'|'+(q.form||'');if(!R.includes(k)){R.push(k);if(R.length>3)R.shift();break}}return q}
function cardFor1(kind,course,ctx){
 if(kind==='acid')return cardAcid(course,ctx.pair);if(kind==='base')return cardBase(course,ctx.pair);if(kind==='pair')return cardPair(course,ctx.pair);
 if(kind==='sa'||kind==='sb')return cardStrong(kind);if(kind==='neut')return cardNeut();
 if(kind==='dil')return cardDil(course);if(kind==='abg')return cardABG(course,ctx.er);if(kind==='why')return cardWhy(course,ctx.why);if(kind==='field')return cardField(course,ctx.field);if(kind==='ice')return cardICE(course);if(kind==='eqpt')return cardEqPt(course);if(kind==='ind')return cardInd(ctx.target!=null&&ctx.target>=3.3&&ctx.target<=10.4?ctx.target:null)||cardInd();if(kind==='bench')return cardBench(course);
 /* Lab checks between waves now and then ask a bench, indicator or dilution question (v2.0) */
 if((kind==='acid'||kind==='base'||kind==='pair')&&!ctx.exact&&!ctx.pair&&RNG()<.1)return cardWhy(course);
 if((kind==='ph'||kind==='hh')&&!ctx.exact){const r=RNG();if(r<.1)return cardBench(course);if(r<.16)return cardDil(course);if(r<.21)return cardInd()}
 if(kind==='ph')return ctx.live&&RNG()<.4?cardPH('live',ctx.live):!ctx.exact&&RNG()<.15?cardNeut():cardPH();
 if(kind==='hh'&&!ctx.exact){const r=RNG();if(r<.08)return cardICE(course);if(r<.14)return cardEqPt(course)}
 if(kind==='hh'){const b=ctx.beaker;const r=ctx.exact?.9:RNG();if(b&&b.pair&&r<.5&&b.ha*b.u>1e-4&&b.a*b.u>1e-4){const q=cardHH(PAIR[b.pair],b.ha*b.u*1000,b.a*b.u*1000);if(q)return q}if(r<.65)return cardRatio();if(r<.8)return cardCap();return cardHH()}
 if(kind==='pka')return cardPKa(ctx.target);if(kind==='ratio')return cardRatio(ctx.pair,ctx.target);if(kind==='cap')return cardCap();
 return cardAcid(course)}

/* 🩺 ER Cases (v2.2): arterial blood gases. Normal: pH 7.35–7.45, PaCO₂ 35–45 mmHg, HCO₃⁻ 22–26 mmol/L.
   Blood Henderson–Hasselbalch (37 °C): pH = 6.10 + log([HCO₃⁻] / (0.0301 × PaCO₂)). 0.0301 mmol/L per mmHg turns PaCO₂ into dissolved CO₂ ([H₂CO₃]).
   dx: ra/ma = respiratory/metabolic acidosis, rl/ml = alkalosis. The other value sits where the body's compensation puts it. shift: which way CO₂ + H₂O ⇌ H₂CO₃ ⇌ H⁺ + HCO₃⁻ moves. */
const ABG_DX={ra:'Respiratory acidosis',ma:'Metabolic acidosis',rl:'Respiratory alkalosis',ml:'Metabolic alkalosis'};
const ABG_NORM='Normal: pH 7.35–7.45 · PaCO₂ 35–45 mmHg · HCO₃⁻ 22–26 mmol/L';
const ABG_CASES=[
 {id:'copd',t:'Short of breath (COPD)',dx:'ra',co2:[56,72],hco3:[25,30],who:'A 68-year-old with COPD (a long-term lung disease) is breathing slowly and shallowly.',cause:'The lungs can’t blow off CO₂, so it builds up.',stress:'CO₂ builds up in the blood',shift:'R',shiftWhy:'More CO₂ (a reactant) pushes the equilibrium <b>right</b>: more H₂CO₃, then more H⁺ and HCO₃⁻. More H⁺ means a lower pH.'},
 {id:'opioid',t:'Hard to wake (opioid overdose)',dx:'ra',co2:[60,75],hco3:[23,26],who:'A 24-year-old is hard to wake after taking too many opioid pills and takes only 6 breaths a minute.',cause:'Slow breathing keeps CO₂ in.',stress:'slow breathing keeps CO₂ in the blood',shift:'R',shiftWhy:'Extra CO₂ (a reactant) pushes the equilibrium <b>right</b>, making more H₂CO₃ and H⁺: the pH falls.'},
 {id:'panic',t:'Tingling fingers (panic attack)',dx:'rl',co2:[24,31],hco3:[21,24],who:'A 19-year-old is breathing fast during a panic attack and says their fingers tingle.',cause:'Fast breathing blows off too much CO₂.',stress:'fast breathing blows off CO₂',shift:'L',shiftWhy:'Removing CO₂ (a reactant) pulls the equilibrium <b>left</b>: H⁺ and HCO₃⁻ combine to replace it, so [H⁺] falls and the pH rises.'},
 {id:'altitude',t:'Mountain trip (high altitude)',dx:'rl',co2:[25,31],hco3:[19,23],who:'A hiker at 12,000 feet breathes fast because the thin air has less O₂.',cause:'Breathing fast for O₂ also blows off CO₂.',stress:'fast breathing blows off CO₂',shift:'L',shiftWhy:'Losing CO₂ pulls the equilibrium <b>left</b>: H⁺ + HCO₃⁻ → H₂CO₃ → CO₂ + H₂O. Less H⁺ means a higher pH.'},
 {id:'dka',t:'Fruity breath (diabetic ketoacidosis)',dx:'ma',co2:[20,32],hco3:[8,15],who:'A 16-year-old with type 1 diabetes missed insulin doses. Their breath smells fruity, and they breathe deep and fast.',cause:'Without insulin, the body makes ketoacids that add H⁺.',stress:'ketoacids add H⁺ to the blood',shift:'L',shiftWhy:'Added H⁺ (a product) pushes the equilibrium <b>left</b>: HCO₃⁻ grabs the H⁺ (that is the buffer working) and the CO₂ is breathed out. The HCO₃⁻ gets used up, which is why it is low.'},
 {id:'diarrhea',t:'Three days of diarrhea',dx:'ma',co2:[28,36],hco3:[12,18],who:'A 40-year-old has had severe diarrhea for three days. Diarrhea fluid carries away HCO₃⁻.',cause:'HCO₃⁻ is lost from the gut.',stress:'HCO₃⁻ is lost in the diarrhea',shift:'R',shiftWhy:'Removing HCO₃⁻ (a product) pulls the equilibrium <b>right</b> to replace it, making more H⁺ too: the pH falls.'},
 {id:'vomit',t:'Can’t stop vomiting',dx:'ml',co2:[42,52],hco3:[32,42],who:'A 30-year-old has been vomiting for two days. Stomach fluid is HCl.',cause:'Losing stomach acid (HCl) takes H⁺ out of the body.',stress:'H⁺ is lost as stomach acid (HCl)',shift:'R',shiftWhy:'Removing H⁺ (a product) pulls the equilibrium <b>right</b>: more H₂CO₃ breaks apart into H⁺ and HCO₃⁻. HCO₃⁻ builds up, which is why it is high.'},
 {id:'antacid',t:'Too many antacids',dx:'ml',co2:[42,50],hco3:[31,40],who:'A 55-year-old took handfuls of baking-soda antacid (NaHCO₃) for heartburn all week.',cause:'Extra HCO₃⁻ (a base) was swallowed.',stress:'extra HCO₃⁻ comes in from the antacid',shift:'L',shiftWhy:'Added HCO₃⁻ (a product) pushes the equilibrium <b>left</b>: it grabs H⁺, so [H⁺] falls and the pH rises.'}];
const ABG={};ABG_CASES.forEach(C=>ABG[C.id]=C);
function abgPH(co2,hco3){return 6.10+Math.log10(hco3/(0.0301*co2))}
/* one patient's numbers: whole mmHg and mmol/L, and a pH clearly outside 7.35–7.45 the right way */
function abgMake(id,r){r=r||RNG;const C=ABG[id]||ABG_CASES[Math.floor(r()*ABG_CASES.length)],acid=C.dx[1]==='a';
 for(let t=0;t<400;t++){const co2=C.co2[0]+Math.floor(r()*(C.co2[1]-C.co2[0]+1)),hco3=C.hco3[0]+Math.floor(r()*(C.hco3[1]-C.hco3[0]+1)),ph=r2(abgPH(co2,hco3));if(acid?ph<=7.32:ph>=7.48)return {C,co2,hco3,ph}}return null}
const abgVals=(A,ph)=>`PaCO₂ <b>${A.co2} mmHg</b> · HCO₃⁻ <b>${A.hco3} mmol/L</b>${ph?` · pH <b>${A.ph.toFixed(2)}</b>`:''}`;
function cardABGpH(A){const h2=0.0301*A.co2,R=A.hco3/h2,no=r2(6.10+Math.log10(A.hco3/A.co2));
 return {kind:'abg',type:'num',topic:'Blood gas: pH from Henderson–Hasselbalch',prompt:`🩺 ${A.C.who} Blood gas: ${abgVals(A)}. What is the blood’s <b>pH</b>? Use pH = 6.10 + log([HCO₃⁻] / (0.0301 × PaCO₂)).`,num:A.ph,dp:2,tol:0.015,abgNo:no,
  hint:'First turn PaCO₂ into dissolved CO₂: [H₂CO₃] = 0.0301 × PaCO₂ (in mmol/L). Then pH = 6.10 + log([HCO₃⁻] / [H₂CO₃]).',
  why:`[H₂CO₃] = 0.0301 × ${A.co2} = ${h2.toFixed(3)} mmol/L<br>[HCO₃⁻] / [H₂CO₃] = ${A.hco3} / ${h2.toFixed(3)} = ${R.toPrecision(3)}<br>pH = 6.10 + log(${R.toPrecision(3)}) = <b>${A.ph.toFixed(2)}</b>. Healthy blood has a ratio near 20, which gives 7.40.`,method:'acid.buffer',video:'bufBlood'}}
function cardABGacid(A){const acid=A.C.dx[1]==='a',p=A.ph.toFixed(2);
 return mc({kind:'abg',topic:'Blood gas: acidosis or alkalosis',prompt:`🩺 ${A.C.who} The blood pH is <b>${p}</b>. Is this acidosis or alkalosis? (Normal blood: 7.35–7.45)`,answer:acid?'Acidosis':'Alkalosis',
  wrong:[[acid?'Alkalosis':'Acidosis',acid?`Alkalosis means a pH above 7.45. ${p} is below 7.35: too acidic.`:`Acidosis means a pH below 7.35. ${p} is above 7.45: too basic.`],['Normal',`Normal blood is 7.35–7.45. ${p} is ${acid?'below':'above'} that range.`],['Can’t tell without PaCO₂ and HCO₃⁻','The pH alone tells acidosis or alkalosis. PaCO₂ and HCO₃⁻ tell you the <b>cause</b>, the next step.']],
  hint:'Below 7.35 is acidosis (too much H⁺). Above 7.45 is alkalosis (too little H⁺).',why:`pH ${p} is ${acid?'below 7.35: <b>acidosis</b>, too much H⁺.':'above 7.45: <b>alkalosis</b>, too little H⁺.'}`,method:'acid.pH',video:'bufBlood'})}
function cardABGtype(A){const dx=A.C.dx,acid=dx[1]==='a',resp=dx[0]==='r',lo=acid?'acidosis':'alkalosis';
 const why=o=>{if(o[1]!==dx[1])return `The pH is ${A.ph.toFixed(2)}: that is ${lo}, not ${acid?'alkalosis':'acidosis'}.`;
  return o[0]==='r'?`For respiratory ${lo}, PaCO₂ would be ${acid?'above 45':'below 35'} (CO₂ is an acid). Here it is ${A.co2} mmHg${(acid?A.co2<35:A.co2>45)?', which points the other way: that is the lungs compensating':''}. HCO₃⁻ ${A.hco3} is ${acid?'below 22':'above 26'}, the same way as the pH: the cause is metabolic.`
   :`For metabolic ${lo}, HCO₃⁻ would be ${acid?'below 22':'above 26'} (HCO₃⁻ is a base). Here it is ${A.hco3} mmol/L${(acid?A.hco3>26:A.hco3<22)?', which points the other way: that is the kidneys compensating':''}. PaCO₂ ${A.co2} is ${acid?'above 45':'below 35'}, the same way as the pH: the cause is respiratory.`};
 return mc({kind:'abg',topic:'Blood gas: name the disorder',prompt:`🩺 ${A.C.who} Blood gas: ${abgVals(A,1)}. Which disorder is it?<br><small>${ABG_NORM}</small>`,answer:ABG_DX[dx],wrong:Object.keys(ABG_DX).filter(k=>k!==dx).map(k=>[ABG_DX[k],why(k)]),
  hint:'First the pH: acidosis or alkalosis? Then find the value that moved the same way. High PaCO₂ or low HCO₃⁻ makes acid; low PaCO₂ or high HCO₃⁻ makes base.',
  why:`pH ${A.ph.toFixed(2)}: ${lo}. ${resp?`PaCO₂ ${A.co2} mmHg is ${acid?'high':'low'}, the same way as the pH`:`HCO₃⁻ ${A.hco3} mmol/L is ${acid?'low':'high'}, the same way as the pH`}: <b>${ABG_DX[dx]}</b>. ${A.C.cause}`,method:'acid.buffer',video:'bufBlood'})}
function cardABGshift(A){const C=A.C,R='To the right, toward H⁺ + HCO₃⁻',L='To the left, toward CO₂ + H₂O',ans=C.shift==='R'?R:L;
 return mc({kind:'abg',topic:'Blood gas: Le Chatelier',prompt:`🩺 CO₂ + H₂O ⇌ H₂CO₃ ⇌ H⁺ + HCO₃⁻. In this patient, ${C.stress}. Which way does the equilibrium shift?`,answer:ans,
  wrong:[[ans===R?L:R,`Le Chatelier: an equilibrium shifts to use up what was added, or to replace what was removed. Here ${C.stress}.`],['It does not shift','Any change in a reactant or a product shifts the equilibrium (Le Chatelier).'],['K changes instead of the position','Only a temperature change changes K. Adding or removing a substance shifts the position of the equilibrium; K stays the same.']],
  hint:'Added to one side? It shifts away from that side. Removed from one side? It shifts toward that side.',why:C.shiftWhy,method:'eq.shift',video:'bufBlood'})}
function cardABGcomp(A){const dx=A.C.dx,acid=dx[1]==='a',O=['The lungs breathe faster, blowing off CO₂','The lungs breathe slower, keeping CO₂','The kidneys keep HCO₃⁻ and get rid of H⁺','The kidneys get rid of HCO₃⁻'],ai={ma:0,ml:1,ra:2,rl:3}[dx];
 const W={ma:'Breathing faster blows off CO₂, so there is less H₂CO₃ and less H⁺: the pH comes back up toward 7.35. The deep, fast breathing in DKA is this.',ml:'Breathing slower keeps CO₂ in, which makes more H₂CO₃ and H⁺: the pH comes back down toward 7.45.',
  ra:'The kidneys hold on to HCO₃⁻ (and get rid of H⁺), raising [HCO₃⁻] / [H₂CO₃]: the pH comes back up. It takes days, which is why someone with long-term COPD has a high HCO₃⁻.',rl:'The kidneys get rid of HCO₃⁻, lowering [HCO₃⁻] / [H₂CO₃]: the pH comes back down.'}[dx];
 const why=i=>{const lungs=i<2,resp=dx[0]==='r',up=i===0||i===2;if(lungs&&resp)return 'The problem is the breathing itself (respiratory), so the lungs can’t fix it. The kidneys compensate, over days.';
  if(!lungs&&!resp&&up===acid)return 'The kidneys do help, but they take days. The question asks for the first, fastest response: the lungs answer in minutes.';return `That would push the pH further ${up?'up':'down'}: the wrong way for ${acid?'acidosis':'alkalosis'}.`};
 return mc({kind:'abg',topic:'Blood gas: how the body compensates',prompt:`🩺 ${ABG_DX[dx]} (${A.C.cause.replace(/\.$/,'')}). ${dx[0]==='m'?'What is the body’s <b>first, fastest</b> response?':'How does the body try to bring the pH back?'}`,answer:O[ai],wrong:O.map((o,i)=>[o,why(i)]).filter((_,i)=>i!==ai),
  hint:'A breathing problem is fixed by the kidneys (HCO₃⁻). A metabolic problem is fixed by the lungs (CO₂). Then pick the direction that moves the pH back toward 7.40.',why:W,method:'acid.buffer',video:'bufBlood'})}
/* the cards of one case, in order (ER Cases), or one card for the mixed pools */
function abgSteps(c,A){return c==='1B'?[cardABGpH(A),cardABGtype(A),cardABGshift(A),cardABGcomp(A)]:[cardABGacid(A),cardABGtype(A),cardABGshift(A),cardABGcomp(A)]}
function cardABG(c,id){const A=abgMake(id),k=rnd(0,3);return k===0?(c==='1B'?cardABGpH(A):cardABGacid(A)):k===1?cardABGtype(A):k===2?cardABGshift(A):cardABGcomp(A)}

/* 📋 assignable sets (v2.2): ?set=<id> gives everyone the same 10 cards (the set id seeds them). Scores reach the class report as "Set: …". */
const SETS={
 'pairs-3a':{t:'Weak acids, bases and buffer pairs',c:'3A',k:['acid','base','pair','sa','acid','base','pair','sb','pair','neut']},
 'ph-3a':{t:'pH math',c:'3A',k:['ph','ph','ph','neut','ph','ph','dil','ph','ph','ph']},
 'buffers-3a':{t:'Buffers in the lab: dilution, indicators, making one',c:'3A',k:['pair','dil','ind','bench','dil','pair','ind','bench','dil','pair']},
 'hh-1b':{t:'Henderson–Hasselbalch',c:'1B',k:['pka','ratio','hh','hh','ratio','hh','pka','hh','cap','hh']},
 'cap-1b':{t:'Buffer capacity and making a buffer',c:'1B',k:['cap','bench','cap','dil','bench','cap','hh','bench','cap','dil']},
 'titration-1b':{t:'Titrations: ICE, equivalence, indicators',c:'1B',k:['ice','eqpt','ind','ice','eqpt','ind','ice','eqpt','ind','eqpt']},
 'blood':{t:'Blood gases',c:null,k:['abg','abg','abg','abg','abg','abg','abg','abg','abg','abg']},
 'why':{t:'Why? Buffer ideas',c:null,k:['why','why','why','why','why','why','why','why','why','why']},
 'field':{t:'Buffers in the real world',c:null,k:['field','field','field','field','field','field','field','field','field','field']}};
function setSeed(s){let h=2166136261;for(const ch of s)h=Math.imul(h^ch.charCodeAt(0),16777619);return (h>>>0)%1e6+1}
function setCards(id,course){const D=SETS[id];if(!D)return null;const keep=RNG;RNG=mulberry(setSeed(id+'|'+course));try{return D.k.map(k=>cardFor1(k,course,{exact:1}))}finally{RNG=keep}}

/* ❓ "Why?" cards (v2.3): pick the reason, not a number. Each wrong reason names the mix-up behind it. c: '3A' = both classes, '1B' = CHEM 1B only. */
const WHY=[
 {id:'barely',c:'3A',p:'One drop of HCl goes into a CH₃COOH / CH₃COO⁻ buffer and the pH barely moves. Why?',a:'CH₃COO⁻ turns the H₃O⁺ into CH₃COOH, a weak acid that stays mostly together',
  w:[['A buffer’s pH can never change','It does change, just a little. And once the CH₃COO⁻ is used up, the pH drops fast: a buffer has a limit (its capacity).'],['The Na⁺ cancels the Cl⁻','Na⁺ and Cl⁻ are spectators: they take no H⁺ and give no OH⁻. Neutralizing H₃O⁺ takes a base.'],['The water dilutes the HCl away','Water changes the volume, not the mol of H₃O⁺. Something has to react with it: the conjugate base.']],
  why:'CH₃COO⁻ + H₃O⁺ → CH₃COOH + H₂O. The strong acid becomes a weak acid, which barely ionizes, so [H₃O⁺] hardly changes.'},
 {id:'hclnacl',c:'3A',p:'A student mixes HCl and NaCl and calls it a buffer. Is it one?',a:'No: Cl⁻ is the conjugate base of a strong acid, so it never takes an H⁺ back',
  w:[['Yes: HCl is an acid and Cl⁻ is its conjugate base','They are a conjugate pair, but HCl is a strong acid. Its conjugate base, Cl⁻, is a spectator: it takes no H⁺, so nothing catches added acid.'],['Yes, as long as the amounts are equal','Equal amounts don’t help: Cl⁻ still takes no H⁺. A buffer needs a <b>weak</b> acid and its conjugate base.'],['No: a buffer needs a strong base in it','A buffer is a weak acid with its conjugate base (or a weak base with its conjugate acid). A strong base would just neutralize things once.']],
  why:'A buffer needs a <b>weak</b> acid and its conjugate base. Cl⁻ comes from a strong acid, so it is a spectator: added H₃O⁺ gets through and the pH drops.'},
 {id:'best7',c:'3A',p:'At what pH does a buffer work best?',a:'Near its own pKa, where [HA] and [A⁻] are about equal',
  w:[['At pH 7, because that is neutral','Every buffer has its own sweet spot, set by its pKa. Vinegar’s buffer (pKa 4.74) works best near 4.74, not 7.'],['At its equivalence point','At equivalence one part is used up, so there is nothing left to catch one kind of drop. That is the steepest part of the curve.'],['At any pH, as long as it is very concentrated','More concentration adds capacity, but outside about pKa ± 1 one part is tiny and the buffer fails fast on that side.']],
  why:'A buffer works best within about <b>±1 of its pKa</b>, where [A⁻]/[HA] is between 0.1 and 10, so both parts are there to catch acid and base.'},
 {id:'dilute',c:'3A',p:'You add water to a buffer until its volume is 10 times bigger. What happens to its pH?',a:'Almost nothing: [A⁻] and [HA] drop by the same factor, so their ratio stays the same',
  w:[['It moves to 7, because water is neutral','A strong acid alone moves toward 7 when diluted. A buffer’s pH is set by the ratio [A⁻]/[HA], and dilution does not change the ratio.'],['It goes up by 1, since the concentration is 10 times lower','That is true for a strong acid on its own. For a buffer both parts are diluted together, so the ratio, and the pH, stay put.'],['It goes down, because water adds H₃O⁺','Water adds as much OH⁻ as H₃O⁺, and only a tiny amount (10⁻⁷ M). It changes the volume, not the ratio.']],
  why:'pH = pKa + log([A⁻]/[HA]). Dilution divides both by the same number, so the ratio and the pH stay the same.'},
 {id:'nh3',c:'3A',p:'Why is NH₃ with NH₄Cl a buffer?',a:'NH₃ catches added H₃O⁺, and NH₄⁺ catches added OH⁻',
  w:[['Cl⁻ catches the added H₃O⁺','Cl⁻ is the conjugate base of a strong acid: a spectator. NH₃, a weak base, is what takes the H⁺.'],['NH₃ is a strong base','NH₃ is a weak base: it only partly reacts with water. That is why it can pair with NH₄⁺ in a buffer.'],['NH₄⁺ catches the added H₃O⁺','NH₄⁺ is an acid: it gives H⁺. It catches OH⁻ (NH₄⁺ + OH⁻ → NH₃ + H₂O).']],
  why:'A weak base and its conjugate acid: <b>NH₃ + H₃O⁺ → NH₄⁺ + H₂O</b> and <b>NH₄⁺ + OH⁻ → NH₃ + H₂O</b>. Both kinds of drop are caught.'},
 {id:'weakph',c:'3A',p:'0.10 M CH₃COOH has a higher pH than 0.10 M HCl. Why?',a:'CH₃COOH gives up only a small part of its H⁺, so less H₃O⁺ forms',
  w:[['CH₃COOH has fewer H atoms','It has more H atoms (4), but only the one on –COOH can leave, and most molecules keep it.'],['HCl is more concentrated','They are both 0.10 M. The difference is how much of each breaks apart.'],['CH₃COOH is a base','It is an acid: it gives H⁺ to water. It is a <b>weak</b> acid, so it does this only a little.']],
  why:'HCl is strong: [H₃O⁺] = 0.10 M, pH 1.00. CH₃COOH is weak: only about 1% ionizes, so [H₃O⁺] ≈ 0.0013 M and the pH is about 2.9.'},
 {id:'halfnaoh',c:'3A',p:'0.10 mol CH₃COOH is mixed with 0.050 mol NaOH. Why is the result a buffer?',a:'The NaOH turns half the acid into CH₃COO⁻, so both parts of the pair are there',
  w:[['NaOH is a buffer by itself','NaOH is a strong base. It reacts completely and is used up here.'],['It isn’t: adding a strong base ruins a buffer','A strong base can <b>make</b> a buffer: it turns some weak acid into its conjugate base. Only too much of it ruins one.'],['The water that forms is the buffer','Water forms, but it can’t hold a pH. The buffer is the CH₃COOH / CH₃COO⁻ pair.']],
  why:'CH₃COOH + OH⁻ → CH₃COO⁻ + H₂O uses all 0.050 mol OH⁻: 0.050 mol CH₃COOH is left and 0.050 mol CH₃COO⁻ formed. Equal amounts: pH = pKa = 4.74.'},
 {id:'usedup',c:'3A',p:'A buffer’s A⁻ has all been used up. What does one more drop of HCl do?',a:'It drops the pH a lot: nothing is left to catch the H₃O⁺',
  w:[['Almost nothing: the HA catches it','HA is an acid: it gives H⁺, it doesn’t take it. Only A⁻ catches H₃O⁺.'],['It raises the pH','Adding an acid never raises the pH. A buffer only makes the drop smaller, while it lasts.'],['The HA turns back into A⁻ to catch it','HA only turns into A⁻ when a base (OH⁻) takes its H⁺. Added acid can’t do that.']],
  why:'The capacity is gone. With no A⁻ left, the H₃O⁺ stays in the water and the pH falls fast, like in unbuffered water.'},
 {id:'double',c:'1B',p:'You double both [HA] and [A⁻] in a buffer. What changes?',a:'It can take twice as much acid or base, but its pH stays the same',
  w:[['The pH doubles','pH depends on the <b>ratio</b> [A⁻]/[HA]. Doubling both leaves the ratio, and the pH, the same.'],['The pH goes up by log 2','That would happen if only [A⁻] doubled. Both doubled, so log(2/2) = log 1 = 0 change.'],['Nothing at all','The pH stays, but the <b>capacity</b> doubles: there is twice as much of each part to catch drops.']],
  why:'pH = pKa + log(2[A⁻]/2[HA]) = the same pH. Twice the mol on each side = twice the <b>capacity</b>.'},
 {id:'halfpka',c:'1B',p:'Why is pH = pKa at the half-way point of a weak acid titration?',a:'Half the HA has become A⁻, so [A⁻]/[HA] = 1 and log 1 = 0',
  w:[['Half-way is always pH 7','pH 7 is not special here. Half-way sits in the buffer region, at the acid’s own pKa (4.74 for acetic acid).'],['The acid is half as strong there','Ka does not change during a titration. Only the amounts of HA and A⁻ change.'],['pH = pKa only at the equivalence point','At equivalence all the HA is gone, so the pH is set by A⁻ alone. pH = pKa needs equal HA and A⁻: half-way.']],
  why:'pH = pKa + log([A⁻]/[HA]). At half-way, [A⁻] = [HA], so pH = pKa + log 1 = <b>pKa</b>. That is how a titration measures a pKa.'},
 {id:'eqabove7',c:'1B',p:'Why is the pH above 7 at the equivalence point of CH₃COOH + NaOH?',a:'Only CH₃COO⁻ is left, and it is a weak base',
  w:[['Extra NaOH is left over','At equivalence the mol of NaOH equal the mol of acid: none is left over yet. Past equivalence, there is.'],['The Na⁺ makes it basic','Na⁺ is a spectator: it takes no H⁺ and gives no OH⁻.'],['It isn’t: equivalence is always 7.00','Only strong acid + strong base gives 7.00. A weak acid leaves its conjugate base behind, which makes the solution basic.']],
  why:'All the CH₃COOH has become CH₃COO⁻. It takes H⁺ from water: CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻, so the pH is <b>above 7</b> (about 8.7).'},
 {id:'blood',c:'1B',p:'Acid from exercise gets into your blood, but the pH barely falls. Why?',a:'HCO₃⁻ catches the H⁺ to make H₂CO₃, and the lungs breathe out the CO₂',
  w:[['Blood has no H⁺ to start with','Blood at pH 7.40 has [H⁺] = 4.0 × 10⁻⁸ M. The buffer keeps that number from changing much.'],['The H₂CO₃ catches the H⁺','H₂CO₃ is the acid of the pair: it gives H⁺. HCO₃⁻ is the part that catches it.'],['The extra H⁺ makes the blood neutral','Blood is slightly basic (7.35–7.45). Added H⁺ would push it toward acidosis if nothing caught it.']],
  why:'H⁺ + HCO₃⁻ → H₂CO₃ → CO₂ + H₂O. The buffer turns a strong change into a small one, and breathing removes the CO₂.'}];
function cardWhy(c,id){const pool=WHY.filter(x=>c==='1B'||x.c==='3A'),W=pool.find(x=>x.id===id)||pick(pool);
 return mc({kind:'why',topic:'Why? (buffer ideas)',prompt:`❓ ${W.p}`,answer:W.a,wrong:W.w,whyId:W.id,hint:'Think about what each part of the buffer does: which one catches H₃O⁺, which one catches OH⁻.',why:W.why,method:'acid.buffer',video:'buffer'})}

/* 🌊 Field Cases (v2.3): buffers outside the lab. Read the case (3 cards), then hold that real system's pH.
   Each case's beaker is a real pair: pKa near the band, and about 8–12 leaks break it. */
const phOf=h=>Number((-Math.log10(h)).toFixed(2));
const FIELD_CASES=[
 {id:'ocean',t:'Ocean acidification',icon:'🌊',pair:'carbonic',beaker:{type:'hh',pair:'carbonic',ha:20,a:1080,u:2e-5,V:0.1},band:[7.95,8.25],push:'H',
  who:'The ocean soaks up about a quarter of the CO₂ we put in the air. Seawater is buffered by carbonic acid and bicarbonate: CO₂ + H₂O ⇌ H₂CO₃ ⇌ H⁺ + HCO₃⁻.',
  goal:'Hold seawater at pH 7.95–8.25 while more CO₂ dissolves (H₃O⁺ keeps coming).',lesson:'The ocean’s HCO₃⁻ catches the H⁺ from CO₂, so the pH falls slowly. It still fell from about 8.2 to 8.1 since the 1800s, and the H⁺ also eats the CO₃²⁻ that shells are made of.',
  cards:c=>{const shell=mc({kind:'field',topic:'Field: ocean shells',prompt:'🌊 Corals and clams build shells from CaCO₃, which needs CO₃²⁻. How does extra H⁺ in the ocean hurt them?',answer:'It turns CO₃²⁻ into HCO₃⁻, so less CO₃²⁻ is left for shells',
    wrong:[['It turns HCO₃⁻ into CO₃²⁻','That takes H⁺ <b>away</b>. Extra H⁺ goes the other way: H⁺ + CO₃²⁻ → HCO₃⁻.'],['H⁺ makes the water too cold for shells','The problem is chemical, not temperature: H⁺ uses up carbonate ions.'],['It doesn’t: shells are made of CO₂','Shells are CaCO₃, made from Ca²⁺ and CO₃²⁻. The CO₃²⁻ is what the extra H⁺ takes.']],
    hint:'CO₃²⁻ is a base. What does a base do with H⁺?',why:'CO₃²⁻ + H⁺ → HCO₃⁻. Each H⁺ the ocean takes in uses up a carbonate ion, so shells are harder to build and can even dissolve.',method:'acid.conj',video:'buffer'});
   if(c!=='1B')return [mc({kind:'field',topic:'Field: CO₂ and pH',prompt:'🌊 More CO₂ dissolves in the ocean: CO₂ + H₂O ⇌ H₂CO₃ ⇌ H⁺ + HCO₃⁻. What happens to the pH?',answer:'It goes down: the equilibrium shifts right and makes more H⁺',
     wrong:[['It goes up: CO₂ is a base','CO₂ makes carbonic acid in water. It is an acid, so it lowers the pH.'],['It stays the same: the ocean is too big to change','The buffer slows the change, but the ocean’s pH has already dropped from about 8.2 to 8.1.'],['It goes down because CO₂ is a strong acid','The pH does go down, but H₂CO₃ is a <b>weak</b> acid: most of it stays together.']],
     hint:'Adding a reactant shifts an equilibrium to the right (Le Chatelier).',why:'More CO₂ pushes the equilibrium <b>right</b>: more H₂CO₃, then more H⁺. More H⁺ means a <b>lower</b> pH.',method:'eq.shift',video:'buffer'}),
    {kind:'field',type:'num',topic:'Field: seawater pH',prompt:'🌊 A seawater sample has [H₃O⁺] = 7.9 × 10⁻⁹ M. What is its pH?',num:phOf(7.9e-9),dp:2,tol:0.015,hint:'pH = −log[H₃O⁺]. Two sig figs in the concentration → two decimal places in the pH.',why:'pH = −log(7.9 × 10⁻⁹) = <b>8.10</b>. Slightly basic, like most seawater today.',method:'acid.pH',video:'ph'},shell];
   return [{kind:'field',type:'num',topic:'Field: what a 0.1 pH drop means',prompt:'🌊 Ocean pH fell from about <b>8.20</b> to <b>8.10</b>. By what percent did [H₃O⁺] go up? (2 sig figs)',num:26,sf:2,tol:0.03,unit:'%',
     hint:'[H₃O⁺] = 10<sup>−pH</sup>. Divide the new [H₃O⁺] by the old one: 10<sup>−8.10</sup> / 10<sup>−8.20</sup> = 10<sup>0.10</sup>.',why:'10<sup>−8.10</sup> / 10<sup>−8.20</sup> = 10<sup>0.10</sup> = 1.26, so [H₃O⁺] went up by <b>26%</b>. A small change in pH is a big change in H₃O⁺, because the pH scale is a log scale.',method:'acid.pH',video:'ph'},
    {kind:'field',type:'num',topic:'Field: seawater buffer ratio',prompt:'🌊 Using pKa 6.37 for H₂CO₃ / HCO₃⁻, what ratio [HCO₃⁻]/[H₂CO₃] gives seawater’s pH of 8.10? (2 sig figs)',num:10**(8.10-6.37),sf:2,tol:0.03,hint:'pH = pKa + log(base/acid), so the ratio is 10<sup>(pH − pKa)</sup>.',
     why:'ratio = 10<sup>(8.10 − 6.37)</sup> = 10<sup>1.73</sup> = <b>54</b>. Seawater holds far more HCO₃⁻ than H₂CO₃, so it handles added acid (CO₂) much better than added base.',method:'acid.buffer',video:'buffer'},shell]}},
 {id:'pool',t:'Swimming pool',icon:'🏊',pair:'hypo',beaker:{type:'hh',pair:'hypo',ha:22,a:18,u:1e-4,V:0.1},band:[7.20,7.80],push:'O',
  who:'Pool chlorine is HClO (hypochlorous acid) and ClO⁻ (hypochlorite), a weak acid and its conjugate base. HClO kills germs far better than ClO⁻, so pools are kept at pH 7.2–7.8.',
  goal:'Hold the pool at pH 7.20–7.80. Fresh bleach (NaClO) and splashing push it up (OH⁻ keeps coming).',lesson:'HClO / ClO⁻ (pKa 7.54) holds a pool near 7.5. Above about 7.8 most of the chlorine is ClO⁻, the weaker sanitizer, so pool owners add acid to bring the pH back down.',
  cards:c=>{const fix=mc({kind:'field',topic:'Field: fixing a pool',prompt:'🏊 The test kit reads pH <b>8.2</b>, above the 7.2–7.8 range. What should go in the pool?',answer:'An acid, like sodium bisulfate or dilute HCl',
    wrong:[['A base, like soda ash (Na₂CO₃)','A base raises the pH. 8.2 is already too high.'],['More water, to dilute it to 7','Diluting a buffered pool barely moves its pH: the HClO / ClO⁻ ratio stays the same.'],['Table salt (NaCl)','Na⁺ and Cl⁻ are spectators: they don’t change the pH.']],
    hint:'Too high a pH needs something that lowers it.',why:'pH 8.2 is too basic: add <b>acid</b>. H₃O⁺ + ClO⁻ → HClO + H₂O turns ClO⁻ back into HClO, the form that kills germs.',method:'acid.buffer',video:'buffer'});
   if(c!=='1B')return [mc({kind:'field',topic:'Field: pool chlorine pair',prompt:'🏊 In the pair HClO / ClO⁻, which one catches added OH⁻?',answer:'HClO, the weak acid',
     wrong:[['ClO⁻, the conjugate base','ClO⁻ is a base: it catches H₃O⁺, not OH⁻.'],['Na⁺ from the bleach','Na⁺ is a spectator ion.'],['Cl⁻','Cl⁻ is not part of this pair, and it is a spectator anyway.']],
     hint:'An acid gives H⁺, so it can cancel OH⁻.',why:'<b>HClO + OH⁻ → ClO⁻ + H₂O</b>. The weak acid catches the base.',method:'acid.conj',video:'buffer'}),
    {kind:'field',type:'num',topic:'Field: pool pH from [OH⁻]',prompt:'🏊 Pool water has [OH⁻] = 3.2 × 10⁻⁷ M. What is its pH?',num:Number((14-Number((-Math.log10(3.2e-7)).toFixed(2))).toFixed(2)),poh:phOf(3.2e-7),dp:2,tol:0.015,hint:'pOH = −log[OH⁻], then pH = 14.00 − pOH.',
     why:`pOH = −log(3.2 × 10⁻⁷) = ${phOf(3.2e-7).toFixed(2)}<br>pH = 14.00 − ${phOf(3.2e-7).toFixed(2)} = <b>${(14-phOf(3.2e-7)).toFixed(2)}</b>: inside the 7.2–7.8 range.`,method:'acid.pH',video:'ph'},fix];
   const r=10**(7.80-7.54);return [{kind:'field',type:'num',topic:'Field: pool ratio',prompt:'🏊 HClO has pKa 7.54. At pH <b>7.80</b>, what is the ratio [ClO⁻]/[HClO]? (2 sig figs)',num:r,sf:2,tol:0.03,hint:'ratio = 10<sup>(pH − pKa)</sup>.',why:`ratio = 10<sup>(7.80 − 7.54)</sup> = 10<sup>0.26</sup> = <b>1.8</b>. More ClO⁻ than HClO already.`,method:'acid.buffer',video:'buffer'},
    {kind:'field',type:'num',topic:'Field: how much is HClO',prompt:`🏊 At pH 7.80 the ratio [ClO⁻]/[HClO] is 1.8. What <b>percent</b> of the pool’s chlorine is HClO, the germ-killing form? (2 sig figs)`,num:100/(1+1.8),sf:2,tol:0.03,unit:'%',hint:'For every 1 HClO there are 1.8 ClO⁻. HClO is 1 part out of 1 + 1.8.',
     why:`HClO = 1 / (1 + 1.8) = 0.357 → <b>36%</b>. At pH 7.5 it would be about half. That is why a pool above 7.8 needs acid.`,method:'acid.buffer',video:'buffer'},fix]}},
 {id:'pickle',t:'Safe pickles',icon:'🥒',pair:'acetic',beaker:{type:'hh',pair:'acetic',ha:40,a:9,u:1e-4,V:0.1},band:[3.60,4.60],push:'O',
  who:'Home-canned pickles must stay at pH 4.6 or lower: below that, the bacteria that make botulism toxin can’t grow. The vinegar in the brine is a CH₃COOH / CH₃COO⁻ buffer.',
  goal:'Keep the brine at pH 3.60–4.60. The cucumbers are low in acid, so they push the pH up (OH⁻ keeps coming).',lesson:'The CH₃COOH in vinegar catches the base from the vegetables, keeping the brine under pH 4.6. That is why canning recipes never cut the vinegar.',
  cards:c=>{const who=mc({kind:'field',topic:'Field: what holds the brine',prompt:'🥒 The vegetables push the brine toward a higher pH. Which part of the vinegar buffer stops that?',answer:'CH₃COOH, which catches OH⁻',
    wrong:[['CH₃COO⁻, which catches OH⁻','CH₃COO⁻ is a base: it catches H₃O⁺, not OH⁻.'],['The salt (NaCl) in the brine','Na⁺ and Cl⁻ are spectators.'],['The water in the brine','Water doesn’t hold a pH: it only changes the volume.']],
    hint:'Something that pushes the pH up acts like a base. What catches a base?',why:'<b>CH₃COOH + OH⁻ → CH₃COO⁻ + H₂O</b>. The weak acid catches it.',method:'acid.conj',video:'buffer'});
   if(c!=='1B')return [mc({kind:'field',topic:'Field: safe or not',prompt:'🥒 Two jars of pickles: jar A is pH 3.9, jar B is pH 5.1. Which is safe to store on a shelf?',answer:'Jar A (pH 3.9)',
     wrong:[['Jar B (pH 5.1)','5.1 is above 4.6: not acidic enough to stop botulism bacteria.'],['Both: pickles are always safe','Only if the pH is 4.6 or lower. Too little vinegar leaves the jar unsafe.'],['Neither: safe food must be pH 7','Neutral food is <b>less</b> safe here. The acid is what protects pickles.']],
     hint:'Safe means pH 4.6 or lower: more acidic.',why:'pH 3.9 is below 4.6: acidic enough. Jar B is not.',method:'acid.pH',video:'ph'}),
    {kind:'field',type:'num',topic:'Field: brine pH',prompt:'🥒 A brine has [H₃O⁺] = 1.3 × 10⁻⁴ M. What is its pH?',num:phOf(1.3e-4),dp:2,tol:0.015,hint:'pH = −log[H₃O⁺].',why:`pH = −log(1.3 × 10⁻⁴) = <b>${phOf(1.3e-4).toFixed(2)}</b>: under 4.6, so it is safe.`,method:'acid.pH',video:'ph'},who];
   return [{kind:'field',type:'num',topic:'Field: brine pH (Henderson–Hasselbalch)',prompt:'🥒 A brine is 0.40 M CH₃COOH and 0.10 M CH₃COO⁻ (pKa 4.74). What is its pH?',num:Number((4.74+Math.log10(0.25)).toFixed(2)),dp:2,tol:0.015,hint:'pH = pKa + log([A⁻]/[HA]), base over acid.',
     why:`pH = 4.74 + log(0.10 / 0.40) = 4.74 − 0.60 = <b>${(4.74+Math.log10(0.25)).toFixed(2)}</b>: safe.`,method:'acid.buffer',video:'buffer'},
    {kind:'field',type:'num',topic:'Field: brine ratio',prompt:'🥒 What ratio [CH₃COO⁻]/[CH₃COOH] gives a brine of pH 4.20? (pKa 4.74, 2 sig figs)',num:10**(4.20-4.74),sf:2,tol:0.03,hint:'ratio = 10<sup>(pH − pKa)</sup>.',why:'ratio = 10<sup>(4.20 − 4.74)</sup> = 10<sup>−0.54</sup> = <b>0.29</b>: about 3.5 times as much acid as acetate.',method:'acid.buffer',video:'buffer'},who]}},
 {id:'cells',t:'Keeping cells alive (PBS)',icon:'🧫',pair:'phos',beaker:{type:'hh',pair:'phos',ha:30,a:52,u:1e-4,V:0.1},band:[7.20,7.60],push:'H',
  who:'Biology labs rinse living cells in PBS, phosphate-buffered saline, at pH 7.4. Working cells make lactic acid, which would kill them if the pH dropped.',
  goal:'Hold the PBS at pH 7.20–7.60 while the cells release acid (H₃O⁺ keeps coming).',lesson:'H₂PO₄⁻ / HPO₄²⁻ (pKa 7.21) is the buffer inside your own cells too. HPO₄²⁻ caught the acid the cells made.',
  cards:c=>{const pickP=mc({kind:'field',topic:'Field: pick the buffer',prompt:'🧫 Which pair would you use to hold cells at pH 7.4?',answer:'H₂PO₄⁻ / HPO₄²⁻ (pKa 7.21)',
    wrong:[['CH₃COOH / CH₃COO⁻ (pKa 4.74)','4.74 is far more than 1 unit from 7.4: one part would be almost gone.'],['NH₄⁺ / NH₃ (pKa 9.26)','9.26 is almost 2 units away from 7.4, and ammonia is toxic to cells.'],['HCl / Cl⁻','HCl is a strong acid: Cl⁻ takes no H⁺, so this is not a buffer.']],
    hint:'Pick the pKa closest to 7.4.',why:'pKa 7.21 is within 0.2 of 7.4, so both parts are present: <b>phosphate</b>.',method:'acid.buffer',video:'buffer'});
   const catchP=mc({kind:'field',topic:'Field: what catches lactic acid',prompt:'🧫 The cells release lactic acid (H⁺). Which part of the phosphate buffer catches it?',answer:'HPO₄²⁻',
    wrong:[['H₂PO₄⁻','H₂PO₄⁻ is the acid of the pair: it catches OH⁻, not H⁺.'],['Na⁺ from the salt','Na⁺ is a spectator.'],['Cl⁻ from the saline','Cl⁻ is a spectator: its acid, HCl, is strong.']],
    hint:'The base of the pair catches acid.',why:'<b>HPO₄²⁻ + H⁺ → H₂PO₄⁻</b>. The base of the pair catches the acid.',method:'acid.conj',video:'buffer'});
   if(c!=='1B')return [pickP,catchP,{kind:'field',type:'num',topic:'Field: PBS pH',prompt:'🧫 A PBS sample has [H₃O⁺] = 4.0 × 10⁻⁸ M. What is its pH?',num:phOf(4.0e-8),dp:2,tol:0.015,hint:'pH = −log[H₃O⁺].',why:`pH = −log(4.0 × 10⁻⁸) = <b>${phOf(4.0e-8).toFixed(2)}</b>.`,method:'acid.pH',video:'ph'}];
   return [pickP,{kind:'field',type:'num',topic:'Field: PBS ratio',prompt:'🧫 With pKa 7.21, what ratio [HPO₄²⁻]/[H₂PO₄⁻] gives pH 7.40? (2 sig figs)',num:10**(7.40-7.21),sf:2,tol:0.03,hint:'ratio = 10<sup>(pH − pKa)</sup>.',why:'ratio = 10<sup>(7.40 − 7.21)</sup> = 10<sup>0.19</sup> = <b>1.5</b>.',method:'acid.buffer',video:'buffer'},catchP]}},
 {id:'tank',t:'Fish tank',icon:'🐠',pair:'carbonic',beaker:{type:'hh',pair:'carbonic',ha:10,a:68,u:1e-4,V:0.1},band:[6.80,7.60],push:'H',
  who:'In a fish tank, bacteria turn fish waste (ammonia) into nitric acid, so the water slowly turns acidic. Fish keepers add baking soda, NaHCO₃: the HCO₃⁻ buffers the tank.',
  goal:'Hold the tank at pH 6.80–7.60 while the bacteria make acid (H₃O⁺ keeps coming).',lesson:'HCO₃⁻ from baking soda catches the acid: HCO₃⁻ + H⁺ → H₂CO₃ → CO₂ + H₂O. When the HCO₃⁻ runs out, the tank’s pH crashes, so keepers test it every week.',
  cards:c=>{const soda=mc({kind:'field',topic:'Field: what buffers the tank',prompt:'🐠 Which kitchen chemical raises a fish tank’s buffer against acid?',answer:'Baking soda, NaHCO₃',
    wrong:[['Vinegar, CH₃COOH','Vinegar is an acid: it adds H⁺, the problem itself.'],['Table salt, NaCl','Na⁺ and Cl⁻ are spectators: they take no H⁺.'],['Sugar','Sugar’s –OH groups are covalent: it is neither an acid nor a base.']],
    hint:'You need a weak base that takes H⁺.',why:'NaHCO₃ gives <b>HCO₃⁻</b>, a weak base: HCO₃⁻ + H⁺ → H₂CO₃. It catches the acid.',method:'acid.conj',video:'buffer'});
   if(c!=='1B')return [soda,mc({kind:'field',topic:'Field: nitric acid in the tank',prompt:'🐠 The bacteria make nitric acid, HNO₃. Which ion from it does the tank’s buffer have to catch?',answer:'H₃O⁺',
     wrong:[['NO₃⁻','NO₃⁻ is the anion of a strong acid: a spectator. It doesn’t change the pH.'],['OH⁻','HNO₃ is an acid: it makes H₃O⁺, not OH⁻.'],['Nothing: HNO₃ is a weak acid','HNO₃ is on the strong-acid list: it ionizes 100%.']],
     hint:'HNO₃ is a strong acid: HNO₃ + H₂O → H₃O⁺ + NO₃⁻.',why:'HNO₃ breaks apart 100% into <b>H₃O⁺</b> and NO₃⁻. NO₃⁻ is a spectator; the H₃O⁺ is what HCO₃⁻ catches.',method:'acid.strong',video:'strength'}),
    {kind:'field',type:'num',topic:'Field: tank pH',prompt:'🐠 The tank water has [H₃O⁺] = 6.3 × 10⁻⁸ M. What is its pH?',num:phOf(6.3e-8),dp:2,tol:0.015,hint:'pH = −log[H₃O⁺].',why:`pH = −log(6.3 × 10⁻⁸) = <b>${phOf(6.3e-8).toFixed(2)}</b>: good for most freshwater fish.`,method:'acid.pH',video:'ph'}];
   return [soda,{kind:'field',type:'num',topic:'Field: tank pH (Henderson–Hasselbalch)',prompt:'🐠 The tank has 2.4 mmol/L HCO₃⁻ and 0.30 mmol/L H₂CO₃ (pKa 6.37). What is its pH?',num:Number((6.37+Math.log10(8)).toFixed(2)),dp:2,tol:0.015,hint:'pH = pKa + log([HCO₃⁻]/[H₂CO₃]).',why:`pH = 6.37 + log(2.4 / 0.30) = 6.37 + log 8 = <b>${(6.37+Math.log10(8)).toFixed(2)}</b>.`,method:'acid.buffer',video:'buffer'},
    mc({kind:'field',topic:'Field: tank capacity',prompt:'🐠 A 100 L tank has 2.4 mmol/L HCO₃⁻, so 240 mmol in all. Over a month the bacteria make 300 mmol of H⁺. What happens if no baking soda is added?',answer:'The HCO₃⁻ runs out and the pH crashes',
     wrong:[['The pH holds: buffers never fail','A buffer can only take as much H⁺ as it has HCO₃⁻: 240 mmol here. 300 mmol is more than that.'],['The pH goes up','Added acid never raises the pH.'],['The H₂CO₃ catches the extra H⁺','H₂CO₃ is the acid of the pair: it gives H⁺, it doesn’t take it.']],
     hint:'Compare the mmol of H⁺ coming in with the mmol of HCO₃⁻ there to catch it.',why:'240 mmol HCO₃⁻ catches 240 mmol H⁺. The other <b>60 mmol</b> has nothing to catch it, so the pH drops fast: the buffer’s capacity is gone.',method:'acid.buffer',video:'buffer'})]}}];
const FIELD={};FIELD_CASES.forEach(F=>FIELD[F.id]=F);
function fieldSteps(c,id){const F=FIELD[id]||pick(FIELD_CASES);return F.cards(c)}
function cardField(c,id){const s=fieldSteps(c,id);return pick(s)}
function fieldLevels(c){return FIELD_CASES.map((F,i)=>{const acid=F.push==='H',w=i%2?[acid?'H5O1':'O5H1',acid?'H7O2':'O7H2',acid?'H8O2':'O8H2']:[acid?'H6O1':'O6H1',acid?'H8O2':'O8H2'];
 return {id:'fc-'+F.id,t:F.t,field:F.id,course:c,learn:false,waves:w,builds:2,perWave:1,speed:44,gap:.9,blasts:0,blastN:6,card:'pick',gate:[],star3:2,refill:false,kinds:['acid','base','pair'],beaker:F.beaker,band:F.band,
  tip:`${F.icon} ${F.goal}`}})}

/* ✏️ Sketch it first (v2.3): before a Titration Run the student drags 4 points (start, half-way, equivalence, past it) to predict the curve.
   Graded after the run, against the real curve, with a reason for each point. */
const SK_PTS=[['start','Start'],['half','Half-way'],['eq','Equivalence'],['past','Past it']];
function skTruth(T){const B=titrBeaker(T),N=T.N,s=T.kind==='wb'?-1:1;return [0,N/2,N,1.5*N].map(k=>Number(phAfter(B,s*k).toFixed(2)))}
function skGrade(T,g){const tr=skTruth(T),wb=T.kind==='wb',p=PAIR[T.pid],TOL=[0.8,0.8,1.0,1.0];
 return SK_PTS.map(([k,l],i)=>{const v=g[i],t=tr[i],seven=k==='eq'&&(wb?v>=6.7:v<=7.3),ok=Math.abs(v-t)<=TOL[i]&&!seven,lo=v<t;   /* 7 at equivalence is the classic slip: never "close" */let why;
  if(ok)why=`Close: the real curve read ${t.toFixed(2)}.`;
  else if(k==='start')why=wb?(lo?`A weak base starts basic, about ${t.toFixed(2)}: it is a base before any HCl goes in.`:`Too high: that is how a strong base starts. A weak base only partly reacts with water: about ${t.toFixed(2)}.`)
   :(lo?`Too low: that is how a strong acid starts (pH about 1). A weak acid only partly ionizes: about ${t.toFixed(2)}.`:`Too high: before any NaOH it is still an acid, so it starts well below 7, about ${t.toFixed(2)}.`);
  else if(k==='half')why=`At half-way, [${wb?'B':'A⁻'}] = [${wb?'BH⁺':'HA'}], so pH = pKa${wb?' of BH⁺':''}: ${t.toFixed(2)} here (${p.acid}). It sits in the flat buffer region.`;
  else if(k==='eq')why=wb?(v>=6.7?`Equivalence is not 7 here: only ${p.acid} is left, a weak acid, so the pH is <b>below</b> 7 (about ${t.toFixed(2)}).`:`Too low: the drop passes through about ${t.toFixed(2)}. It levels off lower only after equivalence.`)
   :(v<=7.3?`Equivalence is not 7 here: only ${p.base} is left, a weak base, so the pH is <b>above</b> 7 (about ${t.toFixed(2)}).`:`Too high: the jump passes through about ${t.toFixed(2)}. It levels off higher only after equivalence.`);
  else why=wb?`Past equivalence, extra HCl sets the pH: it levels off low, about ${t.toFixed(2)}.`:`Past equivalence, extra NaOH sets the pH: it levels off high, about ${t.toFixed(2)}.`;
  return {k,l,v,t,ok,why}})}

/* 🎓 Final Exam (v2.2): 15 timed questions, ACS style (four choices). Typed cards turn into choices whose wrong answers are the usual slips. */
const FINAL_POOL={'3A':['acid','base','pair','sa','sb','neut','ph','ph','ph','dil','ind','bench','abg','why','field'],'1B':['pka','ratio','hh','hh','cap','pair','ice','ice','eqpt','field','ind','bench','dil','abg','why']},FINAL_SEC=90;
const AREAS=[{t:'Acids, bases and buffer pairs',k:['acid','base','pair','sa','sb'],go:{'3A':['learn','l-pair'],'1B':['learn','b-pka']}},{t:'pH math',k:['ph','neut'],go:{'3A':['learn','l-lab'],'1B':['learn','b-ratio']}},
 {t:'Henderson–Hasselbalch',k:['hh','hhAdd','ratio','pka'],go:{'3A':['learn','l-pair'],'1B':['learn','b-ratio']}},{t:'Buffer capacity and dilution',k:['cap','dil'],go:{'3A':['learn','l-cap'],'1B':['learn','b-cap']}},
 {t:'Equilibrium pH, titrations and indicators',k:['ice','eqpt','ind','titr'],go:{'3A':['lab'],'1B':['learn','b-titr']}},{t:'Making a buffer',k:['bench'],go:{'3A':['lab'],'1B':['learn','b-spec']}},
 {t:'Blood gases',k:['abg'],go:{'3A':['er','er-copd'],'1B':['er','er-copd']}},{t:'Buffer ideas (Why?)',k:['why'],go:{'3A':['learn','l-beaker'],'1B':['learn','b-cap']}},{t:'Buffers in the real world',k:['field'],go:{'3A':['field','fc-ocean'],'1B':['field','fc-ocean']}}];
const areaOf=k=>AREAS.find(a=>a.k.includes(k==='hhAdd'?'hh':k))||AREAS[0];
function numTxt(v,q){let s;if(q.dp!=null)s=v.toFixed(q.dp);else{const sf=q.sf||3,a=Math.abs(v);if(v!==0&&(a<1e-3||a>=1000)){const e=Math.floor(Math.log10(a)+1e-9);s=(v/10**e).toFixed(sf-1)+' × 10'+supN(e)}else s=v.toPrecision(sf)}return s+(q.unit?' '+q.unit:'')}
/* one Final Exam card: four choices (a few cards have three: draw again) */
function finalCard(k,c){let q;for(let t=0;t<12;t++){q=toMC(cardFor(k,c,{exact:1}));if(q.options.length>=4)break}return q}
function toMC(q){if(!q||q.type==='mc')return q;const v=q.num,ans=numTxt(v,q),c=[],pHish=q.dp!=null&&/pH|pKa|pKb/.test(q.topic+q.prompt);
 const add=(x,r)=>{if(x==null||!Number.isFinite(x)||(pHish&&(x<0||x>14))||(q.dp==null&&x<=0))return;c.push([numTxt(x,q),r])};
 if(q.poh!=null)add(q.poh,'That’s the pOH. Then pH = 14.00 − pOH.');
 if(q.strongPH!=null)add(q.strongPH,'That treats it as a strong acid or base that ionizes 100%. Only a small part ionizes: use K and an ICE table.');
 if(q.halfPH!=null)add(q.halfPH,'That’s the pH at half-way, where pH = pKa. At equivalence all of it has reacted.');
 if(q.seven)add(7,'Only a strong acid + strong base gives 7 at equivalence. Here the conjugate is left, and it is not neutral.');
 if(q.alsoPKa!=null)add(q.alsoPKa,'That’s the pKa of BH⁺. pKb = 14.00 − pKa.');
 if(q.abgNo!=null)add(q.abgNo,'That uses PaCO₂ itself. First multiply it by 0.0301 to get [H₂CO₃] in mmol/L.');
 if(q.kind==='ratio'&&v)add(1/v,'That’s [acid]/[base], upside down. The log term is [base]/[acid].');
 if((q.kind==='hh'||q.kind==='hhAdd')&&q.pair&&PAIR[q.pair])add(2*pKa2(PAIR[q.pair])-v,'The log term is upside down: use log(base / acid).');
 if(q.kind==='hhAdd'&&q.pair&&q.a!=null&&q.b!=null)add(HH(pKa2(PAIR[q.pair]),q.b,q.a),'That’s the pH before the leak. Do the reaction first, then Henderson–Hasselbalch.');
 if(q.kind==='ph'&&q.dp!=null)add(14-v,'That mixes up pH and pOH: pH + pOH = 14.00.');
 if(q.dp!=null){for(const d of [1,-1,0.30,-0.30])add(v+d,Math.abs(d)===1?'Off by a whole pH unit: that is a factor of 10 in concentration. Check the exponent.':'Off by 0.30: that is a factor of 2. Check the mmol or the ratio.')}
 else for(const f of [10,0.1,2,0.5])add(v*f,f===10||f===0.1?'Off by a factor of 10: check the exponent.':'Off by a factor of 2: check the mole ratio or the volume.');
 const seen=new Set([ans]),wrong=[];for(const [x,r] of c){if(wrong.length>=3)break;if(seen.has(x))continue;seen.add(x);wrong.push([x,r])}
 return Object.assign(mc({kind:q.kind,topic:q.topic,prompt:q.prompt,answer:ans,wrong,hint:q.hint,why:q.why,method:q.method,video:q.video}),{pair:q.pair,fromNum:true})}

/* ---------------- the board: glass tubing from the top-left down to the beaker ---------------- */
const BW=360,BH=560;
const PATH=[[-24,62],[300,62],[300,170],[60,170],[60,282],[300,282],[300,392],[180,392],[180,452]];
const SEG=[];let PLEN=0;for(let i=1;i<PATH.length;i++){const [x0,y0]=PATH[i-1],[x1,y1]=PATH[i],l=Math.hypot(x1-x0,y1-y0);SEG.push([x0,y0,x1,y1,PLEN,l]);PLEN+=l}
function posAt(d){for(const [x0,y0,x1,y1,s,l] of SEG){if(d<=s+l){const t=(d-s)/l;return [x0+(x1-x0)*t,y0+(y1-y0)*t]}}const [x,y]=PATH[PATH.length-1];return [x,y]}
const PADS=[[180,116],[96,116],[264,116],[180,226],[96,226],[264,226],[180,336],[96,336],[268,452]];
const RANGE=78,RATE=0.42,CAP={acid:5,base:5,pair:6};
/* credits (long levels and Endless): +1 per catch (+2 for a boss chip), +5 per wave cleared, +5 more for a wave with no leaks.
   Spend them on a build, a refill, or an upgrade: more mol of HA and A⁻ at the same ratio = more capacity, same pH. */
const SHOP={build:12,refill:5,up:[15,30],max:2};
/* how much of the tube each pad can reach (used for hints and by the check bot) */
const PAD_COVER=PADS.map(([px,py])=>{let n=0;for(let d=0;d<PLEN;d+=4){const [x,y]=posAt(d);if(Math.hypot(x-px,y-py)<=RANGE)n++}return n});

/* ---------------- levels ----------------
   waves: 'O6' = six OH⁻, 'H4O4' = mixed, 'S' = spectator Na⁺/Cl⁻ (harmless). builds: towers at the start; perWave: +builds after each wave.
   kinds: towers allowed. card: 'pick' (the tower’s own question), 'ph' or 'hh' (a Lab check earns the tower).
   beaker: {type:'water'} (3A) | {type:'buf',pair,ha,a} (3A, units) | {type:'hh',pair,target,total} (1B: the student picks and sets it).
   u = mol per creature, V = L. band = pH range that must hold. gate = Lab check before these waves (by number). star3 = most leaks for ★★★. */
const W3={type:'water',u:1e-8,V:0.1};
const LEVELS={
 '3A':{
  learn:[
   {id:'l-acid',t:'Acid towers catch OH⁻',waves:['O5'],builds:1,perWave:0,kinds:['acid'],speed:40,intro:'OH⁻ makes the beaker basic. A <b>weak acid</b> hands its H⁺ to OH⁻: HA + OH⁻ → A⁻ + H₂O. Tap a glowing pad and answer to build an 🟠 acid tower.',method:'acid.strong',video:'strength'},
   {id:'l-base',t:'Base towers catch H₃O⁺',waves:['H5'],builds:1,perWave:0,kinds:['base'],speed:40,intro:'H₃O⁺ makes the beaker acidic. The <b>conjugate base</b> of a weak acid grabs it: A⁻ + H₃O⁺ → HA + H₂O. Not every anion can: Cl⁻ from HCl is too weak.',method:'acid.conj',video:'conj'},
   {id:'l-blast',t:'Strong is a blast',waves:['O6'],builds:0,perWave:0,kinds:[],blasts:1,blastN:6,speed:36,intro:'A strong acid is all H₃O⁺. A 💥 blast of 6 H₃O⁺ cancels up to 6 OH⁻ on the tube. Wait until all 6 OH⁻ are out, then blast. Too early, and the extra H₃O⁺ falls into the beaker: you overshoot.',method:'acid.reactions',video:'stoich'},
   {id:'l-weak',t:'Weak acids barely bite',waves:['W8','H3W6'],builds:1,perWave:1,kinds:['base'],intro:'The pale creatures are <b>CH₃COOH</b>, a weak acid. Only a small part of it ionizes, so each one moves the pH far less than an H₃O⁺ from a strong acid. In this game one counts as <b>¼ of an H₃O⁺</b>. Watch the beaker as they fall in.',method:'acid.strong',video:'strength'},
   {id:'l-nh3',t:'Weak bases barely bite',waves:['B8','O3B6'],builds:1,perWave:1,kinds:['acid'],intro:'The pale blue creatures are <b>NH₃</b>, a weak base. NH₃ + H₂O ⇌ NH₄⁺ + OH⁻ goes only a little way, so each one moves the pH far less than an OH⁻ from NaOH. In this game one counts as <b>¼ of an OH⁻</b>. An 🟠 acid tower still catches it: HA + NH₃ → A⁻ + NH₄⁺.',method:'acid.strong',video:'strength'},
   {id:'l-pair',t:'Buffer towers catch both',waves:['H3O3','O3H3'],builds:1,perWave:1,kinds:['pair'],intro:'A buffer is a weak acid <b>with its own conjugate base</b>. The pair differs by one H⁺. A 🟣 buffer tower catches H₃O⁺ and OH⁻.',method:'acid.buffer',video:'buffer'},
   {id:'l-cap',t:'Buffer capacity',waves:['H6','H6'],builds:1,perWave:1,kinds:['base','pair'],refill:true,intro:'A tower holds only so much. When its base side is used up, H₃O⁺ gets past: that’s <b>buffer capacity</b>. Tap a used-up tower to refill it, or build another.',method:'acid.buffer',video:'bufCap'},
   {id:'l-beaker',t:'A buffer in the beaker',predict:true,waves:['H8','O8'],builds:0,perWave:0,kinds:[],beaker:{type:'buf',pair:'phos',ha:60,a:60,u:1e-8,V:0.1},band:[6.6,7.8],star3:99,intro:'This beaker already holds a phosphate buffer. No towers. Before each wave, 🔮 <b>predict</b> the pH, then watch the beaker. Plain water would have left this band at the 3rd H₃O⁺.',method:'acid.buffer',video:'bufAdd'},
   {id:'l-rain',t:'Rain in the beaker',waves:['D6H5','D8O5'],builds:1,perWave:1,kinds:['acid','base','pair'],gate:[2],gateKind:'dil',beaker:{type:'buf',pair:'phos',ha:40,a:40,u:1e-8,V:0.1},band:[6.6,7.8],intro:'🌧️ The clear drops are plain <b>water</b>: towers ignore them, and each one adds 10 mL to the beaker. Watch the buffer: water lowers [HA] and [A⁻] by the same factor, so their <b>ratio</b> (and the pH) barely move. A strong acid with no buffer would move toward 7.',method:'acid.buffer',video:'buffer'},
   {id:'l-lab',t:'Lab checks: pH',waves:['O4H4','H6O2'],builds:1,perWave:1,kinds:['acid','base','pair'],card:'ph',gate:[2],intro:'Now the towers cost a 🧪 <b>Lab check</b>: a pH calculation. pH = −log[H₃O⁺], and the pH gets as many <b>decimal places</b> as the concentration has sig figs.',method:'acid.pH',video:'log'}],
  siege:[
   {id:'drip',t:'First Drip',waves:['O6','H6'],builds:2,kinds:['acid','base']},
   {id:'both',t:'Both Sides',waves:['H6O2','O7H2'],builds:2,kinds:['acid','base','pair']},
   {id:'spect',t:'Spectators',waves:['H6S3','O7S3D3','H8O2S3'],builds:1,kinds:['acid','base','pair'],tip:'Gray Na⁺ and Cl⁻ are spectators: they don’t change the pH, so towers ignore them.',band:[6.2,7.8]},
   {id:'blast1',t:'Blast Wisely',waves:['O12','H9O2'],builds:1,kinds:['acid','base','pair'],blasts:1,blastN:6,band:[6.2,7.8]},
   {id:'lab1',t:'Lab Bench',waves:['H7O2','O8H2'],builds:1,kinds:['acid','base','pair'],card:'ph',gate:[1,2],band:[6.2,7.8]},
   {id:'rush',t:'Rush Hour',waves:['H8O2W2','O10H2B4','H10O3W4'],builds:1,kinds:['acid','base','pair'],speed:50,gap:.7,band:[6.3,7.7]},
   {id:'cap2',t:'Running Dry',waves:['H8','H10','H8O3'],builds:2,kinds:['base','pair'],refill:true,band:[6.3,7.7]},
   {id:'lab2',t:'Inverse Log',waves:['O10H2','H11O3','O12H3'],builds:1,kinds:['acid','base','pair'],card:'ph',gate:[2,3],blasts:1,blastN:6,band:[6.3,7.7]},
   {id:'pbuf',t:'Phosphate Beaker',waves:['H12O2','H14O3','O14H3'],builds:1,kinds:['acid','base','pair'],beaker:{type:'buf',pair:'phos',ha:40,a:40,u:1e-8,V:0.1},band:[6.6,7.8]},
   {id:'storm',t:'Proton Storm',waves:['H13O3','O14H3','H16O4'],builds:2,kinds:['acid','base','pair'],speed:52,gap:.6,blasts:1,blastN:8,band:[6.5,7.5]},
   {id:'lab3',t:'Night Shift',waves:['H12O3S4','O13H3S4','H15O4S3'],builds:2,kinds:['acid','base','pair'],card:'ph',gate:[1,2,3],speed:50,band:[6.5,7.5]},
   {id:'final',t:'The Long Hold',shop:true,tip:'The last wave ends with a 💀 <b>boss</b>: one blob of 10 OH⁻, like a drop of NaOH. Every catch by an acid side chips off one OH⁻. Get your acid sides full before it comes.',waves:['H12O3','O14H3B3','H16O4','O12H4','H4X'],boss:10,builds:3,kinds:['acid','base','pair'],speed:54,gap:.55,blasts:2,blastN:8,refill:true,band:[6.5,7.5]}]},
 '1B':{
  learn:[
   {id:'b-pka',t:'Pick a pKa near the target',waves:['H4O4'],builds:1,perWave:0,kinds:['pair'],beaker:{type:'hh',target:4.90,total:8},intro:'Your beaker must hold one pH. A buffer works best when its <b>pKa</b> is within 1 of that pH. First pick the pair, then set its ratio.',video:'bufCap'},
   {id:'b-ratio',t:'Set the ratio',waves:['H5O5'],builds:1,perWave:0,kinds:['pair'],beaker:{type:'hh',target:7.50,total:10},intro:'<b>Henderson–Hasselbalch</b>: pH = pKa + log([A⁻]/[HA]). Above the pKa you need more base than acid; below it, more acid.',video:'buffer'},
   {id:'b-shift',t:'Leaks shift the ratio',waves:['H6','O6'],builds:1,perWave:1,kinds:['pair'],card:'hh',gate:[2],beaker:{type:'hh',target:3.80,total:10},intro:'Each H₃O⁺ that leaks in turns some A⁻ into HA (A⁻ + H₃O⁺ → HA + H₂O). Do the reaction in mmol first, then use Henderson–Hasselbalch.',video:'bufAdd'},
   {id:'b-titr',t:'Titration Run: find the pKa',titr:'wa',waves:['O'+SQUIRT],builds:0,perWave:0,kinds:[],speed:140,gap:.08,star3:99,beaker:{type:'hh',pair:'acetic',ha:40,a:0,u:1e-4,V:0.1},band:[1,13],intro:'The beaker holds an <b>unknown weak acid</b>. Tap 💧 to add NaOH, 0.40 mmol at a time, and watch the pH curve. Near the <b>equivalence point</b> the pH jumps. Half-way there, half the HA has turned into A⁻, so [A⁻] = [HA] and <b>pH = pKa</b>. Find the pKa, then name the acid.',method:'acid.buffer',video:'buffer'},
   {id:'b-titr2',t:'Titration Run: a weak base',titr:'wb',waves:['H'+SQUIRT],builds:0,perWave:0,kinds:[],speed:140,gap:.08,star3:99,beaker:{type:'hh',pair:'ammonium',ha:0,a:40,u:1e-4,V:0.1},band:[1,13],intro:'Now the beaker holds an <b>unknown weak base</b>, and you add <b>HCl</b>. The pH starts high and <b>falls</b>. Half-way to equivalence, [B] = [BH⁺], so the pH there is the <b>pKa of BH⁺</b>, and pKb = 14.00 − pKa. Find the pKb, then name the base.',method:'acid.titration',video:'buffer'},
   {id:'b-titr3',t:'Titration Run: two jumps (H₃PO₄)',titr:'dip',waves:['O'+SQUIRT],builds:0,perWave:0,kinds:[],speed:140,gap:.08,star3:99,beaker:{type:'hh',pair:'phos',ha:40,a:0,u:1e-4,V:0.1},band:[1,13],intro:'Phosphoric acid, H₃PO₄, gives up its H⁺ <b>one at a time</b>, so its curve has <b>two jumps</b>. Each jump uses the same mmol of NaOH. Between them, half the H₂PO₄⁻ has turned into HPO₄²⁻, so pH = <b>pKa₂</b>: the phosphate buffer inside your cells.',method:'acid.titration',video:'buffer'},
   {id:'b-titr4',t:'Titration Run: washing soda (Na₂CO₃)',titr:'carb',waves:['H'+SQUIRT],builds:0,perWave:0,kinds:[],speed:140,gap:.08,star3:99,beaker:{type:'hh',pair:'bicarb',ha:0,a:40,u:1e-4,V:0.1},band:[1,13],intro:'Washing soda, <b>Na₂CO₃</b>, is a base that can take <b>two</b> H⁺: CO₃²⁻ → HCO₃⁻ → H₂CO₃. Add <b>HCl</b> and the pH falls through <b>two jumps</b>. Labs find them with two indicators: phenolphthalein for the first, methyl orange for the second. Half-way to each jump, pH = the pKa of that step.',method:'acid.titration',video:'buffer'},
   {id:'b-titr5',t:'Titration Run: glycine (an amino acid)',titr:'gly',waves:['O'+SQUIRT],builds:0,perWave:0,kinds:[],speed:140,gap:.08,star3:99,beaker:{type:'hh',pair:'phos',ha:40,a:0,u:1e-4,V:0.1},band:[1,13],intro:'<b>Glycine</b>, the smallest amino acid, has an acid group (–COOH) and a base group (–NH₂). In acid it is H₃N⁺CH₂COOH, with <b>two</b> H⁺ to give. Add NaOH: the first jump is where glycine has <b>no net charge</b>, its <b>isoelectric point</b> (pI). Proteins are made of amino acids like this one.',method:'acid.titration',video:'buffer'},
   {id:'b-spec',t:'Build to spec',spec:true,waves:['H6','O12'],builds:0,perWave:0,kinds:[],star3:99,beaker:{type:'hh',target:4.50},band:.25,intro:'📐 A lab needs a buffer at <b>pH 4.50</b> that can take <b>6 H₃O⁺</b> (0.60 mmol), then <b>12 OH⁻</b> (6 to undo that, and 6 more). You pick the pair, the ratio, and <b>how many mmol</b> to make. No towers: your design holds or it doesn’t. ★ for the leanest build that holds.',method:'acid.buffer',video:'bufCap'},
   {id:'b-predict',t:'Predict, then watch',predict:true,waves:['H6','O9'],builds:0,perWave:0,kinds:[],star3:99,beaker:{type:'hh',target:4.70,total:10},band:.5,intro:'No towers. Before each wave, 🔮 <b>predict</b> the pH with Henderson–Hasselbalch, then watch every drop land. Reaction first (mmol), then the ratio.',video:'bufAdd'},
   {id:'b-cap',t:'Small buffer, small capacity',waves:['H6','H6'],builds:2,perWave:1,kinds:['acid','base','pair'],beaker:{type:'hh',target:9.30,total:3},band:.3,intro:'Same ratio, less buffer: a 3 mmol buffer fails sooner than a 10 mmol one. Capacity depends on the <b>amounts</b>, not just the ratio.',video:'bufCap'},
   {id:'b-blood',t:'The blood buffer',waves:['H4','O3'],builds:2,perWave:1,kinds:['acid','base','pair'],beaker:{type:'hh',pair:'blood',ha:60,a:1200,u:2e-5,V:0.1},band:[7.35,7.45],intro:'Blood is a giant buffer: H₂CO₃ / HCO₃⁻ with about <b>20 times</b> more HCO₃⁻. pKa 6.10 + log(20) = 7.40. The band is tight: 7.35 to 7.45.',video:'bufBlood'}],
  siege:[
   {id:'formic',t:'Ant Hill (pH 3.90)',waves:['H8O2','O9H2'],builds:2,kinds:['acid','base','pair'],beaker:{type:'hh',target:3.90,total:10}},
   {id:'vinegar',t:'Vinegar Works (pH 4.60)',waves:['H9O2','O10H2'],builds:1,kinds:['acid','base','pair'],card:'hh',gate:[2],beaker:{type:'hh',target:4.60,total:6}},
   {id:'cells',t:'Inside the Cell (pH 7.10)',waves:['H10O2','O11H3'],builds:1,kinds:['acid','base','pair'],card:'hh',gate:[1,2],beaker:{type:'hh',target:7.10,total:6}},
   {id:'pool',t:'Pool Deck (pH 7.60)',waves:['O11H2B3','O13H3'],builds:1,kinds:['acid','base','pair'],beaker:{type:'hh',target:7.60,total:6},blasts:1,blastN:6},
   {id:'cleaner',t:'Window Cleaner (pH 9.00)',waves:['H11O2','H12O3D4','O13H3'],builds:2,kinds:['acid','base','pair'],card:'hh',gate:[2,3],beaker:{type:'hh',target:9.00,total:5}},
   {id:'soda',t:'Washing Soda (pH 10.50)',waves:['H12O3','O13H3','H15O3'],builds:1,kinds:['acid','base','pair'],beaker:{type:'hh',target:10.50,total:5},speed:50},
   {id:'lowcap',t:'Thin Buffer',waves:['H9O2','O10H2','H11O3'],builds:2,kinds:['acid','base','pair'],card:'hh',gate:[2,3],beaker:{type:'hh',target:5.10,total:3},band:.3,refill:true},
   {id:'blood2',t:'Code Blue (blood)',waves:['H9O2','O8H2','H12O3'],builds:2,kinds:['acid','base','pair'],beaker:{type:'hh',pair:'blood',ha:60,a:1200,u:2e-5,V:0.1},band:[7.35,7.45],blasts:1,blastN:6},
   {id:'storm1b',t:'Equivalence Storm',waves:['H14O3','O15H3','H17O4'],builds:2,kinds:['acid','base','pair'],card:'hh',gate:[1,2,3],beaker:{type:'hh',target:6.50,total:5},speed:52,gap:.6,blasts:1,blastN:8},
   {id:'spec2',t:'Spec Sheet: Pool (pH 7.40)',spec:true,waves:['O8','H16'],builds:0,perWave:0,kinds:[],star3:99,beaker:{type:'hh',target:7.40},band:.2,tip:'📐 Design it: 8 OH⁻, then 16 H₃O⁺, inside ±0.20. ★ for the leanest build that holds.'},
   {id:'spec3',t:'Spec Sheet: Cleaner (pH 9.60)',spec:true,waves:['H5','O15','H10'],builds:0,perWave:0,kinds:[],star3:99,beaker:{type:'hh',target:9.60},band:.25,tip:'📐 Design it: 5 H₃O⁺, then 15 OH⁻, then 10 H₃O⁺. Above the pKa you have more base than acid, so which side runs out first?'},
   {id:'final1b',t:'Master Buffer',shop:true,tip:'The last wave ends with a 💀 <b>boss</b>: one blob of 10 OH⁻, like a drop of NaOH. Every catch by an acid side chips off one OH⁻. Get your acid sides full before it comes.',waves:['H13O3','O15H3','H17O4','O13H4','H4X'],boss:10,builds:2,kinds:['acid','base','pair'],card:'hh',gate:[2,4],beaker:{type:'hh',target:8.80,total:5},speed:54,gap:.55,blasts:2,blastN:8,refill:true}]}};
/* defaults */
for(const c of ['3A','1B'])for(const g of ['learn','siege'])LEVELS[c][g].forEach(l=>{Object.assign(l,Object.assign({perWave:1,speed:44,gap:.9,blasts:0,blastN:6,card:'pick',gate:[],star3:2,refill:false},Object.assign({},l)));
 if(!l.beaker)l.beaker=W3;if(!l.band)l.band=l.beaker.type==='water'?[6.0,8.0]:l.beaker.type==='buf'?[6.6,7.8]:0.25;l.course=c;l.learn=g==='learn'});
const ENDLESS={'3A':{id:'endless',t:'Endless Siege',endless:true,shop:true,boss:8,kinds:['acid','base','pair'],builds:2,perWave:1,card:'mix',beaker:W3,band:[6.0,8.0],blasts:1,blastN:6,refill:true,gap:.8,speed:44,gate:[],star3:0},
 '1B':{id:'endless',t:'Endless Siege',endless:true,shop:true,boss:8,kinds:['acid','base','pair'],builds:2,perWave:1,card:'mix',beaker:{type:'hh',target:null,total:10},band:.25,blasts:1,blastN:6,refill:true,gap:.8,speed:44,gate:[],star3:0}};
/* 🧪 Buffer Lab: free play, nothing to win or lose. The page fills the beaker from the student's pair and mmol. */
const LAB={id:'lab',t:'Buffer Lab',tip:'No towers and no losing here. Pick a pair and how many mmol of each part, then add H₃O⁺, OH⁻ or water with the buttons under the board. Watch the pH, the curve and the indicator. Try plain water next to a buffer.',sandbox:true,noFail:true,kinds:[],waves:[],builds:0,perWave:0,blasts:0,blastN:6,card:'pick',gate:[],star3:0,refill:false,speed:120,gap:.12,beaker:{type:'hh',target:null},band:[0,14]};
/* 🩺 ER Cases: one level per patient. The cards come first, then the blood must hold 7.35–7.45 while the cause keeps pushing. */
const ER_BLOOD={type:'hh',pair:'blood',ha:60,a:1200,u:2e-5,V:0.1};
function erLevels(c){return ABG_CASES.map((C,i)=>{const acid=C.dx[1]==='a',w=i%2?[acid?'H5O1':'O5H1',acid?'H7O2':'O7H2',acid?'H8O2':'O8H2']:[acid?'H6O1':'O6H1',acid?'H8O2':'O8H2'];
 return {id:'er-'+C.id,t:C.t,er:C.id,course:c,learn:false,waves:w,builds:2,perWave:1,speed:44,gap:.9,blasts:0,blastN:6,card:'pick',gate:[],star3:2,refill:false,kinds:['acid','base','pair'],beaker:ER_BLOOD,band:[7.35,7.45],
  tip:`🩺 ${C.cause} Hold the blood at 7.35–7.45 while it keeps pushing ${acid?'H₃O⁺':'OH⁻'} in.`}})}
ENDLESS['3A'].course='3A';ENDLESS['1B'].course='1B';
/* endless waves lean one way (a balanced wave just flips a buffer back and forth), and grow */
/* from wave 3 weak acids join; every 5th wave ends with a titration boss */
/* v2.0: from wave 4 the base-leaning waves bring weak-base NH₃ too; from wave 6 every 3rd wave brings rain (water) */
function endlessWave(n){const big=5+2*n,small=1+Math.floor(n/2),w=n>=3?`W${Math.floor(n/2)}`:'',b=n>=4&&n%2===0?`B${Math.floor(n/2)}`:'',d=n>=6&&n%3===0?'D4':'';return (n%2?`H${big}O${small}`:`O${big}H${small}`)+w+b+d+(n%5===0?'X':'')}

/* ---------------- the beaker ----------------
   ha, a: weak acid and conjugate base (in creature units); xs: extra strong acid (+) or strong base (−) that no buffer took.
   pH comes from the full charge balance (the same solver as Proton Swap!'s Buffer Lab):
   h + pos/V − CT/V · Ka/(Ka + h) − Kw/h = 0, with pos = a − xs (net spectator charge) and CT = ha + a. */
function solveH(pos,CT,Ka,V){const f=h=>h+pos/V-(CT>0?CT/V*Ka/(Ka+h):0)-KW/h;let lo=-15.5,hi=1.5;
 for(let i=0;i<80;i++){const m=(lo+hi)/2;if(f(10**m)>0)hi=m;else lo=m}return 10**((lo+hi)/2)}
function beakerPH(B){if(B.type==='dip')return dipPH(B);const Ka=B.pair?PAIR[B.pair].Ka:1;return -Math.log10(solveH((B.a-B.xs)*B.u,(B.ha+B.a)*B.u,Ka,B.V))}
function beakerH(B){return 10**-beakerPH(B)}
/* make a 1B beaker from the pair and ratio: total mmol split so base/acid = ratio; u = 0.10 mmol per creature */
function hhBeaker(pid,ratio,total){const u=1e-4,mm=total||10,acid=mm/(1+ratio),base=mm-acid;return {type:'hh',pair:pid,ha:acid/0.1,a:base/0.1,xs:0,u,V:0.1}}
function newBeaker(def){const b=def.beaker;if(b.type==='water')return {type:'water',pair:null,ha:0,a:0,xs:0,u:b.u,V:b.V};
 if(b.type==='buf'||(b.type==='hh'&&b.pair&&b.ha!=null))return {type:b.type,pair:b.pair,ha:b.ha,a:b.a,xs:0,u:b.u,V:b.V};return null}
/* n units of H₃O⁺ (k 'H') or OH⁻ (k 'O') fall in; n may be a fraction (a weak acid). First they cancel leftover strong base/acid,
   then the buffer part that catches them, then whatever is left stays as extra strong acid/base. */
function leak(B,k,n){let r=n==null?1:n;if(B.type==='dip'){B.oh+=k==='O'?r:-r;B.a=Math.max(0,Math.min(2*B.n,B.oh));B.ha=2*B.n-B.a;return}if(k==='H'){if(B.xs<0){const t=Math.min(r,-B.xs);B.xs+=t;r-=t}if(r>0&&B.a>0){const t=Math.min(r,B.a);B.a-=t;B.ha+=t;r-=t}if(r>0)B.xs+=r}
 else{if(B.xs>0){const t=Math.min(r,B.xs);B.xs-=t;r-=t}if(r>0&&B.ha>0){const t=Math.min(r,B.ha);B.ha-=t;B.a+=t;r-=t}if(r>0)B.xs-=r}}
const cloneB=B=>Object.assign({},B);
/* the beaker's whole curve: pH after net k units of OH⁻ (k > 0) or H₃O⁺ (k < 0) more than now. Used for the live pH curve and predictions. */
function phAfter(B,k){const c=cloneB(B);if(k>0)leak(c,'O',k);else if(k<0)leak(c,'H',-k);return beakerPH(c)}
function phCurve(B,lo,hi,stepK){const out=[];stepK=stepK||1;for(let k=lo;k<=hi+1e-9;k+=stepK)out.push([k,phAfter(B,k)]);return out}
/* plain water with the same units and volume (the "no buffer" ghost) */
function waterTwin(B,net){return {type:'water',pair:null,ha:0,a:0,xs:-(net||0),u:B.u,V:B.V}}
function bandOf(def,B){if(Array.isArray(def.band))return def.band;const t=B&&B.target!=null?B.target:def.beaker.target;return [r2(t-def.band),r2(t+def.band)]}

/* ---------------- the siege (pure simulation; the page draws it) ---------------- */
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const WEAK=0.25,RAIN_V=0.010;   /* a weak acid or weak base counts as ¼; a rain drop is 10 mL of water */
function waveCount(s){const n={H:0,O:0,S:0,W:0,X:0,B:0,D:0};s.replace(/([HOSWXBD])(\d*)/g,(_,k,d)=>{n[k]+=d?+d:1;return ''});return n}
function parseWave(s,seed){const n=waveCount(s),list=[],r=mulberry(seed);
 const ks=['H','O','S','W','B','D'],left=Object.assign({},n),tot=n.H+n.O+n.S+n.W+n.B+n.D;for(let i=0;i<tot;i++){let x=r()*(left.H+left.O+left.S+left.W+left.B+left.D),k='W';for(const q of ks){if(x<left[q]){k=q;break}x-=left[q]}left[k]--;list.push(k==='S'?(r()<.5?'Na':'Cl'):k)}
 for(let i=0;i<n.X;i++)list.push('X');return list}
/* net units a wave adds if nothing is caught: + = OH⁻ (base), − = H₃O⁺ (acid) */
function waveNet(s,def){const n=waveCount(s);return n.O+n.B*WEAK+n.X*((def&&def.boss)||0)-n.H-n.W*WEAK}
function newGame(def,seed){seed=seed||1;const G={def,seed,t:0,wave:0,nWaves:def.endless||def.titr||def.sandbox?Infinity:def.waves.length,spawn:[],spawnT:0,cr:[],towers:{},builds:def.builds,blasts:def.blasts,
 B:newBeaker(def),net:0,leaks:0,leakH:0,leakO:0,caught:0,score:0,coins:0,waveLeaks:0,state:'prep',uid:0,minPH:99,maxPH:-1,wrong:0,shown:0};if(G.B)G.band=bandOf(def,G.B);return G}
function setBeaker(G,pid,ratio,total){const b=G.def.beaker;G.B=hhBeaker(pid,ratio,total||b.total);G.B.target=b.target!=null?b.target:G.target;G.band=bandOf(G.def,G.B)}
function waveText(G,i){return G.def.sandbox?(G.sbWave||'H1'):G.def.titr?(titrDown(G.def.titr)?'H':'O')+SQUIRT:G.def.endless?endlessWave(i+1):G.def.waves[i]}
function startWave(G){const s=waveText(G,G.wave);G.spawn=parseWave(s,G.seed*31+G.wave);G.spawnT=0;G.state='wave';G.waveStr=s;G.speed=G.def.endless?Math.min(62,G.def.speed+G.wave*2):G.def.speed;G.gap=G.def.endless?Math.max(.45,G.def.gap-G.wave*.03):G.def.gap}
function placeTower(G,pad,kind,pid,big){const cap=CAP[kind]*(big?2:1);G.towers[pad]={kind,pair:pid,cap,ha:kind==='acid'?cap:kind==='pair'?cap/2:0,a:kind==='base'?cap:kind==='pair'?cap/2:0,cd:0,fx:0};return G.towers[pad]}
function upCost(T){const l=T.lv||0;return l>=SHOP.max?null:SHOP.up[l]}
function buyBuild(G){if(!G.def.shop||G.coins<SHOP.build)return false;G.coins-=SHOP.build;G.builds++;return true}
function upgradeTower(G,pad){const T=G.towers[pad],c=T&&upCost(T);if(c==null||!G.def.shop||G.coins<c)return false;G.coins-=c;T.lv=(T.lv||0)+1;
 T.cap=T.kind==='pair'?Math.round(T.cap*1.5/2)*2:Math.round(T.cap*1.5);refill(G,pad);return true}
function refillPaid(G,pad){if(!G.towers[pad]||!G.def.shop||G.coins<SHOP.refill)return false;G.coins-=SHOP.refill;refill(G,pad);return true}
function refill(G,pad){const T=G.towers[pad];if(!T)return;T.ha=T.kind==='acid'?T.cap:T.kind==='pair'?T.cap/2:0;T.a=T.kind==='base'?T.cap:T.kind==='pair'?T.cap/2:0}
/* blast: k 'sa' (cancels OH⁻) or 'sb' (cancels H₃O⁺). Returns {n, hit, left, kind}. Extra goes into the beaker. */
function blast(G,k){const n=G.def.blastN,want=k==='sa'?['O','X']:['H'],list=G.cr.filter(c=>want.includes(c.k)&&!c.dead).sort((a,b)=>b.d-a.d),hits=[];let used=0;
 for(const c of list){if(used>=n)break;if(c.k==='X'){const t=Math.min(c.n,n-used);c.n-=t;used+=t;if(c.n<=0){c.dead=1;c.by='blast'}hits.push(c)}else{c.dead=1;c.by='blast';used++;hits.push(c)}}
 const left=n-used;if(left>0){leak(G.B,k==='sa'?'H':'O',left);G.net+=k==='sa'?-left:left;if(k==='sa')G.leakH+=left;else G.leakO+=left}G.blasts--;return {n,hit:used,left,kind:k,hits}}
function phNow(G){return G.B?beakerPH(G.B):7}
function inBand(G,ph){const [lo,hi]=G.band;return ph>=lo-1e-9&&ph<=hi+1e-9}
/* one tick. Returns a list of events for the page to draw: spawn, catch (tower can't: dry), leak, wave, win, fail */
function step(G,dt){const ev=[];if(G.state!=='wave')return ev;G.t+=dt;
 if(G.spawn.length){G.spawnT-=dt;if(G.spawnT<=0){const k=G.spawn.shift();G.cr.push({id:++G.uid,k,d:crStart(G),dead:0,wob:(G.uid*37)%100/100,n:k==='X'?G.def.boss:1});G.spawnT=G.gap;ev.push({k:'spawn'})}}
 for(const c of G.cr){if(c.dead)continue;c.d+=G.speed*dt*(c.k==='Na'||c.k==='Cl'?.8:c.k==='W'||c.k==='B'?.7:c.k==='X'?.5:c.k==='D'?.9:1);
  if(c.d>=PLEN){c.dead=1;if(c.k==='D'){const ph0=phNow(G);G.B.V+=RAIN_V;G.rain=(G.rain||0)+1;ev.push({k:'rain',c,ph0,ph:phNow(G)})}else if(c.k==='H'||c.k==='O'||c.k==='W'||c.k==='X'||c.k==='B'){const acid=c.k==='H'||c.k==='W',amt=c.k==='W'||c.k==='B'?WEAK:c.n;leak(G.B,acid?'H':'O',amt);G.net+=acid?-amt:amt;
    G.leaks+=c.k==='X'?c.n:1;G.waveLeaks++;if(c.k==='H'||c.k==='W')G.leakH++;else G.leakO+=c.k==='X'?c.n:1;const ph=phNow(G);ev.push({k:'leak',c,ph})}else ev.push({k:'spect',c})}}
 for(const pad in G.towers){const T=G.towers[pad];T.cd-=dt;if(T.cd>0)continue;const [px,py]=PADS[pad];let best=null,dry=null;
  for(const c of G.cr){if(c.dead||c.k==='Na'||c.k==='Cl'||c.k==='D')continue;const [x,y]=posAt(c.d);if(Math.hypot(x-px,y-py)>RANGE)continue;
   const base=c.k==='O'||c.k==='X'||c.k==='B',can=base?T.ha>=1:T.a>=1;if(!can){if(!dry)dry=c;continue}if(!best||c.d>best.d)best=c}
  if(best){const base=best.k==='O'||best.k==='X'||best.k==='B';if(best.k==='X'){best.n--;if(best.n<=0){best.dead=1;best.by=pad}}else{best.dead=1;best.by=pad}
   if(base){T.ha--;T.a++}else{T.a--;T.ha++}T.cd=RATE;G.caught++;G.score+=best.k==='X'?15:10;if(G.def.shop)G.coins+=best.k==='X'?2:1;ev.push({k:'catch',pad:+pad,c:best,T})}
  else if(dry&&!T.dryNote){T.dryNote=1;ev.push({k:'dry',pad:+pad,c:dry,T})}}
 G.cr=G.cr.filter(c=>!c.dead||false);
 const ph=phNow(G);G.minPH=Math.min(G.minPH,ph);G.maxPH=Math.max(G.maxPH,ph);
 if(!G.def.noFail&&!inBand(G,ph)){G.state='fail';ev.push({k:'fail',ph});return ev}
 if(!G.spawn.length&&!G.cr.length){G.wave++;G.score+=50;let got=0;if(G.def.shop){got=5+(G.waveLeaks?0:5);G.coins+=got}G.waveLeaks=0;for(const p in G.towers)G.towers[p].dryNote=0;
  if(G.wave>=G.nWaves){G.state='win';ev.push({k:'win'})}else{G.state='prep';G.builds+=G.def.perWave;ev.push({k:'wave',n:G.wave,coins:got})}}
 return ev}
/* ⏩ auto fast-forward: true while a wave runs and nothing can change how it ends. No tower can still reach a creature
   it has stock for, and the player has no build, refill, credit or blast that could help. Spectators and rain count as "nothing to catch". */
const PAD_LAST=PADS.map(([px,py])=>{let last=-1;for(let d=0;d<=PLEN;d+=2){const [x,y]=posAt(d);if(Math.hypot(x-px,y-py)<=RANGE)last=d}return last});
function crStart(G){return G.def.titr||G.def.sandbox?PLEN-70:G.def.spec?PLEN-260:0}
function ffHopeless(G){const d=G.def;if(G.state!=='wave'||d.titr||d.sandbox||!(d.kinds&&d.kinds.length))return false;
 const live=G.cr.filter(c=>!c.dead).map(c=>({k:c.k,d:c.d})),d0=crStart(G),rest=live.concat(G.spawn.map(k=>({k,d:d0})));
 const react=rest.filter(c=>'HOWXB'.includes(c.k));if(!react.length)return true;
 const isBase=k=>k==='O'||k==='X'||k==='B',reach=(pad,c)=>PAD_LAST[pad]>=0&&c.d<=PAD_LAST[pad];
 for(const pad in G.towers){const T=G.towers[pad];if(react.some(c=>reach(pad,c)&&(isBase(c.k)?T.ha>=1:T.a>=1)))return false}
 if(G.blasts>=1&&react.some(c=>c.k==='H'||c.k==='O'||c.k==='X'))return false;
 const shop=d.shop?G.coins:-1,canBuild=G.builds>=1||shop>=SHOP.build,canFix=(d.refill&&G.builds>=1)||shop>=SHOP.refill;
 for(let pad=0;pad<PADS.length;pad++){const T=G.towers[pad];if(!T&&!canBuild)continue;if(T&&!canFix)continue;if(react.some(c=>reach(pad,c)))return false}
 return true}
const FF_RATE=4;
function stars(G){if(G.state!=='win')return 0;return 1+(G.wrong<=1&&!G.shown?1:0)+(G.def.spec?(G.lean?1:0):G.leaks<=G.def.star3?1:0)}
/*CORE-END*/
