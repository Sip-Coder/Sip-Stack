// Samples at the eight campus academy stops. Hands and vessels share the
// same rigid frame, including rotations about the handle.
import * as T from 'three';
import {heldDigits} from './campus-hands.js';
import {campusGripPass} from './grip-campus.js';
import {add,turn,trim,ease,refocus,kitchenStudy} from './campus-kitchen.js';

const {PI,sin,cos,atan2,hypot,max,min}=Math;
const up=new T.Vector3(0,1,0);
const wine=40,dairy=43,water=45,ale=48,tea=55,juice=59,cider=63,quality=65;
const stops={
  [wine]:    {label:'Check the wine above the lees',tempo:.91,colors:[0x8c3036,0x7f1632]},
  [dairy]:   {label:'Compare the two dairy samples',tempo:.97,colors:[0xf6e3ba,0xf6f0dc],sealed:true},
  [water]:   {label:'Inspect the sealed water samples',tempo:1.04,colors:[0xc0e2e3,0xb3dbe0],sealed:true},
  [ale]:     {label:'Compare wort and foaming ale',tempo:.88,colors:[0x9a4824,0xc78222]},
  [tea]:     {label:'Inspect both kombucha test lots',tempo:.94,colors:[0xb46317,0x965321],sealed:true},
  [juice]:   {label:'Compare citrus and ginger infusions',tempo:1.02,colors:[0xf1a72d,0xe2bc68]},
  [cider]:   {label:'Swirl the cider and check its aroma',tempo:.92,colors:[0xbf7b20,0xdd992e]},
  [quality]: {label:'Check soda bubbles against still hibiscus',tempo:1,colors:[0x973519,0xb31f42],sealed:true}
};

