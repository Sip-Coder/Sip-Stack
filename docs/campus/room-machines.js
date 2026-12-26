import {paintContext,paintedTexture} from './surface-texture.js';

// Original teaching models. Form and fittings informed by
// https://www.premierstainless.com/small-micro-breweries/
// https://vendomecopper.com/brewing-equipment/
// https://vendomecopper.com/batch-distillation-systems/
// https://www.silverson.com/us/products/batch-mixers
// https://www.mountvernon.org/the-estate-gardens/gristmill/gristmill-glossary-of-terms
const {PI,sin,cos}=Math,front=PI/2;
const copper=0xe78a56,bronze=0x9c4c2c,gold=0xffce77,steel=0xdce4e7,iron=0x58646e;
const rubber=0x172125,teal=0x184451,ivory=0xffefd0;
const sides=[-1,1];
const roomFinishes=new WeakMap();

// A small local light probe, painted to match the hall windows, floor and
// rafters. Metals retain their moving highlights without a live cube camera.
function hall(k){
  const T=k.THREE;
  const c=document.createElement('canvas');c.width=512;c.height=256;
  const g=paintContext(c),grad=g.createLinearGradient(0,0,0,256);
  for(const [stop,tint] of [[0,'#aa9481'],[.21,'#39251c'],[.45,'#876347'],[.55,'#3b2820'],[.57,'#a9896c'],[1,'#e5c69e']])
    grad.addColorStop(stop,tint);
  g.fillStyle=grad;g.fillRect(0,0,512,256);
  for(const [x,w] of [[13,22],[97,67],[194,11],[270,35],[339,53],[439,22],[476,9]]){
    g.fillStyle='#140f10';g.fillRect(x-13,21,8,128);
    g.fillStyle=x%2?'#e9f5ff':'#ffd8a5';g.fillRect(x,54,w,87);
    g.fillStyle='#675043';g.fillRect(x+w*.5,54,2,87);g.fillRect(x,98,w,3);
    g.fillStyle='#ffdd9b';g.fillRect(x-11,109,3,13);
  }
  const map=paintedTexture(c,1);map.colorSpace=T.SRGBColorSpace;
  map.mapping=T.EquirectangularReflectionMapping;
  return map;
}

// Satin machining marks are much finer than the rolled edges. A repeating
// normal map keeps the grain on the shell as the reflected windows move.
function brushing(T){
  const size=256,bytes=new Uint8Array(size*size*4);
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const index=(j*size+i)*4;
    bytes[index]=128+2*sin(i*5.81+j*2.06);
    bytes[index+1]=128+3*sin(j*4.15)+2*cos(j*1.44+i*.04)+2*cos(i*5.28+j);
    bytes[index+2]=bytes[index+3]=255;
  }
  const tex=new T.DataTexture(bytes,size,size);
  tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;
  tex.magFilter=T.LinearFilter;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.needsUpdate=true;
  return tex;
}

