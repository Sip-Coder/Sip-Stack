// Little galleries along each pair of platforms. Leave the paving next
// to the train clear and face the exhibits towards incoming passengers.
const {PI,sin,cos}=Math;
const dark=0x162b31,brass=0xce8540,gold=0xffcc71,ivory=0xffeebf;
const sides=[-1,1];

export function gallery(g,name,light){
  const {box,face,panel,quad,glow}=g;
  let seed=31;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  // Vertical terracotta pots, lamps and turned brass fittings.
  function vessel(x,y,z,h,bottom,top,c){
    const pt=(i,r,dy)=>[x+r*sin(i*PI/4),y+dy,z+r*cos(i*PI/4)];
    for(let i=0;i<8;i++)quad(pt(i,bottom,0),pt(i+1,bottom,0),pt(i+1,top,h),pt(i,top,h),c,'plain',.78-.54*sin(i*PI/4));
    if(top)quad(pt(0,top,h),pt(2,top,h),pt(4,top,h),pt(6,top,h),c);
  }
  function disk(x,y,z,r,c){
    const p=a=>[x,y+cos(a)*r,z+sin(a)*r];
    for(let i=0;i<8;i++)quad([x,y,z],p(i*PI/4),p((i+.5)*PI/4),p((i+1)*PI/4),c);
  }
  function ring(x,y,z,r,c,thick=.055,tilt=0){
    const p=(a,b)=>[x+b*sin(a)*sin(tilt),y+b*cos(a),z+b*sin(a)*cos(tilt)];
    for(let i=0;i<24;i++){
      const a=PI*i/12,b=PI*(i+1)/12;
      quad(p(a,r),p(b,r),p(b,r+thick),p(a,r+thick),c,'plain',1-.38*sin(a));
    }
  }
  function cask(x,y,z,r){
    const pt=(i,d,a)=>[x+d,y+r*a*cos(i*PI/6),z+r*a*sin(i*PI/6)];
    for(let i=0;i<12;i++){
      quad(pt(i,0,1),pt(i+1,0,1),pt(i+1,1,1),pt(i,1,1),i%2?0xa4572e:0x804022);
      quad([x,y,z],pt(i,0,1),pt(i+.5,0,1),pt(i+1,0,1),i%2?0xb86332:0xaa5d2f);
    }
    ring(x-.015,y,z,r*.88,gold,.046);disk(x-.023,y,z,.084,0x66301a);
    for(const sign of sides)box(x-.043,y-.03,z+.31*r*sign,.03,1.55*r,.024,0x633321);
  }
  function fronds(x,y,z,size){
    vessel(x,y,z,.49,.24,.35,0xaa4f2e);
    vessel(x,y+.44,z,.094,.394,.394,gold);
    for(let i=0;i<18;i++){
      const a=2.4*i,len=(.46+random()*.56)*size,ht=(.64+1.38*random())*size;
      const tip=(s,h,d)=>[x+len*sin(a)*s+d*cos(a),y+.5+ht*h,z+len*cos(a)*s-d*sin(a)];
      const color=[0x267757,0x409442,0x78ba45,0x155749,0xa4c839][i%5];
      for(const s of sides)quad(tip(0,0,0),tip(.63,1,0),tip(1,.78,0),tip(.44,.63,s*.155),color,'plain',[.18,1,1,s===1?.59:1.1]);
    }
  }
  function crystal(x,y,z,h,r,c){
    const p=(i,d,a)=>[x+a*cos(PI*i/3),y+d*h,z+a*sin(PI*i/3)+.17*h*d];
    for(let i=0;i<6;i++){
      const f=i%2?.55:1;
      quad(p(i,0,r),p(i+1,0,r),p(i+1,.72,r),p(i,.72,r),c,'plain',[.11,.21,f,1.5*f]);
      quad(p(i,.72,r),p(i+1,.72,r),p(i,1,0),p(i,1,0),c,'plain',[f,f,2,2]);
    }
    glow(x-r,y+.76*h,z+.126*h,c);
  }
  function cascade(x,z){
    face(x,2.56,z,2.73,3.68,0x0c3444);
    for(let i=-2;i<=2;i++){
      const h=3.26-.17*i*i,u=z+.51*i,v=x-.72-.09*cos(i*3);
      for(let j=0;j<4;j++)box(x-.32,1.2+j*.84,u,.58,.78,.49,j%2?0x334554:0x505460);
      face(v-.16,.93+h/2,u,.54,h,0xcaf9ff,'water');
      box(v-.19,h+.93,u,.21,.08,.55,0xb4fffc);
      for(let j=0;j<12;j++)g.drop(v-.22-random()*.068,3.42-random()*.11,u+.53*(random()-.5),.89+random()*.45);
    }
    box(x-1.01,.87,z,1.85,.34,3.14,dark);
    box(x-1.01,1.045,z,1.64,.035,2.99,0x3a9eb6);
    for(let j=0;j<30;j++){
      const a=random(),b=random();
      box(x-.96-a*.6,1.06+.16*random(),z+2.53*(b-.5),.06+.19*b,.05+.095*a,.12,0xa3f5ff);
    }
    glow(x-1.29,1.27,z,light);glow(x-.95,2.8,z,light);
  }
  function market(x,z,night){
    const dye=night?0xab2745:0x117467;
    box(x-.6,1.1,z,1.29,.82,2.82,0x703b2f);
    face(x-1.26,1.18,z,2.74,.64,0xdcad78,'slats');
    box(x-.7,1.55,z,1.5,.09,2.93,brass);
    for(const s of sides)box(x-.21,2.36,z+s*1.42,.135,3.47,.13,dark);
    for(let i=-4;i<=4;i++){
      const a=z+i*.36,c=i%2?ivory:dye;
      quad([x-1.74,3.38,a-.18],[x-1.74,3.38,a+.18],[x,4.2,a+.18],[x,4.2,a-.18],c);
      face(x-1.74,3.25,a,.36,.27,c);
      if(i%3===0){
        box(x-1.21,2.93,a,.035,.56,.035,brass);
        vessel(x-1.21,2.48,a,.39,.158,.193,night?0xff7543:ivory);
        glow(x-1.43,2.73,a,0xffad49);
      }
      if(night){
        const y=1.98+.13*random();
        vessel(x-.92,1.56,a,y-1.56,.14,.14,i%2?0xaa5533:0x205841);
        vessel(x-.92,y,a,.15,.135,.054,brass);
        vessel(x-.92,y+.15,a,.19,.052,.052,dark);
      }else{
        for(let j=0;j<3;j++)vessel(x-.49-.31*j,1.59,a,.241,.16,.12,[0xffac22,0xa2ce43,0xe44322][Math.floor((4+i)/3)]);
      }
    }
  }
  function compass(x,z){
    face(x,2.58,z,3.22,3.82,0x132c46);
    for(let i=0;i<40;i++)disk(x-.1,1+random()*3.3,z+(random()-.5)*3,.016+.025*random(),ivory);
    ring(x-.21,2.58,z,1.36,gold,.069);
    ring(x-.25,2.58,z,1.22,brass,.032);
    for(let i=0;i<16;i++){
      const a=i*PI/8,r=i%2?.59:i%4?.88:1.35;
      const p=(b,t)=>[x-.4,2.58+t*cos(b),z+t*sin(b)];
      for(const s of sides)quad(p(a,0),p(a+s*.32,.255),p(a,r),p(a,r),s<0?ivory:brass);
    }
    disk(x-.48,2.58,z,.18,light);glow(x-.5,2.58,z,light);
  }
  for(const side of sides){
    const z=side*4.72;
    // An arriving rider sees one bay at the entrance and another on exit.
    for(const x of [-1.55,7.96]){
      switch(name){
        case 'Source':
          cascade(x,z);fronds(x-1.25,.72,z+side*1.76,.74);break;
        case 'Compass Court':
          compass(x,z);break;
        case 'Library':
          for(let i=-1;i<=1;i++){
            face(x,2.59,z+i*1.46,1.45,3.74,0xffe6ba,'books');
            box(x-.055,2.61,z+i*1.46-.73,.19,3.76,.093,brass);
          }
          for(const h of [1.46,3.11,4.47])box(x-.115,h,z,.18,.082,4.5,brass);
          for(const s of sides)box(x-.55,2.34,z+.305*s,.064,3.14,.064,0xbf8051);
          for(let i=0;i<8;i++)box(x-.55,1+i*.39,z,.088,.069,.66,gold);
          break;
        case 'Energy':
          face(x,2.58,z,3.64,3.8,0x361e51);
          for(const t of [0,.85])ring(x-1.29,2.73,z,1.21,gold,.072,t);
          for(const a of [-1.31,1.31,0]){
            vessel(x-1.25,.72,z+a,.44,.52,.39,brass);
            crystal(x-1.25,1.16,z+a-.23,a?1.69:2.96,.4,a?0xff8ce8:light);
          }
          break;
        case 'Steep':
          for(const s of sides)face(x,2.61,z+s*.95,1.9,3.77,0xc9ffc7,'glass');
          for(const s of [-1,0,1])fronds(x-.9,.72,z+1.07*s,s?.86:1.46);
          break;
        case 'Culture':
        case 'Stall':market(x,z,name==='Culture');break;
        case 'Bridge':
          face(x,2.54,z,3.34,3.63,0x102946);
          box(x-1,.884,z,2.22,.34,3.17,0x216486);
          for(let i=-3;i<=3;i++)crystal(x-.78-random(),1.06,z+.426*i,1.29+random()*1.84,.27,i%2?0x59f5ee:0x7579f7);
          break;
        case 'Cask':
          face(x,2.59,z,3.53,3.75,0xbb967a,'slats');
          for(let j=0;j<3;j++)for(let i=0;i<3-j;i++)cask(x-1.17,1.28+j*.92,z+1.06*(i-1+j*.5),.522);
          break;
      }
    }
    // The side wall continues the theme as the train draws alongside.
    for(const x of [-5.95,2.38]){
      if(name==='Library')panel(x,2.55,7.94*side,7.44,3.72,ivory,'books');
      if(name==='Steep')panel(x,2.55,7.94*side,7.44,3.72,0x8ac9a7,'glass');
      if(name==='Source')panel(x,2.55,7.94*side,7.44,3.72,0x218598,'water');
      if(name==='Cask')panel(x,2.55,7.94*side,7.44,3.72,0xac8056,'slats');
      if(name==='Culture'||name==='Stall'){
        for(let i=-3;i<=3;i++){
          const y=3.75+.057*i*i;
          vessel(x+i,y,side*4,.51,.174,.214,i%2?0xffad50:0xff6559);
          glow(x+i,y+.2,side*3.74,0xffba68);
        }
      }
    }
  }
}

