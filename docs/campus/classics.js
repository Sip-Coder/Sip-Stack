// Each supplier offers a sensory clue and a contrasting sample.
import {addService} from './chef-service.js';
import {lookup as campus} from './world.js';
const lookup={...campus,accessories:{name:'Bottle Shop · 08 Accessories'}};
const supplies={
 gin:['spirits','Dry gin','Juniper leads this botanical spirit.','Vodka','White rum'],
 rum:['spirits','White rum','Choose the clear cane spirit with a light body.','Vodka','Dark rum'],
 dark:['spirits','Dark rum','Look for a dark cane spirit with molasses notes.','Bourbon','White rum'],
 vodka:['spirits','Vodka','A neutral spirit lets the mixer lead.','Dry gin','Cognac'],
 tequila:['spirits','Blanco tequila','Find unaged blue agave spirit from Mexico.','Pisco','White rum'],
 rye:['spirits','Rye whiskey','Find the grain whiskey with peppery rye spice.','Bourbon','Scotch'],
 bourbon:['spirits','Bourbon','Look for American whiskey made mostly from corn.','Rye whiskey','Irish whiskey'],
 irish:['spirits','Irish whiskey','Choose a whiskey from the island of Ireland.','Bourbon','Scotch'],
 cognac:['spirits','Cognac','Find grape brandy from the Charente region of France.','Pisco','Dark rum'],
 pisco:['spirits','Pisco','Choose the South American grape spirit.','Cognac','Tequila'],
 lime:['citrus','Lime juice','Squeeze the small green citrus with sharp, floral acidity.','Lemon juice','Orange juice'],
 lemon:['citrus','Lemon juice','Find bright yellow citrus with tart juice.','Lime juice','Orange juice'],
 orange:['juice','Orange juice','The sweet orange supplies both color and acidity.','Pineapple juice','Lemon juice'],
 pineapple:['juice','Pineapple juice','Look for a tropical fruit with a spiky crown and frothy juice.','Grapefruit juice','Orange juice'],
 cranberry:['juice','Cranberry juice','Find a tart red berry grown in bogs.','Tomato juice','Cherry juice'],
 tomato:['juice','Tomato juice','The kitchen wants savory red fruit rich in umami.','Cranberry juice','Orange juice'],
 sugar:['lab','Simple syrup','Equal parts sugar and water make this clear sweetener.','Honey syrup','Grenadine'],
 honey:['lab','Honey syrup','Find a floral sweetener made by bees and diluted for mixing.','Simple syrup','Grenadine'],
 grenadine:['lab','Grenadine','Find the ruby syrup traditionally made from pomegranate.','Honey syrup','Raspberry syrup'],
 almond:['lab','Orgeat','A milky almond syrup with a floral aroma.','Coconut cream','Grenadine'],
 mint:['aroma','Mint','Crush a leaf gently and look for a cooling menthol aroma.','Basil','Rosemary'],
 bitters:['aroma','Aromatic bitters','A few dashes add concentrated spice and bitterness.','Orange blossom water','Mint syrup'],
 bitter:['regional','Red bitter aperitif','Find a scarlet Italian aperitif with a strong bitter finish.','Sweet vermouth','Triple sec'],
 aperol:['regional','Aperol','Find the bright orange Italian aperitif with gentle bitterness and rhubarb notes.','Triple sec','Dry vermouth'],
 triple:['regional','Triple sec','Look for a clear orange-peel liqueur.','Maraschino','Coffee liqueur'],
 peach:['juice','White peach purée','A pale stone fruit with fuzzy skin gives this purée its fragrance.','Pear purée','Apricot purée'],
 maraschino:['regional','Maraschino','This clear liqueur comes from Marasca cherries.','Triple sec','Coffee liqueur'],
 vermouth:['wine','Sweet red vermouth','Find the sweet, dark aromatized wine on the Italian shelf.','Dry vermouth','Ruby port'],
 dry:['wine','Dry vermouth','Choose a pale, dry, herbal fortified wine.','Sweet red vermouth','Prosecco'],
 prosecco:['wine','Prosecco','Choose Italian sparkling wine based on Glera.','Champagne','Cava'],
 bubbles:['wine','Champagne','Find traditional-method sparkling wine from the region around Reims.','Prosecco','Cava'],
 soda:['carbonated','Soda water','Just water and bubbles, without sweetener or quinine.','Tonic water','Lemon soda'],
 tonic:['carbonated','Tonic water','Quinine gives this bubbly mixer a bitter edge.','Soda water','Ginger ale'],
 ginger:['carbonated','Ginger beer','Choose the bolder, spicy ginger mixer for a fiery finish.','Ginger ale','Tonic water'],
 grapefruit:['carbonated','Grapefruit soda','Pick a fizzy citrus mixer with a pink, bittersweet fruit base.','Tonic water','Lemon soda'],
 cola:['carbonated','Cola','A dark caramel-colored soda with vanilla and spice.','Ginger beer','Tonic water'],
 coffee:['coffee','Espresso','Find a short coffee extracted under pressure with a layer of crema.','Cold brew','Filter coffee'],
 cream:['milk','Fresh cream','Find the fat-rich layer separated from milk.','Kefir','Skim milk'],
 coconut:['regional','Cream of coconut','Choose a sweetened tropical palm fruit cream.','Coconut water','Orgeat']
};
// House measures for one serving. Ice and finishing ingredients stay at the stall.
export const cases=[
 ['The brass clock','Old Fashioned','bourbon sugar bitters','60 ml bourbon · 5 ml simple syrup · 2 dashes aromatic bitters','Stir over a large cube in a rocks glass. Express orange peel over the drink.'],
 ['A train to Midtown','Manhattan','rye vermouth bitters','60 ml rye · 30 ml sweet red vermouth · 2 dashes aromatic bitters','Stir with ice, strain into a chilled coupe and add a cherry.'],
 ['The olive branch','Dry Martini','gin dry','60 ml dry gin · 10 ml dry vermouth','Stir with ice. Strain into a chilled cocktail glass and add an olive.'],
 ['Florence in thirds','Negroni','gin bitter vermouth','30 ml each of gin, Campari and sweet red vermouth','Stir over ice in a rocks glass. Finish with an orange slice.'],
 ['The Paris editor','Boulevardier','bourbon bitter vermouth','45 ml bourbon · 30 ml Campari · 30 ml sweet red vermouth','Stir with ice and strain over a large cube. Add orange peel.'],
 ['Two Italian cities','Americano','bitter vermouth soda','30 ml Campari · 30 ml sweet red vermouth · 60 ml soda water','Build over ice in a highball. Add soda last and garnish with orange.'],
 ['The Venetian sunset','Aperol Spritz','aperol prosecco soda','90 ml Prosecco · 60 ml Aperol · 30 ml soda water','Build in a wine glass full of ice, sparkling wine first. Add orange.'],
 ['A painter’s palette','Bellini','peach prosecco','50 ml white peach purée · 100 ml Prosecco','Add chilled purée to a flute. Slowly pour in the wine and stir gently.'],
 ['Brunch in bloom','Mimosa','orange bubbles','75 ml orange juice · 75 ml Champagne','Combine chilled in a flute. Pour slowly to preserve the bubbles.'],
 ['The field cannon','French 75','gin lemon sugar bubbles','30 ml gin · 15 ml lemon juice · 15 ml simple syrup · 60 ml Champagne','Shake the first three with ice, strain into a flute and top with Champagne.'],
 ['The Cuban triangle','Daiquiri','rum lime sugar','60 ml white rum · 25 ml lime juice · 15 ml simple syrup','Shake with ice and fine-strain into a chilled coupe.'],
 ['Green Havana','Mojito','rum lime mint sugar soda','45 ml white rum · 25 ml lime juice · 15 ml simple syrup · 8 mint leaves · 60 ml soda water','Press mint gently with syrup and lime. Add rum and ice in a tall glass, then soda.'],
 ['The island toast','Cuba Libre','rum lime cola','50 ml white rum · 10 ml lime juice · 120 ml cola','Build over ice in a tall glass and garnish with lime.'],
 ['A Puerto Rican beach','Piña Colada','rum pineapple coconut','50 ml white rum · 90 ml pineapple juice · 30 ml cream of coconut','Blend with crushed ice until smooth. Serve tall with pineapple.'],
 ['The almond voyage','Mai Tai','dark lime almond triple','60 ml dark rum · 25 ml lime juice · 15 ml orgeat · 15 ml triple sec','Shake with crushed ice and pour into a rocks glass. Garnish with mint. Orgeat contains almonds.'],
 ['The salt crescent','Margarita','tequila lime triple','50 ml blanco tequila · 25 ml lime juice · 20 ml triple sec','Salt half the rim. Shake with ice and strain into the glass.'],
 ['The pink dove','Paloma','tequila grapefruit lime','50 ml blanco tequila · 10 ml lime juice · 100 ml grapefruit soda','Build over ice in a highball with a pinch of salt. Add soda last.'],
 ['Dawn in layers','Tequila Sunrise','tequila orange grenadine','45 ml blanco tequila · 90 ml orange juice · 15 ml grenadine','Build tequila and juice over ice. Add grenadine slowly and let it sink.'],
 ['A copper cup','Moscow Mule','vodka ginger lime','45 ml vodka · 15 ml lime juice · 120 ml ginger beer','Build over ice in a lined mug or highball. Stir gently.'],
 ['Storm over Bermuda','Dark and Stormy','dark ginger lime','60 ml dark rum · 100 ml ginger beer · 10 ml lime juice','Pour ginger beer and lime over ice. Float the rum, then stir before sipping.'],
 ['The city in pink','Cosmopolitan','vodka cranberry triple lime','40 ml vodka · 30 ml cranberry juice · 15 ml triple sec · 15 ml lime juice','Shake with ice, strain into a cocktail glass and express orange peel.'],
 ['The savory brunch','Bloody Mary','vodka tomato lemon','45 ml vodka · 90 ml tomato juice · 15 ml lemon juice','Season with Worcestershire sauce, hot sauce, celery salt and pepper. Roll gently between tins with ice and serve tall.'],
 ['The midnight wake-up','Espresso Martini','vodka coffee sugar','40 ml vodka · 30 ml espresso · 20 ml coffee liqueur · 5 ml simple syrup','Add the chef’s coffee liqueur. Shake hard with ice for foam and strain into a coupe.'],
 ['A warm landing','Irish Coffee','irish coffee cream','40 ml Irish whiskey · 1 espresso diluted with hot water to 90 ml · 1 tsp brown sugar · 30 ml cream','Dissolve sugar in hot coffee in a warmed heatproof glass. Stir in whiskey and float lightly whipped cream.'],
 ['The beekeeper','Bee’s Knees','gin lemon honey','60 ml gin · 25 ml lemon juice · 20 ml honey syrup','Shake with ice and strain into a chilled coupe.'],
 ['The tall tale','Tom Collins','gin lemon sugar soda','45 ml gin · 30 ml lemon juice · 15 ml simple syrup · 60 ml soda water','Shake the still ingredients with ice. Strain over fresh ice in a tall glass and add soda.'],
 ['The quinine clue','Gin and Tonic','gin tonic','50 ml gin · 120 ml tonic water','Build over plentiful ice in a highball. Add tonic slowly and finish with lime.'],
 ['A motorcycle ride','Sidecar','cognac triple lemon','50 ml Cognac · 20 ml triple sec · 20 ml lemon juice','Shake with ice and strain into a chilled coupe with an optional sugar rim.'],
 ['The barrel balance','Whiskey Sour','bourbon lemon sugar','60 ml bourbon · 30 ml lemon juice · 20 ml simple syrup','Shake with ice and strain over fresh ice in a rocks glass. Finish with lemon peel.'],
 ['The Andean summit','Pisco Sour','pisco lime sugar bitters','60 ml pisco · 30 ml lime juice · 20 ml simple syrup · 20 ml pasteurized egg white · 3 dashes aromatic bitters','Shake with the chef’s pasteurized egg white without ice, then with ice. Strain into a coupe and dot the foam with bitters.']
].map(([title,name,ids,measure,method])=>({title,name,items:ids.split(' ').map(id=>supplies[id]),measure,method}));

