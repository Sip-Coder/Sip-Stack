// A teaching route independent of academy orders, walk progress and shelf hunts.
// The extra waypoints keep the camera in the aisles between stops.
const west=-Math.PI/2,east=-west,south=Math.PI;
const stops=[
  ['Entrance','Read the store',
    'Face the numbered aisles. Fine Wines sits to your left and checkout to your right. The cooler wall marks the back. Category management (CatMan) starts with shoppers. Where would you look for a cold drink?',
    [0,13.5,0,-.06]],
  ['Fine Wines','Read the region',
    'Find Bordeaux, Burgundy, Champagne, Port and dessert wines. Bordeaux’s 1855 red list ranks estates. Burgundy’s crus identify sites. Study the last case to compare bottle sizes from a split to a 30 L Midas.',
    [-9.5,9.86,south,-.07],[[0,9.86]]],
  ['Front displays','Connect a display to its shelf',
    'The bourbon display points to aisle 01. This extra location can help people discover a product. Keep the home shelf stocked, match the price to the pack and leave room for passing carts.',
    [-10,10.1,0,-.22]],
  ['01 · Whiskey','Compare sizes within a style',
    'Find bourbon, rye and Tennessee whiskey. Read each lower block from left to right. We start at 375 mL, then 750 mL, 1 L and 1.75 L. A consistent order makes it easier to compare volume and price per litre.',
    [-12.25,4.7,west,-.23],[[-12.25,10.1]]],
  ['01 · Whiskey','Use the label to place a bottle',
    'Scotch sits opposite American whiskey at the front. Back here, Irish faces world whisky. A shopper comparing a Japanese malt with Canadian whisky can start with origin before looking at grain or price.',
    [-12.5,-4.7,east,-.19]],
  ['Cooler wall · 01–12','Count the units',
    'Follow the lager and ale pairs. Door 9 has IPA singles and door 10 has packs. Record which unit is selling. At the register, one sealed six-pack counts as one sale unit containing six cans.',
    [-7.5,-11.42,0,-.14],[[-12.5,-11.42]]],
  ['02 · Spirits','Set the range',
    'Rum faces tequila and mezcal here. Vodka and gin occupy the front half. Retailers and suppliers can review shopper needs together. Compare flavors, sizes, prices and sales to find gaps before adding another similar bottle.',
    [-7.5,-4.7,east,-.18]],
  ['Middle crossing','Secure the reserve',
    'Green lock cases carry Scotch, tequila, brandy, aged rum, bourbon and gin. Keep the labels visible so a shopper can compare bottles. Staff retrieve the selection and reconcile it with the inventory record.',
    [-5,.38,0,-.18],[[-7.5,.38]]],
  ['02 · Replenishment','Staging and throwing',
    'Jo stages four vodka cases beside the shelf. Ada checks the tag, places bottles by hand and faces the labels forward. That’s “throwing” here. Watch the empty cartons ride back on the dolly, leaving the lane clear.',
    [-6.58,5.3,west,-.24],[[-6.58,.38]]],
  ['03 · Liqueurs','Sort by flavor',
    'Find orange liqueurs and sweet anisette on the left, creams, nuts and coffee on the right. In US spirits labeling, cordial and liqueur are equivalent. Use Find a drink on the map for specific styles.',
    [-2.5,4.7,west,-.19],[[-6.58,9.85],[-2.5,9.85]]],
  ['03 · Liqueurs','Separate anise from amaro',
    'Fernet is an amaro. Ouzo, arak, pastis and absinthe share anise aromas. An aperitif describes when a drink is served. Across this aisle, compare fruit brandy with sweet schnapps.',
    [-2.5,-4.7,east,-.22]],
  ['04 · New World wines','Shop by grape',
    'Red and white grapes lead this aisle. Compare Cabernet and Malbec at the front, then look here for Syrah and Shiraz. Two names can refer to the same grape. Aromatic whites and rosé are opposite.',
    [2.5,-4.7,west,-.22],[[-2.5,-10.2],[2.5,-10.2]]],
  ['04 · New World wines','Check the planogram',
    'A planogram maps each product to its shelf. Count the bottles facing the shopper across one row. These are facings. Bottles behind them add depth. Set a target for shelf availability. A fast seller may need more facings or more frequent fills.',
    [2.68,4.52,west,-.21]],
  ['05 · Wine regions','Shop by place',
    'France and Italy face other world regions. Look for Chablis here and Chardonnay in aisle 04. They can answer the same shopper need. A sign linking the two helps someone who knows only one name.',
    [7.5,4.7,west,-.19],[[2.68,9.85],[7.5,9.85]]],
  ['05 · Wine regions','Distinguish sparkling and fortified',
    'Compare Champagne, Cava, Prosecco and gently sparkling Moscato d’Asti. On the other side, find fortified wines such as Port and aromatized wines such as vermouth. Check the label for alcohol content and sweetness.',
    [7.5,-4.7,west,-.18]],
  ['Cooler wall · 13–26','Follow the sequence',
    'Beer variety packs end the beer run at 13–14. Kombucha comes next, then white wine, rosé and sparkling wine. Juice and milk follow. Keep lookalike packages clearly marked so shoppers can tell what contains alcohol.',
    [1.3,-11.2,0,-.17],[[7.5,-11.2]]],
  ['Rear displays','Check the cross aisle',
    'Match the stacked cases to the shelf nearby. Confirm the item, the pack count and the price ticket. A secondary display needs its own refill check because a full home shelf can hide an empty endcap.',
    [10,-10.38,south,-.28]],
  ['06 · Beer & cider','Know the base',
    'Hard cider comes from apples and perry from pears. At the front they face beer. Here, compare canned cocktails with hard seltzer. Check the base and alcohol statement before deciding which shelf to restock.',
    [12.5,-4.7,west,-.22],[[12.5,-10.38]]],
  ['06 · Beer & cider','Give each category a role',
    'If local shoppers come here for beer, a broad range and reliable stock can make it a destination. A convenience range might offer fewer choices. Use sales and shopper feedback to test that decision.',
    [12.5,4.7,east,-.22]],
  ['07 · Mixers & more','Compare pack value',
    'Find tonics, sodas and ginger mixers opposite the alcohol-free shelf. Four 200 mL bottles give 800 mL. Six 150 mL cans give 900 mL. Compare price per litre as well as how many servings stay sealed.',
    [18.1,4.7,west,-.23],[[12.5,9.85],[18.1,9.85]]],
  ['07 · Mixers & more','Protect dry stock',
    'Keep dry garnishes sealed. Group them near tonics, sodas and alcohol-free alternatives for shoppers planning cocktails. Terrace Market at Sunset Terrace carries the full range of non-alcoholic drinks.',
    [17.5,-4.7,west,-.2]],
  ['Rear passage · 27–36','Find the back room',
    'Hard seltzer and canned cocktails lead into the cider doors at this end. Past door 36, turn left for cold storage or keep going to the receiving dock. Follow the delivery first.',
    [18,-11.3,-.43,-.05]],
  ['Dock 01','Receive against the order',
    'Compare the purchase order, packing slip and physical delivery. Three cases across, four deep and three layers make 36 cases. At twelve bottles each, expect 432 bottles. Record damage or shortages before signing.',
    [13.55,-25.9,.09,-.13],[[18,-24],[13.55,-24]]],
  ['Warehouse','Separate backstock from shelf stock',
    'Locate the red wine in bay B2. Check the product, vintage, bottle size and case quantity. Record the storage location so the next runner can find the right cases for aisle 04.',
    [16.67,-27.9,east,-.075],[[16.67,-25.9]]],
  ['Walk-in cooler','Follow the cold stock',
    'From intake, pass the chilled bottles and the 24-, 12- and six-packs. Compare pack identifiers with the shelf tickets. Keep loads stable, allow air to circulate and separate damaged packs.',
    [2,-17.65,0,-.16],[[16.67,-25.9],[18,-25.9],[18,-17.65]]],
  ['Rear of door 13','Rotate by date',
    'Read the dates before loading from behind. Use first-expired, first-out (FEFO). For equal dates use first-in, first-out (FIFO), starting with the oldest receipt. Try the two lots at door 13 on foot. Newer cases go behind older stock.',
    [-4.58,-17.65,south,-.18]],
  ['Keg bay','Keep kegs upright',
    'Match the keg collar, lot and date to the order. Keep kegs upright and cold as directed by the brewer. Use suitable handling equipment to move them. Keep the next keg due for service accessible.',
    [-12.7,-17.65,0,-.26]],
  ['08 · Accessories','Match glassware to service',
    'Find the coupe and the flute beside checkout. A shallow coupe spreads aroma across a wide surface. The narrow flute slows the loss of bubbles. Keep fragile pieces upright and check the rims for chips.',
    [16.5,11.5,south,-.12],[[18,-17.65],[18,9.76]]],
  ['Checkout','Scan the selling unit',
    'The cashiers face the entrance. A single bottle and its sealed multipack have different identifiers. Scan the item the shopper is buying and verify the price and quantity on the receipt.',
    [10.9,9.76,south,-.12],[[16.5,9.76]]],
  ['Review','Did the shelf work?',
    'Review the plan with the team. Compare sales, margin, empty shelves and shopper feedback with your goal. Adjust the assortment, shelf space, prices or promotions, then check again. Try a shelf hunt on the store map.',
    [0,10.33,0,-.05]]
];

