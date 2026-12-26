import {orchard} from './orchard.js';
import {paintContext,paintedTexture} from './surface-texture.js';

// A shared illuminated backing for the six deep cabinets. The trays, doors,
// foreground stock and bar itself have real depth even at a grazing angle.
function cabinetLining(T){
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=288;
  const c=paintContext(canvas);
  for(let row=0;row<3;row++){
    const y=row*96, light=c.createLinearGradient(0,y,0,y+96);
    light.addColorStop(0,'#ffebad');light.addColorStop(.24,'#e6a057');light.addColorStop(1,'#924223');
    c.fillStyle=light;c.fillRect(0,y,512,96);
    for(let i=0;i<20;i++){
      const style=(Math.floor(i/4)+3*row)%5;
      c.save();c.translate(13+i*25.6,y+95);
      c.scale([.92,1,.9,1,.84][style],[1,.89,1.03,.92,1][style]);
      c.fillStyle=['#3e4628','#af4a1c','#183a32','#743221','#5f3119'][style];
      c.beginPath();c.moveTo(-4,-74);c.lineTo(4,-74);
      c.bezierCurveTo(3,-43,10,-56,10,-43);c.lineTo(10,-2);c.lineTo(-10,-2);
      c.lineTo(-10,-43);c.bezierCurveTo(-10,-56,-3,-43,-4,-74);c.fill();
      c.fillStyle=style%2?'#edb659':'#8e2e39';c.fillRect(-5,-76,10,12);
      c.fillStyle='#ffdc98';c.fillRect(-5,-67,10,2);
      c.fillStyle=style===4?'#242a2e':'#f8dcb2';c.fillRect(-10,-38,20,25);
      c.fillStyle=style===4?'#efb967':'#994526';
      c.beginPath();c.arc(0,-31,3,0,Math.PI*2);c.fill();
      c.fillRect(-7,-25,14,2);c.fillRect(-4,-21,8,1);
      c.fillStyle='#fff5bb63';c.fillRect(-8,-44,2,38);c.restore();
    }
  }
  const map=paintedTexture(canvas,2);map.colorSpace=T.SRGBColorSpace;
  return new T.MeshBasicMaterial({map});
}

