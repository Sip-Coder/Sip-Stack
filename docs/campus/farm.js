import {vineLeaves} from './vine-leaves.js';
import {vineyard} from './vineyard.js';
import {hopCones} from './hops.js';
import {paintContext,paintedTexture} from './surface-texture.js';
// Teaching plots sit inside the walkable west slope. The grapes and hop
// cones are shared geometry so a row needs no per-fruit scene objects.
const {sin,cos,PI,abs}=Math;
export function farmSign(k,x,z,yaw,name,guild){
  const {THREE:T,box,ground}=k;
  const y=ground(x,z);
  const plate=document.createElement('canvas');
  plate.width=512;plate.height=160;
  const c=paintContext(plate);
  c.fillStyle=guild==='CASK'?'#652736':'#14423c';c.fillRect(0,0,512,160);
  c.strokeStyle='#ffd98f';c.lineWidth=4;c.strokeRect(9,9,494,142);
  c.textAlign='center';c.fillStyle='#ffda94';c.font='bold 25px sans-serif';
  c.fillText(guild+'   •   FIELD STUDIES',256,48);
  c.font='bold 61px Georgia,serif';c.fillStyle='#fff7dc';c.fillText(name,256,115,460);
  const map=paintedTexture(plate);map.colorSpace=T.SRGBColorSpace;
  const board=new T.Mesh(new T.PlaneGeometry(1.86,.58),new T.MeshBasicMaterial({map}));
  board.rotation.y=yaw;board.position.set(x+.055*sin(yaw),y+1.47,z+.055*cos(yaw));k.scene.add(board);
  box(x,y+1.47,z,1.93,.65,.1,0x754123,yaw);
  for(const s of [-1,1]){
    const u=x+s*.69*cos(yaw),v=z-s*.69*sin(yaw),floor=ground(u,v);
    box(u,(floor+y+1.87)/2,v,.091,y+1.87-floor,.091,0x865735);
    k.cyl(u,y+1.88,v,.024,.085,.123,0xe5b763,6);
  }
  k.block(x,z,abs(cos(yaw))*1.85+.08,abs(sin(yaw))*1.85+.08);
}

const hopNotes=[
  'Follow a stem around its string. A hop bine climbs by winding around a support, helped by tiny hooked hairs. High wires give the shoots room to grow into the sunlight.',
  'Look under the papery scales of a hop cone for golden lupulin glands. They hold the resins and oils behind much of the bitterness and aroma in beer.',
  'These pale green cones are clusters of female flowers. Adding hops early in the boil contributes bitterness, while a later addition retains more volatile aroma.',
  'The overlapping scales shelter a fragrant yellow powder. Different hop varieties can suggest citrus, pine or flowers, even when the brewer uses the same malt.'
];
const vineNotes=[
  'Notice the clusters hanging below the leaves. Opening the canopy lets air pass around the fruit and helps the berries dry after rain.',
  'Look for the dusty bloom on the skins. A natural layer of wax protects the fruit. Inside, grape juice contains the sugars that yeast can turn into alcohol.',
  'The purple colour is concentrated in these grape skins. During red winemaking the skins steep in the juice, giving the wine colour and tannin.',
  'The wire supports the shoots while the thicker trunk stays in place year after year. This season’s shoots carry the grapes that will go to the sorting table.'
];

export const crops=[
  ['Hops','Humulus lupulus',hopNotes[1]],
  ['Wine grapes','Vitis vinifera',vineNotes[2]]
];

