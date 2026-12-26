import {decision} from './terrace-activity.js';
import {paintContext,paintedTexture} from './surface-texture.js';

const {PI,sin,cos}=Math;
const cream=0xfff0cb,walnut=0x643922,honey=0xb17442,teal=0x14504c,gold=0xe6aa53,
  steel=0x95a8ad,aluminium=0xd6e2de,iron=0x344145,black=0x20282b,
  red=0xa13a32,blue=0x286383;

export function backLevel(x,z){
  if(Math.abs(x)<1.65)return 'Service corridor';
  if(x<0)return z<-15?'Keg room':'Purchasing office';
  return z<-15?'Receiving':'Kitchen';
}

function order(root,redraw){
  const slip=document.createElement('p'),result=document.createElement('p');
  result.setAttribute('role','status');
  const change=document.createElement('button');
  change.type='button';
  change.style.gridColumn='1 / -1';
  const choices=[0,1,2,3].map(i=>{
    const b=document.createElement('button');
    b.type='button';
    b.textContent=i===0?'0 cases':i+' case'+(i===1?'':'s');
    return b;
  });
  const quantities=document.createElement('div');
  quantities.className='terrace-quantities';
  quantities.append(...choices);
  root.append(slip,quantities,result,change);
  function ticket(weekend){
    const par=weekend?48:36,stock=weekend?11:19,due=12;
    const need=Math.max(0,par-stock-due),cases=Math.ceil(need/12);
    slip.textContent=(weekend?'Saturday':'Tuesday')+' · Target '+par+' bottles of tonic. You have '+stock+' and expect '+due+' more before service. How many extra cases of 12 will you order?';
    result.textContent='';
    choices.forEach((button,i)=>{
      button.setAttribute('aria-pressed','false');
      button.onclick=()=>{
        for(const b of choices)b.setAttribute('aria-pressed',String(b===button));
        const total=stock+due+i*12;
        result.textContent=i===cases?
          'Correct. '+par+' − '+stock+' − '+due+' = '+need+' bottles. Round up to '+cases+' full case'+(cases===1?'':'s')+' for '+total+' in stock. Check space and dates before confirming.':
          i<cases?'You would be '+(par-total)+' bottles short. Count the incoming stock, then round up to a full case.':
            'You would have '+total+' bottles. Can you meet the target with fewer cases and tie up less cash?';
        result.scrollIntoView({block:'nearest'});
        redraw();
      };
    });
    change.textContent=weekend?'Try Tuesday’s order':'Try Saturday’s order';
    change.onclick=()=>{ticket(!weekend);slip.scrollIntoView({block:'nearest'});redraw()};
  }
  ticket(false);
}

// Shared printing for all four rooms, from overhead wayfinding to the small
// labels on the cases and keg collars. One atlas and one draw per visit.
function printShop(k){
  const T=k.THREE,sheet=document.createElement('canvas');
  sheet.width=sheet.height=1024;
  const c=paintContext(sheet),cache=new Map(),positions=[],uv=[];
  function plate(text,x,y,z,w,h,color=teal,angle=0){
    const id=text+color;
    if(!cache.has(id)){
      const index=cache.size,u=index%2*512,v=Math.floor(index/2)*48;
      cache.set(id,[u,v]);
      c.fillStyle='#'+color.toString(16).padStart(6,'0');c.fillRect(u,v,512,48);
      c.fillStyle='#ffefc7';c.textAlign='center';c.textBaseline='middle';
      c.font='bold 34px sans-serif';c.fillText(text,u+256,v+25,486);
      c.fillStyle='#eab669';c.fillRect(u+4,v+4,4,40);c.fillRect(u+504,v+4,4,40);
    }
    const [u,v]=cache.get(id);
    for(const [a,b] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
      positions.push(x+(a-.5)*w*cos(angle),y+(b-.5)*h,z-(a-.5)*w*sin(angle));
      uv.push((u+2+508*a)/1024,1-(v+2+44*(1-b))/1024);
    }
  }
  function finish(){
    const map=paintedTexture(sheet,3);map.colorSpace=T.SRGBColorSpace;
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    k.mesh(g,new T.MeshBasicMaterial({map}));
  }
  return {plate,finish};
}

