import {BufferAttribute,Vector3} from 'three';

const {abs,sin,cos,PI,exp}=Math;
const fade=x=>x<=0 ? 0 : x>=1 ? 1 : x*x*(3-2*x);
const bell=x=>exp(-x*x);


// Upper-arm abduction and recovery around the elbow are in radians.
// The pitched arm that carries a guide has its own rigid transform.
export function armFit(mesh,id,walk,cycle,study) {
  const {spec,man}=mesh;
  if (spec.apron && !spec.museum) {
    // Empty hands pass the hem with a small arc on each stride. Ease
    // the shoulder back in at the ends of the swing. The long service
    // apron needs a little extra clearance just at the fingertips.
    const pass = sin(2*PI*cycle-.48)**2;
    const service = spec.role === 'pour' || spec.role === 'stir';
    const flare = man ? .018+.008*walk*pass : .024+walk*(.013*pass-.005);
    const returnAngle = man ? .012 : service ? -.019 : -.003;
    return {flare,returnAngle};
  }
  const clearance=spec.museum ?
    (id===4 ? .256 : (man ? [.147,.192,.153,.157,.142,.198] : [.21,.232,.186,.167,.198,.24])[spec.style]) :
    (man ? .067 : .092);
  const flare=clearance+.016*walk*cos(2*PI*cycle+.28)**2+.008*study;
  // Unwind the extra elbow spread without drawing the hand into
  // the hip. Keep a wider path around the crossbody bag.
  const tuck=spec.museum ? (id===4?.018:.022) : man?.026:.014;
  // On the work shirts the right arm advances past a pouch on the belt.
  // Ease the forearm back in as the hand swings behind the hip.
  if(man&&!spec.museum&&!spec.apron) {
    const around=.048*walk*fade(.55+.57*cos(2*PI*cycle-.57));
    return {flare:{right:flare+around-tuck,left:flare-tuck},
      returnAngle:{right:flare+.052+.45*around-2*tuck,left:flare+.052-2*tuck}};
  }
  return {flare:flare-tuck,returnAngle:flare+.047-2*tuck};
}

// In both campus exports, the right harness reverses winding under the
// arm. Turn the attachment and both piping runs back through the same arc.
function harness({V,N},g,thread) {
  const x=new Vector3(),y=new Vector3(),v=new Vector3();
  const web=3*32, edge=4*33, strap=web+2*edge+2*4*11;
  for(let side=0;side<2;side++) {
    const base=g.from+3*side*strap;
    for(let j=0;j<32;j++)for(let k=0;k<3;k++){
      const i=base+3*(j*3+k);
      if(!side)V[i+1]+=3.16*(1-k)*fade(3-12*j/31);
      thread[i]=(k-1)*134;
      thread[i+1]=j*277;
      thread[i+2]=5;
    }
    for(let j=0;j<32;j++)for(let k=0;k<3;k++){
      const i=base+3*(j*3+k);
      x.fromArray(V,k<2?i+3:i).sub(v.fromArray(V,k?i-3:i));
      y.fromArray(V,j<31?i+9:i).sub(v.fromArray(V,j?i-9:i));
      x.cross(y).normalize().toArray(N,i);
    }
  }
  for(let side=0;side<2;side++)for(let j=0;j<33;j++){
    const lift=3.16*(1-2*side)*fade(3-12*j/32);
    for(let k=0;k<4;k++)V[g.from+3*(web+side*edge+4*j+k)+1]+=lift;
  }
}

