import {paintContext,paintedTexture} from './surface-texture.js';
import {products} from './products.js';
import {lotNumber,stageFor} from './production.js';

const colors={
  water:0x2888ac,juice:0xe58b13,milk:0x23648d,beer:0x86521b,wine:0x602338,spirits:0x993d0b,
  tea:0x446143,coffee:0x704433,kombucha:0xa84226,health:0xdb8426,protein:0xb99b6b,
  carbonated:0x638836,energy:0xbc4018,fermented:0xae6523,regional:0x961c4d
};
const oak=0xb6743a,walnut=0x5d341f,green=0x16504a,cream=0xffedc4,brass=0xd9a142,steel=0xadbfc4,ink=0x252929;
const part=(name,note,...position)=>({name,note,position});
const ease=(t,a,b)=>{
  const s=Math.min(1,Math.max(0,(t-a)/(b-a)));
  return s*s*(3-2*s);
};

export function tradeModel(stop,academy){
  const id=stop?.id??stop;
  if(!colors[academy])return null;
  const {product,finish}=products[academy];
  const cold=stageFor(academy,'trade-receiving').tools.includes('@Temperature probe');
  const keg=academy==='beer';
  const pack=keg?'keg':'case';
  const lot='LOT '+lotNumber(academy);
  const check=cold?'Match the temperature record to the lot before moving it into chilled storage.':'Match the delivery note to the order and inspect the seals.';
  let title,description,demoSteps,parts;
  switch(id){
    case 'trade-dispatch':
      title=keg?'Keg scanner and pallet':'Case scanner and pallet';
      description=finish[0]+' The manifest links the shipment to its production lot.';
      demoSteps=['Face the code toward the reader.','Follow the scan across the '+pack+' label.','Confirm the lot on the manifest before loading the '+(cold?'refrigerated ':'')+'van.'];
      parts=[
        part('Pallet','The spaces below the deck take the forks of a pallet truck.',-.36,.09,.38),
        part('Lot label',keg?'The returnable keg also has its own serial number.':'The barcode identifies the production lot for tracing a shipment.',0,.33,.255),
        part('Reader','A successful read brings up the record for the clerk to verify.',.43,.39,.42),
        part('Manifest','Check the product, lot and destination together.',-.39,.79,-.23)
      ];
      break;
    case 'trade-receiving':
      title='Receiving and order bays';
      description=finish[1]+' Two orders leave the same delivery bay.';
      demoSteps=[check,'Move the first sealed '+pack+' to the restaurant bay.','Stage the second for retail. Both orders retain the original lot code.'];
      parts=[
        part('Receiving ledger',check,0,.85,-.27),
        part('Restaurant order','This share will be opened for service.',-.58,.19,.385),
        part('Shop order','This share reaches the customer in its sealed package.',.58,.19,.385)
      ];
      break;
    case 'trade-retail':
      title=cold?'Chilled display and register':'Stock shelves and register';
      description=finish[3]+' The shop tracks the sale against its own stock.';
      demoSteps=[cold?'Keep the sealed stock in the chilled display.':'Rotate the sealed stock on the shelf.',keg?'Check the price and the separate keg deposit.':'Compare the shelf ticket with the item at the register.','Ring up one sale and collect the receipt.'];
      parts=[
        part(cold?'Chilled display':'Stock shelves',cold?'Cold storage continues through retail display.':'Protect sealed stock from sunlight and strong odors.',-.35,1.03,0),
        part('Shelf ticket',finish[3],-.34,.17,.27),
        part('Register',keg?'The deposit can be refunded when the keg comes back.':'The receipt identifies the item and the number sold.',.44,.78,.25)
      ];
      break;
    case 'trade-sommelier':
      if(academy!=='spirits')return null;
      title='Spirit measure and tasting glass';
      description='A double-ended measure portions the malt whisky. The tulip glass narrows above the bowl to gather aromas.';
      demoSteps=['Read the portion at the rim of the measure.','Tip the measure over the center of the glass.','Let the last drops drain and leave room above the whisky for its aroma.'];
      parts=[
        part('Spirit measure','Choose one end of the double measure to set the portion.',.087,.084,0),
        part('Tasting glass','The wide bowl leaves a large surface for aromas to escape.',0,.055,.032),
        part('Narrow mouth','The upper wall curves inward above the bowl.',0,.109,.022)
      ];
      break;
    default:return null;
  }
  return {title,description,demoSteps,parts,build:()=>buildTrade(id,academy,product,lot,cold)};
}

