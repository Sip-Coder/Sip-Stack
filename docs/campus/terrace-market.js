import {products} from './products.js';
import {marketCourt,marketStall} from './terrace-stalls.js';

// The guided stop and the stall use the same rack positions. Left/right
// are from the shopper's point of view when facing the merchant.
const stalls=[
  ['Orchard press','Lina','Juice maker',0xb44827,['juice','smoothie','health'],
    'I cut an orange across the segments and press gently. Squeezing too hard can bring bitter peel oils into the juice.'],
  ['The dairy','Hugo','Dairy producer',0x356c95,['milk','kefir','protein'],
    'Look for an intact seal and a cold case. I rotate these drinks by date and keep the pea shakes separate from the milk.'],
  ['Roast & leaf','Matteo','Roaster',0x88452e,['coffee','tea'],
    'I grind coffee to order and keep tea in separate tins. Both lose aroma in open air, and tea can pick up the smell of its neighbors.'],
  ['Tea cultures','Amélie','Tea maker',0x8c3458,['kombucha','regional'],
    'Taste the tartness in these two drinks. A culture makes acids in kombucha. In jamaica the tang comes straight from hibiscus.'],
  ['Spring & soda','Anouk','Bottler',0x19776c,['water','carbonated'],
    'Taste the still water first. Its minerals can give it a soft or chalky finish. Dissolved carbon dioxide gives my lime soda a sharper bite.'],
  ['Guaraná','Rui','Botanical blender',0xb27b23,['energy','tisane'],
    'Look closely at a ripe guaraná fruit. The white flesh around the dark seed makes it look like an eye. The seed supplies caffeine.']
].map(([title,name,role,color,keys,detail],i)=>({
  title,name,role,color,keys,detail,index:i,dir:i%2?-1:1,x:i%2?21.3:14.7,z:2.7-4*Math.floor(i/2)
}));

// Pack, example price in euro cents, and the maker's buying advice.
const goods={
  juice:['250 mL',320,'Pulp can settle in pasteurized juice. Gently turn the sealed bottle to mix it and keep this batch cold.'],
  smoothie:['300 mL',480,'We blend berries with banana just before serving. The pulp gives a thicker texture than pressed juice. Ask about shared blenders if you have an allergy.'],
  health:['200 mL',310,'For a fair comparison across bottle sizes, check sugar per 100 mL. Look for ginger near the top of the ingredient list if you like heat.'],
  milk:['1 L',220,'We pasteurize for safety and homogenize to disperse the fat. Choose whole milk for a fuller body or compare fat per equal serving.'],
  kefir:['330 mL',350,'Bacteria and yeasts in kefir grains turn milk tangy. Keep it chilled. It still contains milk and fermentation can leave traces of alcohol.'],
  protein:['330 mL',410,'Check the protein source and servings per bottle. A double serving doubles the grams listed for one. Read the allergen information too.'],
  coffee:['250 g',940,'Choose whole beans with a roast date and an intact one-way valve. It lets gas escape while limiting oxygen exposure. Grind just before brewing.'],
  tea:['75 g',620,'Look for fragrant, dry leaves. Try 2 g in 200 mL of freshly boiled water for three minutes, then strain. A longer steep brings more tannin.'],
  kombucha:['330 mL',450,'I keep live bottles cold to slow fermentation. Skip swollen caps. Fermentation can leave alcohol, so check the label if you need a strict zero.'],
  regional:['330 mL',290,'I steep ruby hibiscus calyces in hot water, then strain and chill the infusion. Try it before adding sweetener to judge its natural tartness.'],
  water:['750 mL',210,'Check the source and cap ring. The mineral analysis lets you compare calcium and sodium content across springs.'],
  carbonated:['250 mL',260,'Keep the bottle cold and sealed. A gentle pour down a tilted glass releases less gas than a splash into the bottom.'],
  energy:['250 mL',370,'Check caffeine per serving and servings per bottle. Botanical caffeine counts toward the total too. Choose mint if you want to avoid caffeine.'],
  tisane:['40 g',510,'Rub a dried mint leaf gently. A fresh cooling aroma comes from its oils. Close the tin after use to protect them.']
};
const names={smoothie:'Berry smoothie',kefir:'Milk kefir',tisane:'Pure mint infusion'};
const item=key=>names[key]??products[key].product;
const price=cents=>'€'+(cents/100).toFixed(2);
const offset=(stall,i)=>(i-(stall.keys.length-1)/2)*(stall.keys.length===2?1.72:.98);

export function marketFeature(key){
  const stall=stalls.find(s=>s.keys.includes(key));
  if(!stall)return null;
  const {x,z,dir,title}=stall;
  return {key,discoverName:title,x:x+1.82*dir,z:z-dir*offset(stall,stall.keys.indexOf(key)),
    yaw:-dir*Math.PI/2,pitch:-.375,product:item(key),label:'Market · '+title};
}