function serviceHall(k,plate,light){
  const {box,block}=k;
  const sides=[-1,1];
  function partition(x,z,w,d,color){
    box(x,2.15,z,w,4.3,d,color);
    box(x,.115,z,w+.037,.23,d+.037,iron);
    box(x,3.95,z,w+.045,.24,d+.045,teal);
    block(x,z,w,d);
  }
  const porcelain=0xe3dec8,slate=0x879b9f;
  box(0,-.07,-15,20,.14,14,0xb7aea0);
  box(0,4.36,-15,20,.12,14,porcelain);
  partition(0,-22,20,.18,porcelain);
  partition(-5.83,-15,8.34,.18,porcelain);
  for(const [x,w] of [[4.25,5.16],[9.62,.76]])partition(x,-15,w,.18,porcelain);
  box(8.03,3.54,-15,2.48,1.52,.18,porcelain);
  box(8.03,2.79,-15,2.55,.14,.28,teal);
  plate('RECEIVING',8.03,2.47,-14.846,2.1,.34);
  plate('KITCHEN',8.03,2.47,-15.154,2.1,.34,teal,PI);
  box(8.03,2.47,-15,2.12,.36,.286,teal);

  for(const s of sides){
    partition(s*10,-15,.17,14,porcelain);
    for(const z of [-11.55,-18.55]){
      const x=1.65*s,cold=z<-15&&s<0;
      const label=backLevel(5*s,z).toUpperCase();
      // Each branch stays open across a 2.4m aisle. Trim the openings
      // with contrasting jambs so the route reads from the dining room.
      for(const side of sides){
        partition(x,z+side*2.35+.05,.18,2.3,cold?slate:porcelain);
        box(x,1.41,z+side*1.22,.265,2.82,.116,teal);
        box(x,1.02,z+side*1.22,.28,.065,.135,gold);
      }
      box(x,3.56,z,.18,1.5,2.55,porcelain);
      box(x,2.79,z,.29,.14,2.63,teal);
      plate(label,x-.11*s,3.16,z,2.73,.42,teal,-s*PI/2);
      plate(s<0?'DINING ROOM  →':'←  DINING ROOM',x+.11*s,3.16,z,2.64,.42,teal,s*PI/2);
      box(5.79*s,.001,z,8.04,.004,6.8,cold?slate:z<-15?0xb8b2a0:s>0?0xddcdb5:0xb78555);
      for(let j=-4;j<=4;j++){
        box(5.79*s,.004,z+.722*j,8.06,.003,.012,cold?steel:0x896f58);
        box(5.79*s+(j*.831),.004,z,.012,.003,6.78,cold?steel:0x896f58);
      }
      for(const offset of [-1.96,1.96]){
        box(5.8*s,4.11,z+offset,6.55,.09,.44,steel);
        box(5.8*s,4.053,z+offset,6.41,.035,.33,light);
      }
    }
    box(s*1.34,.009,-15,.052,.014,14,gold);
    box(s*1.28,.009,-15,.032,.014,14,teal);
  }
  box(0,.006,-15,2.49,.008,14,0x38635c);
  for(const z of [-11.55,-18.55]){
    box(0,3.27,z,3.22,.55,.12,walnut);
    plate('←   '+backLevel(-5,z).toUpperCase()+'     /     '+backLevel(5,z).toUpperCase()+'   →',0,3.27,z+.063,3.12,.44);
    plate('↑   DINING ROOM',0,3.27,z-.063,3.12,.44,teal,PI);
    for(const s of sides)box(1.19*s,3.91,z,.04,.79,.04,gold);
    box(0,4.17,z,1.86,.19,.4,light);
  }
  plate('SUNSET TERRACE    •    STAFF',0,2.53,-21.889,3.06,.41);
}