// Seen through the street windows only. Actual visits use the full interiors.
export function streetLevel(k){
  const {THREE:T,box,cyl,mesh,ball,rod}=k;
  const {sin,cos,PI}=Math;
  const oak=0xaa6033,walnut=0x582b20,brass=0xe2ad53,iron=0x243631,
    linen=0xffefcf,green=0x115149,berry=0x922d43,clay=0xb65834;
  const ivory=new T.MeshBasicMaterial({color:0xffe6ac});
  const lining=cabinetLining(T),panel=new T.PlaneGeometry(3.48,1.83);

  function pendant(x,z){
    rod([x,3.65,z],[x,2.63,z],.016,iron);
    cyl(x,2.64,z,.086,.086,.14,brass,8);
    cyl(x,2.51,z,.11,.33,.19,green,12);
    cyl(x,2.41,z,.332,.332,.034,brass);
    ball(x,2.395,z,.162,.115,.162,ivory);
    k.quayGlow?.(x,2.32,z,1.72,.62);
  }
  // Folded, lanceolate leaves with a lowered tip, shared by all the pots.
  const leaf=new T.BufferGeometry();
  leaf.setAttribute('position',new T.Float32BufferAttribute([
    0,0,0, -.074,.08,.131, 0,.108,.142, .074,.08,.131,
    -.066,.115,.284, 0,.14,.287, .066,.115,.284, 0,.052,.464
  ],3));
  const faces=[0,1,2,0,2,3,1,4,2,2,4,5,2,5,3,3,5,6,4,7,5,5,7,6];
  leaf.setIndex(faces);leaf.computeVertexNormals();
  const foliage=new T.MeshLambertMaterial({color:0x688435,side:T.DoubleSide});
  foliage.userData.fineDetail=true;
  function plant(x,z){
    cyl(x,.343,z,.29,.19,.606,clay);
    cyl(x,.62,z,.312,.312,.11,oak);
    cyl(x,.679,z,.272,.272,.015,walnut);
    for(let j=0;j<13;j++){
      const a=j*2.4,w=.49-.026*j,h=.84+j*.088;
      const u=x+w*sin(a),v=z+w*cos(a);
      rod([x,.639,z],[u,h,v],.014,green,5);
      mesh(leaf,foliage,u,h,v,a,-.5+.55*cos(j),.54*sin(j),1.16-.19*sin(4*j));
      mesh(leaf,foliage,u,h,v,a+1.12,-.24+.77*sin(j),.37*cos(j),.87);
    }
  }
  function bottle(x,y,z,color,height=.39){
    const r=height*.162;
    cyl(x,y+.33*height,z,r,r,height*.66,color,8);
    cyl(x,y+.73*height,z,r*.4,r,height*.14,color,8);
    cyl(x,y+.9*height,z,r*.4,r*.4,height*.2,color,8);
    cyl(x,y+.98*height,z,r*.49,r*.49,height*.08,brass,8);
    cyl(x,y+.335*height,z,r+.002,r+.002,height*.27,linen,8);
  }
  function counter(x,z,w,tint){
    box(x,.532,z,w,.985,.89,walnut);
    box(x,.55,z-.454,w-.14,.798,.04,tint);
    for(const y of [.2,.899])box(x,y,z-.477,w-.28,.021,.019,brass);
    for(let i=0;i<=4;i++)box(x+(i-2)*(w-.28)/4,.55,z-.479,.028,.71,.024,brass);
    box(x,.98,z,w+.15,.081,1.01,oak);
    box(x,1.058,z,w+.21,.079,1.055,linen);
  }
  for(const x of [19.58,23.38,27.18,32.6,36.4,40.2]){
    box(x,1.54,43.49,3.77,3,.42,walnut);
    mesh(panel,lining,x,1.96,43.262,PI);
    for(let i=0;i<=3;i++){
      box(x,1.045+.61*i,43.18,3.57,.066,.33,oak);
      box(x,1.05+.61*i,43.006,3.56,.022,.027,brass);
    }
    box(x,.55,43.22,3.55,.86,.26,green);
    box(x,3.01,43.18,3.77,.139,.41,walnut);
    box(x,3.084,43.18,3.78,.045,.44,brass);
  }
  for(const x of [19.58,23.38,27.18]){
    const tint=x<21?berry:x<25?green:0xbf6a28;
    counter(x,41.21,3.46,tint);
    for(const side of [-1,1])box(x+side*1.68,1.931,41.57,.088,1.67,.091,oak);
    for(let j=-5;j<=5;j++){
      const u=x+.324*j,color=j%2?tint:linen;
      box(u,2.798,41.88,.325,.057,3.053,color,0,-.22);
      box(u,2.377,40.394,.325,.187,.068,color);
      ball(u,2.287,40.394,.162,.092,.036,color,6);
    }
    for(let j=0;j<8;j++)bottle(x-1.31+.18*j,1.099,41.08,tint,.44);
    box(x+.927,1.277,41.04,.82,.36,.48,oak);
    for(let j=0;j<4;j++)box(x+.617+j*.21,1.567,41.04,.183,.224,.28,j%2?linen:brass);
    pendant(x,39.34);
  }
  const fruit=orchard(k);
  // Fruit and creamery islands frame the entrance and leave the centre walk free.
  for(const [x,z,tint] of [[19.35,36.69,berry],[23.01,37.85,green]]){
    counter(x,z,2.65,tint);
    for(let i=0;i<3;i++){
      const u=x+.84*(i-1);
      box(u,1.18,z,.804,.165,.706,oak);
      if(tint===green){
        for(let j=-1;j<=1;j++)bottle(u+j*.225,1.265,z,[linen,0xe8b474,0xbc6342][i],.539);
      }else{
        for(let j=0;j<12;j++){
          const X=u+(j%4-1.5)*.186,Z=z+(Math.floor(j/4)-1)*.18;
          fruit.contact(X,1.2625,Z,.081);
          if(i===0)fruit.orange(X,1.342,Z,.084,j);
          else if(i===1)fruit.apple(X,1.337,Z,.084,false,j);
          else fruit.lime(X,1.347,Z,.077,j,j%5===0);
        }
      }
    }
    pendant(x,z);
  }

  counter(36.47,41.2,9.91,green);
  rod([31.66,.244,40.524],[41.29,.244,40.524],.036,brass);
  for(let i=0;i<7;i++){
    const x=32.42+i*1.35;
    cyl(x,.096,40.05,.246,.246,.087,iron);
    cyl(x,.43,40.05,.048,.048,.62,walnut);
    cyl(x,.737,40.05,.243,.243,.119,berry);
    cyl(x,.69,40.05,.244,.244,.028,brass);
    if(i%2===0){
      pendant(x,41.02);
      bottle(x,1.1,41.28,green,.48);
      bottle(x+.202,1.1,41.13,0x823c28);
    }
  }
  for(const [x,z] of [[31.81,36.17],[34.6,36.63],[40.79,36.09],[33.2,38.82],[40.86,38.46]]){
    cyl(x,.093,z,.305,.305,.103,iron);
    cyl(x,.454,z,.069,.069,.73,walnut);
    cyl(x,.813,z,.674,.674,.088,oak,16);
    cyl(x,.864,z,.665,.665,.036,linen,16);
    box(x,.891,z,.319,.017,1.289,berry);
    for(const s of [-1,1]){
      cyl(x+s*.397,.908,z,.183,.183,.05,linen);
      box(x+s*.397,.941,z,.106,.027,.193,green,.27);
      const u=x+s*.926;
      for(const a of [-1,1])for(const b of [-1,1])box(u+.19*a,.253,z+.192*b,.047,.425,.047,walnut);
      box(u,.49,z,.507,.088,.522,green);
      box(u+s*.224,.728,z,.073,.527,.54,walnut);
      box(u+s*.224,.888,z,.084,.284,.467,berry);
      box(u+s*.224,1.046,z,.092,.048,.547,oak);
    }
    cyl(x,1.003,z,.069,.069,.21,brass,8);
    for(let j=0;j<5;j++){
      const u=x+.094*sin(j*2.4),v=z+.094*cos(j*2.4);
      rod([x,1.09,z],[u,1.22,v],.008,green,5);
      ball(u,1.219+.022*sin(j),v,.073,.074,.066,j%2?berry:0xe99956,6);
    }
    if(z<38)pendant(x,z);
  }
  for(const [x,z] of [[18,39.74],[28.78,35.5],[30.61,38.21],[42.23,40.39]])plant(x,z);
}
