import * as T from 'three';

const {PI,sin,cos,abs,sqrt,max,min,pow}=Math;
const mix=T.MathUtils.lerp;
const V=(...a)=>new T.Vector3(...a);

// Rebuild the paper-thin wing panels on their original skeleton. A single
// double-sided membrane on each butterfly wing replaces a stack of floating
// triangles. The two bird flight sections share a common wrist ring.
export function flightPanels(id,pos,norm,ink,joint,kind,faces,blend) {
  function web(n,m,vertex){
    const start=pos.length;
    for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
      const [p,c,k]=vertex(i/n,j/m);
      const at=pos.length;
      pos.push(p.multiplyScalar(.001));norm.push(V());ink.push(c);
      joint.push(k);kind.push(id===2?4:6);
      if(i&&j) {
        const a=at-m-2,b=at-m-1;
        faces.push(a,at-1,at,a,at,b);
      }
    }
    for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
      const k=start+i*(m+1)+j;
      const u=V().subVectors(pos[i<n?k+m+1:k],pos[i===0?k:k-m-1]);
      const v=V().subVectors(pos[j<m?k+1:k],pos[j===0?k:k-1]);
      norm[k].crossVectors(u,v).normalize();
    }
  }
  for(const side of [-1,1]){
    if(id===2){
      for(let panel=0;panel<2;panel++) {
        const bone=(side<0?1:3)+panel;
        const chocolate=V(.027,.016,.015);
        web(52,40,(u,v)=>{
          const arch=sqrt(max(0,1-(u-.5)**2*4));
          const arc=.23+.77*arch;
          const radius=pow(1-(2*v-1)**2,.45);
          const edge=1-.026*pow(.5+.5*cos(16*PI*v),5);
          const x=side*(2+u*(panel?46:61)*(.74+.26*radius)*edge);
          const y=(panel?-1:0)+u*(3*v+3*arch);
          const z=panel?5-u*19-7*arc+(v-.5)*39*arc:-3+u*18+5*arc+(v-.5)*39*arc;
          const veins=pow(.5+.5*cos(10*PI*(v+.03*sin(7*u))),13);
          const margin=Math.min(.904-u,.44-abs(v-.5));
          const rich=.84+.19*sin(8*v+5*u)+.06*sin(42*u);
          const blue=V(.029,.38,.76).multiplyScalar(rich);
          blue.lerp(chocolate,max(1-T.MathUtils.smoothstep(margin,.001,.13),.9*veins));
          const dot=Math.hypot((u-.916)*1.4,(v*5-Math.round(v*5))*.2);
          if(v>.1 && v<.9 && dot<.041)blue.lerp(V(.98,.87,.58),1-T.MathUtils.smoothstep(dot,.021,.041));
          return [V(x,y,z),blue,bone];
        });
      }
      continue;
    }
    const bone=side<0?1:4;
    web(44,16,(u,v)=>{
      const inner=u<=.5,t=inner?u*2:u*2-1;
      const x=inner?mix(7,86,t):mix(86,165-36*(2*v-1)**2,t);
      const front=inner?mix(20,31,t):mix(31,4,t);
      const back=inner?mix(-32,-11,t)-8*sin(PI*t):mix(-11,-16,t);
      const notch=pow(.5+.5*cos(42*PI*u),3);
      const z=mix(back+notch*2,front,v);
      const y=(inner?mix(5,18,t):mix(18,7,t))+3.4*sin(PI*v);
      const mantle=id===0?V(.28,.34,.38):V(.028,.048,.081);
      const shade=.96+.2*sin(PI*v)-.19*notch*(1-v)+.075*cos(15*PI*v);
      if(u>.74)mantle.lerp(V(.024,.033,.044),.66*T.MathUtils.smoothstep(u,.74,1));
      if(abs(u-.5)<.12)blend.push([pos.length,bone,T.MathUtils.smoothstep(u,.38,.62)]);
      return [V(side*x,y,z),mantle.multiplyScalar(shade),inner?bone:bone+1];
    });
  }
}
