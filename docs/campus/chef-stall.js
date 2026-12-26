import {orchard} from './orchard.js';
import {paintContext,paintedTexture} from './surface-texture.js';

// A settled arrangement inside the curved bowl. Offsets from its foot
// and equatorial radii are in mm, followed by tilt and yaw in radians.
export const bowlFruit=[
  ['orange',-2,110,9,69,2.47,-1.06],
  ['lemon',93,117,-83,58,2.02,-2.88],
  ['orange',-139,125,-19,69,-2.47,0.6],
  ['lime',142,118,69,55,0.19,-0.51],
  ['lemon',-59,117,-121,58,-1.03,0.77],
  ['orange',-94,127,116,70,-0.39,1.48],
  ['lemon',200,170,-22,59,0.11,0.5],
  ['orange',-22,232,-60,71,0.91,3.08],
  ['lemon',36,119,139,58,2.01,-0.55],
  ['orange',33,171,-192,68,2.36,2.03],
  ['lemon',-195,203,76,59,-2.8,1.37],
  ['lime',89,208,11,56,2.0,0.99],
  ['lemon',-99,228,-185,58,1.31,0.26],
  ['orange',-27,216,207,71,-2.36,2.88],
  ['lemon',52,328,20,58,-0.61,-1.78],
  ['lemon',-155,257,-51,62,1.37,3.11],
  ['lemon',137,207,150,59,-1.54,1.08],
  ['orange',156,216,-140,70,0.62,1.37],
  ['lemon',-21,229,74,60,-0.95,1.35]
];