const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const pace=3.6;
export function storeWalk(p,state,explore,resume){
  const get=id=>document.getElementById('tour-'+id);
  const panel=get('panel'),select=get('stop'),play=get('play'),prev=get('prev'),next=get('next');
  const last=stops.length-1,notes=get('notes');
  let index=0,paused=false,route=[],remaining=0,seconds=0;
  for(const [i,[area,title]] of stops.entries())select.add(new Option((i+1)+' · '+area+' / '+title,i));

  function toggle(){
    paused=!paused;
    play.textContent=paused?'Resume':'Pause';
  }
  function finish(){
    panel.hidden=true;
    document.body.classList.remove('touring');
    delete explore.home.stockDemo;
    resume();
  }
  function show(){
    const [area,title,body]=stops[index];
    const walking=route.length>0;
    get('position').textContent=(walking?'Walking to ':'')+area;
    get('name').textContent=title;
    get('text').textContent=body;
    notes.open=false;
    notes.hidden=walking||![0,3,6,12,17,19,27,last].includes(index);
    get('copy').scrollTop=0;
    select.selectedIndex=index;
    get('count').textContent=(index+1)+' / '+stops.length;
    prev.disabled=index===0;
    next.textContent=walking?'Skip walk':index===last?'Finish':'Next';
    seconds=remaining=index===8?24:Math.max(10,body.split(' ').length/3+.9);
    get('time').value=0;
    if(!walking&&index===8)explore.home.stockDemo=8;
    else delete explore.home.stockDemo;
  }
  function visit(i,walk=false){
    if(i<0)return;
    if(i>last)return finish();
    index=i;
    const [,,,[x,z,yaw,pitch],via=[]]=stops[i];
    route=[];
    if(walk&&!state.reduced){
      // Turn before moving. Use the shortest arc across the ±π seam.
      let px=p.x,pz=p.z;
      for(const [tx,tz] of [...via,[x,z]]){
        const d=Math.hypot(tx-px,tz-pz);
        if(d>.01){
          route.push({yaw:Math.atan2(tx-px,pz-tz),pitch:-.075});
          route.push({x:tx,z:tz});
        }
        px=tx;pz=tz;
      }
      route.push({yaw,pitch});
    }else Object.assign(p,{x,z,y:0,yaw,pitch});
    show();
  }
  function step(dt){
    if(paused)return;
    const target=route[0];
    if(!target){
      remaining=Math.max(0,remaining-dt);
      get('time').value=1-remaining/seconds;
      if(index===8)explore.home.stockDemo=8+seconds-remaining;
      if(!remaining)visit(index+1,true);
      return;
    }
    if(target.yaw!==undefined){
      const swing=angle(target.yaw-p.yaw),tilt=target.pitch-p.pitch;
      const turn=Math.min(1,dt*1.85/Math.max(.001,Math.abs(swing),Math.abs(tilt)));
      p.yaw+=swing*turn;p.pitch+=tilt*turn;
      if(turn===1)route.shift();
    }else{
      const dx=target.x-p.x,dz=target.z-p.z;
      const travel=Math.min(1,pace*dt/Math.max(.001,Math.hypot(dx,dz)));
      p.x+=dx*travel;p.z+=dz*travel;
      if(travel===1)route.shift();
    }
    if(!route.length)show();
  }
  function start(){
    panel.hidden=false;
    document.body.classList.add('touring');
    paused=true;toggle();
    visit(0);
    play.focus({preventScroll:true});
  }
  prev.onclick=()=>visit(index-1);
  notes.ontoggle=()=>{
    if(!notes.open||panel.hidden)return;
    if(!paused)toggle();
    get('copy').scrollTop=notes.offsetTop-get('copy').offsetTop;
  };
  play.onclick=()=>{
    if(paused&&notes.open){notes.open=false;get('copy').scrollTop=0}
    toggle();
  };
  next.onclick=()=>visit(route.length?index:index+1);
  select.onchange=()=>visit(select.selectedIndex);
  get('end').onclick=finish;
  function key(e){
    if(e.key==='Escape'){
      e.preventDefault();
      if(!e.repeat)finish();
      return;
    }
    if(e.target===select)return;
    const action={ArrowRight:next.onclick,ArrowLeft:prev.onclick,' ':play.onclick}[e.key];
    if(action&&!(e.key===' '&&e.target.matches('button,summary'))){
      e.preventDefault();
      if(!e.repeat)action();
    }
  }
  function frame(camera){
    // Keep the subject in the free part of a narrow or short screen.
    const rect=panel.getBoundingClientRect();
    const below=innerWidth<740&&innerHeight>510;
    const side=innerWidth<=1024&&!below||innerHeight<=510;
    camera.zoom=below?.63:side?.85:1;
    camera.setViewOffset(innerWidth,innerHeight,side?-rect.right*.46:0,
      below?(innerHeight-rect.top)*.5:0,innerWidth,innerHeight);
  }
  return {start,step,key,frame,get active(){return !panel.hidden}};
}