// Bake static fittings into one indexed draw per finish and floor. No
// per-frame updates, separate draw calls for bolts, or shared GPU resources
// between independently disposed rooms.
function metalwork(k){
  const T=k.THREE,library=new Map(),groups=new Map(),transform=new T.Object3D();
  const v=new T.Vector3(),c=new T.Color(),normal=new T.Matrix3();
  const shape=(key,build)=>{
    if(!library.has(key))library.set(key,build());
    return library.get(key);
  };
  const cube=new T.BoxGeometry(),up=new T.Vector3(0,1,0);
  function add(geo,tint,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
    const finish=[rubber,teal,ivory].includes(tint)?'paint':tint===iron?'satin':'polish';
    if(!groups.has(finish))groups.set(finish,{points:[],colors:[],normals:[],faces:[],uvs:[]});
    const {points,colors,normals,faces,uvs}=groups.get(finish),base=points.length/3;
    transform.position.set(x,y,z);transform.scale.set(w,h,d);
    if(rx.isQuaternion)transform.quaternion.copy(rx);
    else transform.rotation.set(rx,ry,rz,'YXZ');
    transform.updateMatrix();normal.getNormalMatrix(transform.matrix);c.set(tint);
    const a=geo.attributes;
    for(let i=0;i<a.position.count;i++){
      v.fromBufferAttribute(a.position,i).applyMatrix4(transform.matrix);points.push(v.x,v.y,v.z);
      v.fromBufferAttribute(a.normal,i).applyNormalMatrix(normal);normals.push(v.x,v.y,v.z);
      colors.push(c.r,c.g,c.b);
      uvs.push(a.uv.getX(i),a.uv.getY(i));
    }
    for(const i of geo.index.array)faces.push(base+i);
  }
  function box(x,y,z,w,h,d,c,rx,ry,rz){add(cube,c,x,y,z,w,h,d,rx,ry,rz)}
  function drum(x,y,z,r,h,c,rx=0,n=20){
    add(shape('c'+n,()=>new T.CylinderGeometry(1,1,1,n)),c,x,y,z,r,h,r,rx);
  }
  function spun(x,y,z,outline,tint,n=48){
    add(new T.LatheGeometry(outline.map(([r,h])=>new T.Vector2(r,h)),n),tint,x,y,z);
  }
  function bead(x,y,z,r,t,c,rx=front){
    const n=r>.3?48:24;
    add(shape('t'+[r,t],()=>new T.TorusGeometry(r,t,6,n)),c,x,y,z,1,1,1,rx);
  }
  function pipe(a,b,r,tint=steel,n=12){
    const axis=new T.Vector3(...b).sub(new T.Vector3(...a));
    const length=axis.length(),q=new T.Quaternion().setFromUnitVectors(up,axis.normalize());
    drum((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,length,tint,q,n);
  }
  function bend(pts,r,c=steel,n=16){
    const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
    add(new T.TubeGeometry(path,n,r,12),c,0,0,0);
  }
  function finish(y,z){
    if(!roomFinishes.has(k)){
      const env=hall(k),grain=brushing(T);
      const polish=new T.MeshStandardMaterial({vertexColors:true,roughness:.16,
        metalness:.88,envMap:env,envMapIntensity:1.62,normalMap:grain});
      // One light probe for the entire room. Release it with the metalwork.
      polish.addEventListener('dispose',()=>{env.dispose();grain.dispose();roomFinishes.delete(k)});
      roomFinishes.set(k,{
        polish,
        satin:new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.85,envMap:env}),
        paint:new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.05})
      });
    }
    for(const [key,group] of groups){
      const geo=new T.BufferGeometry();
      for(const [attr,array] of [['position',group.points],['normal',group.normals],['color',group.colors]])
        geo.setAttribute(attr,new T.Float32BufferAttribute(array,3));
      geo.setAttribute('uv',new T.Float32BufferAttribute(group.uvs,2));
      geo.setIndex(group.faces);geo.computeBoundingSphere();
      k.mesh(geo,roomFinishes.get(k)[key],0,y,z);
    }
  }
  return {box,drum,spun,bead,pipe,bend,finish};
}

const names={
  kettle:['MASH / LAUTER TUN','BREW KETTLE'],
  still:['COPPER POT','CONDENSER'],
  tanks:['SPRING WATER','TREATED WATER'],
  cold:['COLD STORE  A','COLD STORE  B'],
  blender:['HIGH SHEAR MIXER','BLEND TANK']
};

// The faces stay sharp when the player walks right up to the dial.
function faces(k,model,y,z){
  const T=k.THREE,canvas=document.createElement('canvas');canvas.width=canvas.height=512;
  const g=paintContext(canvas);
  g.textAlign='center';g.textBaseline='middle';
  names[model].forEach((text,i)=>{
    const h=i*112;
    g.fillStyle='#102d36';g.fillRect(0,h,512,112);
    g.strokeStyle='#dba959';g.lineWidth=4;g.strokeRect(7,h+7,498,98);
    g.fillStyle='#fff1cb';g.font='bold 46px Georgia,serif';g.fillText(text,256,h+59,460);
  });
  for(let i=0;i<2;i++){
    const x=128+256*i;
    g.fillStyle='#f7f3df';g.fillRect(x-128,256,256,256);
    g.save();g.translate(x,384);g.fillStyle='#172630';
    for(let n=0;n<=60;n++){
      const a=(n/60-.5)*1.5*PI;
      g.save();g.rotate(a);g.fillRect(-1.7,-119,3.4,n%5?10:19);g.restore();
      if(n%10===0){
        g.font='bold 21px sans-serif';g.fillText(2*n,82*sin(a),-82*cos(a));
      }
    }
    g.font='bold 25px sans-serif';g.fillText('°C',0,42);
    g.rotate((({kettle:[65,99],cold:[6,8],tanks:[12,14],blender:[15,12],still:[82,22]}[model][i])/120-.5)*1.5*PI);
    g.fillStyle='#a01c0f';g.beginPath();g.moveTo(-6,20);g.lineTo(0,-103);g.lineTo(6,20);g.fill();
    g.fillStyle='#28303b';g.beginPath();g.arc(0,0,9,0,2*PI);g.fill();g.restore();
  }
  const map=paintedTexture(canvas,4);map.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshLambertMaterial({map});
  return (i,x,h,d,w,dial=false)=>{
    const geo=dial?new T.CircleGeometry(w,32):new T.PlaneGeometry(w,w*112/512);
    const uv=geo.attributes.uv;
    for(let j=0;j<uv.count;j++){
      const u=uv.getX(j),v=uv.getY(j);
      uv.setXY(j,dial?(i+u)*.5:u,dial?v*.5:1-(i+1-v)*112/512);
    }
    k.mesh(geo,mat,x,y+h,z+d);
  };
}

