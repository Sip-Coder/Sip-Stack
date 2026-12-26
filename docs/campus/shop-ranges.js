// The sequence here is the physical order when standing in front of a bay.
// Optional tint and package overrides keep a mixed shelf true to its labels.
export const ranges={
  cordial:[
    ['Triple sec','An orange liqueur, usually clear and often described as dry. Check sugar and strength separately. The name alone does not guarantee either.',0xb8d1c9],
    ['Curaçao','Orange liqueur named for the island, associated with bitter orange peel. Clear, amber and blue versions exist. The names Curaçao and triple sec can overlap.',0xdd7621],
    ['Cherry','Compare sweet cherry liqueur with kirsch on the back left. Kirsch is a distillate of fermented cherries.',0x882032],
    ['Crème de cassis','A sweet blackcurrant liqueur. Crème often signals sweetness and texture. It does not by itself mean dairy.',0x46172f],
    ['Elderflower','A floral liqueur made with blossoms. A nonalcoholic elderflower cordial can be a syrup. Check the alcohol statement.',0xccac5c],
    ['Herbal','Leaves, roots and spices can flavor a sweet liqueur. For the bittersweet amaro family, continue to the back right.',0x305c20],
    ['Anisette','Sweet anise liqueur. Compare it with ouzo, arak, pastis and absinthe on the back right. Shared anise aromas do not make them interchangeable.',0xa5c4b5]
  ],
  creams:[
    ['Irish cream','A blend of Irish whiskey, cream and flavorings. Read the storage guidance and check the milk allergen statement.',0x291916],
    ['Cocoa cream','This example combines chocolate flavors and dairy cream. Crème de cacao can also be sold without dairy.',0x6b321f],
    ['Coffee cream','Look for cream and coffee on the label. Compare with the coffee liqueur at the far right.',0xc69467],
    ['Amaretto','An almond-like flavor can come from apricot kernels or almonds. Confirm the actual ingredients and allergen information.',0x8c3814],
    ['Hazelnut','A nut liqueur with a toasted hazelnut aroma. A nut liqueur need not contain cream.',0xd78a2a],
    ['Nocino','This Italian walnut liqueur is traditionally made with green walnuts. Look for the nut and origin on the label.',0x401d0b],
    ['Coffee','Coffee liqueurs can use rum or other spirits. Compare with coffee cream and check for milk separately.',0x241413]
  ],
  brandy:[
    ['Cognac','Grape brandy from the delimited Cognac region of France. Its place name carries production rules.'],
    ['Armagnac','Grape brandy from Gascony in southwest France. Compare the origin with Cognac before looking at age.'],
    ['Apple brandy','Distilled from fermented apple juice or cider. Compare this with a brandy that has apple flavor added.',0xa5531d],
    ['Kirsch','A typically dry cherry brandy distilled from fermented cherries. Compare with sweet cherry liqueur at the front left.',0xc7dbd8],
    ['Fruit Schnaps','In German-speaking regions, Schnaps can mean a spirit such as a dry pear distillate. Check the source fruit.',0xa7c6b8],
    ['Flavored brandy','Start with brandy, then add flavor. Peach-flavored brandy and brandy distilled from fermented peaches describe different routes.',0xcc7633],
    ['Peach schnapps','Many US peach schnapps are sweet, flavored liqueurs. We shelve them beside fruit spirits for comparison. Check the legal description.',0xe6af77]
  ],
  bitters:[
    ['Bitter aperitif','An aperitif is served before a meal. It can be a bitter spirit or a wine such as vermouth in aisle 05. The word describes the occasion.',0xd1311e],
    ['Amaro','Amari is the plural of amaro. These Italian-style bittersweet herbal drinks are often served after a meal. Concentrated cocktail bitters usually come in much smaller bottles.',0x502415],
    ['Fernet','A particularly bitter, aromatic style of amaro. Look for herbal and spice notes. Some examples have a minty character.',0x172f15],
    ['Ouzo','Greek or Cypriot anise-flavored spirit. Water can disperse the anise oil into tiny droplets and turn the drink cloudy.',0xb3d4e7],
    ['Arak','A Levantine spirit traditionally made from grapes and flavored with anise. Similar-sounding arrack can be a different spirit.',0xd0e1d9],
    ['Pastis','A French anise-flavored aperitif with licorice character. It often turns cloudy when diluted.',0xbf7b21],
    ['Absinthe','A spirit associated with wormwood, anise and fennel. It can be clear or green. For sweet anisette, return to the front left.',0x668234]
  ],
  mixers:[
    ['Tonic water','Quinine gives tonic its bitterness. Check for sugar or sweeteners. A four-pack of 200 mL glass bottles contains 800 mL.'],
    ['Light tonic','Compare grams of sugar per equal volume with regular tonic. Light and sugar-free make different claims.'],
    ['Elderflower tonic','Look for quinine and floral flavor. Compare with sweet elderflower liqueur in aisle 03.'],
    ['Club soda','Carbonated water with added mineral salts. Compare the ingredients and sodium with plain sparkling water.'],
    ['Ginger ale','Often a milder ginger soft drink. Look for regular and zero-sugar versions, then compare a single can with a sharing bottle.'],
    ['Ginger beer','This mixer is alcohol-free and has a stronger ginger bite. Other ginger beers can contain alcohol. Check the label.'],
    ['Grapefruit soda','Compare juice content and sweetness. A carton of six 150 mL cans totals 900 mL. Eight of the same cans total 1.2 L.'],
    ['Lime soda','A sparkling citrus mixer. Compare the flavoring and sweetener with lime hard seltzer in aisle 06.']
  ],
  red:[
    ['Cabernet Sauvignon','Compare Napa Valley in California with Coonawarra in Australia. Both grow Cabernet Sauvignon. A Bordeaux blend in aisle 05 may use it too.'],
    ['Merlot','Look for Washington State or Chile’s Central Valley. Compare with Merlot in the blends of Bordeaux’s Right Bank.'],
    ['Pinot noir','Oregon’s Willamette Valley and New Zealand’s Central Otago grow Pinot noir. Look for red Burgundy in aisle 05.'],
    ['Malbec','Mendoza in Argentina is a major home for Malbec. The same grape also anchors many reds from Cahors in France.']
  ],
  white:[
    ['Chardonnay','Look for Australia’s Margaret River or California’s Sonoma Coast. Chablis in aisle 05 is also Chardonnay. Check the label for clues about oak.'],
    ['Sauvignon blanc','Compare Marlborough in New Zealand with Chile’s Casablanca Valley. The white wines of Sancerre in France also use this grape.'],
    ['Riesling','Try Clare Valley in Australia or the Finger Lakes in New York. Look for a sweetness scale, since Riesling can be dry or sweet.'],
    ['Pinot gris','Oregon Pinot gris and Italian Pinot grigio share a grape. Naming and winemaking choices vary by producer.']
  ],
  bold:[
    ['Syrah / Shiraz','Two names for one grape. Compare Australian Shiraz from Barossa Valley with Syrah from Washington’s Columbia Valley.'],
    ['Zinfandel','California’s Lodi is known for this grape. Italian Primitivo is the same variety. White Zinfandel is usually a pink wine.'],
    ['Carménère','Look in Chile’s Colchagua Valley. The grape was long mistaken for Merlot in Chile.'],
    ['Pinotage','This South African cross of Pinot noir and Cinsaut has its own name. Look for Stellenbosch on the label.']
  ],
  aromatic:[
    ['Chenin blanc','South Africa’s Swartland grows Chenin blanc. Compare with Vouvray in France’s Loire Valley.'],
    ['Torrontés','Look for Cafayate in Argentina. A floral aroma does not guarantee a sweet wine.'],
    ['Viognier','Look for examples from Virginia and California. Compare with Condrieu in France’s northern Rhône.'],
    ['Grenache rosé','Grenache is a red grape. Brief contact with the skins can give an Australian rosé its pink hue.',0xe59881]
  ],
  france:[
    ['Bordeaux','France · Red Bordeaux often blends Cabernet Sauvignon and Merlot. Look for the individual varieties across the aisle in 04.'],
    ['Burgundy','France · Pinot noir and Chardonnay are the key grapes. Chablis is a white Burgundy made from Chardonnay.'],
    ['Rhône Valley','France · Syrah is the main red grape in the north. In the south, Grenache is often part of a blend.'],
    ['Piedmont','Italy · Barolo and Barbaresco are two places to look for wines made from Nebbiolo.'],
    ['Tuscany','Italy · Chianti is based on Sangiovese. Tuscany also grows international grapes such as Cabernet Sauvignon.']
  ],
  worldWine:[
    ['Rioja','Spain · Tempranillo is prominent in the reds. Rioja also produces white and rosé wines.'],
    ['Mosel','Germany · Look for Riesling. Trocken means dry. The region alone cannot tell you how sweet a wine will taste.',0xb09a52,'wine'],
    ['Kakheti','Georgia · Look for red Saperavi and white Rkatsiteli. Some wines are made in clay vessels called qvevri.'],
    ['Stellenbosch','South Africa · Look for Cabernet Sauvignon, Pinotage or Chenin blanc. You can also find these grapes by name in 04.'],
    ['Mendoza','Argentina · Compare a regional label from the Uco Valley with a Malbec in aisle 04. Other grapes also grow here.'],
    ['Marlborough','New Zealand · Sauvignon blanc is a signature grape. The region also produces Pinot noir.',0x70813b]
  ],
  sparkling:[
    ['Champagne','France · A protected origin. The bubbles develop through a second fermentation in the bottle.'],
    ['Cava','Spain · A protected sparkling wine made by the traditional bottle method. Look for the designation on the label.'],
    ['Prosecco','Italy · Based on Glera. Sparkling versions commonly develop bubbles in a tank.'],
    ['Moscato d’Asti','Italy · This sweet, lightly sparkling wine from Piedmont uses Moscato Bianco. Chilling interrupts fermentation, leaving grape sugar and a lower alcohol level.',0x737332]
  ],
  fortified:[
    ['Port','Portugal · The Douro Valley is the origin of Port. Compare ruby and tawny styles.'],
    ['Sherry','Spain · Look for the Jerez area. Compare a dry Fino with a sweet Pedro Ximénez.'],
    ['Madeira','Portugal · This fortified wine from the island of Madeira undergoes heating during maturation.'],
    ['Vermouth','Look for examples from Turin in Italy or Chambéry in France. This aromatized wine can be an aperitif. Compare the bitter liqueurs in aisle 03.']
  ]
};