// One deliberate lift per hand, with different inspection heights, rolls
// and dwell times. Anticipate the lifted sample with the eyes. At the end,
// acknowledge the visitor without moving either prop out of its grip.
function examine(id,actor,fill) {
  const {tempo,sealed}=stops[id], male=actor.spec.man;
  const firstLeft=id===water||id===ale||id===tea;
  return (p,t)=>{
    const u=(t*tempo)%11.82;
    const beat=(a,b,s)=>ease((u-a)/s)*ease((b-u)/s);
    const present=beat(.22,4.68,1.08), second=beat(3.67,8.54,1.16);
    const both=beat(2.74,5.63,1.13),match=both*(id===water||id===dairy?1:.66);
    const compare=beat(3.65,10.56,.808),head=beat(3.739,10.83,.899);
    const visitor=beat(8.76,11.69,.946),answer=beat(8.84,11.77,.946);
    const smell=id===cider?beat(1.56,3.83,.87):0;
    const breathe=id===cider?beat(2.08,3.47,.48):0;
    // Let the final check lead into an acknowledgement. The taster
    // nods, the lab workers extend the sample for a second opinion.
    const nod=beat(9.61,10.48,.408);
    const offer=beat(8.53,11.51,.956);
    const lead=(present-second)*(firstLeft?-1:1);
    p.sway=-.022*lead+.006*sin(t*1.52);
    p.bend=.059+.029*both+.053*smell+.012*sin(1.56*t);
    p.pole={};
    const points=actor.glasses.map((glass,i)=>{
      const side=i?1:-1, hand=i?'left':'right';
      const first=firstLeft ? i===1 : i===0;
      const lift=first?present:second, inhale=i?0:smell;
      const roll=beat(first?.96:5.1,first?3.16:7.54,.72);
      const arc=sin((i?-.9:.9)*t*3);
      let x=side*(.18-.064*lift),y=1.146+.203*lift,z=.352+.074*lift;
      let pitch=.02-.271*lift,bank=-side*.114*lift;
      if(id===wine) {
        // Lift the clear sample higher and tilt the settled glass gently.
        y+=lift*(i?.062:.018);
        bank-=side*.132*roll;
        pitch+=.019*arc*roll;
      } else if(id===dairy) {
        y+=.022*lift;
        bank-=side*.067*roll;
        x+=side*.035*roll;
      } else if(id===water) {
        // Bring the two seals level for a side-by-side inspection.
        y+=.052*lift;
        z+=.022*roll;
        pitch-=.025*roll;
      } else if(id===ale) {
        y+=lift*(i?.009:.032);
        x+=.028*roll*sin(2.1*t);
        bank-=side*.094*roll;
      } else if(id===tea) {
        pitch-=.018*roll;
        y+=.033*lift+.033*roll;
        bank-=side*.082*roll;
      } else if(id===juice) {
        // Roll the cloudy citrus, then hold the infusion to the light.
        bank-=side*roll*(i?.052:.147)*arc;
        y+=lift*(i?.048:-.01);
        x+=side*.029*roll;
      } else if(id===cider) {
        const swirl=beat(.34,2.24,.53)*(1-inhale);
        x+=.024*sin(6.84*t)*swirl;
        z+=.022*cos(6.84*t)*swirl;
        bank+=.11*cos(6.84*t-.87)*swirl;
        if(!i) {
          x+=(-.046-x)*inhale;
          y+=(1.347-y)*inhale;
          z+=(.282-z)*inhale;
          pitch-=.086*inhale;
        }
      } else {
        y+=lift*(i?.011:.054);
        bank-=side*.037*roll;
        z-=roll*(i?.011:.025);
      }
      // Let the forearms come forward as the upper arms drop. At the
      // comparison hold, aim the shafts across the outstretched fingers.
      // Preserve the short path to the nose during the cider inhale.
      const show=lift*(1-inhale);
      y-=.026*show;
      z+=.027*show;
      bank-=side*.081*show;
      pitch-=.091*show+.074*(1-lift);
      const pair=match*(1-smell);
      x+=(side*(sealed?.065:.082)-x)*pair;
      bank+=(-side*.185-bank)*pair;
      y+=(1.271-y)*pair;
      z+=(.467-z)*pair;
      const invite=offer*(first&&id!==tea?1:.28);
      z+=invite*(sealed?.038:.021);
      y+=invite*(sealed?.047:.026);
      pitch-=.074*invite;
      x-=side*.031*invite;
      y+=(male?.062:0)+.0038*sin(2.3*t+i*.64+id)*(1-pair)*(1-smell);
      // Keep the elbow below the hand on the rise. The arms open a
      // little farther when the two samples approach the midline.
      const spread=(male?.635:.482)+.139*lift+.195*pair+.684*inhale;
      p.pole[hand]=[side*spread,-1,i?(male?-.74:-.48):-.381];
      p[hand]=[x,y,z];
      glass.position.set(x,y,z);
      glass.rotation.set(pitch+(-.336-pitch)*pair,0,bank,'ZXY');
      p.grip[hand].axis=up.clone().applyQuaternion(glass.quaternion).toArray();
      return new T.Vector3(0,fill[i].top,0).applyQuaternion(glass.quaternion).add(glass.position);
    });
    if(firstLeft)points.reverse();
    const gaze=refocus(points[0].clone().lerp(points[1],compare),p,male?1.65:1.58,visitor,answer);
    gaze.heading=refocus(points[0].lerp(points[1],head),p,male?1.65:1.58,visitor,answer).heading;
    return {...gaze,load:.5+.39*lead,shoulder:.114*lead-.081*smell+.019*sin(1.68*t),
      bank:-.036*lead+.017*cos(t*1.11),tilt:.043*lead+.047*both-.021*answer,
      grin:.128+.051*sin(1.23*t)+.153*smell+(sealed?.206:.303)*answer,
      nod:(sealed?.034:.076)*nod,
      focus:.096-.071*visitor+.777*breathe,breath:.044+.028*sin(t*1.72)+.054*smell,
      accent:.13*both-.08*smell+.154*answer};
  };
}

// Both wardrobe editions have their fingers wound around a very fine stem.
// Refit the centreline of each digit to the new radius, preserving the
// authored pad thickness instead of stretching the fingers radially.
function fitGrasp({V,groups,indices},radius) {
  const spread=radius-.27,palms=[];
  const curl=[.042,.011,.054,.191];
  for(const g of groups) {
    if(!g.center)continue;
    const [x,y]=g.center, side=g.side;
    let digit=-1;
    for(let j=g.start;j<g.end;digit++) {
      const first=indices[j],n=max(indices[j+1],indices[j+2])-first;
      let rows=1;
      do {j+=n*6;rows++;} while(j<g.end&&indices[j]===first+(rows-1)*n);
      if(digit<0)palms[side===1?1:0]={n,start:first+n*Math.round(.69*(rows-1))};
      for(let row=0;row<rows;row++) {
        const u=row/(rows-1), start=3*(first+n*row),stop=start+3*n;
        let a=0,b=0;
        for(let i=start;i<stop;i+=3) {
          a+=side*(V[i]-x)/n;
          b+=(V[i+1]-y)/n;
        }
        if(digit<0) {
          const delta=side*spread*ease((6.5-b)/5.9);
          for(let i=start;i<stop;i+=3)V[i]+=delta;
          continue;
        }
        const thumb=digit===4;
        const weight=thumb ? ease((u-.066)/.247):1;
        let angle=atan2(-b,a);
        if(thumb&&angle>0)angle-=2*PI;
        if(!thumb&&angle<0&&u>.4)angle+=2*PI;
        // The thumb stays opposed. Reduce the wrap at the last two
        // knuckles on the wider vials to preserve finger lengths.
        const pivot=thumb?-1.54:0;
        const slack=thumb?(radius<1?.555:.164):curl[digit]+.226*spread;
        const step=-(angle-pivot)*slack*ease(u/.369);
        const arch=thumb ? (radius<1?.334:.974)*ease((u-.476)/.32)
          : (.21+.41*spread)*ease(u/.28)*ease((.828-u)/.32);
        const newRadius=hypot(a,b)+weight*spread-arch;
        const dx=newRadius*cos(angle+step),dy=-newRadius*sin(angle+step);
        for(let i=start;i<stop;i+=3) {
          const rx=side*(V[i]-x)-a, ry=V[i+1]-y-b;
          V[i]=x+side*(dx+cos(step)*rx+sin(step)*ry);
          V[i+1]=y+dy+cos(step)*ry-sin(step)*rx;
        }
      }
    }
  }
  return palms;
}