export function vessels(k,model,y,z){
  const {box,drum,spun,bead,pipe,bend,finish}=metalwork(k);
  const enamel=faces(k,model,y,z);
  let port;
  function flange(x,h,d,r,count=8){
    drum(x,h,d,r,.041,steel,front,32);
    bead(x,h,d+.026,r*.78,.009,rubber,0);
    for(let i=0;i<count;i++){
      const a=i*2*PI/count;
      drum(x+r*.89*cos(a),h+r*.89*sin(a),d+.028,r*.073,.019,iron,front,6);
    }
  }
  function dial(i,x,h,d){
    drum(x,h,d-.102,.029,.21,steel,front);
    drum(x,h,d,.143,.064,iron,front,32);
    drum(x,h,d+.033,.135,.024,steel,front,32);
    bead(x,h,d+.048,.124,.009,gold,0);
    enamel(i,x,h,d+.048,.12,true);
  }
  function label(i,x,h,d,w){
    box(x,h,d-.045,w*.55,w*.172,.108,iron);
    box(x,h,d,w+.044,w*.21875+.034,.053,gold);
    enamel(i,x,h,d+.029,w);
    for(const s of sides)drum(x+s*w*.468,h,d+.032,.009,.012,steel,front,6);
  }
  function feet(x,offset=.49){
    for(const s of sides)for(const q of sides){
      const a=x+s*offset,b=q*offset;
      drum(a,.021,b,.108,.042,iron);
      drum(a,.086,b,.039,.11,steel);
      drum(a,.141,b,.081,.036,iron,0,6);
      drum(a,.298,b,.069,.302,steel);
      drum(a,.412,b,.099,.051,iron);
    }
  }
  function clamp(x,h,d,r=.057){
    drum(x,h,d,r,.038,iron);
    drum(x,h,d,r+.008,.019,steel);
    box(x,h,d+r,.058,.032,.03,gold);
  }
  function motor(x,h){
    drum(x,h,0,.183,.068,steel);
    drum(x,h+.123,0,.126,.222,iron);
    box(x,h+.154,0,.351,.135,.32,teal);
    for(const s of sides)for(const t of sides)
      drum(x+s*.142,h+.233,t*.127,.021,.026,steel,0,6);
    drum(x,h+.375,0,.139,.326,teal);
    for(let j=0;j<16;j++){
      const a=j*PI/8;
      box(x+.143*sin(a),h+.376,.143*cos(a),.017,.25,.035,teal,0,a);
    }
    drum(x,h+.542,0,.162,.053,iron);
    drum(x,h+.59,0,.153,.062,teal);
    box(x+.15,h+.383,0,.123,.175,.14,iron);
  }
  function manway(x,h,d,r=.267){
    drum(x,h,d-.086,r*.93,.18,iron,front,32);
    flange(x,h,d,r,12);
    drum(x,h,d+.027,r*.717,.032,teal,front,32);
    bead(x,h,d+.049,r*.719,.012,gold,0);
    // The glass sits inside the gasket, with a dark bevel around its edge.
    // Both tanks share one tiny pane texture. No extra transmission pass.
    if(!port){
      const mat=picture(k,192,192,g=>{
        const brew=model==='kettle';
        const shade=g.createRadialGradient(90,108,10,96,96,97);
        shade.addColorStop(0,brew?'#d88423':'#2b6068');
        shade.addColorStop(.74,brew?'#803710':'#12363f');
        shade.addColorStop(.95,'#131e24');shade.addColorStop(1,'#050805');
        g.fillStyle=shade;g.fillRect(0,0,192,192);
        if(brew||model==='blender'){
          for(let i=0;i<56;i++){
            const t=i*2.39996,s=84*Math.sqrt(i/56);
            g.lineWidth=1;g.strokeStyle='#ffe2a05b';
            g.beginPath();g.arc(96+s*cos(t),96+s*sin(t),.6+2.31*sin(i*4)**2,0,2*PI);g.stroke();
          }
        }
        g.fillStyle='#effbff52';
        g.translate(96,96);g.rotate(.63);
        for(const a of [-1,1])for(const b of [-1,1])
          g.fillRect(a*11-50,b*21-44,18,39);
        g.fillStyle='#ffefcf2b';g.fillRect(49,-48,11,74);
      });
      port={geo:new k.THREE.CircleGeometry(r*.681,36),mat};
    }
    k.mesh(port.geo,port.mat,x,y+h,z+d+.046);
    box(x-r-.019,h,d,.057,.239,.058,iron);
    for(const s of sides)drum(x-r-.02,h+s*.082,d,.039,.107,steel);
    box(x+r,h,d+.032,.122,.048,.056,steel);
    drum(x+r+.04,h,d+.09,.036,.079,iron,front,8);
  }
  function gristDoor(x){
    const h=.905;
    // Gasketed side opening at the level of the false bottom.
    for(const [w,height,d,c] of [[.758,.466,.779,iron],[.72,.436,.815,steel],[.66,.386,.854,rubber],[.621,.354,.875,steel]]){
      box(x,h,d,w,height,.05,c);
    }
    for(const s of sides){
      drum(x-.353,h+s*.126,.891,.038,.124,steel);
      box(x-.262,h+s*.126,.91,.157,.056,.043,iron);
      box(x+.316,h+s*.133,.918,.166,.048,.058,iron);
      drum(x+.318,h+s*.133,.962,.034,.062,gold,front,8);
      box(x+.317,h+s*.133,1.003,.118,.026,.024,steel,0,0,s*.33);
      for(let i=-2;i<=2;i++)drum(x+.08*i,h+s*.14,.906,.011,.024,iron,front,6);
      pipe([x+s*.126,h,.88],[x+s*.126,h,.991],.022);
    }
    pipe([x-.139,h,.991],[x+.139,h,.991],.024,iron);
  }
  function level(x,h){
    for(const v of [.633,h]){
      drum(x,v,.676,.051,.322,steel,front);
      drum(x,v,.824,.062,.135,iron);
      clamp(x,v,.824,.065);
    }
    const mid=(.633+h)/2,span=h-.633;
    drum(x,mid,.824,.032,span,ivory);
    drum(x,.633+span*.307,.824,.033,span*.614,model==='kettle'?0xc17629:0x5f9eae);
    for(const s of sides)drum(x+s*.046,mid,.824,.008,span,steel,0,8);
    for(let j=1;j<18;j++)box(x+.017,.633+j*span/18,.86,j%3?.024:.055,.007,.007,iron);
  }
  function pump(){
    // Drain under the grain bed, front inlet into the pump, tangential
    // discharge rising to the lower jacket of the receiving vessel.
    bend([[-1.03,.465,0],[-1.03,.208,.03],[-1.03,.208,.838],[-.927,.208,.962],
      [-.143,.208,.962],[0,.208,.929],[0,.208,.757]],.039);
    box(0,.043,.494,.488,.086,.675,iron);
    drum(0,.213,.429,.126,.511,teal,front);
    for(let i=0;i<9;i++)drum(0,.213,.235+i*.043,.14,.012,iron,front);
    flange(0,.213,.718,.174);
    drum(0,.213,.76,.072,.045,iron,front);
    drum(0,.213,.781,.065,.021,steel,front);
    bend([[.12,.272,.674],[.206,.421,.891],[.861,.421,.98],
      [1.03,.483,.98],[1.03,.562,.917],[1.03,.562,.681]],.036);
    for(const [x,h,d] of [[-.544,.208,.973],[.603,.42,.954]]){
      for(const s of sides)pipe([x+s*.114-.019,h,d],[x+s*.114+.019,h,d],.063);
      pipe([x-.04,h,d],[x+.04,h,d],.078,iron);
      drum(x,h+.094,d,.023,.124,steel);
      box(x,h+.163,d,.236,.032,.042,teal);
      drum(x,h+.187,d,.029,.026,gold,0,6);
      for(const s of sides)box(x+s*.114,h,d+.064,.032,.024,.031,iron);
    }
  }
  if(model==='still'){
    const x=-.82;
    feet(x,.474);
    spun(x,0,0,[[0,.35],[.608,.35],[.795,.425],[.885,.612],[.93,.894],[.91,1.133],[.838,1.362],
      [.673,1.562],[.452,1.703],[.352,1.814],[.367,1.95],[.325,2.103],[.213,2.278],[.129,2.578]],copper);
    for(const [h,r] of [[.477,.825],[1.145,.914],[1.806,.359],[1.881,.366],[2.472,.163]])bead(x,h,0,r,.023,gold);
    bend([[x,2.488,0],[x,2.72,0],[-.691,2.921,0],[-.438,2.951,0],[1.116,2.67,0],
      [1.269,2.583,0],[1.29,2.27,0]],.129,copper,32);
    manway(x,1.248,.961,.242);dial(0,x-.521,1.179,.861);label(0,x,.721,.956,.729);
    feet(1.29,.277);
    drum(1.29,1.317,0,.446,1.874,steel,0,36);
    for(const h of [.413,.536,2.113,2.245])bead(1.29,h,0,.45,.029,iron);
    drum(1.29,2.289,0,.385,.086,copper,0,36);
    clamp(1.29,2.362,0,.169);label(1,1.29,1.643,.463,.622);dial(1,1.29,1.068,.522);
    for(const s of sides){
      const h=1.3+s*.596;
      bend([[1.65,h,0],[1.944,h,0],[2.035,h-.101,0],[2.035,h-.351,0]],.04);
      clamp(2.035,h-.287,0);
    }
  }else{
    const brew=model==='kettle',mixer=model==='blender',c=brew?copper:steel;
    for(const i of [0,1]){
      const side=2*i-1,x=side*1.03,r=.781,drive=!i&&(brew||mixer),h=drive?1.811:2.018;
      feet(x);
      spun(x,0,0,[[0,.313],[.592,.328],[.725,.37],[.773,.436],[r,.516],[r,h-.045],[.77,h]],c);
      for(const v of [.443,.516,h-.112,h-.046]){
        bead(x,v,0,r-(v<.45?.012:0),.022,brew?gold:iron);
      }
      for(const v of [.593,h-.189])for(let n=0;n<36;n++){
        const a=n*PI/18;
        pipe([x+.777*sin(a),v,.777*cos(a)],[x+.795*sin(a),v,.795*cos(a)],.012,brew?bronze:iron,6);
      }
      if(brew&&!drive){
        spun(x,h,0,[[.77,0],[.748,.103],[.693,.195],[.594,.291],[.396,.382],[.209,.419],
          [.152,.467],[.145,.535],[.145,1.119],[.114,1.119],[.114,.49]],copper);
        for(const v of [2.508,2.606,3.096])bead(x,v,0,.15,.023,gold);
        drum(x,2.544,0,.113,.028,rubber);
      }else{
        spun(x,h,0,[[.77,0],[.74,.078],[.592,.161],[.229,.218],[0,.218]],c);
        if(drive)motor(x,h+.209);
        else{
          drum(x,h+.245,0,.328,.108,iron,0,32);
          drum(x,h+.308,0,.35,.057,steel,0,32);
          for(const s of sides)drum(x+.106*s,h+.373,0,.015,.09,iron);
          pipe([x-.12,h+.413,0],[x+.12,h+.413,0],.016);
          bend([[x+.473,h+.17,0],[x+.473,h+.352,0],[x+.601,h+.392,0],[x+.647,h+.268,0]],.032);
        }
      }
      if(drive){
        // Offset hopper keeps dry feed clear of the mixer shaft.
        const a=x-.475;
        drum(a,2.107,.159,.086,.377,steel);
        spun(a,2.23,.159,[[.086,0],[.252,.252],[.252,.374],[.24,.374],[.24,.254],[.074,0]],steel,24);
        bead(a,2.604,.159,.247,.013,iron);
        drum(a,2.267,.159,.085,.018,rubber);
      }
      if(brew&&drive)gristDoor(x);else manway(x,1.01,.84);
      level(x+side*.535,h-.284);
      dial(i,x-side*.558,h-.484,.713);
      label(i,x,h-.366,.784,.708);
      if(!brew&&!mixer){
        drum(x,.607,.899,.043,.333,steel,front);
        drum(x,.608,.988,.066,.059,iron,front);
        drum(x,.684,.983,.02,.085,steel);
        box(x,.737,.983,.201,.026,.039,teal);
        bend([[x,.607,1.028],[x,.605,1.113],[x,.553,1.17],[x,.47,1.17]],.036);
      }
    }
    if(brew||mixer)pump();
  }
  finish(y,z);
}

