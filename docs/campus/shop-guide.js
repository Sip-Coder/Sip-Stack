import {vessels} from './chef-service.js';
import {aisles,faces,reserveCases,counterBays} from './shop-layout.js';

const positions=['Front left','Front right','Back left','Back right'];
const normalize=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/schnapps/g,'schnaps').replace(/amari/g,'amaro').replace(/[’']/g,'').trim();
function findDrink(input,output){
  const term=normalize(input.value);
  output.replaceChildren();
  if(!term)return;
  for(const [name] of Object.values(vessels))if(normalize("glassware stemware accessories "+name).includes(term)){
    const li=document.createElement("li");li.textContent="08 · Beside checkout · "+name;output.append(li);
  }
  for(const a of aisles)for(const [side,face] of a.faces.entries()){
    const aliases=face.id==='cordial'?'cordial orange liqueur':'';
    const matches=face.styles.filter(style=>normalize(style).includes(term));
    if(!matches.length&&!normalize(face.name+' '+aliases).includes(term))continue;
    const location=face.cold?'Doors '+face.doors.filter(d=>!matches.length||matches.includes(d.style)).map(d=>d.number).join(', '):positions[side];
    const row=document.createElement('li');
    row.textContent=a.number+' · '+location+' · '+face.name+(matches.length?' — '+matches.join(', '):'');
    output.append(row);
  }
  if(!output.childElementCount)output.textContent='Try a style such as ouzo, triple sec or tonic.';
}

// A floor plan with the same coordinates as the real fixtures. Looking
// north from the entrance, left and right on the plan match the aisles.
function plan(player,selected){
  const aisleMarks=aisles.map(({number,x,color,faces})=>{
    const paint='#'+color.toString(16).padStart(6,'0');
    return `<g transform="translate(${x} 0)" fill="${paint}">
      ${faces.some(f=>f.cold)?'<rect x="-2.42" y="-14.84" width="4.84" height="1.22" rx=".18"/>':''}
      <rect x="-2.36" y="-8" width="4.72" height="16" rx="1" opacity="${selected===number ? .14 : 0}"/>
      <text y=".64" font-size="2" font-weight="bold">${number}</text>
    </g>`;
  }).join('');
  const racks=[-15.5,-10,-5,0,5,10,15,20.5].map(x=>
    `<g transform="translate(${x} 0)">
      <rect x="-.5" y="-7.4" width="1" height="5.4" rx=".18"/>
      <rect x="-.5" y="2" width="1" height="5.4" rx=".18"/>
      ${Math.abs(x)<=15?`<g fill="#b55c32"><rect x="-.69" y="7.68" width="1.38" height=".79" rx=".12"/>
        <rect x="-.48" y="1.55" width=".96" height=".45"/><rect x="-.48" y="-7.85" width=".96" height=".45"/></g>`:''}
    </g>`).join('');
  const cabinets=[...reserveCases,...counterBays].map(({x,z,w,d})=>
    `<rect x="${x-w/2}" y="${z-d/2}" width="${w}" height="${d}" fill="#1a5552"/>`).join('');
  const locks=[...reserveCases,counterBays[2]].map(({x,z})=>
    `<g transform="translate(${x} ${z-.4})" stroke="#103a34" stroke-width=".33" fill="none">
      <path d="M-.53 0v-.65a.53.53 0 011.06 0V0"/>
      <rect x="-.94" y="-.24" width="1.88" height="1.35" rx=".18" fill="#1a5552" stroke="#fff7df" stroke-width=".1"/>
      <path d="M0 .18v.51" stroke="#fff7df"/>
    </g>`).join('');
  return `<svg viewBox="-17 -34 39 50" role="img" aria-label="Shop floor plan. You are the blue arrow. Follow aisle 7 past door 36, left for the walk-in cooler or straight to receiving. Green locks mark Fine Wines at the entrance and fine spirits at the crossing." text-anchor="middle" fill="#1d4941">
    <path d="M-2.1 15H-16V-21H6V-33H20V-15H21V15H2.1" stroke="#987552" stroke-width=".18" fill="#f7eacd"/>
    <path fill="#c1d9cb" d="M6.1-21V-32.9H19.9V-21Z"/>
    <rect fill="#badde0" x="-15.9" y="-20.9" width="31.9" height="5.9"/>
    <path d="M6-21H16M16-15V-16.5M16-21V-19.5" stroke="#987552" stroke-width=".28"/>
    <path d="M6.9-29.4v2.8M19-32v9M6.8-21.9h8.6" stroke="#84755b" stroke-width="1.2" fill="none"/>
    <path d="M10.9-29.35h2M15.5-32.9v3" stroke="#984636" stroke-width="1.45"/>
    <path d="M18-11V-24M17.9-18H13" stroke="#387262" stroke-width=".32" stroke-dasharray=".65 .4" fill="none"/>
    <path d="M17-24l1-1.4 1 1.4M13-19l-1.4 1 1.4 1" fill="#387262"/>
    <path d="M-15-20.1H14" stroke="#537e8c" stroke-width=".9" stroke-dasharray="4 1"/>
    <g font-size="1.75" font-weight="bold">
      <text x="12.7" y="-24.8">Receiving</text>
      <text x="-.4" y="-16.95">Walk-in cooler</text>
      <text x="-5" y="-26.5" font-size="1.55">BACK OF STORE</text>
      <text x="-5" y="-23.9" font-size="1.45">Dock 01 →</text>
    </g>
    ${aisleMarks}<g fill="#a89b7b">${racks}</g>
    <g font-size="1.4" font-weight="700"><text y="-10.65">COOLER WALL</text>
      <text y="10.7">FRONT DISPLAYS</text><text x="-6.7" y="12.65">ENTRANCE →</text>
      <text x="9" y="10.15">TILLS</text><text x="16.6" y="12">08</text><rect x="13" y="14" width="7" height=".8"/></g>
    ${cabinets}${locks}
    <path d="M7 10.8v3m4-3v3" stroke="#885640" stroke-width="1"/>
    <path aria-label="You" transform="translate(${player.x} ${player.z}) rotate(${player.yaw*180/Math.PI})" d="M0-1.53 1.03 1.1 0 .62-1.03 1.1Z" fill="#106599" stroke="white" stroke-linejoin="round" stroke-width=".23"/>
  </svg>`;
}

// Each clue names something the learner can locate on a physical label.
// Several drinks also have a secondary location, so specify the display.
const tasks=[
  ['american','Find bourbon on its main shelf.','Look in Whiskey for the American section.'],
  ['gin','Find the home shelf of London dry.','Look for gin in the front half of Spirits.'],
  ['cordial','Find orange liqueur on the shelf.','Look among the cordials across from the creams.'],
  ['red','Find Malbec by grape variety.','Look among the red grapes in New World wines.'],
  ['fortified','Find vermouth by region.','Look for aromatized wines at the back of aisle 05.'],
  ['cider','Find perry outside the coolers.','Look for fermented pear drinks beside beer.'],
  ['mixers','Find tonic water.','Find the mixers across from the alcohol-free drinks.'],
  ['ale','Find a chilled IPA.','Look for IPA behind door 9 or 10 on the back wall.','IPA']
];
export function shopGuide(state){
  const dialog=document.getElementById('shop-guide');
  // Earlier editions had a fresh-drinks bay and no grape clue.
  if(!state.shopEdition){
    state.shelves=state.shelves?.filter(id=>faces.some(f=>f.id===id))??[];
    if(state.shopScore>=4)state.shopScore=state.shopScore===7?tasks.length:3;
    state.shopEdition=2;
  }
  const seen=()=>state.shelves||[];
  const index=()=>Number.isInteger(state.shopScore)&&state.shopScore>=0&&state.shopScore<=tasks.length?state.shopScore:0;
  const task=()=>state.findShelf&&tasks[index()];
  function hint(sight){
    const p=state.player;
    if(p.z< -21)return sight?.name||'Meet the receiver at the desk';
    if(p.z< -15)return sight?.name||(p.x<16?'Practice rotation at the back of door 13':'Left for cold stock · Ahead for receiving');
    if(task())return task()[1];
    if(sight?.role)return sight.role+' · '+sight.name;
    if(sight?.door)return 'Door '+sight.door.number+' · '+sight.name;
    if(sight?.shelf){
      const {z,yaw,width,styles}=sight.shelf;
      const u=-(p.z-z)*Math.sin(yaw);
      const slot=Math.floor((.5+u/width)*styles.length);
      return sight.name+' · '+styles[Math.max(0,Math.min(styles.length-1,slot))];
    }
    if(!sight&&p.x>15&&state.player.z< -8)return 'Receiving ahead · Cooler on the left';
    return sight?.name||'Face a shelf to study it';
  }
  function feedback(face,door){
    const count=seen().length+' / '+faces.length+' sections studied';
    if(!task())return count;
    const [id,,clue,style]=task();
    if(face.id!==id||(style&&door?.style!==style))return 'Keep looking. '+clue;
    state.shopScore=index()+1;
    if(!task()){
      delete state.findShelf;
      return 'All eight shelves found. '+count;
    }
    return 'Found it! Next, '+task()[1][0].toLowerCase()+task()[1].slice(1);
  }
  function open(resume,save){
    const p=state.player;
    let aisle=aisles.find(a=>Math.abs(a.x-p.x)<2.5);
    if(p.x>=16)aisle=aisles[aisles.length-1];
    else if(p.z>8.75||!aisle)aisle=aisles[0];
    function draw(){
      const nav=aisles.map(a=>`<button data-aisle="${a.number}" style="--dept:#${a.color.toString(16).padStart(6,'0')}" aria-pressed="${a===aisle}">
        <b>${a.number}</b>${a.name}</button>`).join('');
      const bays=aisle.faces.map(({name,id,doors,styles},j)=>
        `<div><small>${doors?'Doors '+doors[0].number+'–'+doors[doors.length-1].number:positions[j]}</small>
          <span>${doors?styles.join(" · "):name}${seen().includes(id)?' <b aria-label="studied">✓</b>':''}</span></div>`).join('')+(aisle.faces.length===4?'<div><small>Rear passage</small>Walk-in cooler &amp; receiving</div>':'');
      dialog.innerHTML=`<div class="shop-head"><div><small>Merchant row · ${seen().length} of ${faces.length} studied</small>
        <h2 id="shop-title">Store map</h2></div><button data-close aria-label="Close store map">×</button></div>
        <div class="shop-layout">${plan(p,aisle.number)}<div class="shop-index">${nav}</div></div>
        <p class="shop-key">Blue arrow · You &nbsp; <b style="color:#1a5552">Green locks · Fine Wines at front, spirits at crossing</b><br>08 Accessories · Glassware beside checkout<br>${p.z< -15?(p.x<16?'Exit at door 36 to reach receiving or the sales floor.':'Follow Sales Floor to aisle 07.'):'Follow aisle 07 past door 36. Turn left for cold storage or continue to receiving.'}</p>
        <div class="shop-bays" aria-live="polite">${bays}</div>
        <details class="shop-search"><summary>Find a drink</summary>
          <input type="search" aria-label="Find a drink by style" placeholder="Try ouzo, curaçao or tonic" maxlength="60">
          <ul aria-live="polite"></ul>
        </details>
        <div class="shop-game"><div><small>Shelf hunt · ${index()} / ${tasks.length}</small>
          <p>${task()?task()[1]:index()===tasks.length?'All eight shelves found.':'Follow eight clues and study the matching shelves.'}</p></div>
          <button data-hunt>${task()?'Pause':index()===tasks.length?'Try again':index()?'Resume':'Start'}</button>
        </div><button data-close class="shop-return">Back to the aisles</button>`;
    }
    draw();
    dialog.oninput=e=>findDrink(e.target,dialog.querySelector('.shop-search ul'));
    dialog.onclick=e=>{
      const target=e.target.closest('button');
      if(!target)return;
      if(target.hasAttribute('data-close'))return dialog.close();
      if(target.hasAttribute('data-hunt')){
        if(index()===tasks.length)state.shopScore=0;
        state.findShelf=!task();
        save();
        return dialog.close();
      }
      aisle=aisles.find(a=>a.number===target.dataset.aisle);
      draw();
      dialog.querySelector('[aria-pressed=true]').focus({preventScroll:true});
    };
    dialog.onclose=()=>{
      dialog.oninput=dialog.onclick=dialog.onclose=null;
      dialog.replaceChildren();
      resume();
    };
    dialog.showModal();
    dialog.scrollTop=0;
  }
  return {hint,feedback,open};
}
