// Six square subjects per sheet. Use the same botanical names in a field
// note, the herbarium and the corresponding production or story lesson.
const sheets={
  malt:['Malt samples','Yellow peas and protein powder','Orchard apples','Citrus and ginger','Guaraná fruit','Hibiscus calyces'],
  cellar:['Wine tasting','Cellar bottles','Mineral water','Dairy churn','Barley sacks','Wine and water'],
  drinks:['Still spring water','Orange juice','Whole milk','Barrel-aged red wine','Golden ale','Malt whisky'],
  steeped:['Brewed Arabica coffee','Black tea','Kombucha','Citrus & ginger blend','Pea protein shake','Guarana energy drink'],
  pours:['Lime soda','Dry apple cider','Agua de jamaica','Roasted coffee beans','Loose black tea','Malt grist'],
  citrus:['Lemon blossom','Young lemon','Lemon tree','Lemon peel','Lemon juice','Persian lime'],
  harvest:['Sweet orange','Date palm','Tea bush','Wine grapes','Hops','Rooibos'],
  bloom:['English lavender','Fragrant water lily','Garden primrose','Arabian jasmine','Trailing petunia','Brazilian jasmine'],
  herbs:['Lemon verbena','Spearmint','Sweet basil','Basil seedlings','Arabica coffee','Barley'],
  spice:['Coriander seeds','Juniper berries','Angelica root','Green cardamom','Ginger','Lemongrass']
};
const plates=new Map();
for(const [sheet,names] of Object.entries(sheets)){
  names.forEach((name,i)=>{
    // Inset the square by a few pixels to exclude its neighbours at any scale.
    const x=[.6,50,99.4][i%3],y=i<3?1.1:98.9;
    plates.set(name,`<span class="plant-image ${sheet}" style="background-position:${x}% ${y}%" role="img" aria-label="${name}"></span>`);
  });
}
export function plantPhoto(name,caption=''){
  if(!plates.has(name))return '';
  return `<button type="button" class="plant-photo" data-photo="${name}" aria-haspopup="dialog"
    aria-label="Enlarge ${name}${caption?' · '+caption:''}">${plates.get(name)}${caption}</button>`;
}

const viewer=document.getElementById('botanical-view');
// Clicking the image can move focus off Close. Handle both shortcuts before
// the underlying note or lesson, including key repeats after focus returns.
let closingKey;
document.addEventListener('keydown',e=>{
  if(e.key!=='Enter'&&e.key!=='Escape')return;
  if(e.defaultPrevented||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
  if(!viewer.open&&!(e.repeat&&closingKey===e.key))return;
  e.preventDefault();
  e.stopPropagation();
  if(e.repeat)return;
  closingKey=e.key;
  viewer.close();
},true);
document.addEventListener('keyup',e=>{
  if(e.key===closingKey)closingKey=undefined;
});

document.addEventListener('click',e=>{
  const button=e.target.closest('button[data-photo]');
  if(!button)return;
  const name=button.dataset.photo;
  if(!plates.has(name))return;
  viewer.querySelector('figure').innerHTML=plates.get(name)+'<figcaption>AI-generated illustration</figcaption>';
  viewer.querySelector('h2').textContent=name;
  viewer.showModal();
});