// The pump handles, nozzles and drip grate are a single stationary assembly.
export function fountain(k,y,z){
  const {box,drum,spun,bead,pipe,bend,finish}=metalwork(k);
  for(const s of sides){
    const x=1.486*s;
    spun(x,0,0,[[.215,0],[.218,.037],[.184,.055],[.169,.123],[.118,.165],[.098,.231],
      [.098,.789],[.13,.836],[.131,.941],[.096,1.048],[0,1.104]],gold,24);
    for(const h of [.182,.249,.732,.795])bead(x,h,0,.113,.017,bronze);
    for(let i=0;i<12;i++){
      const a=i*PI/6;
      drum(x+.095*sin(a),.491,.095*cos(a),.013,.468,copper,0,6);
    }
  }
  pipe([-1.47,.883,0],[1.47,.883,0],.139,copper,24);
  box(0,.017,.352,3.023,.036,.351,steel);
  box(0,.041,.352,2.94,.011,.298,rubber);
  for(let i=-27;i<=27;i++)box(i*.053,.05,.352,.02,.013,.304,steel);
  for(let j=-2;j<=2;j++){
    const x=j*.571;
    for(const s of sides)pipe([x+s*.156,.883,0],[x+s*.182,.883,0],.153,gold,18);
    drum(x,.881,.168,.094,.167,gold,front);
    drum(x,.881,.215,.102,.034,iron,front,8);
    bend([[x,.881,.213],[x,.881,.295],[x,.837,.359],[x,.715,.359]],.049,steel);
    drum(x,.71,.359,.053,.064,iron);
    pipe([x,.903,.298],[x,1.146,.211],.026,gold);
    drum(x,1.161,.212,.071,.189,teal,.353);
    drum(x,1.201,.307,.085,.044,gold,front);
    drum(x,1.201,.333,.07,.012,[0xb02845,0xef9a34,0x457254,0xb06038,0x712d4b][j+2],front);
    drum(x,1.201,.341,.031,.006,ivory,front,6);
  }
  finish(y,z);
}

