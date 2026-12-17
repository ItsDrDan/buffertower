# Buffer Tower Defense (Acids, Bases & Buffers)

Arcade tower-defense game for CHEM 3A Chapter 12, with a CHEM 1B track (Henderson–Hasselbalch and buffer capacity). The CHEM 1B track goes on the Study Hub only, never Canvas.

Current version: 1.1

H₃O⁺ and OH⁻ creatures roll down a glass tube into a beaker. Keep the beaker's pH in its band. Tap a pad and answer a card to earn a tower:

- 🟠 **Acid tower** (a weak acid such as HCOOH) catches OH⁻: HA + OH⁻ → A⁻ + H₂O
- 🟢 **Base tower** (a conjugate base such as CH₃COO⁻) catches H₃O⁺: A⁻ + H₃O⁺ → HA + H₂O
- 🟣 **Buffer tower** (a weak acid with its own conjugate base) catches both

Each catch flips one slot (HA ⇄ A⁻), so a tower runs dry. That is buffer capacity, and a refill card restores it. 💥 **Blasts** are a strong acid or base: a one-shot that cancels creatures mole for mole. Anything left over goes into the beaker.

The beaker's pH comes from the full charge balance (`solveH`, the same solver as Proton Swap!). Plain water moves fast; a buffered beaker moves slowly.

## Modes (Learn → Practice → Test)
- **Buffer School:** 7 CHEM 3A lessons (acid towers, base towers, blasts, buffer pairs, capacity, a buffered beaker, lab checks) and 5 CHEM 1B lessons (pick a pKa, set the ratio, shift the pH, capacity, blood).
- **Siege Levels:** 12 CHEM 3A levels and 10 CHEM 1B levels, with goals and 3 stars. 🧪 Lab checks between waves need a pH calculation: pH, pOH and [H₃O⁺] in 3A; Henderson–Hasselbalch in 1B. Every 1B level starts with setting up the beaker: pick a pair with pKa within 1 of the target, then type [A⁻]/[HA] = 10^(pH − pKa).
- **Endless Siege:** waves grow and lean to one side. There is no Hint or Show, and a wrong first try loses that build. The reason still shows.

Every wrong pick explains itself, then shows Dr. Dan's class method card (`methods.v1.js`: acid.strong, acid.conj, acid.buffer, acid.pH, acid.invLog, acid.reactions). pH answers follow the decimal-places rule (the sig figs in [H₃O⁺] become the decimal places in pH).

- Deep links: `?course=3A|1B`, `?mode=learn|siege|endless`, `&level=N`, `?mute=1`.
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
7. a strong bot and a weak bot (random pads, no refills) that play every level over 20 seeds; the strong bot must win at least 16

## Versions
- v1.1 (2026-12-16): painted art from ART-BRIEF.md, 8 of 29 pictures (logo, share.jpg with link-preview tags, mode tiles, Bea and the Buffer Twins on lesson cards, Hydro on an acidic loss). Only pictures listed in `HAVE` are loaded, so missing ones cause no 404s.
- v1.0 (2026-12-16): first build. Tested in the built-in browser (1280 px and 375 px) and with real taps in the iPhone 17 simulator.
