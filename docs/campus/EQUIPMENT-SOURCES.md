# Equipment atlas reference audit

The academy atlas contains **554 stations in 89 equipment rooms** and **30 field visits in 15 additional groups**. This audit follows all 584 entries across five guilds. The room and item keys come from [the generated catalogue](equipment-data.js), based on Sip-Equip revision `63d0dc74691f431b6cba10b2af0da232e1757791`. Corrections live in [equipment-references.js](equipment-references.js), so regenerating the import preserves the editorial decisions.

A reading list often illustrates a principle with a different beverage or installation. A manufacturer’s description of one machine cannot establish the specifications of another. The examples below cover the named teaching points. They do not certify model dimensions, validate operating procedures or establish regulatory compliance.

## What changed

A public GET check on **16 December 2026 UTC** followed redirects, with a 16-second timeout and an 8 MB transfer limit per address. Labels that point to the same literal URL share one result. The check covered every distinct original URL and every added destination. HTTP success measures reachability only. For example, some JavaScript sites returned a title without article text. A publisher may also return a challenge page or a different article with status 200.

| Measure | Imported lists | Revised lists |
| --- | ---: | ---: |
| Entries with a reading list | 584 | 584 |
| Entries with at least one HTTP 200 | 469 | 584 |
| Entries whose first URL returned HTTP 200 | 446 | 584 |
| Entries with only one distinct reference | 406 | 328 |
| Citation occurrences across the entries | 1,228 | 1,291 |
| Distinct URLs | 302 | 320 |
| URLs returning HTTP 200 | 248 | 275 |
| URLs returning HTTP 404 | 9 | 0 |

Of the 45 other addresses, 28 returned 403, five returned 202, five returned server errors and seven yielded no HTTP response. These remain supplemental readings where relevant. They may require a normal browser, a different region, institutional access or a later retry. All revised links use HTTPS. No external request is needed to build these lists in the game.