function purchasing(k,plate,light){
  const {box,cyl,block}=k;
  const x=-5.7,z=-13.32;
  // Desk, stock records, annotated paper slip and order screen.
  box(x,.86,z,3.74,.126,1.12,walnut);
  box(x,.828,z+.554,3.75,.049,.037,gold);
  for(const s of [-1,1]){
    const u=x+s*1.38;
    box(u,.43,z,.79,.83,.96,honey);
    for(let i=0;i<3;i++){
      box(u,.18+.239*i,z+.501,.72,.219,.075,walnut);
      box(u,.214+.239*i,z+.549,.23,.034,.048,gold);
    }
  }
  block(x,z,3.74,1.12);
  box(x,1.08,z,.141,.33,.13,iron);
  box(x,.943,z,.55,.04,.27,iron);
  box(x,1.48,z,1.04,.61,.08,black);
  box(x,1.48,z+.044,.98,.55,.018,0xd9e0c3);
  plate('ORDER    /    TONIC',x,1.665,z+.057,.956,.144);
  for(let j=0;j<3;j++)plate(['PAR TARGET','ON HAND','ON ORDER'][j],x,1.53-j*.119,z+.057,.8,.093,iron);
  box(x,.938,z+.34,.76,.03,.24,iron);
  for(let j=-5;j<=5;j++)for(let i=0;i<4;i++)box(x+.065*j,.961,z+.27+.05*i,.055,.017,.035,steel);
  box(x+1,.956,z+.06,.6,.06,.79,teal);
  box(x+1,.993,z+.06,.54,.02,.71,cream);
  for(let j=-3;j<=3;j++)box(x+1,1.006,z+.06+.064*j,.37,.007,.012,steel);
  box(x+1.16,1.026,z+.164,.024,.022,.37,red,.37);
  cyl(x-1.17,1.18,z,.036,.036,.53,gold);
  cyl(x-1.17,.953,z,.19,.23,.056,gold);
  cyl(x-1.17,1.485,z,.145,.292,.296,teal);
  cyl(x-1.17,1.337,z,.283,.288,.026,light);
  // Sales mix and contribution board.
  box(x,2.38,-14.83,3.94,1.56,.14,walnut);
  box(x,2.38,-14.749,3.79,1.43,.042,teal);
  plate('WEEKLY SALES    /    GLASSES',x,2.826,-14.72,3.4,.34);
  for(let i=0;i<3;i++){
    const width=[60,40,23][i]*.0315;
    plate(['CITRUS','COFFEE','TEA'][i],x-1.11,2.431-i*.278,-14.72,1.17,.21);
    box(x-.45+width/2,2.431-i*.278,-14.706,width,.145,.046,[gold,cream,0xc87744][i]);
  }
  block(-9.14,-12.79,1.42,3.47);
  for(const s of [-1,1])box(-9.14,1.24,-12.79+s*1.66,1.4,2.48,.09,walnut);
  for(let i=0;i<5;i++){
    box(-9.14,.12+.56*i,-12.79,1.4,.048,3.35,honey);
    if(i===4)break;
    for(let j=0;j<14;j++){
      const v=-14.23+.21*j;
      box(-8.8,.38+.56*i,v,.61,.46,.187,[teal,iron,red,honey][(j+i)%4]);
      box(-8.489,.436+.56*i,v,.021,.191,.11,cream);
    }
  }
  // Keep the hit area flush with the monitor so the sales board behind
  // the desk can be read from the same place.
  k.discover({x,y:1.23,z,w:3.74,h:1.12,d:1.12,name:'Write a purchase order',
    kind:'Purchasing office · Stock control',action:'Place order',
    detail:'Set a stock target (par) using expected guests, drinks per guest and a buffer. Subtract stock on hand and confirmed deliveries. Round up to full cases.',
    activity:order});
  k.discover({x,y:2.43,z:-14.71,w:3.9,h:1.47,d:.26,name:'Menu performance',
    kind:'Purchasing office · Category management',action:'Review sales',
    detail:'Compare drinks by sales volume and contribution. Subtract ingredient cost from the price per glass, then multiply by glasses sold. That money still has to cover labour and overhead.',
    activity:decision('Citrus sold 60 glasses at €3 contribution each. Coffee sold 40 at €5 each. Which earned more toward overhead?',[
      ['Citrus','Citrus contributes €180. It sells faster, but multiply both margins by their sales counts.'],
      ['Coffee','Coffee contributes €200 against €180 for citrus. Keep citrus if it fills a gap for guests who avoid caffeine. Check prep time and waste before changing the menu.']
    ])});
}

