# Buffer Tower Defense (Acids, Bases & Buffers)

Arcade tower-defense game for CHEM 3A Chapter 12, with a CHEM 1B track (Henderson–Hasselbalch and buffer capacity). The CHEM 1B track goes on the Study Hub only, never Canvas.

Current version: 2.0

H₃O⁺ and OH⁻ creatures roll down a glass tube into a beaker. Keep the beaker's pH in its band. Tap a pad and answer a card to earn a tower:

- 🟠 **Acid tower** (a weak acid such as HCOOH) catches OH⁻: HA + OH⁻ → A⁻ + H₂O
- 🟢 **Base tower** (a conjugate base such as CH₃COO⁻) catches H₃O⁺: A⁻ + H₃O⁺ → HA + H₂O
- 🟣 **Buffer tower** (a weak acid with its own conjugate base) catches both

Each catch flips one slot (HA ⇄ A⁻), so a tower runs dry. That is buffer capacity, and a refill card restores it. 💥 **Blasts** are a strong acid or base: a one-shot that cancels creatures mole for mole. Anything left over goes into the beaker.

The beaker's pH comes from the full charge balance (`solveH`, the same solver as Proton Swap!). Plain water moves fast; a buffered beaker moves slowly.

- 📈 **pH curve** beside the beaker: the beaker's whole pH curve against acid or base added (like a titration curve), plain water as a dashed line, the band, and a red dot for now. It also says how many more H₃O⁺ and OH⁻ the beaker can take.
- 🟤 **Weak-acid creatures** (CH₃COOH, pale and slow): only part ionizes, so each counts as ¼ of an H₃O⁺.
- 💀 **Titration boss** (end of The Long Hold, Master Buffer and every 5th Endless wave): one blob of 10 OH⁻, like a drop of NaOH. Each catch chips off one OH⁻; whatever reaches the beaker falls in at once.
- 🔮 **Predict, then watch** (A buffer in the beaker, Predict then watch): before each wave, predict the pH (choices in 3A, Henderson–Hasselbalch in 1B), then watch it land. The log compares your number with the beaker.
- 🟣 **Double buffer tower** (CHEM 1B, 2 builds): same ratio, twice the capacity.

## Modes (Learn → Practice → Test)
- **Buffer School:** 8 CHEM 3A lessons (acid towers, base towers, blasts, weak acids, buffer pairs, capacity, a buffered beaker, lab checks) and 6 CHEM 1B lessons (pick a pKa, set the ratio, shift the pH, predict then watch, capacity, blood).
- **Siege Levels:** 12 CHEM 3A levels and 10 CHEM 1B levels, with goals and 3 stars. 🧪 Lab checks between waves need a pH calculation: pH, pOH and [H₃O⁺] in 3A; Henderson–Hasselbalch in 1B. Every 1B level starts with setting up the beaker: pick a pair with pKa within 1 of the target, then type [A⁻]/[HA] = 10^(pH − pKa).
- **Endless Siege:** waves grow and lean to one side; weak acids join from wave 3, and every 5th wave ends with a boss. There is no Hint or Show, and a wrong first try loses that build. The reason still shows.
- **📝 Skill Check:** 10 questions, one try each, no hints, no board. Anything missed (here or in the game) comes back in a Skill Check a day later, then 3 days later; two right in a row clears it.

Level results (win or fail, leaks, stars) go to the class report through track.js as topics named `Level: <name>`, so the Professor Hub shows which levels are too hard.

Every wrong pick explains itself, then shows Dr. Dan's class method card (`methods.v1.js`: acid.strong, acid.conj, acid.buffer, acid.pH, acid.invLog, acid.reactions). pH answers follow the decimal-places rule (the sig figs in [H₃O⁺] become the decimal places in pH).

- Deep links: `?course=3A|1B`, `?mode=learn|siege|endless|check`, `&level=N`, `?mute=1`.
- Shared files from the live site: itsdrdan.css, chemparse.v2, tour.v2, calc.v1, mathfmt.v1, track.js, icons, embed.js (ddView), party.v1, methods.v1; present.js from finalexam.
- Ka values: OpenStax Chemistry 2e, Appendix H (acids) and Appendix I (bases, Ka = Kw/Kb). Blood uses pKa 6.10 for H₂CO₃/HCO₃⁻ at body temperature, as Proton Swap! does.

## Source
Edit `tools/src/0-page.html`, `tools/src/1-core.js` and `tools/src/2-ui.js`, never `index.html`. Then `~/.local/node/bin/node tools/build.js` joins them into `index.html`.