function buildTrade(id,academy,product,lot,cold){
  const T=globalThis.THREE;
  const root=new T.Group(),materials=new Map(),resources=new Set();
  const color=colors[academy],keg=academy==='beer';
  function group(parent,x=0,y=0,z=0){
    const obj=new T.Group();
    obj.position.set(x,y,z);parent.add(obj);return obj;
  }
  function mesh(parent,geo,c,x,y,z){
    if(typeof c==='number'){
      if(!materials.has(c)){
        const metal=c===brass||c===steel;
        materials.set(c,new T.MeshStandardMaterial({color:c,roughness:metal?.29:.61,metalness:metal?.76:.03}));
      }
      c=materials.get(c);
    }
    resources.add(geo);resources.add(c);
    const obj=new T.Mesh(geo,c);obj.position.set(x,y,z);
    parent.add(obj);return obj;
  }
  const box=(p,x,y,z,w,h,d,c)=>mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z);
  const cyl=(p,x,y,z,r,h,c,rb=r)=>mesh(p,new T.CylinderGeometry(r,rb,h,32),c,x,y,z);
  const lathe=(p,x,y,z,profile,c)=>mesh(p,new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),56),c,x,y,z);
  function label(p,x,y,z,w,h,text,bg='#153f3b',fg='#ffe6af'){
    let mat=green;
    if(typeof document!=='undefined'){
      const sheet=document.createElement('canvas');
      sheet.width=512;sheet.height=Math.round(512*h/w);
      const ctx=paintContext(sheet);
      ctx.fillStyle=bg;ctx.fillRect(0,0,512,sheet.height);
      ctx.strokeStyle=fg;ctx.lineWidth=3;ctx.strokeRect(6,6,500,sheet.height-12);
      ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='bold '+Math.round(sheet.height*.54)+'px Georgia, serif';
      ctx.fillText(text,256,sheet.height*.52,465);
      const map=paintedTexture(sheet);map.colorSpace=T.SRGBColorSpace;
      resources.add(map);mat=new T.MeshBasicMaterial({map});
    }
    return mesh(p,new T.PlaneGeometry(w,h),mat,x,y,z);
  }
  function item(p,x,y,z){
    const a=group(p,x,y,z);
    if(keg){
      cyl(a,0,.19,0,.145,.38,steel);
      for(const h of [.025,.13,.25,.355])cyl(a,0,h,0,.153,.019,steel);
      cyl(a,0,.388,0,.058,.018,ink);cyl(a,0,.399,0,.035,.012,color);
      for(const h of [.05,.33])box(a,0,h,.144,.094,.022,.008,ink);
      cyl(a,0,.19,0,.146,.079,color);
      label(a,0,.19,.148,.129,.058,'ALE');
    }else if(academy==='milk'){
      box(a,0,.099,0,.108,.198,.108,cream);
      box(a,0,.089,0,.11,.085,.11,color);
      for(const side of [-1,1])box(a,0,.219,.027*side,.108,.011,.072,cream).rotation.x=side*.69;
      box(a,0,.247,0,.109,.018,.011,color);
      label(a,0,.089,.056,.092,.05,'MILK');
    }else if(academy==='tea'||academy==='coffee'){
      box(a,0,.115,0,.144,.23,.082,color);
      for(const h of [.016,.231])box(a,0,h,0,.152,.018,.086,brass);
      if(academy==='coffee')cyl(a,0,.182,.043,.013,.006,ink).rotation.x=Math.PI/2;
      label(a,0,.103,.042,.127,.083,academy==='tea'?'TEA':'COFFEE','#f3dfbc','#4d281b');
    }else{
      lathe(a,0,0,0,[[0,0],[.041,0],[.045,.009],[.045,.174],[.042,.186],[.023,.211],[.018,.217],[.018,.271],[0,.271]],color);
      cyl(a,0,.27,0,.021,.022,brass);
      cyl(a,0,.116,0,.0454,.084,cream);
      for(const h of [.077,.155,.227])cyl(a,0,h,0,h>.2?.019:.046,.005,brass);
      label(a,0,.117,.046,.07,.049,lot);
    }
    return a;
  }
  function shipment(x,y){
    const g=group(root,x,y,0);
    if(keg){
      item(g,0,0,.1);
    }else{
      box(g,0,.123,0,.51,.246,.49,oak);
      for(const side of [-1,1])box(g,.199*side,.124,0,.026,.249,.494,walnut);
      for(const i of [-1,0,1])item(g,i*.163,.106,.095);
      box(g,0,.252,-.102,.51,.016,.254,oak);
    }
    const card=group(g,0,.15,.257);
    box(card,0,0,0,.217,.115,.014,cream);
    label(card,0,.032,.008,.205,.047,lot);
    for(let i=-9;i<=9;i++)box(card,i*.01,-.023,.009,i%3?.004:.008,.054,.004,ink);
    return g;
  }
  function board(x,y,z){
    box(root,x,y*.5,z-.02,.058,y,.06,brass);
    box(root,x,y,z,.674,.288,.065,walnut);
    label(root,x,y+.064,z+.034,.65,.124,product);
    const indicator=label(root,x,y-.063,z+.034,.65,.104,lot+(cold?'   •   CHILLED':'   •   SEALED'),'#ffe7b7','#174b43');
    const pending=label(root,x,y-.063,z+.034,.65,.104,'CHECK LOT');
    return t=>{indicator.visible=t>=.35;pending.visible=!indicator.visible;};
  }
  let update;
  if(id==='trade-dispatch'){
    for(const x of [-.45,0,.45]){
      box(root,x,.014,0,.149,.028,.77,walnut);
      for(const z of [-.319,0,.319])box(root,x,.071,z,.148,.089,.131,oak);
    }
    for(let i=-3;i<=3;i++)box(root,0,.132,i*.11,1.093,.033,.102,oak);
    shipment(0,.149);
    const confirm=board(-.315,.84,-.307);
    box(root,.418,.169,.293,.185,.045,.18,green);
    box(root,.418,.286,.294,.048,.211,.049,brass);
    const reader=group(root,.418,.366,.366);reader.rotation.y=1.304;
    box(reader,0,0,0,.155,.145,.185,green);box(reader,0,0,-.096,.129,.094,.012,ink);
    box(reader,0,0,-.065,.158,.147,.012,brass);
    for(const x of [-.039,0,.039])box(reader,x,0,.095,.017,.077,.007,ink);
    const lens=new T.MeshStandardMaterial({color:0xff4723,emissive:0xff3715,emissiveIntensity:1.5});
    box(reader,0,0,-.106,.093,.017,.011,lens);
    box(reader,0,.077,.019,.063,.009,.041,lens);
    const scan=box(root,0,.277,.273,.208,.006,.005,lens);
    update=t=>{
      confirm(t);scan.visible=t<.35;scan.position.y=.249+.074*ease(t,0,.35);
      lens.emissive.setHex(t<.35?0xff3715:0x32ea90);lens.color.copy(lens.emissive);
    };
  }else if(id==='trade-receiving'){
    for(const z of [-.334,.334])box(root,0,.116,z,1.837,.136,.062,green);
    for(let i=-11;i<=11;i++)cyl(root,i*.077,.145,0,.035,.631,steel).rotation.x=Math.PI/2;
    for(const x of [-.818,.818])for(const z of [-.304,.304])box(root,x,.063,z,.077,.126,.077,walnut);
    const confirm=board(0,.855,-.325);
    const bays=[-1,1].map(s=>{
      label(root,.58*s,.12,.368,.57,.112,s<0?'RESTAURANT':'SHOP');
      const pack=shipment(s*.284,.18);
      return t=>{pack.position.x=s*(.284+.298*ease(t,s<0?.35:.66,s<0?.65:.97));};
    });
    update=t=>{confirm(t);bays.forEach(move=>move(t));};
  }else if(id==='trade-retail'){
    const frame=cold?green:walnut;
    box(root,-.346,.59,-.223,.815,1.18,.045,frame);
    for(const x of [-.731,.039])box(root,x,.59,0,.045,1.18,.49,frame);
    for(const y of [.17,.665,1.14]){
      box(root,-.346,y,0,.778,.071,.486,oak);
      box(root,-.346,y,.248,.767,.066,.016,brass);
      if(y<1)for(let i=0;i<(keg?2:4);i++)item(root,-.346+(i-(keg?.5:1.5))*(keg?.347:.173),y+.036,.056);
    }
    label(root,-.346,1.14,.258,.728,.111,product);
    for(const y of [.17,.665])label(root,-.346,y,.258,.69,.073,keg?'ALE  +  KEG DEPOSIT':cold?'CHILLED   •   PER UNIT':'PRICE PER UNIT');
    if(cold)for(let i=-9;i<=9;i++)box(root,-.346+i*.035,.07,.214,.019,.068,.054,steel);
    box(root,.446,.279,0,.638,.558,.444,walnut);
    box(root,.446,.288,.225,.543,.446,.016,oak);
    box(root,.446,.288,.234,.503,.399,.012,walnut);
    for(const x of [.217,.675])for(const y of [.111,.465])cyl(root,x,y,.24,.014,.012,brass).rotation.x=Math.PI/2;
    label(root,.446,.287,.243,.448,.11,lot);
    box(root,.446,.565,0,.68,.055,.506,oak);
    box(root,.446,.677,0,.505,.159,.362,green);
    const drawer=group(root,.446,.665,.119);
    box(drawer,0,0,0,.478,.112,.19,walnut);box(drawer,0,0,.098,.16,.037,.037,brass);
    box(root,.446,.901,-.106,.453,.323,.107,green);
    label(root,.446,.977,-.049,.425,.116,'SIP EQUIP');
    const sale=label(root,.446,.856,-.049,.407,.102,'1   ×   SOLD','#ffe1a0','#1c403c');
    for(let i=-3;i<=3;i++)for(let j=0;j<3;j++)cyl(root,.446+i*.058,.769,j*.055,.022,.025,j===0?brass:cream);
    const paper=group(root,.446,1.063,-.105);
    box(paper,0,.102,0,.188,.204,.007,cream);
    label(paper,0,.15,.004,.173,.076,lot,'#ffedc4','#40362d');
    for(let i=0;i<4;i++)box(paper,0,.029+.02*i,.004,i===2?.095:.143,.007,.001,ink);
    update=t=>{
      drawer.position.z=.119+.138*(ease(t,.38,.57)-ease(t,.79,1));
      sale.visible=t>.37;paper.scale.y=.01+.99*ease(t,.53,.89);
    };
  }else{
    const glass=new T.MeshStandardMaterial({color:0xc1e8ed,transparent:true,opacity:.28,roughness:.12,side:T.DoubleSide,depthWrite:false});
    const malt=new T.MeshStandardMaterial({color:0xc56711,roughness:.19,metalness:.13});
    box(root,.039,.003,0,.184,.006,.096,walnut);
    for(const x of [0,.087]){
      cyl(root,x,.007,0,x?.032:.044,.002,brass);
      cyl(root,x,.009,0,x?.029:.041,.002,green);
    }
    label(root,.039,.003,.0482,.055,.005,'S I P   E Q U I P');
    lathe(root,0,.0102,0,[[0,0],[.03,0],[.03,.009],[.017,.016],[.018,.021],[.03,.034],[.034,.045],[.034,.054],[.03,.068],[.024,.09],[.024,.104],[.022,.104],[.022,.091],[.028,.068],[.032,.052],[.031,.044],[.027,.034],[.016,.025],[0,.025]],glass);
    const fill=lathe(root,0,.0352,0,[[0,0],[.015,0],[.029,.014],[.031,.021],[0,.021]],malt);
    const measure=group(root),axis=group(measure,.024,0,0);
    lathe(axis,0,0,0,[[.022,0],[.024,0],[.011,-.054],[.02,-.089],[.018,-.089],[.009,-.054],[.022,0]],steel);
    for(const [h,r] of [[0,.023],[-.089,.019]])mesh(axis,new T.TorusGeometry(r,.001,10,48),brass,0,h,0).rotation.x=Math.PI/2;
    cyl(axis,0,-.054,0,.012,.004,brass);
    for(let i=0;i<4;i++)box(axis,0,-.008-i*.008,.0225-i*.0019,i%2?.006:.012,.001,.0015,brass);
    // Pivot about the pouring lip so the falling stream stays over the bowl.
    const surface=cyl(axis,0,-.001,0,.022,.001,malt);
    const stream=cyl(root,0,.11,0,.0025,.135,malt);
    update=t=>{
      const amount=ease(t,.34,.69);
      measure.rotation.z=1.91*(ease(t,.29,.73)-ease(t,.73,.82));
      measure.position.y=.1+.112*(ease(t,0,.135)-ease(t,.94,1));
      measure.position.x=.063*(1-ease(t,.135,.29)+ease(t,.82,.94));
      surface.visible=t<.5;
      surface.position.y=-.001-.044*ease(t,.29,.52);
      surface.scale.x=surface.scale.z=1-.47*ease(t,.29,.52);
      surface.rotation.z=-measure.rotation.z;
      fill.scale.y=.01+.99*amount;fill.visible=amount>0;
      stream.visible=t>.34&&t<.69;
      stream.scale.x=stream.scale.z=Math.sin(Math.PI*amount);
      stream.scale.y=(measure.position.y-.0352-.021*amount)/.135;
      stream.position.y=measure.position.y-.0675*stream.scale.y;
    };
  }
  update(0);
  return {root,update,dispose(){for(const resource of resources)resource.dispose();}};
}
