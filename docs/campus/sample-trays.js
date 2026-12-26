import {paintContext,paintedTexture} from './surface-texture.js';
import {kernels} from './kernels.js';
import {orchard} from './orchard.js';

// Use a single sheet of quarter-sawn oak and share the fittings between all
// of the sample boxes in this room.
export function sampleTrays(k,wood,brass,steel){
  const {THREE:T,box,cyl,mesh,ball}=k,{PI,sin,cos}=Math;
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=256;
  const g=paintContext(canvas),base=g.createLinearGradient(0,0,0,256);
  for(const [y,c] of [[0,'#ebae6c'],[.05,'#ca884e'],[.34,'#c07e42'],[.76,'#b76d36'],[1,'#905023']])base.addColorStop(y,c);
  g.fillStyle=base;g.fillRect(0,0,512,256);
  for(let i=0;i<150;i++){
    g.strokeStyle=i%3?'#62340f35':'#ffce8f4d';g.lineWidth=.6+sin(i*37)**2*2;
    const y=i*1.8;
    g.beginPath();
    for(let x=0;x<=512;x+=4)
      g.lineTo(x,y+3*sin(x*.018+y*.06)+6*sin(x*.04+i)*Math.exp(-(((x-140)*.023)**2+((y-85)*.03)**2))+sin(i+x*.08));
    g.stroke();
  }
  const map=paintedTexture(canvas,4);map.colorSpace=T.SRGBColorSpace;
  const oak=new T.MeshLambertMaterial({map});
  let labels,jar;
  function malt(x,y,z){
    if(!labels){
      labels=['PALE','AMBER','ROASTED'].map((label,i)=>{
        const plate=document.createElement('canvas');plate.width=512;plate.height=144;
        const ctx=paintContext(plate);
        ctx.fillStyle=['#204440','#823c1b','#422134'][i];ctx.fillRect(0,0,512,144);
        ctx.strokeStyle='#f0bb65';ctx.lineWidth=4;ctx.strokeRect(7,7,498,130);
        ctx.fillStyle='#fff5cd';ctx.font='bold 70px Georgia,serif';ctx.textAlign='center';
        ctx.fillText(label,256,98,400);
        const tex=paintedTexture(plate,4);tex.colorSpace=T.SRGBColorSpace;
        return new T.MeshBasicMaterial({map:tex});
      });
    }
    for(let j=0;j<3;j++){
      const a=x+(j-1)*.754;
      box(a,y+.115,z,.718,.228,.994,wood);
      for(const s of [-1,1]){
        box(a,y+.133,z+s*.512,.736,.266,.041,oak);
        box(a+s*.35,y+.133,z,.04,.266,.99,oak);
        box(a,y+.239,z+s*.534,.73,.009,.005,brass);
        for(const h of [.047,.204])cyl(a+.313*s,y+h,z+.535,.011,.011,.009,brass,12,PI/2);
      }
      // The shallow lean of the label keeps it legible from above.
      box(a,y+.131,z+.555,.514,.153,.03,brass,0,-.19);
      box(a,y+.134,z+.573,.5,.14,.008,labels[j],0,-.19);
      kernels(k).pile(a,y+.23,z,.67,.987,j,false,235);
    }
  }

  function produce(type,a,y,z,side){
    const fruit=orchard(k);
    if(type==='ginger'&&side<0){
      for(let i=0;i<6;i++){
        const x=a+(i%2-.5)*.418,b=z-.256+.254*Math.floor(i/2);
        fruit.ginger(x,y+.082,b,.195,.35*sin(3*i+1)+i*PI);
      }
      fruit.ginger(a-.024,y+.219,z-.02,.236,-.73);
      for(let i=0;i<5;i++)fruit.slice(a-.16+.076*i,y+.164+.012*i,z+.295,.092,i*.85,.17+.14*sin(i));
      return;
    }
    function whole(x,h,b,i){
      const r=type==='fruit'?.137+.009*sin(i*14.5):.136;
      if(type==='fruit')fruit.apple(x,h,b,r,side>0,i*2.4);
      else fruit.orange(x,h,b,r,i*2.4);
    }
    for(let i=0;i<9;i++)
      whole(a+(i%3-1)*.281,y+(type==='fruit'?.124:.128),z+.279*(Math.floor(i/3)-1),i);
    for(let i=0;i<4;i++){
      const x=a+(i%2-.5)*.291,h=y+(type==='fruit'?.328:.334),b=z+(i<2?-.143:.143);
      if(type==='ginger'&&i>=2)fruit.half(x,h,b,.136,i===2?.26:-.23,i===2?.74:.98);
      else whole(x,h,b,i+9);
    }
  }

  function protein(a,y,z){
    if(!jar){
      const profile=[[0,0],[.143,0],[.152,.012],[.154,.035],[.154,.294],[.148,.318],[.123,.345],[.123,.38],[0,.38]];
      const shape=new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),32);
      const crystal=new T.MeshPhongMaterial({color:0xe8fcff,opacity:.15,transparent:true,depthWrite:false,shininess:73,specular:0xffffff});
      jar=[shape,crystal];
    }
    for(const side of [-1,1]){
      const x=a+.199*side,b=z-.137;
      mesh(...jar,x,y,b);
      cyl(x,y+.01,b,.151,.144,.02,steel,28);
      cyl(x,y+.148,b,.146,.145,.26,side<0?0xf7dc93:0xd4c7a7,32);
      cyl(x,y+.276,b,.146,.145,.006,0xffe8b8,32);
      for(let i=0;i<21;i++){
        const t=i*2.4;
        if(side>0){
          const r=.017+.009*sin(i);
          ball(x+.13*sin(t),y+.144+.099*cos(t*1.5),b+.13*cos(t),r,r*.81,r,0xffefc4,9);
        }else ball(x+.097*sin(t),y+.278,b+.097*cos(t),.039,.012+.009*cos(i),.033,0xfce8b2,9);
      }
      cyl(x,y+.385,b,.135,.135,.064,steel,32);
      cyl(x,y+.356,b,.14,.14,.01,brass,32);
      for(let i=0;i<32;i++){
        const t=i*PI/16;
        box(x+.135*sin(t),y+.386,b+.135*cos(t),.008,.038,.005,0x475c64,t);
      }
      for(let i=0;i<9;i++)box(x,y+.064+i*.025,b+.155,i%2?.023:.049,.004,.004,0x21393b);
      box(x-.079,y+.169,b+.132,.011,.258,.004,0xeefcff,-.52);
    }
    cyl(a-.139,y+.079,z+.222,.149,.116,.157,steel,24);
    ball(a-.139,y+.15,z+.222,.143,.064,.143,0xffedb9,18);
    box(a+.162,y+.127,z+.222,.36,.033,.073,oak);
    box(a+.042,y+.129,z+.222,.083,.041,.079,brass);
    for(let j=0;j<3;j++)cyl(a+.142+j*.071,y+.144,z+.222,.007,.007,.004,brass);
  }
  return {oak,malt,produce,protein};
}
