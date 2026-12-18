import {paintContext,paintedTexture} from './surface-texture.js';

// The counter faces +X. Keep the service grouped so distant views can skip it.
export function chefStall({THREE:T,scene,tick,camera},rand){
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
  const zest=paint(c=>{
    c.translate(128,128);
    c.fillStyle='#ffad18';c.fillRect(-128,-128,256,256);
    c.fillStyle='#fff3c1';c.beginPath();c.arc(0,0,119,0,2*PI);c.fill();
    for(let i=0;i<10;i++){
      c.rotate(PI/5);
      for(let j=0;j<42;j++){
        c.fillStyle=['#ffb31c','#ffcc37','#ff9915','#ffcf56'][(i*7+j*13+Math.floor(j/3))%4];
        c.beginPath();c.arc(0,0,109+3*sin(j),.018+j*.014,.036+j*.014);
        c.lineTo(8,2);c.fill();
      }
    }
  });
  const wheel=gloss(0xffffff,{map:zest});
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
      place('slice',()=>new T.CircleGeometry(.051,28),wheel,u+.155*cos(a),h+.183+j*.087,v+.155*sin(a),0,PI/2-a,j);
    }
    turn(copper,u,h,v,[[.164,.486],[.172,.5],[.165,.515],[.125,.522],[.093,.547],[.042,.56],[0,.56]]);
    turn(black,u,h,v,[[0,.56],[.026,.56],[.016,.578],[.031,.592],[.026,.612],[0,.619]]);
    tap(u+.148,h+.154,v);
  });
  const bowl=-15.17,fruitZ=29.748;
  turn(jade,bowl,1.018,fruitZ,[[0,0],[.128,0],[.134,.022],[.206,.049],[.263,.104],[.29,.17],[.295,.195],[.278,.195],[.25,.12],[.18,.059],[0,.038]],56);
  ring(brass,bowl,1.213,fruitZ,.287,.009);
  ring(brass,bowl,1.182,fruitZ,.288,.003);
  const rind=paint(c=>{
    c.fillStyle='#ffca23';c.fillRect(0,0,256,256);
    for(let i=0;i<11000;i++){
      c.fillStyle=i%2?'#fffbad80':'#b8670860';
      c.fillRect((i*123.31)%256,128+128*sin(i*34.26),1.4,1.4);
    }
  });
  const lemon=gloss(0xffffff,{map:rind,bumpMap:rind,bumpScale:.0009,specular:0x765527});
  const orange=gloss(0xffab58,{map:rind,bumpMap:rind,bumpScale:.0009});
  for(let i=0;i<16;i++){
    const a=i*2.4,r=.211*Math.sqrt(i/16);
    place('fruit',()=>new T.SphereGeometry(.069,20,14).scale(1.22,1,1),i%4?lemon:orange,
      bowl+sin(a)*r,1.345-r*.68,fruitZ+cos(a)*r,a,a,.35*sin(i));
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