function kitchen(k,tools,plate,light){
  const {box,cyl,rod,ball,block}=k;
  const x=5.7,z=-13.33;
  // The prep line leaves a full aisle at the right for receiving.
  block(5.1,z,4.18,.97);
  box(5.1,.955,z,4.18,.094,.97,aluminium);
  box(5.1,.81,z,4.06,.22,.88,steel);
  box(5.1,.213,z,4.01,.072,.83,steel);
  for(const s of [-1,1])for(const t of [-1,1])
    cyl(5.1+s*1.92,.47,z+t*.362,.048,.048,.94,iron,8);
  plate('KITCHEN PASS',5.1,.811,z+.448,1.96,.194);
  for(const u of [3.36,3.98,4.61,5.23]){
    for(let i=0;i<8;i++)cyl(u,.269+i*.034,z,.213,.18,.038,cream,18);
    cyl(u,1.134,z-.125,.16,.172,.264,steel,16);
    cyl(u,1.273,z-.125,.182,.167,.034,aluminium,16);
    cyl(u,1.307,z-.125,.038,.038,.032,black,8);
  }
  for(const u of [5.76,6.35,6.91]){
    cyl(u,1.025,z,.199,.121,.046,cream,24);
    cyl(u,1.053,z,.158,.128,.018,0xd49041,16);
    for(let i=0;i<8;i++)ball(u+.094*cos(i*.79),1.071,z+.094*sin(i*.79),
      .064,.029,.046,[0x77913f,0xde5424,0x81a53d,cream][i%4],7);
  }
  // Vented hood, overhead ticket rail, task lamps and warming cupboards.
  box(5.09,3.77,z,1.25,1.06,.83,steel);
  box(5.09,3.16,z,4.44,.38,1.36,steel);
  box(5.09,2.915,z,4.55,.147,1.47,aluminium);
  for(let i=0;i<30;i++)box(3.116+i*.136,3.16,z+.69,.065,.176,.034,iron);
  for(const u of [3.75,5.15,6.55]){
    rod([u,2.87,z],[u,2.4,z],.028,iron);
    cyl(u,2.32,z,.083,.257,.226,0xc77b44,18);
    cyl(u,2.21,z,.247,.247,.017,light,18);
  }
  box(3.98,1.93,z+.324,1.58,.092,.06,iron);
  for(const s of [-1,1])box(3.98+s*.75,1.466,z+.324,.034,.96,.036,steel);
  for(const [i,title] of ['07   /   2','09   /   4','12   /   3'].entries()){
    const u=3.62+i*.36;
    box(u,1.748,z+.322,.264,.34,.022,cream);
    plate(title,u,1.838,z+.34,.247,.066,i===2?red:teal);
    for(let j=0;j<4;j++)box(u,1.749-j*.042,z+.341,.156,.012,.012,iron);
  }
  for(let j=0;j<4;j++){
    const u=3.37+j*.953;
    box(u,1.191,-8.53,.932,2.38,.72,steel);
    for(const h of [.65,1.74]){
      box(u,h,-8.915,.83,.97,.075,iron);
      box(u,h,-8.964,.685,.666,.044,black);
      box(u,h+.383,-9.017,.62,.034,.097,aluminium);
      box(u+.303,h+.44,-9.148,.052,.028,.036,light);
    }
  }
  block(4.8,-8.55,3.88,1);
  tools.staff({name:'Sofia',role:'Chef',man:false,x:6.35,z:-13.86,yaw:0,job:'chef',shirt:0xfffdf4,apron:teal});
  block(6.35,-13.86,.57,.45);
  k.discover({x,y:1.32,z,w:3.35,h:2.01,d:1.08,name:'Kitchen pass',
    kind:'Sofia · Chef',action:'Check ticket',
    detail:'The expediter matches dishes and drinks to the ticket, checks allergies with the kitchen and bar, and calls for the table’s server. A guest at Table 4 reports a milk allergy. A spoon used in cream touches their fruit plate.',
    activity:decision('Which plate should leave the pass?',[
      ['Remove the fruit','Milk protein can remain on the plate. Pause service and flag the allergy to the whole team.'],
      ['Remake safely','Yes. Start over with verified ingredients, clean hands, fresh utensils and a cleaned and sanitised station. If the team cannot manage cross-contact, tell the guest before serving.']
    ])});
}

