import {paintContext,paintedTexture} from './surface-texture.js';
import {backstock} from './shop-beer.js';

const navy=0x203745,aluminum=0x9eacb1,yellow=0xf0ad36;
const bays=[
  [-13,'Kegs','Keep full kegs upright, cold and off the floor on a rated rack. Read the collar for the lot and date. Separate empties and use a keg cart to move full ones.'],
  [-8,'6-packs','A carrier holds six bottles in two rows of three. Match the style, bottle size and pack code. Keep the carrier intact and load it behind the earlier dates at the even-numbered ale doors.'],
  [-3,'12-packs','Check the carton count and best-before date before loading. The variety pack has four cans each of lager, pale ale and IPA. Turn around and practice loading the back of door 13.'],
  [2,'24-packs','One full case here holds 24 cans. Two 12-packs contain the same number of cans but have different checkout codes. Keep heavy cases low and load the correct pack at door 14.'],
  [7,'Chilled bottles','Check that the packaging is intact. Match the shelf tag and bottle volume, keep the date code visible and leave the air return clear. Follow the storage directions for each product.'],
  [12,'Intake check','Check the delivery temperature against the product specification. Record the lot, date and quantity. Isolate damaged or out-of-spec stock for review and move accepted cold goods into storage promptly.']
];

export function coldRoom(k,banks){
  const {box,cyl,mesh,THREE:T}=k;
  const light=new T.MeshBasicMaterial({color:0xf5fdff});
  const wall=0x9eb2bc;
  const plate=new T.MeshPhongMaterial({color:0xa0adb1,specular:0xffffff,shininess:36});
  function sign(text,x,y,z,w,h,angle=0,color='#154852'){
    const canvas=document.createElement('canvas');
    canvas.width=512;canvas.height=92;
    const c=paintContext(canvas);
    c.fillStyle=color;c.fillRect(0,0,512,92);
    c.fillStyle='#fac554';c.fillRect(8,7,496,4);
    c.fillStyle='#fff9df';c.textAlign='center';c.font='bold 54px sans-serif';
    c.fillText(text,256,70,476);
    const map=paintedTexture(canvas,3);
    map.colorSpace=T.SRGBColorSpace;
    mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z,angle);
  }
  // Insulated loading aisle. The glass doors, rails and merchandise are
  // the same physical fixtures visible from the customer side.
  box(0,-.06,-18,32,.12,6,0x65757e);
  box(18,-.06,-18,4,.12,6,0x807e76);
  box(2,3.7,-18,36,.16,6,wall);
  box(0,1.81,-21.08,32,3.62,.16,wall);
  box(-16.06,1.81,-18,.12,3.62,6,wall);
  box(20.06,1.81,-18,.12,3.62,6,wall);
  for(const z of [-20.26,-15.74])box(16,1.81,z,.16,3.62,1.48,wall);
  box(16,3.23,-18,.16,.8,3,wall);
  for(const s of [-1,1]){
    box(16,1.47,-18+s*1.46,.29,2.94,.13,navy);
    box(18+s*1.93,1.65,-15,.15,3.3,.15,navy);
    box(18+s*1.93,1.65,-21,.15,3.3,.15,navy);
    for(const z of [-15.35,-20.65]){
      cyl(18+s*1.77,.5,z,.091,.091,1,yellow);
      cyl(18+s*1.77,.86,z,.094,.094,.09,navy);
    }
  }
  box(16,2.945,-18,.33,.23,3.15,navy);
  box(18,3.46,-15,4,.32,.26,navy);
  box(18,3.46,-21,4,.32,.26,navy);
  box(0,3.15,-15.23,32,.97,.06,navy);
  for(let x=-16;x<16;x++){
    box(x,1.76,-20.991,.02,3.53,.014,0x687881);
    box(x,3.61,-18,.023,.02,6,aluminum);
    if(x%5===0)box(x,.002,-18,.014,.004,5.97,0x4e5d63);
  }
  for(const z of [-19.52,-15.61])box(0,.003,z,31.83,.006,.046,yellow);
  for(let x=-13;x<=18;x+=5){
    box(x,3.5,-17.7,2.7,.19,.54,aluminum);
    for(const z of [-17.83,-17.57])box(x,3.394,z,2.57,.03,.18,light);
    for(const s of [-1,1])box(x+s*1.16,3.384,-17.7,.055,.04,.55,navy);
  }
  sign('RECEIVING  /  WALK-IN',18,3.88,-14.84,3.92,.69);
  sign('SALES FLOOR',18,2.91,-15.19,3.33,.56,Math.PI);
  sign('RECEIVING   ↑',18,2.93,-20.86,3.3,.56);
  sign('SALES FLOOR   ↑',18,2.92,-21.19,3.4,.56,Math.PI);
  sign('WALK-IN COOLER',16.19,3.15,-18,2.99,.52,Math.PI/2);
  sign('RECEIVING  ←    EXIT  →',15.79,3.12,-18,2.95,.49,-Math.PI/2);
  sign('COOLER OPPOSITE',19.98,2.05,-18,3.05,.56,-Math.PI/2);
  for(const x of [-11,-1,9])sign('REAR LOAD    /    EXIT  ←',x,2.94,-15.27,3.48,.49,Math.PI);
  for(const [i,[x,name,detail]] of bays.entries()){
    const z=-20.36;
    k.block(x,z,4.22,1.08);
    k.discover({name,x,z,y:1.12,w:4.22,d:1.08,h:2.24,front:1,
      kind:'Cold storage · Bay C'+(i+1),action:'Study stock',detail});
    sign('C'+(i+1)+'    '+name.toUpperCase(),x,2.34,z+.53,3.2,.51,0,'#1f445f');
    for(const s of [-1,1])for(const t of [-1,1]){
      box(x+s*2.06,1.14,z+t*.47,.094,2.28,.094,navy);
      box(x+s*2.06,.152,z+t*.47,.12,.304,.12,yellow);
    }
    for(const y of [0,.87,1.74]){
      box(x,y+.14,z,4.1,.079,1,aluminum);
      box(x,y+.115,z+.502,4.18,.135,.04,0x9a511a);
      for(let j=-3;j<=3;j++)box(x+.531*j,y+.118,z+.524,.28,.076,.006,0xf2eade);
    }
    if(!i){
      for(let j=-3;j<=3;j++)for(const y of [.18,1.05]){
        const u=x+j*.538,r=y>.2?.16:.204;
        cyl(u,y+.303,z,r,r,.498,plate,24);
        for(const dy of [.044,.19,.42,.557])cyl(u,y+dy,z,r+.009,r+.009,dy===.044||dy>.5?.083:.028,plate,24);
        cyl(u,y+.55,z,r-.013,r-.013,.049,0x455059,24);
        cyl(u,y+.591,z,.049,.049,.049,aluminum,16);
        cyl(u,y+.622,z,.042,.042,.014,j<0?yellow:0xa6372c);
        for(const dy of [.042,.556])box(u,y+dy,z+r+.008,.1,.032,.008,navy);
        box(u,y+.303,z+r,.151,.111,.008,0xfbf0db);
        box(u,y+.332,z+r+.006,.148,.035,.008,j<0?0xc55130:0x244b64);
      }
    }
    if(i>=4){
      for(let j=-4;j<=4;j++)for(let row=0;row<2;row++){
        const u=x+j*.425,y=.18+.87*row,base=i===4?0x38473c:0x6c3c21;
        box(u,y+.16,z,.41,.32,.58,0xba8d5c);
        box(u,y+.16,z+.292,.408,.101,.006,base);
        box(u,y+.052,z+.298,.151,.066,.005,0xf3e9ce);
        if(i===4||j<0){
          for(let n=-1;n<=1;n++){
            const v=u+n*.12;
            cyl(v,y+.42,z+.142,.048,.048,.2,base);
            cyl(v,y+.54,z+.142,.018,.048,.04,base);
            cyl(v,y+.6,z+.142,.017,.017,.08,base);
            cyl(v,y+.454,z+.142,.049,.049,.081,0xf1ebd5);
            cyl(v,y+.635,z+.142,.019,.019,.023,0xbd9841);
          }
        }else box(u,y+.48,z,.41,.32,.58,0xcea371);
      }
    }
  }
  backstock(k,banks);
  for(const bank of banks)for(const door of bank.doors){
    if(door.number===13)continue; // The training lane has a hands-on exercise.
    const {x,style,number,width}=door;
    k.discover({x,y:1.31,z:-14.86,w:width,d:.03,h:2.62,front:-1,
      name:'Load door '+number,kind:'Rear shelf · '+style,action:'Check loading',
      detail:'Find '+style.toLowerCase()+' on the label and match the pack size to door '+number+
        '. Check dates. Move the earliest saleable date toward the glass, then stock the later dates here at the back. Keep air vents clear.'});
  }
}