// Fit in bind centimetres. Separate channels follow the grain and the
// distance from the nearest seam. They move with the source triangles.
export function cutGarments(m,actor) {
  const {V,N,groups,spec,man}=m;
  const {geometry,material}=actor.body;
  const thread=new Int16Array(V.length);
  const color=geometry.attributes.color.array;
  const clips=[];
  const dy=man?6:0;
  for(const g of groups) {
    const tag=g.name;
    const pouch=tag==='Harvest pouch',satchel=tag==='Crossbody bag';
    const pack=tag==='Leather backpack',scarf=tag==='Fringed scarf';
    const apron=tag==='Work shirt apron',sleeve=tag.startsWith('Sleeve');
    const shell=/coat|jacket|sweater/.test(tag);
    const top=tag==='Linen work shirt'||tag==='Stand collar blouse';
    if(!(pouch||satchel||pack||scarf||apron||sleeve||shell||top||g.trouser))continue;
    for(let i=g.from;i<g.to;i+=3) {
      const x=V[i],y=V[i+1],z=V[i+2],side=abs(x),h=y-dy;
      let shade=1,dist=0,along=y,kind=1;
      if(pouch||satchel) {
        // Unbury the backs of the leather cases. The top loops remain
        // attached to the belt and the strap stays over the shoulder.
        const rise=satchel?93:90;
        const weight=fade(((satchel?104:102)-y)/(satchel?5:6))*fade((z+5)/10);
        const dx=(x+(satchel?13:12))/(satchel?9.28:8.65);
        V[i]+=(satchel ? .42 : .81)*weight;
        V[i+2]+=(satchel?2.94:3.21)*weight;
        if(satchel&&z>0)V[i+2]+=1.19*bell((y-136.85)/3.7);
        shade=.91+.145*bell((y-rise-2.3)/2.8)-.3*bell((y-rise+.92-1.9*dx*dx)/.71);
        dist=y-rise+.27-1.93*dx*dx;
        along=x;
        kind=weight>.8&&z>11?2:0;
        if(pouch&&weight>0)clips.push([i,V[i+2],weight*fade((101-y)/14)]);
      } else if(pack) {
        // The harness tucks into the coat as it turns under each arm.
        const waist=fade((116-h)/11)*fade((z+18)/7)*fade((7-z)/9);
        V[i]-=Math.sign(x)*1.12*waist;
        const collar=[0,3,4].includes(spec.style)?bell((h-138)/4)*fade((z+1)/5):0;
        V[i+1]+=.6*collar-.66*fade((h-134)/7);
        V[i+2]+=.34*fade((h-117)/10)*fade((z+10)/12)+.95*collar;
        shade=1-.16*waist-.19*bell((h-109)/1.81)*fade((-z-24)/3);
        kind=z<-25?2:0;
        along=x;
        dist=h-109.7;
      } else if(scarf) {
        // Make room for a lowered chin without exposing the nape.
        const dip=(spec.reader?3.25:.93)*fade((z+2)/12)*fade((h-129)/15);
        V[i+1]-=dip;
        V[i+2]+=.2*dip+.15*sin(x*.85-.41*y);
        shade=1-.25*bell((h-138+.34*x)/2.1);
        kind=3;
        dist=x;
      } else if(apron) {
        const length=['pour','stir'].includes(spec.role)?30:spec.role==='carrier'?23:22;
        const hem=(man?104:102)-1.64-length;
        dist=y-hem-.87-.0042*x*x;
        along=x;
        kind=z>2&&y<97?1:0;
        shade=1-.177*bell((y-hem-.32-.0042*x*x)/.54);
      } else if(sleeve) {
        const k=h-107.3;
        // Compressed inner elbow and a few broad diagonal tension folds.
        const under=fade((24+dy*.45-side)/4);
        const fold=.36*bell((k-5)/6)*sin(k*1.55+z*.61+side*.23);
        if(!g.held) {
          // Take in the inside seam above the roll. This opens the
          // underarm without moving the elbow away from the rib cage.
          const taper=spec.apron&&!spec.museum ? .69*bell((k-9)/7) : 0;
          V[i]+=g.side*((.53*bell((k+6)/12)+taper)*under+.105*fold*(side-23-dy*.45));
          V[i+2]+=.13*fold*(z+1.5);
        }
        shade=1+.19*fold-.18*under;
        kind=spec.museum?0:1;
        dist=k-3.12;
        along=x+z*.76;
      } else if(g.trouser) {
        const stretch=bell((y-49)/10);
        shade=1+.081*stretch*sin(y*1.37+.41*x)-.11*fade((y-67)/13);
        // Offset the twin outseam stitches from the trouser's side line.
        dist=z-(m.staff?0:g.side*5*fade((84-y)/72))+.81;
        kind=g.side*x>11.5?1:0;
      } else if(shell||top) {
        const edge=fade((side-4)/12);
        const load=bell((h-108-.29*side)/8)*sin(h*1.11+side*.63+.27*z);
        const dart=bell((h-128+edge*4)/5)*sin(1.19*h-.56*side);
        const fold=(.4*load+.24*dart)*edge;
        V[i]+=N[i]*fold;
        V[i+2]+=N[i+2]*fold;
        shade=1+.21*fold-.19*edge-.137*bell((h-101)/3);
        if(spec.pack){
          const press=bell((side-12.4)/2.6)*fade((h-113)/12)*fade((z+1)/5);
          shade-=.24*press;
          V[i+2]-=.39*press*bell((h-137)/4);
        }
        const zipped=/Bomber|Quilted/.test(tag);
        dist=zipped?x:side-.94;
        kind=top&&z>2?1:zipped&&z>2?4:0;
      }
      for(let j=0;j<3;j++) color[i+j]*=shade;
      thread[i]=Math.round(dist*100);
      thread[i+1]=Math.round(along*100);
      thread[i+2]=kind;
    }
    if(pack)harness(m,g,thread);
  }
  geometry.setAttribute('garment',new BufferAttribute(thread,3));
  const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'-workwear';
  material.onBeforeCompile=(shader,renderer)=>{
    compile(shader,renderer);
    shader.vertexShader='attribute vec3 garment; varying vec3 needle;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nneedle=vec3(garment.xy*.01,garment.z);');
    shader.fragmentShader='varying vec3 needle;\n'+shader.fragmentShader.replace(
      '#include <alphatest_fragment>', `
      vec2 widthCM=fwidth(needle.xy);
      float closeUp=1.-smoothstep(.16,.62,max(widthCM.x,widthCM.y));
      float seam=needle.x;
      if(needle.z>4.75) {
        seam=abs(seam)-1.054;
      } else if(needle.z>3.75 && abs(seam)<.58) {
        // Alternating teeth on the two sides of the jacket placket.
        float tooth=smoothstep(-.45,.04,sin(needle.y*12.)*sign(seam));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.76,.51,.23),
          closeUp*(.31+.47*tooth)*(1.-smoothstep(.32,.58,abs(seam))));
      } else if(needle.z>2.75 && needle.z<3.25) {
        float rib=cos(needle.x*12.+sin(needle.y*9.));
        diffuseColor.rgb*=1.+.153*closeUp*rib;
      }
      if(((needle.z>.85 && needle.z<2.25)||needle.z>4.75) && abs(seam)<.86) {
        float leather=step(1.5,needle.z);
        float gap=abs(seam)-.18*(1.-leather);
        float edge=smoothstep(.08,.33,abs(gap));
        float dash=smoothstep(-.79,-.28,cos(needle.y*10.8));
        float stitch=(1.-smoothstep(.064,.102+widthCM.x*.29,abs(gap)))*dash;
        diffuseColor.rgb*=1.-.29*(1.-edge);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.87,.55,.25),(.54+.21*leather)*stitch*closeUp);
      }
      #include <alphatest_fragment>
      `);
  };
  return (walk,phase)=>{
    // Small delayed lift across the advancing thigh. Reset on every seek.
    const lift=walk*(.32+.32*cos(phase-.63));
    for(const [i,z,w] of clips)V[i+2]=z+lift*w;
  };
}
