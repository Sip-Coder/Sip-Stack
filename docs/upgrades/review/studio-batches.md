# Studio performance

Low tier Split draws fell from 973 to 322 for Sippy, 168 to 166 for Roma and 460 to 379 for Hummin. Only Sippy met the low tier draw budget. Live faces, hair, hand assemblies and distinct parents constrain safe batching. The existing Sippy pocket skins retain their vertices and weights.
Across 27 matched low tier views, 15 pixels exceeded the two-level channel tolerance. The peak difference was five. This draft misses the strict pixel gate. See the adjacent review for timing conditions and the test matrix.
All images are project-owned studio renders. The phone comparison forces Split to match the baseline. New phone sessions default to Upgrade. Profile is labeled right.

[PDF](studio-batches.pdf)

## Desktop · 1440 × 900

| Camera | Before | After |
|---|---|---|
| hummin-front | ![Before hummin-front](studio-batches/before-desktop-hummin-front.png) | ![After hummin-front](studio-batches/after-desktop-hummin-front.png) |
| hummin-quarter | ![Before hummin-quarter](studio-batches/before-desktop-hummin-quarter.png) | ![After hummin-quarter](studio-batches/after-desktop-hummin-quarter.png) |
| hummin-right | ![Before hummin-right](studio-batches/before-desktop-hummin-right.png) | ![After hummin-right](studio-batches/after-desktop-hummin-right.png) |
| roma-front | ![Before roma-front](studio-batches/before-desktop-roma-front.png) | ![After roma-front](studio-batches/after-desktop-roma-front.png) |
| roma-quarter | ![Before roma-quarter](studio-batches/before-desktop-roma-quarter.png) | ![After roma-quarter](studio-batches/after-desktop-roma-quarter.png) |
| roma-right | ![Before roma-right](studio-batches/before-desktop-roma-right.png) | ![After roma-right](studio-batches/after-desktop-roma-right.png) |
| sippy-front | ![Before sippy-front](studio-batches/before-desktop-sippy-front.png) | ![After sippy-front](studio-batches/after-desktop-sippy-front.png) |
| sippy-quarter | ![Before sippy-quarter](studio-batches/before-desktop-sippy-quarter.png) | ![After sippy-quarter](studio-batches/after-desktop-sippy-quarter.png) |
| sippy-right | ![Before sippy-right](studio-batches/before-desktop-sippy-right.png) | ![After sippy-right](studio-batches/after-desktop-sippy-right.png) |

## Tablet · 768 × 1024

| Camera | Before | After |
|---|---|---|
| hummin-front | ![Before hummin-front](studio-batches/before-tablet-hummin-front.png) | ![After hummin-front](studio-batches/after-tablet-hummin-front.png) |
| hummin-quarter | ![Before hummin-quarter](studio-batches/before-tablet-hummin-quarter.png) | ![After hummin-quarter](studio-batches/after-tablet-hummin-quarter.png) |
| hummin-right | ![Before hummin-right](studio-batches/before-tablet-hummin-right.png) | ![After hummin-right](studio-batches/after-tablet-hummin-right.png) |
| roma-front | ![Before roma-front](studio-batches/before-tablet-roma-front.png) | ![After roma-front](studio-batches/after-tablet-roma-front.png) |
| roma-quarter | ![Before roma-quarter](studio-batches/before-tablet-roma-quarter.png) | ![After roma-quarter](studio-batches/after-tablet-roma-quarter.png) |
| roma-right | ![Before roma-right](studio-batches/before-tablet-roma-right.png) | ![After roma-right](studio-batches/after-tablet-roma-right.png) |
| sippy-front | ![Before sippy-front](studio-batches/before-tablet-sippy-front.png) | ![After sippy-front](studio-batches/after-tablet-sippy-front.png) |
| sippy-quarter | ![Before sippy-quarter](studio-batches/before-tablet-sippy-quarter.png) | ![After sippy-quarter](studio-batches/after-tablet-sippy-quarter.png) |
| sippy-right | ![Before sippy-right](studio-batches/before-tablet-sippy-right.png) | ![After sippy-right](studio-batches/after-tablet-sippy-right.png) |

## Phone · 390 × 844

