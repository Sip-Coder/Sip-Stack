import {makeKit} from './kit.js';
import {paintContext,paintedTexture} from './surface-texture.js';

const {PI,cos,sin}=Math;
const unit=t=>Math.max(0,Math.min(1,t));
const smooth=t=>unit(t)**2*(3-2*unit(t));
const frame=0x263940,steel=0x8d9998,green=0x1a5552,board=0xc79762;

// Four cartons ride a low wheeled dolly with a spring platform. As the
// operator clears each case the next one rises into the working position.
function cart(k,aisle,glass,foil){
  const T=k.THREE,root=new T.Group();
  root.name='Dolly '+aisle;
  k.scene.add(root);
  const {box,cyl,rod,flush}=makeKit(root,k.camera,k.state,{});
  box(0,.147,0,.55,.06,.63,green);
  for(const s of [-1,1]){
    for(const d of [-1,1]){
      cyl(.218*s,.064,d*.238,.064,.064,.048,frame,14,0,0,PI/2);
      cyl(.218*s,.064,d*.238,.029,.029,.052,steel,14,0,0,PI/2);
    }
    rod([s*.212,.147,-.295],[s*.212,1.032,-.731],.019,steel);
    box(s*.271,.154,0,.01,.017,.6,0xe6b841);
  }
  rod([-.235,1.032,-.731],[.235,1.032,-.731],.024,frame);
  flush();
  const canvas=document.createElement('canvas');
  canvas.width=256;canvas.height=144;
  const c=paintContext(canvas);
  c.fillStyle='#f9e8c7';c.fillRect(0,0,256,144);
  c.fillStyle=aisle==='02'?'#1a5552':'#762442';c.fillRect(0,0,256,41);
  c.textAlign='center';c.font='bold 26px sans-serif';c.fillStyle='white';c.fillText('AISLE  '+aisle,128,31);
  c.fillStyle='#242728';c.font='bold 32px Georgia,serif';
  c.fillText(aisle==='02'?'Grain vodka':'Cabernet',128,84,222);
  c.font='bold 20px sans-serif';c.fillText('12 × 750 mL',86,123);
  for(let i=0;i<20;i++)c.fillRect(165+i*3.5,100,1+i%3,30);
  const map=paintedTexture(canvas,4);map.colorSpace=T.SRGBColorSpace;
  const paper=new T.MeshBasicMaterial({map});
  const panels=new T.PlaneGeometry(.31,.17);
  const tray=new T.Group(),arm=new T.Group();
  root.add(tray,arm);
  const lift=makeKit(arm,k.camera,k.state,{});
  for(const s of [-1,1])lift.box(.147*s,.5,0,.06,1,.12,steel);
  lift.flush();
  const platform=makeKit(tray,k.camera,k.state,{});
  platform.box(0,-.012,0,.53,.024,.56,frame);
  platform.flush();
  const carton=new T.Group(),pack=makeKit(carton,k.camera,k.state,{});
  for(const s of [-1,1]){
    pack.box(.196*s,.136,0,.012,.272,.464,board);
    pack.box(0,.136,.226*s,.384,.272,.012,board);
    for(const yaw of [s*PI/2,s===1?0:PI]){
      const panel=new T.Mesh(panels,paper);
      panel.rotation.y=yaw;
      panel.position.set(sin(yaw)*.204,.14,cos(yaw)*.234);
      carton.add(panel);
    }
  }
  pack.box(0,.008,0,.39,.016,.46,board);
  pack.flush();
  const bottles=new T.Group(),set=makeKit(bottles,k.camera,k.state,{});
  for(let i=-1;i<=1;i++)for(let j=-1.5;j<=1.5;j++){
    const x=i*.111,z=j*.101;
    set.cyl(x,.2,z,.016,.04,.069,glass);
    set.cyl(x,.244,z,.016,.016,.061,foil);
  }
  set.flush();
  const cases=Array.from({length:4},(_,i)=>{
    const item=carton.clone();
    item.name='Case '+(i+1);
    item.position.y=(3-i)*.277;
    tray.add(item);
    return item;
  });
  tray.add(bottles);
  function unload(count,phase){
    const flattened=smooth((phase-3.08)/.54);
    const progress=count+(count<4?flattened:0);
    tray.position.y=.207+.277*Math.min(3,progress)*(1-smooth(progress-3));
    arm.position.y=.17;
    arm.scale.y=Math.max(.001,tray.position.y-.18);
    cases.forEach((item,i)=>{
      const empty=smooth(progress-i);
      item.scale.y=1-.966*empty;
      // Slide flattened cardboard into the rack by the handle for the return.
      item.position.set(0,(3-i)*.277*(1-empty)+empty*(.015*i+.205-tray.position.y),-.15*empty);
      item.rotation.x=-empty*PI/2;
      if(empty>0){
        item.position.z=-.273*empty-.009*i;
        item.position.y+=.216*empty;
      }
    });
    bottles.position.y=.277*(3-count);
    bottles.visible=count<4&&phase<2.04;
  }
  return {root,unload};
}