addService(cases,supplies);

// Recipe illustrations use a shared ink outline and a separate bowl for each glass.
const glasses={
 rocks:['M23 43H97L93 111H27Z','M27 60H93L90 104H30Z'],
 tall:['M34 13H86L83 111H37Z','M38 28H82L80 105H40Z'],
 coupe:['M10 23H110Q106 66 60 66Q14 66 10 23Z','M16 33H104Q96 63 60 63Q24 63 16 33Z',66],
 cocktail:['M10 20H110L60 74Z','M24 31H96L60 69Z',74],
 flute:['M42 8H78Q78 79 60 79Q42 79 42 8Z','M46 19H74Q73 75 60 75Q47 75 46 19Z',79],
 wine:['M28 16H92Q106 79 60 79Q14 79 28 16Z','M29 34H91Q94 75 60 75Q26 75 29 34Z',79],
 mug:['M27 25H84V109H27Z M84 39Q121 39 110 76Q106 92 84 92V83Q104 81 102 60Q102 47 84 48Z','M31 36H80V104H31Z']
};
function sketch(i){
  const {shape}=cases[i];
  const hue=cases[i].hue??['c3722a','8d3924','d5e9df','c23d20','aa4429','df7051','ef762a','ffba87','ffbe34','f2d77d',
    'dde4aa','c3dc88','783c27','ffe59b','ea993c','ebe395','f7a096','fa902e','deb164','a76129',
    'e06574','bb3c1e','552f1f','573325','edc247','e0dc99','d6eae3','e69c40','e8a732','e4d8a4'][i];
  const [bowl,fill,stem]=glasses[shape];
  return `<svg class="case-glass" viewBox="0 0 120 125" aria-label="${shape} glass" role="img" fill="none" stroke="#274c43" stroke-width="2" stroke-linejoin="round">
    <ellipse cx="60" cy="112" rx="50" ry="5" fill="#b6a77b66" stroke="none"/>
    <path d="${bowl}" fill="#fffaf0"/>
    <path d="${fill}" fill="#${hue}" stroke="none"/>
    ${stem?`<path d="M60 ${stem}V103Q60 109 38 111H82Q60 109 60 103"/>`:''}
    <path d="M48 39l3 11M50 34l1 2" stroke="white" stroke-linecap="round" stroke-width="3"/>
  </svg>`;
}