// A threaded spindle, fixed nut, bearing and moving platen, rather than
// stacked flat hoops on a rod. The press uses a single unbroken helix.
export function pressHardware(k,y,z){
  const {box,drum,pipe,finish}=metalwork(k);
  drum(0,2.298,0,.104,1.419,iron);
  const thread=[];
  for(let j=0;j<=176;j++){
    const a=j*PI/8;
    thread.push([.111*cos(a),1.716+j*.00597,.111*sin(a)]);
  }
  for(let j=1;j<thread.length;j++)pipe(thread[j-1],thread[j],.021,steel,6);
  drum(0,2.792,0,.228,.095,iron,0,8);
  drum(0,3.063,0,.214,.068,iron,0,8);
  drum(0,1.653,0,.211,.097,steel);
  drum(0,2.453,0,.171,.189,iron);
  pipe([-.994,2.453,0],[.994,2.453,0],.039,steel);
  for(const s of sides){
    pipe([s*.793,2.453,0],[s*1.038,2.453,0],.064,teal);
    for(const h of [.557,2.418,2.922]){
      drum(s*1.53,h,.267,.088,.067,iron,front);
      drum(s*1.53,h,.321,.048,.053,steel,front,6);
    }
  }
  for(const h of [.53,1.38]){
    for(let j=0;j<20;j++){
      const a=j*PI/10;
      pipe([.953*sin(a),h,.953*cos(a)],[.98*sin(a),h,.98*cos(a)],.025,steel,6);
    }
  }
  box(0,.213,1.062,.202,.029,.271,steel,.23);
  for(const s of sides)box(.092*s,.251,1.069,.019,.077,.289,iron,.23);
  finish(y,z);
}

