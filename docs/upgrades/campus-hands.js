// The unoccupied hand is the same mesh on both campuses. Keep the web
// anchored in the palm, with the ring and little fingers folding sooner
// than the index. The holding hand has a separate grip on the guide.
const {sin,cos,exp}=Math;
const bell=x=>exp(-x*x);

function finger(m,hand,ink,uv,j) {
  const {V,N}=m, side=hand.side;
  const thumb=j===4, rings=thumb ? 11 : 12;
  const start=hand.from+3*(209+j*96);
  const length=rings*24;
  const rest=V.slice(start,start+length);
  const normal=N.slice(start,start+length);
  const x=[],y=[],z=[];
  for(let k=0;k<rings;k++) {
    const first=k*24;
    x[k]=y[k]=z[k]=0;
    for(let i=first;i<first+24;i+=3) {
      x[k]+=rest[i]/8;
      y[k]+=rest[i+1]/8;
      z[k]+=rest[i+2]/8;
    }
    // Preserve a small swell at the joints and taper the shafts. The
    // original tube is nearly cylindrical from the web to the fingertip.
    const radius=thumb ? 1-.075*bell((k-4)/1.23) :
      [1,1,1.03,.935,1.025,.945,1.014,.987,.98,.97,1,1][k] * [1,1,.976,.91][j];
    for(let i=first;i<first+24;i+=3) {
      const dorsal=side*normal[i];
      const nail=Math.max(0,(dorsal-.44)/.56)*bell((k-(thumb?7.1:7.6))/1.57);
      const crease=thumb ? k===5 : k===4||k===6;
      const shade=crease ? .916+.032*dorsal : .995;
      const depth=.84*(radius-1)+(nail*.032);
      for(let a=0;a<3;a++) {
        rest[i+a]+=depth*normal[i+a];
        const p=start+i+a, base=ink[p]*shade;
        ink[p]=base+nail*(.21*base+[.11,.061,.044][a]);
      }
    }
  }
  // The normalised nail bed and the distance to the tip share the
  // existing skin coordinates. Only a dorsal surface can show a nail.
  let arc=0;
  for(let k=rings-1;k>=0;k--) {
    if(k<rings-1) arc+=Math.hypot(x[k+1]-x[k],y[k+1]-y[k],z[k+1]-z[k]);
    for(let i=k*24;i<(k+1)*24;i+=3){
      const transverse=(rest[i+2]-z[k])/(thumb?1.11:1);
      const dorsal=side*normal[i]-.18*normal[i+1];
      uv.setXYZW((start+i)/3,Math.round(1000*transverse),Math.round(1000*arc),-1,
        Math.round(-2000-800*dorsal));
    }
  }
  // Bends accumulate from the palm toward the tip. Rotate each ring
  // about the posed joint centre, preserving the lengths in between.
  return (bend)=>{
    let angle=0, dx=0, dy=0, c=1, s=0;
    for(let k=0;k<rings;k++) {
      const fraction=thumb ? (k===3?.34:k===6?.66:0) :
        k===2?.16:k===4?.53:k===6?.31:0;
      if(fraction) {
        const qx=x[k]*c-y[k]*s, qy=x[k]*s+y[k]*c;
        angle-=side*bend*fraction;
        s=sin(angle);c=cos(angle);
        dx+=qx-(x[k]*c-y[k]*s);
        dy+=qy-(x[k]*s+y[k]*c);
      }
      if(!angle) continue;
      for(let i=24*k;i<24*(k+1);i+=3) {
        const p=start+i;
        V[p]=rest[i]*c-rest[i+1]*s+dx;
        V[p+1]=rest[i]*s+rest[i+1]*c+dy;
        V[p+2]=rest[i+2];
        N[p]=normal[i]*c-normal[i+1]*s;
        N[p+1]=normal[i]*s+normal[i+1]*c;
      }
    }
  };
}

export function walkingHands(m,actor,id) {
  const {color,stitch}=actor.body.geometry.attributes;
  const {material}=actor.body;
  const compile=material.onBeforeCompile, key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'-digits';
  material.onBeforeCompile=(shader,renderer)=>{
    compile(shader,renderer);
    shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>',`
      if (cloth.z<-.5 && cloth.z>-1.5 && cloth.w<-900.) {
        vec2 cm=14.8*cloth.xy;
        float nearHand=1.-smoothstep(.075,.32,length(fwidth(cm)));
        float back=smoothstep(2250.,2580.,-cloth.w);
        vec2 nail=abs((cm-vec2(0.,.89))*vec2(1.83,1.56));
        float edge=length(max(nail-.51,vec2(0.)))-.49;
        float cuticle=exp(-44.*edge*edge);
        float plate=(1.-smoothstep(-.16,.069,edge))*back*nearHand;
        float tip=1.-smoothstep(.29,.49,cm.y);
        diffuseColor.rgb*=1.-.21*cuticle*nearHand*back;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.97,.614,.519),.35*plate);
        diffuseColor.rgb+=plate*(.17*tip+.039*exp(-34.*(cm.x+.16)*(cm.x+.16)));
      }
      #include <alphatest_fragment>
    `);
  };
  const hands=[];
  for(const hand of m.groups) {
    if(hand.held || !hand.name.startsWith('Hand')) continue;
    // Nineteen palm rings, four 12-ring fingers and one 11-ring thumb.
    if(hand.to-hand.from!==3*(19*11+4*12*8+11*8)) continue;
    // Round the knuckle line toward the outside and soften the palm
    // into the web, avoiding a hard circular join at the fingers.
    for(let k=0;k<19;k++) for(let j=0;j<11;j++){
      const v=hand.from+3*(11*k+j);
      const d=m.N[v]*hand.side;
      const line=bell((k-13)/2.27)*Math.max(0,d);
      const ridge=Math.cos(3.33*m.V[v+2]);
      m.V[v]+=.13*line*ridge*hand.side;
      m.V[v+1]+=.44*bell((k-17.2)/2.1);
      const shade=1+.12*ridge*line-.11*bell((k-15)/1.84);
      for(let a=v;a<v+3;a++)color.array[a]*=shade;
      stitch.setXYZW(v/3,Math.round(1000*m.V[v+2]),Math.round(560*k),-1,id*13);
    }
    const bend=Array.from({length:5},(_,j)=>finger(m,hand,color.array,stitch,j));
    hands.push({side:hand.side,bend});
  }
  color.needsUpdate=stitch.needsUpdate=true;
  const rest=.75+.04*(id%8);
  return (t,walk,phase,progress)=>{
    const release=sin(Math.PI*progress)**2;
    for(const {side,bend} of hands) {
      for(let j=0;j<5;j++) {
        const flex=.054*sin(1.77*t+side-.18*j)+.091*walk*side*cos(phase-.83-.11*j);
        const amount=rest*(.211+.046*j)+flex-.078*release;
        bend[j](j===4 ? .119+.59*flex : amount);
      }
    }
  };
}
