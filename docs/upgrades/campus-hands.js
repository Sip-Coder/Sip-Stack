const bell=x=>Math.exp(-x*x);
const finished=new WeakSet();

export function cuticles(actor) {
  const {material}=actor.body;
  if(finished.has(material))return;
  finished.add(material);
  const compile=material.onBeforeCompile, key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'-digits';
  material.onBeforeCompile=(shader,renderer)=>{
    compile(shader,renderer);
    shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>',`
      // The grip binds these coordinates to the hand in cm. A few
      // broad tendons fan towards the knuckles as the palm narrows.
      if (cloth.z<-.5 && cloth.z>-1.5 && cloth.w>=12000. && cloth.w<12005.) {
        vec2 cm=14.8*cloth.xy;
        float close=1.-smoothstep(.085,.45,length(fwidth(cm)));
        float root=smoothstep(1.2,4.78,cm.y);
        float back=smoothstep(12000.5,12003.5,cloth.w);
        float contour=0.,warmth=0.;
        for(int i=0;i<4;i++){
          float finger=1.5-float(i);
          float along=cm.y-(6.14+.21*finger-.164*finger*finger);
          float path=mix(.41*finger-.39,1.67*finger,smoothstep(-6.,-.23,along));
          float x=cm.x-path;
          float peak=exp(-1.45*(x*x+1.12*along*along));
          float ridge=exp(-11.8*x*x)-.77*exp(-6.6*(x+.32)*(x+.32));
          float tendons=(1.-smoothstep(-1.14,.16,along))*ridge;
          contour+=.127*tendons+.145*peak;
          warmth+=peak;
        }
        diffuseColor.rgb*=1.+root*back*close*(vec3(contour)+vec3(.064,-.141,-.163)*warmth);
      }
      if (cloth.z<-.5 && cloth.z>-1.5 && cloth.w< -18000.) {
        // Free hands have one continuous chart from the wrist to the
        // fingertips. All four joint creases line up in chart space.
        vec2 mm=148.*cloth.xy;
        float x=mm.x, y=mm.y;
        float back=smoothstep(-.18,.91,(-cloth.w-20000.)/800.);
        float palm=smoothstep(.05,.92,(cloth.w+20000.)/800.);
        float close=1.-smoothstep(.7,3.7,length(fwidth(mm)));
        float fan=mix(1.76,1.,smoothstep(0.,73.,y));
        float tendon=cos(.357*(x*fan+1.4-.019*y)+3.141593);
        float peak=exp(-.005*pow(abs(y-75.+.008*x*x-.12*x),2.));
        float relief=tendon*.073+.032*sin(.714*x*fan);
        relief*=smoothstep(5.,38.,y)*(1.-smoothstep(64.,88.,y))*(1.-smoothstep(29.,39.,abs(x)));
        float d=x>39.?x-53.:mod(x,17.6)-8.8;
        float line=y+.027*d*d+.15*sin(.8*d);
        float fold=min(abs(line-139.),abs(line-116.));
        float ink=exp(-fold*fold*1.8)+.55*exp(-1.6*pow(abs(fold-1.86),2.));
        float joint=exp(-.064*fold*fold);
        float pin=exp(-.48*pow(abs(1.5-fold),2.));
        float transverse=abs(y-68.-.14*x+.005*x*x);
        float thenar=abs(x-4.-.011*(y-45.)*(y-45.));
        float crease=min(transverse,thenar+max(0.,abs(y-40.)-22.));
        float lines=palm*exp(-.88*crease*crease);
        float shade=back*(relief+.071*tendon*peak)-.148*ink+.045*pin-.16*lines;
        float warmth=back*peak*(1.+tendon)*.5+joint;
        diffuseColor.rgb*=1.+close*(vec3(shade)+vec3(.027,-.09,-.098)*warmth);
        // Nail beds taper into the cuticle and brighten just at the tip.
        vec2 q=vec2(d*.194,(y-151.)*.168);
        q.x*=1.+.067*q.y;
        float edge=length(max(abs(q)-vec2(.36,.41),0.))-.61;
        float cuticle=exp(-47.*edge*edge);
        float plate=(1.-smoothstep(-.17,.072,edge))*back*close;
        float tip=smoothstep(154.9,156.4,y+.056*d*d);
        diffuseColor.rgb*=1.-.23*cuticle*close*back;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.96,.533,.481),.205*plate);
        diffuseColor.rgb+=plate*(.15*tip+.078*exp(-.31*(d+1.7)*(d+1.7)));
      }
      else if (cloth.z<-.5 && cloth.z>-1.5 && cloth.w<-900.) {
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
}

// Rigid work grips use a different mesh from free hands. Follow the
// curved centre of each digit from its tip, with the inside of the grip
// always facing the handle. This keeps the cuticle in place as the vial
// rolls. Do not displace any of the surfaces used to solve contact.
export function heldDigits({groups,V,indices},actor) {
  cuticles(actor);
  const {color,stitch}=actor.body.geometry.attributes;
  for(const hand of groups) {
    if(!hand.center)continue;
    const [x,y]=hand.center;
    let finger=-1;
    for(let j=hand.start;j<hand.end;finger++){
      const first=indices[j],n=Math.max(indices[j+1],indices[j+2])-first;
      let rows=1;
      do {j+=n*6;rows++;} while(j<hand.end && indices[j]===first+(rows-1)*n);
      if(finger<0)continue;
      const thumb=finger===4;
      let arc=0,prev;
      for(let k=rows-1;k>=0;k--){
        const a=first+n*k;
        let cx=0,cy=0,cz=0;
        for(let i=3*a;i<3*(a+n);i+=3){
          cx+=V[i]/n;cy+=V[i+1]/n;cz+=V[i+2]/n;
        }
        if(prev)arc+=Math.hypot(cx-prev[0],cy-prev[1],cz-prev[2]);
        prev=[cx,cy,cz];
        const r=Math.hypot(cx-x,cy-y)||1;
        const ux=(cx-x)/r,uy=(cy-y)/r;
        const fold=bell((arc-(thumb?2.22:1.86))/.39)+(thumb?0:bell((arc-4.16)/.51));
        for(let i=a;i<a+n;i++){
          const dx=V[i*3]-cx,dy=V[i*3+1]-cy,dz=V[i*3+2]-cz;
          const back=(ux*dx+uy*dy)/(Math.hypot(dx,dy,dz)||1);
          const width=thumb?1.18:finger===3?.81:1;
          stitch.setXYZW(i,Math.round(1000*dz/width),Math.round(1000*arc/width),
            -1,Math.round(-2000-800*back));
          const shade=1-.092*fold-.086*Math.max(0,-back)+.038*back;
          color.setXYZ(i,color.getX(i)*(shade+.025*fold),color.getY(i)*shade,color.getZ(i)*shade);
        }
      }
    }
  }
  color.needsUpdate=stitch.needsUpdate=true;
}
