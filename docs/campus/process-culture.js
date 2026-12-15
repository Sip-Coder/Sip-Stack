// The three Culture products use one quality bench and two filling modes.
// Each list follows one batch. A prefix borrows an operation from another
// academy, e.g. a fruit mill from Juice for the apple-cider route.
const stillLine=['energy/energy-6','carbonated/csd-labeller','@Lot coder','carbonated/csd-casepacker','juice/juice-cold-store'];
const casePacking=['Sidel · Packing and overwrapping','https://www.sidel.com/en/equipment/overwrapping-packing/'];

export const culture={
  carbonated:{
    start:'Fresh limes, sugar and water',
    steps:[
      ['trade-lime','Washed, sorted limes',
        'Choose sound fruit, rinse the peel and send the limes to the press. A separate filter prepares the water for blending.',
        'cart',['kombucha/flavour-washer','carbonated-1']],
      ['trade-ream','Screened lime juice',
        'The reamer works inside each lime half. Peel stays behind and the screen catches seeds before the juice reaches the dosing line.',
        'pipe',['juice/citrus-reamer','fermented/fruit-screen']],
      ['trade-blend','Chilled lime base',
        'Dissolve the sugar, meter syrup and juice into the prepared water, then cool the blend so it can hold more dissolved gas.',
        'pipe',['sugar-dissolver','liquid-metering','carbonated-2','carbonated-4']],
      ['trade-spark','Carbonated lime soda',
        'Carbon dioxide dissolves in the closed vessel. The batch stays under pressure while the operator sends a sealed sample for testing.',
        'check',['carbonated-5']],
      ['trade-release','Soda cleared for pressure filling',
        'Compare dissolved carbon dioxide in the sample with the recipe target. Keep the approved soda cold and under pressure to limit foaming.',
        'pipe',['beer/beer-carbonation']],
      ['trade-fill','Capped, coded cases of lime soda',
        'Each bottle seals against the pressure filler before soda enters. Cap it promptly, inspect the seal, label and code the bottles, then pack chilled cases.',
        'pack',['carbonated-6','csd-labeller','@Lot coder','csd-casepacker','juice/juice-cold-store']]
    ],
    sources:[
      ['Tetra Pak Orange Book · Fruit processing','https://orangebook.tetrapak.com/chapter/fruit-processing'],
      ['Krones · Blending and carbonating','https://www.krones.com/en/products/machines/blending-and-carbonating.php'],
      ['KHS · Pressure filling','https://competence.khs.com/en/technology/all-options-open'],
      casePacking
    ]
  },
  fermented:{
    start:'Orchard apples',
    steps:[
      ['trade-apple','Washed cider apples',
        'Rinse the fruit and reject spoiled apples. The grader combines sound varieties for sweetness, acidity and tannin before sending them to the mill.',
        'cart',['juice/juice-1']],
      ['trade-crush','Freshly pressed apple juice',
        'The mill cuts apples into a wet mash. The press traps skin and pulp in the basket while juice drains into the collector.',
        'pipe',['juice/juice-2','juice/juice-3']],
      ['trade-cider','Young cider over settled lees',
        'Yeast turns apple sugars into alcohol and carbon dioxide. As the cider settles, a layer of spent yeast and fine solids forms below.',
        'rest',['@Vented cider tank','wine/fermentation-monitor']],
      ['trade-clear','Filtered still cider',
        'Draw the cider from above the sediment. Filter sheets catch remaining suspended particles before the cellar hand sends a clear sample for analysis.',
        'check',['wine/racking','wine/wine-depth-filtration']],
      ['trade-release','Dry cider cleared for filling',
        'The analyst checks final density against the batch record and verifies alcohol separately. A sensory check confirms a dry finish before bottling.',
        'pipe',['wine/wine-alcohol-density']],
      ['trade-fill','Sealed cases of dry apple cider',
        'The still filler portions cider into bottles without adding gas. Check the closures, apply labels and lot codes, then move the cases into cold storage.',
        'pack',[...stillLine]]
    ],
    sources:[
      ['Washington State University · Cider research','https://cider.wsu.edu/'],
      ['Voran · Fruit processing machinery','https://www.voran.at/en/areas/machinery'],
      ['Pall · Polishing filtration','https://www.pall.com/en/food-beverage/wine/polishing-filtration-colloid-removal.html'],
      ['Anton Paar · Alcohol measurement','https://www.anton-paar.com/us-en/products/details/alcohol-measurement-module-alcolyzer-module/'],
      casePacking
    ]
  },
  regional:{
    start:'Dried hibiscus calyces',
    steps:[
      ['trade-flor','Weighed flor de jamaica',
        'Check the lot against the botanical sample and weigh the dried red calyces. Their mass sets the starting strength of the infusion.',
        'cart',['health/botanical-sample','energy/ingredient-balance']],
      ['trade-steep','Hot hibiscus infusion',
        'Hot water draws color and tartness from the calyces. The maker stirs the batch, then sends the infusion and softened pieces to the strainer.',
        'pipe',['@Hibiscus kettle and paddle']],
      ['trade-strain','Chilled, strained infusion',
        'The mesh retains the spent calyces. Heat passes into a separate cooling circuit so the infusion reaches the tasting bench without extra dilution.',
        'pipe',['kombucha/tea-screen','wine/wine-plate-temperature-control']],
      ['trade-taste','Lightly sweetened agua de jamaica',
        'Compare small trial blends for tartness and sweetness. Measure water and syrup into the full batch using the chosen proportions, then draw a sample.',
        'check',['health/extract-sensory','carbonated/liquid-metering','health/health-4']],
      ['trade-release','Agua fresca cleared for filling',
        'A refractometer checks dissolved solids against the approved blend. The tasting notes help interpret the reading because organic acids also affect it.',
        'pipe',['juice/brix-bench']],
      ['trade-fill','Chilled cases of agua de jamaica',
        'The still line fills and caps each bottle. Inspect the fill, apply the label and lot code, then pack the drink for refrigerated delivery.',
        'pack',[...stillLine]]
    ],
    sources:[
      ['Simply Recipes · Agua de jamaica','https://www.simplyrecipes.com/recipes/agua_de_jamaica_hibiscus_tea/'],
      ['Alfa Laval · Food and beverage plate heat exchangers','https://www.alfalaval.com/microsites/gphe-us/food-and-beverage-gphes/'],
      ['Penn State Extension · Soluble solids and fruit maturity','https://extension.psu.edu/fruit-harvest-determining-apple-fruit-maturity-and-optimal-harvest-date'],
      casePacking
    ]
  }
};