export function chefCases({state,save,page,actions,button,primary,choices,close,walk,journal}){
  const data=()=>state.classics??={done:[],progress:{},active:null};
  const count=i=>data().progress[i]||0;
  const at=i=>cases[i].items[count(i)]?.[0]||'stall';
  const target=()=>data().active==null?null:at(data().active);
  const number=i=>String(i+1).padStart(2,'0');
  const link=()=>button('classics','Chef’s mysteries · '+data().done.length+'/60',board,'primary');
  let section;
  function board(){
    section??=data().active>=30?1:0;
    actions.clear();
    const {done,active}=data();
    const cards=cases.map(({title,name,items},i)=>{
      if(Math.floor(i/30)!==section)return "";
      const solved=done.includes(i);
      const status=solved?'✓':count(i)?count(i)+'/'+items.length:'›';
      return button('case-'+i,'<small>'+number(i)+'</small><span>'+(solved?name:title)+'</span><b>'+status+'</b>',()=>ticket(i),active===i?'primary':'');
    });
    page('Riverside stall   /   '+done.length+' of 60 solved','Chef’s mysteries',
      '<p>Pick a case. Follow the clues around campus, find ingredients, a garnish and glassware. Name the drink back at the stall. Solved cases become recipe cards.</p>'+
      (active==null?'':choices(primary('resume-case','Continue · '+cases[active].title,()=>ticket(active)),
        button('pause-case','Pause case',()=>{data().active=null;save();board()})))+
      choices(...['Classics','Alcohol-free'].map((label,j)=>button('collection-'+j,label+' · '+done.filter(n=>Math.floor(n/30)===j).length+'/30',()=>{section=j;board()},section===j?'primary':'')))+
      '<div class="case-board">'+cards.join('')+'</div>',button('journal','Field journal',()=>journal()));
  }
  function ticket(i){
    section=Math.floor(i/30);
    actions.clear();
    const c=cases[i],n=count(i),stop=at(i);
    const solved=data().done.includes(i);
    const back=button('classics','All mysteries',board);
    if(solved)return page('Recipe '+number(i)+'   /   '+c.title,c.name,
      '<div class="case-slip">'+sketch(i)+'<small>Chef’s measure · One serving</small><p>'+c.measure+'</p><b>Method</b><p>'+c.method+'</p><b>To serve</b><p>'+c.glass+' · '+c.garnish+'</p></div>',
      choices(primary('another',data().done.length===cases.length?'Collection complete ✓':'Next mystery',()=>{
        const next=cases.map((_,j)=>(i+j+1)%cases.length).find(j=>!data().done.includes(j))??-1;
        if(next<0)board();else ticket(next);
      }),back));
    const basket=c.items.map((item,j)=>'<li>'+(j<n?'✓ '+item[1]:lookup[item[0]].name+' · ?')+'</li>').join('');
    const final=n===c.items.length;
    const lead=final?'Bring the ingredients back to the striped stall and identify the drink.':c.items[n][2];
    const content='<div class="case-slip"><small>Basket · '+n+' / '+c.items.length+'</small><ul>'+basket+'</ul><b>'+lookup[stop].name+'</b><p>'+lead+'</p></div>';
    page('Chef’s mystery   /   '+number(i),c.title,content+choices(primary('source','Go to '+lookup[stop].name+' →',()=>{
      data().active=i;save();close();walk(stop);
    })),back);
  }
  function collect(selection){
    const i=data().active;
    if(i==null)return;
    actions.clear();
    const c=cases[i],n=count(i),item=c.items[n];
    const answers=item?[item[1],item[3],item[4]]:[c.name,cases[30*Math.floor(i/30)+(i+1)%30].name,cases[30*Math.floor(i/30)+(i+7)%30].name];
    const correct=answers[0];
    if(selection===correct){
      data().progress[i]=n+1;
      save();return ticket(i);
    }
    for(let j=2;j>0;j--){
      const k=Math.floor(Math.random()*(j+1));
      [answers[j],answers[k]]=[answers[k],answers[j]];
    }
    const clue=item?(selection?'Try another shape. ':'')+item[2]:c.items.map(a=>a[1]).join(' · ');
    const options=answers.map((label,j)=>button('sample-'+j,label,()=>{
      if(label!==correct){
        const feedback=document.getElementById('case-feedback');
        feedback.textContent=item?'Read the clue closely and try again.':'Compare the ingredients with the title. Try again.';
        return;
      }
      if(item)data().progress[i]=n+1;
      else{data().done.push(i);data().active=null}
      save();ticket(i);
    }));
    page('Case '+number(i)+'   /   '+lookup[at(i)].name,c.title,
      '<div class="case-slip"><small>'+(item?(n===c.items.length-1?'Glassware':n===c.items.length-2?'Garnish':'Ingredient')+' · '+(n+1)+' of '+c.items.length:'Back with the chef')+'</small><p>'+clue+'</p><b>'+(item?'Which sample fits?':'Which cocktail did you source?')+'</b></div>'+
      choices(...options)+'<p role="status" id="case-feedback"></p>',button('classics','All mysteries',board));
  }
  return {link,board,collect,target,resume:()=>ticket(data().active)};
}
