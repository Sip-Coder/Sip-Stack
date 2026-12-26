import {kernels} from './kernels.js';
import {orchard} from './orchard.js';
import {steepCrops} from './steep-crops.js';

// Local, enlarged teaching models. The two serving glasses share a bore, so
// the height of each liquid column is proportional to the sample volume.
export function energyDisplay(d,id,k,s,Y){
  const {T,metal,wood,glass,box,ball,tube,disc,rod,pipe,ring,lathe,mesh,label,shadow}=d;
  const {PI,sin,cos}=Math;
  const brass=metal(0xc89a51),steel=metal(0xb2c4c7),oak=wood(0x89512c),walnut=wood(0x593621);
  const jade=0x124742,ivory=0xfff3d6,ink=0x142725,clear=glass(0xc4edee);

  // A presentation plinth, with a recessed face and a rolled brass edge.
  function stand(x,w,h,lines,paper){
    shadow(x,0,w*.64,.49);
    box(x,h*.5,0,w-.038,h,.69,walnut);
    box(x,h-.031,0,w-.01,.015,.715,brass);
    box(x,h-.012,0,w,.024,.73,oak);
    box(x,h*.46,.347,w-.073,h-.052,.018,brass);
    label(x,h*.46,.359,w-.095,h-.069,lines,paper,'#fff4cc');
    for(const s of [-1,1])disc(x+s*(w/2-.028),h*.45,.347,.009,.014,brass,8);
  }

  if(id==='energy'){
    for(const side of [-1,1]){
      const x=.326*side,base=.277,height=side===1?.524:.262;
      stand(x,.615,base,side===1?['500 mL','160 kcal','80 mg caffeine']:['250 mL','80 kcal','40 mg caffeine'],
        side===1?'#75333e':'#124742');
      shadow(x,0,.25,.243,base+.002);
      tube(x,base+.011,0,.205,.022,brass,36);
      tube(x,base+.023,0,.195,.006,ink,36);
      // Each vessel has a thick glass foot, a thin wall and a rolled lip.
      const y=base+.06;
      lathe(x,y,0,[[.15,-.034],[.159,-.029],[.159,.59],[.156,.597],[.151,.596],[.15,.59],[.15,0]],clear,36);
      tube(x,y-.017,0,.15,.034,glass(0x8dc5c5),36);
      ring(x,y+.595,0,.155,.005,steel,'y',36);
      tube(x,y+height/2,0,.148,height,0xbd5214,36);
      tube(x,y+height,0,.148,.003,0xe69e37,36);
      ring(x,y+height+.003,0,.145,.0035,0xf4bd54,'y',36);
      // The broad meniscus breaks up in small clusters against the glass.
      for(let i=0;i<33;i++){
        const a=i*2.4,r=.003+.0025*cos(i*5),rad=.139-.007*sin(i*2);
        ball(x+rad*sin(a),y+height+.002,rad*cos(a),r,r*.77,r,i%3?0xffd583:0xffedbe,5);
      }
      // Ten 50 mL intervals. The two broad index lines align with the pours.
      for(let i=1;i<=10;i++){
        const r=i%5===0?.27:.115;
        pipe([-.96-r,-.96,-.96+r].map(a=>[x+.161*sin(a),y+i*.0524,.161*cos(a)]),i%5===0?.005:.0028,ivory,5,6);
      }
    }
  }

  if(id==='health'){
    // A legible enlargement of the citrus blend's sample ingredient panel.
    shadow(.295,-.088,.452,.268);
    box(.295,.029,-.087,.74,.058,.40,walnut);
    box(.295,.073,-.087,.677,.032,.34,brass);
    box(.295,.468,-.083,.702,.8,.056,oak);
    for(const x of [.019,.571]){
      rod([x,.085,-.242],[x,.581,-.111],.017,brass);
      disc(x,.774,-.113,.023,.012,brass,12);
    }
    box(.295,.451,-.043,.661,.70,.023,ivory);
    label(.295,.452,-.029,.648,.679,['Citrus & ginger','250 mL serving','Ingredients','Water, orange juice,','ginger extract'],'#fff2ce','#193733');
    // Brass spring clip with a rolled hinge.
    box(.295,.81,-.025,.218,.074,.022,brass);
    rod([.171,.844,-.007],[.419,.844,-.007],.014,steel);
    ring(.295,.873,-.002,.032,.008,brass,'z',18);
    for(const x of [.212,.378])disc(x,.805,-.01,.009,.012,steel,8);
    const x=-.469,z=.018;
    shadow(x,z,.273,.261);
    lathe(x,0,z,[[0,0],[.146,0],[.169,.014],[.176,.049],[.176,.497],[.168,.535],
      [.143,.579],[.089,.634],[.074,.66],[.074,.728],[0,.728]],glass(0xfcebc5),36);
    lathe(x,0,z,[[0,.024],[.142,.024],[.163,.044],[.165,.498],[.147,.546],[.08,.619],[0,.619]],0xe69b20,32);
    tube(x,.737,z,.084,.071,jade,32);
    tube(x,.696,z,.085,.015,brass,32);
    for(let i=0;i<28;i++){
      const a=2*PI*i/28;
      box(x+.084*sin(a),.741,z+.084*cos(a),.005,.051,.004,0x28615a,a);
    }
    tube(x,.315,z,.178,.29,jade,36);
    for(const y of [.188,.442])tube(x,y,z,.179,.007,brass,36);
    disc(x,.316,z+.176,.087,.006,ivory);
    disc(x,.316,z+.182,.074,.006,0xe99219);
    for(let i=0;i<8;i++){
      const a=i*PI*.25;
      rod([x,.316,z+.186],[x+.074*cos(a),.316+.074*sin(a),z+.186],.0025,ivory,5);
    }
    // Ingredient specimens in a shallow wooden dish.
    shadow(.049,.248,.34,.16);
    box(.049,.022,.258,.585,.044,.251,oak);
    shadow(-.108,.255,.135,.118,.045);
    shadow(.179,.248,.151,.11,.045);
    shadow(.154,.33,.074,.056,.045);
    const fruit=orchard(k);
    fruit.orange(s.x-.108,Y+.174,s.z+.255,.132);
    k.mesh(...fruit.model('leaf'),s.x-.108,Y+.305,s.z+.255,.35,0,-.14,.154);
    fruit.ginger(s.x+.184,Y+.107,s.z+.248,.135,.054);
    for(let j=0;j<3;j++)fruit.slice(s.x+.132+.023*j,Y+.057+.008*j,s.z+.33,.044,.7*j,-.14);
  }

  if(id==='protein'){
    const x=-.026,z=-.057;
    shadow(x,z,.281,.265);
    // Rounded heel, translucent copolyester body, molded graduations.
    lathe(x,0,z,[[0,0],[.118,0],[.146,.009],[.163,.027],[.169,.054],[.207,.58],
      [.214,.61],[.214,.65],[.204,.65],[.198,.58],[.16,.057],[.147,.029],[.117,.013],[0,.013]],clear,36);
    lathe(x,0,z,[[0,.016],[.119,.016],[.142,.028],[.155,.055],[.175,.335],[0,.335]],0xe4c58e,32);
    for(let i=0;i<11;i++){
      const y=.104+.041*i,r=.175+.00296*i;
      const width=i%2===0?.226:.111;
      pipe([.12,.12+width,.12+2*width].map(a=>[x+r*sin(a),y,z+r*cos(a)]),.0034,jade,4,6);
    }
    lathe(x,0,z,[[.205,.584],[.23,.596],[.232,.681],[.222,.705],[.184,.723],[.064,.738],[0,.738]],jade,36);
    tube(x,.605,z,.233,.011,0x4b827b,36);
    for(let i=0;i<36;i++){
      const a=i*PI/18;
      box(x+.232*sin(a),.653,z+.232*cos(a),.012,.048,.007,0x285d56,a);
    }
    // Hinged cover over a raised drinking spout and a rear carry loop.
    tube(x-.112,.751,z,.071,.069,ivory);
    tube(x-.112,.794,z,.083,.037,0xc86527);
    box(x-.014,.797,z,.281,.034,.104,0xcd7029);
    box(x-.202,.799,z,.064,.025,.091,0xeb8a40,0,0,-.18);
    box(x+.111,.749,z,.046,.093,.075,jade);
    rod([x+.111,.795,z-.069],[x+.111,.795,z+.069],.026,steel);
    pipe([[x+.108,.797,z],[x+.193,.863,z],[x+.26,.832,z],[x+.268,.75,z],[x+.205,.677,z]],.019,jade,16);
    // Removable stainless spring whisk displayed beside the shaker.
    const a=-.479,b=.077;
    shadow(a,b,.207,.177);
    tube(a,.018,b,.177,.036,walnut);
    tube(a,.037,b,.165,.008,brass);
    tube(a,.043,b,.156,.009,jade);
    ring(a,.051,b,.066,.008,steel);
    const helix=[];
    for(let i=0;i<=92;i++){
      const t=i/92,v=(t-.5)*2.56,r=.133*cos(v);
      helix.push([a+r*cos(16*PI*t),.180+.133*sin(v),b+r*sin(16*PI*t)]);
    }
    pipe(helix,.006,steel,184,7);
    const c=.465;
    shadow(c,0,.231,.205);
    lathe(c,0,0,[[0,0],[.145,0],[.166,.014],[.173,.038],[.173,.333],[.161,.35],[.152,.356],
      [.152,.399],[.141,.399],[.141,.319]],ivory,28);
    for(const y of [.366,.383,.399])tube(c,y,0,.158,.009,0xddd0b7,28);
    tube(c,.372,0,.141,.032,0xe9d49a,24);
    steepCrops(k)('fine',s.x+c,Y+.384,s.z,.136);
    box(c,.198,.171,.251,.163,.046,jade);
    label(c,.198,.197,.233,.143,['Pea protein','Powder']);
    rod([c-.015,.397,0],[c+.15,.598,0],.02,oak);
    ball(c+.149,.597,0,.027,.026,.026,oak);
    // A small dish lets the student compare the crop with the ground isolate.
    lathe(.33,0,.275,[[0,0],[.073,0],[.11,.043],[.107,.05],[.098,.048],[.084,.024],[0,.019]],ivory,24);
    ring(.33,.048,.275,.104,.003,brass,'y',24,4);
    shadow(.33,.275,.082,.082,.022);
    const seeds=kernels(k);
    for(let i=0;i<23;i++){
      const a=i*2.4,r=.016*Math.sqrt(i),size=.015+.001*sin(i*5);
      seeds.pea(s.x+.33+r*cos(a),Y+.035,s.z+.275+r*sin(a),size,a,i,.73*sin(i));
      if(i<15)seeds.pea(s.x+.33-r*cos(a),Y+.058,s.z+.275-r*sin(a),size,a+.5,i,.41*cos(i));
    }
    shadow(.549,.309,.093,.039);
    steepCrops(k)('pod',s.x+.466,Y+.017,s.z+.298,.175,-.08,.32,1.57);
  }

  if(id==='lab'){
    // The caffeine values identify the two kitchen samples in the story.
    for(const side of [-1,1]){
      const x=.332*side,z=-.085,y=.212,glaze=side===1?0x963f27:jade;
      const tea=side===1?0xb54818:0x662f17;
      stand(x,.631,y,side===1?['Rooibos','0 mg caffeine / 200 mL']:['Black tea','42 mg caffeine / 200 mL'],
        side===1?'#82341f':'#123d39');
      shadow(x,z,.237,.238,y+.002);
      lathe(x,y,z,[[0,0],[.119,0],[.128,.022],[.123,.036],[.167,.058],[.184,.12],[.181,.21],
        [.154,.28],[.115,.315],[.121,.33],[.106,.331],[.103,.307]],glaze,28);
      for(const [h,r] of [[.063,.167],[.074,.173],[.325,.119]])ring(x,y+h,z,r,.004,brass,'y',28,5);
      // Stylised enamel sprig on the front of each pot.
      const enamel=side===1?0xffc279:0xc5d697;
      for(const sign of [-1,1]){
        const angle=sign*.62;
        ball(x+.025*sign,y+.178,z+.182,.016,.037,.004,enamel,10,.16*sign,0,-angle);
        ball(x+.021*sign,y+.141,z+.182,.011,.026,.004,enamel,10,.13*sign,0,-angle*1.33);
      }
      ball(x,y+.213,z+.178,.011,.027,.004,enamel,10,0,-.14);
      rod([x,y+.10,z+.179],[x,y+.211,z+.185],.0028,enamel,7);
      lathe(x,y,z,[[0,.332],[.129,.332],[.129,.34],[.115,.348],[.087,.371],[.045,.38],[0,.38]],glaze,24);
      tube(x,y+.392,z,.018,.043,brass,16);
      ball(x,y+.418,z,.041,.028,.041,walnut);
      tube(x+.064,y+.379,z,.008,.012,ink,10);
      pipe([[.14,.26],[.233,.283],[.264,.233],[.247,.147],[.158,.078]].map(([u,v])=>[x-side*u,y+v,z]),.019,glaze,16);
      // Taper the rising ceramic spout along its curved centreline.
      const path=new T.CatmullRomCurve3([[.145,.107],[.208,.154],[.239,.232],[.266,.293],[.302,.315]]
        .map(([u,v])=>new T.Vector3(side*u,v,0)));
      const spout=new T.TubeGeometry(path,14,1,12),pos=spout.attributes.position;
      for(let i=0;i<=14;i++){
        const p=path.getPointAt(i/14),radius=.023+.032*(1-i/14)**2;
        for(let j=0;j<=12;j++){
          const index=i*13+j;
          const v=new T.Vector3().fromBufferAttribute(pos,index).sub(p).multiplyScalar(radius).add(p);
          pos.setXYZ(index,v.x,v.y,v.z);
        }
      }
      spout.computeVertexNormals();
      mesh(spout,x,y,z,glaze);
      rod([x+side*.294,y+.31,z],[x+side*.301,y+.314,z],.018,ink);
      // Matching porcelain cup, saucer and visible sample.
      const cup=.224;
      // Fine red cut stems and twisted oxidised leaves sit by their own cups.
      const dish=x+side*.214;
      lathe(dish,y,cup,[[0,0],[.066,0],[.085,.037],[.082,.041],[.063,.018],[0,.013]],ivory,20);
      tube(dish,y+.019,cup,.064,.011,side===1?0x893710:0x351812,20);
      for(let i=0;i<36;i++){
        const a=i*2.4,d=.045*Math.sqrt(i/36);
        const u=dish+d*cos(a),v=cup+d*sin(a),h=y+.051-.47*d;
        if(side===1)box(u,h,v,.041,.004,.007,[0xc65416,0xdc8533,0x983819][i%3],i*3.89,0,.4*sin(i));
        else steepCrops(k)('dried',s.x+u,Y+h,s.z+v,.043+.009*cos(i),a,.8*sin(i));
      }

      shadow(x,cup,.133,.13,y+.002);
      lathe(x,y,cup,[[0,0],[.063,0],[.116,.012],[.121,.021],[.113,.021],[.066,.011],[0,.011]],ivory,24);
      lathe(x,y,cup,[[0,.011],[.052,.011],[.051,.024],[.072,.044],[.085,.091],[.084,.107],[.078,.107],[.077,.087]],ivory,24);
      ring(x,y+.106,cup,.082,.0035,brass,'y',22,5);
      tube(x,y+.086,cup,.077,.012,tea,24);
      pipe([[x+.076,y+.088,cup],[x+.113,y+.092,cup],[x+.12,y+.063,cup],[x+.069,y+.042,cup]],.009,ivory,12);
    }
  }
}
