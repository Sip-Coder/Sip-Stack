// Riverside teaching kitchen, dining terrace and the hillside viaduct.
export function quay(k) {
  const {THREE:T, box, cyl, ball, rod, mesh, block} = k;
  const pi = Math.PI, {sin,cos} = Math;
  const wood=0x844125, oak=0xb76a37, dark=0x4f281e, iron=0x263532, teal=0x14625a;
  const cream=0xffebbb, gold=0xe9ac48, copper=0xc4763c, rose=0xad3942;
  const fire=new T.MeshBasicMaterial({color:0xffdf92});
  const porcelain=new T.MeshStandardMaterial({color:0xfff3cc,roughness:.28});
  let seed=617;
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}

  // Warm sign writing, glass and brass at dusk. Only a single draw is needed
  // for the halos; the depth test still lets the architecture occlude them.
  const brass=new T.MeshPhongMaterial({color:0xe9ab52,specular:0xffe6ab,shininess:31,emissive:0xff9950});
  const pin=new T.MeshBasicMaterial({color:0xffdb84});
  const lights=[],sizes=[];
  function glow(x,y,z,diameter,strength=.56,offset=.093){
    lights.push(x,y,z);sizes.push(diameter,strength,offset);
  }
  function lightQuay(){
    const g=new T.BufferGeometry();
    // Market pendants register during scene construction, before the first
    // frame. Freeze the shared halo buffer once all stalls have been built.
    k.quayGlow=glow;
    const mat=new T.ShaderMaterial({
      transparent:true,blending:T.AdditiveBlending,depthWrite:false,
      vertexShader:`
        attribute vec3 size;
        varying float power;
        void main(){
          vec4 p=modelViewMatrix*vec4(position,1.);
          float d=-p.z;
          power=size.y*smoothstep(.08,.87,d)*(1.-smoothstep(75.,150.,d));
          p.z+=min(size.z,d*.1);
          gl_Position=projectionMatrix*p;
          gl_PointSize=clamp(size.x*436.*projectionMatrix[1][1]/max(d,.12),1.,256.);
        }`,
      fragmentShader:`
        varying float power;
        void main(){
          float r=2.*length(gl_PointCoord-.5);
          float halo=max(0.,1.-r);
          gl_FragColor=vec4(1.,.55,.13,power*(halo*halo*halo+.23*pow(halo,12.)));
        }`
    });
    const wash=new T.Points(g,mat);
    wash.name='Sunset Terrace lanterns';
    k.scene.add(wash);
    for(const m of [plaque,cafe,panes,dome,clerestory,planks])m.emissiveMap=m.map;
    let last;
    k.tick(()=>{
      if(last===undefined){
        g.setAttribute('position',new T.Float32BufferAttribute(lights,3));
        g.setAttribute('size',new T.Float32BufferAttribute(sizes,3));
        g.computeBoundingSphere();
      }
      const dusk=!!k.twilight;
      if(dusk===last)return;
      last=dusk;wash.visible=dusk;
      pin.color.set(dusk?0xffefb4:0xd5a764);
      brass.emissiveIntensity=dusk ? .41 : .024;
      for(const [m,color,lit,day] of [
        [panes,0xffcc88,1.44,.17],[clerestory,0xffcc7e,1.14,.21],
        [dome,0x7ddfff,.51,.13],[plaque,0xffdd9d,.57,.135],
        [cafe,0xffd796,.87,.16],[planks,0xffba62,.26,.029],
        [glaze,0xca6b27,.36,0]
      ]){
        m.emissive.set(color);m.emissiveIntensity=dusk?lit:day;
      }
    });
  }

  const planes=new Map();
  function plane(w,h) {
    const key=w+'/'+h;
    if(!planes.has(key)) planes.set(key,new T.PlaneGeometry(w,h));
    return planes.get(key);
  }

  // The boards and hand-painted signs are made locally, including their lettering.
  function painted(w,h,paint) {
    const canvas=document.createElement('canvas');
    canvas.width=w; canvas.height=h;
    paint(canvas.getContext('2d'),w,h);
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace; map.anisotropy=4;
    return new T.MeshStandardMaterial({map,roughness:.9,side:T.DoubleSide});
  }
  function board(c,w,h,color) {
    c.fillStyle=color; c.fillRect(0,0,w,h);
    for(let i=0;i<700;i++){
      const x=rand()*1.4*w-.4*w, y=rand()*h;
      c.fillStyle=rand()>.5?'rgba(89,31,4,.062)':'rgba(255,228,140,.12)';
      c.fillRect(x,y,rand()*.56*w,rand()*3);
    }
  }
  const planks=painted(256,128,(c,w,h)=>board(c,w,h,'#a6582c'));
  const plaque=painted(1024,396,(c,w,h)=>{
    board(c,w,h,'#f5d597');
    const green='#14453a';
    for(const [b,color,width] of [[12,'#743719',19],[26,'#995625',3],[34,'#9b642b',4]]){
      c.beginPath(); c.roundRect(b,b,w-2*b,h-2*b,44-b/2);
      c.strokeStyle=color; c.lineWidth=width; c.stroke();
    }
    c.fillStyle=green; c.strokeStyle=green;
    c.textAlign='center'; c.font='bold italic 147px Georgia,serif';
    c.fillText('Sip Equip',512,253,641);
    c.font='bold 28px Georgia,serif'; c.fillText('C I T R U S    ·    S P R I T Z',512,318);
    c.lineWidth=7; c.beginPath(); c.moveTo(471,81); c.quadraticCurveTo(507,164,546,81);
    c.closePath(); c.stroke();
    c.beginPath(); c.arc(550,94,13,-2,2); c.stroke();
    c.fillRect(463,126,96,5);
    c.beginPath(); c.moveTo(510,72); c.bezierCurveTo(535,58,491,60,520,43); c.stroke();
    for(const side of [-1,1]){
      c.save(); c.translate(512+side*377,199); c.scale(side,1);
      c.lineWidth=5; c.beginPath(); c.moveTo(-54,108); c.bezierCurveTo(58,63,-54,-63,49,-118); c.stroke();
      for(let i=0;i<7;i++){
        c.fillStyle=['#3f722e','#72852b','#265539'][i%3];
        const s=i%2?1:-1;
        c.beginPath(); c.ellipse(20*s+(i<3?16:-12),-81+i*29,36,12,-s*.69,0,pi*2); c.fill();
      }
      for(const [x,y] of [[9,57],[-24,-31]]){
        c.fillStyle='#ed9d10'; c.strokeStyle='#9b6819'; c.lineWidth=3;
        c.beginPath(); c.ellipse(x,y,30,40,-.7,0,pi*2); c.fill(); c.stroke();
        c.fillStyle='#ffcf40'; c.beginPath(); c.ellipse(x-6,y-7,19,27,-.7,0,pi*2); c.fill();
      }
      c.restore();
    }
  });
  function lantern(x,y,z,s=1) {
    glow(x,y,z,1.49*s,.72,.145*s);
    cyl(x,y,z,.105*s,.084*s,.24*s,fire,6);
    cyl(x,y+.166*s,z,.021*s,.14*s,.093*s,iron,6);
    for(const dy of [-.12,.12])cyl(x,y+dy*s,z,.113*s,.113*s,.024*s,brass,6);
    ball(x,y+.219*s,z,.026*s,.04*s,.026*s,gold);
    for(let j=0;j<6;j++){
      const a=j*pi/3;
      rod([x+.085*s*sin(a),y-.12*s,z+.085*s*cos(a)],[x+.106*s*sin(a),y+.12*s,z+.106*s*cos(a)],.008*s,iron,4);
    }
  }

  // Small leaf and petal fans are baked as a single colour mesh. Variations
  // in tilt and the folded midribs catch light at walking distance.
  const foliage=[], petalColors=[], leaves=[0x396124,0x6d8e21,0x889934,0x3d7226,0x688432];
  const scratch=new T.Color();
  function petal(x,y,z,r,len,a,slope,color) {
    const dx=cos(a), dz=sin(a), sideX=-dz*r, sideZ=dx*r;
    const root=[x,y,z], tip=[x+len*dx,y+len*slope,z+len*dz];
    const mid=[x+len*dx*.51,y+len*(slope*.51+.165),z+len*dz*.51];
    for(const s of [-1,1]){
      const edge=[mid[0]+sideX*s,mid[1]-r*.31,mid[2]+sideZ*s];
      if(s===1)foliage.push(...root,...edge,...mid,...mid,...edge,...tip);
      else foliage.push(...root,...mid,...edge,...mid,...tip,...edge);
      scratch.set(color).multiplyScalar(.8+rand()*.33);
      for(let j=0;j<6;j++)petalColors.push(scratch.r,scratch.g,scratch.b);
    }
  }
  function flower(x,y,z,r,color){
    for(let j=0;j<6;j++)petal(x,y,z,r*.52,r,j*pi/3,.23+.31*rand(),color);
    for(let j=0;j<3;j++)petal(x,y,z,r*.32,r*.57,j*2.1,.54+rand()*.39,cream);
  }
  function leavesAt(x,y,z,r,n) {
    for(let i=0;i<n;i++)petal(x,y,z,r*(.24+rand()*.22),r*(.8+.49*rand()),rand()*2*pi,rand()*1.32-.95,leaves[i%5]);
  }
  function addVine(x,y,z,count){
    let bx=x,by=y,bz=z;
    for(let i=0;i<count;i++){
      const u=x+.115*sin(i*.98),v=z+.084*cos(i*.75);
      y-=.11;
      rod([bx,by,bz],[u,y,v],.015,0x547328,5);
      leavesAt(u,y,v,.153,6);
      if(i%2===1)flower(u+.09,y+.048,v+.05,.084,i%3?0x9672d6:0xd0acfa);
      bx=u;by=y;bz=v;
    }
  }
  // A vine trained along the kiosk's porch ties its sign to the river walk.
  box(-13.62,3.19,30.94,3.4,.099,.115,wood);
  rod([-15.14,2.37,31.06],[-14.05,3.2,30.94],.053,wood);
  for(let i=0;i<26;i++){
    const x=-15.3+i*.132;
    leavesAt(x,3.2+sin(i*.29)*.047,30.94,.204,13);
    if(i%4===1)addVine(x,3.15,30.95,3+Math.floor(rand()*4));
    if(i===8||i===15||i===24){
      const h=2.961-rand()*.12;
      rod([x,3.162,31.1],[x,h,31.125],.011,0x477231,5);
      for(let j=0;j<16;j++){
        const u=.095*(1-j/18);
        ball(x+sin(j*2.4)*u,h-.019*j,31.126+cos(j*2.4)*u,.052,.054,.052,
          [0x793878,0x583670,0x582f69,0x87518d][j%4],6);
      }
    }
  }
  for(const z of [26.95,31.085]) {
    addVine(-15.07,2.9,z,14);
    for(let i=0;i<6;i++)leavesAt(-15.18,.899,z+sin(i*2.6)*.2,.147,7);
  }
  for(let i=0;i<9;i++)leavesAt(-15.63+i*.214,3.364,27.33,.158,8);
  for(let i=0;i<4;i++){
    const z=29.57+i*.105;
    leavesAt(-15.20,1.389,z,.061,2);
  }
  for(let i=0;i<18;i++){
    const a=i*2*pi/18;
    petal(-15.23+.208*cos(a),1.41,28.53+.208*sin(a),.017,.014,a,-3.11,0xffdc65);
  }

  function bouquet(x,y,z,r=1){
    if(y===0)block(x,z,.41*r,.41*r);
    cyl(x,y+.165*r,z,.20*r,.13*r,.33*r,wood);
    cyl(x,y+.31*r,z,.223*r,.223*r,.07*r,oak);
    for(let j=0;j<8;j++){
      const a=j*2.4;
      const u=x+.18*r*cos(a),v=z+.18*r*sin(a);
      ball(u,y+.388*r,v,.13*r,.122*r,.13*r,[0x63882b,0x36642e,0x8f982c][j%3],6);
      const color=[0xce5294,0x9c74c6,0xffe6bf,0xff949c,0xffcf50][j%5];
      const h=y+(.466+rand()*.09)*r;
      leavesAt(u,h-.074*r,v,.128*r,10);
      for(let j=0;j<4;j++){
        const th=j*2.4;
        flower(u+.078*r*sin(th),h+.038*r*sin(j*1.4),v+.078*r*cos(th),.067*r,color);
      }
    }
  }
  const cupHandle=new T.TorusGeometry(.032,.009,5,9);
  function teacup(x,y,z) {
    cyl(x,y+.01,z,.107,.09,.02,porcelain);
    cyl(x,y+.067,z,.075,.044,.105,porcelain);
    cyl(x,y+.12,z,.074,.074,.008,gold);
    cyl(x,y+.125,z,.066,.066,.003,dark);
    mesh(cupHandle,porcelain,x,y+.075,z+.074,pi/2);
  }
  function bottle(x,y,z,c,h=.29) {
    const r=h*.15;
    cyl(x,y+.33*h,z,r,r,h*.66,c,8);
    cyl(x,y+.72*h,z,r*.43,r,h*.12,c,8);
    cyl(x,y+.87*h,z,r*.43,r*.43,h*.18,c,8);
    cyl(x,y+.96*h,z,r*.52,r*.52,h*.09,oak,8);
    cyl(x,y+.33*h,z,r*1.02,r*1.02,h*.25,cream,8);
  }
  function stripedRoof(x,y,z,width,slope,depth,angle,n,color) {
    const w=width/n;
    for(let i=0;i<n;i++){
      const a=x-width/2+w*(i+.5), c=i%2?cream:color;
      box(a,y,z,w+.004,.066,depth,c,0,angle);
      // Scalloped valance along the low edge of each awning.
      const end=z+Math.sign(angle)*depth*.5*cos(angle);
      box(a,y-slope-.08,end,w,.18,.053,c);
      ball(a,y-slope-.16,end,w*.5,.105,.03,c,12);
    }
    rod([x-width*.5,y-slope-.036,z+Math.sign(angle)*depth*.5*cos(angle)],
        [x+width*.5,y-slope-.036,z+Math.sign(angle)*depth*.5*cos(angle)],.055,dark);
  }

  // Kiosk. Leave the centre behind the service counter clear for the chef.
  box(-17.5,.1,29,5,.2,4.45,dark);
  for(let j=0;j<14;j++)box(-17.5,.212,26.92+j*.32,4.98,.034,.31,planks);
  for(const x of [-19.8,-15.2])for(const z of [26.95,31.05]){
    box(x,1.54,z,.159,2.97,.159,wood);
    for(const y of [.35,1,2.68])box(x,y,z,.196,.091,.196,gold);
    rod([x,2.33,z],[x,2.99,z+(z<29?.65:-.65)],.066,oak);
  }
  for(const x of [-19.9,-15.1])box(x,3,29,.18,.16,4.53,dark);
  for(const z of [26.95,31.05])box(-17.5,3,z,5,.16,.2,wood);
  box(-19.92,1.6,29,.13,3.1,4.37,planks);
  for(let a=0;a<3;a++){
    const y=.91+a*.55;
    box(-19.58,y,29,.6,.08,4.35,oak);
    box(-19.279,y-.011,29,.028,.017,4.35,pin);
    for(const v of [27.68,29,30.32])glow(-19.26,y+.205,v,1.67,.29);
    for(let i=0;i<14;i++)bottle(-19.46,y+.04,27.28+i*.263,[teal,wood,0x9a6933,0x487f55][(a+i)%4],.26+rand()*.20);
  }
  for(const z of [27.87,30.13]){
    lantern(-18.64,2.537,z,1.26);
    rod([-18.64,2.78,z],[-18.64,3.46,z],.016,brass);
  }
  for(let j=0;j<19;j++){
    box(-15.21,.527,27.029+j*.218,.55,.896,.209,j%3===0?wood:planks);
  }
  box(-15.25,.96,29,.862,.115,4.39,planks);
  for(const z of [26.96,31.04]){
    box(-17.5,.6,z,4.5,.75,.22,wood);
    box(-17.5,.965,z,4.75,.11,.50,planks);
  }
  for(const y of [.24,.874])box(-14.922,y,29,.053,.086,4.34,oak);
  for(const z of [27.5,28.6,30.61]){
    box(-15.18,1.024,z,.741,.016,.52,cream);
    box(-14.798,.8,z,.031,.461,.52,cream);
    for(const dz of [-.211,.211])box(-14.779,.8,z+dz,.013,.46,.031,rose);
  }
  // A lit edge beneath the hand-planed counter and small café lights.
  box(-14.814,.912,29,.031,.028,4.35,brass);
  for(let i=0;i<17;i++){
    const z=26.921+i*.26;
    ball(-14.74,2.935,z,.041,.055,.041,pin,6);
    glow(-14.74,2.935,z,.484,.45);
  }
  const awning=Math.atan(.9/2.52);
  for(const side of [-1,1]){
    stripedRoof(-17.5,3.47,29+side*1.26,5.83,.45,Math.hypot(2.52,.9),side*awning,15,teal);
    for(const x of [-14.615,-20.385]){
      rod([x,3.91,29],[x,3,29+side*2.52],.061,wood);
      rod([x,2.99,29],[x,2.99,29+side*2.52],.048,wood);
    }
  }
  box(-17.5,3.95,29,5.94,.121,.13,gold);
  // Gable infill and radial boarding over the serving side.
  const gable=new T.Shape();
  gable.moveTo(-2.47,0);gable.lineTo(0,.86);gable.lineTo(2.47,0);gable.closePath();
  for(const x of [-19.93,-15.086])mesh(new T.ShapeGeometry(gable),planks,x,3,29,pi/2);
  for(const z of [-1.7,-1.08,-.54,0,.54,1.08,1.7])rod([-15.063,3,z+29],[-15.063,3.84-.341*Math.abs(z),z+29],.028,wood);
  for(const z of [27.131,29,30.42]){
    rod([-15.3,2.70,z],[-15.3,3.3,z],.016,iron);
    lantern(-15.3,2.45,z);
  }
  // Suspended painted timber sign, on a projecting bracket.
  const sign=[-14.732,2.397,27.47], yaw=.155;
  const [sx,sy,sz]=sign;
  box(sx,sy,sz,1.86,.78,.139,dark,yaw);
  for(const side of [-1,1]){
    const p=side*.074;
    mesh(plane(1.82,.752),plaque,sx+sin(yaw)*p,sy,sz+cos(yaw)*p,yaw+(side<0?pi:0));
    const dx=side*.66;
    rod([sx+dx*cos(yaw),sy+.37,sz-dx*sin(yaw)],[sx+dx*cos(yaw),3.34,sz-dx*sin(yaw)],.024,iron);
  }
  box(sx,3.33,sz,2.10,.116,.1,wood,yaw);
  rod([-15.2,2.51,26.95],[-14.37,3.33,27.404],.049,wood);
  ball(-13.69,3.33,27.31,.096,.096,.096,gold);
  for(const side of [-1,1]){
    const dx=side*.805;
    ball(sx+dx*cos(yaw),sy+.232,sz-dx*sin(yaw)+.079,.032,.032,.032,brass);
  }
  // Copper urn, tea service and cut citrus.
  const urnX=-15.24, urnZ=28.53;
  const glaze=new T.MeshPhongMaterial({color:0xbe713f,specular:0xffe486,shininess:21});
  cyl(urnX,1.067,urnZ,.129,.203,.085,copper);
  cyl(urnX,1.153,urnZ,.104,.095,.132,gold);
  ball(urnX,1.397,urnZ,.222,.227,.222,glaze,16);
  cyl(urnX,1.584,urnZ,.151,.143,.086,gold);
  ball(urnX,1.643,urnZ,.046,.052,.046,dark);
  for(const s of [-1,1]) mesh(new T.TorusGeometry(.079,.014,5,11),gold,urnX,1.44,urnZ+s*.21,pi/2);
  rod([urnX,1.327,urnZ],[urnX+.292,1.327,urnZ],.026,gold);
  rod([urnX+.292,1.282,urnZ],[urnX+.292,1.394,urnZ],.021,gold);
  for(const z of [27.22,27.72,30.65]){
    const x=-15.29;
    cyl(x,1.258,z,.152,.152,.412,z===27.72?0xff9b19:0xf6cf52,14);
    for(const y of [1.06,1.463])cyl(x,y,z,.16,.16,.019,cream,14);
    cyl(x,1.496,z,.056,.151,.053,glaze,14);
    ball(x,1.535,z,.033,.03,.033,wood);
    rod([x+.122,1.077,z+.098],[x+.122,1.427,z+.098],.008,cream,5);
    rod([x+.139,1.077,z+.084],[x+.139,1.427,z+.084],.003,cream,5);
    rod([x+.143,1.145,z],[x+.212,1.145,z],.019,gold);
    rod([x+.212,1.11,z],[x+.212,1.184,z],.014,gold);
    for(let j=0;j<3;j++){
      const y=1.142+j*.115, v=z+sin(j*3.9)*.05;
      cyl(x+.151,y,v,.057,.057,.012,cream,10,0,0,pi/2);
      cyl(x+.16,y,v,.05,.05,.009,0xffae16,10,0,0,pi/2);
    }
  }
  for(const z of [28.12,28.94,29.24,30.23])teacup(-15.05,1.03,z);
  cyl(-15.17,1.141,29.748,.294,.225,.212,oak,14);
  for(const y of [1.07,1.205])cyl(-15.17,y,29.748,.237+(y-1.07)*.4,.237+(y-1.07)*.4,.026,wood,14);
  for(let i=0;i<16;i++){
    const r=.205*Math.sqrt(i/16);
    ball(-15.17+sin(i*2.4)*r,1.35-r*.5,29.748+cos(i*2.4)*r,.067,.056,.073,i%4?0xffcc25:0xff9214);
  }
  for(const z of [26.95,31.05]){
    bouquet(-14.81,0,z,1.45);bouquet(-15.77,1.022,z,.82);
  }

  const greenLeaf=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  function flushFlowers() {
    const vines=new T.BufferGeometry();
    vines.setAttribute('position',new T.Float32BufferAttribute(foliage,3));
    vines.setAttribute('color',new T.Float32BufferAttribute(petalColors,3));
    vines.computeVertexNormals();
    const flowers=new T.Mesh(vines,greenLeaf);
    flowers.receiveShadow=true;
    k.scene.add(flowers);
    foliage.length=petalColors.length=0;
  }
  flushFlowers();

  // The Culture terrace faces back across the campus. The west end opens
  // onto a line of café tables along the water, clear of the service pass.
  const stucco=0xf1cd98, biscuit=0xc49368, tile=0x9f482d;
  const panes=painted(192,256,(ctx,w,h)=>{
    const sky=ctx.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#23474c'); sky.addColorStop(.44,'#77664d');
    sky.addColorStop(.7,'#f3b85f'); sky.addColorStop(1,'#774529');
    ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#fff2c0';
    ctx.beginPath();ctx.ellipse(96,152,20,25,0,0,pi*2);ctx.fill();
    ctx.fillRect(94,0,4,134);
    for(let i=0;i<5;i++){
      ctx.fillStyle=i%2?'#66402c':'#3a4e3c';
      const y=212+rand()*10;
      ctx.fillRect(i*40+6,y,21,48);
      ctx.fillRect(i*40+12,y-14,10,22);
    }
  });
  const cafe=painted(1024,128,(c,w,h)=>{
    board(c,w,h,'#153f37');
    c.strokeStyle='#eeb960';c.lineWidth=5;
    c.strokeRect(6,6,w-12,h-12);
    c.font='bold 68px Georgia,serif';c.textAlign='center';
    c.fillStyle='#fff1b9';c.fillText('T H E   S U N S E T   T E R R A C E',512,86,935);
  });
  box(30,3.4,39,26,6.8,10,stucco);
  for(const [y,h,s,c] of [[.26,.55,.26,biscuit],[.6,.17,.43,cream],[3.76,.26,.43,wood],[4,.15,.55,cream],[6.63,.23,.54,biscuit],[6.81,.16,.77,cream]]){
    box(30,y,39,26+s,h,10+s,c);
  }
  for(const s of [-1,1]){
    const pitch=Math.atan(2.7/5.65);
    box(30,8.16,39+s*2.825,27.2,.29,6.26,tile,0,s*pitch);
    for(let i=0;i<109;i++){
      const x=16.5+i*.25;
      rod([x,9.688,39],[x,6.984,39+s*5.645],.062,i%2?0xb95e3d:0xb4512c,6);
    }
    const endcap=new T.Shape();
    endcap.moveTo(-5,6.78);endcap.lineTo(0,9.38);endcap.lineTo(5,6.78);endcap.closePath();
    mesh(new T.ShapeGeometry(endcap),stucco,30+s*13,0,39,s*pi/2);
    for(const z of [37.9,39,40.1])box(30+s*13.04,7.47,z,.12,1.4,.16,wood);
    for(let j=0;j<22;j++){
      const z=34.06+.468*j;
      const y=6.74-.426*Math.abs(sin(j*pi/7));
      const x=30+13.25*s;
      if(j>0){
        const prev=6.74-.426*Math.abs(sin((j-1)*pi/7));
        rod([x,prev,z-.468],[x,y,z],.023,iron,4);
      }
      ball(x,y-.052,z,.065,.077,.066,pin,6);
      glow(x,y-.052,z,.887,.57);
    }
    for(let i=0;i<3;i++) {
      const z=35.9+i*3.1;
      box(30+s*13.039,2.038,z,.1,2.72,2.57,dark);
      mesh(plane(2.35,2.47),panes,30+s*13.11,2.08,z,s*pi/2);
      glow(30+s*13.29,2.03,z,3.39,.41);
      for(const dz of [-.595,0,.595])box(30+s*13.14,2.1,z+dz,.09,2.5,.058,gold);
      for(const y of [1.5,2.56])box(30+s*13.14,y,z,.091,.058,2.4,wood);
      box(30+s*13.16,4.98,z,.23,1.55,1.45,dark);
      mesh(plane(1.23,1.41),panes,30+s*13.28,4.98,z,s*pi/2);
    }
  }
  rod([16.22,9.675,39],[43.78,9.675,39],.17,0xc0653e,9);
  for(const x of [19.55,38.3]){
    box(x,8.99,40.67,.83,2.84,.86,biscuit);
    box(x,10.4,40.67,.96,.27,1.02,cream);
    cyl(x,10.79,40.67,.213,.29,.58,tile);
  }

  // A radial lantern above the ridge. Each rib follows the exact meridian
  // of the hammered copper skin, down to the flared water-shedding lip.
  const dome=painted(1024,512,(c,w,h)=>{
    const gradient=c.createLinearGradient(0,0,0,h);
    gradient.addColorStop(0,'#78c4ac');gradient.addColorStop(.31,'#47a799');
    gradient.addColorStop(.75,'#267f7d');gradient.addColorStop(1,'#226464');
    c.fillStyle=gradient;c.fillRect(0,0,w,h);
    for(let j=19;j>=0;j--){
      for(let i=-1;i<64;i++){
        const x=i*16+(j%2)*8,y=j*26;
        c.fillStyle='rgba(5,49,48,'+(.06+.20*Math.sin(j*6.49+i*15.41)**2)+')';
        c.beginPath();c.moveTo(x,y);c.lineTo(x,y+22);
        c.quadraticCurveTo(x+8,y+36,x+16,y+22);c.lineTo(x+16,y);c.fill();
        c.strokeStyle='#13565270';c.lineWidth=1;c.stroke();
        c.fillStyle='#96e2b948';c.fillRect(x+1,y+5,1.5,17);
      }
    }
    for(let i=0;i<3700;i++){
      c.fillStyle=i%3?'#86bba329':'#143e403a';
      c.fillRect((i*13.925)%w,(i*77.17)%h,.8+i%3,1+i%12);
    }
  });
  dome.metalness=.22;dome.roughness=.49;
  const clerestory=painted(192,256,(c,w,h)=>{
    c.fillStyle='#694123';c.fillRect(0,0,w,h);
    const lamp=c.createRadialGradient(94,128,16,94,128,121);
    lamp.addColorStop(0,'#fff9cc');lamp.addColorStop(.55,'#ffc056');lamp.addColorStop(1,'#a8471f');
    c.fillStyle=lamp;
    c.beginPath();c.arc(96,89,83,pi,2*pi);c.lineTo(179,h);c.lineTo(13,h);c.fill();
    c.lineWidth=6;c.strokeStyle='#623219';c.stroke();
    c.fillStyle='#58331b';
    for(const x of [55,93,131])c.fillRect(x,87,6,171);
    for(const y of [87,175,226])c.fillRect(13,y,166,7);
    for(let i=0;i<7;i++){
      const a=pi*i/6;
      c.beginPath();c.moveTo(96,89);c.lineTo(96+82*cos(a),89-82*sin(a));c.stroke();
    }
    c.fillStyle='#f5bd4b';c.beginPath();c.arc(96,89,12,0,2*pi);c.fill();
  });
  const profile=[[4.08,12.17],[3.96,12.33],[3.74,12.44],[3.58,12.79],[3.48,13.19],
    [3.27,13.69],[2.91,14.18],[2.42,14.65],[1.89,14.97],[1.31,15.18],[.66,15.33],[.3,15.38]];
  mesh(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),64),dome,30,0,39);
  const drum=(y,r,h,c,n=32)=>cyl(30,y,39,r,r,h,c,n);
  drum(8.83,3.69,2.44,stucco,16);
  // Two opposing sun seals repeat the radial brasswork on the eaves.
  for(const s of [-1,1]){
    const z=39+s*3.681;
    for(const [r,l,c] of [[.739,0,brass],[.674,.077,teal],[.24,.118,brass]]){
      cyl(30,8.956,z+s*l,r,r,.104,c,32,pi/2);
    }
    for(let i=0;i<16;i++){
      const a=i*pi/8;
      const p=r=>[30+r*sin(a),8.956+r*cos(a),z+s*.153];
      rod(p(.29),p(i%2 ? .46 : .58),.036,brass,6);
    }
    for(const a of [-.843,-.419,.419,.843]){
      const x=30+3.68*sin(a), u=39+s*3.68*cos(a);
      const h=Math.max(.21,9.73-(9.88-1.736*cos(a)));
      cyl(x,9.73-h*.5,u,.085,.124,h,biscuit,8);
      ball(x,9.61,u,.125,.095,.125,brass);
    }
  }
  drum(9.825,3.85,.24,biscuit);
  drum(10.02,3.924,.174,cream);
  drum(10.136,3.785,.085,brass);
  drum(11.077,3.49,1.82,dark,16);
  drum(12.025,3.824,.143,biscuit);
  drum(12.124,4.1,.104,brass);
  const flute=new T.Shape();
  flute.absarc(0,0,.67,0,pi,false);flute.absarc(0,0,.597,pi,0,true);flute.closePath();
  const crown=new T.ExtrudeGeometry(flute,{depth:.09,bevelEnabled:false,curveSegments:7});
  for(let i=0;i<16;i++){
    const a=i*pi/8, b=a+pi/16;
    const radial=(r,y,t=a)=>[30+r*sin(t),y,39+r*cos(t)];
    const [x,,z]=radial(3.63,0);
    cyl(x,11.058,z,.105,.143,1.77,stucco,10);
    for(const h of [10.28,11.847])cyl(x,h,z,.176,.176,.153,brass,10);
    mesh(plane(1.387,1.788),clerestory,...radial(3.515,11.065,b),b);
    mesh(crown,brass,...radial(3.544,11.32,b),b);
    for(let j=1;j<profile.length;j++){
      const [r0,h0]=profile[j-1], [r1,h1]=profile[j];
      rod(radial(r0,h0+.024),radial(r1,h1+.024),.056,brass,6);
    }
    ball(x,12.53,z,.101,.146,.101,brass,8);
    glow(...radial(3.69,11.05,b),2.34,.35);
  }
  drum(15.37,.786,.158,brass);
  drum(15.748,.497,.694,fire,8);
  for(let i=0;i<8;i++)cyl(30+.527*sin(i*pi/4),15.75,39+.527*cos(i*pi/4),.057,.057,.69,brass,6);
  drum(16.114,.677,.099,brass);
  cyl(30,16.342,39,.116,.697,.39,dome,16);
  ball(30,16.586,39,.183,.2,.183,brass,14);
  cyl(30,16.947,39,.009,.069,.65,brass,8);
  glow(30,15.771,39,3.93,.62,.59);

  const fan=new T.Shape();
  fan.absellipse(0,0,1.5,.78,0,pi,false,0); fan.closePath();
  const fanGeo=new T.ShapeGeometry(fan);
  for(let i=0;i<=7;i++){
    const x=17.23+i*3.65;
    box(x,1.97,33.93,.35,3.89,.38,cream);
    for(const y of [.54,2.77,3.57])box(x,y,33.93,.46,.165,.55,biscuit);
    if(i!==3&&i!==4)lantern(x,2.48,33.58,1.36);
    if(i===7)break;
    const u=x+1.825;
    const door=i===2 || i===5;
    const h=door?2.64:2;
    box(u,2.79-h/2,33.973,2.98,h,.15,dark);
    mesh(plane(2.73,h-.18),panes,u,2.79-h/2,33.876,pi);
    for(const dx of [-.69,0,.69])box(u+dx,2.79-h/2,33.85,.069,h,.074,wood);
    if(door){
      box(u,.38,33.811,2.76,.44,.081,wood);
      for(const s of [-1,1])rod([u+s*.095,1.03,33.77],[u+s*.095,1.41,33.77],.029,gold);
    }else{
      box(u,1.775,33.839,2.82,.068,.082,oak);
      box(u,.745,33.85,3.12,.14,.41,cream);
      box(u,.62,33.62,2.93,.44,.41,wood);
      for(let j=0;j<16;j++){
        ball(u-1.32+j*.175,.918,33.61,.174,.22,.186,0x396127,6);
        ball(u-1.32+j*.175,1+rand()*.16,33.5,.115,.095,.131,[0xda4f67,cream,rose][j%3],6);
      }
    }
    mesh(fanGeo,dark,u,2.76,33.92,pi);
    for(let j=0;j<10;j++){
      const p=t=>[u+1.49*cos(t),2.76+.788*sin(t),33.843];
      rod(p(j*pi/10),p((j+1)*pi/10),.072,gold);
      if(j%2)rod([u,2.76,33.833],p(j*pi/10),.027,biscuit);
    }
    glow(u,1.846,33.75,3.72,.41);
    glow(u,5.17,33.74,3.05,.28);
    // The festoon loops follow the seven bays of the facade.
    let prev;
    for(let j=0;j<=9;j++){
      const a=x+j*3.65/9, y=6.732-.464*sin(pi*j/9);
      if(j<9){
        ball(a,y-.045,33.55,.064,.082,.064,pin,6);
        glow(a,y-.045,33.55,.967,.59);
      }
      const next=[a,y,33.55];
      if(prev)rod(prev,next,.022,iron,4);
      prev=next;
    }
    box(u,4.337,33.763,1.823,.149,.371,biscuit);
    box(u,6.147,33.787,1.84,.158,.314,cream);
    box(u,5.23,33.946,1.61,1.96,.171,cream);
    mesh(plane(1.4,1.78),panes,u,5.23,33.85,pi);
    box(u,5.23,33.83,.063,1.83,.053,wood);
    box(u,5.16,33.83,1.42,.074,.057,wood);
    for(const s of [-1,1]){
      box(u+s*1.058,5.22,33.93,.497,1.85,.147,teal);
      for(const dy of [-.71,.71])box(u+s*1.058,5.22+dy,33.84,.49,.122,.057,iron);
    }
    if(i<2||i>4)stripedRoof(u,3.297,33.22,3.604,.44,1.76,-pi/6,9,rose);
  }
  box(29.997,3.977,33.546,7.27,.744,.14,brass);
  mesh(plane(7.12,.681),cafe,29.997,3.977,33.469,pi);
  for(const x of [22.50,32.74])bouquet(x,0,33.36,1.84);

  const shade=new T.CylinderGeometry(.05,1.508,.536,2,1,true,0,pi/6);
  const shadeEdge=new T.CylinderGeometry(1.508,1.508,.122,2,1,true,0,pi/6);
  function cafeTable(x,z,sunshade){
    block(x,z,2.28,1.36);
    cyl(x,.066,z,.30,.34,.132,iron);
    cyl(x,.391,z,.073,.092,.684,iron);
    cyl(x,.735,z,.639,.628,.1,oak,22);
    cyl(x,.795,z,.624,.627,.023,cream,22);
    for(const side of [-1,1]){
      const u=x+.96*side;
      cyl(u,.442,z,.273,.272,.076,wood,10);
      cyl(u,.49,z,.251,.271,.052,teal,10);
      for(const dz of [-.18,.18]){
        for(const dx of [-.155,.155])rod([u+dx*1.22,.015,z+dz*1.22],[u+dx,.452,z+dz],.027,iron);
        rod([u+.16*side,.448,z+dz],[u+.274*side,.97,z+dz],.023,iron);
      }
      box(u+.256*side,.898,z,.071,.157,.482,wood);
      cyl(x+.408*side,.819,z,.158,.126,.024,porcelain);
      teacup(x+.344*side,.815,z+.249*side);
    }
    bottle(x+.158,.813,z-.315,teal,.325);
    cyl(x-.198,.859,z+.137,.081,.062,.105,brass,8);
    ball(x-.198,.946,z+.137,.038,.065,.038,pin,8);
    glow(x-.198,.955,z+.137,.92,.54);
    if(sunshade){
      cyl(x,1.48,z,.039,.039,2.96,wood,8);
      ball(x,2.99,z,.071,.097,.071,gold);
      for(let i=0;i<12;i++){
        const a=i*pi/6,c=i%2?cream:sunshade;
        mesh(shade,c,x,2.658,z,a);
        mesh(shadeEdge,c,x,2.329,z,a);
        rod([x,2.90,z],[x+1.51*sin(a),2.371,z+1.51*cos(a)],.018,wood);
      }
    }else{
      cyl(x,.932,z,.076,.103,.255,copper);
      for(let j=0;j<5;j++)ball(x+sin(j*2.4)*.084,1.084+j*.021,z+cos(j*2.4)*.084,.063,.074,.063,j%2?rose:cream,6);
    }
  }
  [26.4,30.5,34.6,38.7].forEach((z,i)=>{
    cafeTable(13.75,z,i===1?null:i%2?rose:teal);
    if(i<2)cafeTable(17.78,z,i?rose:null);
    bouquet(11.57,0,z+1.11,1.4);
  });

  // Narrow clinker boats moored below the east quay. Raised bows follow
  // the curved sheer line, with benches set between both gunwales.
  for(const [z,accent] of [[23,teal],[32,rose]]){
    const deck=new T.Shape();
    const p=(s,t,h)=>[7+s*(.91-.79*t*t)*(.75+h*.42),-1.793+h+.248*t*t,z+3.18*t];
    for(const s of [-1,1])for(let i=0;i<=16;i++){
      const t=s*(2*i/16-1), a=p(s,t,.55);
      if(i===0&&s===-1)deck.moveTo(a[0],-a[2]);else deck.lineTo(a[0],-a[2]);
      if(i===16)continue;
      const next=t+s/8;
      for(const [y,c,r] of [[.14,dark,.117],[.29,wood,.114],[.43,oak,.094],[.57,accent,.083],[.65,cream,.045]]){
        rod(p(s,t,y),p(s,next,y),r,c,6);
      }
    }
    mesh(new T.ShapeGeometry(deck),planks,0,-1.279,0,0,-pi/2);
    for(let j=-2;j<=2;j++)box(7,-1.123,z+.89*j,1.71-.194*j*j,.058,.261,wood);
    for(const s of [-1,1]){
      rod(p(-1,s,.54),p(1,s,.54),.14,dark,7);
      const v=z+3.27*s;
      cyl(9.34,.168,v,.081,.134,.34,iron);
      cyl(9.34,.343,v,.14,.14,.064,iron);
      rod(p(1,s,.59),[9.34,.214,v],.023,biscuit,5);
      rod([7,-1.040,z+1.6*s],[7,-1.036,z+3.09*s],.033,wood,6);
    }
  }

  flushFlowers();

  // The eight arches share the same spring line. Piers start below the
  // lowest adjacent ground sample so sloping banks never expose their feet.
  const railY=12.5, trackZ=-28, halfGauge=.73;
  const stone=0xc8b295, keystone=0xffda98, sandstone=0xe6ca9c;
  const pierWidth=1.05, radius=(7-pierWidth)/2;
  const span=new T.Shape();
  span.moveTo(-radius,0);
  span.absarc(0,0,radius,pi,0,true);
  span.lineTo(radius,3.53);span.lineTo(-radius,3.53);span.closePath();
  const arch=new T.ExtrudeGeometry(span,{depth:3.5,bevelEnabled:false,curveSegments:12});
  for(let n=0;n<=8;n++){
    const x=-70+n*7;
    const foot=Math.min(...[-1,1].flatMap(i=>[-1,1].map(j=>k.ground(x+i*.85,trackZ+j*2.1))))-.09;
    block(x,trackZ,1.54,4.1);
    box(x,(11.93+foot)*.5,trackZ,pierWidth,11.93-foot,3.5,stone);
    box(x,foot+.68,trackZ,1.54,1.4,4.1,biscuit);
    box(x,foot+1.46,trackZ,1.61,.21,4.19,sandstone);
    box(x,8.32,trackZ,1.27,.31,3.78,sandstone);
    for(let j=0;8.1-j*.59>foot+1.5;j++)box(x,8.1-j*.59,trackZ,pierWidth+.037,.043,3.56,biscuit);
    if(n===8)break;
    const mid=x+3.5;
    mesh(arch,stone,mid,8.4,trackZ-1.75);
    for(const s of [-1,1])for(let i=0;i<17;i++){
      const a=(i+.5)*pi/17;
      box(mid+3.17*cos(a),8.4+3.17*sin(a),trackZ+s*1.792,i===8?.607:.404,.557,.143,i===8?keystone:i%2?0xd9bd97:sandstone,0,0,a);
    }
  }
  box(-42,12.024,trackZ,57.34,.207,3.95,sandstone);
  box(-42,12.18,trackZ,56.73,.12,3.36,0x635e53);
  for(let j=0;j<=100;j++)box(-70+j*.56,12.307,trackZ,.212,.135,2.28,wood);
  for(const s of [-1,1]){
    const z=trackZ+s*halfGauge;
    box(-42,railY-.0625,z,56,.125,.12,iron);
    box(-42,railY-.014,z,56,.028,.149,0xa69e90);
    for(let j=0;j<=28;j++)box(-70+j*2,12.487,trackZ+s*1.817,.071,.79,.071,iron);
    for(const y of [12.465,12.858])box(-42,y,trackZ+s*1.817,56,.055,.062,iron);
    for(const end of [-69.7,-14.3]){
      box(end,12.77,z,.184,.68,.184,dark);
      rod([end,12.97,z],[end+(end>-42?.4:-.4),12.38,z],.076,iron);
      box(end,13.132,z,.221,.259,.364,rose);
    }
  }
  for(const x of [-70,-14])box(x,13.017,trackZ,.14,.237,2.23,wood);

  // Assemble the moving tram in its own coordinates. Only three drawings
  // move per frame: one carriage and two axles with freely rolling wheels.
  const car=new T.Group();
  car.name='Hillside trolley';
  k.scene.add(car);
  const yellow=0xfbb41d, trim=0xffdf80, glazing=0x28494d;
  const pigment=new T.MeshLambertMaterial({vertexColors:true});
  function model(name,construct){
    const v=[],rgb=[],idx=[];
    function part(shape,x,y,z,c,turn=0){
      shape.rotateX(turn).translate(x,y,z);
      const start=v.length/3, color=new T.Color(c), p=shape.attributes.position;
      for(let j=0;j<p.count;j++){
        v.push(p.getX(j),p.getY(j),p.getZ(j));
        rgb.push(color.r,color.g,color.b);
      }
      for(const i of shape.index.array)idx.push(i+start);
    }
    construct((x,y,z,w,h,d,c)=>part(new T.BoxGeometry(w,h,d),x,y,z,c),part);
    const model=new T.BufferGeometry();
    model.setAttribute('position',new T.Float32BufferAttribute(v,3));
    model.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    model.setIndex(idx); model.computeVertexNormals();
    const object=new T.Mesh(model,pigment);
    object.name=name; object.castShadow=object.receiveShadow=true;
    car.add(object);
    return object;
  }
  model('Carriage',(b,part)=>{
    b(0,.681,0,8.33,.186,2.18,iron);
    b(0,1.137,0,8.13,.754,2.107,yellow);
    b(0,1.491,0,8.235,.091,2.178,wood);
    b(0,2.287,0,7.986,1.59,1.98,glazing);
    b(0,3.076,0,8.15,.15,2.113,trim);
    b(0,3.204,0,8.54,.189,2.38,iron);
    b(0,3.346,0,6.22,.228,1.55,wood);
    b(0,3.50,0,6.42,.115,1.74,iron);
    for(const s of [-1,1]){
      b(0,.827,s*1.075,8.147,.079,.056,rose);
      b(0,1.34,s*1.075,8.147,.057,.056,trim);
      for(let j=0;j<=9;j++){
        const x=-4.004+8.008*j/9;
        b(x,2.281,s*1.031,.099,1.524,.111,yellow);
        if(j<9)b(x+.443,2.898,s*1.009,.726,.208,.053,0xf1a943);
      }
      b(0,2.773,s*1.042,8.052,.042,.061,wood);
      for(let j=-4;j<=4;j++)b(j*.632,3.366,s*.786,.471,.129,.049,trim);
      b(0,1.117,s*1.081,1.964,.314,.082,dark);
      for(let j=-3;j<=3;j++)b(j*.224,1.111,s*1.135,.103,.092+.028*(3-Math.abs(j)),.021,trim);
      for(const x of [-3.55,3.55]){
        b(x,1.525,s*1.111,.72,1.399,.047,wood);
        b(x,1.713,s*1.15,.578,.87,.037,glazing);
        b(x,.651,s*1.14,.909,.137,.208,iron);
      }
      for(const z of [-.95,-.318,.318,.95])b(s*4.012,2.271,z,.12,1.569,.096,yellow);
      b(s*4.205,.713,0,.19,.152,2.07,iron);
      b(s*4.10,1.122,0,.196,.318,.318,dark);
      b(s*4.18,1.122,0,.055,.248,.246,0xfff1b5);
      for(const z of [-.72,.72])b(s*4.101,1.152,z,.091,.162,.244,rose);
      part(new T.SphereGeometry(.116,8,5),s*2.31,3.579,0,gold);
    }
  });
  const wheelRadius=.36;
  const axles=[-2.5,2.5].map(x=>{
    const wheel=model('Running axle',(b,part)=>{
      part(new T.CylinderGeometry(.067,.067,2.002,8),0,0,0,iron,pi/2);
      for(const s of [-1,1]){
        part(new T.CylinderGeometry(wheelRadius,wheelRadius,.159,48),0,0,s*halfGauge,iron,pi/2);
        part(new T.CylinderGeometry(.272,.272,.167,18),0,0,s*halfGauge,0x69554c,pi/2);
        part(new T.CylinderGeometry(.115,.115,.18,12),0,0,s*halfGauge,gold,pi/2);
        for(let j=0;j<5;j++)part(new T.SphereGeometry(.029,5,4),.207*sin(j*2*pi/5),.207*cos(j*2*pi/5),s*(halfGauge+.083),cream);
      }
    });
    wheel.position.set(x,wheelRadius,0);
    return wheel;
  });
  lightQuay();
  let phase=1.49;
  function updateCar(t,dt=0){
    if(!k.state.reduced)phase+=dt*.217;
    const dx=22.5*sin(phase);
    car.position.set(-42+dx,railY,trackZ);
    for(const axle of axles)axle.rotation.z=-dx/wheelRadius;
  }
  updateCar(0,0);
  k.tick(updateCar);
}
