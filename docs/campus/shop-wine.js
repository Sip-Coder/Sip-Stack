// Counter order is from the shopper's left as they face the front wall.
const formats=[
  ['187.5 mL','Split or piccolo · ¼ bottle'],
  ['375 mL','Demi or half · ½ bottle'],
  ['500 mL','Half litre · ⅔ bottle'],
  ['620 mL','Clavelin · Jura vin jaune'],
  ['750 mL','Standard · 1 bottle'],
  ['1 L','Litre · 1⅓ bottles'],
  ['1.5 L','Magnum · 2 bottles'],
  ['2.25 L','Marie-Jeanne · 3 bottles'],
  ['3 L','Double magnum in Bordeaux, Jeroboam in Champagne · 4 bottles'],
  ['4.5 L','Traditional Bordeaux Jeroboam or Champagne Rehoboam · 6 bottles'],
  ['5 L','Some modern Bordeaux Jeroboams · 6⅔ bottles'],
  ['6 L','Imperial in Bordeaux, Methuselah in Champagne · 8 bottles'],
  ['9 L','Salmanazar · 12 bottles'],
  ['12 L','Balthazar · 16 bottles'],
  ['15 L','Nebuchadnezzar · 20 bottles'],
  ['18 L','Melchior or Solomon · 24 bottles'],
  ['20 L','Also called Solomon · 26⅔ bottles'],
  ['26.25 L','Sovereign · 35 bottles'],
  ['27 L','Primat or Goliath · 36 bottles'],
  ['30 L','Melchizedek or Midas · 40 bottles']
];

const guide=[
  ['bordeaux','Bordeaux','The 1855 red classification ranks estates in five growths. Today it includes 60 in the Médoc and Château Haut-Brion in Graves. The rank belongs to the estate, so check the vintage separately.',[
    ['The five growths',[
      ['First · 5','Lafite Rothschild, Latour, Margaux, Haut-Brion and Mouton Rothschild. Mouton rose from Second to First in 1973.'],
      ['Second · 14','Examples include Léoville Las Cases and Cos d’Estournel.'],
      ['Third · 14','Look for Palmer in Margaux.'],
      ['Fourth · 10','Look for Talbot in Saint-Julien.'],
      ['Fifth · 18','Look for Lynch-Bages in Pauillac.']
    ]],
    ['Outside the red list','The sweet wines of Sauternes and Barsac have a separate 1855 list. Château d’Yquem alone holds Premier Cru Supérieur. Saint-Émilion has its own classification. Pomerol has no official ranking.']
  ]],
  ['burgundy','Burgundy','In Burgundy, follow the vineyard on the label. A climat is a precisely bounded vineyard site with its own name and history. Different growers can bottle wine from the same site.',[
    ['Read the four levels',[
      ['Regional','Bourgogne. The grapes may come from a broad area.'],
      ['Village','Gevrey-Chambertin. The label names a village appellation.'],
      ['Premier Cru','Gevrey-Chambertin Premier Cru Les Cazetiers. Look for the village and a classified site. Some wines blend several Premier Cru sites.'],
      ['Grand Cru','Chambertin. The vineyard has its own appellation and takes the lead on the label.']
    ]]
  ]],
  ['champagne','Champagne','Look for the region, then read the style. A second fermentation in the bottle produces the bubbles. The heavy glass contains the pressure. Compare the foil and sloping shoulders with the Bordeaux bottles.',[
    ['Decode the label',[
      ['Blanc de blancs','White grapes, usually Chardonnay. Blanc de noirs uses dark grapes such as Pinot Noir and Meunier.'],
      ['Brut','A sweetness category. Demi-sec is sweeter. Vintage Champagne draws its grapes from a single harvest.'],
      ['Cru','Grand Cru and Premier Cru refer to the historic village classifications of the grapes’ origins here. Compare Burgundy’s vineyard sites.']
    ]]
  ]],
  ['dessert','Port & dessert','In Portugal’s Douro Valley, winemakers add grape spirit during fermentation to retain sweetness in Port. Compare a sweet Bordeaux wine made from concentrated grapes without adding spirit.',[
    ['Compare the styles',[
      ['Ruby Port','Look for deep red color and fresh fruit. Vintage Port comes from one harvest and develops in bottle.'],
      ['Tawny Port','Long exposure to oxygen in wood gives aged tawnies nutty aromas. A 20-year indication describes the blend’s age character.'],
      ['Sauternes','Noble rot can concentrate sugars as berries lose water. A sweet wine can also come from late-picked or vine-frozen grapes.']
    ]]
  ]],
  ['formats','Bottle sizes','Start with a 750 mL bottle. A magnum holds two, a double magnum holds four. A Jeroboam can hold 3 L in Champagne or 4.5 L in traditional Bordeaux usage. Trust the printed volume when names differ.',[
    ['Compare sizes from split to 30 L',formats],
    ['US wine fill sizes · 27 CFR § 4.72','The US list in mL includes 50, 100, 180, 187, 200, 250, 300, 330, 355, 360, 375, 473, 500, 550, 568, 600, 620, 700, 720 and 750. Larger fills are 1, 1.5, 1.8, 2.25 and 3 L, then whole litres from 4 L up. Traditional names and special commissions vary by market.']
  ]]
];

function lesson(root,topics){
  for(const [title,rows] of topics){
    const group=document.createElement('details'),heading=document.createElement('summary');
    group.className='wine-guide';
    heading.textContent=title;
    group.append(heading);
    if(typeof rows==='string'){
      const text=document.createElement('p');
      text.textContent=rows;
      group.append(text);
    }else{
      const list=document.createElement('dl');
      for(const [name,description] of rows){
        const term=document.createElement('dt'),text=document.createElement('dd');
        term.textContent=name;text.textContent=description;
        list.append(term,text);
      }
      group.append(list);
    }
    root.append(group);
  }
}
export const fineWines=guide.map(([id,name,detail,topics],i)=>({
  id,name,detail,activity:root=>lesson(root,topics),x:-6.5-1.5*i,z:14.25,w:1.5,d:.86,h:1.1,front:-1
}));
