import {teaLeaves} from './tea-leaves.js';
// Core teaching machines. Build around the animated assemblies and leave the
// front section of each cutaway open for the product and component pins.
export function detail(d, {model, station}) {
  const {T,box,tube,rod,disc,ball,pipe,ring,lathe,metal,wood,glass} = d
  const steel = metal(0xbac8ca), light = metal(0xe1e5dc), bronze = metal(0xb88139)
  const copper = metal(0xcb784c), iron = metal(0x4c5b61), teal = metal(0x265258)
  const seal = 0x182327, enamel = 0xf6eecf, oak = wood(0xb37842)
  const circle = (count, fn) => {
    for (let i=0;i<count;i++) {
      const a=i*2*Math.PI/count
      fn(Math.sin(a),Math.cos(a),a,i)
    }
  }
  // Radial sight port, captured gasket and through-bolts. The face sits on +Z.
  function port(x,y,z,r,finish=steel) {
    disc(x,y,z,r,.34*r,finish,36)
    disc(x,y,z+.18*r,.71*r,.04*r,seal)
    disc(x,y,z+.21*r,.60*r,.03*r,0x1c4947)
    disc(x,y,z+.25*r,.60*r,.06*r,glass(0xbbe2dd))
    ring(x,y,z+.22*r,.65*r,.045*r,light,'z')
    circle(8,(s,c)=>disc(x+.84*r*s,y+.84*r*c,z+.19*r,.077*r,.12*r,light,6))
  }
  function dial(x,y,z,r) {
    disc(x,y,z,r,.51*r,iron)
    disc(x,y,z+.25*r,r*.91,.03*r,enamel)
    ring(x,y,z+.28*r,.94*r,.061*r,steel,'z')
    for(let i=-12;i<=12;i++) {
      const a=i*.19
      box(x+r*.733*Math.sin(a),y+r*.733*Math.cos(a),z+.28*r,r*.025,r*(i%3?.086:.18),r*.02,i>8?0x9d3425:seal,0,0,-a)
    }
    rod([x-.12*r,y-.08*r,z+.30*r],[x+.49*r,y+.35*r,z+.30*r],.036*r,seal)
    disc(x,y,z+.3*r,r*.1,.10*r,bronze)
  }
  function clamp(x,y,z,r,finish=steel) {
    tube(x,y,z,r*1.33,.70*r,finish)
    ring(x,y,z,1.35*r,.075*r,iron)
    rod([x+1.28*r,y,z-.51*r],[x+1.28*r,y,z+.51*r],.18*r,finish,6)
  }
  function valve(x,y,z,r) {
    clamp(x,y,z,r)
    rod([x,y,z],[x+2*r,y,z],r*.34,steel)
    box(x+2*r,y,z+r,r*.32,.54*r,r*2.45,teal)
  }
  function hatch(x,y,z,r) {
    tube(x,y,z,r,r*.39,steel)
    tube(x,y+r*.2,z,r*1.04,r*.055,seal)
    tube(x,y+r*.25,z,r*1.055,r*.09,light)
    pipe([[-.4,.27],[-.36,.56],[.36,.56],[.4,.27]].map(([a,b])=>[x+a*r,y+b*r,z]),.057*r,iron)
    for(const a of [-1,1]) box(x+a*r,y+r*.2,z,r*.16,.32*r,.32*r,iron)
  }
  function motor(x,y,z,r,h) {
    tube(x,y,z,r,h,teal)
    circle(18,(s,c,a)=>box(x+r*s,y,z+r*c,r*.062,h*.79,r*.115,iron,a))
    for (const sign of [-1,1]) tube(x,y+sign*.45*h,z,r*1.09,h*.12,steel)
    box(x+r*.87,y,z,r*.58,h*.41,r*.94,teal)
  }
  function plateFrame(w,h,y,z,x0=0) {
    for(const side of [-1,1]) {
      for(const y0 of [y-h,y,y+h]) {
        const x=w*side+x0
        if(y0===y)rod([x,y0,-z-.135],[x,y0,z+.135],.032,iron)
        for (const dir of [-1,1]) {
          disc(x,y0,dir*(z+.015),.089,.034,steel)
          if(dir===-1 || y0===y)disc(x,y0,dir*(z+.06),.065,.061,light,6)
          rod([x,y0,dir*(z+.077)],[x,y0,dir*(z+.135)],.031,iron)
          for(let i=0;i<4;i++) ring(x,y0,dir*(z+.094+i*.01),.034,.004,steel,'z',12,4)
        }
      }
    }
  }
  const kind=station.equipment?.kind || (model==='press' ? 'wine-press' : model)
  if (/^tea-[1-5]$/.test(model)) teaLeaves(d,kind)
  // Bear the cylinders on saddles spanning the original square foot pattern.
  function cradle(x,y,width,z,height=.12) {
    for (const side of [-1,1]) box(x,y,side*z,width,height,.155,iron)
  }
  switch(kind) {
    case 'pot-still': {
      // Rolled shell courses and swan-neck joint, bolted manway, straight-tube bundle.
      const x=-.65
      cradle(1.45,.523,.883,.375,.194)
      for(const side of [-1,1])box(1.45+side*.252,.632,0,.123,.141,.82,iron)
      // Smooth the forged shoulder between the original control points.
      const shell=d.partRoot.children.find(o=>o.position.x===x)
      const pot=shell?.children.find(o=>o.geometry?.type==='LatheGeometry')
      if(pot) {
        const knots=pot.geometry.parameters.points.map(p=>new T.Vector3(p.x,p.y,0))
        const profile=new T.CatmullRomCurve3(knots).getPoints(80).map(v=>new T.Vector2(v.x,v.y))
        pot.geometry.dispose()
        pot.geometry=new T.LatheGeometry(profile,64)
      }
      for(const [r,y] of [[1.025,.56],[1.04,1.12],[.80,1.6],[.42,1.87],[.455,2.23],[.321,2.48]]) ring(x,y,0,r,.011,copper,'y',48)
      clamp(x,3.04,0,.19,copper)
      circle(10,(s,c)=>tube(x+.216*s,3.04,.216*c,.015,.169,bronze,6))
      port(x,.8,1.075,.235,bronze)
      // A smaller shoulder port on the sloping boiler shell.
      port(x,1.42,.898,.145,copper)
      for (const a of [-1,1]) {
        box(x+a*.246,.8,1.004,.073,.107,.111,copper)
        tube(x+a*.25,.8,1.062,.025,.151,bronze)
      }
      for(const y of [.73,2.55]) {
        ring(1.45,y,0,.506,.029,iron)
        circle(12,(s,c)=>tube(1.45+.475*s,y,.475*c,.021,.156,steel,6))
      }
      for (let j=-2;j<=2;j++) for(let i=-3;i<=3;i++) {
        if (!j || i*i+j*j>10) continue
        tube(1.45+i*.115,1.65,.05+j*.103,.031,1.75,copper,12)
      }
      lathe(1.45,2.61,0,[[.47,-.01],[.45,.045],[.31,.095],[.23,.135],[.2,.15],[0,.15]],steel)
      for(const y of [.96,2.38]) disc(1.87,y,-.157,.117,.15,steel)
      ring(1.45,.38,1,.326,.019,glass(0xbfe5dd))
      for(let i=0;i<6;i++)box(1.45,.08+.045*i,1.333,i%2?.073:.107,.009,.009,enamel)
      break
    }
    case 'washback':
      for(const y of [.44,1.22,2.44]) {
        // Open hoop sections follow the stave ends on the cutaway.
        d.mesh(new T.CylinderGeometry(1.115,1.115,.135,48,1,true,.75,2*Math.PI-1.5),0,y,0,iron)
        for (const s of [-1,1]) disc(s*.80,y,.78,.042,.09,steel,6)
      }
      clamp(-.70,2.31,0,.052)
      disc(1.14,.44,.80,.113,.154,steel)
      rod([1.14,.44,.8],[1.14,.64,.8],.03,steel)
      box(1.14,.642,.8,.30,.033,.063,bronze)
      break
    case 'whisky-casks':
    case 'barrels':
      for(const x of [-.72,.72])box(x,.071,0,.151,.142,1.252,iron)
      for(const [x,y,z] of [[0,1.06,0],[-1.75,1.03,-1.8],[.1,1.03,-2.1],[1.8,1.03,-1.8]]) {
        // Curved stave ends, flat steel hoop stock and recessed timber chocks.
        for(const v of [-1,1]) {
          for(const [r,b,m] of [[.765,.72,.39],[.808,.4,.092]]) {
            lathe(x,y,z+v*b,[[r+.044*v*m,-.044],[r+.014+.044*v*m,-.044],[r+.014-.044*v*m,.044],[r-.044*v*m,.044]],iron,40,0,Math.PI/2)
          }
          box(x+v*.51,.312,z+.5,.27,.22,.22,oak,0,0,v*.54)
          ring(x,y,z+v*.91,.665,.025,oak,'z')
        }
        if (x) {
          for(let i=-3;i<=3;i++) {
            const dx=.165*i
            box(x+dx,y,z+.931,.006,2*Math.sqrt(.655**2-dx**2),.005,0x6b442b)
          }
          for(const sign of [-1,1])box(x,.116,z+sign*.50,1.76,.23,.19,wood(0x72492b))
        }
        ring(x,y+.83,z,.093,.012,wood(0x764728))
      }
      break
    case 'whisky-bottling':
      hatch(-1.39,2.25,-.12,.201)
      tube(-1.1,2.42,.1,.049,.50,steel)
      cradle(0,.583,2.62,.425,.15)
      box(1.10,.705,.07,.22,.183,.59,iron)
      clamp(-1.1,2.75,.04,.055)
      for(const y of [1.67,1.76,1.98])clamp(1.1,y,.28,.048)
      for(const s of [-1,1]) {
        box(1.1+s*.151,.812,.28,.043,.09,.29,iron)
        box(1.1+s*.53,.37,.32,.084,.66,.38,steel)
      }
      box(1.1,.76,-.39,.41,.22,.41,iron)
      break
    case 'grain-mill':
    case 'malt-mill':
    case 'destemmer': {
      const grapes=kind==='destemmer', y=grapes?1.25:1.9
      const drive=grapes?1.53:1.15
      for(const sign of [-1,1]) {
        const x=grapes?-.2+sign*.914:sign*.81
        if (grapes) {
          box(x,y,0,.16,.50,1.03,iron)
          for(const z of [-.23,.23]) {
            rod([x-.133,y,z],[x+.133,y,z],.135,steel,20)
            rod([x-.158,y,z],[x+.158,y,z],.081,iron,6)
          }
          // End bearing pedestals are fixed. The cage turns inside them.
          if(sign===1)box(sign*1.27,1.82,0,.102,.497,.29,teal)
          if(sign===1)rod([sign*1.2,2,0],[sign*1.35,2,0],.136,steel,20)
        } else {
          box(sign*.595,.62,0,.09,.122,1.1,oak)
          box(0,.62,sign*.50,1.24,.122,.09,oak)
          if(sign===1)for(let i=0;i<38;i++) ball(.52*Math.sin(i*2.6),.619,.38*Math.cos(i*4.25),.053,.017,.023,i%2?0xcb9144:0xe6ba79,7,i*.8)
        }
      }
      if(!grapes)for(let i=-3;i<=3;i++)box(drive+.05*i,1.87,grapes?.277:.343,.019,.32,.03,iron)
      break
    }
    case 'whisky-mash':
    case 'mash-lauter':
      cradle(0,.406,1.816,.825)
      box(0,2.45,0,2.20,.103,.269,steel)
      tube(0,2.57,0,.158,.31,iron)
      motor(0,3.065,0,.16,.24)
      for(let i=-8;i<=8;i++) {
        const x=.105*i
        box(x,.846,0,.032,.012,2*Math.sqrt(1-x*x),steel)
      }
      for(const sign of [-1,1])box(sign*.439,2.31,1.03,.032,.244,.037,steel)
      break
    case 'kettle':
    case 'fermenter':
    case 'beer-fermenter': {
      const beer=kind==='beer-fermenter', isWine=kind==='fermenter'
      const r=beer?.987:isWine?1.10:1.09, y=beer?2.2:isWine?1.95:1.15
      if(beer) {
        for(const side of [-1,1])for(const end of [-1,1]) {
          rod([.8*side,1.26,.8*end],[.631*side,1.53,.631*end],.081,iron,12)
          rod([.8*side,.912,.8*end],[.653*side,1.326,.653*end],.043,steel)
        }
      } else {
        cradle(0,.473,1.658,.75)
        if(isWine) {
          box(1.6,.088,.5,.526,.164,.54,iron)
          for(const i of [-1,0,1]) box(1.6,.35+i*.066,.753,.332,.019,.03,iron)
        }
      }
      // The embossed jacket wraps behind the section, clear of the moving contents.
      for(let row=-2;row<=2;row++) for(let i=0;i<26;i++) {
        const a=.84+.181*i+(row%2?.071:0)
        ball(Math.sin(a)*r,y+.116*row,Math.cos(a)*r,.039,.037,.013,teal,7,a)
      }
      for(const sign of [-1,1]) {
        rod([-r+.04,y+sign*.22,0],[-r-.253,y+sign*.22,0],.056,steel)
        rod([-r-.22,y+sign*.22,0],[-r-.26,y+sign*.22,0],.089,steel)
      }
      if(beer) {
        hatch(0,3.25,0,.313)
        tube(0,.292,0,.095,.061,steel)
      } else if(isWine) {
        pipe([[.62,3.08,.59],[.6,3.24,.58],[.41,3.24,.77],[.42,3.08,.79]],.027,steel)
        pipe([[-.62,3.08,.59],[-.60,3.24,.58],[-.41,3.24,.77],[-.42,3.08,.79]],.027,steel)
      } else {
        // Steam take-off at the rear of the open kettle.
        pipe([[0,2.42,-1.04],[0,2.72,-1.04],[0,2.91,-.93],[0,3.01,-.71]],.102,steel)
        lathe(0,3.02,-.68,[[.24,-.24],[.19,-.106],[.113,0],[.081,.08]],steel)
        ring(0,2.78,-.68,.238,.016,steel)
      }
      break
    }
    case 'bright-tank':
      hatch(-.6,2.79,0,.27)
      cradle(-.6,.402,1.24,.55)
      for(const y of [.348,.419,.785,.85])ring(1.25,y,.6,.415,.019,steel)
      clamp(1.25,1.156,.6,.091)
      pipe([[-.9,2.42,.8],[-.97,2.42,.72],[-1.05,2.55,.59]],.032,steel)
      dial(-.9,2.42,.896,.171)
      for(const s of [-1,1]) {
        box(1.25+s*.285,.998,.6,.058,.126,.32,steel)
        rod([1.25+s*.285,1.049,.45],[1.25+s*.285,1.049,.75],.037,steel)
      }
      break
    case 'racking':
      for (const x of [-1.15,1.15]) {
        clamp(x,2.444,0,.185)
        for(let i=0;i<19;i++)box(x-.143,.8+.065*i,.664,i%5?.052:.101,.008,.009,iron)
      }
      for(let i=-3;i<=3;i++)box(i*.065,.433,1.255,.027,.17,.032,teal)
      rod([-.316,.43,1.02],[-.254,.43,1.02],.244,steel)
      rod([.316,.43,1.02],[.254,.43,1.02],.244,steel)
      break
    case 'wine-press':
      clamp(0,2.57,0,.20)
      for(const y of [.69,1.60]) {
        tube(.018,y,.968,.045,.152,steel)
        for(const s of [-1,1])box(.02+s*.081,y,.943,.117,.073,.037,iron)
      }
      for(const x of [-1.24,1.24]) {
        box(x,3.131,.211,.257,.32,.039,steel)
        for(const y of [3.04,3.235])disc(x,y,.25,.054,.041,iron,6)
        box(x,.119,0,.29,.147,.82,teal)
      }
      ring(.5,.241,1.75,.419,.021,steel)
      break
    case 'bottling':
      hatch(-.8,3.275,-.2,.295)
      for(const x of [-.8,.95])box(x,.119,-.53,.328,.181,.309,iron)
      for(const x of [-.8,.95]) {
        clamp(x,2.221,0,.12)
        for(const s of [-1,1])rod([x+s*.248,2.25,-.23],[x+s*.248,1.87,-.23],.027,steel)
      }
      tube(.95,2.96,0,.164,.535,glass(0xcce5db))
      for(let i=0;i<4;i++)tube(.95,2.766+i*.122,0,.09,.114,wood(0xc7925e))
      break
    case 'heat-exchanger':
      plateFrame(.76,.98,1.4,.72)
      for(const x of [-.42,.42]) {
        for(const y of [2.18,.65]) {
          disc(x,y,.742,.161,.066,steel)
          ring(x,y,.788,.103,.016,seal,'z')
        }
        box(x,2.53,.675,.071,.22,.052,steel)
      }
      break
    case 'silo':
    case 'mixer':
    case 'soak':
    case 'infuser':
    case 'culture-vessel':
    case 'carbonator':
    case 'deaerator':
    case 'dispenser': {
      cradle(0,.418,1.566,.70)
      // Join the suspended feed stub to the shell and carry its elbow over the rim.
      if(kind!=='infuser')pipe([[-.81,2.75,0],[-.60,2.73,0],[-.60,2.48,0]],.048,steel)
      else pipe([[-.81,2.75,0],[-.74,2.72,0],[-.74,2.53,0]],.048,steel)
      clamp(kind==='infuser'?-.74:-.60,2.557,0,.058)
      if(kind==='carbonator'||kind==='deaerator') {
        tube(.47,2.737,.33,.038,.20,steel)
        dial(.47,2.93,.33,.15)
        if(kind==='carbonator') {
          for(let i=-8;i<=8;i++)ring(i*.035,.80,.45,.055,.006,iron,'x',12,4)
          pipe([[-1.5,.6,.7],[-1.5,.8,.7],[-1.5,1.13,.7]],.05,steel)
          valve(-1.5,.88,.7,.076)
        } else {
          lathe(-.6,2.41,0,[[.14,-.056],[.111,.01],[.05,.078]],steel)
          for(let i=0;i<8;i++)tube(-.6+.096*Math.sin(i*.7854),2.34,.096*Math.cos(i*.7854),.014,.035,iron)
        }
      } else if(kind==='infuser') {
        const basket=d.partRoot.children.find(o=>o.isGroup&&o.children.some(m=>m.geometry?.parameters?.radius===.60))
        if(basket)d.mount(basket)
        for(let i=0;i<19;i++)ring(0,1.17+i*.058,0,.59,.007,steel,'y',32,4)
        for(const sign of [-1,1]) {
          box(sign*.752,2.535,0,.359,.04,.09,steel)
          box(sign*.592,2.42,0,.043,.259,.089,steel)
        }
      } else if(kind==='culture-vessel') {
        if(model==='kombucha-3') {
          for(let i=0;i<17;i++) box(-.8+i*.1,2.58,0,.012,.01,1.58,iron)
          for(const s of [-1,1])box(s*.8,2.575,0,.038,.038,1.61,steel)
        } else {
          tube(0,2.53,0,.915,.075,steel)
          hatch(.21,2.6,.21,.269)
        }
      } else {
        if(kind==='silo'||kind==='dispenser') {
          tube(0,2.53,0,.905,.081,steel)
          hatch(.43,2.611,.16,.218)
        } else if(kind==='soak') {
          box(0,2.55,0,1.85,.09,.253,steel)
          tube(0,.585,0,.845,.034,steel)
          for(let i=-6;i<=6;i++)box(.112*i,.604,0,.03,.008,2*Math.sqrt(.8**2-(.112*i)**2),iron)
        }
        if(kind!=='mixer')tube(0,2.64,0,.141,.18,iron)
        motor(0,kind==='mixer'?3.1:2.884,0,.168,.38)
        if(kind==='dispenser') {
          box(1.3,.23,.65,.717,.215,.62,steel)
          for(let i=-5;i<=5;i++) box(1.3+.059*i,.341,.65,.019,.01,.55,iron)
          // Raise the common outlet above the cup and keep the flow on the same path.
          const tap=[[.55,.622,.5],[.94,.557,.5],[1.004,.67,.5],[1.02,1.04,.58],[1.30,1.11,.65],[1.30,.993,.65]]
          pipe(tap,.056,steel)
          valve(1.017,.82,.55,.071)
          d.partRoot.traverse(o=>{
            if(o.geometry?.type==='TubeGeometry' && Math.abs(o.geometry.parameters.radius-.065)<1e-5)o.visible=false
          })
          const beads=d.partRoot.children.filter(o=>o.geometry?.parameters?.radius===.075)
          const flow=new T.CatmullRomCurve3([...tap,[1.3,.64,.65]].map(p=>new T.Vector3(...p)))
          const update=d.model.update
          d.model.update=t=>{
            update(t)
            beads.forEach((m,i)=>flow.getPointAt((3*t+i/beads.length)%1,m.position))
          }
        } else if(kind==='mixer') {
          // Hydration, blending and powder induction have distinct attachments.
          if(model==='protein-1'||model==='energy-3') {
            lathe(.48,2.57,.30,[[.089,-.161],[.09,.031],[.283,.378]],steel)
            ring(.48,2.95,.30,.283,.018,light)
            rod([.49,2.58,.31],[.49,2.64,.08],.036,steel)
            for(let i=0;i<20;i++)box(.217*Math.sin(i*.31416),.95,.217*Math.cos(i*.31416),.024,.32,.014,iron,i*.31416)
          } else {
            for(const sign of [-1,1])box(sign*.82,1.54,-.133,.16,1.7,.031,steel)
          }
        }
      }
      break
    }
    case 'filter':
    case 'media-filter':
    case 'carbon-filter': {
      cradle(0,.357,1.443,.65)
      tube(0,.43,0,.78,.124,steel)
      hatch(0,2.742,0,.29)
      circle(10,(s,c)=>tube(.72*s,2.652,.72*c,.028,.15,iron,6))
      tube(0,2.465,0,.065,.28,steel)
      tube(0,2.327,0,.37,.034,steel)
      if(kind==='filter') {
        circle(35,(s,c,a)=>box(.585*s,1.454,.585*c,.012,1.504,.02,steel,a))
        for(let i=0;i<32;i++)ring(0,.757+i*.046,0,.591,.006,steel,'y',36,4)
        tube(0,2.216,0,.605,.026,steel)
      } else {
        ring(0,.631,0,.744,.034,steel)
        for(let i=-8;i<=8;i++)box(i*.086,.627,0,.059,.027,2*Math.sqrt(.75**2-(i*.086)**2),steel)
        // Mixed grain sizes make the surface legible without a solid plug.
        for(let i=0;i<142;i++) {
          const r=.612+.041*Math.sin(i*13.7), a=2.4*i
          ball(r*Math.sin(a),.695+(i%13)*.107,r*Math.cos(a),.074,.061,.068,
            kind==='carbon-filter'?(i%2?0x2f3839:0x152329):(i%2?0xc1a885:0xd2ba95),6,a)
        }
      }
      break
    }
    case 'membrane':
      // Keep the front of the wound sheet open to show the centre line.
      for(const y of [1.25,1.85]) {
        rod([-.94,y,0],[.94,y,0],.047,steel)
        for(let i=0;i<6;i++){
          const r=.073+.026*i
          d.mesh(new T.CylinderGeometry(r,r,1.84,28,1,true,.71,4.66),0,y,0,i%2?0xccd8d8:enamel,0,0,Math.PI/2)
        }
        // Spiral leaf edge at both ends, wound around the central permeate tube.
        for(const sign of [-1,1]) {
          const path=[]
          for(let i=0;i<88;i++) {
            const a=.25*i,r=.05+.00191*i
            path.push([sign*.965,y+r*Math.sin(a),r*Math.cos(a)])
          }
          pipe(path,.012,enamel,88,5)
          rod([.934*sign,y,0],[1.069*sign,y,0],.061,steel)
        }
      }
      dial(-1.147,.943,.557,.15)
      break
    case 'uv':
      rod([-1.078,1.45,0],[1.078,1.45,0],.116,glass(0xd4edef),32)
      for(const s of [-1,1]) {
        rod([s*1.153,1.45,.2],[s*1.418,1.45,.2],.091,steel,18)
        rod([s*1.364,1.45,.2],[s*1.4,1.45,.2],.134,light,18)
        box(s*1.149,.999,0,.171,.102,.953,iron)
        ring(.934*s,1.45,0,.116,.019,iron,'x')
      }
      break
    case 'doser':
      hatch(-.6,2.678,0,.178)
      for(const s of [-1,1]) {
        tube(-.6+s*.375,.638,-.041,.037,.33,iron)
        box(.05+s*.218,.577,.20,.104,.172,.59,steel)
      }
      for(let i=-7;i<=7;i++)box(.05+.177*Math.sin(i*.30),.90+.177*Math.cos(i*.30),.559,.01,.028,.018,enamel,0,0,-i*.30)
      rod([.508,.693,.4],[.64,.65,.4],.071,steel,6)
      clamp(.75,.62,.388,.094)
      break
    case 'exchanger':
    case 'pasteurizer':
      plateFrame(.665,.88,1.45,.61,-.30)
      cradle(0,.401,1.96,.65)
      for(const s of [-1,1]) {
        const x=-.3+.62*s
        box(x,.413,0,.147,.128,1.33,iron)
        for(let i=0;i<12;i++)box(x,1.45,-.48+.08*i,.026,1.60,.023,seal)
      }
      if(kind==='pasteurizer') {
        for(const y of [1.24,2.24]) {
          box(.688,y,-.405,.79,.058,.083,steel)
          for(const x of [.60,1])clamp(x,y,-.40,.071)
        }
        box(1.135,1,-.014,.076,.058,.861,iron)
        for(let i=0;i<4;i++)disc(.978+i*.1,.837,.573,.028,.038,i===3?0xb43e29:steel)
      }
      break
    case 'chiller':
      cradle(0,.432,1.685,.65)
      tube(0,.523,0,.838,.155,steel)
      tube(0,2.61,0,.824,.086,steel)
      hatch(.25,2.675,-.074,.266)
      pipe([[0,.75,.61],[-.686,.75,.12],[-.786,2.44,.056],[-1.1,2.45,0]],.039,steel)
      pipe([[0,2.3,.61],[.681,2.36,-.076],[.789,.67,.02],[1.10,.60,0]],.039,steel)
      for(const s of [-1,1])tube(.666*s,.464,.632,.09,.194,steel)
      break
    case 'separator':
      lathe(0,2.35,0,[[.922,0],[.75,.118],[.48,.198],[.226,.24],[.078,.24]],steel,42)
      clamp(0,2.632,0,.086)
      tube(0,2.664,0,.078,.174,steel)
      circle(16,(s,c)=>tube(.894*s,.682,.894*c,.029,.123,steel,6))
      ring(0,.684,0,.895,.05,iron)
      break
    case 'homogenizer':
      cradle(0,.595,2.36,.5,.174)
      tube(.59,1.819,0,.123,.405,steel)
      for(const y of [1.693,1.934])clamp(.59,y,0,.115)
      dial(.59,2.11,0,.161)
      for(const s of [-1,1]) {
        box(-.35+s*.691,.640,.046,.19,.126,1.18,iron)
        rod([.555+s*.214,1.35,.602],[.555+s*.214,1.35,.309],.055,steel)
      }
      break
    case 'filler':
      tube(-.80,.612,0,.52,.171,steel)
      hatch(-.8,2.422,0,.225)
      for(const y of [.817,1.33])ring(.8,y,.4,.221,.012,glass(0xb3d8d5))
      for(const y of [1.597,1.642,1.692])ring(.8,y,.4,.107,.012,glass(0xb3d8d5))
      tube(.8,2.348,.4,.088,.256,steel)
      for(let i=0;i<5;i++) ring(.8,2.275+.036*i,.4,.089,.008,iron)
      if(station.equipment.mode==='aseptic') {
        for(const x of [.167,1.326]) {
          box(x,1.667,.699,.053,2.309,.055,steel)
          box(x,1.656,.148,.026,2.24,1.037,glass(0xbce7de))
        }
        for(let i=0;i<10;i++)box(.756,2.916,-.239+.094*i,1.101,.021,.022,iron)
      } else if(station.equipment.mode==='pressure') {
        pipe([[.80,2.352,.40],[.992,2.352,.40],[1.113,2.57,.41]],.035,steel)
        dial(1.073,2.249,-.018,.125)
      } else {
        for(const x of [.587,1.014]) {
          rod([x,.52,.254],[x,1.271,.254],.028,steel)
          disc(x,1.228,.343,.048,.19,iron)
        }
      }
      break
    case 'washer':
    case 'sorter':
    case 'dryer':
      for(const s of [-1,1]) {
        box(s*1.33,.926,.572,.321,.149,.087,steel)
        box(s*1.335,.92,.623,.141,.047,.03,seal)
        disc(s*1.366,.92,.649,.038,.027,steel,6)
      }
      if(kind==='washer') {
        rod([-.92,2.114,-.602],[.92,2.114,-.602],.058,steel)
        for(const x of [-.7,0,.7]) {
          for(const z of [-.3,0,.3]) {
            tube(x,2.055,z,.066,.043,bronze,6)
            lathe(x,2.021,z,[[.023,-.043],[.031,-.04],[.058,.017],[.052,.023]],steel,12)
          }
          for(const z of [-.6,.6])clamp(x,1.045,z,.065)
        }
        pipe([[0,.7,0],[0,.49,.06],[0,.42,.59],[0,.27,.69]],.081,steel)
        clamp(0,.627,0,.082)
      } else if(kind==='sorter') {
        box(0,1.871,.055,.252,.093,.759,iron)
        for(const z of [-.31,0,.31]) {
          tube(0,1.788,z,.088,.135,steel)
          tube(0,1.708,z,.069,.028,seal)
          tube(0,1.691,z,.052,.019,glass(0x98c4e9))
        }
        for(const x of [-.145,.145])box(x,1.803,.032,.064,.075,.79,enamel)
        box(.6,.557,.915,.51,.064,.73,steel,0,.41)
        box(.60,.761,.552,.315,.436,.055,steel)
        for(const x of [.65,1.35])box(x,.055,x===.65?.95:0,.474,.11,.382,iron)
        box(1.522,.806,0,.728,.04,.818,steel,0,0,-1.08)
      } else {
        clamp(0,2.203,-.1,.162)
        for(let i=0;i<6;i++)ring(0,2.399+.045*i,-.1,.148,.012,iron)
        for(const x of [-.817,.817])box(x,1.63,.465,.062,.765,.078,iron)
        box(0,1.636,.469,1.595,.681,.018,glass(0x9ccbcf))
        box(0,1.317,.487,.414,.045,.07,steel)
      }
      break
    case 'wet-mill':
    case 'burr-mill':
      ring(0,2.773,0,.671,.028,steel)
      for(const a of [-1,1]) {
        box(.95+.362*a,.5,.50,.051,.077,.766,oak)
        box(.95,.5,.50+.355*a,.703,.077,.052,oak)
      }
      box(.95,.024,.5,.683,.05,.677,wood(0x674027))
      box(.95,.498,.50,.646,.012,.65,0x382617)
      if(kind==='burr-mill') {
        // Sectioned outer ring carries stationary teeth opposite the moving burr.
        d.mesh(new T.CylinderGeometry(.496,.214,.54,40,1,true,.82,4.64),0,1.47,0,steel)
        for(let i=0;i<22;i++) {
          const a=.85+i*.214
          rod([.481*Math.sin(a),1.735,.481*Math.cos(a)],[.21*Math.sin(a+.10),1.205,.21*Math.cos(a+.10)],.015,iron)
        }
        circle(36,(s,c,a)=>box(.566*s,1.7,.566*c,.016,.056,.016,steel,a))
      } else {
        motor(0,.678,0,.249,.511)
        for(const y of [1.211,1.727])circle(12,(s,c)=>tube(.572*s,y,.572*c,.021,.094,steel,6))
        if(model==='regional-3')pipe([[-.21,1.89,0],[-.45,2.316,0],[-.74,2.339,0]],.041,steel)
      }
      break
    case 'press':
      ring(0,.519,0,.866,.032,steel)
      for(const y of [.716,1.781])ring(0,y,0,.742,.018,iron)
      tube(0,2.764,0,.124,.327,iron)
      clamp(0,2.619,0,.114)
      circle(24,(s,c,a)=>{
        box(.706*s,1.204,.706*c,.137,1.313,.016,steel,a)
        for(let j=-1;j<=1;j++)box(.717*s+.039*j*c,1.197,.717*c-.039*j*s,.009,.91,.009,iron,a)
      })
      if(model==='regional-4') {
        // Show the second screen downstream of the pressing basket.
        tube(1.4,.094,.8,.339,.147,steel)
        ring(1.4,.175,.8,.329,.019,iron)
        for(let i=-6;i<=6;i++) {
          const x=.047*i, w=2*Math.sqrt(.318**2-x*x)
          box(1.4+x,.173,.8,.009,.009,w,iron)
          box(1.4,.173,.8+x,w,.009,.009,iron)
        }
      }
      break
    case 'withering':
    case 'oxidation':
      for(let i=-21;i<=21;i++) box(.063*i,1.142,0,.01,.008,1.393,steel)
      for(let i=-11;i<=11;i++) box(0,1.146,.059*i,2.767,.009,.009,iron)
      for(const x of [-1.383,1.383])box(x,1.221,0,.036,.242,1.405,oak)
      ring(1.35,.64,.056,.414,.031,steel,'z')
      for(let i=1;i<6;i++)ring(1.35,.64,.089,.071*i,.008,steel,'z',32,4)
      circle(5,(s,c)=>rod([1.35,.64,.087],[1.35+s*.415,.64+c*.415,.087],.01,steel))
      box(.121,.97,0,2.236,.186,1.35,iron)
      break
    case 'roaster':
      disc(0,1.62,-.647,.844,.045,iron,42)
      rod([-1.3,.653,0],[-.949,.653,0],.123,iron)
      // Trier handle, discharge gate and hinged chute with a clear sight line to the drum.
      pipe([[-1.30,1.6,-.30],[-1.24,2.11,-.34],[-.76,2.24,-.41],[-.57,2.15,-.41]],.118,iron)
      pipe([[-.294,2.368,-.422],[-.294,2.892,-.427],[-.30,3.002,-.564]],.109,iron)
      clamp(-.294,2.58,-.422,.111)
      lathe(.17,2.37,.199,[[.12,0],[.12,.208],[.433,.564]],steel)
      ring(.17,2.934,.199,.434,.015,bronze)
      box(-.53,2.142,.705,.31,.297,.108,iron)
      dial(-.531,2.142,.774,.135)
      disc(.613,2.018,.692,.119,.13,bronze)
      disc(.613,2.018,.885,.054,.269,steel)
      disc(.613,2.018,1.108,.071,.254,wood(0x674128))
      for(const s of [-1,1])disc(.646+s*.288,1.15,.702,.046,.079,iron)
      break
    case 'cooling-tray':
    case 'leaf-roller':
      cradle(0,.819,2.059,.95,.143)
      tube(0,.779,0,.865,.183,iron)
      box(0,.775,0,2.053,.14,.169,iron)
      if(kind==='cooling-tray') {
        // Radial screen perforations, clear of the animated paddles.
        for(let i=1;i<=8;i++) circle(6*i,(s,c)=>tube(i*.127*s,1.197,i*.127*c,.022,.006,seal,6))
        tube(0,1.645,0,.126,.111,steel)
        pipe([[0,.763,0],[.22,.626,0],[.431,.455,.137],[1.384,.455,.155]],.144,steel)
        rod([1.319,.455,.155],[1.366,.455,.155],.196,iron)
      } else {
        motor(0,.436,0,.31,.573)
        const rotor=d.partRoot.children.find(o=>o.isGroup&&o.children.some(m=>m.geometry?.parameters?.radiusTop===.66))
        if(rotor) {
          d.mount(rotor)
          for(const y of [1.306,2.117]) ring(0,y,0,.665,.028,steel)
          tube(0,2.284,0,.215,.091,iron)
          tube(0,2.398,0,.051,.157,steel)
          ring(0,2.473,0,.277,.022,iron)
          circle(3,(s,c)=>rod([0,2.473,0],[s*.276,2.473,c*.276],.021,steel))
        }
      }
      break
    case 'espresso':
      // The tray and cup occupy the same space in the base model. Lift the cup
      // as a single assembly, preserving its local liquid-level animation.
      {
        const cup=new T.Group()
        for(const m of [...d.partRoot.children]) {
          if(m.position.x===.3&&m.position.z===.58&&m.position.y<1)cup.add(m)
        }
        cup.position.y=.29
        d.partRoot.add(cup)
      }
      box(0,.756,-.24,2.294,.344,.6,teal)
      box(0,.611,-.284,2.366,.073,.639,iron)
      box(0,.556,.464,2.529,.103,.908,steel)
      for(let i=-16;i<=16;i++)box(.073*i,.617,.579,.028,.013,.621,iron)
      pipe([[.529,.74,.58],[.713,.744,.58],[.72,1.027,.58],[.541,1.033,.58]],.036,steel)
      dial(.841,2.016,.087,.16)
      for(const y of [1.33,2.155])ring(-.7,y,.1,.385,.025,steel)
      ring(.3,1.556,.52,.213,.017,steel)
      tube(.3,1.478,.52,.061,.072,steel)
      rod([.51,1.62,.653],[.85,1.62,.73],.069,wood(0x75462e))
      break
    case 'steam-wand':
      box(-.75,.664,-.30,.858,.109,.731,iron)
      ring(.35,1.41,.45,.468,.021,steel)
      pipe([[.783,1.301,.45],[1.065,1.316,.45],[.971,.92,.45],[.689,.79,.45]],.045,steel)
      for(let i=0;i<5;i++)ring(.05,1.516+.036*i,.30,.047,.013,seal)
      lathe(.05,1.102,.3,[[.042,-.05],[.073,-.021],[.067,.04],[.043,.102]],steel)
      for(let i=0;i<9;i++)box(.35,.778+i*.057,.765+.013*i,i%4?.079:.141,.009,.01,steel)
      break
    case 'sieve': {
      for(const x of [-1.14,1.14])for(const z of [-.5,.5]) {
        const helix=[]
        for(let i=0;i<57;i++)helix.push([x+.059*Math.cos(i*.65),.536+.005*i,z+.059*Math.sin(i*.65)])
        pipe(helix,.012,iron,57,5)
      }
      for(const z of [-.5,.5]) {
        box(-1.197,1.424,z,.039,1.774,.039,steel)
        box(-.828,2.242,z*.814,.783,.032,.204,steel)
        box(1.1,.056,z,.65,.11,.508,wood(0x70482c))
      }
      const tray=d.partRoot.children.find(o=>o.isGroup&&o.children.length>=30)
      if(tray)d.mount(tray)
      for(const y of [.9,1.5]) {
        const n=y>1?12:24
        for(let i=-n;i<=n;i++) box(1.2*i/n,y,0,.013,.013,.972,steel)
        for(let i=-n/2+1;i<n/2;i++)box(0,y+.006,i/n,2.38,.014,.014,steel)
      }
      break
    }
    case 'extractor': {
      const trough=d.partRoot.children.find(o=>o.isGroup&&o.position.y===1.5)
      if(!trough)break
      d.mount(trough)
      for(const x of [-1.464,1.464]) {
        box(x,0,0,.055,.533,1.16,steel)
        for(const z of [-.27,.27])rod([x*.981,0,z],[x*1.066,0,z],.138,iron,20)
      }
      for(const side of [-1,1]) {
        box(-1.192,.565,side*.317,.484,.24,.029,steel)
        box(-1.192+.228*side,.565,0,.029,.24,.64,steel)
      }
      for(const side of [-1,1]) {
        box(-1.192,.69,side*.318,.497,.038,.038,iron)
        box(-1.192+.229*side,.69,0,.038,.038,.611,iron)
      }
      pipe([[1.12,.451,-.21],[1.12,.71,-.21],[1.361,.77,-.21]],.055,steel)
      // Give each moving screw a continuous helical flight from hub to rim.
      for(const shaft of trough.children.filter(o=>o.isGroup&&Math.abs(o.position.z)===.27)) {
        d.mount(shaft)
        const vertices=[], indices=[]
        for(let i=0;i<=144;i++) {
          const x=-1.4+2.8*i/144, a=i*Math.PI/12
          for(const r of [.047,.218])vertices.push(x,r*Math.sin(a),r*Math.cos(a))
          const j=2*i
          if(i)indices.push(j-2,j-1,j,j,j-1,j+1)
        }
        const flight=new T.BufferGeometry()
        flight.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
        flight.setIndex(indices)
        d.mesh(flight,0,0,0,steel)
      }
      break
    }
  }
}

