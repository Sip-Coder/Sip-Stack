import {farmSign} from './farm.js';
// Source meadow. Each animal is a single articulated mesh; the distant
// hillside keeps the same silhouettes without evaluating individual poses.
export function pasture(k) {
  const {THREE:T,scene,camera,ground,box,cyl,rod,ball} = k;
  const {sin,cos,PI,min,max,hypot,atan2,acos}=Math;
  const oak=0x946239,heart=0x6f442a,rye=0xd49a3a,straw=0xf1bd54,iron=0x475557,brass=0xe09b36;
  const ink=0x262526,ivory=0xfff7e2,rose=0xdb876e,peach=0xf7b696;
  let seed=619;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const west=-72, east=-57.6, north=-61, south=-39.6;
  // Collide with individual rails, leaving a walk-through gate from the
  // dairy and a second opening toward the hop yard below the viaduct.
  function rail(x,z,dx,dz,n,gate=-1) {
    for(let i=0;i<=n;i++){
      const u=x+dx*i,v=z+dz*i,y=ground(u,v);
      const post=gate>=0&&(i===gate||i===gate+1);
      const w=post?.19:.134;
      if(!dx||(i>0&&i<n)){
        box(u,y+.51,v,w,1.18,w,post?heart:oak);
        box(u,y+1.094,v,w+.038,.053,w+.038,heart);
        cyl(u,y+1.165,v,.025,w*.78,.113,oak,4,0,PI/4);
      }
      if(i===n)continue;
      const diff=ground(u+dx,v+dz)-y,dist=hypot(dx,dz),len=hypot(dist,diff);
      if(i===gate){
        for(const edge of [0,1]){
          const X=u+edge*dx,Z=v+edge*dz;
          cyl(X,ground(X,Z)+1.06,Z,.146,.146,.067,brass,8);
        }
        continue;
      }
      k.block(u+dx/2,v+dz/2,dx||.14,dz||.14);
      for(const d of [.39,.82]){
        box(u+dx*.5,y+diff*.5+d,v+dz*.5,dx?len:.053,.135,dz?len:.053,
          0xb27f4c,0,dz?-atan2(diff,dist):0,dx?atan2(diff,dist):0);
      }
    }
  }
  rail(east,north,0,(south-north)/9,9,7);
  rail(west,north,0,(south-north)/9,9);
  rail(west,north,(east-west)/6,0,6);
  rail(west,south,(east-west)/6,0,6,3);
  farmSign(k,east,-45.54,PI/2,'Dairy Meadow','SOURCE');
  farmSign(k,-66,south,0,'Dairy Meadow','SOURCE');
  k.block(-68.5,-46.85,2.95,4.23);
  const tx=-59.1,tz=-54.7,ty=ground(tx,tz);
  k.block(tx,tz,1.02,3.21);
  box(tx,ty+.26,tz,.94,.61,2.78,iron);
  box(tx,ty+.578,tz,.91,.032,2.7,0x478c9c);
  for(const side of [-1,1]){
    box(tx+side*.478,ty+.576,tz,.053,.12,2.88,0x9da39a);
    box(tx,ty+.576,tz+side*1.402,.94,.12,.064,0x9da39a);
    box(tx,ty+.316,tz+side*1.026,.994,.59,.068,0x7a8783);
  }
  cyl(tx,ty+.52,tz-1.62,.055,.079,1.12,iron);
  rod([tx,ty+1.02,tz-1.62],[tx,ty+1.02,tz-1],.047,brass);
  cyl(tx,ty+.986,tz-1,.049,.057,.153,brass);
  rod([tx,ty+.58,tz-1],[tx,ty+.927,tz-1],.021,0xa3d9e5);
  for(let i=0;i<8;i++) {
    const x=-69+i%2*1.07,z=-46-Math.floor(i/2)%2*1.76,y=ground(x,z)+.375+Math.floor(i/4)*.735;
    box(x,y,z,.99,.73,1.67,i%2?rye:straw);
    for(const s of [-1,1])box(x,y,z+s*.52,1.01,.745,.046,heart);
    for(let j=0;j<14;j++){
      const zz=z+(random()-.5)*1.6;
      box(x+.502,y+(random()-.5)*.66,zz,.017,.026,.25,random()<.5?0xbe7831:0xffce65,0,random()*.6-.3);
    }
  }
  // Open-sided hay shelter with overlapping clay pantiles. Keep the
  // roof level even though the uphill posts are a little shorter.
  const roofY=ground(-68.5,-47)+2.27;
  for(const s of [-1,1]){
    const u=-68.5+s*1.36;
    for(const z of [-48.86,-44.83]){
      const y=ground(u,z);
      box(u,(roofY+y)/2,z,.143,roofY-y+.05,.143,heart);
      box(u,y+.172,z,.26,.415,.26,iron);
      box(u,roofY-.24,z,.122,.143,.86,oak,0,z<-47?-.77:.77);
      box(-68.5,roofY,z,3.24,.142,.115,oak);
    }
    box(u,roofY,-46.85,.145,.182,4.64,heart);
    box(-68.5+s*.842,roofY+.366,-46.85,1.92,.102,4.81,0xb34d31,0,0,-s*.448);
    for(let i=0;i<=25;i++){
      const z=-49.25+i*.192;
      rod([-68.5,roofY+.828,z],[-68.5+s*1.73,roofY+.006,z],.061,
        i%3===0?0xc56637:0xc9592d,6);
    }
  }
  rod([-68.5,roofY+.808,-49.34],[-68.5,roofY+.808,-44.36],.114,0xd27543,7);

  // Tufts lengthen at the margins of the grazed field. Each clump and
  // wildflower is part of a single small mesh shared by the whole pasture.
  const grass=[],hues=[],triangles=[];
  function point(x,y,z,c){
    hues.push(c.r,c.g,c.b);return grass.push(x,y,z)/3-1;
  }
  const root=new T.Color(0x456426),tip=new T.Color(),pollen=new T.Color(0xf3bc32);
  for(let i=0;i<1090;i++){
    const x=west+(east-west)*random(),z=north+(south-north)*random();
    const edge=min(x-west,east-x,z-north,south-z)<1.26;
    const h=(edge?.15:.083)+random()*.094,y=ground(x,z)-.032;
    tip.setHex([0xa7c548,0x94ad37,0x819c37,0xa3af48][i%4]);
    for(let j=0;j<5;j++){
      const a=random()*2*PI,u=sin(a),v=cos(a),w=.016+random()*.025;
      const index=point(x+u*.037-w*v,y,z+v*.037+w*u,root);
      point(x+u*.037+w*v,y,z+v*.037-w*u,root);
      point(x+.11*u,y+h*(.7+.6*random()),z+.11*v,tip);
      triangles.push(index,index+1,index+2);
    }
    if(random()<(edge?.32:.05)) {
      tip.setHex(i%3?0xfff3c2:0xfbaf24);
      const center=point(x,y+h,z,pollen);
      for(let j=0;j<9;j++)point(x+.039*cos(j*PI/4),y+h+.015*(j%2),z+.039*sin(j*PI/4),tip);
      for(let j=1;j<=8;j++)triangles.push(center,center+j+1,center+j);
    }
  }
  const field=new T.BufferGeometry();
  field.setAttribute('position',new T.Float32BufferAttribute(grass,3));
  field.setAttribute('color',new T.Float32BufferAttribute(hues,3));field.setIndex(triangles);
  const tufts=new T.Mesh(field,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
  scene.add(tufts);

  // One texture wraps around the flanks. Wavy contours produce irregular,
  // white-shouldered black patches without geometry at their boundaries.
  const n=256, coat=new Uint8Array(n*n*4);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const u=i/n*PI*2,v=j/n*PI*2,offset=(i+n*j)*4;
    const m=cos(2*u+.71*sin(2*v+u))+.87*sin(2*v+1.2*cos(3*u))+.61*cos(4*v+3*u)
      +.1*sin(9*u+7*v)+.075*cos(11*v-17*u)+.042*sin(37*u+19*v);
    const q=m>-.11?[27,27,31]:[255,255,255];
    coat.set([...q,255],offset);
  }
  // Reserve the last texel for solid-colour accessories.
  for(let i=249;i<n;i++)for(let j=249;j<n;j++)coat.fill(255,(i+n*j)*4,(i+n*j+1)*4);
  const map=new T.DataTexture(coat,n,n);
  map.colorSpace=T.SRGBColorSpace;map.minFilter=T.LinearFilter;map.magFilter=T.LinearFilter;
  map.wrapS=map.wrapT=T.RepeatWrapping;map.needsUpdate=true;
  const material=new T.MeshLambertMaterial({vertexColors:true,map,side:T.DoubleSide});
  const herd=[];
  // Project soft shadows onto the meadow in one draw, including small
  // contact spots at each hoof. Keep them out of the cached sun pass.
  const spots=[],shade=[],faces=[];
  function contact(x,z,yaw,w,h,opacity){
    const start=spots.length/3,n=16;
    for(let ring=0;ring<3;ring++)for(let j=0;j<n;j++){
      const r=[0,.49,1][ring],a=2*PI*j/n;
      const u=w*r*cos(a),v=h*r*sin(a);
      const X=x+u*cos(yaw)+v*sin(yaw),Z=z+v*cos(yaw)-u*sin(yaw);
      spots.push(X,ground(X,Z)+.009,Z); shade.push(1,1,1,opacity*[1,.61,0][ring]);
      if(!ring)continue;
      const p=start+ring*n+j,q=start+ring*n+(j+1)%n;
      faces.push(p,q,p-n);
      if(ring>1)faces.push(q,q-n,p-n);
    }
  }
  contact(tx,tz,0,.98,2.38,.37);
  contact(-68.45,-46.83,0,1.95,2.85,.48);
  // Cows, goats and sheep share a single-draw joint builder, coat material
  // and terrain tilt. Only the Holsteins use the patterned portion of the coat.
  function rig(x,z,yaw,size,phase,name) {
    const y=ground(x,z);
    const vertices=[],normals=[],colors=[],indices=[],skin=[],weights=[],uv=[],bones=[];
    const color=new T.Color();
    function joint(parent,x,y,z) {
      const b=new T.Bone();b.position.set(x,y,z);b.idIndex=bones.length;
      bones.push(b);if(parent)parent.add(b);
      return b;
    }
    // Store each part in joint-local coordinates. Identity inverse matrices
    // let the skeleton transform each point to its current position directly.
    function shape(b,g,c,hide=false) {
      const offset=vertices.length/3;
      const p=g.attributes.position, a=g.attributes.normal;
      color.setHex(c);
      for(let i=0;i<p.count;i++){
        vertices.push(p.getX(i),p.getY(i),p.getZ(i));
        normals.push(a.getX(i),a.getY(i),a.getZ(i));
        colors.push(color.r,color.g,color.b);
        skin.push(b.idIndex,0,0,0);weights.push(1,0,0,0);
        if(hide)uv.push(.15*phase+(p.getZ(i)+.92)*.53,g.attributes.uv.getY(i));
        else uv.push(.987,.987);
      }
      for(const i of g.index.array)indices.push(i+offset);
    }
    const ell=(b,x,y,z,w,h,d,c,n=7,rx=0,rz=0)=>
      shape(b,new T.SphereGeometry(1,n,max(4,Math.ceil(n*.55))).scale(w,h,d).rotateX(rx).rotateZ(rz).translate(x,y,z),c);
    const taper=(b,x,y,z,t,r,h,c,n=7,rx=0,rz=0)=>
      shape(b,new T.CylinderGeometry(t,r,h,n).rotateX(rx).rotateZ(rz).translate(x,y,z),c);

    // Cross-sections from rump to shoulder. The upper ridge is narrower
    // along the spine and the underside rounds out over the belly.
    function loft(b,rows,c,n=14,pattern=false) {
      const p=[],tex=[],idx=[];
      for(let j=0;j<rows.length;j++){
        const [z,mid,w,h]=rows[j];
        for(let i=0;i<=n;i++){
          const v=i/n,a=v*PI*2,f=-cos(a),q=p.length/3;
          p.push(w*sin(a)*(1-.07*f),mid+h*f,z);
          tex.push(j/(rows.length-1),v);
          if(j&&i)idx.push(q-n-2,q-n-1,q,q-n-2,q,q-1);
        }
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));
      g.setAttribute('uv',new T.Float32BufferAttribute(tex,2));g.setIndex(idx);g.computeVertexNormals();
      shape(b,g,c,pattern);
    }
    function bind(){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
      geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(skin,4));
      geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
      geo.setIndex(indices);
      const animal=new T.SkinnedMesh(geo,material);
      animal.add(trunk);
      animal.bind(new T.Skeleton(bones,bones.map(()=>new T.Matrix4())),new T.Matrix4());
      animal.position.set(x,y,z);animal.rotation.y=yaw;animal.scale.setScalar(size);
      animal.boundingSphere=new T.Sphere(new T.Vector3(0,.9,.26),1.96);
      animal.receiveShadow=true;
      animal.name=name;
      scene.add(animal);
      return animal;
    }
    const trunk=joint(null,0,0,0);
    function localHeight(u,v){
      return (ground(x+size*(u*cos(yaw)+v*sin(yaw)),z+size*(v*cos(yaw)-u*sin(yaw)))-y)/size;
    }
    const slope=atan2(localHeight(0,-.69)-localHeight(0,.69),1.38);
    const roll=atan2(localHeight(.3,0)-localHeight(-.3,0),.6);
    trunk.rotation.set(slope,0,roll);
    return {trunk,joint,ell,taper,loft,shape,bind,localHeight,slope};
  }
  function greet(x,z,yaw,size,length,width,center,height,name,action,detail){
    // The nose projects beyond the forelegs. Include it in picking while
    // keeping the passage beside the hind legs clear for a visitor.
    const u=sin(yaw),v=cos(yaw);
    const w=size*(Math.abs(u)*length+Math.abs(v)*width);
    const d=size*(Math.abs(v)*length+Math.abs(u)*width);
    const X=x+u*size*center,Z=z+v*size*center,h=size*height;
    k.block(X,Z,w*.87,d*.87);
    let visited=-10;
    k.discover?.({x:X,y:ground(X,Z)+h/2,z:Z,w,d,h,name,kind:'Dairy pasture',detail,action,
      onVisit:()=>{visited=k.time??0}});
    return ()=>{
      if(k.state.reduced)return [0,0];
      const elapsed=(k.time??0)-visited;
      const lift=min(1,max(0,elapsed*4),max(0,(3-elapsed)*1.8));
      const a=atan2(camera.position.x-x,camera.position.z-z)-yaw;
      return [lift,lift*max(-.79,min(.79,atan2(sin(a),cos(a))))];
    };
  }
  // Sweep tapered locks along the coat and the horns along their rising
  // curves. Every ring stays perpendicular to the local direction of growth.
  function highlandCoat({trunk,head,neck,joint,ell,shape},calf,fur){
    const tones=calf?[0xcf7537,0xe48a42,0xeb9c50,0xffb462,0xfaa454]:
      [0x983c18,0xb54c1c,0xce5e21,0xe47a30,0xd76a27];
    const across=new T.Vector3(1,0,0),along=new T.Vector3(0,0,1);
    function sweep(b,rows,color,axis=across,n=5){
      const path=rows.map(([x,y,z])=>new T.Vector3(x,y,z));
      const xyz=[],idx=[];
      for(let i=0;i<path.length;i++){
        const tangent=new T.Vector3().subVectors(path[min(i+1,path.length-1)],path[max(i-1,0)]).normalize();
        const v=new T.Vector3().crossVectors(tangent,axis).normalize();
        const u=new T.Vector3().crossVectors(v,tangent);
        const [x,y,z,w,d=w]=rows[i];
        for(let j=0;j<n;j++){
          const a=w*cos(2*PI*j/n),b=d*sin(2*PI*j/n);
          xyz.push(x+a*u.x+b*v.x,y+a*u.y+b*v.y,z+a*u.z+b*v.z);
          if(!i)continue;
          const p=i*n+j,q=i*n+(j+1)%n;
          idx.push(p-n,q-n,p,p,q-n,q);
        }
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(idx);g.computeVertexNormals();
      shape(b,g,color);
    }
    // Stagger the breeches and flank hair in three layers, with the
    // longest locks falling below the belly and lighter tips at the ridge.
    for(const s of [-1,1]){
      for(let row=0;row<3;row++)for(let j=0;j<18;j++){
        const z=-.824+j*.084+.022*row+.045*random();
        const end=Math.pow(Math.abs(z+.074)/.84,4);
        const x=.405-.19*end+.034*random();
        const y=.88+row*.178+.114*random();
        const tip=y-.378-.16*random();
        const drift=.152*(random()-.69),a=x+.019*row;
        // Locks on the ridge start under the spine, then curve over
        // the ribs so there is no straight seam along the cow’s back.
        const root=row===2?[
          [s*.012,1.42,z+.023,.059,.048],[s*.116,1.501-.08*end+.031*random(),z,.082,.055],
          [s*x*.74,1.434-.097*end,z-.02,.095,.057]]:
          [[s*x*.61,y+.196,z,.086,.056],[s*x*.9,y+.113,z+.027,.091,.071]];
        sweep(trunk,[...root,[s*a,y,z,.096,.069],
          [s*(a+.014),y*.45+tip*.55,z+drift,.054,.047],
          [s*(a-.076+random()*.08),tip,z+drift-.036,.005,.004]],
          tones[row+Math.floor(random()*3)],along);
      }
      for(let j=0;j<7;j++){
        const z=.01+j*.09,x=.31-.14*z;
        sweep(neck,[[s*(x-.13),.25,z,.11,.06],[s*x,.026,z,.113,.089],
          [s*(x-.052),-.28,z-.056,.08,.061],[s*(x-.09),-.46+random()*.1,z-.11,.008,.004]],
          tones[1+j%3],along);
      }
      // The cow's ivory horns extend outwards, then curl upwards at the
      // dark tips. A young calf has just two small horn buds.
      if(calf)ell(head,.137*s,.231,-.057,.046,.07,.05,0xf5dcab,8);
      else{
        const tip=[s*.691,.486,.095,.031];
        sweep(head,[[.114*s,.152,-.03,.084],[.251*s,.203,-.032,.075],
          [.41*s,.211,-.041,.061],[.541*s,.249,-.014,.054],[.63*s,.341,.034,.043],tip],0xffe3ae,along,9);
        sweep(head,[tip,[s*.71,.567,.133,.019],[s*.713,.66,.171,.002]],0x604632,along,9);
      }
      ell(head,s*.159,-.057,.031,.107,.18,.168,fur,9);
      for(let j=0;j<5;j++){
        const z=-.045+j*.043;
        sweep(head,[[s*.15,.086,z,.061,.039],[s*.22,-.069,z,.074,.047],
          [s*(.19+random()*.05),-.26-random()*.06,z+.047,.008,.005]],tones[j%3],along);
      }
    }
    // A soft poll and an uneven curtain over the brow. The fringe has
    // its own joint so that it swings lightly when the coo lifts her head.
    ell(head,0,.174,.03,.233,.144,.192,tones[2],12);
    const fringe=joint(head,0,.208,.116);
    for(let row=0;row<2;row++)for(let i=-5;i<=5;i++){
      const x=.036*i+.007*row,r=Math.abs(i)/5;
      const end=-.201+.062*row+.052*r-random()*.096;
      const curl=.024*sin(i+row)+.015;
      const z=.197-.077*r+.028*row;
      sweep(fringe,[[x*.66,.03,-.137,.044,.038],[x*.73,.096-r*.044,-.059,.05,.041],
        [x*.88,.098-r*.043,.046,.056,.043],
        [x+curl,.023,z*.74,.042,.031],[x+curl-.018,end*.61,z,.036,.023],
        [x+curl+.021*sin(i+1),end,z+.049,.003,.003]],tones[row+1+Math.floor(random()*3)]);
    }
    return fringe;
  }
  function cow(x,z,yaw,size,phase,calf=false,highland=false) {
    contact(x,z,yaw,.77*size,1.51*size,.56);
    const name=highland?(calf?'Highland calf':'Highland cow'):(calf?'Holstein calf':'Dairy cow');
    const {trunk,joint,ell,taper,loft,shape,bind,localHeight,slope}=rig(x,z,yaw,size,phase,name);
    const fur=highland?(calf?0xe78a42:0xaf4819):ink;
    const hide=highland?fur:ivory;
    loft(trunk,[[-.93,1.22,.018,.027],[-.87,1.18,.23,.262],[-.76,1.135,.303,.353],[-.59,1.12,.341,.395],
      [-.46,1.067,.337,.417],[-.24,1.028,.37,.436],[.04,1.02,.388,.454],[.284,1.054,.373,.442],
      [.48,1.103,.341,.406],[.616,1.126,.264,.34],[.744,1.163,.174,.224],[.79,1.17,.02,.025]],hide,22,!highland);
    const neck=joint(trunk,0,1.204,.52);
    loft(neck,[[-.185,.027,.126,.242],[.053,0,.287,.341],[.252,.015,.25,.298],
      [.458,.031,.195,.228],[.666,.034,.162,.174],[.78,.042,.107,.118]],fur);
    const head=joint(neck,0,.038,.761);
    loft(head,[[-.173,-.037,.054,.08],[-.092,-.012,.173,.215],[.03,0,.212,.228],[.141,-.004,.191,.205],
      [.259,-.038,.157,.177],[.413,-.067,.129,.115],[.49,-.071,.022,.041]],fur,16);
    const fringe=highland?highlandCoat({trunk,head,neck,joint,ell,shape},calf,fur):null;
    if(highland&&calf)head.scale.setScalar(1.105);
    if(!highland){
      ell(head,0,.139,.22,.083,.036,.203,ivory,12,.41);
      ell(head,0,.189,.081,.11,.044,.108,ivory,10,.16);
    }
    const jaw=joint(head,0,-.131,.229);
    ell(jaw,0,-.022,.103,.147,.073,.195,rose,10,.066);
    ell(head,0,-.067,.431,.165,.11,.11,peach,12);
    const ears=[],lids=[];
    for(const s of [-1,1]){
      ell(head,s*.077,-.035,.522,.04,.021,.014,0x3b2524,7,0,s*.24);
      ell(head,s*.179,.05,.141,.043,.044,.051,0x794c35,9);
      ell(head,s*.198,.052,.151,.032,.033,.04,0x1e1515,9);
      ell(head,s*.217,.069,.169,.008,.01,.011,ivory,6);
      const eyelid=joint(head,s*.199,.081,.151);
      lids.push(eyelid);
      ell(eyelid,0,-.029,.001,.033,.038,.043,fur);
      const ear=joint(head,s*.158,.118,-.024);
      ears.push(ear);
      ell(ear,s*.119,0,0,.168,.073,.045,fur,8);
      ell(ear,s*.128,0,.024,.126,.05,.031,rose);
      ell(ear,s*.169,-.05,.047,.024,.038,.008,brass,6);
      if(!calf&&!highland)taper(head,s*.114,.247,-.034,.007,.042,.147,0xf4ddad,7,0,-s*.47);
    }
    taper(neck,0,.025,.42,.26,.246,.081,0x94422d,14,PI/2);
    const bell=joint(neck,0,-.217,.42);
    taper(bell,0,-.075,0,.043,.088,.15,brass,10);
    taper(bell,0,-.139,0,.09,.096,.023,0x9c5a22,10);
    ell(bell,0,-.164,0,.022,.03,.022,heart);
    if(!calf){
      ell(trunk,0,.703,-.432,.209,.156,.228,peach,10);
      for(const s of [-1,1])for(const a of [-1,1])taper(trunk,.079*s,.542,-.432+a*.09,.026,.018,.103,rose);
    }

    const tail=joint(trunk,0,1.389,-.8);
    taper(tail,0,-.245,-.072,.046,.025,.53,hide,7,.28);
    const brush=joint(tail,0,-.488,-.141);
    taper(brush,0,-.167,0,.028,.023,.374,hide);
    ell(brush,0,-.406,0,.052,.175,.047,fur);
    const feet=[];
    for(const s of [-1,1])for(const d of [-1,1]) {
      const fore=d>0, hipZ=fore?.476:-.621;
      const thigh=joint(trunk,s*.219,1.057,hipZ);
      const shin=joint(thigh,0,-.49,0);
      const hoof=joint(shin,0,-.49,0);
      const patch=highland?fur:(s*d===1)!==calf?ink:ivory;
      ell(thigh,0,.028,0,.141,fore?.306:.378,fore?.185:.216,patch,9);
      taper(thigh,0,-.225,0,fore?.124:.135,.064,.51,patch,8);
      if(highland){
        ell(shin,0,-.014,0,.114,.157,.131,fur,8);
        taper(shin,0,-.211,0,.089,.056,.394,fur,8);
      }else ell(shin,0,0,0,.071,.088,.082,hide);
      taper(shin,0,-.235,0,.064,.041,.486,hide,8);
      ell(hoof,0,.015,0,.056,.076,.064,hide);
      for(const a of [-1,1])taper(hoof,a*.031,-.045,.017,.036,.044,.094,0x3c312a,6);
      const u=s*.219*size,v=(hipZ+.043*s*d+.017)*size;
      contact(x+u*cos(yaw)+v*sin(yaw),z+v*cos(yaw)-u*sin(yaw),yaw,.184*size,.221*size,.7);
      feet.push({thigh,shin,hoof,s,d,hipZ});
    }
    const animal=bind();
    const watch=highland?greet(x,z,yaw,size,2.84,calf?1:1.49,.35,calf?1.86:2.1,name,
      calf?'Pet Highland calf':'Pet hairy coo',calf?
      'The calf’s soft fringe will grow into a long forelock called a dossan. Its mother’s first milk, colostrum, supplies antibodies while its own immune system develops.':
      'In Scots, a cow is a coo. Long outer hairs shed rain while a soft undercoat traps warmth. Compare this hardy Scottish breed with the black and white Holsteins bred for milk.'):
      greet(x,z,yaw,size,2.81,.89,.35,1.82,calf?'Holstein calf':'Holstein cow',
      calf?'Pet calf':'Pet cow',calf?
      'A calf starts life drinking milk. As it eats forage, its rumen develops and it learns to digest grass like the adults.' :
      'Look for the irregular black and white patches on this Holstein. Milk travels from the dairy to a cooling tank before it reaches the Milk Academy.');
    const point=new T.Vector3();
    function update(t){
      t+=phase;
      const bite=sin(t*3.85);
      const graze=min(1,max(0,highland?.74*sin(.404*t):.8+.71*sin(.404*t)));
      const [lift,turn]=watch();
      const feed=graze*graze*(3-2*graze)*(1-lift);
      trunk.position.y=.011*sin(1.33*t);
      neck.rotation.set(-.138+feed*1.137+.024*bite-.11*lift,.13*sin(.65*t)+turn,0);
      head.rotation.set(.601-.066*feed+.04*sin(1.2*t)-.19*lift,.095*cos(.86*t),.063*sin(1.12*t));
      if(fringe){
        head.rotation.x+=.085-.08*feed;
        fringe.rotation.set(.044*bite-.21*feed,.083*turn,.07*sin(2*t)+.16*lift*sin(5*t));
      }
      jaw.rotation.x=.08+.072*bite;
      bell.rotation.x=-neck.rotation.x-slope+.12*sin(t*3.5);
      bell.rotation.z=.083*sin(.95*t);
      ears.forEach((ear,i)=>ear.rotation.z=(i?1:-1)*(.09+.096*sin(t*1.87+i)+.47*max(0,sin(t*1.17+i))**29));
      lids.forEach(lid=>lid.scale.y=.05+.95*max(0,cos(1.39*t))**178);
      tail.rotation.z=.153*sin(1.22*t)+.31*sin(4.48*t)*max(0,cos(t*.89))**6;
      brush.rotation.z=.363*sin(1.22*t-.72);
      brush.rotation.x=.063*sin(t*1.67);
      // Solve knees and hocks from the terrain at each hoof. An occasional
      // short lift shifts the stance without drifting downhill.
      for(const {thigh,shin,hoof,s,d,hipZ} of feet){
        const stamp=max(0,cos(.49*t+s*1.5+d*.73))**74;
        const reach=.043*d*s+.055*stamp;
        let ankle=.093+.081*stamp;
        for(let i=0;i<2;i++){
          point.set(s*.219,ankle,hipZ+reach).applyEuler(trunk.rotation).add(trunk.position);
          ankle+=.093+.081*stamp+localHeight(point.x,point.z)-point.y;
        }
        const vertical=1.057-ankle;
        const angle=acos(min(.999,hypot(vertical,reach)/.98))*d;
        thigh.rotation.x=-atan2(reach,vertical)-angle;
        shin.rotation.x=2*angle;
        hoof.rotation.x=atan2(reach,vertical)-angle;
      }
    }
    update(0);
    herd.push({x,z,animal,update});
  }
  function smallStock(x,z,yaw,size,phase,goat,young){
    const name=goat?(young?'Goat kid':'Dairy goat'):(young?'Lamb':'Dairy sheep');
    const {trunk,joint,ell,taper,bind}=rig(x,z,yaw,size,phase,name);
    const fleece=young?0xfff6de:0xf1dfbb,shadow=0xd3bc94;
    const tan=young?0xe8ac6d:0xc68042,body=goat?tan:fleece;
    const face=goat?0x754226:young?0x62483b:0x3c3436;
    const knee=goat?0x563421:face;
    const neck=joint(trunk,0,.749,.339);
    const head=joint(neck,0,.023,.489);
    const tail=joint(trunk,0,.82,-.432);
    const ears=[];
    contact(x,z,yaw,.49*size,.86*size,.54);
    ell(trunk,0,.676,0,.25,.281,.559,body,12);
    ell(trunk,0,.723,.287,.224,.24,.258,body,9);
    ell(neck,0,0,.197,.139,.176,.351,body,10);
    ell(head,0,0,.078,.149,.166,.189,face,11);
    ell(head,0,-.031,.177,.11,.104,.188,face,9,.25);
    ell(head,0,-.072,.306,.091,.064,.067,goat?0xe0a173:0x655456,9);
    ell(head,0,-.039,.345,.064,.033,.026,ink);
    ell(head,0,-.111,.259,.078,.043,.087,face);
    taper(neck,0,0,.309,.163,.172,.047,goat?0x316659:0x964239,12,PI/2);
    const bell=joint(neck,0,-.149,.31);
    taper(bell,0,-.036,0,.028,.049,.079,brass);
    ell(bell,0,-.078,0,.014,.018,.014,heart);
    for(const s of [-1,1]){
      // Amber irises with a wide pupil, a catchlight and a lined ear.
      ell(head,s*.125,.04,.163,.032,.026,.032,goat?0xe4ae4b:0x915535,9);
      ell(head,s*.141,.042,.171,.022,goat?.013:.022,.025,0x241915,8);
      ell(head,s*.15,.052,.184,.006,.007,.007,ivory);
      const ear=joint(head,s*.106,.068,.002);
      ears.push(ear);
      ell(ear,s*.083,0,0,.129,.052,.035,face,8);
      ell(ear,s*.085,0,.018,.103,.035,.023,rose);
      for(const f of [-1,1]){
        const X=s*.14,Z=f*.312;
        ell(trunk,X,.575,Z,.095,.214,.143,body,8);
        taper(trunk,X,.375,Z,.074,.05,.266,knee);
        ell(trunk,X,.255,Z,.056,.065,.053,knee);
        taper(trunk,X,.16,Z,.043,.03,.197,goat?0xf4d7a8:knee);
        for(const t of [-1,1])ell(trunk,X+t*.021,.046,Z+.011,.028,.042,.057,0x362926);
        const u=X*size,v=Z*size;
        contact(x+u*cos(yaw)+v*sin(yaw),z+v*cos(yaw)-u*sin(yaw),yaw,.103*size,.14*size,.64);
      }
    }
    if(goat){
      // Back-swept horns, dark dorsal stripe, beard and upright white flag.
      ell(trunk,0,.923,-.029,.084,.045,.287,face,9);
      ell(trunk,0,.513,.035,.184,.126,.391,0xf3d7ad,9);
      ell(head,0,.115,.129,.041,.062,.155,ivory,9,.56);
      for(const s of [-1,1]){
        taper(head,s*.074,.218,-.007,.033,.046,.181,0xceb48a,8,-.38,-s*.14);
        if(!young)taper(head,s*.096,.345,-.096,.007,.035,.174,0xebd29e,8,-.96,-s*.12);
      }
      if(!young)taper(head,0,-.192,.249,.06,.012,.18,face,8,.26);
      ell(tail,0,.07,-.079,.056,.135,.073,ivory,8,-.56);
    }else{
      // Stagger locks over a smooth core. Keep the face, ears and feet dark.
      for(let j=0;j<5;j++){
        const Z=(j-2)*.184,r=.227-.016*Math.abs(j-2);
        for(let i=0;i<7;i++){
          const a=(i-3)*.74+.21*(j%2);
          ell(trunk,sin(a)*r,.694+cos(a)*r,Z,.127,.143,.148,
            i%6===0?shadow:(i+j)%3===0?ivory:fleece,7);
        }
      }
      for(let i=-1;i<=1;i++)ell(head,i*.096,.131,.049,.091,.081,.118,i?fleece:ivory);
      ell(tail,0,-.036,-.083,.097,.157,.082,fleece);
    }
    const animal=bind();
    const detail=goat?(young?
      'The kid follows the adult goat and nibbles leaves. At the dairy, the distinctive tang in cultured goat milk comes from fermentation.':
      'Look for the swept horns, upright tail and horizontal pupils. Goat milk typically has smaller fat globules than cow’s milk, so the cream tends to rise more slowly.'):(young?
      'A lamb recognises its mother by her voice, appearance and scent. The first milk it drinks is colostrum, rich in protective antibodies.':
      'The ewe grazes close to the ground with a narrow muzzle. Ewe’s milk is rich in protein and fat, giving plain yogurt a naturally thick body.');
    const watch=greet(x,z,yaw,size,1.77,.71,.27,goat?1.52:1.23,name,'Pet '+(goat?'goat':young?'lamb':'sheep'),detail);
    function update(t){
      const [lift,turn]=watch();
      t+=phase;
      const feed=(.5+.5*sin(t*.73))**2*(1-lift);
      neck.rotation.set((goat?-.58:-.29)+feed*(goat?1.27:.99)-.17*lift,turn+.12*sin(t),0);
      head.rotation.set((goat?.8:.61)-feed*.25+.044*sin(t*4.8)-.17*lift,.09*sin(t*.61),.14*lift);
      bell.rotation.x=-neck.rotation.x;
      ears.forEach((ear,i)=>ear.rotation.z=(i?1:-1)*((goat?.24:-.19)+.11*sin(t*3.2+i)+lift*.26));
      tail.rotation.y=(.16+lift*.51)*sin(t*8);
    }
    update(0);
    herd.push({x,z,animal,update});
  }
  smallStock(-61.64,-41.9,1.93,1.05,2.1,false,false);
  smallStock(-62.4,-43.7,.84,.73,5.3,false,true);
  smallStock(-65.5,-43.3,1.06,1.08,1.1,true,false);
  smallStock(-64.33,-46.09,.31,.73,4.4,true,true);
  cow(-60.15,-46.46,.57,1,.31);
  cow(-60.34,-48.54,1.32,.62,9.47,true);
  cow(-64.44,-51.52,2.49,1.013,6.68);
  cow(-67.72,-56.62,.34,.948,15.74);
  cow(-69.5,-41.85,1.77,.98,10.1,false,true);
  cow(-68.84,-43.94,1.35,.64,12.3,true,true);
  const contactGeometry=new T.BufferGeometry();
  contactGeometry.setAttribute('position',new T.Float32BufferAttribute(spots,3));
  contactGeometry.setAttribute('color',new T.Float32BufferAttribute(shade,4));contactGeometry.setIndex(faces);
  const shadows=new T.Mesh(contactGeometry,new T.MeshBasicMaterial({color:0x27140c,
    vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false}));
  scene.add(shadows);

  k.tick(t=>{
    const eye=camera.position;
    tufts.visible=shadows.visible=hypot(eye.x+65,eye.z+50)<55;
    for(const {x,z,animal,update} of herd){
      const d=hypot(x-eye.x,z-eye.z);
      animal.visible=d<78;
      if(d<48)update(k.state.reduced?0:t);
    }
  });
}
