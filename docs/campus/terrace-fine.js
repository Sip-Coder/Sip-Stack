import {decision} from './terrace-activity.js';
import {tasting} from './tasting.js';
import {paintContext,paintedTexture} from './surface-texture.js';

const {PI,sin,cos}=Math;
const floor=4.5,ink=0x202339,velvet=0x1d4648,wood=0x45282a,brass=0xe8b45d,
  silk=0xfff5de,cream=0xfffaef,rose=0xae3e4e;

export function fineDining(k,{staff,sign}){
  const {THREE:T,cyl,box,ball,rod,mesh,withTransform}=k;
  const {goblet,waterGlass}=tasting(k);
  const gold=new T.MeshPhongMaterial({color:brass,shininess:34,specular:0xffdaa4});
  const silver=new T.MeshPhongMaterial({color:0xc2c6cd,shininess:40,specular:0xfff2db});
  const flame=new T.MeshBasicMaterial({color:0xffdf85});
  const place=(x,y,z,yaw,draw,scale=1)=>withTransform(
    new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(scale,scale,scale)).setPosition(x,y,z),draw);
  const block=(x,z,w,d)=>k.block(x,z,w,d,floor,floor+2);
  const lesson=(x,y,z,w,h,d,name,kind,action,detail,question,options)=>
    k.discover({x,y:floor+y,z,w,h,d,name,kind:'Solenne · '+kind,action,detail,activity:decision(question,options)});

  // The long landing faces the menu. Leave the runner beneath it open.
  const paper=document.createElement('canvas');
  paper.width=1024;paper.height=464;
  const pen=paintContext(paper);
  pen.fillStyle='#182338';pen.fillRect(0,0,1024,464);
  pen.strokeStyle='#e6ba76';pen.lineWidth=3;pen.strokeRect(9,9,1006,446);
  pen.lineWidth=1;pen.strokeRect(18,18,988,428);
  pen.fillStyle='#e6ba76';pen.beginPath();pen.arc(512,91,32,PI,2*PI);pen.fill();
  for(let j=0;j<=16;j++){
    const a=j*PI/16;
    pen.beginPath();pen.moveTo(512+39*cos(a),91-39*sin(a));
    pen.lineTo(512+58*cos(a),91-58*sin(a));pen.stroke();
  }
  pen.fillRect(76,91,872,2);
  pen.textAlign='center';pen.fillStyle='#fff4da';pen.font='normal 79px Georgia,serif';
  pen.fillText('S O L E N N E',512,186);
  pen.fillStyle='#edc284';pen.font='bold 27px Georgia,serif';
  pen.fillText('S U N S E T    •    F I V E   C O U R S E S',512,241);
  pen.fillStyle='#fff4da';pen.font='italic 39px Georgia,serif';
  pen.fillText('Beet tart   ·   Lemon trout   ·   Morel risotto',512,323);
  pen.fillText('Pear sorbet   ·   Dark chocolate',512,384);
  const map=paintedTexture(paper,4);map.colorSpace=T.SRGBColorSpace;
  const print=new T.MeshBasicMaterial({map});
  const panel=new T.PlaneGeometry(2.59,1.174);
  box(0,floor+2.895,-3.4,2.635,1.218,.078,gold);
  for(const s of [-1,1]){
    mesh(panel,print,0,floor+2.895,-3.4+s*.041,s<0?PI:0);
    rod([1.064*s,floor+3.42,-3.4],[1.064*s,floor+4.46,-3.4],.014,gold);
  }

  // Draw the curtains to either side of the glazing. Their pleats gather
  // at a gold tie and open out below it, leaving the panorama visible.
  const drape=new T.PlaneGeometry(1,1,32,16);
  const verts=drape.getAttribute('position');
  for(let i=0;i<verts.count;i++){
    const u=verts.getX(i),v=.5-verts.getY(i),r=Math.abs(v-.625);
    const wave=.045*cos(8*PI*u);
    verts.setXYZ(i,u*(.14+.56*r),3.82-v*(3.676+wave*.24),wave*(.3+1.25*r)+.027*cos(v*12));
  }
  drape.computeVertexNormals();
  const fabric=new T.MeshLambertMaterial({color:0x662442,side:T.DoubleSide});
  function curtains(x,z,angle,spacing){
    place(x,floor,z,angle,()=>{
      for(const s of [-1,1]){
        const u=spacing*s;
        mesh(drape,fabric,u);
        cyl(u,1.524,0,.107,.105,.095,gold,10);
        rod([u,1.524,.101],[u-.048*s,1.32,.115],.009,gold,6);
        cyl(u-.048*s,1.243,.115,.016,.047,.156,gold,8);
        ball(u-.048*s,1.334,.115,.029,.039,.029,brass,6);
      }
    });
  }
  for(const side of [-1,1]){
    for(const x of [-8.15,-4.1,0,4.1,8.15])curtains(x,side*7.478,side>0?PI:0,1.535);
    for(const z of [-6,0,6])curtains(side*9.48,z,-side*PI/2,1.348);
  }
  const disc=new T.RingGeometry(0,1,24,4),tint=[];
  for(let i=0;i<disc.attributes.position.count;i++){
    const r=Math.hypot(disc.attributes.position.getX(i),disc.attributes.position.getY(i));
    tint.push(.027,.013,.005,.56*(1-r));
  }
  disc.setAttribute('color',new T.Float32BufferAttribute(tint,4));
  const shade=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false});
  const shadow=r=>mesh(disc,shade,0,.019,0,0,-PI/2,0,r);

  // Radiating folds start at the table edge and gather near the hem.
  const skirt=new T.PlaneGeometry(1,1,128,7);
  const points=skirt.getAttribute('position');
  const embroidery=[];
  for(let i=0;i<points.count;i++){
    const u=(points.getX(i)+.5)*2*PI;
    const fold=.039*sin(16*u)+.008*sin(32*u);
    const drop=[0,.4,.77,.805,.869,.911,.947,1][Math.floor(i/129)];
    const r=.753+drop*(.084+fold);
    points.setXYZ(i,r*sin(u),.84-drop*(.41+fold*.37),r*cos(u));
    const edge=drop===.805||drop===.869;
    embroidery.push(1,edge?.64:1,edge?.244:1);
  }
  skirt.setAttribute('color',new T.Float32BufferAttribute(embroidery,3));
  skirt.computeVertexNormals();
  const cloth=new T.MeshLambertMaterial({color:silk,side:T.DoubleSide,vertexColors:true});
  function seat(){
    shadow(.55);
    for(const s of [-1,1])for(const t of [-1,1]){
      rod([s*.207,.027,t*.214],[s*.193,.472,t*.189],.027,wood);
      cyl(s*.207,.055,t*.214,.029,.031,.11,gold,8);
      if(t<0)rod([s*.19,.461,-.192],[s*.19,.913,-.274],.022,gold);
    }
    cyl(0,.422,0,.29,.251,.058,gold,20);
    cyl(0,.478,0,.286,.287,.076,velvet,20);
    ball(0,.904,-.26,.292,.31,.059,gold,14);
    for(const a of [-1,1]){
      ball(0,.904,-.26+a*.027,.274,.288,.06,velvet,14);
      for(let i=0;i<12;i++)ball(.222*cos(i*PI/6),.904+.24*sin(i*PI/6),-.26+a*.068,.012,.012,.012,brass,6);
    }
  }
  function centerpiece(){
    cyl(0,.076,0,.091,.052,.152,gold,14);
    for(let j=0;j<9;j++){
      const a=j*2.4,u=.115*sin(a),v=.082*cos(a),h=.31+.058*sin(j*2);
      rod([0,.119,0],[u,h,v],.005,velvet,5);
      ball(u*.83,.191,v*.82,.047,.033,.057,0x477649,6);
      for(let i=0;i<6;i++)
        ball(u+.028*cos(i*1.047),h,v+.028*sin(i*1.047),.026,.044,.027,
          [0xe76f69,0xffccab,rose][j%3],6);
      ball(u,h+.019,v,.031,.034,.031,0xffb570,6);
    }
    for(const s of [-1,1]){
      const u=.467*s,v=.112*s;
      cyl(u,.02,v,.058,.073,.04,gold);
      cyl(u,.097,v,.012,.022,.127,gold);
      cyl(u,.173,v,.041,.02,.034,gold);
      cyl(u,.315,v,.022,.024,.264,cream);
      ball(u,.47,v,.014,.032,.014,flame);
    }
  }
  function cutlery(){
    for(const s of [-1,1]){
      box(.251*s,.012,.036,.017,.012,.185,silver);
      box(.251*s,.018,.104,.019,.005,.051,gold);
    }
    box(.242,.014,-.103,.033,.012,.113,silver);
    box(-.251,.014,-.072,.041,.012,.036,silver);
    for(let j=0;j<4;j++)box(-.269+j*.012,.014,-.115,.006,.009,.065,silver);
    box(.021,.01,-.235,.168,.014,.016,silver);
    ball(-.099,.016,-.235,.043,.012,.028,silver);
  }

  function plate(course){
    cyl(0,.009,0,.22,.183,.018,gold,28);
    cyl(0,.02,0,.211,.19,.014,ink,28);
    cyl(0,.033,0,.19,.136,.025,cream,28);
    cyl(0,.047,0,.154,.154,.005,gold,28);
    cyl(0,.05,0,.149,.154,.006,cream,28);
    if(course===0){
      box(0,.081,0,.139,.048,.271,velvet);
      box(0,.083,0,.15,.058,.036,gold);
      ball(0,.113,0,.015,.01,.015,rose,7);
      return;
    }
    if(course===1){
      cyl(0,.075,0,.1,.084,.048,0xe8aa53,14);
      for(let j=0;j<7;j++)cyl(.052*sin(j*.9),.1+j*.001,.052*cos(j*.9),.045,.045,.009,rose,10);
    }else if(course===2){
      ball(0,.057,0,.124,.01,.096,0xfcd580,10);
      box(0,.09,0,.174,.057,.087,0xf99c6f,.36);
      for(let j=-2;j<=2;j++)box(.03*j,.121,-.011*j,.004,.003,.079,0xffd8a2,.1);
      cyl(.061,.126,-.039,.043,.043,.011,0xf1c426,14);
      cyl(.061,.133,-.039,.038,.038,.004,0xfff2ba,14);
    }else if(course===3){
      cyl(0,.075,0,.11,.114,.048,0xe4cfa2,18);
      for(let j=0;j<6;j++){
        const u=.067*cos(j*1.05),v=.067*sin(j*1.05);
        ball(u,.114,v,.024,.029,.022,0x76412b);
        ball(u,.137,v,.02,.013,.018,0xa66a3a);
      }
    }else{
      ball(0,.056,0,.125,.009,.075,rose,10);
      if(course===4)ball(0,.102,0,.079,.056,.059,0xffeda8,12);
      else{
        cyl(0,.094,0,.087,.087,.076,0x50201d,16);
        cyl(0,.135,0,.089,.089,.008,0x722c22,16);
        box(.023,.177,0,.057,.079,.009,0x4c1915,.32,0,.44);
      }
      for(let j=0;j<4;j++)ball(-.11,.072,.027*(j-2),.018,.018,.018,0x902239);
    }
    const top=[0,.12,.129,.108,.162,.145][course];
    for(let j=0;j<3;j++)ball(.016*cos(j*2.09),top,.016*sin(j*2.09),.013,.012,.021,0x548139,6);
    for(let j=0;j<4;j++)cyl(.13*cos(j*.44),.057,.13*sin(j*.44),.011,.011,.005,0x617944);
  }
  const card=new T.PlaneGeometry(.369,.137);
  const courses=['Beet tart','Lemon trout','Morel risotto','Pear sorbet','Dark chocolate'];
  const pairings=['Apple & verjus','Dry Riesling','Toasted tea','Pear water','Tart cherry'];
  function menuCard(i){
    const leaf=document.createElement('canvas');
    leaf.width=384;leaf.height=144;
    const ctx=paintContext(leaf);
    ctx.fillStyle='#19253c';ctx.fillRect(0,0,384,144);
    ctx.strokeStyle='#e9be75';ctx.lineWidth=2;ctx.strokeRect(5,5,374,134);
    ctx.textAlign='center';ctx.fillStyle='#fff4da';ctx.font='bold 45px Georgia,serif';
    ctx.fillText(courses[i],192,65,348);
    ctx.fillStyle='#ffce7d';ctx.font='italic 36px Georgia,serif';
    ctx.fillText(pairings[i],192,112,346);
    const map=paintedTexture(leaf,2);map.colorSpace=T.SRGBColorSpace;
    box(0,.014,0,.398,.028,.08,gold);
    box(0,.092,0,.379,.145,.01,ink,0,-.16);
    mesh(card,new T.MeshBasicMaterial({map}),0,.093,.007,0,-.16);
  }
  function table(x,z,course,tint){
    block(x,z,1.69,2.93);
    place(x,floor,z,0,()=>{
      shadow(1.337);
      cyl(0,.052,0,.252,.391,.104,wood,18);
      cyl(0,.436,0,.114,.083,.708,wood,14);
      cyl(0,.157,0,.104,.114,.062,gold,14);
      mesh(skirt,cloth);
      cyl(0,.822,0,.754,.754,.04,silk,48);
      place(0,.843,0,0,centerpiece);
      const side=x<0?1:-1;
      place(side*.634,.843,0,side*PI/2,()=>menuCard(Math.max(0,course-1)));
      for(const s of [-1,1]){
        const a=s<0?PI:0;
        place(0,0,s*1.168,PI-a,seat);
        place(0,.843,s*.462,a,()=>{
          plate(s<0&&course===0?1:course);
          cutlery();
          place(.219,0,-.211,0,()=>waterGlass(0,0,0),.67);
          if(tint)place(.375,0,-.12,0,()=>goblet(0,0,0,tint),.59);
        });
      }
    });
  }

  table(-3.58,-3.4,0,null);
  table(-3.58,0,2,0xffcd69);
  table(3.58,0,3,0xab401e);
  table(-3.58,3.4,4,0xfeb060);
  table(3.58,3.4,5,0x892f35);

  // A fluted host stand with reservation ledger and a brass desk bell.
  block(3.76,-3.57,1.9,1.25);
  place(3.76,floor,-3.74,PI,()=>{
    box(0,.533,0,1.74,1.049,.562,ink);
    for(const h of [.08,.985])box(0,h,0,1.835,.065,.63,gold);
    for(let j=-10;j<=10;j++)cyl(j*.081,.517,.288,.026,.026,.827,velvet,8);
    box(0,1.059,0,1.928,.091,.781,wood);
    box(0,1.103,0,1.915,.023,.766,ink);
    for(const s of [-1,1]){
      box(.147*s,1.126,0,.284,.023,.343,silk);
      for(let j=-4;j<=4;j++)box(.147*s,1.14,j*.033,.211,.002,.005,wood);
    }
    cyl(.641,1.14,0,.092,.104,.05,wood);
    ball(.641,1.167,0,.083,.067,.083,gold,12);
    cyl(.641,1.246,0,.018,.018,.041,gold);
    place(-.633,1.115,0,0,centerpiece,.56);
  });
  sign(3.76,floor+.571,-4.095,1.308,.258,'Solenne',PI);
  staff({name:'Léonie',role:'Host',x:3.76,y:floor,z:-3.107,yaw:PI,job:'host',man:false,shirt:cream,apron:ink});
  for(const [name,x,z,yaw,shirt,man] of [
    ['Mina',-3.58,1.168,PI,0xc86657,false],['Kai',-3.58,-1.168,0,0x53777a,true],
    ['Rosa',3.58,-1.168,0,0xa24869,false],['Henri',3.58,4.568,PI,0x485873,true]
  ])staff({name,role:'Guest',x,z,y:floor,yaw,job:'guest',shirt,man});
  staff({name:'Cyril',role:'Sommelier',x:-4.66,y:floor,z:0,yaw:PI/2,job:'sommelier',man:true,shirt:cream,apron:ink});
  block(-4.66,0,.39,.4);
  staff({name:'Giselle',role:'Server',x:5.32,y:floor,z:-3.28,to:[5.32,3.17],yaw:0,job:'server',man:false,shirt:cream,apron:ink});

  lesson(3.76,1.18,-3.65,2.01,2.17,1.31,'Welcome to Solenne','Léonie · Host','Greet guests',
    'Check the reservation before the guests arrive. Confirm dietary needs discreetly, explain the duration and price of the five courses, and agree on a drinks plan. Pass the details to the kitchen and the captain by seat.',
    'A guest mentions a severe nut allergy at the door. The pastry chef has already prepared dessert. What comes first?',[
      ['Remove the garnish','The base and shared equipment also matter. Check with the chef before promising a replacement.'],
      ['Check with the chef','Yes. Confirm ingredients and cross-contact controls for every course. Explain any limits honestly and agree on a safe plan with the guest.']
    ]);
  lesson(0,2.895,-3.4,2.65,1.22,.1,'The tasting menu','Five courses','Read the menu',
    'Our beet tart opens with a crisp bite. Lemon trout comes before earthy morel risotto. A spoonful of pear sorbet refreshes the palate before dark chocolate. The kitchen portions each course with the whole meal in mind.',
    'A guest skips fish. Which substitute keeps the second course light and bright?',[
      ['Fennel with lemon','Yes. Shaved fennel with lemon retains the fresh citrus contrast. Verify the stock and dressing with the kitchen.'],
      ['A second risotto','Two rich rice courses in succession could overwhelm the palate before dessert. Offer a lighter alternative first.']
    ]);
  lesson(-3.58,1,-3.4,1.74,1.94,2.91,'Setting the table','Table 1 · Before seating','Set a place',
    'Inspect the linen, polish glasses and hold them by the stem. Pick up cutlery by its handle. At Solenne the fork sits on the left, the knife on the right with its blade inward, and water above the knife. Keep flowers low enough for conversation.',
    'Only the first course is set. When do you bring the risotto spoon?',[
      ['After the risotto arrives','The dish would cool while the guest waits. Make the place ready first.'],
      ['Before the risotto arrives','Exactly. Clear the previous course, set clean spoons and signal the kitchen that the table is ready.']
    ]);
  lesson(-3.76,1.11,0,2.39,2.1,2.85,'Wine pairing','Cyril · Sommelier','Pair the trout',
    'Ask about preference and price before offering wine. Lemon and herbs lead the trout course. A bright, dry white can match the citrus while a delicate body leaves the fish in focus. Offer a small pairing pour only with consent.',
    'The guest wants a crisp wine that will hold up to the lemon. Which would you suggest first?',[
      ['A dry, lively Riesling','Yes. Its acidity keeps the wine tasting fresh alongside lemon. Describe the style and check that it appeals.'],
      ['A rich, oaky red','Heavy oak and tannin may drown out the trout. If the guest prefers red, try a lighter, low-tannin style.']
    ]);
  lesson(3.58,1,0,1.71,2.05,2.91,'Alcohol-free flight','Table 3 · Tea and fruit','Build a flight',
    'Start with chilled apple and verjus for the beet tart, then lemon verbena for the trout. Toasted black tea echoes the mushroom aromas of risotto. Finish with pear water and a tart cherry infusion for the chocolate.',
    'This guest wants zero alcohol and no caffeine. What would you change for the risotto?',[
      ['Serve the black tea','Roasting or chilling tea does not guarantee a caffeine-free drink. Verify every ingredient in the flight.'],
      ['Steep plain rooibos','Yes. Plain rooibos is naturally caffeine-free. Check the full flight for added tea, alcohol and fermented ingredients, then confirm the changes.']
    ]);
  lesson(-3.58,1,3.4,1.72,1.98,2.94,'Pacing the meal','Table 4 · Dessert','Time the course',
    'Watch the whole table. Ask before clearing, tell the kitchen when the next course can begin and carry the plates together. With frozen desserts, call for the final scoop only when every place is ready.',
    'One diner has stepped away as the pastry chef prepares the sorbet. How do you keep the table together?',[
      ['Hold the scoop','Yes. Tell the pastry chef now. Once the guest returns, confirm the table is ready and serve both desserts together.'],
      ['Set down both bowls','The sorbet will melt and the other guest may feel rushed. Check with the table and coordinate the timing with pastry.']
    ]);
}