// References describe actual equipment families. The cutaways are illustrative
// and include different designs for comparison, not manufacturer replicas.
const sources = {
  water: {label: "Krones · Water treatment", url: "https://www.krones.com/en/products/machines/water-treatment.php"},
  epa: {label: "US EPA · Water treatment technologies", url: "https://www.epa.gov/sdwa/overview-drinking-water-treatment-technologies"},
  dosing: {label: "Krones · Ingredient metering", url: "https://www.krones.com/en/products/machines/blending-and-carbonating.php"},
  uv: {label: "Trojan · Lamp and quartz sleeve layout", url: "https://www.trojantechnologies.com/products/trojanuv/trojanuvflex-drinkingwater"},
  khs: {label: "KHS · Bottle filling systems", url: "https://competence.khs.com/en/technology/all-options-open"},
  fruit: {label: "Voran · Sorting, milling, pressing and filtration", url: "https://www.voran.at/en/areas/machinery/products"},
  orange: {label: "Tetra Pak · Processing at the juice packer", url: "https://orangebook.tetrapak.com/chapter/processing-juice-packer"},
  tanks: {label: "Tetra Pak · Storage and balance tanks", url: "https://dairyprocessinghandbook.tetrapak.com/chapter/tanks"},
  separation: {label: "Tetra Pak · Centrifugal separators", url: "https://dairyprocessinghandbook.tetrapak.com/chapter/centrifugal-separators-and-milk-standardization"},
  homogenization: {label: "Tetra Pak · Homogenizers", url: "https://dairyprocessinghandbook.tetrapak.com/chapter/homogenizers"},
  line: {label: "Tetra Pak · Process line design", url: "https://dairyprocessinghandbook.tetrapak.com/chapter/designing-process-line"},
  exchange: {label: "Tetra Pak · Heat exchangers", url: "https://dairyprocessinghandbook.tetrapak.com/chapter/heat-exchangers"},
  dairy: {label: "Tetra Pak · Pasteurized milk products", url: "https://dairyprocessinghandbook.tetrapak.com/chapter/pasteurized-milk-products"},
  destem: {label: "Bucher Vaslin · Destemmers", url: "https://www.buchervaslin.com/en/reception/destemmers/"},
  wine: {label: "Speidel · Fermentation and storage tank", url: "https://shop.speidel-edelstahlbehaelter.de/en/wine-must-spirits/fermentation-storage-tank-fd"},
  winePress: {label: "Bucher Vaslin · Vertical and horizontal presses", url: "https://www.buchervaslin.com/en/pressing/"},
  oak: {label: "OENO One · Oxygen transfer through oak barrels", url: "https://oeno-one.eu/article/view/4692"},
  closure: {label: "GAI · Filling and closure systems", url: "https://www.gai1946.com/en/solution/filling-solutions/"},
  brew: {label: "Premier Stainless · Brewhouse equipment", url: "https://www.premierstainless.com/small-micro-breweries/"},
  ferment: {label: "Premier Stainless · Conical tanks", url: "https://www.premierstainless.com/beer-fermenters-uni-tanks/"},
  bright: {label: "Premier Stainless · Bright tanks", url: "https://www.premierstainless.com/serving-brite-beer-tanks/"},
  scotch: {label: "Auchentoshan · Milling, mashing and cask selection", url: "https://www.auchentoshan.com/our-process"},
  washback: {label: "Maker’s Mark · Fermentation and maturation", url: "https://www.makersmark.com/distillery/how-its-made"},
  still: {label: "Forsyths · Copper pot stills", url: "https://www.forsyths.com/distillation/pot-stills"},
  bottling: {label: "Agitator · Blending and bottling", url: "https://agitatordistillery.com/en/buteljering/"},
  coffee: {label: "Bühler · Coffee processing", url: "https://www.buhlergroup.com/global/en/industries/coffee.html"},
  roast: {label: "PROBAT · Drum roasters", url: "https://www.probat.com/products/specialty-coffee/p-series/"},
  grinder: {label: "Mahlkönig · Burr geometry", url: "https://www.mahlkoenig.com/pages/frequently-asked-questions"},
  espresso: {label: "La Marzocco · GS3 boiler system", url: "https://home.lamarzoccousa.com/espresso-machines/gs3/"},
  tea: {label: "UK Tea & Infusions Association · Tea processing", url: "https://www.tea.co.uk/tea-processing-and-blending"},
  brewTea: {label: "UK Tea & Infusions Association · Brewing tea", url: "https://www.tea.co.uk/make-a-perfect-brew"},
  kombucha: {label: "Kombucha Brewers International · Code of practice", url: "https://kombuchabrewers.org/kombucha-code-of-practice/"},
  vessel: {label: "Ss Brewtech · Kombucha vessels", url: "https://ssbrewtech.zendesk.com/hc/en-us/articles/360039135112-Can-I-brew-Kombucha-with-Ss-Brewtech-Fermenters"},
  extractor: {label: "GEA · Countercurrent extraction", url: "https://www.gea.com/en/products/dryers-particle-processing/extractors/contex-extractor/"},
  clarification: {label: "GEA · Tea processing lines (PDF)", url: "https://cdn.gea.com/-/media/migratedfromtridion/stories/solutions-rtd-tea-69649.pdf?rev=8e6c1ec1d7944d16af37d73ff4a1ffb1"},
  mix: {label: "Tetra Pak · Mixers", url: "https://dairyprocessinghandbook.tetrapak.com/chapter/mixers"},
  uht: {label: "Tetra Pak · UHT and aseptic packaging", url: "https://dairyprocessinghandbook.tetrapak.com/chapter/long-life-milk"},
  deaerator: {label: "Tetra Pak · Vacuum deaerators", url: "https://dairyprocessinghandbook.tetrapak.com/chapter/deaerators"},
  contiflow: {label: "Krones · Contiflow mixer", url: "https://www.krones.com/en/products/machines/blending-and-carbonating.php"},
  membrane: {label: "Tetra Pak · Membrane technology", url: "https://dairyprocessinghandbook.tetrapak.com/chapter/membrane-technology"},
  dairyCulture: {label: "Tetra Pak · Fermented milk products", url: "https://dairyprocessinghandbook.tetrapak.com/chapter/fermented-milk-products"},
  chufa: {label: "Chufa de Valencia · Horchata production (Spanish)", url: "https://chufadevalencia.org/la-horchata/"},
}

