import {herbarium} from './botany.js';

export function gateTour(state,pause,resume){
  const $=id=>document.getElementById(id);
  const panel=$('gate-tour'),banner=$('gate-welcome'),ring=$('gate-ring');
  let step=0,steps=[],dismissed=false;
  function collected(){
    const plants=new Set(state.flora||[]);
    return [...herbarium.values()].filter(([,kind])=>plants.has(kind)).length;
  }
  function lessons(){
    const phone=$('stick').offsetWidth>0;
    const entries=[
      ['stick','Welcome to Sip Academy',phone?
        'Drag the thumbstick to walk. Swipe across the scenery to look around. Try walking through the arch ahead.':
        'Walk with W A S D. Hold Shift to run. Drag the scenery or use the arrow keys to look around.',
        'Mira is waiting by the gate. She’ll introduce you to Theo and Inés on the way to Compass Court.'],
      ['interact','Meet your guide','Walk up to Mira and choose Meet Mira or press E. This button changes as you approach people, plants and doors.',
        'Tap a door to enter. Inside, Exit takes you outside. At the Bottle Shop and Sunset Terrace, look for the store map and terrace guide.'],
      ['jump','Get around campus','Tap Jump or press Space. Jump again in midair to reach a higher ledge. Use the stairs to explore other floors.',
        'If you lose your way, open Settings and choose Back to the path. It takes you to the riverside stall and keeps your journal.'],
      ['directions','Follow a goal','Read the task beneath the location name. Choose the compass beside it to reveal a trail, then Follow path to move automatically.',
        'Pause walk stops you along the route. The × clears directions. At a lesson, use Next or the right arrow to continue.'],
      ['academies','Academy walks','Open the graduation cap or press G. Pick a drink from five guilds. Try Juice to follow an orange from the orchard to the glass.',
        'Visit every stop, including retail and restaurant service. Answer the field check correctly for a completion mark. You can retry a missed question.'],
      ['journal','Your field journal','Open the book or press J. Academies tracks your walks and sketches. Tap a plant in the glasshouse, vineyard or hop yard to add it to the Herbarium.',
        'For a mystery, choose The Cloudy Current in Academy walks. Help the chef investigate the water and serve a caffeine-free drink. Return to the chef and choose Keep the recipe sketch.'],
      ['vista','Explore the map','Tap the mountains or press V. Zoom with + and −, the wheel or a pinch. Zoom in and drag to pan. The four arrows switch between panning and rotating. The target resets the view. Shift + arrow keys also pan.',
        'Choose Guilds for academies, Trolley for a ride or Travel to… for landmarks. Starting point returns you to Mira. Return to walk leaves you where you were.'],
      ['cinema','Watch the campus film','Press play or F for the film. Pause, skip between scenes or drag the timeline to revisit a view. Back to walk returns to your visit.',
        'For a closer look at equipment, open Sip Equip from Academy walks. Drag a model to rotate it and select its numbered parts.'],
      ['sound','Listen to campus','The speaker toggles all sound. In Settings, adjust music and ambient sounds separately or choose a different track.'],
      ['options','Make it yours','Use the sliders or H for Settings. Change graphics, switch to blue hour, reduce motion or replay this campus tutorial.',
        'Your walk saves in this browser. Choose Resume walk when you come back. Reset progress clears your saved work.'],
      ['shop-plan','Try a shelf hunt','At the Bottle Shop, open Store map and start the Shelf hunt. Read the clue, face the matching shelf or cooler door and study it. Find all eight to finish.',
        'At Sunset Terrace, open Terrace guide. Practice a restaurant shift, try fine dining upstairs or meet the market vendors. A check mark records each stop you visit.'],
      ['fullscreen','Full screen','Use the corner arrows to expand the campus. Tap again to return to the page.'],
      ['','Your achievements','Complete a walk, collect a plant or solve the chef’s mystery. Check your journal as you go.',
        'Ready to begin? Meet Mira at the gate or open Academy walks to choose your next drink.']
    ];
    if(!$('fullscreen').offsetWidth)entries.splice(-2,1);
    if($('tools-toggle').offsetWidth)entries.splice(4,0,['tools-toggle','Open your tools','In Quiet mode, tap Tools to reveal Walks, Journal, Film and Map. Tap again to tuck them away.']);
    return entries;
  }
  function spotlight(){
    if(!panel.open)return;
    panel.style.marginTop='';
    let target=steps[step][0]?$(steps[step][0]):null;
    if(target?.closest('#tool-list')&&!target.offsetWidth)target=$('tools-toggle');
    ring.hidden=true;
    if(!target?.offsetWidth)return;
    const r=target.getBoundingClientRect(),box=panel.getBoundingClientRect();
    if(r.bottom+8>box.top&&r.top-8<box.bottom&&r.right+8>box.left&&r.left-8<box.right){
      if(r.top>box.height+28)panel.style.marginTop=r.top-box.height-16+'px';
      else if(r.bottom+box.height+28<innerHeight)panel.style.marginTop=r.bottom+16+'px';
      else return;
    }
    Object.assign(ring.style,{left:r.left-4+'px',top:r.top-4+'px',width:r.width+8+'px',height:r.height+8+'px'});
    ring.hidden=false;
  }
  function show(index){
    step=index;
    const [id,title,...paragraphs]=steps[index];
    const last=index===steps.length-1;
    $('gate-step').textContent='Campus tutorial  ·  '+(index+1)+' / '+steps.length;
    $('gate-title').textContent=title;
    const icon=id&&$(id).querySelector('svg')?.cloneNode(true);
    if(icon){icon.setAttribute('aria-hidden','true');$('gate-title').prepend(icon)}
    const copy=$('gate-copy');
    copy.replaceChildren();
    for(const text of paragraphs){
      const p=document.createElement('p');p.textContent=text;copy.append(p);
    }
    if(last){
      const list=document.createElement('ul');
      for(const item of [(state.study?.complete?.length||0)+' / 15 academy walks',collected()+' / '+herbarium.size+' plant species',
        (state.shopScore||0)+' / 8 shelf hunt clues',
        state.quest?.reward?'Sunset spritz unlocked':'Sunset spritz still locked']){
        const row=document.createElement('li');row.textContent=item;list.append(row);
      }
      copy.firstChild.after(list);
    }
    if(!index&&document.activeElement===$('gate-prev'))$('gate-next').focus();
    $('gate-prev').disabled=index===0;
    $('gate-next').textContent=last?'Finish tutorial':'Next →';
    $('gate-body').scrollTop=0;
    spotlight();
  }
  function open(){
    $('settings').close();
    pause();dismissed=true;banner.hidden=true;
    steps=lessons();
    panel.showModal();show(0);
  }
  $('gate-start').onclick=$('gate-replay').onclick=open;
  $('gate-hide').onclick=()=>{dismissed=true;banner.hidden=true;$('view').focus()};
  $('gate-close').onclick=()=>panel.close();
  $('gate-prev').onclick=()=>show(step-1);
  $('gate-next').onclick=()=>step+1===steps.length?panel.close():show(step+1);
  panel.onkeydown=e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();
      if(!e.repeat)$(e.key==='ArrowRight'?'gate-next':'gate-prev').click();
    }
  };
  panel.onclose=resume;
  window.addEventListener('resize',spotlight);
  return {invite(near){
    if(!near)dismissed=false;
    banner.hidden=!near||dismissed||panel.open;
  }};
}
