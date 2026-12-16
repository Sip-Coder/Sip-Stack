import {paintContext,paintedTexture} from './surface-texture.js';
// Street signs face the arrival point. Keep the footings to one side of
// the academy entrances, the bridge parapet and the walking students.
const stops={
  Source:[-29.52,-46.56], Cask:[-32.34,4.98], Steep:[33.3,10.65],
  Energy:[58.2,3.76], Culture:[28.45,19.55], Library:[23.8,-35.75],
  'Compass Court':[1.02,-7.35], Stall:[-14.57,30.37], Bridge:[1.86,14.45]
};

// One enamel design shared by both faces of every stop.
function roundel(T){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=256;
  const c=paintContext(canvas),green='#0b423b',gold='#ffce70',ivory='#fff6cb';
  c.translate(128,128);
  c.fillStyle=green;c.fillRect(-128,-128,256,256);
  c.strokeStyle=gold;c.lineWidth=4;
  c.beginPath();c.arc(0,0,117,0,2*Math.PI);c.stroke();
  c.lineCap='round';c.lineJoin='round';c.lineWidth=7;
  c.beginPath();
  c.moveTo(0,-48);c.lineTo(-23,-66);c.lineTo(0,-84);c.lineTo(23,-66);c.closePath();
  c.moveTo(-28,-86);c.lineTo(28,-86);
  for(const side of [-1,1]){
    c.moveTo(side*31,30);c.lineTo(side*47,50);
    c.moveTo(side*76,-18);c.lineTo(side*76,4);
  }
  c.stroke();
  c.fillStyle=ivory;c.beginPath();c.roundRect(-58,-50,116,88,16);c.fill();
  c.fillStyle=green;
  for(const x of [-32,0,32])c.fillRect(x-13,-37,26,36);
  for(const x of [-37,37]){
    c.beginPath();c.arc(x,18,8,0,2*Math.PI);c.fill();
  }
  c.fillStyle=gold;c.font='bold 30px sans-serif';c.textAlign='center';
  c.fillText('TROLLEY',0,83,132);
  const map=paintedTexture(canvas,4);
  map.colorSpace=T.SRGBColorSpace;
  return new T.MeshBasicMaterial({map});
}

export function boarding(k,pins){
  const {THREE:T,cyl,ball,mesh}=k;
  const enamel=roundel(T),face=new T.CircleGeometry(.278,32);
  const brass=new T.MeshPhongMaterial({color:0xf1ae45,specular:0xffeab6,shininess:24});
  const iron=new T.MeshLambertMaterial({color:0x14473f});
  for(const stop of k.trolley.stations){
    const {name}=stop;
    const {start}=pins.find(pin=>pin.name===name);
    const [x,z]=stops[name],floor=k.height(x,z),y=floor+1.9;
    const angle=Math.atan2(start.x-x,start.z-z);
    cyl(x,floor+.76,z,.045,.045,1.61,iron);
    cyl(x,floor+.22,z,.081,.106,.44,iron);
    for(const [h,r] of [[.06,.145],[.43,.1],[1.45,.071],[1.59,.09]])
      cyl(x,floor+h,z,r,r,.064,brass);
    cyl(x,y,z,.30,.30,.114,brass,32,Math.PI/2,angle);
    ball(x,y+.321,z,.046,.057,.046,brass);
    for(const a of [angle,angle+Math.PI])
      mesh(face,enamel,x+.059*Math.sin(a),y,z+.059*Math.cos(a),a);

    const info={station:name,name:name+' trolley stop',action:'Board trolley'};
    k.discover({...info,x,y:floor+1.15,z,w:.67,h:2.3,d:.67});
  }
}

// The door directly beneath each street exit leads to its nearest platform.
export function cellarGate(k,id){
  const station={cask:'Cask',culture:'Culture',energy:'Energy',clocktower:'Library',
    library:'Library',source:'Source',mill:'Source'}[id];
  const {THREE:T,box,rod,mesh}=k,y=-4.5;
  const teal=0x113c36,brass=0xdb9c44;
  const glass=new T.MeshBasicMaterial({color:0xffda90});
  box(0,y+1.67,7.8,3.22,3.4,.27,teal);
  for(const s of [-1,1]){
    const x=s*.67;
    box(x,y+1.33,7.63,1.32,2.66,.11,0x295b53);
    box(x,y+1.69,7.55,1.04,1.31,.07,brass);
    box(x,y+1.69,7.5,.96,1.23,.05,glass);
    for(const offset of [-.29,0,.29])box(x+offset,y+1.69,7.46,.03,1.26,.035,teal);
    for(const height of [1.42,1.97])box(x,y+height,7.46,1,.034,.04,teal);
    box(x,y+.53,7.54,1.03,.68,.07,teal);
    rod([s*.18,y+.86,7.36],[s*.18,y+1.39,7.36],.038,brass);
    box(s*1.46,y+1.66,7.52,.08,3.3,.16,brass);
  }
  box(0,y+2.69,7.55,2.97,.056,.12,brass);
  box(0,y+3.36,7.53,3.23,.09,.14,brass);
  mesh(new T.CircleGeometry(.46,32),roundel(T),0,y+2.99,7.418,Math.PI);
  k.block(0,7.75,3.21,.52,y,y+3.49);
  k.discover({x:0,y:y+1.75,z:7.56,w:3.2,h:3.5,d:.65,name:station+' station',action:'Board trolley',station});
}
