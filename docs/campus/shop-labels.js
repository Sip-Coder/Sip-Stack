// Match the three printed blocks from left to right when facing the shelf.
// Keep the surrounding shelf lesson available when a student compares labels.
const notes={
  american:[
    'The grain mix must be at least 51% corn. Look for a US origin and a reference to new charred oak.',
    'The 51% minimum now applies to rye. Compare the grain with bourbon on the same rack.',
    'This name identifies a US state. Look for a mention of charcoal mellowing, a traditional Tennessee step.'],
  scotch:[
    'Malted barley, pot stills and one Scottish distillery. Several casks can go into the same bottle.',
    'Single malts from more than one distillery make up the blend.',
    'Both malt whisky and grain whisky go into this blend. Look for the word “malt” to distinguish the neighboring category.'],
  irish:[
    'Irish pot still whiskey uses a mix of malted and unmalted barley. Look for the still type on the label.',
    'One Irish distillery makes this whiskey from malted barley. Compare the origin with the Scotch section.',
    'A blend combines more than one Irish whiskey type, such as grain and pot still.'],
  world:[
    'Canadian whisky may carry the word “rye” even when another grain makes up most of the blend.',
    'Check the origin statement. Japanese lettering alone cannot tell you where a whisky was distilled.',
    'This label identifies India as the origin and malt as the style. Compare the grain with the Irish single malt.'],
  lager:[
    'A pale lager style with roots in Plzeň, in today’s Czech Republic.',
    'A pale German lager associated with Munich, often with a softer malt emphasis than pilsner.',
    'Darker malts can give a lager brown or nearly black color. Look for names such as Dunkel or Schwarzbier.'],
  vodka:[
    'Wheat, corn and rye are possible starting materials. Grain alone cannot distinguish vodka from whiskey.',
    'Potatoes supply the starch. Compare the ingredient with the grain vodka next to it.',
    'Citrus describes added flavor. Compare this with the sweetened orange liqueur in aisle 3.'],
  gin:[
    'A production style with strict limits on added sweetening. The name can appear on gin made outside London.',
    'A historical style often sweeter than London dry. The precise sweetness varies by producer.',
    'Look for juniper among the botanicals. The word “dry” alone does not identify a London dry gin.'],
  rum:[
    'The color may come from little time in wood or filtration after aging.',
    'Check for a stated maturation time. “Aged” by itself gives no exact number of years.',
    'Wood and coloring can both deepen the color. Compare the actual age information across this shelf.'],
  agave:[
    'Blanco tequila is usually clear. Look for “100% agave” to identify the source of the fermentable sugars.',
    'Reposado tequila rests in oak for at least two months. Compare the aging term with blanco.',
    'Look for the agave species and place of origin. Espadín is one of several agaves used in mezcal.'],
  ale:[
    'The word “pale” describes a style family. A pale ale can still have an amber color.',
    'IPA stands for India pale ale. Hop character is a useful style clue. Check alcohol content separately.',
    'Roasted grain can give stout dark color and coffee-like aromas even without added coffee.'],
  cordial:[
    'Look for orange peel or a style such as triple sec. Check the drink category to distinguish it from citrus vodka.',
    'Coffee names the flavor. Check for dairy separately, especially when comparing with coffee cream.',
    'Herbs and spices define the flavor. Some herbal liqueurs are bitter enough to be grouped with amari.'],
  creams:[
    'Irish cream combines dairy cream and Irish whiskey. Check the milk allergen information.',
    'Cocoa names the flavor. A chocolate-flavored liqueur can also be made without cream.',
    'Here the coffee flavor comes in a cream liqueur. Check its storage instructions after opening.'],
  brandy:[
    'A grape brandy from the Cognac region of France. The place is part of its protected name.',
    'A grape brandy from Gascony in southwestern France. Compare its region with Cognac.',
    'A fruit brandy from fermented apples. Calvados is a protected example from Normandy.'],
  bitters:[
    'An aperitif is associated with the time before a meal. Read the base ingredient to identify its family.',
    'Amaro means bitter in Italian. These liqueurs can balance sweetness with herbs, roots or citrus peel.',
    'Check the package size. Concentrated cocktail bitters often come in small dasher bottles near mixers.'],
  'cold-cider':[
    'Dry describes the level of sweetness. Look elsewhere on the label for still or sparkling.',
    'Perry comes from fermented pears. Check the base fruit when comparing with a pear-flavored apple cider.',
    'Rosé describes color. Look for red-fleshed apples or other ingredients that might account for it.'],
  red:[
    'Cabernet is a grape clue. Look for the full name, such as Cabernet Sauvignon or Cabernet Franc.',
    'This grape can appear by name on the label or under a regional name such as a red Burgundy.',
    'A Spanish wine region. The red wines here often feature Tempranillo, but Rioja also produces white and rosé wines.'],
  white:[
    'The grape name alone tells you little about the use of oak. Look for an aging note on the back.',
    'Riesling ranges from dry to sweet. On a German label, “trocken” indicates dry.',
    'Rosé describes the color while dry describes the sweetness. Look for the grape or region as a separate clue.'],
  sparkling:[
    'A protected origin in France. The bubbles develop through a second fermentation in the bottle.',
    'A Spanish protected sparkling wine made by the traditional bottle method. Look for the designation on the label.',
    'An Italian protected wine based on the Glera grape. Its sparkling versions commonly develop bubbles in a tank.'],
  fortified:[
    'A fortified wine from Portugal’s Douro region. Ruby and tawny are two styles to look for.',
    'A wine from the Jerez area of Spain. Compare a dry Fino with a sweet Pedro Ximénez.',
    'An aromatized wine. Compare dry and sweet versions, and look for the botanical ingredients.'],
  'cold-wine':[
    'The cooler groups pink wines together despite differences in sweetness. Compare them with the dry rosé in aisle 4.',
    'Look for the style or region. A cold bottle could be Champagne, Cava or another sparkling wine.',
    'Check the percentage of juice. A fruit drink can contain much less juice than a product labeled 100% juice.'],
  beer:[
    'The lager family includes both pale and dark styles. Find more examples behind doors 1–6.',
    'Pale ale, IPA and stout are grouped here. Find chilled examples behind doors 7–12.',
    'Wheat is part of the grain mix. Look for styles such as Weissbier or witbier.'],
  cider:[
    'Here the apple juice has fermented. Check the alcohol declaration, since “cider” can also mean unfermented juice in the US.',
    'The traditional name for a fermented pear drink. Compare the base fruit with apple cider.',
    'Look for the base fruit and any additional fruit. A berry flavor can sit on an apple base.'],
  rtd:[
    'Look for gin in the product description. Tonic water on its own is in aisle 6.',
    'Check whether the label identifies rum as the base. The package can look much like a soft drink.',
    'A spritz can be wine-based. Look for the base and alcohol statement before grouping it with spirits.'],
  seltzer:[
    'Lime names the flavor. Check for an alcohol statement to distinguish it from flavored water.',
    'A berry illustration gives no reliable indication of juice content. Read the ingredient or juice declaration.',
    'Compare the alcohol by volume and can size with the lime version. Flavor names give neither measurement.'],
  'cold-cans':[
    'Whole and skim refer to milk fat content. Compare equal serving sizes on the nutrition panels.',
    'Look for a fermented or spirit base. The word “seltzer” also appears on plain carbonated water.',
    'Check the base drink, alcohol by volume and container size. Ready-to-drink is a package format.'],
  mixers:[
    'Quinine contributes the characteristic bitterness. Compare the ingredients with club soda.',
    'This example is a soft drink flavored with ginger. Other products with this name can contain alcohol.',
    'Carbonated water with added minerals. Compare with tonic to see which one lists quinine.'],
  zero:[
    'This example is marked 0.0%. A broader “non-alcoholic” designation can have different limits by market.',
    'Hop water gets its aroma from hops. A hop illustration by itself does not identify beer.',
    'Compare the explicit 0.0% marking with the canned spritz in aisle 5. The package shape can be similar.'],
  pantry:[
    'Look for whole bean or ground, then check the roast date on the bag.',
    'Black tea comes from the tea plant. Oxidation helps develop the characteristic color.',
    'Herbal infusions can use plants such as mint or hibiscus. Check whether the blend also includes tea leaves.'],
  water:[
    'Spring describes the water source. It tells you nothing about whether the drink has bubbles.',
    'Sparkling indicates carbonation. Compare the ingredients with a flavored soda and a hard seltzer.',
    'Look for sweetener and caffeine information. A sugar-free cola can still contain caffeine.'],
  'cold-packs':[
    'A variety pack contains more than one beer. Here a 12-pack has four cans each of lager, pale ale and IPA. A 12-pack of just IPA belongs with that single style.',
    'This example is a refrigerated fermented tea. Check storage instructions and alcohol information on the package.',
    'This cooler holds selected whites. Look in aisle 4 to compare grape names and places of origin.']
};

export function doorNote(face,door){
  const style=notes[face.id][door.slot];
  if(face.id!=='lager'&&face.id!=='ale')return style;
  const number=door.number;
  return style+(number%2?
    ' Compare the singles here with the same style in packs behind door '+(number+1)+'.':
    ' Compare the packs here with the single cans and bottles behind door '+(number-1)+'.');
}

export function compareLabels(container,face,door){
  container.open=false;
  container.hidden=!face;
  if(!face)return;
  const list=container.querySelector('dl');
  list.replaceChildren();
  face.styles.forEach((style,i)=>{
    const term=document.createElement('dt'),meaning=document.createElement('dd');
    term.textContent=style;
    if(face.cold){
      const first=face.doors[2*i].number;
      term.textContent+=' · Doors '+first+'–'+(first+1);
    }
    // The open door already gives its own tasting or label clue.
    // Use that row for context about the section instead of repeating it.
    meaning.textContent=door?.slot===i?face.detail:notes[face.id][i];
    list.append(term,meaning);
  });
}
