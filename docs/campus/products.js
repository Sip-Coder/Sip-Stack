// The last four stops follow each shipment from dispatch to the distributor,
// then compare service at the restaurant with sale at the shop.
export const products = {
  water: {
    product: 'Still spring water',
    start: 'Follow a drop from the hillside spring to a sealed blue bottle.',
    finish: [
      'The packer matches the bottle code to the spring water test results.',
      'The receiver looks for cracked glass and broken cap rings.',
      'The server opens a sealed bottle of still water at the table.',
      'Look for the spring’s name on the label to trace the water back uphill.'
    ],
    question: 'Which check can detect harmful microbes?',
    correct: 'A laboratory test',
    other: 'A check for cloudiness',
    why: 'Even clear spring water can carry microbes that only a specific test will reveal.'
  },
  juice: {
    product: 'Orange juice',
    start: 'See how the press draws bright juice from a thick-skinned orange.',
    finish: [
      'The orchard crew scans the pasteurized juice into a chilled shipment.',
      'The receiver checks that the juice stayed cold on the road.',
      'A gentle turn of the bottle lifts settled pulp back into the pour.',
      'The clerk moves the juice with the earliest use-by date to the front of the cooler.'
    ],
    question: 'Why keep this juice cold after pasteurization?',
    correct: 'To slow spoilage',
    other: 'To keep pulp suspended',
    why: 'Brief heating reduces harmful microbes, and chilling slows the growth of those that remain.'
  },
  milk: {
    product: 'Whole milk',
    start: 'Watch the dairy separate cream from milk, then blend the two back together.',
    finish: [
      'The dairy checks the fat content on the cartons against the whole milk order.',
      'Cold cartons with dry seams pass the receiving check.',
      'Whole milk gives the café’s morning coffee a rounded, creamy texture.',
      'Compare the grams of fat in equal servings of whole and skim milk.'
    ],
    question: 'How does the dairy set the milk’s fat content?',
    correct: 'Adjust the share of cream',
    other: 'Adjust pasteurization time',
    why: 'Cream holds most of the milk fat, so its share of the blend determines the final percentage.'
  },
  wine: {
    product: 'Barrel-aged red wine',
    start: 'Follow the hillside harvest and watch a floating cap of grape skins turn the wine red.',
    finish: [
      'The cellar checks that the vintage on each case matches the requested harvest year.',
      'The receiver looks for heat damage such as a raised cork or wine seeping past it.',
      'The sommelier pairs the red’s firm tannins with a rich dish.',
      'The shop notes the wine’s time in oak to help shoppers anticipate aromas of toast.'
    ],
    question: 'Why push the floating skins back into the juice?',
    correct: 'To draw out color and tannins',
    other: 'To separate the clear wine',
    why: 'Wetting the skins helps their pigments and tannins pass into the fermenting juice.'
  },
  beer: {
    product: 'Golden ale',
    start: 'Trace a kernel of barley all the way to the foam on a golden ale.',
    finish: [
      'The brewer scans the sealed keg and checks its size against the order.',
      'The distributor keeps the keg cold so the ale holds its dissolved gas.',
      'The server tilts the glass, then straightens it to build a small head of foam.',
      'The shop lists the keg deposit separately so buyers know what they can reclaim.'
    ],
    question: 'Where does this ale get most of its bitterness?',
    correct: 'Hops in the boil',
    other: 'Malt in the mash',
    why: 'Boiling changes hop acids into bitter compounds that balance the malt’s sweetness.'
  },
  spirits: {
    product: 'Malt whisky',
    start: 'Find out how clear spirit from a copper still takes on the color of honey.',
    finish: [
      'A scan confirms the whisky’s batch and bottling strength before loading.',
      'The receiver stores whisky upright to keep the spirit away from the cork.',
      'The sommelier pairs the whisky’s toasted oak notes with roasted nuts.',
      'The shop distinguishes time spent in oak from the year the whisky was bottled.'
    ],
    question: 'When does this whisky develop its oak character?',
    correct: 'While resting in the cask',
    other: 'While resting in the bottle',
    why: 'Contact with the cask adds color and wood aromas, and that extraction ends at bottling.'
  },
  coffee: {
    product: 'Arabica coffee',
    start: 'Follow the seeds inside a ripe coffee cherry into the turning drum of a roaster.',
    finish: [
      'The roaster checks the roast date and the one-way valve on each bag.',
      'The distributor keeps the coffee dry and protects the bag seals.',
      'The café grinds beans to order to catch the aromas released by grinding.',
      'The valve on the coffee bag releases gas and blocks incoming air.'
    ],
    question: 'What builds up inside a bag of freshly roasted beans?',
    correct: 'Carbon dioxide from roasting',
    other: 'Steam from washing the fruit',
    why: 'Roasting forms carbon dioxide inside the beans, which release it gradually after cooling.'
  },
  tea: {
    product: 'Black tea',
    start: 'Watch tender green tips turn coppery as air reaches the rolled leaves.',
    finish: [
      'The packing team checks that each pouch keeps the dried leaves sealed against moisture.',
      'The distributor stores tea away from strong scents that the leaves can absorb.',
      'A clear cup shows the amber color that developed as the rolled leaves oxidized.',
      'The shop’s brewing guide pairs a measure of loose leaf with a steeping time.'
    ],
    question: 'Why roll the leaves before oxidation?',
    correct: 'To break open leaf cells',
    other: 'To dry the leaves completely',
    why: 'As cells break open, enzymes help oxygen react with leaf compounds to develop flavor.'
  },
  kombucha: {
    product: 'Kombucha',
    start: 'Follow a pot of sweet black tea as a living culture gives it a tang.',
    finish: [
      'The team sends the bottled kombucha straight into chilled transport.',
      'The receiver checks the temperature and sets aside any bulging bottles.',
      'The server opens a cold bottle slowly to control the release of bubbles.',
      'The refrigerated shelf helps keep this live kombucha from growing too fizzy.'
    ],
    question: 'What does chilling do to the live culture?',
    correct: 'Slows its activity',
    other: 'Stops fermentation for good',
    why: 'Cold slows fermentation, but the culture can still produce gas and build pressure.'
  },
  health: {
    product: 'Citrus & ginger blend',
    start: 'See how the lab balances sharp citrus juice with the warmth of ginger.',
    finish: [
      'The team checks the citrus and ginger ingredient list against the blend record.',
      'The receiver checks the chilled bottles for sticky traces of leaking juice.',
      'The server describes the ginger’s warming finish alongside a bright citrus salad.',
      'The shelf shows sugar per 100 mL so shoppers can compare different bottle sizes.'
    ],
    question: 'Which figures compare sugar concentration fairly?',
    correct: 'Grams per 100 mL',
    other: 'Grams per bottle',
    why: 'Using equal volumes shows which blend contains more sugar in the same size glass.'
  },
  protein: {
    product: 'Pea protein shake',
    start: 'Track yellow peas through a mill and see how moving air sorts their flour.',
    finish: [
      'The packer matches the shake’s protein per serving to the batch record.',
      'The distributor checks the cooler log before splitting the order of chilled shakes.',
      'The server names peas as the protein source when a guest asks about ingredients.',
      'The label gives grams of protein per serving and the number of servings in a bottle.'
    ],
    question: 'Which step separates protein-rich flour from starch?',
    correct: 'Air classification',
    other: 'Homogenization',
    why: 'Moving air sorts fine, protein-rich particles from larger starch granules before blending.'
  },
  energy: {
    product: 'Guarana energy drink',
    start: 'See how the lab measures the caffeine that guarana seeds bring to a drink.',
    finish: [
      'The lab checks the caffeine figure on the label against the measured guarana extract.',
      'The distributor matches bottle sizes to orders for the still energy drink.',
      'The server flags guarana when a guest asks for a caffeine-free option.',
      'The shelf label lists caffeine in milligrams separately from calories.'
    ],
    question: 'Which number tells a guest how much caffeine is in a serving?',
    correct: 'Milligrams of caffeine',
    other: 'Calories per serving',
    why: 'Calories measure food energy, while the caffeine figure measures the amount of stimulant.'
  },
  carbonated: {
    product: 'Lime soda',
    start: 'Follow a squeeze of lime into a cold drink that fizzes as the cap comes off.',
    finish: [
      'The crew checks the lime soda closures for a tight seal that holds pressure.',
      'The distributor keeps the soda cold and avoids shaking the cases.',
      'A slow pour down the side of a tilted glass preserves the lime soda’s sparkle.',
      'The shop rotates cold bottles so the oldest lime soda sells first.'
    ],
    question: 'Which pour keeps the lime soda fizzy for longer?',
    correct: 'A gentle pour down the side',
    other: 'A high pour into the center',
    why: 'Less splashing lets more carbon dioxide stay dissolved in the soda.'
  },
  fermented: {
    product: 'Dry apple cider',
    start: 'Follow sweet apple juice through the change that makes a dry, still cider.',
    finish: [
      'The packing team checks the cider’s alcohol content against the order.',
      'The distributor separates chilled cases of still cider from sparkling varieties.',
      'The sommelier pairs the dry cider’s crisp acidity with a creamy cheese.',
      'On the cider label, “dry” means little sweetness and “still” means no fizz.'
    ],
    question: 'Why does this cider taste less sweet than apple juice?',
    correct: 'Yeast consumed apple sugars',
    other: 'Pressing removed the sugars',
    why: 'Yeast converts sugars in the juice into alcohol and carbon dioxide, leaving less sweetness.'
  },
  regional: {
    product: 'Agua de jamaica',
    start: 'Watch dried hibiscus turn hot water ruby red in this Mexican agua fresca.',
    finish: [
      'The team scans the chilled, lightly sweetened hibiscus drink into the order.',
      'The receiver checks that the hibiscus drink stayed cold after its hot steep.',
      'The server pairs the tart, chilled agua de jamaica with a savory taco.',
      'The shop names the dried hibiscus calyces that give the drink its deep red color.'
    ],
    question: 'Which part of the hibiscus colors this drink?',
    correct: 'The fleshy calyx',
    other: 'The flower petals',
    why: 'The calyx surrounds the developing seed pod and releases its red pigments into hot water.'
  }
};