export function farmPlots(k,{isPath,shade},clear,spray){
  const {ground,cyl,block,rod}=k;
  const [[hopName,hopKind],[vineName,vineKind]]=crops;
  const cone=hopCones(k,.218,true),grapes=vineyard(k);
  const timber=0x835933,cord=0x827452,wire=0x4b524b;
  farmSign(k,-59.91,-14.62,PI/2,'Hop Yard','CASK');
  farmSign(k,-59,4.1,PI/2,'Vineyard','CASK');

  // Bines climb strings hung from the high wire. Every aisle runs up the
  // hill to a turning space above the rows, with no wire at walking height.
  for(let row=0;row<5;row++){
    const z=-21.6+row*3.4;
    for(let i=0;i<=9;i++){
      const x=-60-i*1.45,y=ground(x,z),top=y+4.81;
      if(i%3===0){
        cyl(x,y+2.39,z,.062,.089,4.99,timber,7);
        cyl(x,top,z,.096,.096,.15,wire,7);
        if(row)rod([x,top,z],[x,ground(x,z-3.4)+4.81,z-3.4],.017,wire,5);
      }
      if(i===9)continue;
      const u=x-1.45;
      rod([x,top,z],[u,ground(u,z)+4.81,z],.021,wire,5);
      const root=x-.725,base=ground(root,z);
      shade(root,z,.89,.54);
      rod([root,base,z],[root,base+4.81,z],.017,cord,5);
      let stem=[root,base,z];
      for(let j=0;j<10;j++){
        const angle=j*1.87+row*.51+i;
        const h=base+.43+j*.478;
        const tip=[root+.101*sin(angle),h,z+.101*cos(angle)];
        rod(stem,tip,.024,0x66812e,5);
        stem=tip;
        for(let a=0;a<3;a++)
          spray(1,root,h,z,1.11,1.29,angle+a*2.094,.39+j*.046,
            [0x568127,0x779d29,0x97b73a][(a+j)%3]);
        if(j===2||j===3||j===5||j===8){
          const side=j%2?1:-1;
          const end=[root+.16*sin(angle),h-.11,z+side*.37];
          rod(tip,end,.012,0x648328,4);
          const fork=[end[0]+.116,h-.18,end[2]-.056*side];
          rod(end,fork,.005,0x829731,4);
          cone(end[0],end[1]-.104,end[2],angle,PI-.093);
          cone(fork[0],fork[1]-.104,fork[2],angle+.93,PI+.101);
        }
      }
      if(i%3===0){
        const a=x-2.175;
        k.discover?.({x:a,y:ground(a,z)+2.4,z,w:4.35,h:4.8,d:1,
          plant:true,kind:hopKind,name:hopName,detail:hopNotes[(row+i)%4],action:'Study hops'});
      }
    }
    block(-66.525,z,13.05,.48);
  }

  // Leave a cross aisle between the plots. Walkers can enter from the
  // main paved path, turn in the rows and return to the harvest workshop.
  const blade=vineLeaves(k);
  for(let line=0;line<9;line++){
    const x=-50.2-2.86*line;
    let first=null,last=null;
    function stake({y,z}){
      k.box(x-.048,y+.745,z,.096,1.59,.096,timber);
      k.box(x-.048,y+1.514,z,.105,.056,.105,wire);
    }
    function endRow(){
      if(last&&!last.staked)stake(last);
      markRun();
      last=null;
    }
    // A single target spans up to three consecutive plants. Short runs
    // follow the grade and keep the centre within reach from either end.
    function markRun(){
      if(!first)return;
      k.discover?.({x,y:(first.y+last.y)/2+1,z:(first.z+last.z)/2,
        w:1,h:1.62+abs(last.y-first.y),d:1.43+last.z-first.z,
        name:vineName,plant:true,kind:vineKind,detail:vineNotes[line%4],action:'Study grapes'});
      first=null;
    }
    for(let i=0;i<32;i++){
      const z=-23+i*1.43,y=ground(x,z);
      if(x < -59&&z < -5.2||isPath(x,z)||!clear(x,z,.33)){
        endRow();continue;
      }
      // Separate the knotted trunks from the taller training stakes.
      const staked=!last||i%3===0;
      if(staked)stake({y,z});
      rod([x+.065,y,z],[x,y+.56,z+.061],.052,0x523627,6);
      rod([x,y+.55,z+.061],[x,y+.89,z],.041,0x523627,6);
      block(x,z,.22,1.16);
      shade(x,z,.56,1);
      if(last)for(const h of [.87,1.36])rod([x,last.y+h,last.z],[x,y+h,z],.014,wire,5);
      last={y,z,i,staked};
      if(!first)first=last;

      for(const side of [-1,1]){
        // Permanent arms run along the lower wire. New shoots rise
        // through the catch wire with leaves facing both sides of the row.
        const arm=[x,y+.88,z+side*.59];
        rod([x,y+.88,z],arm,.024,0x694331,5);
        for(let j=0;j<2;j++){
          const angle=i*2.41+j*1.85+side+line;
          const base=[x,arm[1],z+side*(.15+.32*j)];
          const tip=[x+.14*sin(angle),y+1.67+.13*cos(angle),base[2]+side*.145];
          rod(base,tip,.014,0x718338,5);
          for(let m=0;m<5;m++){
            const t=.38+.155*m,a=angle+2.4*m;
            const joint=base.map((n,b)=>n+(tip[b]-n)*t);
            blade(joint,.156+.033*sin(3*a),a,-.95+.82*cos(a)-(m===4?.61:0),.64*sin(a),m===4?2:(j+m)%2);
          }
        }
        const u=x+side*.29,v=z+.29*side;
        const angle=i*2.4+side;
        rod([x,arm[1],v],[u,y+1.042,v],.014,0x647335,5);
        grapes.bunch(u,y+.946,v,.93+.074*sin(x-z),angle);
        blade([u,y+1.042,v],.124,side*PI/2+.47*sin(angle),-.52,side*1.07,1);
      }
      if(i-first.i===2)markRun();
    }
    endRow();
  }
}
