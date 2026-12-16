// Two elevated river crossings. The tunnels meet these portals at |x|=11.5.
// Only the pier foundations reach the water. Both towpaths pass under the
// projecting portal decks, with no columns or collision boxes in the lanes.
const {PI,sin,cos}=Math;
const iron=0x17383d,bronze=0x97592d,brass=0xeab559;
const limestone=0xe6c190,sandstone=0xc69766,cream=0xffe3af,slate=0x264748;
const sides=[-1,1],mouth=11.5,back=14.04;
const heel=8.76;
const bracket=(y,t,outer)=>y-.81-(outer?1.63:1.17)*(1-t)**2;

export function tramBridges(k,crossings){
  const T=k.THREE,caps=new T.Group();
  caps.name='Campus Loop · exterior portal backs';
  k.scene.add(caps);
  const lights=new T.MeshBasicMaterial({color:0xffe3a0});
  const hatch=new T.MeshBasicMaterial({color:0x131820});
  const endWall=new T.BoxGeometry(.15,5.93,7.18);
  const wall=new T.MeshLambertMaterial({color:limestone});
  const rose=roseWindow(T);
  for(const {z,railY:y} of crossings){
    const north=z<0, enamel=north?0x145565:0x633249;
    const roof=north?0x287578:0xa25b39;
    span(k,y,z,enamel,lights);
    canopy(k,y,z,roof,north);
    for(const hand of sides){
      portal(k,y,z,hand,enamel,roof,lights);
      // The exterior needs a short, dark recess behind the arch. During
      // the ride the tunnel takes its place, with an unobstructed bore.
      for(const [offset,material] of [[-.17,hatch],[0,wall]]){
        const end=new T.Mesh(endWall,material);
        end.position.set(hand*(back+offset),y+2.69,z);
        caps.add(end);
      }
      const pane=rose.clone();
      pane.position.set(hand*(back+.078),y+2.69,z);
      pane.rotation.y=hand*PI/2;
      caps.add(pane);
    }
    const name=north?'Headwaters rail bridge':'Quayside rail bridge';
    const detail=north?
      'Follow the curve of the iron arch. It carries the weight of the trolley into the stone piers at the banks, leaving the middle of the river open.':
      'Watch the trolley pass beneath the curved glass. Light reaches the carriage through the roof while the iron ribs carry the panes from one side of the track to the other.';
    const mark=(x,Y,w,h,d)=>k.discover?.({x,y:Y,z,w,h,d,name,kind:'Campus Loop',
      detail,action:'Study rail bridge',facade:true});
    mark(0,y-.62,22.6,.89,5.7);
    mark(0,y+4.48,22.6,1.58,5.54);
    for(const s of sides){
      mark(s*8.68,y*.41,1.12,y+1.04,6.98);
      mark(s*12.68,y+2.64,2.91,6.78,8.09);
    }
  }
  // Walking stays open below the portals. On a double jump, protect
  // the viewer's head at the lower edge of the curved iron brackets.
  function ceiling(x,z){
    const u=Math.abs(x);
    if(u>back+.6)return Infinity;
    for(const crossing of crossings){
      const dz=Math.abs(z-crossing.z);
      if(dz>4.52)continue;
      // The tower plinths extend a little beyond the deck, over the
      // rising approach to the library on the north-east corner.
      if(u>back+.32||dz>4.24)return crossing.railY-.5;
      const t=Math.max(0,Math.min(1,(u-heel-.16)/(back-heel)));
      return bracket(crossing.railY,t,true)-.18;
    }
    return Infinity;
  }
  return {caps,ceiling};
}