## Check
`~/.local/node/bin/node tools/check.js` loads the CORE block in Node and checks:
1. every Ka against OpenStax, and every shown pKa
2. the conjugate-pair checker, against bad pairs and good pairs
3. that `SUBST` matches Proton Swap!'s copy (needs the `acidbase` clone next to this repo)
4. 3,000 of each card kind, re-solved from the prompt
5. Henderson–Hasselbalch against the exact solver, within 0.011
6. each level's ids, waves, gates, 1B targets (a pair within pKa ± 1), starting pH in the band, and room for leaks
7. predictions (every predict level, 30 seeds: the predicted pH is what the beaker reads), fractional leaks, the pH curve rising, weak acids moving water less than H₃O⁺
8. a strong bot and a weak bot (random pads, no refills) that play every level over 20 seeds; the strong bot must win at least 16

`tools/check-smoke.js` (Playwright; `github/run-checks.js` runs it) plays every level of both classes, Endless and a full Skill Check in Chromium at 375 px (touch) and 1280 px, and fails on console errors, anything wider than the screen, an off-screen card button or a missing pH curve.

## Versions
- v1.2 (2026-12-16): pH curve, weak-acid creatures, titration boss, Predict then watch (3A + new 1B lesson), double buffer towers (1B), Skill Check with mistakes that come back, level results in the class report, faster drawing (cached background, sharpness capped at 2, no drawing while hidden), source in tools/src, Playwright smoke test.
- v1.3 (2026-12-16): 3-D board. Grass field with rocks, bushes and crystals; a stone channel sunk into the ground with flowing liquid; stone build plates with a floating +; an entry cave with a portal; flasks on stone pedestals with a capacity ring and a cap that turns to its target; shiny creatures with shadows; glowing shots with trails and impact rings; a glass beaker with bubbles; a beveled pH gauge; a slight board tilt (off with reduced motion); a wave banner; soft vignette. Logic and taps are unchanged.
- v1.3.1 (2026-12-16): deeper 3-D towers and creatures. Towers stand on two-tier stone drums (top tier in the tower color) with a glass flask that has a back wall, a curved liquid surface, bubbles and glass highlights, and a capped nozzle. Creatures are lit spheres with a bounce light from the water, squash as they bob, cast shadows that shrink as they rise, and look where they are going; the boss has a ring and orbiting OH⁻ that pass behind and in front.
- v1.3.2 (2026-12-16): deeper 3-D channel and beaker. The channel shows its outer wall face, a beveled rim and, inside the cut, the far wall above the waterline with a wet edge; it ends in a stone spout that pours a stream into the beaker. The beaker is thick glass: back wall and rim behind the liquid, a liquid cylinder that darkens at the edges and bottom, a lit surface with rings from the stream, a rolled front rim, graduation marks, and colored light on the plaza.
- v1.3.3 (2026-12-16): deeper 3-D build plates and props. Plates are thick hexagonal stone slabs with three shaded side faces, a lit top, a sunken carved center and moss on some edges (the build glow is a matching hexagon). Rocks are faceted with each face lit by direction; bushes are clusters of shaded leaf balls; crystals are two-tone prisms with a soft glow; flowers have shaded petals.
- v1.4 (2026-12-16): 🪙 credits in Endless Siege and the two final levels (The Long Hold, Master Buffer). +1 per catch (+2 per boss chip), +5 per wave, +5 more for a wave with no leaks. Spend them to buy a build (12), refill a tower (5) or upgrade it (15, then 30): an upgrade adds more mol of HA and A⁻ at the same ratio, so capacity rises (6 → 10 → 16 for a buffer tower) and the pH it holds stays the same. Every purchase still costs a card; in Endless a wrong first try spends the credits. Upgraded towers grow and show gold level marks. Also: a raised stone plaza (front face, curb, bricks with bevels) and a brass-framed glass pH gauge with clamps and a brass pointer.
- v1.5 (2026-12-16, Fable review): 📅 Daily Siege (the same waves for everyone all day; best wave saved), a 🔥 day streak (first right answer of the day), 🎯 skill bars in the Journey (last 8 first tries per skill; ⭐ = 5 of the last 6 right), a "📘 This session" summary on the win, game-over and Skill Check screens, a 🧴 Buffer Shelf of pairs you have built, lessons for all 14 Buffer School levels, and 4 new badges. Skill Check review asks the skill it names. Endless saves its best at every wave. Fixes: hints show in full (log + toast), a double tap cannot answer the next card or pause a new wave, Endless one-try cards have no free cancel, cards are real dialogs (Escape closes, the board behind is inert, focus returns), the wave pauses when the board scrolls away, effects use the real frame time, reduced motion stops the shake, bigger tap area on built towers, readable canvas labels on phones, a bigger 2× board at 1500 px and up, a landscape phone layout, the credits chip hides outside credit levels, badge text no longer squeezed, ?course=3a and ?level=2.5 work.
- v1.6 (2026-12-16): the rest of the Fable review. A missed skill now comes back in the siege too: the next build card of that kind asks the same buffer pair you missed (🔁 Review), and a right first try anywhere moves it on (3 days, then done). In mixed-card levels a due Lab check comes first. 1B: "↻ Same beaker as last time" on a retry. Speed: the pH gauge is drawn once per band and every sphere and shadow is a cached sprite (about 0.6 ms a frame on a laptop). Readable weak-acid tags, 🟢 for base towers in the cards, darker video label. v1.4, v1.5 and v1.6 go live together.
- v1.6.1 (2026-12-16): a rounding or sig-fig slip now counts in the skill bars (found in the iPhone simulator test).
- v1.7 (2026-12-17): art: Oxy, 4 cutscenes, Daily and Skill Check tiles, 20 badges. All 34 pictures are now in (made in ChatGPT, originals kept outside the repo).
- v1.7.1: badge cards drop the duplicate emoji when a picture is there; the Journey level chip no longer wraps.
- v1.7.2: iPhone fixes from the simulator test: cards and the Start button stop above Safari's floating toolbar; hover outlines only on devices that really hover (a phone answer looked already chosen).
- v1.8: visual polish: a green "Wave N cleared!" banner with the builds and credits earned; the board's edge glows red or blue when the pH is in the outer fifth of the band; reaction labels on the board sit in pills and are larger on phones; cards pop in.
- v1.9: question variety: about 30% of acid, base and buffer cards are now flipped ("Your acid tower holds HF. HF + OH⁻ → ? + H₂O"; "…which one is its own conjugate base?"), each wrong choice with its reason; the same answer no longer comes back within 3 cards of the same kind. check.js checks both by formula rule.
- v1.9.1: on flipped cards, the reason for a wrong choice no longer names the right answer, so a retry in practice still makes you think. check.js tests this.
- v2.0 (2026-12-18): eight additions. 🏆 **Class board** (opt-in, nickname only, shared classboard.v1.js): today's best Daily Siege wave, one board for CHEM 3A and one for 1B, plus a weekly board of waves cleared (up to 40 a day). 📽️ **Class siege** for the projector (`?project&mode=daily`): big cards that fill the screen with A–D labels, keys A–D answer, nothing is saved. 🎨 **Indicator in the beaker**: universal indicator or one of 7 real indicators (methyl orange to thymolphthalein, OpenStax ranges); the beaker shows its real color, and new Indicator cards ask which one changes color at a target pH. 🌧️ **Rain**: water drops add 10 mL; a buffer's pH stays put, unbuffered water moves toward 7 (new 3A lesson "Rain in the beaker" with a Rain check, Dilution cards on buffers and strong acids/bases). 👁️ **Color-safe** towers (Okabe–Ito orange, blue and pink; the base half of each ring is dashed; 🟢 becomes 🔵 in the text). **NH₃ creatures** (a weak base, ¼ of an OH⁻; new 3A lesson). 🎯 **Titration Run** (1B lesson): add NaOH 0.40 mmol at a time to an unknown weak acid, find the equivalence point on the curve, read pKa at half-way, name the acid; taps during a squirt queue the next one. 🧪 **Making a buffer** cards: 3A picks the salt to add; 1B works out grams with Henderson–Hasselbalch and the molar mass. A **next-wave strip** on the board shows what is coming. check.js re-solves the new cards (3,000 each), checks molar masses, the titration curve (half-way pH within 0.06 of pKa over 200 seeds) and the rain; check-smoke.js plays the Titration Run and checks the strip, the indicator, color-safe and the board. Tested in the built-in browser (420 px and 1280 px, projector mode, board with ?net=local) and with real taps in the iPhone 17 simulator.
- v1.1 (2026-12-16): painted art from ART-BRIEF.md, 8 of 29 pictures (logo, share.jpg with link-preview tags, mode tiles, Bea and the Buffer Twins on lesson cards, Hydro on an acidic loss). Only pictures listed in `HAVE` are loaded, so missing ones cause no 404s.
- v1.0 (2026-12-16): first build. Tested in the built-in browser (1280 px and 375 px) and with real taps in the iPhone 17 simulator.