// Open the outer wall of the long tunnels at intervals. These recessed,
// arched shop windows preview the district as the carriage rounds a bend.
export function alcove(g,x,w,s,name,tile,light){
  const {quad,box,panel,glow}=g;
  const point=(u,y,z)=>[x+u,y,z*s];
  const r=w*.37;
  const tex={Source:'water',Library:'books',Cask:'slats',Steep:'glass',Bridge:'water'}[name];
  // The arch is dressed stone with a brass inner lip.
  const arch=(j,z,pad=0)=>point(-(r+pad)*cos(j*PI/12),1.98+(1.13+pad)*sin(j*PI/12),z);
  for(let i=0;i<12;i++){
    const a=arch(i,3.25),b=arch(i+1,3.25);
    quad(a,b,[b[0],3.45,b[2]],[a[0],3.45,a[2]],0x655a53);
    quad(arch(i,3.2),arch(i+1,3.2),arch(i+1,3.2,.15),arch(i,3.2,.15),i%2?gold:brass);
    quad(a,b,arch(i+1,5.65),arch(i,5.65),dark);
  }
  for(const sign of sides){
    const a=sign*r,b=sign*w/2;
    quad(point(a,.7,3.25),point(b,.7,3.25),point(b,3.45,3.25),point(a,3.45,3.25),0x817166,'brick');
    quad(point(a,.7,3.25),point(a,.7,5.65),point(a,2,5.65),point(a,2,3.25),light,tex||'tile',[.44,.24,.65,.52]);
    box(x+a,1.35,3.2*s,.125,1.29,.13,brass);
  }
  panel(x,.17,s*3.25,w,1.15,tile,'tile',[.1,.14,.9,.8]);
  box(x,.71,s*4.46,w,.075,2.5,0x564736);
  box(x,.78,s*3.15,w,.065,.16,brass);
  panel(x,1.944,s*5.65,w,2.46,0x364155);
  if(tex)panel(x,1.94,s*5.6,w,2.44,light,tex);
  glow(x+r-.15,1.62,3.56*s,light);
  if(name==='Energy'||name==='Bridge'){
    for(let j=-2;j<3;j++){
      const dx=j*r*.35,h=1+.66*cos(j*4);
      for(const a of sides)quad(point(dx,.76,4.26),point(dx+.26*a,.76,4.35),point(dx+.19*a,.8+h,4.35),point(dx,1.15+h,4.26),a>0?tile:light);
    }
  }else if(name==='Steep'||name==='Source'){
    for(let j=-7;j<8;j++){
      const dx=j*r*.13,h=1+.44*cos(j*4);
      quad(point(dx,.76,4.12),point(dx+.27,1.34,4.35),point(dx+.38,h+.97,4.22),point(dx,1.43,4.34),j%2?0x367649:0x5faa71);
    }
  }else{
    for(let j=-2;j<=2;j++){
      const a=x+j*r*.34,y=1.98+.37*cos(j*1.4);
      box(a,y+.53,s*4.22,.021,1.09,.019,brass);
      box(a,y,s*4.22,.178,.28,.175,j%2?ivory:light);
      glow(a-.07,y,s*4.08,light);
    }
  }
}
