import {paintContext,paintedTexture} from './surface-texture.js';
// Open barrel gallery on the vineyard side of the Cask guild. All dimensions
// are in metres. The five front arches open into one continuous room.
export function barrelGallery(k){
  const {THREE:T,box,rod,cyl,ball,block,mesh}=k;
  const {PI,cos,sin}=Math;
  const face=16.64,back=20.75,west=-41.62,east=-23.6;
  const piers=[west,-39.2,-35.3,-31.4,-27.5,east];
  const iron=0x203938,verdigris=0x36716a,brass=0xdba652,oak=0x523127;
  const light=new T.MeshBasicMaterial({color:0xffe9ac});
  let seed=719;
  const rand=()=>(seed=seed*16807%2147483647)/2147483647;
  function paint(w,h,draw){
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    draw(paintContext(canvas),w,h);
    const map=paintedTexture(canvas,4);
    map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;
    return map;
  }

  // A fired brick has a darker lower arris and a chalky lip. Run the
  // courses across the cutouts rather than stretching one tile per arch.
  const brick=paint(768,384,(c,w,h)=>{
    c.fillStyle='#c9a58a';c.fillRect(0,0,w,h);
    const kiln=['#ac5041','#964837','#b2553f','#ae634c','#904133','#b75d4b','#973e39'];
    for(let row=0;row<12;row++)for(let j=-1;j<12;j++){
      const x=j*64+32*(row%2),y=row*32;
      c.fillStyle='#77362b';c.fillRect(x,y,61,29.7);
      c.fillStyle=kiln[Math.floor(rand()*kiln.length)];c.fillRect(x+1,y+2,60,27);
      c.fillStyle='#ffca9180';c.fillRect(x+1,y+28,60,1.6);
      for(let i=0;i<35;i++){
        c.fillStyle=i%2?'#ffd99121':'#4b1f2228';
        c.fillRect(x+rand()*54,y+rand()*27,1+rand()*7,1+rand()*3);
      }
    }
  });
  const limestone=paint(512,512,(c,w,h)=>{
    c.fillStyle='#fffaf0';c.fillRect(0,0,w,h);
    for(let i=0;i<9800;i++){
      c.fillStyle=i%6?'#7851391e':'#8154310b';
      c.fillRect(rand()*w,rand()*h,rand()*(i%6?3:24),rand()*(i%6?3:13));
    }
  });
  // Batch the cut stones into a single mesh per material. World-scale UVs
  // wrap the brickwork under the intrados and around the west return.
  function masonry(map,width,height){
    const pos=[],uv=[],tones=[],color=new T.Color();
    function add(g,x,y,z,tint=0xffffff,turn=0){
      g.rotateY(turn);g.translate(x,y,z);
      const {position:p,normal:n}=g.attributes;
      color.setHex(tint);
      for(let j=0;j<(g.index?.count??p.count);j++){
        const i=g.index?g.index.getX(j):j,X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);
        const top=Math.abs(n.getY(i))>.72,side=Math.abs(n.getX(i))>.72;
        pos.push(X,Y,Z);
        uv.push((side?Z:X)/width,(top?Z:Y)/height);
        tones.push(color.r,color.g,color.b);
      }
    }
    function finish(){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      g.setAttribute('color',new T.Float32BufferAttribute(tones,3));
      g.computeVertexNormals();
      mesh(g,new T.MeshLambertMaterial({map,vertexColors:true,emissiveMap:map,emissive:0x302524}));
    }
    return {add,finish};
  }
  const wall=masonry(brick,3.84,1.92),stone=masonry(limestone,1.21,1.21);
  const ashlar=[0xffe4bc,0xe6c6a0,0xf8d9b1,0xf3cfaa,0xfbe1bc];
  const blockTone=()=>ashlar[Math.floor(rand()*ashlar.length)];
  const cut=(x,y,z,w,h,d,c)=>stone.add(new T.BoxGeometry(w,h,d),x,y,z,c);
  const extrude=(shape,depth)=>new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false});
  const spring=2.54;
  function pier(x,z){
    cut(x,.16,z,.586,.428,.69,0xc49c79);
    cut(x,.405,z,.56,.072,.637,0xffe9ca);
    cut(x,1.39,z,.443,1.99,.536,0x88664d);
    for(let n=0;n<6;n++)cut(x,.6+n*.31,z,.474,.296,.557,blockTone());
    cut(x,2.318,z,.505,.087,.602,0xb79170);
    cut(x,2.399,z,.563,.098,.644,0xeccda2);
    cut(x,2.497,z,.633,.104,.701,0xffe5be);
  }
  function arch(x,z,span,yaw=0){
    const radius=span/2-.237,rise=Math.min(radius,1.425);
    const count=span<3?9:13;
    // Build only the spandrel above the curved opening, 44 cm deep.
    const panel=new T.Shape();
    panel.moveTo(-span/2,4.42);panel.lineTo(-span/2,spring);
    for(let j=0;j<=count*3;j++){
      const a=PI*(j/(count*3)-.5);
      panel.lineTo(radius*sin(a),spring+rise*cos(a));
    }
    panel.lineTo(span/2,spring);panel.lineTo(span/2,4.42);panel.closePath();
    wall.add(extrude(panel,.44),x-.22*sin(yaw),0,z-.22*cos(yaw),0xffffff,yaw);
    // Tapered limestone voussoirs follow the ellipse. The keystone projects
    // out past the ring and drops a little further into the opening.
    for(let j=0;j<count;j++){
      const key=j===(count-1)/2,a=PI*(j/count-.5),b=a+PI/count;
      const ring=new T.Shape();
      for(const dir of [1,-1])for(let step=0;step<=3;step++){
        const t=(dir===1?step:3-step)/3;
        const angle=a+.004+(b-a-.008)*t;
        const r=dir===1?(key?.323:.228):(key?-.097:-.019);
        const X=(radius+r)*sin(angle),Y=spring+(rise+r)*cos(angle);
        if(!step&&dir===1)ring.moveTo(X,Y);else ring.lineTo(X,Y);
      }
      ring.closePath();
      const d=key?.371:.302;
      stone.add(extrude(ring,d*2),x-d*sin(yaw),0,z-d*cos(yaw),key?0xffefca:blockTone(),yaw);
    }
  }

  wall.add(new T.BoxGeometry(18.24,4.54,.32),-32.68,2.16,back);
  block(-32.68,back,18.24,.32);
  // The original west wall remains a barrier. A low sill and iron grille
  // replace its opaque infill so the racks can also be seen from the vines.
  block(west,18.72,.38,4.1);
  arch(west,18.695,4.11,PI/2);
  pier(west,back);
  wall.add(new T.BoxGeometry(.364,.861,3.73),west,.374,18.695);
  cut(west,.831,18.695,.51,.131,3.74,0xf2d6ba);
  for(let j=-5;j<=5;j++){
    const z=18.695+j*.306;
    box(west,1.283,z,.036,.79,.036,iron);
    cyl(west,1.72,z,.006,.067,.156,brass,6);
  }
  for(const y of [.98,1.597])box(west,y,18.695,.082,.055,3.71,iron);
  for(const x of piers){
    pier(x,face);
    if(x!==west)block(x,face,.43,.55);
    // Oak tie beams over the piers leave the long view through all bays open.
    box(x,4.243,18.58,.18,.233,4.73,oak);
    box(x,4.131,18.58,.198,.035,4.73,verdigris);
    box(x,2.14,back-.245,.167,4.32,.175,oak);
    rod([x,3.56,back-.283],[x,4.213,back-.984],.073,oak,6);
  }
  for(let i=1;i<piers.length;i++){
    const x=(piers[i-1]+piers[i])/2;
    arch(x,face,piers[i]-piers[i-1]);
    if(i===1)continue;
    // Vented industrial pendants, on the existing task light positions.
    cyl(x,3.78,18.05,.019,.019,1.26,iron,5);
    cyl(x,3.234,18.05,.109,.109,.12,iron,9);
    cyl(x,3.119,18.05,.119,.341,.144,verdigris,12);
    cyl(x,3.04,18.05,.353,.353,.033,brass,12);
    ball(x,2.957,18.05,.184,.159,.184,light,10);
    k.beacon?.(x,2.879,18.05,.94);
  }

  // Leaded fanlights high on the rear wall cast the warm colour of the
  // neighbouring brewhouse windows without obscuring the upper barrel tier.
  const glass=paint(512,192,(c,w,h)=>{
    const glow=c.createRadialGradient(256,191,14,256,191,235);
    glow.addColorStop(0,'#fff4b3');glow.addColorStop(.54,'#f6be66');glow.addColorStop(1,'#ac572c');
    c.fillStyle=glow;c.fillRect(0,0,w,h);
    c.lineWidth=13;c.strokeStyle='#22403f';c.beginPath();
    for(const r of [.24,.71,.98]){
      c.moveTo(256-r*252,192);
      c.ellipse(256,192,r*252,r*189,0,PI,2*PI);
    }
    for(let i=1;i<10;i++){
      const a=PI*i/10;
      c.moveTo(256-60*cos(a),192-44*sin(a));
      c.lineTo(256-255*cos(a),192-191*sin(a));
    }
    c.stroke();c.lineWidth=4;c.strokeStyle='#ffde8a';c.stroke();
    c.fillStyle='#7c2636';c.beginPath();c.arc(256,192,39,PI,2*PI);c.fill();
  });
  const fan=new T.Shape();
  fan.absellipse(0,0,1.255,.955,0,PI,false);fan.closePath();
  const transom=new T.ShapeGeometry(fan);
  const pane=new T.MeshBasicMaterial({map:glass,side:T.DoubleSide});
  const uv=transom.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,.5+uv.getX(i)/2.51,uv.getY(i)/.955);
  for(const x of [-37.25,-33.35,-29.45,-25.55]){
    mesh(transom,pane,x,2.947,back-.193);
    cut(x,2.883,back-.235,2.766,.122,.22,0xffdfb3);
  }

  // Caged brass lanterns hang from the broad haunches between openings.
  for(const x of piers.slice(1,-1)){
    const z=face-.594;
    box(x,3.24,face-.24,.146,.564,.079,iron);
    rod([x,3.474,face-.26],[x,3.474,z],.028,iron,7);
    rod([x,3.18,face-.258],[x,3.452,z+.047],.021,brass,7);
    cyl(x,3.361,z,.018,.018,.25,iron,7);
    cyl(x,3.2,z,.036,.19,.137,verdigris,6);
    cyl(x,3.125,z,.199,.199,.038,brass,6);
    cyl(x,2.92,z,.147,.114,.38,light,6);
    for(let j=0;j<6;j++){
      const a=PI*j/3;
      rod([x+.148*sin(a),3.11,z+.148*cos(a)],[x+.117*sin(a),2.732,z+.117*cos(a)],.015,iron,5);
    }
    cyl(x,2.69,z,.153,.061,.097,iron,6);
    ball(x,2.617,z,.041,.062,.041,brass);
    k.beacon?.(x,2.899,z-.11,.77);
  }

  // Blue slate, copper rain goods and a recessed oak soffit.
  const slate=paint(768,512,(c,w,h)=>{
    c.fillStyle='#172a35';c.fillRect(0,0,w,h);
    for(let i=0;i<8;i++)for(let j=-1;j<16;j++){
      const x=j*48+24*(i%2),y=64*i;
      const r=c.createLinearGradient(x,y,x,y+64);
      r.addColorStop(0,'#203345');r.addColorStop(.19,'#28404f');
      r.addColorStop(.94,['#436477','#405c6a','#365769','#496978'][Math.floor(rand()*4)]);
      r.addColorStop(1,'#829396');
      c.fillStyle=r;c.fillRect(x,y,46,62);
    }
  });
  slate.repeat.x=4.7;
  const roof=new T.MeshPhongMaterial({map:slate,specular:0x373c38,shininess:12});
  for(const s of [-1,1]){
    box(-32.69,4.731,18.585+s*1.329,18.82,.183,2.886,roof,0,s*.249);
    for(const side of [-1,1])
      box(-32.69+side*9.366,4.664,18.585+s*1.329,.155,.159,2.915,verdigris,0,s*.249);
    const z=18.585+s*2.682;
    box(-32.69,4.386,z,18.85,.194,.14,verdigris);
    box(-32.69,4.328,z+s*.077,18.87,.037,.05,brass);
    box(-32.69,4.229,z-s*.096,18.79,.135,.173,iron);
    for(let j=-21;j<=21;j++)box(-32.69+j*.435,4.202,z-s*.228,.11,.16,.295,oak);
  }
  rod([-42.177,5.149,18.585],[-23.23,5.149,18.585],.126,verdigris,10);
  box(-32.69,4.454,18.58,18.34,.119,5.19,oak);
  for(const x of [west,east]){
    const tri=new T.Shape();
    tri.moveTo(-2.56,0);tri.lineTo(2.56,0);tri.lineTo(0,.686);tri.closePath();
    wall.add(extrude(tri,.344),x-.172,4.398,18.585,0xffffff,PI/2);
    cut(x,4.332,18.585,.538,.146,5.26,0xf7dfb6);
  }
  wall.finish();stone.finish();
}