const steel=0xb6cfcd, glassTone=0xcce8ec;
function shell(glass,sealed,r) {
  glass.geometry.dispose();
  glass.geometry=turn(sealed
    ? [[0,-.078],[.014,-.078],[r,-.074],[r,.097],[.014,.108],[.014,.12],[0,.12]]
    : [[0,-.063],[.034,-.063],[.036,-.062],[.036,-.06],[.031,-.059],
       [.012,-.056],[.007,-.051],[r,-.044],[r,.055],[.009,.06],[.018,.063],
       [.032,.072],[.037,.084],[.037,.14],[.034,.156],[.0325,.156],
       [.0355,.14],[.0355,.085],[.031,.073],[.017,.066],[0,.065]],48);
  glass.material=new T.MeshStandardMaterial({color:glassTone,roughness:.104,
    transparent:true,opacity:.067,depthWrite:false});
  // Keep the centre clear. Let a thin reflection roll over the side as
  // the glass turns, without washing out the contents behind both walls.
  glass.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float edge=pow(1.0-abs(dot(normalize(vViewPosition),normal)),2.45);
      float stripe=pow(max(0.,dot(normal,normalize(vec3(-.69,.07,.71)))),70.);
      diffuseColor.a+=.29*edge+.146*stripe;
      outgoingLight+=vec3(.42*stripe);
      #include <opaque_fragment>
    `);
  };
  if(!sealed) {
    trim(glass,'Foot ring',-.061,.035,.0014,steel);
    trim(glass,'Cup rim',.156,.0333,.0011,glassTone);
    const stem=add(glass,'Crystal stem',turn([[r,-.048],[r+.0001,.054]]),glassTone,.16);
    stem.material.transparent=true;
    stem.material.opacity=.47;
    stem.material.depthWrite=false;
    return;
  }
  trim(glass,'Bottle foot',-.075,.0154,.0012,steel);
  trim(glass,'Shoulder',.096,r,.00073,steel);
}

// A and B identify the samples without implying a lab result.
function seal(glass,side,id) {
  const color=side?0x22627a:(id===water?0x2b8665:0xb34e2e);
  const lid=add(glass,'Sample lid',new T.CylinderGeometry(.016,.016,.019,48),color,.38);
  lid.position.y=.118;
  trim(glass,'Safety ring',.106,.0145,.00176,color);
  const ridges=new T.InstancedMesh(new T.BoxGeometry(.00089,.014,.001),
    new T.MeshStandardMaterial({color,roughness:.54}),32);
  glass.add(ridges);
  for(let j=0;j<ridges.count;j++) {
    const a=2*PI*j/ridges.count;
    ridges.setMatrixAt(j,new T.Matrix4().makeRotationY(a).setPosition(.016*sin(a),.118,.016*cos(a)));
  }
  const image=document.createElement('canvas');
  image.width=512;image.height=200;
  const g=image.getContext('2d');
  g.fillStyle='#fff5db';g.fillRect(0,0,512,90);
  g.fillStyle='#'+color.toString(16);
  g.fillRect(0,0,512,10);
  g.font='bold 66px system-ui';
  for(let i=0;i<4;i++) {
    g.fillText(side?'B':'A',128*i+36,77);
    g.fillRect(128*i+56,90,4,100);
    for(let j=0;j<5;j++)g.fillRect(128*i+56,95+21*j,j%2?13:26,4);
  }
  const label=add(glass,'Sample code',turn([[.0165,.058],[.0165,.096]]),0xffffff);
  const map=new T.CanvasTexture(image);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  label.material.map=map;label.material.alphaTest=.4;
}

// Let foam ride the liquid plane. Small bubbles rise through the liquid
// in gravity coordinates, disappearing at the surface and at the emitter.
function contents(glass,id,i) {
  const {colors,sealed}=stops[id];
  const r=sealed?.015:.035, base=sealed?-.074:.067;
  const top=sealed?.079:.112;
  const body=turn([[0,base],[.47*r,base+.001],[.81*r,base+.007],[r,base+.019],
    [r,top-.021],[r,top+.001],[.93*r,top],[0,top]],48);
  const liquid=add(glass,'Sample surface',body,colors[i],.156);
  const opaque=id===dairy||(id===juice&&!i);
  const tint=id===water?.25:opaque?.99:i?.865:.927;
  liquid.material.transparent=true;liquid.material.opacity=tint;
  liquid.material.depthWrite=false;liquid.renderOrder=-1;
  const head=id===ale&&i ? add(glass,'Krausen',turn([[.034,.111],[.034,.115],[.031,.116],[0,.116]]),
    0xf8dfae,.64):null;
  if(id===wine&&!i) add(glass,'Lees',turn([[0,.068],[.017,.068],[.026,.073],[.021,.075],[0,.075]]),0x5b2332,.91);
  const pulp=id===juice;
  const fizz=id===ale&&i || id===quality&&!i || id===tea;
  const count=pulp?38:fizz?32:0;
  let beads;
  if(count) {
    const color=pulp ? (i?0xffdf96:0xffd240):0xffe3b7;
    beads=new T.InstancedMesh(new T.SphereGeometry(1,8,5),new T.MeshStandardMaterial({
      color,roughness:.27,transparent:true,opacity:pulp?.76:.45,depthWrite:false}),count);
    beads.name=pulp?'Pulp':'Bubbles';
    glass.add(beads);
  }
  const plane=[liquid,head].filter(Boolean).map(item=>{
    const pos=item.geometry.attributes.position;
    return {pos,geo:item.geometry,rest:pos.array.slice()};
  });
  const normal=new T.Vector3(),matrix=new T.Matrix4();
  return {top,update(t,inv){
    normal.copy(up).applyQuaternion(inv);
    const height=(x,z)=>-(x*normal.x+z*normal.z)/normal.y;
    for(const {pos,geo,rest} of plane) {
      for(let j=0;j<pos.count;j++)if(rest[3*j+1]>top-.01) {
        pos.setY(j,rest[j*3+1]+height(pos.getX(j),pos.getZ(j)));
      }
      pos.needsUpdate=true;
      geo.computeVertexNormals();
    }
    for(let j=0;j<count;j++) {
      const u=(.618*j+t*(pulp?.234:.573)+i*.193)%1;
      const a=j*2.39996+(pulp?.64*t:0),d=r*(.21+.62*(j%9)/9);
      const x=d*cos(a),z=d*sin(a),low=base+.019;
      const y=low+(top+height(x,z)-low)*u;
      const w=(pulp?.00136:.00089)*ease(9*u)*ease(10*(1-u));
      matrix.makeScale(w,pulp?w*1.69:w,w).setPosition(x,y,z);
      beads.setMatrixAt(j,matrix);
    }
    if(beads)beads.instanceMatrix.needsUpdate=true;
  }};
}

export function cupping(actor,id) {
  const {label,sealed}=stops[id], r=sealed?.0163:.0056;
  actor.obj.parent.userData.upgradeAction=label;
  const fill=actor.glasses.map((glass,i)=>{
    glass.name=i?'Sample B':'Sample A';
    shell(glass,sealed,r);
    if(sealed)seal(glass,i,id);
    return contents(glass,id,i);
  });
  const task=kitchenStudy(examine(id,actor,fill),r*100);
  let ready=false,time;
  return {
    move(p,t){time=t;task.move(p,t);},
    perform(mesh,...args){
      if(!ready){
        const palms=fitGrasp(mesh,r*100),finish=actor.afterPose;
        campusGripPass(mesh,actor,id,{radius:r*100,pad:0.03,seat:false,grip:sealed?'bottle-wrap':'wine-glass-stem'});
        heldDigits(mesh,actor);
        const v=new T.Vector3(),mid=new T.Vector3(),inv=new T.Quaternion();
        // The gesture supplies the tilt. Read the remaining axial twist
        // from each posed palm so the vial label cannot slip in the grip.
        actor.afterPose=()=>{
          finish();
          actor.glasses.forEach((glass,i)=>{
            const {n,start}=palms[i];
            mid.set(0,0,0);
            for(let j=start;j<start+n;j++)mid.add(v.fromArray(actor.rig.positions,3*j));
            mid.multiplyScalar(1/n).sub(glass.position).applyQuaternion(inv.copy(glass.quaternion).invert());
            glass.rotateY(atan2(mid.x,mid.z)-(i?1:-1)*PI/2);
            fill[i].update(time,inv.copy(glass.quaternion).invert());
          });
        };
        ready=true;
      }
      return task.perform(mesh,...args);
    }
  };
}
