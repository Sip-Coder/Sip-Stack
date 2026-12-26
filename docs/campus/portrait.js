// Local pigment for the tour meshes. Run once while the actor is in its
// initial pose. Only the copy of the linear RGB buffer belongs to this actor.
const {sin,cos,PI,abs,min,max,exp}=Math;
const tau=2*PI;
function spot(x,y){return exp(-x*x-y*y)}
function noise(i,seed){
  let n=Math.imul(i^seed,0x45d9f3b);
  n=Math.imul(n^(n>>>16),0x45d9f3b);
  return ((n^(n>>>16))>>>0)/4294967296;
}

// TourPeople builds each surface from rows of quads with private vertices.
// Recover its rows from the first triangle and the seam, even for a reversed
// winding. This keeps makeup attached to the eyelid and never to an earring.
function surfaces({indices:I},group) {
  const result=[];
  for(let j=group.start;j<group.end;){
    const first=I[j],width=max(I[j+1],I[j+2])-first;
    if(width<2)break;
    const closed=I[j+(width-1)*6]===first+width-1;
    const step=(closed?width:width-1)*6;
    let rows=1;
    do{j+=step;rows++}while(j<group.end&&I[j]===first+width*(rows-1));
    const from=3*first,to=from+3*width*rows;
    if(to>group.to)break;
    result.push({width,rows,from,to,closed});
  }
  return result;
}

