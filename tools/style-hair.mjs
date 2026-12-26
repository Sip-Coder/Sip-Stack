// Uni-only hooks for TourPeople. The shared file stays the source of the
// head surface, attachment frame, pose, hat, glasses and joint weights.
// Entries are haircut, facial hair, hair dye. The actor name is independent
// of workshop build order. A change of pose or LOD never recasts the person.
const profiles = {
  'Stall chef': ['crop','handlebar',0x483730],
  'Water student': ['bob','',0x47251a],
  'Terrace server': ['puff','',0x2c1b17],
  'Dinner guest': ['quiff','beard',0x914928],
  'Field notes': ['waves','',0x301c17],
  'Brewing student': ['fade','stubble'],
  'Orchard student': ['braids','',0xa45d31],
  'Health student': ['twists','moustache'],
  'On break': ['bob','',0x331f22],
  'Reading a map': ['plait','',0x854126],
  'Riverside walk': ['ponytail','',0x612e1e],
  'Bridge walk': ['crop',''],
  'Coffee break': ['pixie','',0x512921],
  'Tea break': ['waves','',0xaa602e],
  'Cask walk': ['ringlets'],
  'Orchard walk': ['crop','goatee',0x74481f],
  'Campus walk': ['fade','stubble'],
  'Palm walk': ['bun','',0x72421e],
  'Pond walk': ['ringlets','',0x261a1b],
  'Lab walk': ['fade','',0x291b17],
  'Café walk': ['fade','moustache'],
  'Market walk': ['knot','',0xac7439],
  'Orchard crossing': ['waves','stubble',0x34211d],
  'Dining crossing': ['plait','',0x923c17],
  'Harvest class': ['knot'],
  'Quay walk': ['twists','goatee',0x281c17],
  'Library walk': ['bob'],
  'North quay': ['curtains','moustache',0x6c341e],
  'Southwest crossing': ['quiff','',0x331d19],
  'Southeast crossing': ['waves','',0x462620],
  'Compass walk': ['plait'],
  'Welcome guide': ['ringlets','',0x342019],
  'Riverside guide': ['quiff','beard',0x834227],
  'Compass guide': ['bob','',0x482425],
  'Harvest picker': ['crop','stubble',0x412921],
  'Grape sorter': ['fade','',0x301e19],
  'Crush pad operator': ['twists','beard',0x341d1c],
  'Fermentation lead': ['bun','',0x632c1e],
  'Basket press operator': ['crop','handlebar',0x492e25],
  'Cellar hand': ['part','beard',0x483834],
  'Cellar analyst': ['puff','',0x26191a],
  'Bottling operator': ['knot','',0x291e1c],
  Mara: ['braids','',0x41231f], Arlo: ['crop','goatee',0x311e1b],
  Sol: ['knot','',0x562d18], Inez: ['pixie','',0x562b24],
  Tomas: ['crop','beard',0x67452d], Aline: ['plait','',0x4b291f],
  Ellis: ['curtains','stubble',0xb3713f], Luca: ['fade','moustache',0x42302b],
  Esme: ['knot','',0x452027],
  'Coffee picker': ['ringlets','',0x251a17],
  'Green coffee grader': ['crop','stubble',0x774727],
  'Tea picker': ['plait','',0x482620],
  'Tea brewer': ['fade','goatee',0x281a19],
  'Cellar attendant': ['bob','',0x7d492e],
  'Produce grader': ['crop','beard',0x382019],
  'Pulse grower': ['knot','',0x945332],
  'Seed grader': ['part','',0x38231b],
  'Juice operator': ['braids','',0x271918],
  'Ingredient technician': ['quiff','stubble',0x734533],
  'Dispatch packer': ['plait','',0x41252d],
  'Orchard grader': ['crop','moustache',0x693624],
  'Cider taster': ['ponytail','',0x462820],
  'Agua fresca maker': ['twists','stubble',0x281b17],
  'Quality analyst': ['pixie','',0xa9693b],
  'Shipping clerk': ['fade','goatee',0x39221d],
  'Receiving supervisor': ['bob','',0x784a37],
  'Retail specialist': ['part','moustache',0x48291e],
  'Beverage steward': ['knot','',0x2f1e1c],
}

// The following routines are emitted into the generator's own lexical scope.
// They consume its centimetre measurements and original surface primitives.
function groomingFor(spec, man) {
  const {name='',age=28}=spec.identity
  let hash=29
  for(const ch of name) hash=(hash*31+ch.codePointAt(0))>>>0
  const [style,beard='',base=spec.hair]=campusCuts[name] || [man?'part':'knot']
  const grey=sm((age-37)/37), light=0xcfc7bd
  const root=blend(base,light,grey*.61)
  const accent=blend(tint(root,1.27),light,.028+grey*.28)
  const cut=spec.hat && (style==='puff'||style==='bun')?'knot':style
  return {cut,beard:man?beard:'',root,accent,grey,age,
    hand:hash%2?1:-1,variation:(hash%157)/157}
}

