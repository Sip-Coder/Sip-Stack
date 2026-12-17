import {paintContext,paintedTexture} from './surface-texture.js';

const {PI}=Math;
const bays=[
  ['A1','Whiskey','Bourbon','#833423'],
  ['A2','Vodka','Vodka','#195470'],
  ['A3','Gin','Dry gin','#0e655a'],
  ['A4','Rum','Aged rum','#915124'],
  ['B1','White wine','Riesling','#526535'],
  ['B2','Red wine','Cabernet','#742138'],
  ['B3','Rosé','Dry rosé','#a44949'],
  ['B2','Red wine','Merlot','#4b2745']
];
const racks=[
  {x:21.11,z:-3.92,yaw:PI,first:0,count:3},
  {x:16.91,z:-10,yaw:PI/2,first:3,count:1},
  {x:29.05,z:-9.9,yaw:-PI/2,first:4,count:3}
];

function print(T,w,h,draw){
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  draw(paintContext(canvas),w,h);
  const map=paintedTexture(canvas,3);
  map.colorSpace=T.SRGBColorSpace;
  return map;
}

function surfaces({THREE:T,box,mesh},random){
  const floor=print(T,672,576,(c,w,h)=>{
    c.fillStyle='#989894';c.fillRect(0,0,w,h);
    c.scale(48,48);c.translate(-16,15);
    for(const x of [19,23,27])for(const z of [-12,-6]){
      const pool=c.createRadialGradient(x,z,0,x,z,3.9);
      pool.addColorStop(0,'#fff3db52');pool.addColorStop(1,'#e9f6ff00');
      c.fillStyle=pool;c.fillRect(x-4,z-4,8,8);
    }
    for(const v of [0,.016]){
      c.fillStyle=v?'#ffffff40':'#090b1380';
      for(const x of [19.5,23,26.5])c.fillRect(x+v,-15,.015,12);
      for(const z of [-11,-7])c.fillRect(16,z+v,14,.015);
    }
    // A continuous painted setback follows the rows of reserve stock.
    c.strokeStyle='#f6be43';c.lineWidth=.09;
    c.beginPath();c.moveTo(16.45,-4.94);c.lineTo(25.83,-4.94);c.moveTo(28,-5.3);c.lineTo(28,-14.31);c.stroke();
    // The concrete darkens beneath the rack rows and desk.
    c.fillStyle=c.strokeStyle='#15162410';
    function shade(x,z,a,b){
      for(let i=-4;i<9;i++){
        const pad=i*.029;
        c.fillRect(x-a/2-pad,z-b/2-pad,a+2*pad,b+2*pad);
      }
    }
    for(const {x,z,count,yaw} of racks){
      const width=count*2.9;
      shade(x,z,yaw===PI?width:1.18,yaw===PI?1.18:width);
    }
    shade(21.9,-11.35,1.68,.68);
    for(let i=1;i<=8;i++){
      c.lineWidth=i*.08;c.strokeRect(16,-15,14,12);
    }
    for(let j=0;j<58;j++){
      c.strokeStyle='#31251c10';c.lineWidth=.03+.04*random();c.beginPath();
      const x=17+random()*12,z=-14+random()*10;
      c.moveTo(x,z);c.lineTo(x+.35*random(),z+.73*random());c.stroke();
    }
    const image=c.getImageData(0,0,w,h),p=image.data;
    for(let i=0;i<p.length;i+=4){
      const g=(random()-.5)*18+(random()<.05?(random()-.5)*65:0);
      p[i]+=g;p[i+1]+=g;p[i+2]+=g;
    }
    c.putImageData(image,0,0);
  });
  mesh(new T.PlaneGeometry(14,12),new T.MeshBasicMaterial({map:floor}),23,0,-9,0,-PI/2);

  // The south opening connects to the service passage. Leave a
  // four metre opening in the north wall for the dock seal and trailer.
  const block=print(T,512,512,c=>{
    c.fillStyle='#888a81';c.fillRect(0,0,512,512);
    for(let i=0;i<24;i++)for(let j=-1;j<14;j++){
      const x=(j+i%2*.5)*512/14,y=i*512/24;
      c.fillStyle=i<18?'#d7d7c9':'#587876';c.fillRect(x+.3,y+.5,36,20.6);
      c.fillStyle='#ffffff42';c.fillRect(x+.3,y+.5,36,.7);
      c.fillStyle='#162c3923';c.fillRect(x+.3,y+20.4,36,.7);
    }
    c.fillStyle='#27374d17';
    for(let i=0;i<9000;i++)c.fillRect(random()*512,random()*512,1.6,1);
    const wash=c.createLinearGradient(0,0,0,512);
    for(const [t,col] of [[0,'#24354b97'],[.46,'#58627400'],[.88,'#0b142500'],[1,'#18222766']])wash.addColorStop(t,col);
    c.fillStyle=wash;c.fillRect(0,0,512,512);
  });
  const wall=new T.MeshBasicMaterial({map:block});
  block.wrapS=T.RepeatWrapping;
  const walls=[[19.75,-15,7.5,0,0],[28.75,-15,2.5,0,0],[25.5,-15,4,0,3.45],
    [30,-9,12,-PI/2,0],[16,-9,12,PI/2,0],[21,-3,10,PI,0],[28,-3,4,PI,3.3]];
  for(const [x,z,w,yaw,base] of walls){
    const panel=new T.PlaneGeometry(w,6-base),uv=panel.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/6,base/6+uv.getY(i)*(1-base/6));
    mesh(panel,wall,x,(6+base)/2,z,yaw);
    if(!base)for(const [y,h,tone] of [[.095,.19,0x384447],[1.47,.09,0x224044],[1.56,.06,0xefb83e]])
      box(x,y,z,w,h,.053,tone,yaw);
  }
}

