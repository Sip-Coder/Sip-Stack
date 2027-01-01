// Fold strips around the moving collar. Dimensions below are millimetres
// in its local frame. Keep the waistcoat, dye and texture atlas on the same
// draw call. The loops are open along the selvages and return to the knot.
const {sin,cos,PI,abs,pow,sign}=Math;
const rounded=t=>sign(t)*pow(abs(t),.62);
export function neckwear(spec,id){
  const ribbon=spec.neckwear==='ribbon', silk=spec.scarf;
  const bias=sin(2.4*id), size=spec.man?1.04:.97;
  return ({panel,point,positions})=>{
    const start=positions.length/3, tails=[], grain=[];
    function sew(x,y,z,light,color=silk,u=x,v=y){
      grain.push([u,v]);
      point(x*.001,(36+y)*.001,(z-8)*.001,color,light);
    }
    // A pressed selvedge catches a thin line of light, followed by the
    // slightly darker turn-under. No contrasting wire around the loops.
    const hem=(i,n)=>i===0||i===n?1.23:i===1||i===n-1?.85:1;
    for(const side of [-1,1]){
      // Connect the ends to the collar stand behind the pinched centre.
      panel(6,10,(u,v)=>{
        const w=2*u-1;
        sew(side*(3+50*v),v*6+w*(9-2*v),110-53*v*v+2*cos(PI*w/2),.54+.2*v);
      });
      const width=size*(ribbon?67:54)+2.2*bias*side;
      // The outer turn is soft and rounded on a ribbon, pressed flatter
      // on a formal tie. The cut end peeks out behind the folded wing.
      function wing(t,w,depth,i,cut){
        const height=(ribbon?9+22*t*(1.54-.54*t):9+18*t*t*(2-t))*(1-.04*side);
        const rise=t*((ribbon?6:1.1)+side*((ribbon?3:1.6)+2.3*bias));
        const pinch=cos(PI*(w*(1.95-.58*t)+.10*side+.1*t));
        const pleat=(4.9-3.9*t)*pinch;
        const x=5+t*(width-5+(cut?2.8:0)+w*(side*2.4+bias)-(ribbon?6:2)*w**4);
        const y=w*height+rise+(cut?-3.3:1.1)*t+1.4*sin(PI*t)*w;
        // Gather both layers before they pass under the centre wrap.
        const gather=1-.90*(1-t)**5;
        const z=114+gather*(depth+pleat+4*w*side*t-1.7*w*w);
        const fold=.67+.43*t-.25*pinch*(1-t)+.10*cos(PI*w);
        sew(side*x,y*(.78+.22*gather),z,hem(i,24)*fold*(cut?.71:1),silk,x,w*29);
      }
      if(!ribbon)panel(24,12,(u,v,i)=>wing(v,u*2-1,-4-7*v,i,true));
      panel(24,36,(u,v,i)=>{
        const a=PI*v, t=sin(a);
        // Across the turn the tangent is in depth. The front and return
        // layers converge under the wrap with no cap over the opening.
        wing(t,2*u-1,cos(a)*(2.6+t*(ribbon?17:9)),i,false);
      });
      if(!ribbon)continue;
      const length=(side<0?115:95)+5*bias;
      // Separate starting folds, off-grain twist and clipped ends. Keep
      // the weight of both tails on the bib even during the walking turn.
      panel(18,24,(u,v,i,j)=>{
        const w=2*u-1, spread=(9+14*sin(1.7*v))*w;
        const x=side*(3+v*(32+4*side*bias)+5*sin(PI*v))+spread;
        const y=-length*v-side*w*(2+11*v)+1.3*w*w;
        const z=108+56*sin(1.58*v)+2.8*side+4*cos(PI*(w+.26*side*v))
          +w*6*sin(4*v+side)+2*sin(PI*v*2)+2.5*v**5;
        const light=(.7+.26*v+.1*cos(PI*w))*hem(i,18)*(j===23?.8:j===24?1.16:1);
        // Each vertical strip is pinned under the knot. Preserve its
        // segment lengths when the free end swings forward.
        if(j){
          const at=positions.length, prev=at-3*19;
          const dx=x*.001-positions[prev], dy=(36+y)*.001-positions[prev+1];
          const dz=(z-8)*.001-positions[prev+2];
          tails.push({at,prev,side,v,length:Math.hypot(dx,dy,dz)});
        }
        sew(x,y,z,light,silk,26*w,length*v);
      });
    }
    // The gathered cloth continues underneath the vertical binding.
    // Its creased edges are visible from above and below the knot.
    panel(24,10,(u,v)=>{
      const a=u*2*PI,x=2*v-1;
      const fold=1+1.8*cos(6*a+1.1*x);
      sew(11*x,(11+fold)*rounded(sin(a)),116+(10+fold)*rounded(cos(a)),.43+.08*fold);
    });
    // The binding runs vertically over the gathered layers. Its upper
    // edge leans independently from the two creases underneath.
    panel(32,16,(u,v)=>{
      const a=2*PI*u,b=2*v-1;
      const width=11.7+1.9*b*b+.95*sin(4*b)-1.9*b**12;
      const x=rounded(sin(a))*width+b*(1.8+bias);
      const y=15*b-1.5*sin(a)+.9*cos(a);
      const z=116+(15.4-1.2*b*b-2*b**12)*rounded(cos(a))+1.25*sin(5*b+.6*sin(a));
      sew(x,y,z,.94+.13*cos(4*b)+.10*cos(a)-.15*b**12,silk,b*16,a*14);
    });
    const clasp=positions.length/3;
    if(ribbon && id===33){
      // Retain the small brass fastening, inset into a rolled rim.
      panel(24,8,(u,v)=>{
        const a=2*PI*u,r=6.1*(1-v);
        sew(r*sin(a),r*cos(a),132+2.3*v+.78*cos(2*PI*v)+.38*sin(12*a)*sin(PI*v)**2,
          .78+.25*cos(a)+.25*cos(2*PI*v),0xe8b35c);
      });
    }
    return geometry=>{
      const {position,stitch}=geometry.attributes;
      // A finer weave on the ribbon. Keep grain coordinates continuous
      // across the fold instead of mirroring the shirt projection.
      for(let j=start;j<position.count;j++)
        stitch.setXYZW(j,Math.round(grain[j-start][0]*32),Math.round(grain[j-start][1]*32),
          j>=clasp?0:1,j>=clasp?-32:-31);
      if(!tails.length)return;
      let moving=true;
      return ({cycle,walk})=>{
        if(!moving && !walk)return;
        moving=!!walk;
        // Recompute from the sampled gait rather than accumulating history
        // so a seek and a replay give the same drape. Let the longer tail
        // lag behind and project down each strip from its fixed root.
        const p=position.array;
        for(const {at,prev,side,v,length} of tails){
          const phase=2*PI*cycle-(side<0?1.04:.82)*v+side*.24;
          const weight=v*v*walk*.001;
          const dx=positions[at]+weight*4.6*sin(phase)-p[prev];
          const dy=positions[at+1]-p[prev+1];
          const dz=positions[at+2]+weight*2.3*(1+cos(2*phase))-p[prev+2];
          const scale=length/Math.max(1e-8,Math.sqrt(dx*dx+dy*dy+dz*dz));
          p[at]=p[prev]+scale*dx;
          p[at+1]=p[prev+1]+scale*dy;
          p[at+2]=p[prev+2]+scale*dz;
        }
        position.needsUpdate=true;
        geometry.computeVertexNormals();
      };
    };
  };
}
