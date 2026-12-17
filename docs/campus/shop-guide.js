import {aisles,faces,reserveCases,counterBays} from './shop-layout.js';

// A floor plan with the same coordinates as the real fixtures. Looking
// north from the entrance, left and right on the plan match the aisles.
function plan(player,selected){
  const aisleMarks=aisles.map(({number,x,color})=>{
    const paint='#'+color.toString(16).padStart(6,'0');
    return `<g transform="translate(${x} 0)" fill="${paint}">
      <rect x="-2.42" y="-14.84" width="4.84" height="1.22" rx=".18"/>
      <rect x="-2.36" y="-8" width="4.72" height="16" rx="1" opacity="${selected===number ? .14 : 0}"/>
      <text y=".64" font-size="2" font-weight="bold">${number}</text>
    </g>`;
  }).join('');
  const racks=[-15.5,-10,-5,0,5,10,15.5].map(x=>
    `<g transform="translate(${x} 0)">
      <rect x="-.5" y="-7.4" width="1" height="5.4" rx=".18"/>
      <rect x="-.5" y="2" width="1" height="5.4" rx=".18"/>
      ${Math.abs(x)<11?`<g fill="#b55c32"><rect x="-.69" y="7.68" width="1.38" height=".79" rx=".12"/>
        <rect x="-.48" y="1.55" width=".96" height=".45"/><rect x="-.48" y="-7.85" width=".96" height=".45"/></g>`:''}
    </g>`).join('');
  const cabinets=[...reserveCases,...counterBays].map(({x,z,w,d})=>
    `<rect x="${x-w/2}" y="${z-d/2}" width="${w}" height="${d}" fill="#ad263c"/>`).join('');
  const locks=[...reserveCases,counterBays[2]].map(({x,z})=>
    `<g transform="translate(${x} ${z-.4})" stroke="#881d35" stroke-width=".33" fill="none">
      <path d="M-.53 0v-.65a.53.53 0 011.06 0V0"/>
      <rect x="-.94" y="-.24" width="1.88" height="1.35" rx=".18" fill="#ad263c" stroke="#fff7df" stroke-width=".1"/>
      <path d="M0 .18v.51" stroke="#fff7df"/>
    </g>`).join('');
  return `<svg viewBox="-17.5 -16.5 49 33" role="img" aria-label="Shop floor plan. You are the blue arrow. Walk past aisle 6 to visit receiving. Locked cases are at the middle crossing and beside the entrance." text-anchor="middle" fill="#1d4941">
    <path d="M-2.1 15H-16V-15H30V-3H16V15H2.1" stroke="#987552" stroke-width=".18" fill="#f7eacd"/>
    <path fill="#c1d9cb" d="M16 -14.88H29.9V-3.12H16Z"/>
    <path d="M16-15V-13M16-10V-3" stroke="#987552" stroke-width=".4"/>
    <path d="M28.8-14V-4.3H16.8" stroke="#84755b" stroke-width="1.3" fill="none"/>
    <path d="M20.9-11.35h2M25.5-14.9v3" stroke="#984636" stroke-width="1.45"/>
    <text x="22.2" y="-6.5" font-size="1.65" font-weight="bold">Receiving</text>
    ${aisleMarks}<g fill="#a89b7b">${racks}</g>
    <g font-size="1.4" font-weight="700"><text y="-10.65">COOLER WALL</text>
      <text y="10.7">FRONT DISPLAYS</text><text x="-6.7" y="12.65">ENTRANCE →</text>
      <text x="9" y="10.15">TILLS</text></g>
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
  ['fortified','Find vermouth in the wine aisle.','Look for fortified wine past the cross aisle.'],
  ['cider','Find perry outside the coolers.','Look for fermented pear drinks beside beer.'],
  ['mixers','Find tonic water.','Find the mixers across from the alcohol-free drinks.'],
  ['ale','Find a chilled IPA.','Look for IPA behind door 9 or 10 on the back wall.','IPA']
];
export function shopGuide(state){
  const dialog=document.getElementById('shop-guide');
  const seen=()=>state.shelves||[];
  const index=()=>Number.isInteger(state.shopScore)&&state.shopScore>=0&&state.shopScore<=tasks.length?state.shopScore:0;
  const task=()=>state.findShelf&&tasks[index()];
  function hint(sight){
    if(task())return task()[1];
    if(sight?.role)return sight.role+' · '+sight.name;
    if(sight?.door)return 'Door '+sight.door.number+' · '+sight.name;
    if(state.player.x>=16)return sight?.name||'Meet the receiver at the desk';
    if(!sight&&state.player.x>10&&state.player.z< -8)return 'Receiving · Through the double doors';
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
      return 'All seven shelves found. '+count;
    }
    return 'Found it! Next, '+task()[1][0].toLowerCase()+task()[1].slice(1);
  }
  function open(resume,save){
    const p=state.player;
    let aisle=aisles.find(a=>Math.abs(a.x-p.x)<2.5);
    if(p.x>=15)aisle=aisles[aisles.length-1];
    else if(p.z>8.75||!aisle)aisle=aisles[0];
    function draw(){
      const nav=aisles.map(a=>`<button data-aisle="${a.number}" style="--dept:#${a.color.toString(16).padStart(6,'0')}" aria-pressed="${a===aisle}">
        <b>${a.number}</b>${a.name}</button>`).join('');
      const bays=aisle.faces.map(({name,id,doors},j)=>
        `<div><small>${doors?'Doors '+doors[0].number+'–'+doors[doors.length-1].number:['Front left','Front right','Back left','Back right'][j]}</small>
          <span>${name}${seen().includes(id)?' <b aria-label="studied">✓</b>':''}</span></div>`).join('');
      dialog.innerHTML=`<div class="shop-head"><div><small>Merchant row · ${seen().length} of ${faces.length} studied</small>
        <h2 id="shop-title">Store map</h2></div><button data-close aria-label="Close store map">×</button></div>
        <div class="shop-layout">${plan(p,aisle.number)}<div class="shop-index">${nav}</div></div>
        <p class="shop-key">Blue arrow · You &nbsp; <b style="color:#ad263c">Red locks · Fine spirits</b><br>${p.x>=16?'Return through Sales Floor for aisle 6.':'Face the coolers. Receiving is past aisle 6 on the right.'}</p>
        <div class="shop-bays" aria-live="polite">${bays}</div>
        <div class="shop-game"><div><small>Shelf hunt · ${index()} / ${tasks.length}</small>
          <p>${task()?task()[1]:index()===tasks.length?'All seven shelves found.':'Follow seven clues and study the matching shelves.'}</p></div>
          <button data-hunt>${task()?'Pause':index()===tasks.length?'Try again':index()?'Resume':'Start'}</button>
        </div><button data-close class="shop-return">Back to the aisles</button>`;
    }
    draw();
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
      dialog.onclick=dialog.onclose=null;
      dialog.replaceChildren();
      resume();
    };
    dialog.showModal();
    dialog.scrollTop=0;
  }
  return {hint,feedback,open};
}