function ceiling({THREE:T,box,cyl}){
  const light=new T.MeshBasicMaterial({color:0xfffef6}),steel=0x5c6e7d;
  box(23,6.05,-9,14,.1,12,0x8e99a6);
  for(let i=0;i<48;i++)box(23,5.965,-14.875+i*.25,14,.07,.081,0x73828d);
  for(const x of [17,21,25,29]){
    box(x,5.76,-9,.063,.34,12,steel);
    box(x,5.59,-9,.22,.046,12,0x35414c);
  }
  for(const z of [-13.5,-9,-4.5]){
    cyl(23,5.45,z,.048,.048,14,0x95382f,10,0,0,PI/2);
    for(const x of [17,21,25,29]){
      box(x,5.502,z,.04,.18,.13,steel);
      cyl(x,5.385,z,.029,.029,.16,0xbb8038,8);
      cyl(x,5.298,z,.05,.05,.015,0x95501d,8);
    }
  }
  for(const x of [19,23,27])for(const z of [-12,-6]){
    for(const s of [-1,1])box(x+.6*s,5.6,z,.017,.8,.017,steel);
    box(x,5.15,z,1.65,.11,.62,0xd3d7d9);
    for(const d of [-.139,.139])box(x,5.08,z+d,1.58,.03,.236,light);
  }
}

// The same sheet carries the carton faces, rack locations, count labels
// and check-in sign. All printed surfaces are drawn in one submission.
function artwork(T){
  return print(T,1024,1024,c=>{
    function rect(x,y,w,h,ink){
      c.fillStyle=ink;c.fillRect(x,y,w,h);
    }
    function text(str,x,y,max,size,ink){
      c.fillStyle=ink;c.font='bold '+size+'px Arial,sans-serif';
      c.textAlign='center';c.fillText(str,x,y,max);
    }
    const paper='#faf1d4',dark='#2f271e',kraft='#cca271';
    rect(0,0,1024,1024,kraft);
    bays.forEach(([code,category,style,ink],i)=>{
      c.save();c.translate(i%4*256,Math.floor(i/4)*256);
      rect(1,1,254,254,i%3===1?'#e0c7a5':kraft);
      rect(0,0,256,14,'#846339');
      rect(0,4,256,12,'#c08f57');
      rect(113,0,30,39,'#b0814d99');
      text('GLASS',53,45,74,17,dark);
      text('KEEP DRY',197,45,86,16,dark);
      rect(0,62,256,96,ink);
      rect(0,68,256,2,paper);rect(0,149,256,2,paper);
      text(style.toUpperCase(),128,112,223,36,paper);
      text('12 × 750 mL',128,138,150,19,paper);
      rect(17,175,125,62,paper);
      for(let j=0;j<41;j++)rect(24+j*2.7,181,.65+1.5*((j*7+i)%5)/4,29,dark);
      text('LOT   5'+(126+i*11),78,229,105,17,dark);
      text('↑ ↑',195,215,65,45,dark);
      rect(165,222,60,4,dark);
      rect(0,250,256,6,'#48271480');
      c.restore();
      if(i===7)return;
      c.save();c.translate(i%2*512,512+Math.floor(i/2)*84);
      rect(0,0,512,84,'#133b41');
      rect(5,5,97,74,'#ffcf59');text(code,53,62,83,54,'#1f292c');
      text(category.toUpperCase(),306,59,373,48,'#fff1d2');
      c.restore();
    });
    rect(0,850,640,166,'#153f44');rect(10,860,620,5,'#fac452');
    text('VENDOR CHECK-IN',320,951,571,68,'#fff6de');
    text('RECEIVING   /   BOTTLE SHOP',320,996,576,27,'#f4c969');
    rect(648,850,370,166,'#d6af7f');rect(648,919,370,26,'#ba905e');
    rect(648,930,370,2,'#8c6d48');
  });
}

