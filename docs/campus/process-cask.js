// One route per product. Each row follows the material leaving its named
// workshop. The two malt routes diverge when the sweet wort leaves the tun.
export const cask = {
  wine: {
    start: 'Red grapes on the vine',
    steps: [
      ['wine-pick', 'Whole bunches in picking bins',
        'Pickers sample the fruit for ripeness, snip whole bunches and lay them in shallow bins to limit crushing before sorting.',
        'cart', ['grape-sampling', 'harvest-snips']],
      ['wine-sort', 'Sound grape bunches',
        'The crew spreads the bunches across a table and removes leaves and damaged fruit before tipping the selected grapes into the hopper.',
        'cart', ['@Hand sorting table']],
      ['wine-crush', 'Must with skins and seeds',
        'A rotating cage separates stems. Rollers split the berries, then a pump moves the juice, skins and seeds together into the open tank.',
        'pipe', ['destemmer', 'wine-peristaltic-transfer']],
      ['wine-ferment', 'Young red wine on the skins',
        'Yeast converts sugar into alcohol and carbon dioxide. Workers submerge the floating cap for colour and tannin, then drain the free-run wine before pressing.',
        'cart', ['fermenter', 'cap-punchdown', 'fermentation-monitor']],
      ['wine-press', 'Free-run and press wines',
        'The basket press squeezes more wine from the drained skins. The cellar team keeps this firmer fraction separate for later blending trials.',
        'pipe', ['press']],
      ['wine-oak', 'Barrel-aged red wine',
        'In these barrels, malolactic conversion softens acidity as oak shapes the flavour. Workers sample and top up the wine until it is ready to rack.',
        'pipe', ['barrels', 'wine-thief']],
      ['wine-clear', 'Clear, blended red wine',
        'The team draws wine off the sediment, compares trial blends and combines selected lots. A sheet filter removes fine particles before the final clarity check.',
        'check', ['racking', 'blending-bench', 'wine-depth-filtration', 'wine-turbidity']],
      ['wine-bottle', 'Cases of corked red wine',
        'Clean bottles stop first under the filler and then the corker. The packer checks fill and closure, applies labels and cases the bottles by lot.',
        'pack', ['bottling', 'labelling-line']]
    ],
    sources: [
      ['Iowa State University Extension · Red wine production', 'https://www.extension.iastate.edu/wine/wp-content/uploads/2021/09/Red-Wine-Production-PDF.pdf'],
      ['Wine Australia · How wine is made', 'https://www.australianwine.com/experience/articles/behind-the-bottle-how-wine-is-made'],
      ['Australian Wine Research Institute · Barrel care', 'https://www.awri.com.au/industry_support/winemaking_resources/storage-and-packaging/packaging-operations/barrel-cleaning-storage-and-maintenance/']
    ]
  },
  beer: {
    start: 'Ripe malting barley',
    steps: [
      ['source-mill', 'Crushed malt, or grist',
        'Maltsters grade harvested barley, steep it, let it germinate, then kiln it and remove the rootlets. Rollers crack the malt while preserving the husks.',
        'cart', ['barley-combine', 'barley-grader', 'steep-vessel', 'germination-bed', 'malt-kiln', 'malt-deculmer', 'grain-mill']],
      ['source-mash', 'Sweet wort',
        'Warm water lets malt enzymes break starch into sugars. The grain bed filters the sweet liquid as it drains through the slotted floor to the kettle.',
        'pipe', ['mash-lauter']],
      ['source-kettle', 'Cooled, hopped wort',
        'The brewer boils wort with hops for bitterness, separates hop debris in a whirlpool and cools the wort across metal plates before fermentation.',
        'pipe', ['kettle', 'heat-exchanger']],
      ['source-ale', 'Young golden ale',
        'Yeast converts wort sugars into alcohol and carbon dioxide. The brewer tracks density, then draws the ale from above the yeast collected in the cone.',
        'pipe', ['beer-fermenter', 'beer-density']],
      ['source-bright', 'Clear, carbonated ale',
        'The cold ale settles in a closed tank. A porous stone disperses carbon dioxide, and the brewer measures dissolved gas before releasing the batch.',
        'check', ['bright-tank', 'beer-carbonation']],
      ['source-keg', 'Sealed kegs of golden ale',
        'A closed coupling carries ale into a prepared keg. The packer verifies the weight, seal and lot code before sending the keg to cold storage.',
        'pack', ['bright-tank', '@Keg weighing platform']]
    ],
    sources: [
      ['Brewers Association · Beer and Food Course', 'https://www.craftbeer.com/wp-content/uploads/CB_Food_Course/BeerAndFoodCourse.pdf'],
      ['Alfa Laval · How beer is produced', 'https://www.alfalaval.us/industries/food-dairy-and-beverage/beverage-processing/beer-production/how-beer-is-produced/'],
      ['Brewers Association · Draught Beer Quality Manual', 'https://cdn.brewersassociation.org/wp-content/uploads/2019/03/13094643/Draught-Beer-Quality-Manual-2019.pdf']
    ]
  },
  spirits: {
    start: 'Ripe barley for malt whisky',
    steps: [
      ['source-mill', 'Malt grist',
        'The maltster cleans and steeps harvested barley, allows it to germinate and dries it in a kiln. The mill cracks the malt to expose starch.',
        'cart', ['distilling-barley-harvest', 'distilling-grain-cleaner', 'distilling-steep', 'distilling-germination', 'distilling-kiln', 'malt-mill']],
      ['source-mash', 'Cooled sweet wort',
        'Malt enzymes turn starch into sugars in warm water. Sweet wort drains through the grain bed and passes through a cooler on its way to fermentation.',
        'pipe', ['whisky-mash', 'beer/heat-exchanger']],
      ['source-wash', 'Fermented malt wash',
        'In the washback, yeast converts sugars into alcohol and carbon dioxide. The foam comes from escaping gas. The fermented liquid goes to the still.',
        'pipe', ['washback']],
      ['source-still', 'Alcohol-rich vapour',
        'Heating the wash produces vapour richer in alcohol than the original liquid. The curved copper arm carries it to the condenser.',
        'pipe', ['pot-still']],
      ['source-coil', 'Clear new make spirit',
        'Cooling returns vapour to liquid. This model shows one pass. After distillation, the operator checks the spirit in the safe and collects the selected fraction.',
        'pipe', ['pot-still', 'spirit-sampling-safe', 'spirit-receiver']],
      ['source-oak', 'Mature malt whisky',
        'Oak contributes colour and flavour as the spirit rests. The keeper checks barrel condition over time and sends samples from mature casks for selection.',
        'check', ['whisky-casks', 'rickhouse-extraction', 'rickhouse-evaporation']],
      ['source-blend', 'Selected whisky at bottling strength',
        'The blender compares cask samples and combines selected lots. A strength check guides the addition of water before the whisky reaches the filler.',
        'pipe', ['@Cask sample glasses', 'spirit-density', 'whisky-bottling']],
      ['source-whisky-pack', 'Cases of sealed malt whisky',
        'The line fills and closes each bottle. The packer checks fill height and closure, applies the label and groups bottles into cases by lot.',
        'pack', ['whisky-bottling', 'wine/labelling-line']]
    ],
    sources: [
      ['Canada Malting · The malting process', 'https://canadamalting.com/process/'],
      ['Springbank · Malt whisky production', 'https://www.springbank.scot/about/process/'],
      ['Forsyths · Condensers', 'https://www.forsyths.com/distillation/condensers'],
      ['Forsyths · Spirit safes', 'https://www.forsyths.com/distillation/spirit-safes'],
      ['Agitator · Bottling', 'https://agitatordistillery.com/en/buteljering/']
    ]
  }
};