function trimBeard() {
  if (!man || !moustache) return
  const handle=whiskers==='handlebar', goat=whiskers==='goatee'
  const shade=(v)=>blend(hair,grooming.accent,v*(.65+grooming.grey*.35))
  for (const side of pair) {
    const end=mouth*(handle?3.19:goat?2.19:2.57)
    function upper(t) {
      const y=-4.91-.31*t-.31*t*t+(handle?1.05*sm((t-.7)/.3):0)
      return F(side*(.054+(end-.054)*t),y,.18+(handle?.34:0)*sm((t-.72)/.28))
    }
    const width=t=>.028+(handle?.63:goat?.29:.43)*W(hi(0,S(P*t)),.52)
    arc(upper,shade(.1),width,14,31)
    if (!compact) for (let j=0;j<5;j++) {
      const h=j*.32-.66
      arc(t=>{
        const p=upper(t),r=width(t)
        p[1]+=r*h
        p[2]+=r*(.91-.46*h*h)
        return p
      },shade(.15+rand()*.76),t=>.02+.06*S(P*t),6,26)
    }
  }
  if (!fullBeard) return
  // Clip the upper cheek line to the jaw surface rather than projecting a
  // fixed beard onto differently proportioned faces. Taper at the throat.
  const depth=goat?.63:.76+.5*grooming.variation
  function curl(u,t) {
    const angle=u*(goat?.58:1.52),edge=A(u)
    const high=-7.84+(goat?.48:5.41)*edge**1.86
    const y=mix(high,-10.98+1.68*edge**2,t)
    const [,w,d,z]=row(y),x=w*S(angle)
    const relief=bump(x,y)*sm(C(angle)*2)
    const thick=depth*(.06+.58*S(t*P*.86))*(1-.59*edge)
    return [x+S(angle)*thick,head+y-depth*t**3*(1-.7*edge),
      z+d*C(angle)+relief+thick*C(angle)]
  }
  grid(compact?15:48,compact?6:14,(u,v)=>curl(2*u-1,1-v),
    (_,u,v)=>tint(shade(.15+rand()*.34),.74+.14*S(P*v)+.13*u),false,false,true)
  const n=goat?(compact?6:15):(compact?13:39)
  for(let i=0;i<n;i++) {
    const a=(i+.5)*2/n-1,start=rand()*.27,end=1-rand()*.21
    const width=(compact?.22:.165)*(.6+rand()*.7)
    arc(t=>curl(a+.021*S(t*7+i),mix(start,end,t)),tint(shade(rand()*.7),.83+.21*rand()),
      t=>.015+width*S(P*t)**.72,8,19)
  }
}

