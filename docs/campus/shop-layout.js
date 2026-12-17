// Read the store from the entrance looking north. Each aisle has two
// opposing pairs of shelves and ends at one section of the cooler wall.
const bay=(id,name,form,styles,detail)=>({id,name,form,styles,detail});
const rows=[
  ['Whiskey',0x923b31,
    bay('american','American whiskey','amber',['Bourbon','Rye whiskey','Tennessee'],
      'Bourbon starts with at least 51% corn. American rye whiskey starts with at least 51% rye. Look for the grain or style on the label before comparing age statements.'),
    bay('scotch','Scotch whisky','amber',['Single malt','Blended malt','Blended Scotch'],
      'Scotch comes from Scotland. A single malt comes from one distillery and uses malted barley. A blended Scotch combines malt and grain whiskies. Both belong in this section.'),
    bay('irish','Irish whiskey','amber',['Pot still','Single malt','Blended Irish'],
      'Look for Ireland on the label. Irish whiskey includes blends, single malts and pot still whiskey. The last of these uses both malted and unmalted barley.'),
    bay('world','World whisky','amber',['Canadian','Japanese','Indian malt'],
      'These bottles are grouped by origin. A Canadian whisky can be called rye without meeting the American rye grain rule. Check the country before interpreting the style.'),
    bay('lager','Cold lager','beer',['Pilsner','Helles','Dark lager'],
      'Compare the pale lagers with the dark ones. The lager family spans both ends of this color range.')],
  ['Spirits',0x175755,
    bay('vodka','Vodka','clear',['Grain vodka','Potato vodka','Citrus vodka'],
      'Look for vodka on the label. Different starting materials can produce a similarly neutral spirit. Flavored versions often sit at one end of the same shelf.'),
    bay('gin','Gin','clear',['London dry','Old Tom','Dry gin'],
      'Juniper gives gin its defining character. Look for the style next. London dry describes how the gin is made and can appear on a bottle produced outside London.'),
    bay('rum','Rum','amber',['White rum','Aged rum','Dark rum'],
      'Look for a sugarcane origin, such as molasses or fresh cane juice. A dark color alone cannot tell you the rum’s age. Check the age statement and origin.'),
    bay('agave','Tequila & mezcal','clear',['Blanco','Reposado','Mezcal'],
      'Tequila uses blue Weber agave. Mezcal can use several agave species. These Mexican spirits share a shelf here, with tequila grouped by styles such as blanco and reposado.'),
    bay('ale','Cold ale','can',['Pale ale','IPA','Stout'],
      'All three styles in these six doors are ales. Check aisle 5 for the main beer selection.')],
  ['Liqueurs',0x763753,
    bay('cordial','Cordials & liqueurs','liqueur',['Orange','Coffee','Herbal'],
      'Look for a sweetened, flavored spirit. In US liquor stores, cordial and liqueur often mean the same thing. Compare orange liqueur here with citrus vodka in aisle 2.'),
    bay('creams','Cream liqueurs','cream',['Irish cream','Cocoa cream','Coffee cream'],
      'Cream liqueurs often contain dairy. Check allergens and the storage directions. Crème de cassis is a blackcurrant liqueur and its name alone does not indicate dairy.'),
    bay('brandy','Brandy','amber',['Cognac','Armagnac','Apple brandy'],
      'Brandy is distilled from wine or fermented fruit. Cognac and Armagnac come from specific French regions. Compare apple brandy with hard cider in aisle 5. Only one has been distilled.'),
    bay('bitters','Aperitifs & amari','liqueur',['Bitter aperitif','Amaro','Herbal bitter'],
      'Many amari are bittersweet herbal liqueurs. This store keeps them beside the cordials. For a wine-based aperitif such as vermouth, cross to the fortified wines in aisle 4.'),
    bay('cold-cider','Chilled cider','can',['Dry cider','Pear perry','Rosé cider'],
      'Hard cider starts with fermented apple juice and perry with pears. These cans often share a cooler with beer because the pack sizes and storage needs overlap.')],
  ['Wine',0x78253e,
    bay('red','Red wine','wine',['Cabernet','Pinot noir','Rioja'],
      'A grape name such as Pinot noir and a place name such as Rioja can both guide you to a red wine. Find the country and region to see how the shelf is organized.'),
    bay('white','White & rosé','wine',['Chardonnay','Riesling','Dry rosé'],
      'Rosé often gets its pink color from brief contact with red grape skins. Here it sits next to white wines, with a second selection across the back in the cooler.'),
    bay('sparkling','Sparkling wine','sparkling',['Champagne','Cava','Prosecco'],
      'Champagne, Cava and Prosecco are distinct protected names. This store groups these wines by their bubbles first, then by origin. Look for the sweetness term on the bottle.'),
    bay('fortified','Fortified wine','wine',['Port','Sherry','Vermouth'],
      'These wines have added spirit. Vermouth also contains botanicals. You might use it with gin, but its wine base explains why it sits here. Check the storage advice after opening.'),
    bay('cold-wine','Chilled wine','sparkling',['White wine','Rosé','Sparkling'],
      'This is a second location for selected wines from aisle 4. The cooler groups them by serving temperature. The main wine shelves hold the broader choice by style and origin.')],
  ['Beer & cider',0x815124,
    bay('beer','Beer styles','beer',['Lager','Ale','Wheat beer'],
      'Try sorting by style before pack size. Lager and ale are broad fermentation families. Wheat describes an ingredient and can appear in different styles.'),
    bay('cider','Hard cider & perry','beer',['Apple cider','Pear perry','Fruit cider'],
      'These drinks come from fermented fruit. Here the sealed bottles sit beside beer because the packs fit similar shelves. Check the alcohol statement to distinguish hard cider from apple juice.'),
    bay('rtd','Canned cocktails','can',['Gin & tonic','Rum & cola','Spritz'],
      'Ready-to-drink describes the package and convenience. A canned cocktail can have a spirit, malt or wine base. Look for the base and alcohol by volume on each label.'),
    bay('seltzer','Hard seltzer','can',['Lime','Berry','Grapefruit'],
      'Look for the alcohol statement. Hard seltzers can be fermented or made with added spirits. Similar-looking sparkling waters in aisle 6 can contain no alcohol at all.'),
    bay('cold-cans','Chilled cans','can',['Hard seltzer','Canned cocktail','Mixed pack'],
      'This cooler groups several ready-to-drink products together. Read the base ingredient and alcohol by volume on the individual can. Similar cans can have different strengths.')],
  ['Mixers & more',0x285379,
    bay('mixers','Mixers','soft',['Tonic water','Ginger beer','Club soda'],
      'Tonic contains quinine. Club soda is carbonated water with added minerals. The ginger beer stocked here is a soft drink. Check the label when names cross categories.'),
    bay('zero','Alcohol-free','can',['0.0% lager','Hop water','0.0% spritz'],
      'A separate shelf helps shoppers distinguish these drinks from similarly packaged alcoholic options. Compare the stated alcohol content. Label rules for non-alcoholic drinks vary by country.'),
    bay('pantry','Coffee & tea','soft',['Coffee beans','Black tea','Herbal tea'],
      'This dry bay holds sealed coffee and tea. Light, moisture and strong odors affect their flavor. Check the package for its date and storage guidance.'),
    bay('water','Water & soda','soft',['Spring water','Sparkling','Cola'],
      'Look for the source on a water label and the ingredients on a soda. Carbonation describes bubbles. It does not tell you whether a drink contains alcohol.'),
    bay('fresh','Cold drinks','soft',['Juice','Milk','Kombucha'],
      'These packages carry refrigeration directions. The cooler maintains the cold chain from delivery to display. Find the date code and compare it with a shelf-stable product in aisle 6.')]
];