// Cast-iron ribs below the rails. Open spandrels between the curved
// lower chord and the deck let the river and the old footbridges show.
function span(k,y,z,enamel,lights){
  const {box,rod,cyl,ball}=k;
  box(0,y-.48,z,23.16,.19,5.48,slate);
  for(let i=-7;i<=7;i++)box(i*1.52,y-.624,z,.17,.14,5.61,iron);
  for(const s of sides){
    const v=z+s*2.67;
    for(const [h,t,w,c] of [[-.53,.51,.25,enamel],[-.84,.134,.38,iron],[-.76,.055,.39,brass],
      [-.29,.091,.42,brass],[-.17,.15,.35,iron],[.49,.07,.09,brass],[.63,.088,.14,iron]])
      box(0,y+h,v,23.1,t,w,c);
    // A shallow iron balustrade, below the carriage window line.
    for(let i=0;i<30;i++){
      const x=-11.4+i*.76;
      rod([x,y-.14,v],[x+.76,y+.61,v],.032,enamel,5);
      rod([x,y+.61,v],[x+.76,y-.14,v],.032,enamel,5);
      if(i%2===0)cyl(x,y+.24,v,.048,.063,.87,iron,6);
      ball(x+.38,y+.235,v,.072,.072,.072,brass,6);
    }
    const curve=x=>y-1.13-3.11*(x/8.51)**2;
    for(let i=0;i<28;i++){
      const x=-8.51+i*17.02/28,u=x+17.02/28;
      const lo=curve(x),hi=curve(u);
      const beam=(h,w,c)=>box((x+u)/2,(lo+hi)*.5+h,v,
        Math.hypot(u-x,hi-lo)+.031,w,.345,c,0,0,Math.atan2(hi-lo,u-x));
      beam(0,.275,enamel);beam(-.157,.058,brass);beam(.167,.066,iron);
      if(i%2===0){
        const top=y-.88;
        box(x,(lo+top)/2,v,.108,top-lo,.159,iron);
        if(top-lo>.6){
          rod([x,lo+.12,v],[u,top,v],.05,enamel,6);
          rod([u,top,v],[u+17.02/28,curve(u+17.02/28)+.12,v],.05,enamel,6);
          cyl(x,lo,v+s*.19,.102,.102,.062,brass,8,PI/2);
        }
      }
    }
    // A gilded compass boss at the crown of each arch.
    for(const [r,d,c] of [[.57,.22,brass],[.49,.33,enamel],[.17,.41,lights]])
      cyl(0,y-.76,v+s*d,r,r,.12,c,24,PI/2);
    for(let i=0;i<8;i++){
      const a=i*PI/4,r=i%2?.272:.304;
      box(r*cos(a),y-.76+r*sin(a),v+s*.412,i%2?.18:.271,.061,.053,brass,0,0,a);
    }
  }
  for(const s of sides){
    const x=8.67*s;
    // A single core reaches from the riverbed up to the bearing plate.
    box(x,(y-3.2)/2,z,1.04,y+1.4,6.83,sandstone);
    box(x,y-.935,z,1.33,.256,7.43,iron);
    for(let j=0;j<10;j++){
      const h=-1.65+j*.5;
      if(h<y-1.15)box(x,h,z,1.1,.466,6.95,j%2?limestone:0xd7a875);
    }
    for(const [h,w,d,c] of [[-1.24,1.23,.22,slate],[-1.05,1.3,.21,limestone],[y-1.64,1.2,.15,cream],[y-1.21,1.21,.32,slate]]){
      box(x,h,z,w,d,7.17,c);
    }
    for(const v of [-3.18,3.18]){
      cyl(x,1.02,z+v,.551,.626,5.64,v<0?0xb98859:0xd0a375,10);
      for(const h of [-.84,1.23,3.34,3.7])cyl(x,h,z+v,.637,.637,.144,cream,10);
    }
  }
}