function kegRoom(k,plate,light){
  const {box,cyl,rod,block}=k;
  // Chilled keg bank. Follow a line from the coupler through the bundle
  // to the bar, with the gas supply secured separately at the right.
  for(let i=0;i<=12;i++)box(-9.81+i*.656,1.8,-21.89,.014,3.6,.022,steel);
  const z=-20.78;
  block(-5.72,z,6.81,1.88);
  box(-5.72,.14,z,6.81,.19,1.88,iron);
  box(-5.72,.246,z,6.83,.039,1.89,steel);
  box(-5.72,2.701,-21.15,6.42,.81,.74,steel);
  box(-5.72,2.701,-20.758,6.23,.727,.073,aluminium);
  for(let i=-2;i<=2;i++){
    const u=-5.72+1.23*i;
    cyl(u,2.7,-20.701,.313,.313,.065,iron,18,PI/2);
    for(let j=0;j<8;j++)box(u,2.7,-20.651,.52,.021,.044,steel,0,0,PI*j/8);
    cyl(u,2.7,-20.621,.074,.074,.056,black,12,PI/2);
  }
  for(let i=0;i<8;i++){
    const x=-8.65+i*.684,v=z+.35;
    const color=i<4?blue:red;
    cyl(x,.691,v,.244,.244,.79,steel,22);
    for(const h of [.335,.568,.824,1.03])
      cyl(x,h,v,.258,.258,h<.4||h>1?.13:.039,aluminium,22);
    for(const h of [.348,1.029])box(x,h,v+.26,.135,.053,.023,iron);
    cyl(x,1.098,v,.208,.208,.014,iron,18);
    cyl(x,1.14,v,.079,.085,.083,aluminium,12);
    box(x,.702,v+.242,.211,.158,.028,cream);
    box(x,.736,v+.26,.208,.057,.014,color);
    box(x,.669,v+.26,.104,.023,.015,iron);
    if(i%2===0){
      cyl(x,1.222,v,.058,.063,.117,gold);
      rod([x,1.228,v],[x+.147,1.305,v],.026,black);
      rod([x,1.272,v],[x+.07,1.521,v-.11],.019,color);
      rod([x+.07,1.521,v-.11],[x+.07,2.04,z-.336],.019,color);
      rod([x,1.234,v],[x-.175,1.646,z-.33],.014,iron);
    }else cyl(x,1.191,v,.078,.078,.043,color);
  }
  // Gas manifold below, insulated trunk carrying separate beer lines above.
  rod([-8.94,1.65,z-.33],[-2.98,1.65,z-.33],.047,steel);
  rod([-8.94,2.04,z-.33],[-3.01,2.04,z-.33],.068,iron);
  rod([-3.01,2.04,z-.33],[-3.01,2.04,-21.91],.068,iron);
  for(const x of [-8.75,-6.22,-4.39]){
    box(x,1.84,-21.85,.113,.643,.08,iron);
    for(const h of [1.65,2.04])box(x,h,-21.47,.091,.091,.717,steel);
  }
  for(let i=0;i<2;i++){
    const x=-3.52+i*.484;
    cyl(x,.878,z-.02,.176,.176,1.22,teal,16);
    cyl(x,1.552,z-.02,.074,.176,.144,teal,16);
    cyl(x,1.669,z-.02,.052,.052,.112,gold);
    cyl(x,1.779,z+.06,.108,.108,.098,iron,14,PI/2);
    cyl(x,1.779,z+.115,.089,.089,.022,cream,14,PI/2);
    rod([x,1.779,z+.133],[x+.034,1.835,z+.133],.009,black);
    rod([x,1.688,z-.02],[x,1.646,z-.33],.018,iron);
    cyl(x,1.178,z-.02,.18,.18,.169,cream,16);
    for(const h of [.559,.984]){
      cyl(x,h,z-.02,.183,.183,.047,iron,16);
      box(x,h,-21.443,.053,.055,.94,iron);
    }
  }
  box(-3.68,2.09,z-.158,.074,.097,.314,steel);
  box(-3.68,2.09,z,1.175,.296,.08,iron);
  box(-3.68,2.09,z+.043,1.086,.211,.028,light);
  plate('LAGER    /    3 °C',-3.68,2.09,z+.064,1.044,.204,blue);
  plate('KEG ROOM   /   DRAFT',-5.7,3.411,-21.882,3.65,.519,blue);
  plate('CONNECTED    /    RESERVE',-6.2,.143,-19.826,2.2,.155,blue);
  k.discover({x:-5.7,y:1.36,z:-20.42,w:4.96,h:2.68,d:1.1,name:'Draft beer system',
    kind:'Keg room · Line care',action:'Check draft',
    detail:'Trace the hose from keg to cooler line. Keep a stable temperature to the tap. This house serves lager at 3 °C. If a CO₂ alarm sounds, evacuate, keep others out and follow the emergency plan.',
    activity:decision('The Brewers Association recommends line cleaning at least every 14 days. It’s day 14 and the beer looks clear. What now?',[
      ['Clean on schedule','Yes. Trained staff clean and rinse the system, verify it is safe, and log the work. Follow any stricter local or supplier schedule.'],
      ['Wait for haze','Visible haze is an unreliable warning. Deposits can build up in clear lines. Arrange cleaning today.']
    ])});
}