export function warehouse(k){
  const {THREE:T,box,block}=k;
  let seed=47;
  const random=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  surfaces(k,random);
  ceiling(k);

  const points=[],colors=[],uv=[],indices=[];
  function printFace(x,y,z,yaw,w,h,cut,shade=1,top=false){
    const [u,v,a,b]=cut,base=points.length/3;
    const co=Math.cos(yaw),si=Math.sin(yaw);
    for(const [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
      const dx=(i-.5)*w,dy=(j-.5)*h;
      points.push(x+co*dx-(top?si*dy:0),y+(top?0:dy),z-si*dx-(top?co*dy:0));
      colors.push(shade,shade,shade);
      uv.push((u+2+(a-4)*i)/1024,1-(v+2+(b-4)*(1-j))/1024);
    }
    indices.push(base,base+1,base+2,base,base+2,base+3);
  }
  box(21.48,2.78,-14.936,3.03,.82,.08,0x263644);
  printFace(21.48,2.78,-14.89,0,2.98,.773,[0,850,640,166]);
  const navy=0x264965,orange=0xd5651a,yellow=0xf9b530;
  for(const {x,z,yaw,count,first} of racks){
    const span=count*2.9,co=Math.cos(yaw),si=Math.sin(yaw);
    const at=(u,v)=>[x+u*co+v*si,z-u*si+v*co];
    function beam(u,y,v,w,h,d,color,tilt=0){
      const [a,b]=at(u,v);
      box(a,y,b,w,h,d,color,yaw,tilt);
    }
    function face(u,y,v,w,h,cut,shade,angle=0,top=false){
      const [a,b]=at(u,v);
      printFace(a,y,b,yaw+angle,w,h,cut,shade,top);
    }
    const length=span+.16;
    block(x,z,yaw===PI?length:1.4,yaw===PI?1.4:length);
    for(let i=0;i<=count;i++){
      const u=-span/2+i*2.9;
      for(const s of [-1,1]){
        beam(u,2.31,s*.534,.091,4.62,.094,navy);
        beam(u,.205,s*.534,.154,.41,.174,yellow);
        beam(u,.279,s*.534,.156,.074,.177,0x232f3a);
        beam(u,.022,s*.534,.205,.044,.21,0x314255);
      }
      for(let j=0;j<4;j++)beam(u,.65+1.08*j,0,.047,.053,1.49,navy,j%2?.8:-.8);
      beam(u,4.41,0,.087,.066,1.13,navy);
    }
    for(let i=0;i<count;i++){
      const center=-span/2+(i+.5)*2.9,bay=first+i;
      const tag=[bay%2*512,512+Math.floor(bay/2)*84,512,84];
      beam(center,4.52,.541,2.82,.465,.082,0x1f3439);
      face(center,4.52,.588,2.76,.443,tag);
      for(let level=0;level<3;level++){
        const base=level*1.53;
        if(level){
          for(const s of [-1,1])beam(center,base-.084,s*.536,2.813,.164,.094,orange);
          for(let j=-5;j<=5;j++)beam(center+.258*j,base-.033,0,.055,.052,1.01,0x79848a);
          for(const s of [-1,1])beam(center+s*1.32,base-.085,.584,.131,.156,.015,0x91441c);
          face(center,base-.082,.586,.788,.123,tag);
        }
        for(const side of [-1,1]){
          const u=center+side*.66;
          // Pallet stringers carry the deck on the paired rack beams.
          for(const offset of [-1,0,1]){
            beam(u+.438*offset,base+.068,0,.068,.088,1.2,0x986333);
            beam(u,base+.012,.52*offset,1.016,.024,.15,0xbd8952);
          }
          for(let j=-3;j<=3;j++)beam(u,base+.125,j*.175,1.016,.026,.15,j%2?0xd69e5b:0xc08843);

          // Only the exposed case faces need printing. The centre of a
          // load is solid and the gaps between cartons remain in shadow.
          const idx=bay===5&&side===1?7:bay;
          const cut=[idx%4*256,Math.floor(idx/4)*256,256,256];
          const rows=level===0?1+(i+(side>0?1:0))%3:3;
          const y=base+.138;
          beam(u,y+.17*rows,0,.986,.34*rows-.006,1.13,0x644423);
          for(let r=0;r<rows;r++){
            const mid=y+.34*(r+.5);
            for(let col=-1;col<=1;col++)
              face(u+col*.331,mid,.568,.327,.336,cut,.73+.2*random());
            for(const s of [-1,1])for(let j=0;j<4;j++)
              face(u+s*.496,mid,(j-1.5)*.284,.28,.336,cut,.51+.14*random(),s*PI/2);
          }
          for(let col=-1;col<=1;col++)for(let j=0;j<4;j++)
            face(u+col*.331,y+.34*rows,(j-1.5)*.284,.327,.28,[648,850,370,166],1,0,true);
          // Upper pallet loads remain strapped until they come down.
          if(level)for(const s of [-1,1]){
            const band=level===1?0x305251:0xe6e6cb;
            beam(u+.189*s,y+.504,.571,.015,1.04,.004,band);
            beam(u+.189*s,y+1.023,0,.015,.004,1.146,band);
          }
        }
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(indices);
  k.scene.add(new T.Mesh(g,new T.MeshBasicMaterial({map:artwork(T),vertexColors:true})));
}
