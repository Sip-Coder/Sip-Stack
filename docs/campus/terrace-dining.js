import {decision} from './terrace-activity.js';
import {tasting} from './tasting.js';
import {paintContext,paintedTexture} from './surface-texture.js';

const {PI,sin,cos}=Math;
const walnut=0x562c22,oak=0x985531,mahogany=0x743428,brass=0xe9af54,linen=0xffefd0,
  green=0x144b42,velvet=0x892e45,iron=0x263432,cream=0xfff7df;

export function terraceDining(k,tools){
  const {THREE:T,cyl,box,ball,rod,block,discover,mesh}=k;
  const {staff,sign}=tools;
  const {bottle,goblet,waterGlass,carafe,flight}=tasting(k);
  const lamp=new T.MeshBasicMaterial({color:0xffe7aa});
  const silver=new T.MeshPhongMaterial({color:0xb6cbce,specular:0xfff5cc,shininess:26});
  const gilt=new T.MeshPhongMaterial({color:brass,specular:0xffefbf,shininess:31});
  const pose=(x,y,z,yaw,draw)=>k.withTransform(new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z),draw);
  function footprint(x,y,z,w,d,h=2){
    block(x,z,w,d,y,y+h);
  }

  function candle(x,y,z){
    cyl(x,y+.014,z,.058,.059,.028,gilt);
    cyl(x,y+.092,z,.045,.045,.148,cream);
    ball(x,y+.189,z,.017,.031,.017,lamp,7);
  }
  // Small sprays of citrus leaves folded at the midrib.
  const leaf=new T.BufferGeometry();
  leaf.setAttribute('position',new T.Float32BufferAttribute(
    [0,0,0,-.046,.022,.086,0,.044,.09,.046,.022,.086,0,.018,.187],3));
  leaf.setIndex([0,1,2,0,2,3,1,4,2,2,4,3]);leaf.computeVertexNormals();
  const foliage=[0x38643d,0x849936,0x538347].map(color=>new T.MeshLambertMaterial({color,side:T.DoubleSide}));
  function flowers(x,y,z,r){
    cyl(x,y+.062*r,z,.072*r,.045*r,.124*r,green);
    cyl(x,y+.138*r,z,.035*r,.073*r,.036*r,green);
    cyl(x,y+.172*r,z,.038*r,.032*r,.052*r,gilt);
    for(let i=0;i<7;i++){
      const a=i*2.4,u=x+.094*r*sin(a),v=z+.094*r*cos(a),h=y+r*(.34+.061*cos(i*3));
      rod([x,y+.19*r,z],[u,h,v],.004*r,green,4);
      mesh(leaf,foliage[i%3],x,y+.187*r,z,a,.33*cos(i*2),.29*sin(i),r);
      for(let j=0;j<5;j++)ball(u+.024*r*cos(j*1.26),h,v+.024*r*sin(j*1.26),
        .024*r,.034*r,.022*r,[0xe95244,0xfb9885,0xffc254][i%3],6);
      ball(u,h+.029*r,v,.018*r,.017*r,.018*r,brass,6);
    }
  }
  function chair(x,z,yaw){
    pose(x,0,z,yaw,()=>{
      for(const a of [-1,1])for(const b of [-1,1]){
        box(.222*a,.251,.21*b,.054,.49,.054,walnut);
        cyl(.222*a,.044,.21*b,.038,.039,.088,brass,8);
      }
      box(0,.436,0,.55,.074,.544,walnut);
      box(0,.489,0,.561,.056,.552,velvet);
      for(const a of [-1,1])box(.232*a,.712,-.245,.048,.58,.049,walnut);
      box(0,.817,-.254,.493,.327,.062,velvet);
      box(0,.986,-.25,.552,.054,.065,walnut);
      for(let i=-2;i<=2;i++)ball(i*.089,.819,-.291,.009,.009,.009,brass,5);
    });
  }
  function place(x,z,side,water){
    pose(x,.854,z,side>0?0:PI,()=>{
      box(0,.005,0,.582,.009,.409,linen);
      cyl(0,.024,0,.196,.162,.031,brass,24);
      cyl(0,.038,0,.191,.139,.02,cream,24);
      cyl(0,.051,0,.123,.126,.014,linen,24);
      box(0,.078,0,.118,.039,.236,velvet,-.28);
      cyl(0,.08,0,.069,.069,.033,gilt,12,PI/2,-.28);
      for(const s of [-1,1])box(.232*s,.016,.037,.018,.012,.206,silver);
      box(.239,.017,-.104,.031,.009,.092,silver);
      for(let i=-1;i<=1;i++)box(-.232+i*.011,.016,-.104,.006,.008,.091,silver);
      if(water)waterGlass(.269,.002,-.205);
    });
  }
  // A pair of landscape prints flank the pass. The rows follow the
  // contour of the lower slopes and converge on the farmhouse.
  for(const side of [-1,1]){
    const print=document.createElement('canvas');
    print.width=768;print.height=384;
    const ctx=paintContext(print);
    const oval=(x,y,w,h,color)=>{
      ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,PI*2);ctx.fill();
    };
    const sky=ctx.createLinearGradient(0,0,0,230);
    sky.addColorStop(0,side<0?'#994b60':'#1d5260');sky.addColorStop(1,'#ffd780');
    ctx.fillStyle=sky;ctx.fillRect(0,0,768,384);
    oval(384+side*139,122,85,85,'#ffdf92');
    for(const [i,color] of ['#97655e','#82434b','#245450'].entries()){
      ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(0,384);
      for(let x=0;x<=768;x+=6)ctx.lineTo(x,162+i*38+31*sin(x/128+i*2)+19*side*cos(x/74+i));
      ctx.lineTo(768,384);ctx.fill();
    }
    const house=384-side*84;
    ctx.fillStyle='#ffe5a3';ctx.fillRect(house-43,183,86,65);ctx.fillRect(house-26,154,24,38);
    ctx.fillStyle='#993129';ctx.fillRect(house-51,177,102,13);ctx.fillRect(house-31,149,34,8);
    for(let i=-1;i<=1;i++)ctx.fillRect(house+23*i-4,202,8,15);
    for(let i=0;i<20;i++)if(Math.abs(31+i*37-house)>59)
      oval(31+i*37,239,12,35+(i*29)%81,'#162f39');
    oval(370,397,670,170,'#cc8b43');
    for(let j=-10;j<=10;j++)for(let t=0;t<=40;t++){
      const x=house+j*(10+t*2.1)+side*t*1.97;
      oval(x,228+t*4+(x-370)**2/5700,4+t*.65,3+t*.262,j%2?'#28584b':'#133d39');
    }
    const map=paintedTexture(print,2);map.colorSpace=T.SRGBColorSpace;
    const x=4.39*side;
    box(x,2.24,-7.803,3.38,1.78,.107,walnut);
    box(x,2.24,-7.734,3.251,1.646,.043,gilt);
    mesh(new T.PlaneGeometry(3.14,1.57),new T.MeshBasicMaterial({map}),x,2.24,-7.704);
  }

  const diningX=-4.29;
  for(const [i,z] of [3.1,0,-3.1].entries()){
    const x=diningX;
    footprint(x,0,z,1.63,2.55);
    cyl(x,.058,z,.25,.398,.116,walnut,20);
    cyl(x,.442,z,.068,.11,.71,walnut,12);
    for(const h of [.155,.71])cyl(x,h,z,.114,.114,.053,gilt,16);
    cyl(x,.785,z,.757,.701,.087,mahogany,32);
    cyl(x,.82,z,.759,.762,.026,brass,32);
    cyl(x,.841,z,.769,.77,.026,cream,32);
    box(x,.863,z,.322,.013,1.47,green);
    for(const s of [-1,1]){
      chair(x,z+s*1.17,s>0?PI:0);
      place(x,z+s*.454,s,true);
      candle(x+s*.475,.855,z+.156);
    }
    flowers(x-.21,.855,z,.85);
    if(i===1)carafe(x+.21,.855,z-.021);
    if(i===2){
      // The sommelier's bottle mouth reaches 42 cm from the body.
      // Align the bowl and surface of the wine with the stream.
      k.withTransform(new T.Matrix4().makeScale(.59,.59,.59).setPosition(x+.53,.855,z),
        ()=>goblet(0,0,0,0x9f1035));
    }
  }
  staff({name:'Clémence',role:'Captain',x:-2.89,z:3.32,yaw:1.04,job:'book',man:false,shirt:cream,apron:green});
  staff({name:'Pia',role:'Guest',x:diningX,z:1.93,yaw:0,job:'guest',man:false,shirt:0xdf7552});
  staff({name:'Luca',role:'Guest',x:diningX,z:-4.27,yaw:0,job:'guest',man:true,shirt:0x8eafc8});
  staff({name:'Émile',role:'Sommelier',x:diningX+.95,z:-3.1,yaw:-PI/2,job:'pour',man:true,shirt:cream,apron:velvet});
  staff({name:'Idris',role:'Server',x:-5.75,z:-4.47,to:[-5.75,3.3],yaw:0,job:'server',man:true,shirt:cream,apron:green});
  footprint(-2.89,0,3.32,.4,.43);
  footprint(-3.34,0,-3.1,.382,.413);

  // This high sign is an interaction target. Keep the entire aisle beneath it clear.
  sign(0,2.98,-3.4,2.92,.459,'Dinner service');
  for(const x of [-1.14,1.14])rod([x,3.15,-3.4],[x,4.26,-3.4],.015,brass);
  discover({x:0,y:2.96,z:-3.4,w:2.96,h:.54,d:.12,name:'Dinner service',kind:'Sunset Terrace · Briefing',
    viewFrom:[1.62,1.86,5.37],focusX:-4.84,focusY:1.23,focusWidth:8.45,focusHeight:4.75,
    action:'Start service',detail:'Before doors open, check the bookings, assign tables and review unavailable drinks with the bar. During service, greet guests, take the order by seat, send the ticket, check back and settle the bill.',
    activity:decision('The last chilled rosé has sold. What changes first?',[
      ['Update the till','Yes. Mark it sold out, tell the floor team and agree on a substitute with the guest before changing any order.'],
      ['Wait for closing','Another table could order the same bottle. Update the point of sale and tell the team now.']
    ])});
  discover({x:-3.65,y:1.07,z:3.1,w:2.51,d:2.59,h:2.08,name:'Taking an order',kind:'Clémence · Table 1',
    action:'Take an order',detail:'Ask what the guest enjoys, confirm the price and repeat the order by seat. Record allergies clearly and speak directly to the kitchen and bar. Listen to the guest before suggesting a pairing.',
    activity:decision('A guest with a milk allergy asks for an oat smoothie from a shared blender.',[
      ['Rinse the jar','A rinse can leave milk protein behind. Ask the lead to check ingredients and the allergen procedure.'],
      ['Check with the lead','Yes. Verify the recipe, labels and equipment. If cross-contact cannot be controlled, explain the risk and offer a suitable sealed alternative.']
    ])});
  discover({x:diningX,y:1,z:0,w:1.6,d:2.54,h:1.88,name:'Alcohol-free pairing',kind:'Sunset Terrace · Table 2',
    photo:'Hibiscus calyces',action:'Pair a drink',detail:'The kitchen serves a rich vegetable tart. The tartness of our unsweetened hibiscus infusion gives a refreshing contrast. Check whether the guest wants a completely alcohol-free drink before offering a fermented alternative.',
    activity:decision('The guest wants no alcohol at all. What can you recommend?',[
      ['House kombucha','Fermentation can leave some alcohol. Verify the actual product before describing it as alcohol-free.'],
      ['Plain hibiscus infusion','Yes. This recipe contains only steeped hibiscus and water. Confirm the guest likes a tart drink.']
    ])});
  discover({x:-3.99,y:1.01,z:-3.1,w:2.31,d:2.61,h:2.04,name:'Serving wine',kind:'Émile · Table 3',
    action:'Serve a bottle',detail:'Check the label, producer and vintage against the order. Present the bottle for confirmation, open it safely, then offer a taste for condition. Pour without touching the glass and keep the label visible.',
    activity:decision('The guest describes a musty, wet-cardboard smell. What do you do?',[
      ['Pause the pour','Yes. Listen, involve the sommelier and check the wine away from the table. Replace a faulty bottle and log the loss.'],
      ['Pour for everyone','Stop before filling more glasses. A musty odour can signal cork taint. Ask the sommelier to assess the bottle.']
    ])});

  bar();
  cellar();

  function bar(){
    // Local +Z looks out from the shelves towards the dining room.
    const x=3.49;
    footprint(4.62,0,-.06,3.23,6.69,3.4);
    pose(x,0,0,-PI/2,()=>{
      box(0,.487,0,6.48,.97,.696,walnut);
      for(let i=-4;i<=4;i++){
        const u=i*.708;
        box(u,.5,.36,.682,.8,.066,brass);
        box(u,.5,.4,.646,.758,.029,green);
        box(u,.5,.419,.493,.6,.028,0x236250);
        for(let j=-3;j<=3;j++)box(u+j*.069,.5,.444,.028,.597,.024,green);
      }
      box(0,.991,0,6.61,.108,.966,brass);
      box(0,1.034,0,6.654,.086,1.027,cream);
      rod([-3.12,.179,.595],[3.12,.179,.595],.028,gilt,10);
      for(let i=-3;i<=3;i++)rod([i,.179,.39],[i,.179,.606],.025,gilt,8);
      for(const i of [-2.96,-1.58,1.04,2.72]){
        cyl(i,.056,1,.168,.243,.099,walnut,12);
        cyl(i,.364,1,.037,.077,.665,gilt,12);
        cyl(i,.66,1,.242,.207,.076,walnut,18);
        cyl(i,.705,1,.245,.243,.052,velvet,18);
        footprint(x-1,0,i,.48,.48,.74);
      }
      // Back bar. Three brass-fanned bays sit behind open bottle shelves.
      box(0,.52,-2.34,6.59,1.04,.641,walnut);
      box(0,1.02,-2.34,6.65,.09,.69,brass);
      box(0,1.068,-2.34,6.66,.058,.733,cream);
      for(const u of [-2.18,0,2.18]){
        box(u,2.1,-2.616,2.136,1.98,.079,green);
        for(let j=0;j<=10;j++){
          const a=PI*j/10;
          rod([u,2.28,-2.564],[u+.97*cos(a),2.28+.71*sin(a),-2.564],.013,gilt);
          if(j)rod([u+.97*cos(a),2.28+.71*sin(a),-2.564],
            [u+.97*cos(a-PI/10),2.28+.71*sin(a-PI/10),-2.564],.017,gilt);
        }
        cyl(u,2.28,-2.546,.165,.165,.042,gilt,24,PI/2);
        for(const a of [-1,1])box(u+1.03*a,2.06,-2.384,.091,2.05,.59,mahogany);
        for(let tier=0;tier<3;tier++){
          const y=1.101+tier*.464;
          if(tier){
            box(u,y-.033,-2.326,2.071,.064,.548,walnut);
            box(u,y-.027,-2.049,2.054,.027,.022,gilt);
          }
          box(u,y+.097,-2.544,1.96,.17,.032,lamp);
          for(let j=-4;j<=4;j++){
            const style=(j+4+tier)%3;
            bottle(u+j*.205,y,-2.196,[0x265642,0xd08a6b,0x492730][style],.363,undefined,style);
          }
        }
      }
      box(0,3.1,-2.386,6.63,.116,.679,walnut);
      box(0,3.056,-2.026,6.57,.046,.049,brass);
      for(let i=-2;i<=2;i++){
        const u=i*1.36;
        rod([u,2.62,0],[u,4.24,0],.014,iron);
        cyl(u,2.65,0,.055,.088,.131,brass);
        cyl(u,2.511,0,.067,.218,.161,green,20);
        cyl(u,2.43,0,.222,.223,.028,gilt,20);
        ball(u,2.41,0,.114,.088,.114,lamp,12);
      }

      // Polished draft bridge with individual tap handles and a drain grate.
      box(-2.2,1.09,.068,1.05,.026,.386,silver);
      for(let j=-9;j<=9;j++)box(-2.2+j*.049,1.106,.066,.019,.012,.311,iron);
      for(const a of [-2.604,-1.796]){
        cyl(a,1.307,.026,.047,.06,.46,gilt,12);
        for(const h of [1.122,1.47])cyl(a,h,.026,.072,.073,.054,iron);
      }
      rod([-2.698,1.54,.026],[-1.703,1.54,.026],.071,gilt,16);
      for(const u of [-2.448,-2.2,-1.952]){
        rod([u,1.54,.053],[u,1.54,.209],.039,silver);
        cyl(u,1.482,.198,.022,.012,.119,silver);
        cyl(u,1.665,.142,.018,.018,.205,iron);
        cyl(u,1.781,.142,.054,.032,.169,u===-2.2?velvet:green,10);
        cyl(u,1.879,.142,.055,.055,.03,gilt,10);
      }
      // Leave room for the bartender's shaker and the ticket rail.
      box(-.66,1.087,0,1.35,.019,.626,iron);
      for(const a of [-1.18,-.906,-.638])waterGlass(a,1.098,.169);
      for(let i=0;i<2;i++)cyl(-.14+i*.12,1.176,.179,.056,.027,.167,silver,12);
      const colors=[0x506543,0xe39778,0x422735];
      for(let i=0;i<3;i++){
        const u=1.26+i*.39;
        bottle(u,1.077,-.146,colors[i],.46,undefined,i);
        goblet(u,1.077,.179,[0xfadb73,0xf58168,0x8b0728][i]);
      }
      flowers(2.882,1.078,0,1.33);
    });
    sign(5.389,2.816,0,1.53,.346,'The bar',-PI/2);
    staff({name:'Joana',role:'Bartender',x:4.434,z:-.708,yaw:-PI/2,job:'bartender',man:false,shirt:linen,apron:green});
    discover({x:3.52,y:1.27,z:-.62,w:1.92,h:2.42,d:2.04,name:'The bar',kind:'Joana · Service well',
      action:'Work the bar',detail:'Read the ticket and seat number, check the recipe, measure every ingredient and pick the correct glass. Confirm age as required and monitor for signs of impairment. Clean tools before the next order.',
      activity:decision('A guest shows signs of intoxication. A friend orders another drink for them.',[
        ['Serve the friend','That would still supply the guest. Stop alcohol service to them and notify the team.'],
        ['Pause and get help','Right. Follow house policy and local law, involve the manager and help arrange safe transport. Offer water if appropriate.']
      ])});
    discover({x:3.49,y:1.06,z:1.76,w:1.035,h:2.02,d:2.58,name:'By the glass',kind:'Bar · Menu planning',
      action:'Build the list',detail:'Give each glass a job on the menu. Our list covers a crisp white, a dry rosé and a fuller red at different prices. Compare popularity, waste and contribution per glass, then check what sells before an open bottle loses quality.',
      activity:decision('A €20 bottle yields five 150 mL pours. At €12 a glass, how much does each contribute before other costs?',[
        ['€8','€12 less €4 of wine leaves €8. If only four pours sell before the rest spoils, the effective cost rises to €5 per pour.'],
        ['€4','That is the ideal wine cost per pour. Subtract it from the selling price to find the contribution.']
      ])});
    discover({x:3.49,y:1.12,z:-2.26,w:1.035,h:2.04,d:1.426,name:'Draft service',kind:'Bar · Tap rotation',
      action:'Manage taps',detail:'Match tap numbers to the kegs in the cold room. Choose a clean, suitable glass and keep its rim and the beer clear of the faucet. Track sales and losses by tap so each keg turns over while the beer is at its best.',
      activity:decision('The first pours are foamy every day. What should the opener do?',[
        ['Check the system','Check temperature from keg to faucet and review line cleaning and pressure settings with a trained technician. Record lost pours.'],
        ['Guess a pressure','A pressure change can make the problem worse. Check the whole cold path and ask a trained technician to verify the settings.']
      ])});
  }

  function cellar(){
    const y=-4.5;
    const bottleTint=[0x385341,0x564321,0x442330];
    // Put the tasting flight and all bin numbers towards the stair landing.
    pose(0,y,-3.32,PI,()=>{
      box(0,.847,0,3.42,.136,1.38,mahogany);
      box(0,.908,0,3.47,.029,1.42,brass);
      box(0,.938,0,3.48,.039,1.425,oak);
      for(const s of [-1,1]){
        for(const q of [-1,1])cyl(1.494*s,.422,q*.511,.086,.109,.847,walnut,10);
        rod([1.494*s,.186,-.539],[1.494*s,.186,.539],.077,walnut);
      }
      rod([-1.494,.186,0],[1.494,.186,0],.081,walnut);
      flight(0,.958,.085,false);
      for(const s of [-1,1])candle(s*1.43,.958,.074);
    });
    footprint(0,y,-3.32,3.48,1.43);
    staff({name:'Armand',role:'Cellar lead',job:'sommelier',man:true,x:.575,y,z:-2.242,yaw:PI,apron:green});
    footprint(.575,y,-2.242,.45,.43);
    sign(0,y+2.78,-2.3,2.91,.44,'Wine service',PI);
    for(const x of [-1.216,1.216])rod([x,y+2.934,-2.3],[x,y+4.39,-2.3],.016,brass);
    discover({x:0,y:y+1.19,z:-3.32,w:3.48,h:2.332,d:2.45,name:'Wine service',kind:'Armand · Cellar lead',
      action:'Select a bottle',photo:'Wine tasting',detail:'Cellaring and serving are two different decisions. Protect the stock from heat, bright light and large temperature swings. For service, aim for a cooler pour for a crisp white than for a full-bodied red. Wine warms in the glass.',
      activity:decision('The full-bodied Cabernet is at 24 °C. What comes next?',[
        ['Cool it gently','Yes. Around 16–18 °C is a useful starting range for this style. Check the producer’s guidance and the guest’s preference.'],
        ['Keep it warm','At 24 °C the alcohol can seem more pronounced. Bring it down gently before service.']
      ])});
    function rack(x,z){
      footprint(x,y,z,3.37,.82,3.04);
      pose(x,y,z,PI,()=>{
        box(0,1.405,-.328,3.331,2.793,.092,walnut);
        for(let i=-2;i<=2;i++)box(i*.809,1.358,0,.072,2.708,.733,oak);
        for(let i=0;i<=5;i++){
          const h=.13+i*.512;
          box(0,h,0,3.36,.08,.782,mahogany);
          box(0,h,.391,3.366,.035,.019,brass);
          if(i===5)break;
          for(let col=0;col<4;col++){
            const a=(col-1.5)*.809;
            if(i===4){
              const style=col%3;
              for(let j=-1;j<=1;j++)bottle(a+j*.18,h+.04,0,bottleTint[style],.363,undefined,style);
              continue;
            }
            // Two layers lying down with the capsules facing out.
            for(let layer=0;layer<2;layer++)for(let n=0;n<4-layer;n++){
              const u=a+(n-1.5+.5*layer)*.178,v=h+.131+.152*layer;
              const color=bottleTint[col%3];
              cyl(u,v,-.083,.083,.083,.36,color,8,PI/2);
              cyl(u,v,.16,.03,.083,.127,color,8,PI/2);
              cyl(u,v,.258,.031,.031,.084,[brass,velvet,green][col%3],8,PI/2);
            }
          }
        }
      });
    }
    for(const x of [-4.27,4.27])rack(x,7.136);
    rack(-4.27,-2.6);
    for(let col=0;col<4;col++)sign(-4.27-(col-1.5)*.809,y+1.154,-3.035,.548,.108,'Bin 0'+(col+1),PI);
    sign(-4.27,y+2.969,-2.65,2.99,.43,'Cellar stock',PI);
    // The bin sign sits on posts above the bottle rack.
    for(const x of [-5.64,-2.9])box(x,y+2.725,-2.65,.074,.384,.084,walnut);
    discover({x:-4.27,y:y+1.473,z:-2.6,w:3.384,d:.831,h:2.945,name:'Cellar stock',kind:'Wine cellar · Bin register',
      action:'Count bottles',photo:'Cellar bottles',detail:'Give each wine and vintage a bin code. Record bottles when they arrive, move to the bar or go back to the supplier. Check older vintages against their drinking windows. Count opened stock separately.',
      activity:decision('Bin 4 held 18 bottles. Six arrived and nine went to the bar. You count 14. What do you report?',[
        ['One short','Yes. The record calls for 15. Recount, then check transfer slips and breakage reports before making an adjustment.'],
        ['One extra','The expected count is 18 plus 6 less 9. Compare that with 14 on the shelf.']
      ])});

    // A small coopered reserve is kept for the orchard cider programme.
    const stave=new T.LatheGeometry([[.419,-.643],[.475,-.396],[.51,0],[.475,.396],[.419,.643]]
      .map(([r,h])=>new T.Vector2(r,h)),2,0,PI/12-.007);
    stave.rotateX(PI/2);
    const x=4.22,z=-2.59;
    footprint(x,y,z,3.322,1.48,2.4);
    for(const h of [.137,1.26])box(x,y+h,z,3.325,.147,1.175,walnut);
    for(const s of [-1,1])for(const q of [-1,1])box(x+1.605*s,y+.71,z+q*.463,.102,1.417,.101,iron);
    for(const tier of [0,1])for(let i=0;i<3-tier;i++){
      const u=x+(i-.999+tier*.5)*1.071,h=y+.711+tier*1.125;
      for(let n=0;n<24;n++)mesh(stave,[oak,0xb57239,0x995828][n%3],u,h,z,0,0,n*PI/12);
      for(const s of [-1,1]){
        for(const [dz,r] of [[.18,.507],[.531,.455]])cyl(u,h,z+s*dz,r-.006*s,r+.006*s,.068,iron,24,PI/2);
        cyl(u,h,z+s*.616,.405,.405,.04,oak,24,PI/2);
        for(let j=-2;j<=2;j++){
          box(u+j*.144,h,z+s*.641,.007,2*Math.sqrt(.403**2-(.144*j)**2),.008,walnut);
        }
      }
      cyl(u,h-.238,z-.668,.039,.039,.085,gilt,9,PI/2);
      cyl(u,h-.287,z-.716,.021,.02,.092,gilt,8);
    }
    sign(x,y+2.798,z,2.589,.396,'Cider vault',PI);
    for(const u of [-1,1])rod([x+u,y+2.935,z],[x+u,y+4.34,z],.016,brass);
    discover({x,y:y+1.182,z,w:3.33,h:2.369,d:1.49,name:'Cider vault',kind:'Orchard reserve · Seasonal list',
      action:'Compare lots',detail:'The barrels hold separate lots of apple cider. Record each fill date, batch code and tasting note. Age alone does not tell the team how a lot will taste or whether it is ready for service.',
      activity:decision('A dry cider is replacing a sweet one. What needs to change before the first pour?',[
        ['Only the keg','A returning guest may expect the previous drink. Check the menu and tap label as well.'],
        ['List, tap and briefing','Yes. Verify the product and alcohol content, update the menu, till and tap, and let the team taste or review the new profile.']
      ])});
  }
}