function cutLocks() {
  const {hand,accent,variation,grey}=grooming, hat=spec.hat
  const bob=haircut==='bob', puff=haircut==='puff', curtain=haircut==='curtains'
  const crop=haircut==='crop'||haircut==='fade', twisted=haircut==='twists'
  const curly=twisted||puff||haircut==='ringlets'
  const ribbon=spec.scarf??spec.thread??leather
  function hue(a=0) {
    const silver=grey*(.25+.65*sq(S(a)))
    return tint(blend(hair,accent,silver+rand()*.52),.75+.33*rand())
  }
  if (!hat) {
    const n=compact?19:46
    for(let i=0;i<n;i++) {
      const u=i/n, angle=(u-.5)*T
      const side=curtain?Math.sign(angle):hand
      const height=(haircut==='quiff'?1.25:crop?.07:curly?.57:.81)*(.81+variation*.34+.12*rand())
      const depth=curly||crop?0:sm(C(angle)*.78+.21)
      const size=(.43+.19*variation)*(.58+.63*rand())
      arc(t=>{
        const p=cap(u+.013*S(angle+.21)*S(P*t)+.094*side*t,t*.975)
        p[1]+=S(P*t)*(height-(curly||crop?0:1.46))*depth
        p[2]-=.51*S(P*t)*depth
        const cover=1-.88*depth*sm((.87-t)/.29)
        return [...p,crop?.123:.08+cover*size*S(P*t)]
      },hue(angle),null,8,31)
    }
    // One or both parted sections return towards the ear. The quiff
    // stands over the brow, while the pixie tapers down the temple.
    if(!curly&&!crop) for(const s of (curtain?pair:[hand])) {
      const quiff=haircut==='quiff',pixie=haircut==='pixie'
      const n=compact?7:15
      for(let i=0;i<n;i++) {
        const v=i/(n-1),start=curtain?.009:-.089
        const size=.5+.29*rand()
        arc(t=>{
          const f=S(t*P)
          const u=.5+s*mix(start-.05*v,.23+v*.065,t)
          const p=cap(u,.018+v*.55+f*(quiff?.14:.088))
          p[0]+=s*f*(curtain?.92:.49)
          p[1]+=f*(quiff?-.44+1.57*S(P*v):pixie?-2.62+3.28*v:-1.76+v*2.69)
          p[2]+=(quiff?1.68:1.24)*f*(1-.68*v)
          return p
        },hue(s*v),t=>.099+(size+(quiff?.098:0))*S(P*t),10,43)
      }
    }
    if(curly) {
      // Individual helices over overlapping tapered locks break up the
      // silhouette. Only the close-up level needs the fine spiral.
      for(let row=0;row<4;row++) {
        const n=(compact?13:20)-row*3
        for(let j=0;j<n;j++) {
          const u=(j+.47*row)/n,a=(u-.5)*T
          const p=cap(u,.058+row*.263+.04*rand())
          const r=(twisted?1.47:1.93)*(.83+.41*rand())*(compact?1.11:1)
          ball(p,[r,r*1.17,r],hue(a),16,11,.23*S(j))
          if(!compact) arc(t=>{
            const theta=t*T*1.34+a+j,rad=r*S(P*t)
            return [p[0]+rad*S(theta),p[1]+1.07*r*C(P*t),p[2]+rad*C(theta)]
          },hue(a),t=>.05+.31*S(P*t),8,27)
        }
      }
      if(puff) {
        ball([0,head+10.6,-8.55],[5.68,5.24,5.51],hair,32,18)
        for(let i=0;i<(compact?14:29);i++) {
          const a=i*2.4, b=Math.acos(1-(i+.5)*2/(compact?14:29)), r=1.9+.77*rand()
          ball([4.88*C(a)*S(b),head+10.6+4.69*C(b),-8.55+4.77*S(a)*S(b)],
            [r,r*1.1,r],hue(a),16,12)
        }
      }
    }
  } else {
    // Tuck the texture back under the hat; keep the top at or below the
    // brim. Do not place a second mass of hair inside a peaked crown.
    for(let i=0,n=compact?13:27;i<n;i++) {
      const u=i/n,a=(u-.5)*T
      if(A(a)<1.04)continue
      arc(t=>{
        const p=cap(u-.024*t,.29*t)
        p[1]=lo(p[1],head+2.5)
        return p
      },hue(a),t=>.08+.31*S(P*t),7,16)
    }
  }
  if(haircut==='ringlets'||(hat&&haircut==='waves')) for(const s of pair) {
    // The first curls turn under the hat brim into the longer side layers.
    for(let i=0;i<6;i++) {
      const a=1.06+i*.156
      const start=hat?2.48:4.32
      const width=.45+.46*rand()
      arc(t=>{
        const rad=7.75+1.75*sm(t*2.53)+.43*S(t*10+i+.92)
        return [s*rad*S(a),head+start-(start+5.41)*t,-2.06+(rad+1.36)*C(a)+.58*C(t*11+i)]
      },hue(a),t=>.06+width*S(P*t)**.66,9,32)
    }
  }
  if(bob) {
    // A softly bevelled hem, tucked in towards the chin and tipped forward.
    function drop(a,t) {
      const wave=.44*C(a*4.3+variation+t*4)
      const ease=sm(t*1.94)
      const p=cap((a/T+.5)%1,hat?.12:.26)
      const radius=9.47+.58*S(t*P)-1.37*t**5+wave
      return [mix(p[0],radius*S(a),ease),
        mix(hat?lo(head+1.62,p[1]):p[1],head-9.14-variation*2.76-1.85*C(a)+wave,t),
        mix(p[2],-2.23+radius*C(a)+t*t,ease)]
    }
    grid(compact?16:35,compact?6:14,(u,v)=>drop(mix(.93,T-.93,u),1-v),tint(hair,.84),false,false,true)
    for(let i=0,n=compact?16:30;i<n;i++) {
      const a=mix(.93,T-.93,i/(n-1))
      const width=(compact?1.48:.95)*(.78+.35*rand())
      arc(t=>drop(a+.033*S(i*3+t*6),t),hue(a),t=>width*(.12+.96*S(P*t)**.56),9,35)
    }
  }
  if(haircut==='braids') for(const side of pair) {
    for(let i=0;i<3;i++) arc(t=>{
      const a=T*(1.83*t+i/3),r=1.28-.55*t
      return [side*(6.28+3.3*sm(t*1.8))+r*S(a),head-.94-12.87*t,
        -7.16+5.25*t**2+r*.72*S(2*a)]
    },hue(side*i),t=>1.46-.87*t,10,68)
    ball([side*9.58,head-12.66,-2.75],[1.67,.59,1.42],ribbon,19,12)
  }
  if(!man&&!crop&&!bob&&!curly) for(const s of pair) {
    arc(t=>[s*(7.21+.53*S(8*t)),head+(hat?1.65:4.27)-(hat?6.29:9.13)*t,
      3.87+.42*C(8*t)],hue(s),t=>.037+.43*(1-t),8,26)
  }
}

