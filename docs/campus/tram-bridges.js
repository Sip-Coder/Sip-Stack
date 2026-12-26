// Two open river spans. On both banks an inclined approach carries the
// same running line down from the glass canopy to the cut in the hillside.
import {bankHeight,cutStart,railApproach,railPier,railHalfWidth as halfWidth} from './world.js';

const {PI,sin,cos}=Math;
const iron=0x17383d,bronze=0x97592d,brass=0xeab559;
const limestone=0xe6c190,sandstone=0xc69766,cream=0xffe3af,slate=0x264748;
const sides=[-1,1],mouth=11.5,heel=8.76;
const bracket=u=>.91+1.32*Math.max(0,(mouth-u)/(mouth-heel))**2;
const braceRun=1.96,braceDrop=1.06;

export function tramBridges(k,crossings,line){
  const lights=new k.THREE.MeshBasicMaterial({color:0xffe3a0});
  for(const c of crossings){
    const {z,railY:y}=c, north=z<0;
    const enamel=north?0x145565:0x633249,roof=north?0x287578:0xa25b39;
    span(k,y,z,enamel,lights);
    canopy(k,y,z,roof,north);
    const name=north?'Headwaters rail bridge':'Quayside rail bridge';
    const detail=north?
      'Follow the curve of the iron arch. It carries the weight of the trolley into the stone piers at the banks, leaving the middle of the river open.':
      'Watch the trolley pass beneath the curved glass. Light reaches the carriage through the roof while the iron ribs carry the panes from one side of the track to the other.';
    const mark=(x,Y,Z,w,h,d)=>k.discover?.({x,y:Y,z:Z,w,h,d,name,kind:'Campus Loop',
      detail,action:'Study rail bridge',facade:true});
    mark(0,y-.62,z,22.6,.89,5.7);
    mark(0,y+4.48,z,22.6,1.58,5.54);
    for(const s of sides){
      frame(k,y,z,s,enamel,roof,lights);
      mark(s*8.68,y*.41,z,1.12,y+1.04,6.98);
      for(const side of sides)mark(s*11.4,y+2.22,z+side*2.67,.84,5.36,.78);
      approach(k,line,c,s,enamel,mark);
    }
  }
  // Limit jumps below the actual deck and curved braces in each open bay.
  function ceiling(x,z){
    const u=Math.abs(x);
    for(const c of crossings){
      const {piers,low}=railApproach(c.z);
      if(u>low||Math.abs(z-c.z)>7)continue;
      if(u<=mouth+.5){
        if(Math.abs(z-c.z)<=3.37)return c.railY-bracket(Math.max(heel,u-.18))-.19;
      }else{
        const p=line.at(c.mid+(c.z<0?x:-x));
        if(Math.abs(z-p.z)<=halfWidth(u)+.25){
          let bottom=p.y-.72;
          if(c.z>0){
            // Invert the quarter ellipse drawn below, allowing for the
            // camera near plane at the edge of each brace.
            const distance=Math.min(Math.abs(u-piers[0]),Math.abs(u-piers[1]));
            const cosine=Math.max(0,1-Math.max(0,distance-.2)/braceRun);
            bottom-=braceDrop*(1-Math.sqrt(1-cosine*cosine));
          }
          return bottom;
        }
      }
    }
    return Infinity;
  }
  return {ceiling};
}