function picture(k,w,h,draw){
  const T=k.THREE,c=document.createElement('canvas');c.width=w;c.height=h;
  draw(paintContext(c));
  const map=paintedTexture(c,4);map.colorSpace=T.SRGBColorSpace;
  return new T.MeshLambertMaterial({map});
}
export function regulator(k,y,z){
  const T=k.THREE;
  const dial=picture(k,512,512,g=>{
    g.translate(256,256);
    const gradient=g.createRadialGradient(0,0,66,0,0,256);
    gradient.addColorStop(0,'#fdf3dc');gradient.addColorStop(.92,'#ffeeca');gradient.addColorStop(1,'#bc9a61');
    g.fillStyle=gradient;g.fillRect(-256,-256,512,512);
    g.textAlign='center';g.textBaseline='middle';
    for(const r of [148,158,210,245]){
      g.beginPath();g.strokeStyle='#7d502b';g.lineWidth=3;g.arc(0,0,r,0,PI*2);g.stroke();
    }
    for(let i=0;i<60;i++){
      g.fillStyle='#242129';g.fillRect(i%5?-1.4:-3.5,-240,i%5?2.8:7,i%5?12:24);
      if(i%5===0){
        g.font='bold 38px Georgia,serif';
        g.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5],0,-183);
      }
      g.rotate(PI/30);
    }
    g.font='bold 20px Georgia,serif';g.fillText('REGULATOR',0,81);
    g.font='italic 14px Georgia,serif';g.fillText('Compass Court',0,102);
  });
  k.mesh(new T.CircleGeometry(.995,64),dial,0,y+2.453,z+.619);
  const {box,drum,bead,pipe,finish}=metalwork(k);
  bead(0,2.453,.614,1.027,.043,gold,0);
  for(const [a,length] of [[PI/3,.885],[1.7*PI,.594]]){
    const dx=sin(a),dy=cos(a);
    pipe([-.131*dx,2.453-.131*dy,.659],[length*dx,2.453+length*dy,.659],.021,teal);
    bead(length*.745*dx,2.453+length*.745*dy,.659,.064,.013,teal,0);
  }
  drum(0,2.453,.688,.073,.075,gold,front);
  drum(0,2.453,.732,.031,.031,iron,front,8);
  for(const s of sides){
    const x=s*.483;
    drum(x,.956,.537,.007,.963,steel);
    drum(x,.55,.537,.086,.414,gold);
    for(const h of [.351,.751])drum(x,h,.537,.093,.033,bronze);
    box(s*.943,.733,.524,.088,1.465,.149,bronze);
  }
  pipe([0,1.594,.56],[0,.432,.56],.029,gold);
  drum(0,.449,.557,.229,.097,gold,front,32);
  bead(0,.449,.611,.189,.018,bronze,0);
  finish(y,z);
}

