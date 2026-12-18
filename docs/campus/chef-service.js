// Order is stable because journals store the numeric case index.
export const vessels={
 rocks:['Rocks glass','A short, broad tumbler with space for one large cube.'],
 tall:['Highball','A tall, straight tumbler leaves room for ice and a long pour.'],
 coupe:['Coupe','A shallow curved saucer sits on a fine stem.'],
 cocktail:['Cocktail glass','Straight sides meet in a V above the stem.'],
 flute:['Flute','A narrow stemmed bowl keeps the column of bubbles visible.'],
 wine:['Wine glass','A generous rounded bowl narrows at the lip above a long stem.'],
 mug:['Heatproof mug','Find the handle and heatproof body.']
};
const finishes={
 twist:['citrus','Orange peel','Express the oils of a bright orange rind.'],
 orange:['citrus','Orange slice','Cut the sweet orange fruit into half moons.'],
 lemon:['citrus','Lemon twist','Curl a strip of fragrant yellow citrus zest.'],
 lime:['citrus','Lime wheel','Slice the small green citrus across its segments.'],
 pink:['citrus','Grapefruit wedge','Look for pink citrus flesh under thick rind.'],
 cherry:['juice','Cocktail cherry','Pick a preserved red stone fruit on a stem.'],
 olive:['aroma','Green olive','Choose a savory green fruit cured in brine.'],
 mint:['aroma','Mint sprig','Find a leafy tip with a cooling scent.'],
 peach:['juice','Peach slice','Cut a crescent from the fuzzy stone fruit.'],
 pineapple:['juice','Pineapple wedge','Cut a triangle of golden flesh from the crowned fruit.'],
 celery:['aroma','Celery stick','Find a crisp, ribbed green stalk.'],
 beans:['coffee','Coffee beans','Look for roasted seeds with a crease down the center.'],
 spice:['aroma','Nutmeg','Grate this warm, fragrant seed over the surface.'],
 grape:['wine','Grape skewer','Thread three fresh vineyard berries on a pick.'],
 basil:['aroma','Basil leaf','Choose the fragrant broad green herb used in pesto.']
};
const classicFinish='twist cherry olive orange twist orange orange peach orange lemon lime mint lime pineapple mint lime pink orange lime lime twist celery beans spice lemon lemon lime twist lemon lime'.split(' ');
const classicShape='rocks coupe cocktail rocks rocks tall wine flute flute flute coupe tall tall tall rocks cocktail tall tall mug tall cocktail tall coupe mug coupe tall tall coupe rocks coupe'.split(' ');
const extras={
 tea:['tea','Black tea','Look for a fully oxidized tea with a malty finish.','Green tea','Rooibos'],
 red:['tea','Rooibos','Find a caffeine-free South African red bush infusion.','Black tea','Espresso'],
 green:['tea','Green tea','Quick heating preserves a grassy green leaf.','Black tea','Rooibos'],
 milk:['milk','Whole milk','Choose dairy milk with its natural fat intact.','Skim milk','Oat drink'],
 fizz:['carbonated','Alcohol-free ginger beer','Choose a spicy ginger soda marked 0.0%.','Cola','Tonic water']
};
// Quantities in millilitres, except fresh mint leaves.
const menu=[
 ['Last light','Rooibos Sundowner','red90 lemon20 honey15 soda60','wine','orange','e89939'],
 ['Red sails','Cranberry Breeze','cranberry75 pineapple60 lime15 soda40','tall','lime','cc5761'],
 ['The orchard bell','Peach Bell','peach50 lemon10 soda90','flute','peach','ffc083'],
 ['The green canopy','Jade Cooler','green100 mint6 lime20 sugar15 soda50','tall','mint','baca71'],
 ['Morning tide','Espresso Tonic','tonic120 coffee30','tall','twist','854522','Pour tonic over ice. Float chilled espresso over the back of a spoon.'],
 ['A snowy shore','Coconut Cloud','pineapple90 coconut30 lime15','coupe','pineapple','f6dfa1'],
 ['The beekeeper’s kettle','Honey Tea Sour','tea75 lemon25 honey20','coupe','lemon','c18a43'],
 ['A ruby staircase','Pomegranate Sunrise','orange120 soda50 grenadine15','tall','cherry','ed803b','Pour orange juice and soda over ice. Drizzle grenadine down the inside wall.'],
 ['Garden lunch','Tomato Garden','tomato120 lemon15 soda40','tall','celery','c64226'],
 ['The spice route','Ginger Island','pineapple75 lime20 fizz90','mug','mint','e7bc55'],
 ['Bitter blossom','Orchard Tonic','peach45 green60 tonic75','wine','basil','edc178'],
 ['The velvet curtain','Ruby Velvet','cranberry60 lemon15 almond20','cocktail','twist','c26b78'],
 ['A winter window','Rooibos Latte','red100 milk90 honey10','mug','spice','d2966a','Brew the rooibos hot. Stir in honey syrup and top with steamed milk.'],
 ['Midnight silk','Coffee Silk','coffee40 milk65 sugar10','coupe','beans','ae7a54'],
 ['The vineyard gate','Vineyard Fizz','cranberry60 red60 soda60','wine','grape','a93c55'],
 ['Yellow bicycle','Mint Lemonade','lemon35 mint5 sugar25 soda120','tall','mint','ece78d'],
 ['The brass band','Ginger Peach Mule','peach50 lime15 fizz120','mug','lime','eba63d'],
 ['Two coastlines','Coconut Lime Sour','coconut35 lime20 pineapple40','cocktail','lime','eee5af'],
 ['The library clock','Black Tea Collins','tea80 lemon25 sugar20 soda75','tall','lemon','ad6a2b'],
 ['The pink parasol','Pink Orchard','grapefruit110 cranberry40 lime10','rocks','pink','ec9292'],
 ['A silk fan','Green Tea Gimlet','green65 lime25 sugar20','cocktail','basil','ccd88f'],
 ['A golden crown','Pineapple Almond Smash','pineapple85 almond20 lemon20 mint5','rocks','pineapple','f1c053'],
 ['The red lantern','Cherry Lantern','grenadine15 lime15 fizz130','tall','cherry','d64f43'],
 ['The shaded grove','Orange Tea Punch','orange75 tea75 honey10','rocks','orange','ce792e'],
 ['A soft landing','Peach Cream','peach60 cream25 red45','coupe','peach','ffca99'],
 ['Market morning','Basil Tomato Sour','tomato75 lime20 honey10','cocktail','basil','da4831'],
 ['The night train','Coffee Cola','cola120 coffee30 lime10','tall','lime','623122'],
 ['High noon','Honey Grapefruit Spritz','grapefruit100 lemon15 honey15 green50','wine','pink','ffa896'],
 ['Berries on ice','Cranberry Tea Frost','cranberry60 tea60 mint4 sugar15','rocks','grape','a64252'],
 ['A toast at dusk','Golden Dusk','pineapple45 red40 grenadine10 soda55','flute','twist','ed963e']
];
export function addService(cases,supplies){
  const stock={...supplies,...extras};
  for(const [title,name,spec,shape,finish,hue,custom] of menu){
    const items=[],parts=[];
    let top=false;
    for(const token of spec.split(' ')){
      const [,id,amount]=token.match(/^([a-z]+)(\d+)$/);
      const item=stock[id];
      items.push(item);
      parts.push(id==='mint'?amount+' mint leaves':amount+' ml '+item[1].toLowerCase());
      if(item[0]==='carbonated')top=true;
    }
    const method=custom||(top?'Stir the still ingredients with ice. Add the chilled sparkling mixer slowly.':'Shake with ice and fine-strain into the chilled glass.')+
      (spec.includes('almond')?' Orgeat contains almonds.':'');
    cases.push({title,name,items,measure:parts.join(' · '),method,shape,finish,hue});
  }
  cases.forEach((c,i)=>{
    c.shape??=classicShape[i];
    const [place,label,hint]=finishes[c.finish??classicFinish[i]];
    const [glass,clue]=vessels[c.shape];
    c.garnish=label;
    c.glass=glass;
    c.items.push([place,label,'Garnish · '+hint,...Object.values(finishes).map(v=>v[1]).filter(x=>x!==label).slice(i%12,i%12+2)],
      ['accessories',glass,'Aisle 08 · '+clue+' Tap the matching shelf or use Check clue.',...Object.values(vessels).map(v=>v[0]).filter(x=>x!==glass).slice(i%5,i%5+2)]);
  });
}
