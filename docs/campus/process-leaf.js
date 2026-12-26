// The tea shop and the kombucha kitchen take different portions from the
// same dryer. Keep their tools in the tea academy until the routes diverge.
const blackTea=[
  ['leaf-tips','Fresh tea shoots',
    'Pickers collect tender buds and young leaves in ventilated baskets. Loose packing protects the shoots on the way to the withering trough.',
    'cart',['leaf-basket']],
  ['leaf-roll','Coppery rolled leaves',
    'Air softens the leaves as they lose moisture. Rolling breaks cells, letting enzymes and oxygen develop colour and aroma on the trays.',
    'belt',['tea-1','tea-2','tea-3']]
];
const teaSource=['UK Tea & Infusions Association · Processing and blending','https://www.tea.co.uk/tea-processing-and-blending'];
const packing='carbonated/csd-casepacker';
const labeller='carbonated/csd-labeller';

export const leaf={
  coffee:{
    start:'Ripe Arabica cherries on the tree',
    steps:[
      ['leaf-cherry','Sorted ripe cherries',
        'Pickers leave green cherries on the branch. At the mill, the crew removes floating debris and sorts the ripe fruit before pulping.',
        'belt',['selective-picking','flotation-tank']],
      ['leaf-pulp','Washed parchment coffee',
        'The pulper strips off the fruit. A friction rotor loosens the sticky coating, then washing carries it away while parchment protects the seeds.',
        'cart',['cherry-pulper','demucilager','parchment-washer']],
      ['leaf-dry','Dry parchment coffee',
        'The rake turns a shallow layer so air reaches both sides. The attendant checks moisture before sending dry parchment coffee to the huller.',
        'cart',['raised-beds','moisture-meter']],
      ['leaf-hull','Graded green beans',
        'The huller removes brittle parchment. The mill separates stones, grades beans by size and diverts visible defects before roasting.',
        'cart',['parchment-huller','destoner','@Coffee sizing screen','coffee-1']],
      ['leaf-roast','Cooled roasted beans',
        'Beans tumble in the heated drum as colour and aroma develop. The cooling tray draws air through the beans to limit further roasting.',
        'cart',['coffee-2','coffee-3']],
      ['leaf-bag','Sealed whole-bean coffee',
        'The packer weighs whole beans into bags and seals each opening. A one-way valve releases carbon dioxide while limiting incoming air.',
        'pack',['@Whole-bean weigh hopper','@Valve bag sealer']]
    ],
    sources:[
      ['FAO · Harvesting and processing coffee','https://www.fao.org/4/ae939e/ae939e08.htm'],
      ['Bühler · Coffee processing','https://www.buhlergroup.com/global/en/industries/coffee.html']
    ]
  },
  tea:{
    start:'Buds and young tea leaves',
    steps:[
      ...blackTea,
      ['leaf-tea-pack','Sealed loose-leaf black tea',
        'Hot air arrests oxidation and dries the leaves. Screens grade the cooled tea by size before the packer seals each grade against moisture.',
        'pack',['tea-4','tea-5','barrier-packer']]
    ],
    sources:[teaSource,['Tea Research Institute of Sri Lanka · Tea drying','https://www.tri.lk/wp-content/uploads/2024/08/02-241-EE-Paper-I-Dr-K-Raveendran-TRI.pdf']]
  },
  kombucha:{
    start:'Buds and young tea leaves',
    steps:[
      ...blackTea.map(([id,out,text,mode,tools])=>[id,out,text,mode,tools.map(tool=>'tea/'+tool)]),
      ['leaf-tea-pack','Loose black tea for brewing',
        'Hot air stops oxidation and dries the leaves. After grading, the crew diverts loose tea into a covered kitchen bin before retail packing.',
        'cart',['tea/tea-4','tea/tea-5','@Covered tea bin']],
      ['leaf-steep','Cooled sweet tea',
        'The brewer weighs tea and sugar, prepares sweet tea and strains out the leaves. A cooler removes heat before the tea reaches the cellar.',
        'pipe',['ingredient-balance','kombucha-1','tea-screen','kombucha-2']],
      ['leaf-culture','Checked kombucha base',
        'A mixed culture transforms sweet tea into a tart drink. The analyst checks acidity and alcohol against the batch specification before release to finishing.',
        'pipe',['kombucha-3','sampling-valve','ph-meter','ethanol-analyser']],
      ['leaf-cold','Chilled bottled kombucha',
        'A screen catches coarse solids. The team adds carbonation, fills pressure-rated bottles and checks each closure and label. Cold storage slows further fermentation.',
        'pack',['kombucha-4','kombucha-5','kombucha-6','pack-inspection','cold-cellar']]
    ],
    sources:[teaSource,
      ['Kombucha Brewers International · Code of practice','https://kombuchabrewers.org/kombucha-code-of-practice/'],
      ['Kombucha Brewers International · Cold storage of raw kombucha','https://kombuchabrewers.org/kbi-official-guidance-cold-storage-for-raw-unpasteurized-kombucha/']
    ]
  },
  health:{
    start:'Fresh citrus and ginger',
    steps:[
      ['leaf-citrus','Sorted citrus and washed ginger',
        'The grader removes damaged fruit and checks the ginger lot. Separate washing removes loose soil before the crew prepares the fruit and rhizomes.',
        'cart',['botanical-sample','@Citrus wash tray','herb-wash']],
      ['leaf-press','Citrus juice and ginger extract',
        'A reamer squeezes citrus halves. Separately, sliced ginger travels against flowing water in the extractor. A filter removes suspended fibres from the extract.',
        'pipe',['juice/citrus-reamer','@Ginger slicer','health-1','health-2','health-3']],
      ['leaf-blend','Citrus and ginger blend',
        'The mixer distributes ginger extract through the citrus juice and beverage base. The operator checks acidity against the recipe before heating.',
        'pipe',['health-4','extract-ph']],
      ['leaf-heat','Heat-treated citrus blend',
        'The blend passes through a heater and holding section. The operator verifies the treatment record before the cooling section prepares the drink for filling.',
        'pipe',['health-5']],
      ['leaf-fill','Capped citrus bottles',
        'The protected filler meters the cooled blend into prepared bottles. The line closes them promptly and applies the citrus and ginger label.',
        'belt',['health-6',labeller]],
      ['leaf-case','Chilled cases of citrus blend',
        'The packer matches bottle labels to the blend record, groups the bottles and marks each closed case for chilled dispatch.',
        'pack',[packing]]
    ],
    sources:[
      ['Tetra Pak · Orange Book, fruit processing','https://orangebook.tetrapak.com/chapter/fruit-processing'],
      ['GEA · Countercurrent extraction','https://www.gea.com/en/products/dryers-particle-processing/extractors/contex-extractor/'],
      ['Tetra Pak · Processing at the juice packer','https://orangebook.tetrapak.com/chapter/processing-juice-packer']
    ]
  },
  protein:{
    start:'Mature yellow pea pods',
    steps:[
      ['leaf-peas','Clean dry peas',
        'A combine separates dry peas from the crop. The grader checks the incoming lot, then a cleaner removes chaff and stones to protect the mill.',
        'cart',['pulse-combine','pulse-sample','pulse-cleaner']],
      ['leaf-mill','Protein-rich pea flour',
        'The dehuller strips off seed coats. Fine milling frees starch granules, then airflow separates the finer protein-rich fraction for the shake.',
        'cart',['pulse-huller','pulse-fine-mill','protein-air-classifier']],
      ['leaf-blend','Hydrated pea shake',
        'The mixer draws powder into circulating liquid. The flour hydrates as the tank stirs, then a homogenizer breaks down remaining clusters before heating.',
        'pipe',['protein-1','protein-2','protein-5']],
      ['leaf-heat','Heat-treated pea shake',
        'This line uses ultra-high temperature treatment. A closed cooling circuit removes heat after the holding section, keeping processed shake separate from the coolant.',
        'pipe',['protein-4']],
      ['leaf-fill','Sealed shake bottles',
        'An aseptic filler protects the treated shake as it enters prepared bottles. The line seals each bottle before applying the pea protein label.',
        'belt',['protein-6',labeller]],
      ['leaf-case','Cased pea protein shakes',
        'The packer verifies the protein label and lot code before closing the cartons. The campus sends this particular shake through chilled distribution.',
        'pack',[packing]]
    ],
    sources:[
      ['Bühler · Pulses to protein concentrate and starch','https://www.buhlergroup.com/global/en/process-chains/from-pulses-to-protein-concentrate-and-starch-fraction.html'],
      ['Silverson · Mixing plant-based drinks','https://www.silverson.com/us/resource-library/application-reports/manufacture-of-plant-based-milk-alternatives'],
      ['Tetra Pak · Plant-based beverage processing','https://www.tetrapak.com/en-ca/insights/food-categories/plant-based-products/how-to-convert-your-existing-dairy-production-line']
    ]
  },
  energy:{
    start:'Ripe guarana fruit',
    steps:[
      ['leaf-guarana','Identified guarana extract',
        'Why does guaraná look like an eye? As the red fruit splits, you can see the shiny black seed and the white tissue wrapped around it, called an aril. The seed supplies caffeine. A lab measures it in each batch of extract.',
        'check',['@Guarana seed tray','@Supplier extraction vessel','ingredient-chromatography']],
      ['leaf-dose','Measured guarana portion',
        'The technician checks the lot report against the recipe and verifies the portion by weight. A metering pump transfers the extract to the premix.',
        'pipe',['ingredient-balance','energy-2']],
      ['leaf-blend','Still guarana blend',
        'The dissolver mixes the measured ingredients with prepared water. The final blender distributes the premix throughout the batch before thermal treatment.',
        'pipe',['energy-1','energy-3','energy-4']],
      ['leaf-heat','Conditioned guarana drink',
        'The still drink flows through separate heating, holding and cooling sections. The technician checks the recorded process before releasing it to the filler.',
        'pipe',['energy-5']],
      ['leaf-fill','Capped guarana bottles',
        'The still-drink filler meters each portion into a prepared bottle. After capping, the line applies the label for that batch and serving size.',
        'belt',['energy-6',labeller]],
      ['leaf-case','Cased guarana drinks',
        'The team compares caffeine per serving with the label, matches bottles to the order and seals the coded cartons for dispatch.',
        'pack',[packing]]
    ],
    sources:[
      ['FDA · Spilling the Beans on Caffeine','https://www.fda.gov/consumers/consumer-updates/spilling-beans-how-much-caffeine-too-much'],
      ['GEA · Beverage batch mixing','https://www.gea.com/en/products/mixers-blenders/liquid-mixers/dibatch-batch-mixer/'],
      ['Agilent · Food and beverage chromatography','https://www.agilent.com/cs/library/applications/5991-6580EN.pdf'],
      ['KROHNE · Soft drink production','https://krohne.com/en/industries/food-beverage-industry/soft-drinks-and-mineral-water-production-food-beverage-industry']
    ]
  }
};