function receiving(k,tools,plate){
  const {box,cyl,block}=k;
  // Loading shutter, dock guards, inspection scale and probe.
  for(let i=0;i<17;i++)box(5.4,.1+i*.176,-21.82,4.46,.16,.099,steel);
  for(const s of [-1,1]){
    box(5.4+2.26*s,1.54,-21.78,.14,3.08,.18,iron);
    cyl(5.4+2.24*s,.49,-21.42,.077,.077,.98,gold);
    for(const h of [.61,.81])cyl(5.4+2.24*s,h,-21.42,.08,.08,.076,black);
    block(5.4+2.24*s,-21.42,.18,.18);
  }
  plate('RECEIVING   /   BAY  01',5.4,2.61,-21.76,3.61,.46);
  const z=-20.28;
  block(5.55,z,3.63,.94);
  box(5.55,.46,z,3.52,.91,.78,teal);
  box(5.55,.934,z,3.63,.094,.94,honey);
  plate('CHECK IN    /    COLD GOODS',5.55,.663,z+.402,2.42,.279);
  box(4.65,1.079,z,.921,.171,.643,iron);
  box(4.65,1.183,z,.979,.054,.65,aluminium);
  box(4.65,1.092,z+.333,.49,.101,.04,black);
  plate('4.0 kg',4.65,1.092,z+.358,.393,.083,black);
  for(let i=0;i<4;i++){
    const u=4.35+i*.198;
    box(u,1.389,z,.176,.359,.153,cream);
    box(u,1.371,z,.181,.151,.158,blue);
    box(u,1.596,z,.173,.058,.081,cream);
    cyl(u,1.648,z,.029,.029,.049,blue);
  }
  box(5.44,1.007,z+.03,.187,.05,.36,red);
  box(5.44,1.036,z+.03,.125,.011,.089,aluminium);
  cyl(5.44,1.007,z-.29,.008,.008,.293,steel,6,PI/2);
  box(6.31,1.014,z,.715,.061,.565,cream);
  for(let j=0;j<8;j++)box(6.31,1.05,z+.2-j*.059,.56,.006,.006,steel);
  tools.staff({name:'Bruno',role:'Receiver',man:true,x:6.35,z:-20.95,yaw:0,job:'receiver',shirt:0xb0d5e3,apron:iron});
  block(6.35,-20.95,.55,.46);
  k.discover({x:5.55,y:1.14,z,w:3.63,h:1.88,d:1.04,name:'Check a delivery',
    kind:'Bruno · Receiving',action:'Check milk',
    detail:'Match the purchase order to the supplier, count, pack size and lot. Inspect seals and dates. Our chilled milk contract requires 4 °C or colder. Your calibrated probe confirms 7 °C on arrival.',
    activity:decision('The seals are intact. What do you do?',[
      ['Accept and chill','The load fails our temperature specification. Chilling cannot undo time spent too warm.'],
      ['Reject and log','Correct. Keep it out of stock. Record the lot, temperature and rejected quantity, request a credit and alert the kitchen. Move accepted cold goods straight to cold storage.']
    ])});

  const x=9.11;
  block(x,-19.36,1.16,4.53);
  for(const s of [-1,1])for(const t of [-1,1])
    box(x+s*.522,1.298,-19.36+t*2.16,.093,2.596,.09,iron);
  for(let i=0;i<4;i++){
    const y=.218+i*.725;
    box(x,y,-19.36,1.063,.084,4.37,steel);
    box(x-.554,y,-19.36,.051,.127,4.37,gold);
    if(i===3)break;
    for(let j=0;j<5;j++){
      const v=-20.96+j*.803;
      box(x,y+.314,v,.847,.538,.775,0xbd8a53);
      box(x-.427,y+.314,v,.015,.317,.611,cream);
      plate(j<2?'28 SEP':'21 SEP',x-.444,y+.335,v,.545,.134,j<2?teal:red,-PI/2);
      box(x,y+.584,v,.849,.012,.093,0xe4c287);
    }
  }
  plate('TONIC    /    12 BOTTLES',x-.588,2.42,-19.36,2.82,.37,teal,-PI/2);
  k.discover({x:x-.544,y:1.26,z:-19.36,w:.26,h:2.39,d:4.36,name:'Stock rotation',
    kind:'Receiving · Dry storage',action:'Rotate cases',
    detail:'Keep cases off the floor and date codes visible. It’s 14 September. Today’s tonic has a 21 September best-before date. Yesterday’s delivery is dated 28 September.',
    activity:decision('Which case goes out to the bar first?',[
      ['21 September','Yes. Use the earliest date first. When dates match, use the oldest delivery first (FIFO).'],
      ['28 September','Check the date before the arrival sequence. Today’s shipment has less time left.']
    ])});
}

export function terraceBack(k,tools){
  const {plate,finish}=printShop(k);
  const light=new k.THREE.MeshBasicMaterial({color:0xfff3d0});
  serviceHall(k,plate,light);
  purchasing(k,plate,light);
  kitchen(k,tools,plate,light);
  kegRoom(k,plate,light);
  receiving(k,tools,plate);
  finish();
}
