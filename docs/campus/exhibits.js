import {displays} from './display-kit.js';
import {sourceDisplay} from './display-source.js';
import {caskDisplay} from './display-cask.js';
import {steepDisplay} from './display-steep.js';
import {energyDisplay} from './display-energy.js';
import {cultureDisplay} from './display-culture.js';
import {paintContext,paintedTexture} from './surface-texture.js';
import {spots} from './world.js';

const guildColor = {
  Source:'#205453', Cask:'#712537', Steep:'#385629', Energy:'#264773', Culture:'#522c56'
};
const equipment = {
  water:'Turbidity meter', juice:'Fruit press', milk:'Milk cooler',
  wine:'Oak barrel', beer:'Brew kettle', spirits:'Botanical still',
  coffee:'Drum roaster', tea:'Leaf tray', kombucha:'Fermentation jar',
  health:'Ingredient label', protein:'Shaker', energy:'Serving comparison',
  carbonated:'Soda tap', fermented:'Pickling crock', regional:'Regional atlas',
  lab:'Compare the labels', service:'Sunset service'
};

// Pack the gilded nameplates into one texture and draw them in a single pass.
function nameplates(k) {
  if(typeof document==='undefined') return null;
  const T=k.THREE, canvas=document.createElement('canvas');
  canvas.width=2048; canvas.height=960;
  const c=paintContext(canvas);
  const positions=[], uv=[], indices=[];
  let i=0;
  function plaque(s, h){
    const color=guildColor[s.guild] || (s.id==='lab'?guildColor.Energy:guildColor.Culture);
    const title=s.name+(s.guild?' Academy':'');
    const x=i%4*512, y=Math.floor(i/4)*192;
    c.save(); c.translate(x,y);
    c.fillStyle=color; c.fillRect(0,0,512,192);
    c.strokeStyle='#d9af64'; c.lineWidth=3;
    c.strokeRect(10,10,492,172);
    c.fillStyle='#e5b972';
    for(const u of [22,490])for(const v of [22,170]){
      c.beginPath(); c.arc(u,v,3,0,2*Math.PI); c.fill();
    }
    c.textAlign='center';
    c.font='bold 49px Georgia,serif';
    c.fillStyle='#fff1c7';
    c.fillText(title,256,84,460);
    c.fillStyle='#ffda8a';
    c.font='bold 26px sans-serif';
    c.fillText(equipment[s.id].toUpperCase(),256,140,435);
    c.fillRect(194,103,124,2); c.restore();
    for(const f of [1,-1]){
      const a=positions.length/3;
      for(const [side,high] of [[-1,0],[1,0],[1,1],[-1,1]]){
        positions.push(s.x+f*.567*side,h-.554+high*.423,s.z+f*.407);
        uv.push((x+256+side*253)/2048,1-(y+189-high*186)/960);
      }
      indices.push(a,a+1,a+2,a,a+2,a+3);
    }
    i++;
  }
  function finish(){
    const tex=paintedTexture(canvas,4);
    tex.colorSpace=T.SRGBColorSpace;
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geom.setIndex(indices);
    const mesh=new T.Mesh(geom,new T.MeshBasicMaterial({map:tex}));
    mesh.castShadow=false;
    k.scene.add(mesh);
  }
  return {plaque,finish};
}


const models={Source:sourceDisplay,Cask:caskDisplay,Steep:steepDisplay,Energy:energyDisplay,Culture:cultureDisplay,
  lab:energyDisplay,service:cultureDisplay};

function bench(k,s,plates,display) {
  const {id,x:X,z:Z}=s;
  const Y=k.ground(X,Z)+(s.guild==='Steep'?.06:0)+.94;
  const d=display.at(s,Y);
  const {box,ball,tube,rod,wood,metal}=d;
  const oak=wood(0x985328),leg=wood(0x60361f),rich=wood(0x492819),walnut=wood(0x753b1c);
  const brass=metal(0xd29332),gold=metal(0xf0bb50);
  // Carved oak counter with a low brass rail and a case on both faces.
  k.block(X,Z,1.54,.9);
  for(const u of [-.648,.648]){
    for(const v of [-.307,.307]){
      box(u,-.56,v,.115,.77,.115,leg);
      box(u,-.876,v,.145,.128,.145,rich);
      box(u,-.788,v,.122,.029,.122,brass);
    }
    box(u,-.648,0,.085,.073,.69,walnut);
  }
  box(0,-.505,0,1.29,.081,.09,rich);
  box(0,-.341,0,1.404,.433,.787,walnut);
  box(0,-.342,0,1.162,.452,.81,brass);
  for(const u of [-.636,.636])for(const v of [-.39,.39]){
    box(u,-.341,v,.069,.439,.072,oak);
    ball(u,-.359,v*1.085,.035,.035,.025,gold,6);
  }
  box(0,-.109,0,1.44,.07,.822,rich);
  box(0,-.077,0,1.53,.023,.884,brass);
  box(0,-.033,0,1.54,.066,.90,oak);
  for(const u of [-.733,.733]) {
    for(const v of [-.397,.397])tube(u,.053,v,.021,.104,brass);
    rod([u,.106,-.41],[u,.106,.41],.016,brass);
  }
  plates?.plaque(s,Y);

  models[s.guild||id](d,id,k,s,Y);
  d.finish();
}

export function exhibits(k,instruments) {
  const plates=nameplates(k),display=displays(k,instruments);
  for(const s of spots)if(Object.hasOwn(equipment,s.id))bench(k,s,plates,display);
  plates?.finish();
  display.finish();
}
