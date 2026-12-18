# Buffer Tower Defense art brief

**Status (2026-12-17): all pictures are in (v1.7).** Claude made them in ChatGPT on Dr. Dan's account (chat "Draw Buffer Tower Defense Logo"): v1.1 had the logo, share picture, Bea, Hydro, the Buffer Twins and 3 mode tiles; v1.7 added Oxy, the 4 cutscenes, the Daily and Skill Check tiles and 20 badges (cut from one 4 by 5 sheet). Badge files are named `badge-<id>.webp` after the ids in the game's BADGES list, not the names in section E below. Full-size originals are in "Study Games/Buffer Tower Defense art source/". The game shows only the pictures named in `HAVE` (tools/src/2-ui.js line 4).

**29 pictures in all:**
- A. Logo and share picture: 2
- B. The cast: 4
- C. Mode tiles: 3
- D. Cutscenes: 4
- E. Badges: 16

**Best order:** A first (so the Study Hub tile is ready), then B, C, D, E.

The towers, creatures and beaker stay drawn in code. They have to change color as the pH and the tower slots change, so a painted sprite would not work.

## How to use this with ChatGPT

1. Start one chat. Attach two pictures from another game as the style guide: `trailmixture/assets/logo.webp` and `trailmixture/assets/mode-school.webp`.
2. Paste the style block below once.
3. Ask for one picture per message. Paste that picture's line and its size. For a character, also attach the first approved picture of that character, so the look stays the same.
4. Save each file under the name in this brief, put them all in one folder, and send me the zip.

**Style block to paste:**

> Draw in the same style as the attached pictures: flat cartoon, thick dark-navy outlines, bright flat colors with simple shading, small white four-point sparkles. The setting is a friendly chemistry lab built like a little castle: glass tubes that wind like a road, a big round beaker as the castle keep, and flasks standing guard on round stone pads. Warm red is for H₃O⁺ (acid). Cool blue is for OH⁻ (base). Orange is for a weak acid, teal for its conjugate base, and purple for a buffer. No words, letters, numbers or chemical formulas anywhere in the picture. Simple plus and minus shapes are allowed only on the two small creature characters. Friendly, never scary. Keep the main subject centered with a little empty space around it.

## The cast (read this before B and D)

> **Keeper Bea:** a round lab beaker with a friendly face on the glass, big dark eyes and a small smile. She is filled with green liquid (neutral), and the liquid tilts a little when she moves. She wears a small purple scarf and holds a clipboard. She is calm and proud of keeping her pH steady.
>
> **Hydro:** a small round red creature with a plus-shaped tuft of hair, quick and mischievous, always rolling forward.
>
> **Oxy:** a small round blue creature with a flat minus-shaped headband, sleepy and slow, rolling forward too.
>
> **The Buffer Twins:** two short flasks that stand side by side, one orange (the acid) and one teal (its base), holding hands. When they hold hands a soft purple glow surrounds them.

## A. Logo and share picture
| File | Size | Picture |
|---|---|---|
| `assets/logo.webp` | 512×512, transparent | Keeper Bea in front of a winding glass tube, with the Buffer Twins on a stone pad beside her. |
| `share.jpg` | 1200×630 | Wide scene: the tube winds from the left toward Bea on the right; Hydro and Oxy roll along it; three flasks (orange, teal, purple) guard the bends. Leave the left third calm for a title. |

## B. The cast
| File | Size | Picture |
|---|---|---|
| `assets/bea.webp` | 512×512, transparent | Keeper Bea, waving. |
| `assets/hydro.webp` | 256×256, transparent | Hydro rolling, mischievous grin. |
| `assets/oxy.webp` | 256×256, transparent | Oxy rolling, sleepy smile. |
| `assets/twins.webp` | 384×384, transparent | The Buffer Twins holding hands, with the purple glow. |

## C. Mode tiles (square, 256×256)
| File | Picture |
|---|---|
| `assets/mode-school.webp` | Bea at a small chalkboard with a flask and a tube (no writing on the board). |
| `assets/mode-siege.webp` | A stone tower made of a flask on a pad, with a little flag. |
| `assets/mode-endless.webp` | The tube curling into an infinity loop, with Hydro and Oxy rolling on it. |

## D. Cutscenes (1024×576)
| File | When it shows | Picture |
|---|---|---|
| `assets/cut-start.webp` | First open of Buffer School | Bea looks down the long tube as the first Hydro and Oxy appear far away. |
| `assets/cut-capacity.webp` | Lesson "Towers run dry" | An orange flask, now almost all teal, with a tired face; the Twins rush in to help. |
| `assets/cut-blood.webp` | 1B blood levels | Bea in a red-and-white nurse cap beside a big heart-shaped beaker. |
| `assets/cut-win.webp` | Finishing Buffer School or the last siege | Bea, the Twins, Hydro and Oxy celebrating together with sparkles. |

## E. Badges (128×128, round, transparent)
One small picture for each badge. Keep each simple: one object, no text.

| File | Badge | Picture |
|---|---|---|
| `badge-first-answer.webp` | First Answer | A sprout in a tiny flask |
| `badge-ten-right.webp` | Ten Right | Ten small checkmarks in a ring |
| `badge-fifty-right.webp` | Fifty Right | A gold medal with a flask |
| `badge-hot-streak.webp` | Hot Streak | A flame over a flask |
| `badge-first-tower.webp` | First Tower | A flask on a stone pad with a crane |
| `badge-pair-pro.webp` | Pair Pro | The Buffer Twins' hands |
| `badge-proton-catcher.webp` | Proton Catcher | A catcher's mitt holding Hydro |
| `badge-lab-rat.webp` | Lab Rat | A friendly lab mouse in goggles |
| `badge-exactly-neutral.webp` | Exactly Neutral | A balance scale with Hydro and Oxy, level |
| `badge-not-one-drop.webp` | Not One Drop | A beaker with a shield |
| `badge-graduate.webp` | Graduate | A graduation cap on Bea |
| `badge-three-stars.webp` | Three Stars | Three gold stars over a flask |
| `badge-siege-master.webp` | Siege Master | A castle made of flasks |
| `badge-blood-bank.webp` | Blood Bank | A heart-shaped beaker |
| `badge-wave-5.webp` | Wave 5 | A small wave |
| `badge-wave-10.webp` | Wave 10 | A big wave with a sparkle |
