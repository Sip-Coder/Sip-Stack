// Load the Sipopedia catalogue and the 3D factories separately. Neither is
// needed to walk the campus. Close the renderer before returning to the valley.
import {stageFor,modelKey,lotNumber} from './production.js';
import {products} from './products.js';
import {lookup} from './world.js';
import {routes} from './workshops.js?v=craft1';

const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalized=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const number=n=>String(n).padStart(2,'0');
const sourceLink=ref=>'<a href="'+escape(ref.url)+'" target="_blank" rel="noopener noreferrer">'+escape(ref.label)+' ↗</a>';
const exits=()=>'<button class="exit-atlas" data-leave aria-label="'+(document.getElementById('walks').open?'Return to walk':'Return to campus')+'">×</button>';
const icon='<svg class="atlas-icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M3 9 16 2l13 7v14l-13 7L3 23zM3 9l13 7 13-7M16 16v14M10 5l13 7v6"/></svg>';

export function equipmentAtlas({state,save,pause,resume,walk,advance}){
  const panel=document.getElementById('equipment');
  const find=sel=>panel.querySelector(sel);
  let academy='',scope='',query='',scroll=0,items=[],list=[],current=null,deck=null,playing=false,epoch=0;
  let byAcademy,priority,batch=null;
  const key=r=>r.id+'/'+r.station.id;
  const read=r=>state.inspected?.includes(key(r));
  function dispose(){
    ++epoch;
    deck?.dispose();deck=null;current=null;
  }
  function leave(){
    dispose();
    if(panel.open)panel.close();
    panel.replaceChildren();
    panel.classList.remove('batch-inspect');batch=null;
    if(!document.getElementById('walks').open)resume();
  }
  panel.addEventListener('cancel',event=>{event.preventDefault();leave()});
  function prepare(catalog,stationEquipment){
    const groups=[];
    priority=stationEquipment;
    // The same station ID can occur in two academies.
    for(const id of Object.keys(catalog)){
      const bins=routes[id].map(stop=>[stop,stationEquipment(id,stop)]);
      const entries=[];
      for(const room of catalog[id]){
        room.tour.stations.forEach((station,index)=>{
          const stops=bins.filter(([,ids])=>ids.includes(station.id)).map(([s])=>s);
          const text=normalized([lookup[id].name,room.name,room.tour.product,station.title,station.description,
            ...(station.parts||[]).map(part=>part.name)].join(' '));
          entries.push({id,room,station,index,stops,text});
        });
      }
      groups.push([id,entries]);
    }
    byAcademy=new Map(groups);
    items=groups.flatMap(([,rows])=>rows);
  }
  function renderResults(){
    const words=normalized(query).trim().split(/\s+/);
    const stage=stageFor(academy,scope);
    const used=stage?.tools.map(t=>modelKey(academy,t));
    // Include equipment borrowed from other academies in the current lot.
    list=(academy&&!stage?byAcademy.get(academy):items).filter(r=>
      (!scope||(r.id===academy&&r.stops.includes(scope))||used?.includes(key(r)))&&
      words.every(w=>r.text.includes(w)));
    if(scope&&academy){
      const order=priority(academy,scope);
      list.sort((a,b)=>order.indexOf(a.station.id)-order.indexOf(b.station.id));
    }
    const visited=list.reduce((n,r)=>n+Number(!!read(r)),0);
    find('.result-total').textContent=list.length+' '+(list.length===1?'item':'items')+'   ·   '+visited+' inspected';
    // A scoped comparison may include mutually exclusive processes.
    // Number only actual operations on the selected lot in the live lesson.
    let last;
    if(used)list.sort((a,b)=>{
      const rank=r=>{const n=used.indexOf(key(r));return n<0?Infinity:n};
      return rank(a)-rank(b);
    });
    const cards=list.map((r,i)=>{
      const section=stage?(used.includes(key(r))?'Used on this batch':'Other methods and supporting tools'):r.room.name;
      const group=stage?section:r.id+'/'+section;
      const title=last===group?'':'<h3><span>'+escape(lookup[stage?academy:r.id].name)+'</span>'+escape(section)+'</h3>';
      last=group;
      return title+'<button data-look="'+i+'"><i>'+number(stage?i+1:r.index+1)+'</i><span>'+escape(r.station.title)+'</span><b aria-label="'+(read(r)?'Inspected':'Inspect')+'">'+(read(r)?'✓':'›')+'</b></button>';
    });
    find('.shelves').innerHTML=cards.join('')||'<div class="empty">No matches here. <button data-reset-filter>Search the full atlas</button></div>';
  }
  function browse(focus=false){
    const last=current;
    dispose();
    panel.innerHTML='<div class="shelf-view"><div class="atlas-head"><div><small>Sip Equip · '+items.length+' items</small><h2>Equipment atlas</h2></div>'+exits()+'</div>'+
      '<div class="browse-tools"><input type="search" placeholder="Search by tool, process or part" aria-label="Search equipment" maxlength="96">'+
      '<select aria-label="Choose academy"><option value="">All academies</option>'+
      [...byAcademy.keys()].map(id=>'<option value="'+id+'">'+escape(lookup[id].name)+' Academy</option>').join('')+
      '</select></div><div class="shelf-filter">'+(scope?'<button data-clear-scope>'+escape(lookup[scope].name)+'   ×</button>':'')+
      '<small class="result-total" role="status"></small></div><div class="shelves"></div></div>';
    const search=find('input'),select=find('select');
    select.value=academy;search.value=query;
    search.oninput=()=>{query=search.value;renderResults();find('.shelves').scrollTop=0};
    select.onchange=()=>{scope='';academy=select.value;scroll=0;browse();find('select').focus()};
    renderResults();
    find('.shelves').scrollTop=scroll;
    if(focus&&last)find('[data-look="'+list.indexOf(last)+'"]')?.focus({preventScroll:true});
    else find('[data-leave]').focus({preventScroll:true});
  }
  function setPlaying(value){
    const button=find('[data-play]');
    playing=value;
    button.textContent=playing?'Ⅱ  Pause':'▷  Play';
    button.setAttribute('aria-pressed',String(playing));
    if(playing)for(const el of panel.querySelectorAll('[data-step]'))el.removeAttribute('aria-pressed');
    deck?.play(playing);
  }
  function selectPart(index,reveal=true){
    const button=find('[data-part="'+index+'"]');
    if(!button)return;
    for(const el of panel.querySelectorAll('[data-part]'))el.setAttribute('aria-pressed',String(el===button));
    const note=find('.part-note'),part=current.station.parts[index];
    note.querySelector('strong').textContent=part.name;
    note.querySelector('span').textContent=part.note;
    deck?.focus(index);
    if(!reveal)return;
    const notes=find('.notes');
    const bounds=notes.getBoundingClientRect(),target=button.getBoundingClientRect(),text=note.getBoundingClientRect();
    if(target.top>=bounds.top&&text.bottom<=bounds.bottom)return;
    // On a short screen, three stacked buttons can push the entire explanation
    // below the fold. Keep the selected name with the note as it scrolls in.
    const start=text.bottom-target.top<=notes.clientHeight-16||button.matches(':focus-visible')
      ?target.top:text.top;
    notes.scrollTop+=start-bounds.top-8;
  }
  function destinations(r){
    if(batch)return '';
    const id=scope?academy:r.id,stops=scope?[scope]:r.stops;
    const here=state.study?.current===id&&document.querySelector('#walks[open] [data-stage]')?.dataset.stage;
    const chosen=stops.includes(here)?here:stops[0];
    if(!chosen)return '';
    const select=stops.length>1?'<label class="choose-stop">Visit a station<select data-stop-choice>'+
      stops.map(stop=>'<option value="'+stop+'"'+(stop===chosen?' selected':'')+'>'+escape(lookup[stop].name)+'</option>').join('')+
      '</select></label>':'';
    return select+'<button class="visit" data-visit="'+chosen+'" data-here="'+(here||'')+'">'+escape(visitLabel(chosen,here))+'</button>';
  }
  function visitLabel(stop,here){
    return stop===here?'‹ Back to '+lookup[stop].name:'Walk to '+lookup[stop].name+' →';
  }
  async function inspect(r){
    if(!r)return;
    dispose();current=r;
    const request=epoch,{station:s,id,room,index}=r;
    const details=batch&&id!==academy?[]:(room.items?.[index]?.details??[]).filter(d=>!(s.parts||[]).some(p=>p.note===d.body)),i=list.indexOf(r);
    if(s.walk&&(!batch||id===academy))details.push({title:'Field notes · '+s.walk.title,body:s.walk.description+' '+s.walk.demoSteps.join(' ')});
    const sources=room.items?.[index]?.sources?.length?room.items[index].sources:room.tour.sources;
    const comparison=s.comparison;
    const reading=sources?.filter(ref=>ref.url!==comparison?.url);
    const stage=batch&&stageFor(academy,scope);
    const heading=stage?'<button data-leave>‹ &nbsp; '+escape(lookup[scope].name)+'</button>':'<button data-shelves>‹ &nbsp; Equipment atlas</button>';
    const caption=stage?'Lot '+lotNumber(academy)+' · '+products[academy].product:lookup[id].name+'   /   '+room.name;
    const origin=stage?(id===academy?'':'<p class="example">Shared equipment · The 3D example comes from '+escape(lookup[id].name)+' Academy.</p>'):'';
    const explanation=stage?'<small>'+escape(caption)+' · Whole stage</small>'+
      '<div class="material"><span>'+escape(stage.input)+'</span><b>→</b><span>'+escape(stage.output)+'</span></div>'+origin+
      '<h2 tabindex="-1">'+escape(s.title)+'</h2><p>'+escape(s.description)+'</p>':
      '<small>'+escape(lookup[id].name)+' Academy   ·   '+escape(room.tour.product||room.name)+'</small>'+
      '<h2 tabindex="-1">'+escape(s.title)+'</h2><p>'+escape(s.description)+'</p>';
    const controls=stage?
      (i?'<button data-shift="-1">‹ Previous tool</button>':'<button data-leave>‹ Station</button>')+
      '<small>3D view '+(i+1)+' / '+list.length+'</small>'+
      (i+1<list.length?'<button class="forward" data-shift="1">Next tool ›</button>':
      '<button class="forward" data-advance>'+escape(batch.next)+'</button>'):
      '<button data-shift="-1" '+(i?'':'disabled')+'>‹ &nbsp; Previous</button><small>'+(i+1)+' / '+list.length+'</small>'+
      '<button data-shift="1" '+(i+1<list.length?'':'disabled')+'>Next &nbsp; ›</button>';
    const pins=(s.parts||[]).map((part,j)=>'<button data-part="'+j+'" aria-pressed="'+(j===0)+'"><i>'+(j+1)+'</i>'+escape(part.name)+'</button>').join('');
    panel.innerHTML='<div class="inspect-view"><div class="atlas-head">'+heading+
      '<small>'+escape(caption)+'</small>'+exits()+'</div>'+
      '<div class="studio"><div class="studio-scene"><canvas aria-label="Drag to rotate '+escape(s.title)+'. Pinch or scroll to zoom."></canvas>'+
      '<div class="preparing" role="status">Preparing model…</div></div>'+
      '<div class="playbar"><button data-play disabled>▷  Play</button><span>Drag to rotate · Pinch or scroll to zoom</span><button data-home disabled>Reset view</button></div></div>'+
      '<div class="notes">'+explanation+
      (pins?'<h3>Parts &amp; details</h3><div class="parts">'+pins+'</div><p class="part-note" aria-live="polite" aria-atomic="true"><strong>'+escape(s.parts[0].name)+'</strong><span>'+escape(s.parts[0].note)+'</span></p>':'')+
      (comparison?'<aside class="comparison"><small>Compare the equipment</small><p>'+escape(comparison.note)+'</p>'+sourceLink(comparison)+'</aside>':'')+
      (s.demoSteps?.length?'<h3>How it works</h3><ol>'+s.demoSteps.map((line,j)=>'<li><button data-step="'+j+'" disabled><i>'+number(j+1)+'</i>'+escape(line)+'</button></li>').join('')+'</ol>':'')+
      details.map(d=>'<details><summary>'+escape(d.title)+'</summary><p>'+escape(d.body)+'</p></details>').join('')+
      (reading?.length?'<details><summary>Reading list</summary><ul>'+reading.map(ref=>'<li>'+sourceLink(ref)+'</li>').join('')+'</ul></details>':'')+
      destinations(r)+
      '</div><div class="browse-controls">'+controls+'</div></div>';
    find('h2').focus({preventScroll:true});
    const next=find('[data-shift="1"]:enabled,[data-advance]');
    next?.setAttribute('aria-keyshortcuts','ArrowRight Enter');
    function status(message){
      if(request!==epoch)return;
      const waiting=!!message;
      for(const control of panel.querySelectorAll('[data-play],[data-home],[data-step]'))control.disabled=waiting;
      const loading=find('.preparing');
      if(waiting){
        const notice=loading??document.createElement('div');
        notice.className='preparing';
        notice.setAttribute('role','status');
        notice.innerHTML='<span>'+escape(message)+'</span><button data-retry>Reload model</button>';
        if(!loading)find('.studio-scene').append(notice);
      }else{
        loading?.remove();
        if(!read(r)){(state.inspected??=[]).push(key(r));save()}
      }
    }
    if(r.pin!=null)selectPart(r.pin,false);
    try{
      const {turntable}=await import('./turntable.js?v=viewer1');
      if(request!==epoch)return;
      deck=turntable({canvas:find('canvas'),room,index,station:s,inPlace:!!batch,reduced:state.reduced,onPin:selectPart,onStatus:status});
      setPlaying(!state.reduced);
      const active=find('[data-part][aria-pressed=true]')?.dataset.part;
      if(active!=null&&(r.pin!=null||Number(active)))deck.focus(Number(active));
    }catch(error){
      if(request!==epoch)return;
      console.error(error);
      status('The 3D model could not load. The parts and notes are still available.');
    }
  }
  panel.addEventListener('change',e=>{
    if(!e.target.matches('[data-stop-choice]'))return;
    const button=find('[data-visit]');
    button.dataset.visit=e.target.value;
    button.textContent=visitLabel(e.target.value,button.dataset.here);
  });
  panel.addEventListener('keydown',e=>{
    if(!current||e.defaultPrevented||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
    if(!['Enter','ArrowLeft','ArrowRight'].includes(e.key))return;
    if(e.target.closest('canvas,input,select,textarea,[contenteditable]'))return;
    if(e.key==='Enter'&&e.target.closest('button,summary,a'))return;
    const action=e.key==='ArrowLeft'?find('[data-shift="-1"]:enabled'):find('[data-shift="1"]:enabled,[data-advance]');
    if(!action)return;
    e.preventDefault();
    e.stopPropagation();
    if(!e.repeat)action.click();
  });
  panel.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    const d=b.dataset;
    if('leave' in d)return leave();
    if('advance' in d&&batch){
      const {chooseOrder}=batch;
      leave();
      if(!chooseOrder)advance();
      return;
    }
    if('clearScope' in d||'resetFilter' in d){
      scope='';scroll=0;
      if('resetFilter' in d)academy=query='';
      return browse();
    }
    if('shelves' in d)return browse(true);
    if('look' in d){scroll=find('.shelves').scrollTop;return inspect(list[+d.look])}
    if(!current)return;
    if('retry' in d)return inspect(current);
    if('shift' in d)return inspect(list[list.indexOf(current)+Number(d.shift)]);
    if('play' in d)setPlaying(!playing);
    if('home' in d)deck?.home();
    if('part' in d)selectPart(+d.part);
    if('step' in d){
      setPlaying(false);
      deck?.play((Number(d.step)+.5)/current.station.demoSteps.length);
      for(const el of panel.querySelectorAll('[data-step]'))el.setAttribute('aria-pressed',String(el===b));
    }
    if('visit' in d){
      const id=scope?academy:current.id;
      leave();
      if(d.visit!==d.here)walk(id,d.visit);
    }
  });
  return async function open(id='',stop='',machine){
    pause();dispose();
    academy=id;scope=stop;scroll=0;query='';batch=null;
    panel.classList.toggle('batch-inspect',machine!==undefined);
    panel.innerHTML='<div class="preparing" role="status">'+icon+'Opening Sip Equip…'+exits()+'</div>';
    panel.showModal();
    const request=epoch;
    try{
      if(machine!==undefined){
        const {toolsAt}=await import('./line-tools.js?v=fitting3');
        if(request!==epoch)return;
        const row=toolsAt(id,stop);
        const chooseOrder=!!document.querySelector('#walks [data-branch]');
        batch={chooseOrder,next:chooseOrder?'Choose an order →':
          document.querySelector('#walks [data-next]')?.textContent||'Continue →'};
        list=row.filter(entry=>entry.station);
        if(!row[machine]?.station)throw Error('No machine at this step');
        return inspect(row[machine]);
      }
      if(!byAcademy){
        const [{catalog},{stationEquipment}]=await Promise.all([import('./equipment-catalog.js?v=fitting3'),import('./station-equipment.js')]);
        if(request!==epoch)return;
        prepare(catalog,stationEquipment);
      }
      browse();
    }catch(error){
      if(request!==epoch)return;
      console.error(error);
      panel.innerHTML='<div class="preparing">The equipment list could not load. Close and try again.'+exits()+'</div>';
    }
  }
}