export const aisles=rows.map(([name,color,...bays],i)=>{
  const x=5*i-12.5,number=String(i+1).padStart(2,'0');
  const faces=bays.map((bay,j)=>{
    const cold=j===4, side=j%2?1:-1;
    const wall=i===0&&side===-1||i===rows.length-1&&side===1;
    // Each style has two adjacent doors. The frames, stock, tap targets
    // and study guide all use these positions and store-wide numbers.
    const doors=cold?Array.from({length:6},(_,j)=>{
      const slot=Math.floor(j/2),width=5/6;
      return {number:6*i+j+1,slot,style:bay.styles[slot],width,x:x+(j-2.5)*width};
    }):null;
    return {...bay,number,color,cold,doors,width:cold?5:5.4,
      x:cold?x:x+side*(wall?2.9:1.9),z:cold?-14:j<2?4.7:-4.7,
      yaw:cold?0:-side*Math.PI/2};
  });
  return {x,name,number,color,faces};
});
export const faces=aisles.flatMap(a=>a.faces);

// Five locked endcaps face the middle crossing. The long staffed counter looks
// back into the store from the entrance wall. Each bay has its own lesson.
export const counterBays=[
  ['bourbon','Bourbon','Single barrel tells you the bourbon came from one barrel. Straight bourbon must age at least two years. A bottle can qualify for both descriptions. Compare the labels with aisle 1.'],
  ['scotch','Scotch whisky','The single malt on the left says 12 years. The blend on the right says 18. A Scotch age statement refers to the youngest whisky in the bottle, even when the blend includes older whiskies.'],
  ['brandy','Brandy','These decanters look alike. Read the place names on their labels. Cognac on the left and Armagnac on the right are grape brandies from different regions of France. Find the main brandy shelf in aisle 3.'],
  ['rum','Aged rum','Compare the 6-year cane juice rum on the left with the 10-year molasses rum on the right. Look for the age on each label. Color alone is an unreliable guide to time in wood.'],
  ['agave','Tequila','Reposado and añejo describe aging categories. Añejo tequila spends at least a year in oak. Find the same terms in the locked case beside aisle 2 at the middle crossing.']
].map(([id,name,detail],i)=>({id,name,detail,x:-12.5+1.5*i,z:14.25,w:1.5,d:.86,h:1.1,front:-1}));

// One family per endcap, in order from the whiskey aisle to the mixers.
// Reuse the counter's identifiers so the header, rail and stock always agree.
const caseNotes=[
  ['scotch','Compare the tall single malt with the rounded blend. A single malt comes from one distillery. A blend can include malt and grain whisky. The age on either refers to the youngest whisky in the bottle.'],
  ['agave','Look for reposado on the left and añejo on the right. Añejo tequila spends at least a year in oak. A sculpted stopper tells you about the packaging. Read the label to learn how long the spirit rested.'],
  ['brandy','Find Cognac and Armagnac in the curved decanters. Both are French grape brandies named for their regions. A crystal-style stopper can appear on either. Compare their origins on the brandy shelf in aisle 3.'],
  ['rum','Compare the cane juice rum on the left with the molasses rum on the right. Both start with sugarcane. The squat bottle and heavy base are design choices. Look for the raw material and age on the label.'],
  ['bourbon','Look for straight bourbon and single barrel bourbon in the square bottles. Straight bourbon spends at least two years in new charred oak. Single barrel tells you how many barrels supplied a bottling. Both descriptions can apply together.']
];
export const reserveCases=caseNotes.map(([id,detail],i)=>({
  id,name:counterBays.find(b=>b.id===id).name,detail,x:5*i-10,z:-1.64,w:1.5,d:.7,h:2.1,front:1
}));
