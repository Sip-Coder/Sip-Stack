# Following a batch

Open the graduation cap, pick an academy and choose **Follow the batch**. Each stop shows the material a worker receives, what the worker does and what is ready to leave. The numbered tools follow the operation. Tap a 3D label for a cutaway, part markers and playback. The last close-up offers the next destination. **Keep watching** closes the notes and leaves the workshop in view.

Short transfers above a walkway use clear sight tubes for liquids and small carriers for fruit, beans or containers. These appear during the relevant walk. Floor arrows mark the direction of travel. Long transfers, transfers across roads and changes of floor use the campus path. The rails, moving liquids and time spent at a bench illustrate the sequence. Real cellaring, drying and transport take much longer.

**Walk at my pace** leaves the bench notes closed on arrival. Visiting a later stop early gives a preview and a way back to the unfinished operation. Completed visits save in the browser. A replay tracks its own visits in memory and leaves earned credit intact.

## How the routes differ

| Academy | What to notice |
| --- | --- |
| Water | The intake strainer and balance tank precede filtration. A clarity check comes before UV treatment and bottle inspection. |
| Juice | Whole oranges are sorted and washed before reaming. The finisher screens juice before heating, cooling, filling and cold storage. |
| Milk | The dairy accepts a chilled delivery, separates and recombines the fractions, homogenizes, pasteurizes and cools the milk before carton filling. |
| Wine | Red must ferments on the skins. Drain free-run wine before pressing the remaining skins. Keep the fractions separate for blending trials. Age, rack, blend, filter and check clarity before filling and corking. |
| Beer | Malting and milling feed the mash. The kettle, whirlpool and cooler sit between lautering and fermentation. Follow the beer from the bright tank into a keg and later a draft tower. |
| Spirits | The malt route sends cooled wort to the washback. The still and condenser show two parts of one pass. The cask warehouse precedes blending and bottling. |
| Coffee | The washed route dries parchment coffee before hulling. Graded beans are roasted, cooled and packed whole. Grinding happens at service. |
| Tea | Withering and rolling precede oxidation. Drying stops oxidation before grading and sealing. |
| Kombucha | The kitchen takes loose tea at grading. Sweet tea is strained and cooled before the culture station. Checks precede carbonation, filling and cold storage. |
| Health | Citrus reaming and ginger extraction supply separate ingredients. Blending and treatment precede protected filling. |
| Protein | Peas are cleaned, dehulled, milled and air-classified. The selected fraction is dispersed and homogenized before heat treatment and aseptic filling. |
| Energy | The supplier verifies the extract. The beverage line measures an ingredient portion, blends the drink, conditions it and fills still bottles. |
| Carbonated | The lime blend is cooled before carbonation. Dissolved gas is checked before pressure filling. |
| Fermented | Apples are milled and pressed before fermentation. The cellar racks and filters still cider. Alcohol and density are checked separately before filling. |
| Regional | Hibiscus is steeped and strained. Cooling precedes tasting and blending. Compare the soluble-solids reading with the sensory notes before cold distribution. |

Each packed lot passes through dispatch and distributor receiving. The restaurant and shop each receive **their own share**. Choose either order first. The restaurant opens its share for service, while the shop keeps the other sealed. Visit both to unlock the field check.

## Evidence and scope

The primary working reference is the [Sipopedia Sip Equip integration](https://github.com/Sip-Coder/Sipopedia/tree/main/integrations/sip-equip), using the imported snapshot identified in [README.md](README.md). Station descriptions, part notes and demonstrations identify the material and function of each machine. The campus selects one example per academy. Other styles may use different equipment, ordering, storage or service. This is an educational walkthrough. It omits plant engineering, sanitation schedules, validated operating conditions and safety controls.

The full atlas retains 584 entries. The guided examples select 169 distinct entries across 212 uses, including 49 uses from another academy. The independent atlas keeps the original descriptions. Guided notes use the drink at hand, such as cider in a racking hose and soda in a dissolved-gas meter.

The campus also names 35 local tools. Some are plain labels. Others share a custom 3D scene, such as the manifest and scanner at dispatch. Seven additional model designs cover hand sorting, whole-bean packing, a hibiscus kettle, a spirit measure, dispatch, receiving and retail. With different package configurations these add 49 interactive views. The total of 261 views counts repeated uses. Every stage has at least one.

The itinerary and export give further reading, including Iowa State Extension on red wine, Tetra Pak on milk and citrus, FAO on coffee and the Brewers Association on draft service. Of the 45 distinct links, 42 also appear in the imported catalogue. The other three point to the FDA on caffeine, Washington State University on cider and Simply Recipes on agua de jamaica. External pages could not be independently checked from this workspace. Links are reading suggestions. The checks validate their format and association with a route.

## Audit a handoff

Run these commands from the source root with Node 24 and Python Playwright.

```sh
node tools/check-production.mjs --csv Uni-production-order.csv
python3 tools/check-academies.py
python3 tools/check-academies.py --guided
```

The CSV has one row per academy visit. Use **From** and **To** to trace the flow. The last two rows of each academy have the same upstream distributor. **Step** gives the default viewing order. Equipment IDs identify the source academy or a local item. Multiple IDs on a row share the same stop.

The production check compares all routes to independent milestones and checks equipment selection, inputs, outputs, package types, storage and branch structure. The Chromium walks exercise the actual navigation and lesson logic with rendering suppressed. The guided run includes an early detour, pausing and resuming, the shop first, and a replay with the restaurant first.