// Five broad bays leave an uninterrupted sightline through the long
// windows. Only the roof is glazed. The central pane is a lighter ridge.
function canopy(k,y,z,roof,north){
  const {THREE:T,rod,box}=k;
  const point=(x,t)=>[x,y+3.67+1.52*cos(t),z+2.67*sin(t)];
  const t=i=>PI*(i/12-.5);
  const vertices=[],indices=[];
  for(let i=0;i<=12;i++){
    for(const x of [-mouth,mouth])vertices.push(...point(x,t(i)));
    if(i){
      const j=2*i;
      indices.push(j-2,j-1,j,j,j-1,j+1);
    }
    if(i%2===0)rod(point(-mouth,t(i)),point(mouth,t(i)),i===6?.094:.048,roof,6);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setIndex(indices);g.computeVertexNormals();
  const glass=new T.MeshPhongMaterial({color:north?0x92dcdb:0xf7d8aa,specular:0xfffbdd,
    shininess:72,transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide});
  glass.forceSinglePass=true;
  const vault=new T.Mesh(g,glass);
  vault.name='Curved glass over the Campus Loop';k.scene.add(vault);
  for(const s of sides){
    box(0,y+3.59,z+s*2.67,23,.16,.208,iron);
    box(0,y+3.69,z+s*2.67,23,.045,.247,brass);
  }
  for(let j=0;j<=5;j++){
    const x=-11.4+j*4.56;
    for(let i=0;i<12;i++)rod(point(x,t(i)),point(x,t(i+1)),.079,iron,7);
    if(j===0||j===5)continue;
    for(const side of sides){
      const v=z+side*2.67;
      box(x,y+1.75,v,.13,3.73,.144,iron);
      for(const h of [.49,.659,3.05,3.41])box(x,y+h,v,.21,.073,.234,brass);
      for(const d of sides){
        const a=r=>[x+d*(.97-.97*cos(r)),y+2.65+.88*sin(r),v];
        for(let m=0;m<5;m++)rod(a(m*PI/10),a((m+1)*PI/10),.042,iron,5);
        rod([x,y+2.63,v],[x+d*.14,y+3.4,v],.025,brass,5);
      }
    }
  }
}

// A short barrel vault and paired lantern towers announce each tunnel.
// The arch follows the same spring line and half ellipse as the bore.
function portal(k,y,z,s,enamel,roof,lights){
  const {box,rod,cyl,ball}=k;
  const x=s*12.71;
  for(const [h,w,t,d,c] of [[-.72,5.93,.19,7.99,iron],[-.53,5.83,.22,8.17,enamel],
    [-.4,5.99,.067,8.32,brass],[-.34,5.89,.079,8.23,slate]]){
    box(s*11.24,y+h,z,w,t,d,c);
  }
  for(const v of [-3.45,-1.54,1.54,3.45]){
    // Cantilever brackets above the existing promenade and its string lights.
    const outer=Math.abs(v)>3;
    const pos=t=>[s*(heel+t*(back-heel)),bracket(y,t,outer),z+v];
    for(let j=0;j<6;j++){
      const [X,Y,Z]=pos(j/6),[u,b]=pos((j+1)/6);
      const a=Math.atan2(s*(b-Y),Math.abs(u-X)),w=Math.hypot(u-X,b-Y)+.056;
      box((u+X)/2,(Y+b)/2,Z,w,outer?.28:.18,outer?.48:.2,iron,0,0,a);
      if(outer)box((u+X)/2,(Y+b)/2-.07,Z,w,.051,.51,brass,0,0,a);
      if(y-.73-Y>.16)box(X,(y-.73+Y)/2,Z,.137,y-.73-Y,.238,bronze);
      if(outer&&j<4)rod([X,Y,Z],[u,y-.78,Z],.072,enamel,6);
    }
  }
  for(const h of sides){
    const v=z+h*3.725;
    box(x,y+1.93,v,2.89,4.47,.911,sandstone);
    box(x,y+1.74,v+h*.48,2.06,3.51,.08,enamel);
    for(const j of sides){
      const b=x+j*1.22;
      box(b,y+2.27,v,.55,5.16,1.058,limestone);
      for(const a of [.36,.58,3.48,4.71])box(b,y+a,v,.64,.14,1.135,cream);
      box(b,y+2.06,v+h*.55,.2,2.77,.106,brass);
    }
    for(const [a,t,w,c] of [[.04,.6,1.23,slate],[.36,.186,1.31,brass],
      [3.39,.16,1.11,cream],[3.56,.14,1.24,brass],[4.11,.81,1.05,enamel],
      [4.6,.21,1.26,limestone],[4.76,.09,1.39,brass],[4.9,.19,1.43,iron]]){
      box(x,y+a,v,3.18,t,w,c);
    }
    const V=v+h*.574;
    // Decorative metal grilles over warm windows on the side elevations.
    box(x,y+1.97,V,1.47,2.43,.067,lights);
    for(let j=-2;j<=2;j++)box(x+j*.369,y+1.97,V+h*.07,.062,2.56,.09,iron);
    for(let j=-2;j<=2;j++)box(x,y+1.97+j*.602,V+h*.07,1.54,.065,.094,iron);
    for(let j=0;j<4;j++){
      const a=y+.763+j*.602;
      for(const d of sides)rod([x+d*.737,a,V+h*.094],[x,a+.602,V+h*.094],.029,bronze,6);
    }
    // A flared, patinated copper cap and a lit eight-sided signal lantern.
    for(const [a,r0,r1,t,c] of [[5.14,.582,.78,.43,roof],[5.42,.62,.64,.13,brass],
      [5.75,.395,.395,.62,lights],[6.08,.49,.47,.083,iron],
      [6.27,.31,.61,.29,roof],[6.56,.086,.34,.34,roof],[6.99,.018,.071,.66,brass]])
      cyl(x,y+a,v,r0,r1,t,c,8);
    for(let j=0;j<8;j++){
      const q=j*PI/4;
      cyl(x+.403*cos(q),y+5.76,v+.403*sin(q),.036,.036,.63,iron,5);
    }
    ball(x,y+6.73,v,.123,.15,.123,brass,8);
    // A repeating crested rail joins the twin corner towers to the span.
    for(const d of sides){
      const a=x+d*1.599;
      cyl(a,y+1.88,v,.186,.218,2.79,enamel,10);
      for(const t of [.56,3.23])cyl(a,y+t,v,.248,.248,.179,brass,10);
    }
  }
  const arch=(a,w,h)=>[y+3.45+h*cos(a),z+w*sin(a)];
  function band(w,h,start,end,depth,weight,c,n){
    for(let j=0;j<n;j++){
      const [a,b]=arch(PI*(j/n-.5),w,h);
      const [u,v]=arch(PI*((j+1)/n-.5),w,h);
      box(s*(start+end)*.5,(a+u)*.5,(b+v)*.5,end-start,depth,Math.hypot(a-u,b-v)+weight,
        Array.isArray(c)?c[j%c.length]:c,0,Math.atan2(a-u,v-b));
    }
  }
  band(3.67,2.26,11.42,14.17,.68,.192,sandstone,21);
  band(3.71,2.28,11.18,11.49,.647,.052,[limestone,cream],21);
  band(3.39,1.99,11.14,11.41,.122,.05,brass,21);
  band(4.02,2.66,11.05,14.42,.198,.071,roof,24);
  for(const u of [11.05,12.74,14.42])band(4.06,2.76,u-.069,u+.069,.106,.027,brass,24);
  box(s*11.103,y+5.78,z,.227,.92,.47,limestone);
  box(s*11.001,y+5.83,z,.148,.42,.42,brass,0,PI/4);
  box(x,y+6.29,z,3.53,.142,.225,brass);
}

// The shaded side of each portal reads as a lit iron-and-glass pavilion
// from the footpaths. Only the passenger camera can see past these walls.
function roseWindow(T){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const c=canvas.getContext('2d');
  c.fillStyle='#d8ad76';c.fillRect(0,0,512,512);
  for(let i=0;i<22;i++){
    c.fillStyle=i%2?'#d1a974':'#d9b782';c.fillRect(0,24*i,512,22);
    c.fillStyle='#b89363';
    for(let j=0;j<=9;j++)c.fillRect(64*j-(i%2)*32,24*i,2,23);
  }
  c.translate(256,236);
  c.scale(5.929/7.17,1);
  for(const [r,color] of [[208,'#825030'],[200,'#ffe19a'],[188,'#163535'],[166,'#d6a557'],[160,'#214b4b']]){
    c.fillStyle=color;c.beginPath();c.arc(0,0,r,0,PI*2);c.fill();
  }
  for(let j=0;j<16;j++){
    c.rotate(PI/8);c.fillStyle='#ffc055';
    c.beginPath();c.arc(0,177,4,0,2*PI);c.fill();
    c.fillStyle=j%2?'#dafafa':'#ffe0a1';
    c.beginPath();c.ellipse(0,-97,17,56,0,0,2*PI);c.fill();
    c.strokeStyle='#b77d43';c.lineWidth=3;c.stroke();
  }
  c.fillStyle='#fff6c4';c.beginPath();c.arc(0,0,33,0,2*PI);c.fill();
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  return new T.Mesh(new T.PlaneGeometry(7.17,5.929),new T.MeshBasicMaterial({map}));
}