// Cast-iron ribs below the rails. Open spandrels between the curved
// lower chord and the deck let the river and the old footbridges show.
function span(k,y,z,enamel,lights){
  const {box,rod,cyl,ball}=k;
  box(0,y-.48,z,23,.20,5.48,slate);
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

// At each end, two open lantern standards support the vault. Their
// cantilevers spring from the river piers, clear of the walking lanes.
function frame(k,y,z,hand,enamel,roof,lights){
  const {box,rod,cyl,ball}=k, x=hand*11.4;
  for(const side of sides){
    const v=z+side*2.67;
    const pos=u=>[hand*u,y-bracket(u),v];
    for(let i=0;i<6;i++){
      const a=heel+(mouth-heel)*i/6,b=heel+(mouth-heel)*(i+1)/6;
      rod(pos(a),pos(b),.15,iron,8);
      const trim=u=>[hand*u,y-bracket(u),v+side*.142];
      rod(trim(a),trim(b),.032,brass,6);
      if(i<5)rod(pos(a),[hand*b,y-.81,v],.069,enamel,6);
    }
    box(x,y-.55,v,.88,.59,.72,iron);
    box(x,y-.21,v,.93,.112,.77,brass);
    box(x,y+.12,v,.77,.59,.64,limestone);
    box(x,y+.43,v,.85,.097,.71,cream);
    cyl(x,y+2.04,v,.14,.207,3.21,enamel,10);
    for(const h of [.54,.73,3.29,3.56])cyl(x,y+h,v,.23,.23,.11,brass,10);
    // A pair of delicate braces join the post and the longitudinal beam.
    for(const dz of [-.068,.068]){
      const point=a=>[x-hand*1.31*(1-cos(a)),y+2.44+1.09*sin(a),v+dz];
      for(let i=0;i<6;i++)rod(point(i*PI/12),point((i+1)*PI/12),.044,iron,6);
    }
    for(const [h,a,b,d,c] of [
      [3.69,.327,.428,.22,roof],[3.84,.33,.36,.083,brass],
      [4.18,.297,.249,.63,lights],[4.51,.403,.36,.094,iron],
      [4.72,.156,.46,.343,roof],[5.013,.019,.088,.41,brass]
    ])cyl(x,y+h,v,a,b,d,c,8);
    for(let i=0;i<8;i++){
      const a=PI*i/4;
      rod([x+.25*cos(a),y+3.84,v+.25*sin(a)],
        [x+.31*cos(a),y+4.53,v+.31*sin(a)],.027,iron,5);
    }
    ball(x,y+4.92,v,.11,.111,.11,brass,8);
  }
  const arc=t=>[x+hand*.086,y+3.67+1.52*cos(t),z+2.67*sin(t)];
  for(let i=-6;i<6;i++)rod(arc(i*PI/12),arc((i+1)*PI/12),.052,brass,6);
}

function panels(k,name){
  const T=k.THREE,vertices=[],colors=[],tint=new T.Color();
  function quad(a,b,d,e,color){
    tint.set(color);
    for(const point of [a,b,d,a,d,e]){
      vertices.push(...point);colors.push(tint.r,tint.g,tint.b);
    }
  }
  function finish(){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
    mesh.name=name;
    mesh.castShadow=mesh.receiveShadow=true;
    k.scene.add(mesh);
  }
  return {quad,finish};
}

// Sweep the deck between matching rail samples. Trapezoids share exact
// corners even where the north-east track curves around the library.
function approach(k,line,c,hand,enamel,mark){
  const {rod,ball}=k, end=hand<0?c.edgeWest:c.edgeEast;
  const at=u=>line.at(c.mid+(c.z<0?hand:-hand)*u);
  const count=Math.ceil((end-mouth)/.74), step=(end-mouth)/count;
  const {quad,finish}=panels(k,'Campus Loop · inclined deck');
  function section(u){
    const {x,y,z}=at(u),w=halfWidth(u);
    return (side,h)=>[x,y+h,z+side*w];
  }
  let a=section(mouth);
  for(let i=1;i<=count;i++){
    const u=mouth+i*step,b=section(u);
    quad(a(-1,-.38),a(1,-.38),b(1,-.38),b(-1,-.38),slate);
    quad(a(-1,-.55),b(-1,-.55),b(1,-.55),a(1,-.55),iron);
    for(const s of sides){
      quad(a(s,-.55),a(s,-.38),b(s,-.38),b(s,-.55),enamel);
      // A low crossed lattice leaves the entire carriage window line open.
      const p=h=>a(s,h),q=h=>b(s,h);
      rod(p(-.515),q(-.515),.053,iron,6);
      rod(p(-.395),q(-.395),.038,brass,5);
      rod(p(-.32),q(-.32),.096,enamel,6);
      rod(p(-.25),q(.6),.032,enamel,5);
      rod(p(.6),q(-.25),.032,enamel,5);
      rod(p(.49),q(.49),.031,brass,5);
      rod(p(.6),q(.6),.057,iron,6);
      if(i%2===0||i===count){
        rod(q(-.34),q(.6),.058,iron,6);
        ball(...q(.623),.074,.077,.074,brass,6);
      }
    }
    if(i%3===0||i===count){
      const span=step*(i%3||3),p=at(u-span*.5);
      mark(p.x,p.y-.17,p.z,span,.85,halfWidth(u)*2);
    }
    a=b;
  }
  finish();
  retainingWalls(k,at,cutStart(hand,c.z),end);

  // South has a long, level riverside green. The northern bank rises
  // quickly to meet the line, so it only needs the first masonry pier.
  for(const u of railApproach(c.z).piers){
    if(u>=end-.65)break;
    const {x,y,z}=at(u),p=at(u-.6),q=at(u+.6);
    const {half:w}=railPier(x,c.z);
    const top=Math.min(p.y,q.y)-.55;
    const base=Math.min(-1,top-.7),h=top-base;
    k.box(x,top-h*.5,z,.87,h,2*w-.61,sandstone);
    for(const s of sides){
      const v=z+s*(w-.34),rows=Math.ceil(h/.42);
      for(let i=0;i<rows;i++){
        k.box(x,base+h*(i+.5)/rows,v,.981,h/rows-.024,.49,
          i%2?limestone:0xd2a174);
      }
      k.box(x,top-.34,v,1.07,.14,.54,cream);
    }
    k.box(x,top-.181,z,1.12,.216,2*w-.087,limestone);
    const tilt=Math.atan2(hand*(q.y-p.y),1.2), bearing=.14+Math.abs(p.y-q.y);
    k.box(x,y-.52-bearing*.5,z,1.19,bearing,2*w-.058,iron,0,0,tilt);
    if(c.z>0&&u<26){
      // Curved haunches carry each exposed girder down to its pier.
      for(const s of sides)for(const d of sides){
        const point=t=>{
          const r=u+d*braceRun*(1-cos(t)),p=at(r);
          return [p.x,p.y-.59-braceDrop*(1-sin(t)),p.z+s*(halfWidth(r)-.465)];
        };
        for(let j=0;j<5;j++)rod(point(PI*j/10),point(PI*(j+1)/10),.104,iron,7);
      }
    }
  }
}

// The inner face follows the rail bed and the coping follows the hillside.
// Overlap the lip of the terrain cut and the first course of the tunnel.
function retainingWalls(k,at,start,end){
  const {quad,finish}=panels(k,'Campus Loop · cutting walls');
  const n=Math.ceil((end-start+.36)/.64);
  const sample=i=>at(start-.18+(end-start+.36)*i/n);
  for(const s of sides){
    function profile(i){
      const {x,y,z}=sample(i),land=bankHeight(x,z+s*2.18);
      const top=Math.max(land+.13,y-.31),bottom=Math.min(land-.3,y-.68);
      return {top,bottom,point:(v,h)=>[x,h,z+s*v]};
    }
    let a=profile(0);
    for(let i=1;i<=n;i++){
      const b=profile(i),p=a.point,q=b.point;
      const strip=(v,h,w,d,color)=>quad(p(v,a.top+h),q(v,b.top+h),q(w,b.top+d),p(w,a.top+d),color);
      quad(p(2.044,a.bottom),q(2.044,b.bottom),q(2.044,b.top),p(2.044,a.top),bronze);
      quad(p(2.18,a.bottom),q(2.18,b.bottom),q(2.18,b.top),p(2.18,a.top),sandstone);
      for(let j=0;j*.31<Math.max(a.top-a.bottom,b.top-b.bottom);j++){
        const h=-.134-j*.31;
        strip(2.028,h,2.028,h-.288,(i+j)%2?limestone:0xcca378);
      }
      strip(2.018,0,2.206,0,cream);
      strip(2.018,0,2.018,-.125,limestone);
      strip(2.206,0,2.206,-.125,limestone);
      const u=sample(i-1),v=sample(i);
      quad(p(1.87,u.y-.53),q(1.87,v.y-.53),q(2.07,v.y-.53),p(2.07,u.y-.53),slate);
      a=b;
    }
  }
  const {x,y,z}=sample(0);
  k.box(x,y-1.28,z,.34,1.58,4.14,sandstone);
  finish();
}