The nine removed addresses were the Perlick bar-design PDF, Riedel Eve listing, Hiperbaric flyer, Delmhorst FAQ, AWRI oxygen attachment, SCA sample-preparation PDF, two Sri Lankan Tea Research Institute links for harvesting and drying, and the Ferrum training brochure. The missing Perlick document alone was the only citation for **52 entries**. Current [Perlick refrigeration](https://www.perlick.com/commercial/refrigeration) and [underbar layout](https://www.perlick.com/commercial/underbar) pages describe the furniture. The [FDA Food Code 2022](https://www.fda.gov/media/164194/download) addresses dedicated hand sinks in §§ 5-205.11 and 6-301 and utensil storage in § 3-304.12. That US model code is a teaching reference. Local requirements vary.

## Coverage by academy

Each academy has six original core entries using a shared room list. The remaining 494 entries have individual lists. The URL column counts distinct revised links within each academy. Several academies share documents.

| Guild | Academy | Atlas | Field | URLs | Example and scope of the evidence |
| --- | --- | ---: | ---: | ---: | --- |
| Source | Water | 36 | 1 | 31 | [US EPA](https://www.epa.gov/sdwa/overview-drinking-water-treatment-technologies) describes a packed tower transferring selected volatile contaminants into air. The ion-exchange column has a different purpose. |
| Source | Juice | 36 | 1 | 27 | [Tetra Pak Orange Book](https://orangebook.tetrapak.com/chapter/fruit-processing) distinguishes reamers for fruit halves from squeeze extractors. [Hiperbaric](https://www.hiperbaric.com/en/high-pressure/) illustrates the separate in-pack pressure branch. |
| Source | Milk | 30 | 1 | 27 | [Dairy Processing Handbook](https://dairyprocessinghandbook.tetrapak.com/chapter/centrifugal-separators-and-milk-standardization) shows cream moving inward and skim milk outward in a separator. The same reference also applies to the Fermented academy’s standardizer. |
| Cask | Wine | 84 | 8 | 101 | [AWRI](https://www.awri.com.au/industry_support/winemaking_resources/winemaking-practices/winemaking-treatment-juice-clarification-by-flotation/) explains why gas bubbles lift suspended juice solids. This is a clarification alternative. |
| Cask | Beer | 36 | 2 | 28 | [Alfa Laval](https://www.alfalaval.us/yeast-propagation/) identifies yeast as the material transferred from the propagation vessel. Finished beer leaves a different part of the plant. |
| Cask | Spirits | 36 | 8 | 45 | [Glasgow Distillery](https://www.glasgowdistillery.com/the-distillery/latest-news/the-history-behind-shug-our-cooper) describes the croze block and replacement of damaged staves. These details concern cooperage. |
| Steep | Coffee | 38 | 1 | 25 | [FAO](https://www.fao.org/4/ae939e/ae939e08.htm) distinguishes washed parchment coffee from mechanical mucilage removal. The tank contains pulped coffee. [SCA](https://sca.coffee/research/coffee-standards) lists the SCA-102 tasting standard. |
| Steep | Tea | 36 | 1 | 28 | [World Green Tea Association](https://www.o-cha.net/english/teacha/cultivation/crudetea.html) explains steam fixation of green tea leaves. The black-tea walk intentionally includes oxidation. |
| Steep | Kombucha | 36 | 1 | 24 | [Ss Brewtech](https://ssbrewtech.zendesk.com/hc/en-us/articles/360039135112-Can-I-brew-Kombucha-with-Ss-Brewtech-Fermenters) documents the mesh lid and the separate diffusion stone. These illustrate distinct forms of air access. |
| Energy | Health | 30 | 1 | 27 | [GEA’s tea processing overview](https://cdn.gea.com/-/media/migratedfromtridion/stories/solutions-rtd-tea-69649.pdf?rev=8e6c1ec1d7944d16af37d73ff4a1ffb1) covers extraction, clarification and thermal treatment. It provides process context only for the illustrated root mill and botanical line. |
| Energy | Protein | 30 | 1 | 28 | [Silverson](https://www.silverson.com/us/resource-library/application-reports/manufacture-of-plant-based-milk-alternatives) explains how the mixer disperses powder. [Saskatchewan Pulse Growers](https://saskpulse.com/resources/pea-harvest-management/) covers combining and post-harvest storage. |
| Energy | Energy | 30 | 1 | 29 | [Agilent](https://www.agilent.com/cs/library/applications/5991-6580EN.pdf) illustrates liquid chromatography of selected ingredients, including caffeine. [CFIA](https://inspection.canada.ca/en/preventive-controls/controls-food/metal-can-defects) illustrates double-seam features. |
| Culture | Carbonated | 30 | 1 | 28 | [Krones](https://www.krones.com/en/products/machines/blending-and-carbonating.php) distinguishes deaeration, dosing and carbonation from filling. |
| Culture | Fermented | 30 | 1 | 25 | [Tetra Pak](https://dairyprocessinghandbook.tetrapak.com/chapter/fermented-milk-products) distinguishes kefir grains, mother culture and finished kefir. These are dairy examples alongside the cider walk. |
| Culture | Regional | 36 | 1 | 32 | [D.O. Chufa de Valencia](https://chufadevalencia.org/la-horchata/) describes pressing and screening tiger nut extract. This is the horchata example alongside the hibiscus walk. |

## Model comparisons

The reading lists above are separate from the in-viewer comparisons. Each of the 584 entries now has its own comparison and a primary or technical reference. The comparisons cite 248 distinct addresses. A public request returned HTTP 200 for each during this review. Access can vary by region, browser and publisher. The Cascade hop comparison uses an [indexed abstract](https://openalex.org/works/W2885644910) for the [published study](https://doi.org/10.1021/acs.jafc.8b03563).

[Browse all 15 illustrated review sheets](../../campus-review/atlas.md). Each image shows a single frame with the numbered pins hidden. In Sip Academy, select **Academy walks**, choose an academy, and open its equipment list to rotate the model or follow a part through its motion.

The [atlas index](atlas-studies.js) selects geometry by equipment family and the comparison by station. Shared designs can perform different jobs across academies. The source for a comparison may document the mechanism, a particular example or a different installation with the same feature. The models use illustrative proportions, cutaways, enlarged details, indicative dials and simulated finishes.

| Group | Entries | Examples |
| --- | ---: | --- |
| [Core](atlas-core.js) | 90 | Copper pot still, grain mill, membrane housings |
| [Processing lines](atlas-generic.js) | 112 | Disc-stack separator, filling heads, fruit presses |
| [Instruments and process equipment](atlas-process.js) | 104 | Observation wells, meters, pumps, sample benches |
| [Cellar and cooperage](atlas-cellar.js) | 76 | Barrel raising, maturation vessels, wine laboratory |
| [Field and preparation](atlas-harvest.js) | 93 | Vine tools, harvesters, root-zone sensors |
| [Service and tasting](atlas-service.js) | 109 | Glasswashers, stout dispense, tasting flights |

The [room labels and earlier comparison examples](machine-reading.js) illustrate related features.

| Exhibit | Detail to compare |
| --- | --- |
| Brewhouse | The [Premier Stainless brewhouse](https://www.premierstainless.com/small-micro-breweries/) distinguishes a mash and lauter tun from a kettle. The room shows the grain door and kettle vent. The atlas opens the tun to expose the false bottom. |
| Vineyard | [FELCO 2](https://www.felco.com/products/felco-2) has a bypass blade and counterblade. The head on the [310 picking snips](https://www.felco.com/products/felco-310) is much narrower. |
| Tea harvest | [Kawasaki Kiko](https://www.kawasaki-kiko.co.jp/eng/chaen/all#tekisaiki) shows the carrier for a ride-on harvester. The exhibit concentrates on the picking head and leaf transfer. |
| Tea laboratory | [A&D](https://www.aandd.jp/products/weighing/balance/moisture/mxmf-a.html) combines a balance and a heat source in its moisture analysers. The display on campus shows the principle of mass loss. |
| Botanical milling | [Admix](https://admix.com/hygienic-sanitary-industrial-mixing-equipment/boston-shearmill-high-intensity-wet-mill-inline) shows a slotted rotor and stator in a continuous wet mill. The exhibit uses a simplified feed hopper and receiving tank. |
| Outdoor processing lines | The [Dairy Processing Handbook](https://dairyprocessinghandbook.tetrapak.com/chapter/heat-exchangers) illustrates the plate pack and frame. Compare the [valves and connections](https://dairyprocessinghandbook.tetrapak.com/chapter/pipes-valves-and-fittings) with the sample lines. |

## Outdoor display references

[Compare the botanical still before and after, and see all 17 displays in Light mode](../../campus-review/academy-displays.jpg).

The fifteen guild displays, infusion lab and dining terrace use their own [tabletop models](exhibits.js). These teaching pieces enlarge small parts and reduce industrial equipment to fit the same counter. The visual references below inform the shapes and the field notes. Dimensions, product markings and example readings are illustrative. The atlas inventory above counts a different set of assets.

| Counter | What to look for | Reference |
| --- | --- | --- |
| Spirits | An onion dome and curved neck lead to a coil inside an open cooling tub. A separate spout ends over a glass receiver. This is a botanical alembic. The malt whisky walk uses larger equipment. | [Alembics](https://www.alembics.co.nz/product/traditional-alembic-3l/) and [Forsyths](https://www.forsyths.com/distillation/condensers) |
| Wine | The staves curve out towards the middle. Six metal hoops follow that curve. The joined head sits inside the projecting ends of the staves. | [Saury](https://www.saury.com/en/our-skills/the-stages-of-barrel-making/) and [Seguin Moreau](https://www.seguin-moreau.fr/en/wine-ranges/barrels-wine/) |
| Beer | A vent stack rises from the kettle hood. An inspection hatch sits on the slope below it. | [Vendome](https://vendomecopper.com/brewing-equipment/) and [Premier Stainless](https://www.premierstainless.com/small-micro-breweries/) |
| Water | Capped glass sample cells sit beside a turbidity meter. The values in NTU match the river exercise. Turbidity alone cannot establish drinking water safety. | [Hanna Instruments](https://hannainst.com/hi98703-turbidity-portable-meter.html) and [EPA Method 180.1](https://www.epa.gov/sites/default/files/2015-08/documents/method_180-1_1993.pdf) |
| Juice | The screw runs through the crossbeam above a slatted basket. The catch vessel sits below the drain. | [Pressfruit](https://pressfruit.co.uk/product/cross-beam-fruit-press-vgx12-12-litres/) |
| Milk | The horizontal tank has a top agitator drive and a temperature controller. | [Fabdec](https://fabdec.com/en/kool-stor-dairy-tanks/) |
| Coffee | The sampling trier, sight glass and discharge flap occupy the front of the drum. A separate cooling tray catches the beans. | [PROBAT](https://www.probat.com/en/products/shop-roaster/p-series/) |
| Tea | Shoots rest in thin layers on open trays with room for air to circulate between levels. | [UK Tea & Infusions Association](https://www.tea.co.uk/tea-processing-and-blending) |
| Kombucha | The wide jar has a cloth cover held by a band. The cellulose layer sits at the surface of the tea. | [Institute of Food Technologists](https://research.kombuchabrewers.org/wp-content/uploads/kk-research-files/kombucha-how-is-it-processed.pdf) |
| Health, Energy and infusion lab | The ingredient panel and paired tea cards use the activity examples. The Energy display compares two portions of one example drink. Doubling the volume doubles both the calories and the mass of caffeine. The cards keep these quantities separate. | [FDA serving sizes](https://www.fda.gov/food/nutrition-facts-label/serving-size-nutrition-facts-label) and [FDA caffeine overview](https://www.fda.gov/consumers/consumer-updates/spilling-beans-how-much-caffeine-too-much) |
| Protein | Compare the graduated cup, hinged spout cover and loose wire mixing ball. | [BlenderBottle](https://www.blenderbottle.com/products/classic) |
| Carbonated and dining terrace | Only the dispense tower, faucet, drip tray and service items are above the counter. The faucet illustrates a lever and shank shared by several types of dispenser. | [Micro Matic](https://www.micromatic.com/en-us/products/beverage-dispensing/water-on-tap) and [Perlick](https://www.perlick.com/commercial-posts/anatomy-and-physiology-of-the-perlick-630ss-faucet) |
| Fermented | The ceramic crock has a water channel around the lid. Two separate glass weights show how vegetables can be held below brine. | [Stone Creek Trading](https://www.stonecreektrading.com/products/fermenting-crock-5-liter) |
| Regional | The atlas pairs Mexico’s agua de jamaica with Valencia’s tiger nut horchata. The simplified mainland outlines use public-domain Natural Earth data. Each country fits its own page. | [D.O. Chufa de Valencia](https://chufadevalencia.org/la-horchata/) and [Natural Earth](https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-admin-0-countries/) |

Run `node tools/check-exhibits.mjs` to check the meshes, countertop bounds, detail levels and mobile texture sizes. For a visual check, walk to the Spirits counter on Vineyard Hill. Compare the view from the arcade with the view from the glasshouse side. Look down into the copper tub from above to see the winding pipe.

## Review scope

The full inventory check covers source presence and structure. A separate text review examined station titles, source assignments, repeated descriptions and reused part labels. The examples above were checked against the documents themselves. The browser sweep rendered every entry. Independent engineering review of every dimension and every claim remains open.

- The imported description template covered 92 service entries. Eight stations shared the same three culture-vessel notes, including an incorrect finished-beverage outlet on the yeast and parchment exhibits. Nine laboratory stations shared generic labels for the sample, instrument and readout. The [catalogue corrections](equipment-catalog.js) revise the service text and distinguish the vessel contents and test instruments. [New instrument assemblies](special-instruments.js) replace generic shapes on seven stations.
- The field comparison tables inherit broad bibliographies. Thirteen imported lists contained more than 20 references. A bibliography of an entire academy gives weak support for a specific tasting claim. The wine table also included the same propagation PDF twice. The overlay removes exact duplicate URLs.
- Related examples need a visible distinction. The Brewers Association draft manual describes beer hardware. Water, soda, cocktails and kombucha borrow the dispensing principle. The dairy UHT chapter provides background for protected packaging of plant drinks. Product-specific processing requirements remain outside this atlas.

## Reproduce the audit

Run from the repository root with Node 24. The offline model check exercises five animation positions, geometry, shading and resource disposal. Its JSON report pairs each equipment ID with the comparison and source from the inspector. The separate reading-list report records the original item or room bibliography with host corrections.

```sh
node tools/check-equipment.mjs
node tools/check-atlas-models.mjs --json > atlas-comparisons.json
node tools/check-equipment-sources.mjs --snapshot
node tools/check-equipment-sources.mjs
node tools/check-equipment-sources.mjs --json > equipment-readings.json
```

To repeat the optional availability check, use the original and revised URL sets together. This contacts external publishers. Review the list before requesting it. The loop records status codes and discards response bodies. A fresh check may produce different results.

```sh
{
  node tools/check-equipment-sources.mjs --snapshot --urls
  node tools/check-equipment-sources.mjs --urls
} | sort -u > equipment-urls.txt
while IFS= read -r url; do
  code=$(curl --proto '=https' --proto-redir '=https' -sSL --max-redirs 4 \
    --connect-timeout 6 --max-time 16 --max-filesize 8000000 \
    -o /dev/null -w '%{response_code}' "$url")
  printf '%s\t%s\n' "${code:-000}" "$url"
done < equipment-urls.txt > equipment-status.tsv
node tools/check-equipment-sources.mjs --snapshot --status equipment-status.tsv
node tools/check-equipment-sources.mjs --status equipment-status.tsv
```
