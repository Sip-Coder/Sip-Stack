import {paintContext,paintedTexture} from './surface-texture.js';

// Separate the count from the volume of a single container. All art is
// original, with a consistent flavour colour across the five shelf levels.
const colours=['#135855','#316b89','#597036','#344867','#935525','#753533','#a03444','#386532'];
const formats=['1 L','500 mL','6 × 150 mL','8 × 150 mL','4 × 200 mL','150 mL'];

export function mixers(k,face,levels){
  const {THREE:T,mesh,cyl,box}=k;
  const sheet=document.createElement('canvas');
  sheet.width=1536;sheet.height=1024;
  const c=paintContext(sheet),span=face.width/face.styles.length;
  const metal=new T.MeshPhongMaterial({color:0xbac6c5,shininess:72,specular:0xfefefe});
  c.textAlign='center';
  const paper='#fff3d6';
  face.styles.forEach((name,i)=>{
    formats.forEach((size,j)=>{
      const x=j*256,y=i*128;
      c.save();c.translate(x,y);
      c.fillStyle=colours[i];c.fillRect(0,0,256,128);
      c.strokeStyle='#ecc981';c.lineWidth=3;c.strokeRect(6,6,244,116);
      for(const u of [20,236])for(let a=0;a<6;a++){
        c.beginPath();c.arc(u,17+18*a,a%2?3:5,0,Math.PI*2);c.stroke();
      }
      c.fillStyle=paper;c.font='bold 15px sans-serif';c.fillText('M  I  X  E  R  S',128,27);
      c.font='bold 39px Georgia,serif';c.fillText(name,128,67,190);
      c.fillStyle=paper;c.fillRect(33,78,190,36);
      c.fillStyle=colours[i];c.font='bold 33px sans-serif';c.fillText(size,128,108,183);
      c.restore();
    });
  });
  const map=paintedTexture(sheet,4);
  map.colorSpace=T.SRGBColorSpace;
  const label=new T.MeshBasicMaterial({map});
  const placement=new T.Matrix4().makeRotationY(face.yaw).setPosition(face.x,0,face.z);
  k.withTransform(placement,()=>face.styles.forEach((_,i)=>{
    const mid=(i-(face.styles.length-1)/2)*span;
    const color=parseInt(colours[i].slice(1),16);
    const tint=[0xb8d5cc,0x99c6d4,0xdfcd88,0xb8ccdd,0xb4701a,0x893817,0xcb6b56,0x9bae42][i];
    const glass=new T.MeshPhongMaterial({color:tint,shininess:72,specular:0xcad6c6});
    const art=formats.map((_,j)=>{
      const [w,h]=[[.0725,.079],[.056,.064],[.2,.11],[.2,.11],[.144,.103],[.045,.053]][j];
      const plane=new T.PlaneGeometry(w,h),uv=plane.attributes.uv;
      for(let v=0;v<4;v++)uv.setXY(v,(j+.01+.98*uv.getX(v))/6,1-(i+.98-.96*uv.getY(v))/8);
      return plane;
    });
    function stamp(j,x,y,z){
      mesh(art[j],label,x,y,z);
    }
    function bottle(x,y,z,h,r){
      cyl(x,y+h*.3,z,r,r,h*.6,glass,12);
      cyl(x,y+h*.697,z,r*.39,r,h*.194,glass,12);
      cyl(x,y+h*.887,z,r*.39,r*.39,h*.186,glass,10);
      cyl(x,y+h*.968,z,r*.47,r*.47,h*.064,metal,10);
      cyl(x,y+h*.916,z,r*.421,r*.421,h*.044,color,10);
    }
    for(const [row,y] of levels.entries()){
      for(let layer=0;layer<2;layer++){
        const z=-.045-layer*.234;
        if(row===3){
          // Four necks in a 2 by 2 open carrier with a die-cut handle.
          for(let j=0;j<4;j++){
            const x=mid+(j-1.5)*.153;
            for(const a of [-1,1])for(const b of [-1,1])bottle(x+a*.033,y,z-.071+b*.033,.17,.029);
            box(x,y+.055,z-.071,.145,.11,.142,color);
            box(x,y+.123,z-.071,.138,.068,.009,color);
            for(const a of [-1,1])box(x+a*.053,y+.171,z-.071,.032,.028,.009,color);
            box(x,y+.191,z-.071,.138,.014,.009,color);
            stamp(4,x,y+.056,z+.001);
          }
        }else if(row===2){
          for(let j=0;j<3;j++)for(let tier=0;tier<2;tier++){
            const x=mid+(j-1)*.209,v=y+.057+tier*.117;
            const size=j===2?3:2,depth=size===3?.216:.162;
            box(x,v,z-depth/2,.2,.112,depth,color);
            box(x,v+.057,z-depth/2,.194,.002,.01,0xd6b178);
            stamp(size,x,v,z+.001);
          }
        }else if(row===4){
          for(let j=-5;j<=5;j++)for(let tier=0;tier<2;tier++){
            const x=mid+j*.056,v=y+.049+.101*tier;
            cyl(x,v,z-.027,.026,.026,.095,color,10);
            for(const s of [-1,1])cyl(x,v+s*.046,z-.027,.024,.024,.006,metal,10);
            stamp(5,x,v,z);
          }
        }else{
          const n=row?7:6,r=row?.035:.045,h=row?.245:.304;
          for(let j=0;j<n;j++){
            const x=mid+(j-(n-1)/2)*(row?.089:.098);
            bottle(x,y,z-r,h,r);
            cyl(x,y+h*.33,z-r,r+.0006,r+.0006,h*.31,color,12);
            stamp(row,x,y+h*.33,z+.001);
          }
        }
      }
    }
  }));
}
