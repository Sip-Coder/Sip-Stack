import {marketFeature} from './terrace-market.js';
import {plantPhoto} from './plant-photos.js';
import {stillQuestions} from './still-questions.js';
import {stationNotes} from './service-notes.js';
import {products} from './products.js';
import {lookup,spots} from './world.js';
import {objectPlate} from './story.js?v=viewer1';
import {routes,shipment} from './workshops.js?v=craft1';
import {lines,stageFor,lotNumber,branch,references} from './production.js';

const crops={
  'source-spring':'Mineral water','source-press':'Orange juice','source-mash':'Malt grist',
  'wine-sort':'Wine grapes','wine-crush':'Wine grapes','wine-bottle':'Cellar bottles',
  'leaf-guarana':'Guaraná fruit','leaf-peas':'Yellow peas and protein powder',
  'leaf-roast':'Roasted coffee beans','leaf-mill':'Yellow peas and protein powder','leaf-tea-pack':'Loose black tea',
  'trade-apple':'Orchard apples','trade-crush':'Orchard apples','trade-flor':'Hibiscus calyces',
  'trade-steep':'Hibiscus calyces',
  'source-sort':'Sweet orange','wine-pick':'Wine grapes','source-mill':'Barley','source-kettle':'Hops',
  'leaf-cherry':'Arabica coffee','leaf-tips':'Tea bush','leaf-citrus':'Ginger','trade-lime':'Persian lime'
};
const stopName=(key,id)=>id==='trade-retail'&&marketFeature(key)?'Terrace Market':lookup[id].name;
const guilds=['Source','Cask','Steep','Energy','Culture'];
const guides={
  welcome:['Mira','Welcome to Sip Academy','Choose a drink and follow it from the first ingredient to the glass. Meet Theo just past the striped stall. He’ll show you the way to Compass Court.','mentor','Walk to Theo'],
  mentor:['Theo','Up the canal steps','Keep the river on your right and take the first stone steps onto the island. Look for Inés with the green book beside the brass globe.','guide','Walk to Compass Court']
};
export function academyWalks({state,save,pause,resume,equip,enterShop,openRestaurant,travel}){
  const panel=document.getElementById('walks');
  const data=()=>state.study??={arrival:state.quest?.accepted?'': 'welcome',current:'',seen:{},complete:[]};
  // Replaying a finished batch has its own temporary itinerary. Previously
  // earned credit stays on disk even if the player leaves midway through.
  let replay=null;
  // Keep each academy’s opening preference across detours and page reloads.
  const guided=()=>data().guided?.[data().current]===true;
  const visited=id=>replay?.id===id?replay.seen:data().seen[id]||[];
  const remaining=id=>routes[id].find(stop=>!visited(id).includes(stop));
  const number=n=>String(n).padStart(2,'0');
  // Guided mode opens the bench on arrival. Stop to explore at any time.
  const lesson=id=>lookup[id].name+' Academy';
  const plate=id=>'<span class="engraving">'+objectPlate(id)+'</span>';
  function target(){
    const {arrival,current}=data();
    return arrival||(current&&(remaining(current)||'check'))||null;
  }
  function objective(){
    const {arrival,current}=data();
    if(arrival)return ({welcome:'Meet Mira at the arch',mentor:'Follow the river road to Theo',guide:'Find Inés in Compass Court'})[arrival];
    if(current){
      const place=remaining(current);
      return lesson(current)+' · '+(place?stopName(current,place):'Finish the field check');
    }
    return '';
  }
  function leave(){
    if(panel.open)panel.close();
    panel.replaceChildren();
    panel.className='';
    resume();
  }
  function start(id,autoOpen){
    const study=data();
    // An optional mystery or exhibit can take over the compass without
    // losing the way back to an unfinished course.
    if(id)delete study.paused;
    else if(study.current&&!study.complete.includes(study.current))study.paused=study.current;
    if(replay?.id!==id)replay=null;
    study.current=id||'';study.arrival='';
    if(autoOpen!==undefined)(study.guided??={})[id]=autoOpen;
    save();
  }
  function take(id,observe=false){
    leave();
    travel(id,observe);
  }
  function show(caption,title,body,live=false,stage=null){
    pause();
    panel.className=live?'live':'';
    const content=`<h2 id="walk-heading" tabindex="-1">${title}</h2>${body}`;
    panel.innerHTML=`<div class="folio"><div class="head"><small>${caption}</small>
      <button data-dismiss aria-label="Back to the walk">×</button></div>
      ${stage?`<div data-stage="${stage.id}">
        <div class="station-notes" role="region" aria-labelledby="walk-heading" tabindex="0">${content}</div>
        <footer aria-label="Tour navigation">${stage.actions}</footer>
      </div>`:content}</div>`;
    if(!panel.open)panel.showModal();
    panel.scrollTop=0;
    panel.querySelector('h2').focus({preventScroll:true});
  }
  function open(){
    const q=data();
    const list=guilds.map(guild=>`<section class="faculty"><h3>${guild}</h3><div>${
      spots.filter(s=>s.guild===guild).map(({id,name})=>{
        const n=visited(id).length;
        return `<button data-academy="${id}">${plate(id)}<span>${name}<i>${q.complete.includes(id)?'✓ Completed':n?n+' / '+routes[id].length+' stops':routes[id].length+' stops'}</i></span></button>`;
      }).join('')
    }</div></section>`).join('');
    const starter=!q.complete.length&&!Object.values(q.seen).some(stops=>stops.length);
    const course=q.current||q.paused;
    const first=course?
      `<button class="primary full" data-continue="${course}">${remaining(course)?'Continue '+lesson(course):lesson(course)+' field check'} →</button>`:
      starter?'<button class="primary full" data-intro="juice">Try Juice · Follow an orange from orchard to glass →</button>':'';
    show('Compass Court   /   '+q.complete.length+' of 15 complete','Academy walks',
      `<p>“Choose a drink and follow the people who make it, from its source to the table and shop.” <em>Inés, guild guide</em></p>`+
      first+list+
      '<button class="shelf" data-equip="">Sip Equip · Browse 584 items in 3D</button>'+
      `<div class="links"><button data-lead="guide">Find Compass Court</button><button data-mystery>The Cloudy Current</button></div>`);
  }
  function detail(id){
    const track=lines[id],info=products[id],seen=visited(id);
    const destination=remaining(id),finished=data().complete.includes(id);
    show(lookup[id].guild+' guild   /   '+lesson(id),info.product,
      `<div class="product">${plate(id)}<p>${info.start}</p></div>
      <div class="links">
        ${destination||finished?`<button class="primary" data-run="${id}">${destination?(seen.length?'Continue with batch':'Follow the batch'):'Replay the batch'} →</button>`:''}
        <button class="${destination||finished?'':'primary'}" data-start="${id}">${!destination?'Field check':'Open stations myself'}</button>
        <button data-all>All walks</button>
      </div>
      ${destination?'<p class="route-tip">Both options take you to each stop. Follow the batch opens each lesson on arrival. Drag or use the arrow keys to look around.</p>':''}
      <ol class="itinerary">`+
      track.map(({id:key,output},i)=>{
        const fork=branch(key);
        return `<li class="${fork?'fork':''}"><button data-on="${id}" data-stop="${key}" ${key===destination?'aria-current="step"':''}>
          <i>${seen.includes(key)?'✓':fork?(key==='trade-retail'?'A':'B'):number(i+1)}</i>
          <span>${stopName(id,key)}<em>${output}</em></span><b>›</b></button></li>`;
      }).join('')+'</ol>'+
      `<div class="links"><button data-equip="${id}">All ${lookup[id].name} equipment</button>
        <button data-exhibit="${id}">Academy exhibit</button></div>
      <details class="references"><summary>Further reading</summary>${references[id].map(([title,url])=>
        `<a href="${url}" target="_blank" rel="noopener noreferrer">${title} ↗</a>`).join('')}</details>`);
  }

  async function loadTools(key,id){
    const rail=panel.querySelector('.tools');
    try{
      const {toolsAt}=await import('./line-tools.js?v=fitting3');
      if(!rail.isConnected)return;
      const items=toolsAt(key,id);
      const fragment=document.createDocumentFragment();
      for(const [index,item] of items.entries()){
        const row=document.createElement('li');
        const tag=document.createElement(item.station?'button':'span');
        if(item.station){
          tag.dataset.machine=index;
          tag.dataset.bench=id;
          tag.dataset.equip=key;
        }
        const count=document.createElement('i');
        count.textContent=number(index+1);
        tag.append(count,item.station?.title??item.label);
        if(item.station){
          const icon=document.createElement('b');
          icon.textContent='3D  ›';
          tag.append(icon);
        }
        row.append(tag);
        fragment.append(row);
      }
      rail.replaceChildren(fragment);
    }catch(error){
      if(rail.isConnected)rail.textContent=lookup[id].gear;
      console.error(error);
    }
  }
  function stop(s,key,shelf=null){
    const {id}=s,market=id==='trade-retail'&&marketFeature(key);
    const name=stopName(key,id),role=market?'Market vendor':s.role;
    const track=routes[key],j=track.indexOf(id),q=data(),stage=stageFor(key,id);
    const {action,gear,watch}=stationNotes(s,key,stage);
    start(key);
    q.seen[key]??=[];
    const done=visited(key);
    // A detour still gives a full view of the equipment but cannot turn raw
    // material straight into a finished drink. The two orders are independent.
    const preview=stage.from.some(previous=>!done.includes(previous)) ||
      (id==='trade-sommelier'&&!done.includes('trade-retail'));
    // A store preview stays outside. Credit the shop order only when its
    // actual package is in view, including on a guided replay.
    if(!preview&&id==='trade-retail'&&!shelf){
      return enterShop(key,feature=>stop(s,key,feature));
    }
    if(!preview&&!done.includes(id))done.push(id);
    save();
    const next=remaining(key);
    const fork=branch(id);
    const shopping=!preview&&next==='trade-retail';
    const nextLabel=!next?'Field check':preview?'Return to '+stopName(key,next):
      next==='trade-sommelier'?'Visit restaurant':'Walk to '+stopName(key,next);
    const invitation=marketFeature(key)?' Meet the vendor at Terrace Market, then visit the restaurant.':' Follow the order to the Bottle Shop, then visit the restaurant.';
    const movement=fork||('Stage '+number(j+1));
    const finished=shipment.includes(id)||stage.to.includes(shipment[0]);
    const photo=crops[id] || (finished?(key==='coffee'?'Brewed Arabica coffee':products[key].product):'');
    const origin=preview?'Preview':('Lot '+lotNumber(key));
    show(origin+'   /   '+lookup[key].name+'   /   '+movement,shelf?shelf.label:name,
      `<div class="passage"><div><small>${fork?'From distributor':'Arrives as'}</small>${stage.input}</div>
        <b aria-hidden="true">→</b><div><small>${shelf?'On display':fork?'Ready for':'Leaves as'}</small>${stage.output}</div></div>
        ${plantPhoto(photo)}<p class="change">${stage.note}${shopping?invitation:''}</p>
        <div class="look">${state.reduced?(market?watch:stillQuestions[id]??watch):watch}</div>
        ${state.quiet?'<details class="equipment"><summary>Explore the equipment</summary>':'<div class="equipment">'}
          <div class="role">${role} · Equipment in order</div>
          <ol class="tools" tabindex="-1" aria-label="Equipment in production order"><li>${gear}</li></ol>
        ${state.quiet?'</details>':'</div>'}
        <details class="background"><summary>More about this station</summary>
          <p>${action}</p><p>${gear}</p>
          <button class="shelf" data-equip="${key}" data-bench="${id}">Compare other equipment</button>
        </details>
        ${preview?'<p class="route-tip">Your batch is still at '+stopName(key,next)+'. You can explore this station now and return with the batch later.</p>':''}
      `,true,{id,actions:`<div class="links"><button data-academy="${key}">Itinerary</button>
          ${id==='trade-retail'?'<button data-shop>'+ (market?'Browse market':'Browse aisles')+'</button>':
            id==='trade-sommelier'&&!preview?'<button data-restaurant>Tour restaurant</button>':
            '<button data-dismiss>'+(state.reduced?'Back to the bench':'Keep watching')+'</button>'}</div>
        <div class="next-leg">
          <button class="primary full" aria-keyshortcuts="ArrowRight Enter" title="Next step (Right Arrow or Enter)" data-next="${next||''}">${shopping?"Let's Shop!":nextLabel+' →'}</button>
        </div>`});
    // A small screen can fit the explanation and the next step while
    // concealing the entire equipment list below the fold.
    const tools=panel.querySelector('.equipment');
    const jump=document.createElement('button');
    jump.className='show-tools';
    jump.textContent='Tools ↓';
    jump.setAttribute('aria-label','Go to equipment at this station');
    jump.onclick=()=>{
      if(tools.matches('details'))tools.open=true;
      tools.querySelector('.tools').focus({preventScroll:true});
      tools.scrollIntoView({block:'start'});
    };
    panel.querySelector('.head [data-dismiss]').before(jump);
    loadTools(key,id);
  }
  function resumeOrder(){
    const next=target();
    if(next==='trade-retail'||next==='trade-sommelier')take(next,true);
  }
  function advance(){
    const button=panel.querySelector('[data-next]');
    if(!button)return;
    if(button.dataset.next)take(button.dataset.next,guided()||button.dataset.next==='trade-retail');
    else check(data().current);
  }
  function check(id){
    const p=products[id],answers=[['correct',p.correct],['wrong',p.other]];
    if(Object.keys(products).indexOf(id)%2)answers.reverse();
    show(lesson(id)+'   /   Field check',p.product,
      `<div class="product">${plate(id)}<h3>${p.question}</h3></div><div class="options">`+
      answers.map(([key,label])=>`<button data-answer="${key}">${label}</button>`).join('')+
      '</div><p role="alert"></p>');
  }
  function answer(correct){
    const q=data(),id=q.current;
    if(!correct){
      panel.querySelector('[role=alert]').textContent=products[id].why+' Try again.';
      return;
    }
    if(!q.complete.includes(id))q.complete.push(id);
    start('');
    show(lookup[id].guild+' guild   /   '+q.complete.length+' of 15 complete',lesson(id)+' complete',
      `<div class="product">${plate(id)}<p>${products[id].why}</p></div>
        <p>You visited all ${routes[id].length} stops on this walk.</p>
        <div class="links"><button class="primary" data-all>Choose another academy</button>
        <button data-lead="guide">Return to the court</button>
        <button data-mystery>The Cloudy Current</button></div>`);
  }
  function interact(s){
    if(s.id==='guide'||s.id==='plaza'){data().arrival='';save();open();return}
    if(guides[s.id]){
      const [person,title,text,id,label]=guides[s.id];
      show('Welcome team   /   '+person,title,
        `<p>${text}</p><button class="primary full" data-lead="${id}">${label} →</button>
        <div class="links"><button data-all>Academy walks</button><button data-mystery>Chef’s mystery</button></div>`,true);
      return;
    }
    const available=s.academies;
    const key=data().current;
    if(available.includes(key)||available.length===1)return stop(s,available.includes(key)?key:available[0]);
    show('Working campus',s.name,'<p>Which product are you following?</p><div class="options">'+
      available.map(id=>`<button data-observe="${id}" data-station="${s.id}">${products[id].product}</button>`).join('')+'</div>');
  }
  panel.addEventListener('cancel',e=>{e.preventDefault();leave()});
  panel.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
    if(e.key!=='ArrowRight'&&e.key!=='Enter')return;
    const next=panel.querySelector('[data-next]');
    if(!next)return;
    // Preserve native keyboard operation for details, tools and itinerary controls.
    if(e.target.closest('input,textarea,select,[contenteditable]'))return;
    if(e.key==='Enter'&&e.target!==next&&e.target.closest('button,summary,a'))return;
    e.preventDefault();
    e.stopPropagation();
    if(!e.repeat)next.click();
  });
  panel.onclick=e=>{
    const button=e.target.closest('button');
    if(!button)return;
    const d=button.dataset;
    if('restaurant' in d){leave();return openRestaurant()}
    if('shop' in d){leave();return enterShop(data().current)}
    if('dismiss' in d)leave();
    if('all' in d)open();
    if('equip' in d)equip(d.equip,d.bench,d.machine===undefined?undefined:Number(d.machine));
    if(d.academy||d.intro)detail(d.academy||d.intro);
    if(d.lead){
      start('');data().arrival=d.lead;save();take(d.lead);
    }
    if(d.exhibit){start('');take(d.exhibit)}
    if('mystery' in d){start('');take(null)}
    if(d.start||d.run||d.continue){
      const key=d.run||d.start||d.continue;
      if(d.run&&!remaining(key))replay={id:key,seen:[]};
      start(key,d.continue?undefined:!!d.run);
      const id=remaining(key);
      if(id)take(id,guided());else check(key);
    }
    if(d.stop){start(d.on);take(d.stop,guided())}
    if('next' in d)advance();
    if(d.observe)stop(lookup[d.station],d.observe);
    if(d.answer)answer(d.answer==='correct');
  };
  function label(s){
    if(!s)return '';
    if(s.id==='trade-retail')return s.market?'Market order':data().current&&!marketFeature(data().current)?'Shop order':'Enter shop';
    if(s.workshop)return 'See how it works';
    return ({welcome:'Meet Mira',mentor:'Meet Theo',guide:'Meet Inés',plaza:'Choose a guild'})[s.id];
  }
  return {open,detail,interact,label,target,objective,advance,resumeOrder,guided,finish:()=>check(data().current),visit(id,stop){start(id);take(stop,guided())},clear:()=>start(''),
    resetReplay(){replay=null},
    live:()=>panel.open&&panel.classList.contains('live')};
}