export function marketTrip(player,feature,arrive){
  const {x,z,yaw,pitch}=feature;
  const end={x,z,yaw,pitch};
  const waypoints=[[18,player.z],[18,z],[x,z]];
  let i=0;
  function step(dt){
    const [u,v]=waypoints[i],dx=u-player.x,dz=v-player.z,d=Math.hypot(dx,dz);
    const last=i===waypoints.length-1;
    const fraction=d?Math.min(1,dt*(last?2.2:4.9)/d):1;
    player.x+=dx*fraction;player.z+=dz*fraction;
    const diff=(last?yaw:Math.atan2(dx,-dz))-player.yaw;
    const turn=Math.atan2(Math.sin(diff),Math.cos(diff));
    const ease=1-Math.exp(-dt*9);
    if(d||last)player.yaw+=Math.sign(turn)*Math.min(Math.abs(turn)*ease,dt*4);
    player.pitch+=((last?pitch:-.045)-player.pitch)*ease;
    if(fraction<1)return false;
    if(!last){i++;return false}
    return Math.abs(turn)<.02&&Math.abs(player.pitch-pitch)<.02;
  }
  return {feature,step,finish(){Object.assign(player,end);arrive(feature)}};
}

function trade(k,stall,root,redraw,save){
  const {keys}=stall;
  let key=keys.includes(k.state.study?.current)?k.state.study.current:keys[0];
  const basket=k.state.terraceBasket??={};
  const panel=document.createElement('section');
  panel.className='market-trade';
  root.append(panel);
  function button(parent,text,onClick){
    const node=document.createElement('button');
    node.type='button';node.textContent=text;
    node.onclick=onClick;parent.append(node);return node;
  }
  const tabs=document.createElement('div'),note=document.createElement('p');
  const actions=document.createElement('div'),summary=document.createElement('div');
  const status=document.createElement('p');
  status.setAttribute('role','status');
  note.setAttribute('aria-live','polite');
  tabs.className='market-options';actions.className='market-actions';
  panel.append(tabs,note,actions,summary,status);
  function select(choice){
    key=choice;
    const [pack,cents,tip]=goods[key];
    for(const [i,b] of [...tabs.children].entries())b.setAttribute('aria-pressed',keys[i]===key);
    note.textContent=tip;
    add.textContent='Add '+pack+' · '+price(cents);
    add.setAttribute('aria-label','Add '+item(key)+' · '+pack+' · '+price(cents));
    redraw();
  }
  for(const choice of keys)button(tabs,item(choice),()=>select(choice));
  const add=button(actions,'',()=>{
    basket[key]=(basket[key]||0)+1;save();
    status.textContent=item(key)+' added to your practice basket.';
    review(false);
  });
  const open=button(actions,'',()=>{
    const show=!summary.childElementCount;
    review(show);
    if(show)summary.scrollIntoView({block:'nearest'});
  });
  function review(show){
    const selected=Object.keys(goods).filter(id=>basket[id]>0);
    const total=selected.reduce((sum,id)=>sum+basket[id]*goods[id][1],0);
    const count=selected.reduce((sum,id)=>sum+basket[id],0);
    open.textContent='Basket ('+count+') · '+price(total);
    open.setAttribute('aria-expanded',show);
    summary.replaceChildren();
    if(show){
      const list=document.createElement('ul');
      summary.append(list);
      for(const id of selected){
        const li=document.createElement('li');
        li.textContent=basket[id]+' × '+item(id)+' · '+price(basket[id]*goods[id][1]);
        const remove=button(li,'−',()=>{
          if(basket[id]===1)delete basket[id];
          else basket[id]--;
          save();review(true);
          status.textContent='Removed one '+item(id).toLowerCase()+'. '+open.textContent;
          open.focus();
        });
        remove.setAttribute('aria-label','Remove one '+item(id));list.append(li);
      }
      if(!count)status.textContent='Your basket is empty. Choose a drink to start.';
      else{
        status.textContent='Practice purchase only. No payment needed.';
        button(summary,'Check out · '+price(total),()=>{
          for(const id of selected)delete basket[id];
          save();review(false);
          status.textContent='Practice receipt · '+count+' '+(count===1?'item':'items')+' · '+price(total)+'. No payment taken.';
          open.focus({preventScroll:true});
        });
      }
    }
    redraw();
  }
  status.textContent='Practice market · Prices in euros';
  select(key);review(false);
}

export function terraceMarket(k,tools){
  marketCourt(k,tools.windows);
  for(const stall of stalls){
    const {x,z,dir,name,role,title,detail,color,index}=stall;
    const yaw=dir*Math.PI/2;
    marketStall(k,stall,stall.keys.map((id,i)=>({id,x:offset(stall,i),label:item(id),price:price(goods[id][1])})));
    tools.staff({name,role,x:x-dir*.75,z,yaw,job:'vendor',man:[1,2,5].includes(index),
      shirt:0xffedcf,apron:color,prop:index%2?'bottle':'cup'});
    k.discover({name:title,kind:name+' · '+role,detail,action:'Shop with '+name,
      x,y:1.28,z,w:1.8,h:2.46,d:3.59,viewFrom:[x+dir*3.45,1.58,z],
      focusY:1.81,focusWidth:4.2,focusHeight:3.23,activity:(root,redraw,save)=>trade(k,stall,root,redraw,save)});
  }
}
