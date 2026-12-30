const bell=x=>Math.exp(-x*x);
const finished=new WeakSet();

export function cuticles(actor) {
  const {material}=actor.body;
  if(finished.has(material))return;
  finished.add(material);
  const compile=material.onBeforeCompile, key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'-digits-2';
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
      // The sewn palm and all five fingers have one moving chart in mm.
      // Signed depth separates pads and nail beds even as the grip rolls.
      bool handSkin=cloth.z<-.5 && cloth.z>-1.5 && cloth.w<-18000.;
      float reliefMM=0., nailBed=0.;
      if (handSkin) {
        vec2 mm=148.*cloth.xy;
        float x=mm.x, y=mm.y;
        float dorsal=(-cloth.w-20000.)/800.;
        float back=smoothstep(-.08,.78,dorsal);
        float palm=1.-smoothstep(-.76,.08,dorsal);
        float footprint=length(fwidth(mm));
        float close=1.-smoothstep(.95,4.7,footprint);
        float fine=1.-smoothstep(.42,1.98,footprint);
        float hand=smoothstep(-3.,24.,y)*close;

        // Tendons fan out toward the metacarpals. Keep the stronger
        // colour above each knuckle and let it fade through the webs.
        float thumb=smoothstep(38.,42.,x);
        float d=mix(mod(x,17.6)-8.8,x-53.,thumb);
        float fan=mix(1.76,1.,smoothstep(0.,73.,y));
        float path=.357*(x*fan+1.4-.019*y);
        float tendon=smoothstep(17.,47.,y)*back*(1.-smoothstep(27.,39.,abs(x)))*(1.-smoothstep(68.,87.,y));
        float ridge=tendon*(.063*cos(path-3.141593)+.026*sin(2.*path));
        float rise=y-74.+.008*x*x-.12*x;
        float crest=exp(-.009*rise*rise-.039*d*d)*(1.-thumb);
        float web=exp(-.018*(y-89.)*(y-89.))*smoothstep(4.4,9.1,abs(d))*(1.-thumb);
        float vein=x+12.-.076*y-2.57*sin(.127*y+.3);
        float vessel=back*exp(-.22*vein*vein-.0025*(y-41.)*(y-41.));

        // Short folds gather around each joint. The thumb has a single
        // interphalangeal joint. Arc the creases less on the pad side.
        float axis=y+(.027-.044*palm)*d*d+.21*sin(.69*d+.24*x);
        float distal=axis-139., proximal=axis-mix(116.,99.,thumb);
        float line=abs(distal)<abs(proximal)?distal:proximal;
        float span=1.-smoothstep(4.4,8.5,abs(d));
        float fold=span*(.36+.64*abs(dorsal));
        float joint=exp(-.058*line*line);
        float mainFold=exp(-2.15*line*line);
        float twin=line-1.69+.27*sin(.68*d);
        float furrow=fold*(mainFold+.54*exp(-2.99*twin*twin));
        float lip=fold*exp(-.73*(line+1.19)*(line+1.19));

        // Three creases meet the thumb mound. Taper both ends away
        // before the wrist and keep the thumb's own chart clear.
        float across=y-67.-.17*x+.003*x*x;
        float middle=y-55.+.18*x-.007*x*x;
        float life=x-5.-.012*(y-39.)*(y-39.);
        float lines=palm*(1.-thumb)*(
          exp(-1.14*across*across-.0015*(x+12.)*(x+12.))+
          .81*exp(-1.25*middle*middle-.0014*x*x)+
          exp(-.85*life*life-.0019*(y-39.)*(y-39.)));
        float tip=exp(-.012*(y-152.)*(y-152.)-.021*d*d);
        float pillow=palm*tip;
        float mound=palm*exp(-.0029*(y-36.)*(y-36.)-.0044*(x-20.)*(x-20.));
        // Colour fades into the sides of each fingertip. Soften the
        // variation toward the wrist and under the nail plate.
        float mottling=sin(.41*x+.14*y)*cos(.289*y-.13*x)+.46*sin(.78*y+.36*x);
        float heat=.92*back*crest+.70*joint+.86*tip+.73*mound+.216*mottling;
        float shade=ridge+.116*back*crest-.19*web+.115*pillow+.072*mound+
          fine*(.075*lip-.238*furrow-.196*lines);
        diffuseColor.rgb*=1.+hand*(vec3(shade)+vec3(.052,-.121,-.068)*heat-
          vec3(.114,.048,.007)*vessel);
        // The palmar skin has less pigment than the back of the hand.
        diffuseColor.rgb=mix(diffuseColor.rgb,sqrt(max(diffuseColor.rgb,vec3(0.))),
          hand*palm*vec3(.244,.218,.211));
        reliefMM=hand*(1.76*ridge+.44*back*crest+.26*pillow+.071*vessel-
          fine*(.156*furrow+.107*lines));

        // A shallow convex plate with a pale crescent and a fine free edge.
        vec2 q=vec2(d*.201,(y-151.)*.166);
        q.x*=1.+.086*q.y;
        float edge=length(max(abs(q)-vec2(.369,.429),0.))-.61;
        float cuticle=exp(-45.*edge*edge)*back;
        nailBed=(1.-smoothstep(-.17,.079,edge))*back*close;
        float freeEdge=smoothstep(155.26,156.52,y+.036*d*d);
        float crescent=1.-smoothstep(146.59,147.62,y+.12*d*d);
        diffuseColor.rgb*=1.-.231*cuticle*close;
        float tone=smoothstep(.12,.76,diffuseColor.r);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.974,.509,.453),(.164+.173*tone)*nailBed);
        diffuseColor.rgb+=nailBed*(vec3(.135,.139,.114)*freeEdge+.045*crescent);
        reliefMM+=nailBed*(.196-.149*q.x*q.x)-.051*close*cuticle;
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
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      // Convert the small height changes to lighting normals only.
      if(handSkin) {
        vec3 a=dFdx(-vViewPosition)*1000., b=dFdy(-vViewPosition)*1000.;
        vec3 r=cross(b,normal), s=cross(normal,a);
        float area=dot(a,r);
        vec3 grad=sign(area)*(r*dFdx(reliefMM)+s*dFdy(reliefMM))/max(.0001,abs(area));
        normal=normalize(normal-grad/max(1.,6.*length(grad)));
      }
    `).replace('#include <lights_phong_fragment>',`
      #include <lights_phong_fragment>
      if(handSkin) {
        material.specularColor=mix(material.specularColor,vec3(.036,.029,.024),nailBed);
        material.specularShininess=mix(material.specularShininess,56.,nailBed);
      }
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