| Camera | Before | After |
|---|---|---|
| hummin-front | ![Before hummin-front](studio-batches/before-phone-hummin-front.png) | ![After hummin-front](studio-batches/after-phone-hummin-front.png) |
| hummin-quarter | ![Before hummin-quarter](studio-batches/before-phone-hummin-quarter.png) | ![After hummin-quarter](studio-batches/after-phone-hummin-quarter.png) |
| hummin-right | ![Before hummin-right](studio-batches/before-phone-hummin-right.png) | ![After hummin-right](studio-batches/after-phone-hummin-right.png) |
| roma-front | ![Before roma-front](studio-batches/before-phone-roma-front.png) | ![After roma-front](studio-batches/after-phone-roma-front.png) |
| roma-quarter | ![Before roma-quarter](studio-batches/before-phone-roma-quarter.png) | ![After roma-quarter](studio-batches/after-phone-roma-quarter.png) |
| roma-right | ![Before roma-right](studio-batches/before-phone-roma-right.png) | ![After roma-right](studio-batches/after-phone-roma-right.png) |
| sippy-front | ![Before sippy-front](studio-batches/before-phone-sippy-front.png) | ![After sippy-front](studio-batches/after-phone-sippy-front.png) |
| sippy-quarter | ![Before sippy-quarter](studio-batches/before-phone-sippy-quarter.png) | ![After sippy-quarter](studio-batches/after-phone-sippy-quarter.png) |
| sippy-right | ![Before sippy-right](studio-batches/before-phone-sippy-right.png) | ![After sippy-right](studio-batches/after-phone-sippy-right.png) |

## Front camera measurements

Each cell gives WebGL draws / elapsed milliseconds for one synchronized sample. Chromium SwiftShader ran concurrent QA on shared CPUs. Timing includes a frame callback and pixel readback. Phone means a 390 × 844 CSS viewport. These timings cannot establish a hardware speedup. Low uses the final build. Mid includes exploratory runs before the hair exclusion and fit ordering correction. The comparison uses the 5A body for Hummin. All Split views use the same camera on each side.

|Tier|Actor|View|Desktop before|Desktop after|Phone before|Phone after|
|---|---|---|---:|---:|---:|---:|
| low|sippy|original|617 / 526|104 / 2040|617 / 1381|104 / 1992 |
| low|sippy|upgrade|356 / 6137|218 / 9388|356 / 4378|218 / 8072 |
| low|sippy|split|973 / 5297|322 / 8537|973 / 3422|322 / 4863 |
| low|roma|original|48 / 641|48 / 1540|48 / 486|48 / 1019 |
| low|roma|upgrade|120 / 3934|118 / 4411|120 / 6885|118 / 4785 |
| low|roma|split|168 / 3634|166 / 4888|168 / 3853|166 / 3424 |
| low|hummin|original|155 / 1201|128 / 1016|155 / 1770|128 / 1164 |
| low|hummin|upgrade|305 / 3002|251 / 2762|305 / 2833|251 / 3013 |
| low|hummin|split|460 / 5010|379 / 3208|460 / 4722|379 / 3631 |
| mid|sippy|original|617 / 2764|104 / 2934|617 / 4550|104 / 3363 |
| mid|sippy|upgrade|436 / 14001|276 / 18535|436 / 15380|276 / 13309 |
| mid|sippy|split|1053 / 20864|380 / 8367|1053 / 19711|380 / 11876 |
| mid|roma|original|48 / 2855|46 / 6727|48 / 2656|46 / 1069 |
| mid|roma|upgrade|153 / 9896|147 / 16740|153 / 14999|147 / 9007 |
| mid|roma|split|201 / 14626|193 / 17831|201 / 21430|193 / 15809 |
| mid|hummin|original|155 / 6153|128 / 11122|155 / 5983|128 / 6090 |
| mid|hummin|upgrade|322 / 11364|267 / 18636|322 / 9721|267 / 8365 |
| mid|hummin|split|477 / 11003|395 / 11240|477 / 16516|395 / 12434 |
| high|sippy|original|617 / 14792|104 / 7734|617 / 5468|104 / 2779 |
| high|sippy|upgrade|438 / 28324|278 / 12621|438 / 12814|278 / 7060 |
| high|sippy|split|1055 / 36253|382 / 12685|1055 / 19443|382 / 6536 |
| high|roma|original|48 / 2618|48 / 834|48 / 1572|48 / 3286 |
| high|roma|upgrade|155 / 10347|153 / 10902|155 / 8653|153 / 7768 |
| high|roma|split|203 / 12261|201 / 10262|203 / 7380|201 / 5866 |
| high|hummin|original|155 / 14114|128 / 2559|155 / 3395|128 / 1601 |
| high|hummin|upgrade|324 / 9184|269 / 4841|324 / 9345|269 / 3129 |
| high|hummin|split|479 / 14599|397 / 6412|479 / 10740|397 / 5121 |

Run `tools/check-upgrade-studio-draws.py` with the docs server URL and a fresh output directory on each build. Use `--baseline` on main. Compare the raw PNGs channel by channel. Recheck device timing and every tier after resolving the remaining budget misses.