export function portrait(rig,spec,color,level,cloth,dye) {
  const face=rig.groups.find(g=>g.name==='Portrait');
  const hair=rig.groups.find(g=>g.name==='Hair');
  if(!face||!hair)return;
  const parts=surfaces(rig,face),base=parts[0];
  if(!base)return;
  const p=rig.positions,normal=rig.normals,bytes=rig.colors;
  const seed=(spec.skin^Math.imul(spec.hair,239)^Math.imul(spec.id??0,991))|0;
  const close=level===2,strength=close?1:level===1?.8:.51;
  const faceShape=spec.identity;
  const maturity=min(1,max(0,(faceShape.age-36)/31));
  const speckles=.085+.188*noise(57,seed);
  // Use the head's own lateral axis. Some workers are already looking down
  // at a counter when the initial color buffer is created.
  const w=base.width,row=base.from+3*w*Math.floor(base.rows/2);
  const left=row+3*w/4,right=left+3*w/2;
  const dx=p[right]-p[left],dy=p[right+1]-p[left+1],dz=p[right+2]-p[left+2];
  const cm=100/Math.hypot(dx,dy,dz);
  for(let j=0;j<base.rows;j++){
    const y=-11+22.2*j/(base.rows-1),start=base.from+3*w*j;
    const side=start+3*w/4;
    const x0=.5*(p[side]+p[side+3*w/2]),y0=.5*(p[side+1]+p[side+1+3*w/2]),z0=.5*(p[side+2]+p[side+2+3*w/2]);
    for(let u=w/4;u<=w*3/4;u++) {
      const i=start+3*u,a=abs(((p[i]-x0)*dx+(p[i+1]-y0)*dy+(p[i+2]-z0)*dz)*cm);
      // Face coordinates stay in centimetres through shoulder and head turns.
      // The negative material indices share two free channels with the cloth.
      const st=i/3*4;
      cloth[st]=Math.round((u<w/2?-a:a)*1000);
      cloth[st+1]=Math.round(y*1000);
      cloth[st+2]=-1;
      cloth[st+3]=seed%997;
      const cheek=spot((a-3.98)/2.13,(y+2.62)/1.68);
      const bridge=spot(a/.72,(y+.95)/2.22),tip=spot(a/.89,(y+3.08+faceShape.drop)/.79);
      const orbital=spot((a-3.1)/2.08,(y-.23)/1.05);
      const warm=cheek+.67*tip+.21*spot(a/1.26,(y+8.94)/.95);
      const occlusion=.17*orbital+.15*spot((a-1.12)/.68,(y+1.41)/1.55)
        +.17*spot(a/2.06,(y+7.36)/.51)+.23*spot(a/2.09,(y+4.09+faceShape.drop)/.5);
      const shine=.17*bridge+.15*tip+.094*spot((a-3.93)/1.83,(y+1.79)/.67)
        +.078*spot((a-1.77)/2.35,(y-2.59)/1.22);
      const grain=close?noise(i,seed):.5;
      const freckle=grain>.862?speckles*(cheek+.38*bridge):0;
      // Gradually deepen the tear trough and the smile fold. Both follow
      // the shape of the same person's eye sockets, nose and mouth.
      const eyeX=a-3.03-faceShape.spacing;
      const trough=spot(eyeX/1.67,(y+1.23-.12*eyeX*eyeX)/.36);
      const fold=spot((a-1.81*faceShape.flare+.44*(y+3.67))/.41,(y+5.42)/1.73);
      const value=1+strength*(shine-occlusion+.044*(grain-.5)-freckle-maturity*(.19*trough+.23*fold));
      color[i]*=value+strength*(.173*warm+.054*orbital);
      color[i+1]*=value-.055*warm*strength;
      color[i+2]*=value+strength*(.058*orbital-.036*warm+.038*bridge);
    }
  }

  // Both eyes have an open almond-shaped surface, then the catchlight,
  // the two lash lines and lids, the upper fold, eyebrow and nostril.
  let secondEye=-1,ear=1;
  const phase=tau*noise(seed,5);
  for(let k=1;k<parts.length;k++){
    const eye=parts[k];
    if(eye.closed||!(eye.width===25||eye.width===11)||k+8>=parts.length)continue;
    // The outer rim and inner bowl have different blood flow and shadow.
    // Jewelry, when present, follows these three surfaces.
    for(let part=0;part<3;part++){
      const section=parts[ear+part];
      if(!section||ear+part>=k)break;
      const warm=part===1?.19:.086;
      for(let i=section.from;i<section.to;i+=3){
        color[i]*=1+warm;color[i+1]*=1-.48*warm;color[i+2]*=1-.31*warm;
      }
    }
    const side=secondEye<0?-1:1;
    secondEye=k;
    ear=k+9;
    const {eyeWidth,aperture,slant,iris:irisColour}=faceShape;
    const width=eyeWidth*(spec.man?3.1:2.99);
    const height=aperture*(spec.man?.83:1.01);
    for(let i=eye.from;i<eye.to;i+=3){
      const n=(i-eye.from)/3,u=(n%eye.width)/(eye.width-1),v=Math.floor(n/eye.width)/(eye.rows-1);
      const st=4*i/3;
      // Map the curved lid opening into iris space. Don't stretch the pupil
      // to match the aspect ratio of an individual person's eye.
      const h=(.19+slant)*(u-.5)-.025+height*(v-.39)*Math.sin(Math.PI*u)**.79;
      cloth[st]=Math.round(((u-.5)*side*width-.086)*10000);
      cloth[st+1]=Math.round((h-.101)*10000);
      cloth[st+2]=-2;
      cloth[st+3]=Math.round(v*1000);
      dye[i]=irisColour>>16;dye[i+1]=(irisColour>>8)&255;dye[i+2]=irisColour&255;
      const x=(u-.5)*side-.034,y=v-.56;
      const r=bytes[i];
      if(r>160){
        // Warm tear duct, blue skylight and a soft shadow under the upper lid.
        const shade=1.12-.29*v*v-.19*abs(u-.5);
        color[i]*=shade+.12*(1-u)**4;
        color[i+1]*=shade*1.076;
        color[i+2]*=shade*1.237;
      }else if(r<30){
        color[i]*=.38;color[i+1]*=.47;color[i+2]*=.66;
      }else if(r<56){
        color[i]*=.58;color[i+1]*=.69;color[i+2]*=.85;
      }else{
        const fibres=.14*cos(14*Math.atan2(y*.32,x)+phase);
        const iris=1.1+.55*(1-v)+fibres;
        const reflection=.21*spot((x-.082)/.044,(y+.274)/.145);
        color[i]=color[i]*iris+reflection;
        color[i+1]=color[i+1]*iris*1.1+reflection;
        color[i+2]=color[i+2]*iris*1.16+.025*(1-v)+reflection;
      }
    }
    const glint=parts[k+1];
    for(let i=glint.from;i<glint.to;i+=3){
      const light=.84+.63*max(0,normal[i+2]-.45*normal[i]);
      color[i]=light;color[i+1]=light;color[i+2]=light*.974;
    }
    for(let j=2;j<=8;j++){
      const patch=parts[k+j];
      for(let i=patch.from;i<patch.to;i+=3){
        const n=(i-patch.from)/3;
        const t=Math.floor(n/patch.width)/(patch.rows-1);
        if(j===7||j===4){
          const hairline=(j===4?.57:.87)+.18*noise(i,seed)+.18*t;
          color[i]*=hairline;color[i+1]*=hairline;color[i+2]*=hairline;
        }else{
          const edge=j===2?1.14:j===3?1.04:j===5?.915:j===6?.88:.72;
          color[i]*=edge*1.09;color[i+1]*=edge*.956;color[i+2]*=edge;
        }
      }
    }
    k+=8;
  }
  if(secondEye>=0&&parts.length>secondEye+11){
    for(let j=0;j<3;j++){
      const lip=parts[secondEye+9+j];
      for(let i=lip.from;i<lip.to;i+=3){
        const n=(i-lip.from)/3,u=(n%lip.width)/(lip.width-1),v=Math.floor(n/lip.width)/(lip.rows-1);
        const ridge=j===2?.81:.83+.25*v+.071*noise(n%lip.width,seed);
        const sheen=j===0?.075*spot((u-.48)/.243,(v-.46)/.276):0;
        color[i]=color[i]*ridge*(j===1?1.047:1.118)+sheen;
        color[i+1]=color[i+1]*ridge*.85+sheen*.72;
        color[i+2]=color[i+2]*ridge*1.039+sheen*.64;
      }
    }
    // Close rigs include individual tiny cheek marks. Vary their pigment
    // per mark rather than across a single spot or across the jewelry.
    if(close)for(let j=secondEye+12;j<parts.length;j++){
      const patch=parts[j];
      // The short cheek and chin curls are a separate set of tapered tubes.
      if(patch.width===4&&patch.rows===8){
        const highlight=noise(j,seed)*.28;
        for(let i=patch.from;i<patch.to;i+=3){
          const grain=cos(tau*((i-patch.from)/3)/patch.width+phase);
          const value=.901+highlight+.213*grain;
          color[i]*=value;color[i+1]*=value;color[i+2]*=value;
        }
        continue;
      }
      if(patch.width!==6||patch.rows!==3)continue;
      const depth=.78+.51*noise(j,seed);
      for(let i=patch.from;i<patch.to;i+=3) {
        color[i]*=depth;color[i+1]*=depth*.9;color[i+2]*=depth*.87;
      }
    }
  }

  // Follow each modeled lock around its rings. Dark roots, a narrow warm
  // filament and a broad cool band at the crown retain the original hue.
  const locks=surfaces(rig,hair);
  for(let j=0;j<locks.length;j++){
    const lock=locks[j],at=lock.from;
    const swatch=(bytes[at]<<16)|(bytes[at+1]<<8)|bytes[at+2];
    if(swatch===spec.scarf||swatch===0x4e3026)continue;
    const lockPhase=tau*noise(j,seed);
    for(let i=lock.from;i<lock.to;i+=3){
      const n=(i-lock.from)/3,u=(n%lock.width)/lock.width,v=Math.floor(n/lock.width)/(lock.rows-1);
      const facing=max(0,.73*normal[i+1]+.55*normal[i+2]-.39*normal[i]);
      const gleam=facing**6*(j===0?0:1);
      const strand=close?.17*cos(tau*u+lockPhase+.74*v)+.16*cos(2*tau*u-lockPhase+.48*v):0;
      const value=1+strength*((j<2?-.2:-.089)+strand+.26*sin(PI*v)+.41*gleam);
      color[i]=color[i]*value+.029*gleam;
      color[i+1]=color[i+1]*(value-.044*strand)+.021*gleam;
      color[i+2]=color[i+2]*(value-.094*strand)+.019*gleam;
    }
  }
}