const studies = {
  // Water
  "water-1": [sources.water, "Follow the gap between the feed spreader and the bed. Water fans out there before passing through grains that retain suspended material."],
  "water-2": [sources.epa, "The dark grains expose an extensive network of internal pores. Activated carbon can adsorb certain dissolved compounds on those surfaces even when the water looks clear."],
  "water-3": [sources.epa, "Follow the pair of outlets from the pressure housing. Water crossing the membrane is the permeate, while the stream carrying most of the rejected salts is the concentrate."],
  "water-4": [sources.dosing, "The small reservoir and the main pipe meet at a junction. The narrow branch carries a prepared solution, so a change in the metered flow changes the final blend."],
  "water-5": [sources.uv, "The clear sleeve separates the lamp from the water. Compare the single axial lamp here with Trojan’s banks of quartz-sleeved lamps across the flow."],
  "water-6": [sources.khs, "The gap between the nozzle and bottle mouth illustrates non-contact filling. KHS offers this arrangement for still water, with a separate mechanism to apply the cap."],
  // Juice
  "juice-1": [sources.fruit, "Follow the sprays down to the catch pan. Voran pairs water sprays with rotating brushes on its cleaning table so loose dirt can drain away before cutting."],
  "juice-2": [sources.fruit, "Inside the hopper the cutting rotor breaks up fruit. Voran’s centrifugal mills also use interchangeable screens to control how finely the fruit is shredded."],
  "juice-3": [sources.fruit, "The ram and the basket carry different loads. The plate pushes down on the mash while the basket restrains the pulp and lets juice escape through the sides."],
  "juice-4": [sources.fruit, "Look through the open housing at the screen. A commercial Voran coarse filter pairs two slotted screens so one side can be isolated independently."],
  "juice-5": [sources.orange, "The plates change the temperature and the loop provides holding volume. Tetra Pak also shows tubular exchangers for juice containing larger pieces of pulp."],
  "juice-6": [sources.orange, "Trace the hose back from the nozzle. A buffer tank can absorb a mismatch between continuous juice processing and a filler that stops and starts."],
  // Milk
  "milk-1": [sources.tanks, "The lid and agitation shaft occupy different openings in the tank roof. On tall dairy silos a side-mounted agitator can instead enter near the floor beside the access hatch."],
  "milk-2": [sources.separation, "The narrow channels between stacked cones shorten the distance a fat globule must travel. The less dense cream fraction moves towards the axis of rotation."],
  "milk-3": [sources.homogenization, "Watch the moving plunger, then locate the small opening downstream. The pump supplies pressure while the restricted valve passage is where fat globules break up."],
  "milk-4": [sources.line, "The holding tube adds a known volume between sections. At a given flow, this volume determines the average time the milk spends in that stretch of pipe."],
  "milk-5": [sources.exchange, "Follow the blue coil through the shell. Its turns provide a long heat-transfer surface in a compact space, with a metal wall between milk and coolant."],
  "milk-6": [sources.dairy, "The cooling coil identifies a chilled supply tank. The closure protects the contents during handling, while refrigerated distribution continues after packaging."],
  // Wine
  "destemmer": [sources.destem, "The rotating cage separates berries from the stem framework before the rollers break the skins. Bucher Vaslin also makes destemmers that omit the central shaft."],
  "fermenter": [sources.wine, "Follow the hose from low on the tank to the top of the floating skins. The separate band around the shell is a jacket that transfers heat through the vessel wall."],
  "press": [sources.winePress, "Follow the juice down the gaps between slats into the tray. The vertical ram presses against the material from above, unlike a membrane that expands inside a closed cage."],
  "racking": [sources.wine, "Compare the draw-off above the sediment with the outlet at the very bottom of a Speidel tank. Their different heights allow clearer liquid and settled material to leave separately."],
  "barrels": [sources.oak, "Find a seam where two staves meet under a hoop. Research on oak barrels examines oxygen transfer through the wood and the joints between staves."],
  "bottling": [sources.closure, "Follow a bottle from the narrow filling nozzle to the wider corking head. The closure unit is specific to the type of stopper on the line."],
  // Beer
  "grain-mill": [sources.brew, "The small gap between the two rollers is the crushing zone. Compare this pair with the separate auger that moves the milled grain to the grist hopper on a commercial brewhouse line."],
  "mash-lauter": [sources.brew, "Look below the grain bed for the space under the false bottom. Wort drains there, while the spent grain leaves through a side door on the Premier Stainless tun."],
  "kettle": [sources.brew, "The band on the wall represents a heating jacket. A combined kettle and whirlpool uses the same shell for heating and then for collecting solids away from the peripheral outlet."],
  "heat-exchanger": [sources.exchange, "The two coloured lines trace separate circuits. Inside the compressed stack, gaskets direct wort and water through alternate channels on opposite sides of each thin plate."],
  "beer-fermenter": [sources.ferment, "The lower cone collects sediment beneath the side draw-off. A commercial unitank can have a rotating racking port and several independently jacketed cooling zones."],
  "bright-tank": [sources.bright, "Find the small horizontal carbonation stone low in the vessel and the pressure dial high on the shell. The stone disperses gas into the liquid while the gauge reads pressure."],
  // Spirits
  "malt-mill": [sources.scotch, "The hopper narrows into the gap between the rolls. Auchentoshan mills its malt for an even grist matched to the lauter tun downstream."],
  "whisky-mash": [sources.scotch, "The rake works above the slotted floor. The floor supports the grain while the liquid collected below it carries dissolved malt sugars onward as wort."],
  "washback": [sources.washback, "Vertical wooden staves and external hoops form the wall of this washback. The broad space above the liquid leaves room for foam."],
  "pot-still": [sources.still, "Follow the copper shell up through its rounded expansion to the swan neck. Forsyths makes several head shapes, including the boil ball, lamp glass and ogee."],
  "whisky-casks": [sources.scotch, "The cutaway reveals the oak surface in contact with the spirit. Auchentoshan uses casks that previously held bourbon, sherry or wine, each with a different influence on flavour."],
  "whisky-bottling": [sources.bottling, "Compare the wide holding tank with the small spout at the bottle. Agitator combines selected casks in stainless tanks and pumps the finished blend to a separate bottling machine."],
  // Coffee
  "coffee-1": [sources.coffee, "Look between the hopper and the two collection bins. A thin layer on the belt gives the inspection head a view of individual green beans before they separate into two streams."],
  "coffee-2": [sources.roast, "The ribs carry beans up the turning drum while the air duct follows a separate path. PROBAT controls drum speed and fan speed independently."],
  "coffee-3": [sources.roast, "The sweep arms move beans across a perforated floor above the air outlet. A separate cooling tray lets one batch cool while another roasts in the drum."],
  "coffee-4": [sources.grinder, "The rotating cone here nests inside a toothed ring. Compare that shape with the two flat steel burrs in Mahlkönig’s home grinder."],
  "coffee-5": [sources.espresso, "Trace the water path from the boiler to the brew group above the cup. La Marzocco’s GS3 uses separate boilers for brewing and steam."],
  "coffee-6": [sources.espresso, "The wand delivers steam to the pitcher through a narrow tip. On the GS3, a dedicated steam boiler supplies this circuit independently of the coffee boiler."],
  // Tea
  "tea-1": [sources.tea, "A mesh floor exposes the underside of the leaf bed to moving air. The leaves lose moisture and become pliable enough to roll."],
  "tea-2": [sources.tea, "The cylinder moves over the ribbed table to twist the leaves. An orthodox roller generally leaves larger particles than cut, tear and curl machinery."],
  "tea-3": [sources.tea, "The shallow layer exposes broken leaf surfaces to air. During black tea manufacture, enzyme-driven oxidation changes the green leaf to a russet colour."],
  "tea-4": [sources.tea, "The conveyor carries the leaf through a chamber while the duct carries air. Drying removes moisture and arrests the oxidation that developed on the preceding trays."],
  "tea-5": [sources.tea, "Follow a small fragment through the upper screen to the finer mesh underneath. The resulting grades describe particle size, which affects how quickly tea infuses."],
  "tea-6": [sources.brewTea, "The leaf basket separates the solids from the liquor when lifted. Its open sides leave room for water to circulate around the unfurling leaves."],
  // Kombucha
  "kombucha-1": [sources.kombucha, "The basket lifts the spent leaves out of the tea liquor. Dissolved sugars travel with the liquid into the next stage."],
  "kombucha-2": [sources.exchange, "Look at the four connections on the end plate. Two belong to the tea circuit and two to the coolant, which passes through alternate channels in the stack."],
  "kombucha-3": [sources.vessel, "The screen across the top marks an air-permeable cover. Compare it with the smaller screened lid port on an Ss Brewtech vessel."],
  "kombucha-4": [sources.kombucha, "Look for the openings in the coarse screen. Removing visible fragments with this element is different from the much finer filtration described in the industry code."],
  "kombucha-5": [sources.kombucha, "The line entering low on the tank leads to a gas diffuser. This represents added carbonation, which the industry code distinguishes from naturally developed effervescence."],
  "kombucha-6": [sources.kombucha, "Trace the cooling coil around the supply tank. Raw kombucha can continue changing after sealing, which is why refrigeration can remain important throughout distribution."],
  // Health
  "health-1": [sources.fruit, "The feed hopper narrows above a broad inspection belt. Compare the two collection paths with the sorting table Voran uses for manual inspection of produce."],
  "health-2": [sources.extractor, "The two helical flights carry plant material uphill through the trough. Water moves the other way, so the most depleted material meets the freshest extraction water."],
  "health-3": [sources.clarification, "The filter retains suspended fragments downstream of extraction. Dissolved plant compounds pass along with the liquid to the blending stage."],
  "health-4": [sources.mix, "The shaft carries the impeller through the middle of the vessel. Bulk circulation spreads the extract through the base while the fixed baffles interrupt the swirling flow."],
  "health-5": [sources.exchange, "The compressed stack provides heat-transfer area and the pipe loop provides holding volume. The appropriate heat treatment depends on the properties of the finished blend."],
  "health-6": [sources.uht, "Follow the guard around the nozzle and bottle opening. This section represents the enclosed filling zone, one part of a larger aseptic packaging system."],
  // Protein
  "protein-1": [sources.mix, "Compare the open impeller with the slotted workhead lower on the shaft. In a rotor-stator mixer, fluid passes through a narrow clearance that helps disperse powder agglomerates."],
  "protein-2": [sources.mix, "A uniform swirl in the tank can hide an important distinction. The impeller disperses powder through the liquid, while hydration continues at the particle level."],
  "protein-3": [sources.deaerator, "The product outlet is low and the vacuum line is high. Spreading the liquid into a film exposes a large surface from which entrained gas can escape."],
  "protein-4": [sources.uht, "This skid illustrates indirect heating across metal surfaces. Direct UHT systems use steam in contact with the product and have a different equipment layout."],
  "protein-5": [sources.homogenization, "The plunger moves the dispersion towards a narrow valve gap. The abrupt change in flow at this restriction helps reduce the size of dispersed droplets."],
  "protein-6": [sources.uht, "The enclosure surrounds both the container opening and the filling valve. Aseptic packaging also depends on the condition of the package and every product-contact surface upstream."],
  // Energy
  "energy-1": [sources.water, "The lower grid supports the granular bed. A water treatment line can combine this stage with a membrane module when the source water requires further separation."],
  "energy-2": [sources.dosing, "The small ingredient vessel feeds a metering pump before the junction. The batch formulation depends on the amount delivered relative to the main stream."],
  "energy-3": [sources.mix, "Powder enters above a compact mixing head. Wetting a particle, dispersing a clump and dissolving a soluble ingredient are separate physical changes."],
  "energy-4": [sources.mix, "Find the stationary strips near the tank wall. These baffles interrupt rotation of the entire liquid mass and promote circulation between the premix and the dilution water."],
  "energy-5": [sources.line, "The holding loop extends the path between heating and cooling. Its volume and the flow through it determine the mean residence time."],
  "energy-6": [sources.khs, "The bottle mouth sits beneath an open nozzle in this still-drink example. A carbonated line can instead seal the bottle to a pressure-filling valve."],
  // Carbonated
  "carbonated-1": [sources.membrane, "The spiral wrapping increases the membrane area inside each pressure tube. Permeate collects in a central passage while the concentrate follows a separate path."],
  "carbonated-2": [sources.contiflow, "Compare this stirred batch tank with the Krones continuous mixer. Its metering circuits control how much syrup joins the stream of prepared water."],
  "carbonated-3": [sources.contiflow, "Find the vacuum connection at the top of the chamber. Deaeration removes dissolved air before the separate stage that introduces carbon dioxide."],
  "carbonated-4": [sources.exchange, "Count the turns of the coil and trace its two ends. The long metal boundary allows the drink and coolant to exchange heat without sharing a flow path."],
  "carbonated-5": [sources.contiflow, "The closed shell surrounds a diffuser in this example. Krones also describes injecting carbon dioxide into a flowing stream before the drink enters a buffer tank."],
  "carbonated-6": [sources.khs, "The seal descends to meet the bottle neck. Pressure filling limits rapid gas release and foaming as the carbonated beverage enters."],
  // Fermented
  "fermented-1": [sources.tanks, "The liquid level above the outlet supplies a pressure head to the next pump. A balance tank buffers short-term differences between incoming and outgoing flow."],
  "fermented-2": [sources.homogenization, "Follow the fat droplets through the valve. Breaking large globules into smaller ones slows the rate at which cream rises in the milk."],
  "fermented-3": [sources.dairyCulture, "The channels on opposite sides of a plate carry milk and a heating or cooling medium. A dairy line can use successive sections for both duties."],
  "fermented-4": [sources.dairyCulture, "The separate vessel represents a prepared liquid ingredient. Dairy plants can also receive concentrated cultures in frozen or freeze-dried form, with different handling equipment."],
  "fermented-5": [sources.dairyCulture, "The cutaway represents a ripening vessel. Changes in texture take place throughout the liquid, while the visible bubbles represent gas associated with kefir."],
  "fermented-6": [sources.dairyCulture, "The coil and the nozzle do different jobs. One carries coolant around the supply vessel while the other meters the finished drink into its package."],
  // Regional
  "regional-1": [sources.chufa, "The spray bars sit above the tubers and the drain below them. Valencia’s production description distinguishes removal of adhering soil from the separate sorting of damaged tubers."],
  "regional-2": [sources.chufa, "The screen at the base keeps tubers in the vessel as water drains away. Rehydrated chufas swell and lose some of the wrinkles of the dried tuber."],
  "regional-3": [sources.chufa, "Look for the water line beside the hopper. Water helps the crushed tubers move through the mill as a slurry and limits material sticking inside."],
  "regional-4": [sources.chufa, "The descending plate illustrates pressing and the small outlet screen illustrates sieving. Commercial horchata equipment can combine both functions in a swept, perforated cylinder."],
  "regional-5": [sources.chufa, "The agitator distributes the extract throughout the tank. In sweetened horchata, it also helps dissolve sugar before a final screening step."],
  "regional-6": [sources.chufa, "The cooling circuit wraps around the reservoir while a separate outlet leads to the serving glass. The paddle keeps suspended material distributed as the chilled drink is dispensed."],
}

export function study({model, station}) {
  const [source,note]=studies[model]
  if(model==='coffee-4')station.parts[2].note='Carries the ground coffee from the burr set into the collection bin.'
  if(model==='pot-still') {
    station.parts[0].note='The formed copper body contains the liquid. The clear distillate gains colour later from the cask.'
    station.parts[2].note='The straight copper tubes sit inside a shell. The blue lines mark the separate cooling circuit.'
  }
  if(model==='regional-4')station.parts[2].note='The tray catches the extract and the downstream sieve retains coarse fibres.'
  if(model==='protein-3')station.parts[0].name='Liquid inlet'
  return {source,note}
}
