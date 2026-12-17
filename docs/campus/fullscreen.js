// Keep the same tour document, camera and soundtrack when the player expands it.
const button=document.querySelector('#fullscreen, #full');
const root=document.documentElement;
const frame=window.frameElement?.matches('#uni > iframe, #isg > iframe')?window.frameElement:null;
const mobile=matchMedia('(pointer:coarse), (max-width:760px)');
const native=document.fullscreenEnabled && root.requestFullscreen;
let expanded=false;

function sync(){
  const active=expanded || document.fullscreenElement===root;
  const available=mobile.matches ? frame || native : native && button.hasAttribute('data-desktop');
  button.hidden=!(active || available);
  button.setAttribute('aria-pressed',String(active));
  button.title=active?'Exit full screen':'Full screen';
  button.setAttribute('aria-label',button.title);
  // Sip-Stack removes this iframe when leaving the tab, restoring its menu.
  frame?.toggleAttribute('data-expanded',active);
}

if(button){
  button.addEventListener('click',async()=>{
    if(document.fullscreenElement===root){
      await document.exitFullscreen().catch(sync);
      return;
    }
    if(!expanded && native){
      try{
        await root.requestFullscreen({navigationUI:'hide'});
        sync();
        return;
      }catch{
        // Some mobile browsers expose the API but decline iframe requests.
        if(!frame)return;
      }
    }
    expanded=!expanded;
    sync();
  });
  window.addEventListener('keydown',event=>{
    if(event.key!=='Escape' || !expanded || document.querySelector('dialog[open]'))return;
    event.stopImmediatePropagation();
    expanded=false;
    sync();
  },true);
  document.addEventListener('fullscreenchange',sync);
  mobile.addEventListener('change',sync);
  sync();
}
