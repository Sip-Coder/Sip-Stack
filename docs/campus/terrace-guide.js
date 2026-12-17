import {marketFeature} from './terrace-market.js';

// These are standing positions on the public side of each workstation.
// The shift uses the same lessons and props as a visitor on foot.
const shift=[
  ['Menu performance','Office · Sales and margin',-5.7,-11.55],
  ['Write a purchase order','Office · Par and pack size',-5.7,-11.55],
  ['Check a delivery','Receiving · Cold chain',5.7,-18.55],
  ['Stock rotation','Receiving · Shelf life',6.65,-18.55],
  ['Cellar stock','Cellar · Reconcile bins',-3.93,-5.9,-4.5],
  ['Wine service','Cellar · Temperature',0,-5.9,-4.5],
  ['Cider vault','Cellar · Seasonal changes',4.16,-5.9,-4.5],
  ['Draft beer system','Keg room · Line care',-5.7,-18.55],
  ['Draft service','Bar · Check the pour',.57,-2.25],
  ['By the glass','Bar · Pricing',.52,3.71],
  ['Dinner service','Floor · Team briefing',0,-1],
  ['Taking an order','Table 1 · Allergies',-1.7,4.9],
  ['Alcohol-free pairing','Table 2 · Pair a drink',-1.45,.12],
  ['Serving wine','Table 3 · Bottle presentation',-3.16,-5.08],
  ['Kitchen pass','Kitchen · Check the ticket',5.7,-11.55],
  ['The bar','Bar · Responsible service',.45,1.25]
].map(([name,label,x,z,y=0])=>({name,label,x,y,z}));

const fine=[
  ['Welcome to Solenne','Host · Guest care',4.4,-5.9],
  ['The tasting menu','Solenne · Five courses',0,-5.9],
  ['Setting the table','Table 1 · Place setting',-1.14,-3.38],
  ['Wine pairing','Table 2 · A savoury course',-1.12,-.03],
  ['Alcohol-free flight','Table 3 · Tea and fruit',1.02,-.1],
  ['Pacing the meal','Table 4 · Dessert service',-1.17,3.55]
].map(([name,label,x,z])=>({name,label,x,y:4.5,z}));

const counters=[
  ['juice','Juice, smoothies & ginger'],['milk','Milk, kefir & protein shakes'],
  ['coffee','Coffee & tea'],['kombucha','Kombucha & hibiscus'],
  ['water','Mineral water & soda'],['energy','Guaraná & mint']
].map(([key,label])=>{
  const {x,z,discoverName:name}=marketFeature(key);
  return {name,label,x,y:0,z};
});

export function terraceGuide({explore,p,state,pause,resume,travelTo,settle}){
  const panel=document.getElementById('terrace-guide'),dialog=document.getElementById('discovery');
  const list=panel.querySelector('.terrace-itinerary'),start=panel.querySelector('[data-start]');
  const links=document.getElementById('terrace-next');
  let stops,section;
  function select(group){
    const market=group==='market';
    section=group;
    stops=market?counters:group==='fine'?fine:shift;
    const seen=new Set(Array.isArray(state.terraceVisits)?state.terraceVisits:[]);
    for(const tab of panel.querySelectorAll('[data-group]'))
      tab.setAttribute('aria-pressed',String(tab.dataset.group===group));
    list.innerHTML='<p>'+(group==='fine'?
      'Solenne is upstairs, at the top of the right staircase. Join the team for a five-course dinner with wine or an alcohol-free flight.':market?
      'Walk through the arch beside the upstairs staircase. Meet six makers, compare their drinks and fill a practice basket.':
      'Work a restaurant shift from purchasing to table service. Choose any station or follow the team in order.')+'</p>';
    for(const [i,{name,label}] of stops.entries()){
      const btn=document.createElement('button');
      btn.type='button';
      btn.dataset.stop=i;
      btn.innerHTML='<i>'+String(i+1).padStart(2,'0')+'</i><span>'+name+'<em>'+label+'</em></span>'+
        (seen.has(name)?'<b aria-label="Visited">✓</b>':'<b>›</b>');
      list.append(btn);
    }
    list.scrollTop=0;
    const next=stops.findIndex(s=>!seen.has(s.name));
    start.dataset.start=Math.max(0,next);
    start.textContent=(next===-1?'Restart ':next?'Continue ':'Start ')+(market?'market tour':group==='fine'?'dinner':'shift')+' →';
  }
  function open(group){
    pause();select(group);
    panel.showModal();
  }
  function visit(i){
    const {name,x,y,z}=stops[i];
    const item=explore.all().find(s=>s.name===name);
    if(!item||!explore.nav.valid(x,z,y))return;
    panel.close();
    Object.assign(p,{x,y,z,yaw:Math.atan2(item.x-x,z-item.z),
      pitch:Math.atan2(item.y-y-1.72,Math.hypot(item.x-x,item.z-z))});
    settle();
    const seen=Array.isArray(state.terraceVisits)?state.terraceVisits:[];
    if(!seen.includes(name))state.terraceVisits=[...seen,name];
    explore.visit(item);
    links.hidden=false;
    links.innerHTML='<button type="button" data-list>Guide '+(i+1)+'/'+stops.length+'</button>'+
      '<button type="button" data-next>'+(i+1<stops.length?'Next stop →':stops===shift?'Visit market →':'Finish tour')+'</button>';
    links.onclick=event=>{
      const button=event.target.closest('button');
      if(!button)return;
      if(button.hasAttribute('data-next')&&i+1<stops.length)return visit(i+1);
      dialog.close();
      if(button.hasAttribute('data-list'))open(section);
      else if(stops===shift)open('market');
    };
    dialog.querySelector('[autofocus]').focus({preventScroll:true});
    dialog.scrollTop=0;
  }
  dialog.addEventListener('close',()=>{
    if(!dialog.open){links.hidden=true;links.replaceChildren();links.onclick=null}
  });
  document.getElementById('terrace-plan').onclick=()=>open(p.y>2.25?'fine':p.x>10?'market':'restaurant');
  panel.oncancel=e=>{e.preventDefault();panel.close();resume()};
  panel.onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    const d=b.dataset;
    if(d.group)return select(d.group);
    if('start' in d||'stop' in d)return visit(Number(d.start??d.stop));
    panel.close();
    if('patio' in d){
      travelTo({name:'Nina’s café',start:{x:29.92,z:29.12,yaw:Math.PI,pitch:-.21}});
      const cafe=explore.all().find(s=>s.patio&&s.name==='Nina’s café');
      if(cafe)explore.visit(cafe);
    }
    resume();
  };
}