// The counter faces +X. Keep the service grouped so distant views can skip it.
export function chefStall(k,rand){
  const {THREE:T,scene,tick,camera}=k;
  const {PI,sin,cos}=Math,group=new T.Group(),batches=new Map(),shapes=new Map();
  group.name='Riverside tea service';
  scene.add(group);
  tick(()=>{group.visible=Math.hypot(camera.position.x+16,camera.position.z-29)<38});
  function place(key,build,mat,x,y,z,rx=0,ry=0,rz=0,scale=1){
    if(!shapes.has(key))shapes.set(key,build());
    const geo=shapes.get(key),id=geo.id+'/'+mat.id;
    if(!batches.has(id))batches.set(id,{geo,mat,list:[]});
    const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ'));
    m.scale(new T.Vector3(scale,scale,scale)).setPosition(x,y,z);
    batches.get(id).list.push(m);
  }
  function turn(mat,x,y,z,profile,n=40,scale=1){
    place('lathe'+n+':'+profile,()=>new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n),mat,x,y,z,0,0,0,scale);
  }
  function ring(mat,x,y,z,r,t){
    place('rim'+[r,t],()=>new T.TorusGeometry(r,t,6,36),mat,x,y,z,PI/2);
  }
  function bend(mat,x,y,z,points,r){
    place('pipe'+[points,r],()=>new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),16,r,8),mat,x,y,z);
  }
  function paint(draw){
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=256;
    draw(paintContext(canvas));
    const map=paintedTexture(canvas,4);
    map.colorSpace=T.SRGBColorSpace;
    return map;
  }
  // Reflect the bright open sides, dark uprights and warm canopy in turned metal.
  const shade=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:paint(c=>{
    const fade=c.createRadialGradient(128,128,0,128,128,128);
    fade.addColorStop(0,"#210e04e0");fade.addColorStop(.55,"#210e0470");fade.addColorStop(1,"#210e0400");
    c.fillStyle=fade;c.fillRect(0,0,256,256);
  })});
  for(const [u,h,v,size] of [[-15.24,1.034,28.53,.51],[-15.17,1.019,29.748,.61],
    ...[27.22,27.72,30.65].map(v=>[-15.29,v===27.22?1.019:1.034,v,.46]),
    ...[28.12,28.94,29.24,30.23].map(v=>[-15.05,1.0185,v,.3])]){
    place("shadow",()=>new T.PlaneGeometry(),shade,u,h,v,-PI/2,0,0,size);
  }
  const polish=paint(c=>{
    for(let y=0;y<256;y++){
      const v=(y-128)/128;
      for(let x=0;x<256;x++){
        const u=(x-128)/128,w=Math.sqrt(Math.max(0,1-u*u-v*v));
        const a=Math.atan2(2*u*w,2*w*w-1),h=2*v*w;
        const flare=(d,s)=>Math.exp(-d*d/s);
        const light=.34+.12*cos(a*3+h)+.31*flare(h+.45,.12)
          +.94*flare(a+.83+h*.13,.08)+.72*flare(a-1.36,.042)+.28*flare(h-.35,.026)
          +.56*flare(a-.48,.001)+.48*flare(h+.85,.012)+.012*sin(y*3);
        c.fillStyle='rgb('+[255,246,230].map(k=>Math.round(k*light)).join(',')+')';
        c.fillRect(x,y,1,1);
      }
    }
  });
  const metal=color=>new T.MeshMatcapMaterial({color,matcap:polish});
  const brass=metal(0xffce74),copper=metal(0xff945c),black=metal(0x513227);
  const gloss=(color,options={})=>new T.MeshPhongMaterial({color,shininess:68,specular:0xffefd6,...options});
  const china=gloss(0xfff7de),jade=gloss(0x095449),tea=gloss(0x863617);
  const glass=new T.MeshMatcapMaterial({matcap:polish,transparent:true,opacity:.32,depthWrite:false});
  function tap(x,y,z){
    bend(brass,x,y,z,[[0,0,0],[.062,0,0],[.099,-.006,0],[.1,-.055,0]],.014);
    turn(brass,x+.1,y,z,[[.019,-.06],[.019,-.049],[.016,-.044],[.023,-.012],[.023,.023],[.027,.026],[.025,.035],[.009,.038],[.009,.063]],24);
    turn(black,x+.1,y,z,[[0,.056],[.02,.058],[.024,.073],[.019,.085],[0,.089]],24);
    ring(brass,x+.1,y-.06,z,.017,.003);
  }
  const x=-15.24,z=28.53,y=1.033;
  turn(copper,x,y,z,[[0,0],[.175,0],[.18,.014],[.171,.029],[.128,.043],[.105,.064],[.08,.11],[.084,.15],[.122,.168],[.17,.2],[.209,.248],[.222,.301],[.222,.38],[.213,.44],[.196,.481],[.163,.506],[.148,.525],[.15,.551],[.17,.561],[.164,.574],[.131,.58],[.106,.604],[.067,.617],[0,.62]],72);
  for(const [h,r,t] of [[.018,.178,.006],[.064,.105,.006],[.143,.085,.009],[.304,.222,.005],[.378,.222,.005],[.526,.15,.006],[.56,.17,.007],[.618,.051,.006]])ring(brass,x,y+h,z,r,t);
  turn(black,x,y,z,[[0,.617],[.031,.62],[.019,.645],[.036,.66],[.039,.679],[.029,.698],[0,.705]]);
  for(const s of [-1,1]){
    bend(brass,x,y,z,[[0,.446,.2*s],[0,.48,.295*s],[0,.41,.322*s],[0,.321,.284*s],[0,.299,.215*s]],.013);
  }
  for(let i=0;i<36;i++){
    const a=i*PI/18;
    place('stud',()=>new T.SphereGeometry(.008,8,6),brass,x+.222*cos(a),y+.34,z+.222*sin(a));
  }
  tap(x+.208,y+.266,z);
  for(const v of [28.12,28.94,29.24,30.23]){
    const u=-15.05,h=1.019;
    turn(china,u,h,v,[[0,0],[.062,0],[.11,.013],[.117,.023],[.11,.024],[.069,.014],[0,.014]]);
    ring(brass,u,h+.023,v,.112,.002);
    turn(china,u,h,v,[[0,.014],[.042,.014],[.043,.025],[.058,.038],[.068,.059],[.073,.108],[.068,.109],[.062,.067],[.046,.038],[0,.032]]);
    ring(brass,u,h+.109,v,.071,.002);
    ring(jade,u,h+.095,v,.072,.003);
    bend(china,u,h,v,[[0,.089,.069],[0,.096,.098],[0,.074,.109],[0,.049,.092],[0,.042,.058]],.007);
    turn(tea,u,h,v,[[.066,.087],[0,.087]]);
  }
  const fruit=orchard(k);
  function produce(name,x,y,z,r,tilt,yaw){
    const [geometry,material]=fruit.model(name);
    place(name,()=>geometry,material,x,y,z,tilt,yaw,0,r);
  }
  const drinks=[0xf0b838,0xff8416,0xffce57].map(color=>gloss(color,{transparent:true,opacity:.85,depthWrite:false}));
  [27.22,27.72,30.65].forEach((v,i)=>{
    const u=-15.29,h=v===27.22?1.018:y;
    turn(jade,u,h,v,[[0,0],[.167,0],[.17,.022],[.133,.046],[.127,.078],[.163,.099],[.16,.115],[0,.115]]);
    for(const a of [.014,.102,.495])ring(brass,u,h+a,v,.166,.006);
    turn(glass,u,h,v,[[.14,.109],[.161,.126],[.161,.45],[.152,.477],[.147,.495]],48);
    const level=.433-.028*i;
    turn(drinks[i],u,h,v,[[.15,.112],[.154,.13],[.154,level],[0,level]],48);
    for(let j=0;j<3;j++){
      const a=(j%2?.42:-.39)+i*.06;
      produce(i===1?'orangeWheel':'lemonWheel',u+.14*cos(a),h+.183+j*.087,v+.14*sin(a),.049,PI/2,PI/2-a);
    }
    turn(copper,u,h,v,[[.164,.486],[.172,.5],[.165,.515],[.125,.522],[.093,.547],[.042,.56],[0,.56]]);
    turn(black,u,h,v,[[0,.56],[.026,.56],[.016,.578],[.031,.592],[.026,.612],[0,.619]]);
    tap(u+.148,h+.154,v);
  });
  const bowl=-15.17,fruitZ=29.748;
  turn(jade,bowl,1.018,fruitZ,[[0,0],[.128,0],[.134,.022],[.206,.049],[.263,.104],[.29,.17],[.295,.195],[.278,.195],[.25,.12],[.18,.059],[0,.038]],56);
  ring(brass,bowl,1.213,fruitZ,.287,.009);
  ring(brass,bowl,1.182,fruitZ,.288,.003);
  const pile=bowlFruit;
  // Bake soft contact shading between neighbours once, in bowl coordinates.
  // Share a single draw and keep the orchard originals clean for other stalls.
  const positions=[],colors=[],normals=[],uv=[],indices=[];
  const delta=new T.Vector3(),point=new T.Vector3(),normal=new T.Vector3();
  for(const item of pile){
    const [kind,x,y,z,r,tilt,yaw]=item;
    const geo=fruit.model(kind)[0],attrs=geo.attributes,base=positions.length/3;
    const rotation=new T.Quaternion().setFromEuler(new T.Euler(tilt,yaw,0,'YXZ')),center=new T.Vector3(x,y,z);
    for(let i=0;i<attrs.position.count;i++){
      point.fromBufferAttribute(attrs.position,i).applyQuaternion(rotation).multiplyScalar(r).add(center);
      normal.fromBufferAttribute(attrs.normal,i).applyQuaternion(rotation);
      let shade=Math.min(1,point.y/240);
      for(const other of pile){
        if(other===item)continue;
        delta.set(other[1],other[2],other[3]).sub(point);
        const coverage=Math.min(1,other[4]**2/delta.lengthSq());
        shade*=1-.81*coverage**2*Math.max(0,normal.dot(delta.normalize()));
      }
      positions.push(point.x/1000,point.y/1000,point.z/1000);
      normals.push(normal.x,normal.y,normal.z);
      colors.push(attrs.color.getX(i)*shade,attrs.color.getY(i)*shade,attrs.color.getZ(i)*shade);
      uv.push(attrs.uv.getX(i),attrs.uv.getY(i));
    }
    for(const index of geo.index.array)indices.push(base+index);
  }
  const geometry=new T.BufferGeometry();
  for(const [name,data] of Object.entries({position:positions,color:colors,normal:normals,uv})){
    geometry.setAttribute(name,new T.Float32BufferAttribute(data,name==='uv'?2:3));
  }
  geometry.setIndex(indices);
  const arrangement=new T.Mesh(geometry,fruit.material);
  arrangement.name='Chef’s citrus bowl';
  arrangement.position.set(bowl,1.018,fruitZ);
  arrangement.rotation.y=1.06;
  group.add(arrangement);
  // Attach leaves to the calyx of the uppermost lemon.
  const [,dx,dy,dz,r,tilt,yaw]=pile.reduce((a,b)=>a[2]>b[2]?a:b);
  const stem=new T.Vector3(0,r*1.3,0).applyEuler(new T.Euler(tilt,yaw,0,'YXZ'))
    .add(new T.Vector3(dx,dy,dz)).multiplyScalar(.001);
  for(const a of [-.64,-1.56]){
    const leaf=new T.Mesh(...fruit.model('leaf'));
    leaf.position.copy(stem);leaf.scale.setScalar(.102);
    leaf.rotation.set(.18,a,-.12,'YXZ');arrangement.add(leaf);
  }
  const syrups=[0x124336,0x632519,0x9c4f16,0x345723].map(color=>gloss(color));
  const labels=['MINT','HIBISCUS','HONEY','LIME'].map(name=>gloss(0xffffff,{map:paint(c=>{
    c.fillStyle='#ffe8bb';c.fillRect(0,0,256,256);
    c.strokeStyle='#a46728';c.lineWidth=7;c.strokeRect(6,6,244,244);
    c.fillStyle='#113e36';c.textAlign='center';c.font='bold 44px Georgia';
    c.fillText(name,128,150,218);c.font='bold 24px Georgia';c.fillText('SIP',128,79);c.fillText('SYRUP',128,205);
  })}));
  for(let a=0;a<3;a++)for(let i=0;i<14;i++){
    const u=-19.46,h=.95+a*.55,v=27.28+i*.263,j=(a+i)%4,size=.26+rand()*.2;
    turn(syrups[j],u,h,v,[[0,0],[.138,0],[.15,.026],[.15,.58],[.143,.64],[.077,.728],[.059,.78],[.059,.94],[0,.94]],16,size);
    turn(brass,u,h,v,[[.067,.88],[.068,.986],[.059,1],[0,1]],16,size);
    place('label',()=>new T.CylinderGeometry(.152,.152,.32,10,1,true,-1,2),labels[j],u,h+.337*size,v,0,PI/2,0,size);
  }
  for(const {geo,mat,list} of batches.values()){
    const part=new T.InstancedMesh(geo,mat,list.length);
    list.forEach((m,i)=>part.setMatrixAt(i,m));
    if(mat===glass)part.renderOrder=2;
    group.add(part);
  }
}