// Fail at generation time if a shared model edit moves an attachment point.
export function styleHair(source) {
  const patch=(anchor,code)=>{
    const i=source.indexOf(anchor)
    if(i<0||i!==source.lastIndexOf(anchor))throw Error('Expected a unique TourPeople anchor '+anchor)
    source=source.slice(0,i)+code+source.slice(i+anchor.length)
  }
  const indent=(s,n)=>s.split('\n').map(line=>line?' '.repeat(n)+line:'').join('\n')
  const profile='  const campusCuts = '+JSON.stringify(profiles,null,0)
  patch('  function spline(rows, t) {', [profile,indent(groomingFor.toString(),2),'  function spline(rows, t) {'].join('\n'))
  patch('    const pair = [-1, 1],', '    const grooming = spec?.identity ? groomingFor(spec,man) : null\n    const pair = [-1, 1],')
  patch('hair = spec?.hair ??', 'hair = grooming?.root ?? spec?.hair ??')
  const selectors={
    haircut:'grooming.cut',
    older:'grooming.age >= 51',
    whiskers:'grooming.beard',
    mature:'grooming.age >= 46',
    fullBeard:"man && (whiskers === 'beard' || whiskers === 'goatee')",
    moustache:"man && (fullBeard || whiskers === 'moustache' || whiskers === 'handlebar')",
  }
  for(const [key,value] of Object.entries(selectors)) {
    const anchor='      '+key+' = '
    patch(anchor,anchor+'grooming ? '+value+' : ')
  }
  patch('beard(x, y, z) * 0.94 * stubble,',
    "beard(x, y, z) * 0.94 * (grooming ? (whiskers === 'beard' ? .51 : whiskers === 'stubble' ? .39 : whiskers === 'goatee' ? sm(2.65-A(x)) : 0) : stubble),")
  const begin=source.indexOf('    if (man && moustache)\n'),end=source.indexOf("    group('Hair')\n")
  if(begin<0||end<=begin)throw Error('Missing beard attachment')
  const original=source.slice(begin,end)
  patch(original,[indent(trimBeard.toString(),4),'    if (grooming) trimBeard()','    else {',indent(original.trimEnd(),2),'    }',''].join('\n'))
  patch('compact ? 13 : 18, cap, hair, true, false, true)', `compact ? 13 : 18, cap,
      grooming ? (_,u,v)=>{
        const side = sq(S(T*u)), fade = sm((.38-v)/.38)*side
        const dye = haircut === 'fade' ? blend(hair,skin,fade*.61) : hair
        return tint(blend(dye,grooming.accent,fade*grooming.grey),.92+.13*S(144*u+4*v))
      } : hair, true, false, true)`)
  patch('recession = mature ?', 'recession = grooming ? -.053 + .087*grooming.variation + .18*grooming.grey + .084*sq(S(a*2.5)) : mature ?')
  const scalp='    if (spec && !spec.hat && !originalReader) {'
  patch(scalp,indent(cutLocks.toString(),4)+'\n    if (grooming) cutLocks()\n    else '+scalp.trim())
  // Keep the model's existing gathered styles and single plait. Select by
  // identity rather than activity so the same worker can change tasks.
  patch("length = 9.8 + 3.84 * faceTrait(17)", "length = 9.8 + 3.84 * (grooming ? grooming.variation : faceTrait(17))")
  patch("root[1] = lo(head + 2.34, root[1])", "root[1] = lo(head + (grooming ? 1.37 : 2.34), root[1])")
  patch("r * (0.77 + 0.36 * S(t * P) - 0.39 * sm((t - 0.88) * 9))", "grooming ? r * (.09 + sm(t*4.7)*(.73 + .24*S(P*t) - .64*sm((t-.8)*5))) : r * (0.77 + 0.36 * S(t * P) - 0.39 * sm((t - 0.88) * 9))")
  patch("[1.88, 0.66, 1.86], spec.scarf,", "[1.88, 0.66, 1.86], spec.scarf ?? spec.thread ?? leather,")
  patch("if (role === 'stir' || role === 'carrier' || haircut", "if ((!grooming && (role === 'stir' || role === 'carrier')) || haircut")
  patch("const low = role === 'carrier' || haircut", "const low = (!grooming && role === 'carrier') || haircut")
  patch("if (role === 'pour' || haircut", "if ((!grooming && role === 'pour') || haircut")
  patch('if (!man && !staff && !museumGuest) {','if (!grooming && !man && !staff && !museumGuest) {')
  patch('const tufts = spec && !spec.hat ?', 'const tufts = grooming || spec && !spec.hat ?')
  return source
}