export function hourBell(k,y,z){
  const {box,drum,spun,bead,pipe,finish}=metalwork(k);
  // Section through the shoulder, waist, sound bow and open skirt.
  spun(0,0,0,[[0,2.45],[.324,2.429],[.446,2.317],[.531,1.965],[.618,1.594],
    [.801,1.213],[.993,.973],[1.094,.903],[1.105,.961],[1.017,1.058],
    [.839,1.274],[.69,1.592],[.603,1.984],[.547,2.298],[.492,2.466],[.366,2.553],[0,2.571]],gold,48);
  for(const [h,r] of [[.937,1.094],[1.071,1.011],[1.107,.982],[2.269,.56],[2.321,.549],[2.447,.503]])
    bead(0,h,0,r,.019,bronze);
  drum(0,2.746,0,.127,.494,bronze);
  for(const s of sides){
    box(s*.269,2.731,0,.09,.491,.134,iron,0,0,s*.38);
    for(const h of [.512,2.12,2.954])drum(s*1.427,h,.25,.073,.088,steel,front,6);
  }
  pipe([0,2.463,0],[.161,.703,0],.044,iron);
  spun(.161,.671,0,[[0,-.114],[.096,-.084],[.127,.004],[.096,.083],[0,.12]],iron,16);
  finish(y,z);
}

// Approximate coastlines in lon/lat for a small enamel teaching globe.
// The axis runs between the poles, tilted relative to the brass meridian.
export function tradeGlobe(k,y,z){
  const T=k.THREE;
  const globe=picture(k,1024,512,g=>{
    const fill=g.createLinearGradient(0,0,0,512);
    fill.addColorStop(0,'#90a9b2');fill.addColorStop(.45,'#154159');fill.addColorStop(1,'#8eb3be');
    g.fillStyle=fill;g.fillRect(0,0,1024,512);
    g.translate(512,256);g.scale(1024/360,-512/180);
    g.fillStyle='#d1aa64';g.strokeStyle='#f6dea2';g.lineWidth=.45;
    for(const coast of [
      [-168,65,-152,71,-132,69,-110,72,-83,69,-97,58,-78,53,-74,62,-56,53,-68,46,-75,37,-81,26,-85,30,-96,29,-96,20,-86,22,-83,11,-78,8,-91,14,-105,20,-118,33,-124,48,-139,59,-150,60,-163,55,-157,61],
      [-74,79,-53,83,-21,81,-18,71,-43,60,-52,64,-52,70],
      [-81,8,-71,12,-61,10,-50,1,-35,-6,-42,-21,-53,-33,-66,-44,-68,-55,-75,-49,-72,-30,-77,-16,-82,-4],
      [-17,15,-12,27,-5,35,10,37,19,32,33,31,44,12,51,12,46,3,41,-4,40,-15,33,-24,29,-33,20,-35,12,-17,11,2,3,6,-8,5],
      [-9,37,-9,44,-1,44,-5,49,8,54,23,55,26,61,18,65,9,58,5,60,18,69,30,71,42,66,67,70,106,77,132,72,171,67,179,63,160,59,162,53,155,51,151,59,135,55,142,49,130,41,123,35,121,23,108,20,104,9,100,7,104,1,99,4,96,16,88,22,79,8,74,14,67,24,56,26,57,21,48,14,43,13,35,28,33,36,24,38,18,42,16,39,12,43,8,44,4,43,-2,42],
      [113,-22,121,-18,129,-14,136,-12,142,-16,143,-11,153,-26,147,-38,135,-34,131,-31,114,-35],
      [95,6,104,1,106,-6,101,-4],[106,-6,119,-8,114,-8],[109,1,116,7,119,2,116,-4,111,-3],
      [131,-2,142,-3,151,-11,138,-8],[130,32,141,41,144,44,140,36],[44,-25,48,-21,50,-13,46,-15],
      [166,-46,172,-41,178,-37,175,-42,169,-46],[-8,50,-5,58,0,55,2,51],[-11,51,-10,55,-6,54,-6,52],
      [-180,-77,-120,-73,-64,-67,-48,-77,-7,-71,49,-67,89,-69,127,-66,166,-73,180,-77,180,-90,-180,-90]
    ]){
      g.beginPath();
      for(let i=0;i<coast.length;i+=2)g.lineTo(coast[i],coast[i+1]);
      g.closePath();g.fill();g.stroke();
    }
    g.strokeStyle='#f4dfab8a';g.lineWidth=.27;
    for(let i=-180;i<180;i+=15){
      g.beginPath();g.moveTo(i,-90);g.lineTo(i,90);g.stroke();
      if(Math.abs(i)<90){g.beginPath();g.moveTo(-180,i);g.lineTo(180,i);g.stroke()}
    }
  });
  const tilt=.409;
  const sphere=new T.SphereGeometry(.904,48,28);
  sphere.rotateY(-1.57);
  k.mesh(sphere,globe,0,y+1.993,z,0,0,tilt);
  const {bead,pipe,drum,finish}=metalwork(k);
  bead(0,1.993,0,1.043,.043,gold,0);
  bead(0,1.993,0,.979,.013,bronze,0);
  drum(0,.929,0,.167,.169,bronze);
  for(const s of sides){
    const a=s*sin(tilt),b=s*cos(tilt);
    pipe([-.868*a,1.993+.868*b,0],[-1.106*a,1.993+1.106*b,0],.041,gold);
    pipe([-1.048*a,1.993+1.048*b,0],[-1.106*a,1.993+1.106*b,0],.082,bronze);
  }
  for(let j=0;j<72;j++){
    const t=j*PI/36;
    pipe([sin(t)*1.007,1.993+cos(t)*1.007,0],[sin(t)*1.003,1.993+cos(t)*1.003,.04],
      j%3?.006:.012,iron,6);
  }
  finish(y,z);
}

