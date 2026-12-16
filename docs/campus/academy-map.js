import {spots} from './world.js';
import {objectPlate} from './story.js';

// The same school roster drives the field journal, walks and map.
export function guildDrawer(pins,arrive,state){
  const $=id=>document.getElementById(id);
  const panel=$('guild-drawer'),browse=$('guilds'),list=$('guild-list');
  const guilds=pins.filter(p=>spots.some(s=>s.guild===p.name));
  let current=guilds[0],opener;
  function close(restore=false){
    if(panel.hidden)return false;
    panel.hidden=true;
    current.btn.setAttribute('aria-expanded','false');
    browse.setAttribute('aria-expanded','false');
    if(restore)(opener?.hidden?browse:opener).focus();
    return true;
  }
  function visit(s){
    // Stand in the free aisle. Cask has a planted apron and Juice has a
    // post directly opposite the exhibit, so those use the adjacent paving.
    const x=s.x-(s.id==='juice'?1:0);
    const z=s.z+(s.guild==='Cask'?-1.8:s.angle?-2.4:2.4);
    arrive({name:s.name+' Academy',start:{x,z},academy:s});
  }
  function show(pin,trigger){
    const opening=panel.hidden;
    if(trigger)opener=trigger;
    current.btn.setAttribute('aria-expanded','false');
    current=pin;
    const {name,btn}=pin;
    btn.setAttribute('aria-expanded','true');
    browse.setAttribute('aria-expanded','true');
    $('guild-title').textContent=name+' Guild';
    $('guild-entrance').textContent='Go to '+name;
    for(const button of list.children)button.setAttribute('aria-pressed',String(button.dataset.guild===name));
    const entries=spots.filter(s=>s.guild===name).map(s=>{
      const button=document.createElement('button');
      button.dataset.stop=s.id;
      button.setAttribute('aria-label','Travel to '+s.name+' Academy');
      button.innerHTML=objectPlate(s.id);
      button.append(s.name);
      button.onclick=()=>visit(s);
      return button;
    });
    $('academy-stops').replaceChildren(...entries);
    panel.hidden=false;
    if(opening&&!state.reduced)panel.animate(
      [{transform:'translateY(100%)'},{transform:'translateY(0)'}],
      {duration:245,easing:'cubic-bezier(.2,.7,.2,1)'});
    if(trigger)list.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  }
  for(const pin of pins){
    const {name,btn}=pin;
    if(!guilds.includes(pin)){
      btn.title='Travel to '+name;
      btn.onclick=()=>arrive(pin);
      continue;
    }
    btn.setAttribute('aria-controls',panel.id);
    btn.setAttribute('aria-expanded','false');
    btn.title='Explore '+name+' Guild';
    btn.onclick=()=>!panel.hidden&&current===pin?close():show(pin,btn);
    const tab=document.createElement('button');
    tab.textContent=name;
    tab.dataset.guild=name;
    tab.onclick=()=>show(pin);
    list.append(tab);
  }
  browse.onclick=()=>panel.hidden?show(current,browse):close();
  $('guild-entrance').onclick=()=>arrive(current);
  $('close-guilds').onclick=()=>close(true);
  return {close};
}