export function stageCases(k,runner,stocker,item,x,aisle,glass,foil){
  const {root,unload}=cart(k,aisle,glass,foil);
  runner.action=()=>({right:[-.155,1.032,.433],left:[.155,1.032,.433],
    grip:{left:{axis:[-1,0,0]},right:{axis:[1,0,0]}},bend:.14,look:[0,1.35,1.2]});
  let work=false,phase=0,count=0;
  k.tick(time=>{
    const t=k.state.reduced?12.5:aisle==='02'&&k.stockDemo!=null?k.stockDemo:(time+(aisle==='04'?16:0))%44;
    // Walk in, stage next to the shelf, work four cases, turn into the
    // open lane and take the empties back. Reload at the rear crossing.
    const inward=unit(t/12),outward=unit((t-30)/12);
    const travel=inward-outward;
    const turn=smooth((t-28)/2)-smooth((t-42)/2),yaw=-PI*turn;
    const offset=.59*(1-smooth((travel-.82)/.18));
    const cx=x+offset+.71*turn,cz=-10.4+15.82*travel-1.04*turn;
    root.position.set(cx,0,cz);
    root.rotation.y=yaw;
    runner.obj.position.set(cx-1.164*sin(yaw),0,cz-1.164*cos(yaw));
    runner.obj.rotation.y=yaw;
    runner.walk=k.state.reduced?0:t<12||t>=30&&t<42?1:t>=28?.72:0;
    runner.cycle=(15.82*(inward+outward)+3.66*(smooth((t-28)/2)+smooth((t-42)/2)))/.952;
    work=t>=12&&t<28;
    count=Math.floor(4*unit((t-12)/16));
    phase=work?(t-12)%4:0;
    unload(count,phase);
  });
  stocker.action=t=>{
    // Turn toward the top carton, lift and face two representative
    // bottles, then use both hands to clear the empty case.
    const cycle=phase%1.53,clear=work&&phase>=3.06;
    const reach=work?smooth(cycle/.92)*(1-smooth((cycle-1.1)/.43)):.5+.5*sin(t*1.3);
    const fold=smooth((phase-3.06)/.64);
    const turn=clear?.82:work?.89*(1-reach):0;
    stocker.obj.rotation.y=-PI/2-turn;
    const right=clear?[-.25,1.28-.48*fold,.526]:
      work?[-.324+.17*reach,1.27+.135*sin(PI*reach)-.017*reach,.529+.011*reach]:
      [-.221+.116*reach,1.168+.153*reach,.272+.245*reach];
    item.visible=!clear&&(!work||cycle<1.11);
    item.position.fromArray(right);
    return {right,grip:{right:{axis:[0,1,0]}},left:clear?[.082,right[1],.61]:[.167,1.18+.096*reach,.454],
      bend:clear?.19+.39*fold:.13,sway:.013*sin(t),look:right};
  };
}