// A carved watershed model. Elevation follows the winding channel, so the
// continuous water plane is exposed only at the bottom of the valley.
export function watershed(k,y,z,wood){
  const {THREE:T,mesh,box,cyl,ball}=k;
  const relief=new T.PlaneGeometry(4.16,1.99,100,48);
  relief.rotateX(-PI/2);
  const surface=relief.attributes.position,tints=[],tint=new T.Color();
  const river=x=>.206*sin(x*2.2)-.063*cos(x*4.8);
  function height(x,d){
    const bank=Math.min(1,Math.max(0,(Math.abs(d-river(x))-.086)*3.3));
    const hill=.21+.181*sin(x*4.5+d*3.12)+.114*cos(x*9.5-d*2)+.048*sin(x*21+d*23);
    const scale=d<0?1:.23;
    return bank*(.074+scale*Math.max(0,hill)*Math.max(0,Math.abs(d)-.218));
  }
  for(let i=0;i<surface.count;i++){
    const x=surface.getX(i),d=surface.getZ(i),h=height(x,d);
    surface.setY(i,h);
    tint.set(h<.062?0xdabc86:h<.134?0x87a95d:h<.217?0x597c48:h<.328?0x415344:h<.396?0x837964:0xece7ce);
    tints.push(tint.r,tint.g,tint.b);
  }
  relief.setAttribute('color',new T.Float32BufferAttribute(tints,3));
  relief.computeVertexNormals();
  mesh(relief,new T.MeshLambertMaterial({vertexColors:true}),0,y,z);
  box(0,y+.018,z,4.159,.051,1.986,0x408ea3);
  for(const side of sides){
    box(0,y+.064,z+side*1.015,4.206,.132,.048,wood);
    box(side*2.083,y+.064,z,.048,.132,2.036,wood);
  }
  for(let j=0;j<41;j++){
    const x=1.946*sin(j*2.4),d=-.556+.238*cos(j*3.67),h=height(x,d);
    cyl(x,y+h+.045,z+d,.005,.048,.155,j%2?0x354e30:0x4d7038,6);
  }
  for(const x of [-1.25,.815]){
    const b=z+river(x);
    box(x,y+.115,b,.128,.028,.753,wood);
    for(const s of sides)box(x,y+.069,b+.141*s,.105,.122,.043,0x98846f);
  }
  for(const x of [-1.707,-.942,-.724,.213,1.163,1.437]){
    const d=river(x)+.502,h=height(x,d);
    box(x,y+h+.057,z+d,.153,.147,.177,ivory);
    cyl(x,y+h+.165,z+d,.021,.148,.113,0x9e4930,4,0,PI/4);
  }
  cyl(-.32,y+.149,z+.48,.125,.135,.187,ivory,14);
  ball(-.32,y+.236,z+.48,.135,.124,.135,teal,12);
  cyl(-.32,y+.373,z+.48,.012,.026,.073,gold,8);
}
