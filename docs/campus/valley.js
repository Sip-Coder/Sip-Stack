// The valley beyond the footpaths. Distances and elevations are in metres.
import {court} from './world.js';

// Bake the sun, distance haze and summit snow into a few static vertex streams.
const {sin, cos, pow, sqrt, floor, min, max, abs, PI} = Math;
const {z:basinZ,basin:basinR}=court;
// The stone drum narrows 33 cm under the overhanging lip of the court.
const islandR=court.island-.33,outfallZ=8.6;
const tau=PI*2, sat=x=>max(0,min(1,x)), mix=(a,b,t)=>a+(b-a)*t;
function noiseSource() {
  let seed=13984;
  const random=()=> (seed = Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  const grid=Float32Array.from({length:65536},random);
  const at=(x,z)=>grid[(x&255)+(z&255)*256];
  function noise(x,z) {
    const i=floor(x), j=floor(z);
    x-=i; z-=j;
    return mix(mix(at(i,j),at(i+1,j),x),mix(at(i,j+1),at(i+1,j+1),x),z);
  }
  return {random,noise};
}
function dome(T,scene,noise,{dusk,clock,daySun,eveningSun}) {
  // Compute a cloud layer once on a wrapped cylinder. Billows have a
  // salmon shadow, pale cream top, and thin sunlit rim.
  const w=1024,h=192, pixels=new Uint8Array(w*h*4);
  for(let i=0;i<w;i++) {
    const a=tau*i/w, c=cos(a), s=sin(a);
    for(let j=0;j<h;j++) {
      const t=j/h, y=t*18, x=c*4.1+t*6, z=s*4.1+y;
      const q=.4*noise(x,z)+.26*noise(x*2,y+2*z)+.17*noise(x*4,4*z-y)+.103*noise(x*9,9*z)+.067*noise(x*20,20*z);
      const r=sat((q-.396-.159*t)*10)*sat(1.93-2.4*t);
      const top=sat(1.1*t+1.12*noise(x*2,y+2*z)-.4);
      const k=(j*w+i)*4;
      pixels[k]=251; pixels[k+1]=184+top*64; pixels[k+2]=178+top*54; pixels[k+3]=r*249;
    }
  }
  const skyTex=new T.DataTexture(pixels,w,h);
  skyTex.wrapS=T.RepeatWrapping; skyTex.magFilter=skyTex.minFilter=T.LinearFilter; skyTex.needsUpdate=true;
  const sky=new T.Mesh(new T.SphereGeometry(1,40,20),new T.ShaderMaterial({
    uniforms:{skyTex:{value:skyTex},dusk,clock,daySun,eveningSun},side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 dir;
      void main(){
        dir=position;
        gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;
      }`,
    fragmentShader:`uniform float dusk,clock; uniform sampler2D skyTex; uniform vec3 daySun,eveningSun; varying vec3 dir;
      // Equatorial star chart with sub-pixel cores and low scintillation.
      float stars(vec3 p, float haze) {
        vec2 cells=vec2(atan(p.z,p.x),asin(p.y))*vec2(46.47324,42.);
        vec2 id=floor(cells);
        vec3 n=fract(id.xyx*vec3(.13857,.15723,.14112));
        n+=dot(n,n.yzx+42.197);
        vec3 star=fract((n.xxy+n.yzz)*n.zyx);
        vec2 local=fract(cells)-.2-.6*star.xy;
        float flicker=.78+.22*sin(clock*(1.+star.g)+star.r*70.);
        float core=dot(local,local)/(.00048+.00145*star.z);
        float energy=(exp(-core)+.088*exp(-.097*core))*smoothstep(.63,.99,star.z);
        return energy*flicker*(1.-.74*haze)*smoothstep(.24,.54,p.y)*(1.-smoothstep(.86,1.,p.y));
      }
      void main(){
        vec3 p=normalize(dir);
        float h=clamp(p.y,0.,1.);
        vec3 sky=mix(vec3(1.,.875,.731),vec3(.423,.722,.938),smoothstep(.035,.49,h));
        sky=mix(sky,vec3(.143,.375,.722),smoothstep(.38,1.,h));
        float sun=max(0.,dot(p,daySun));
        vec4 clouds=texture2D(skyTex,vec2(atan(p.z,p.x)*.15915494,h));
        sky=mix(sky,clouds.rgb,clouds.a);
        sky+=vec3(1.,.82,.53)*(.26*pow(sun,6.)+.7*pow(sun,80.)+1.5*pow(sun,2900.));
        if(dusk>.5){
          vec3 sunset=eveningSun;
          float radius=distance(p,sunset);
          float west=exp(-radius*2.5);
          vec3 halo=mix(vec3(.375,.494,.805),vec3(1.,.543,.261),min(1.,west*1.66));
          vec3 evening=mix(halo,vec3(.086,.238,.60),smoothstep(.16,.415,h));
          evening=mix(evening,vec3(.017,.047,.212),smoothstep(.307,.7,h));
          evening=mix(evening,vec3(.017,.038,.122),smoothstep(.61,.96,h));
          vec3 billow=mix(vec3(.15,.236,.488),vec3(.021,.097,.293),smoothstep(.26,.57,h));
          float lit=west*(1.-smoothstep(.253,.6,h));
          vec3 edge=mix(vec3(.797,.295,.339),vec3(1.,.668,.435),smoothstep(.72,.97,clouds.g));
          evening=mix(evening,mix(billow,edge,lit),clouds.a*.82);
          evening+=vec3(1.,.611,.192)*(.37*exp(-8.*radius)+.83*exp(-29.*radius));
          evening+=vec3(1.,.89,.596)*(1.-smoothstep(.020,.023,radius));
          evening+=stars(p,clouds.a)*vec3(.92,.96,1.);
          sky=evening;
        }
        gl_FragColor=vec4(pow(sky,vec3(2.2)),1.);
        #include <colorspace_fragment>
      }`
  }));
  sky.frustumCulled=false; sky.renderOrder=999; scene.add(sky);
}
function landscape(T,scene,noise,rnd,ground,detail,dusk) {
  let verts=[], colours=[], idx=[];
  // Partition the backdrop in azimuth. Only the slope and ridge segments
  // inside the current view submit their triangles to the graphics pipeline.
  const regions=[...Array(24)].map(()=>({v:[],c:[],indices:[]}));
  const col=h=>new T.Color(h), windowGlass=col(0x342734);
  function point(x,y,z,c) {
    colours.push(c.r,c.g,c.b);
    return verts.push(x,y,z)/3-1;
  }
  function flush() {
    const mapped=new Int32Array(verts.length/3),owner=new Uint8Array(verts.length/3);
    for(let i=0;i<idx.length;i+=3) {
      const x=verts[idx[i]*3],z=verts[idx[i]*3+2];
      const distant=x*x+z*z>185*185;
      const zone=(distant?16:0)+floor((Math.atan2(z,x)/tau+.5)*(distant?8:16))%(distant?8:16);
      const {v,c,indices}=regions[zone];
      for(let j=i;j<i+3;j++) {
        const old=idx[j],offset=old*3;
        if(owner[old]!==zone+1) {
          owner[old]=zone+1; mapped[old]=v.length/3;
          v.push(verts[offset],verts[offset+1],verts[offset+2]);
          c.push(colours[offset],colours[offset+1],colours[offset+2]);
        }
        indices.push(mapped[old]);
      }
    }
    verts=[];colours=[];idx=[];
  }
  function install() {
    const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
    mat.onBeforeCompile=shader=>{
      shader.uniforms.details=detail;shader.uniforms.dusk=dusk;shader.uniforms.windowGlass={value:windowGlass};
      shader.vertexShader='varying vec3 terrain;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nterrain=position;');
      shader.fragmentShader='uniform float dusk;uniform vec3 windowGlass;uniform sampler2D details;varying vec3 terrain;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec3 albedo=diffuseColor.rgb;
        vec3 norm=normalize(cross(dFdx(terrain),dFdy(terrain)));
        vec2 st=(terrain.xz+vec2(.6,-1.)*terrain.y)*.004;
        float rough=texture2D(details,st).a-.5;
        float fleck=texture2D(details,st*4.+.003*rough).g-.5;
        float light=dot(norm,normalize(vec3(-.8,1.,.32)));
        float pines=smoothstep(.018,.094,diffuseColor.g-diffuseColor.r);
        float grain=texture2D(details,st*14.+.011*rough).r-.5;
        float elevation=length(terrain.xz);
        float distant=smoothstep(157.,250.,elevation);
        float haze=smoothstep(63.,222.,distance(cameraPosition,terrain))*(1.-.93*distant);
        float meadow=smoothstep(.042,.145,diffuseColor.g-diffuseColor.b);
        float crop=clamp(abs(fract(terrain.y*.36+rough*.03)-.5)*18.,0.,1.);
        diffuseColor.rgb*=clamp(.93+.3*light+rough*.28+fleck*.25+grain*(.16+.43*pines),.4,1.43);
        diffuseColor.rgb*=1.-meadow*.21*(1.-crop);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.73,.72,.71),.22*haze);
        float foot=1.-smoothstep(19.,62.,terrain.y+rough*6.);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.54,.62,.79),.33*foot*distant);
        if(dusk>.5) {
          float sunward=pow(max(0.,dot(normalize(terrain.xz),normalize(vec2(.312,-1.)))),14.);
          float ridge=smoothstep(214.,285.,elevation);
          vec3 dim=diffuseColor.rgb*vec3(.058,.117,.34)+vec3(.002,.005,.026);
          dim+=vec3(.008,.014,.057)*haze;
          float glacial=smoothstep(.26,.72,albedo.b);
          float edge=smoothstep(.34,.91,light)*glacial*ridge;
          dim+=vec3(.145,.092,.124)*sunward*edge;
          dim+=sunward*(.45+.55*foot)*vec3(.115,.042,.019)*distant;
          // The only surfaces with this swatch are the tiny cut villa windows.
          if(distance(albedo,windowGlass)<.0001)
            dim=vec3(1.,.442,.065)*(.85+.29*rough);
          diffuseColor.rgb=dim;
        }
      `);
    };
    for(const [zone,{v,c,indices}] of regions.entries()) {
      if(!indices.length) continue;
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(v,3));
      g.setAttribute('color',new T.Float32BufferAttribute(c,3));
      g.setIndex(indices);
      const mesh=new T.Mesh(g,mat);
      // Test against the opaque campus before shading distant hillsides.
      mesh.renderOrder=zone>=16?110:100;
      scene.add(mesh);
    }
  }
  // Three overlapping ridge lines; deeper layers get finer folds and more air.
  const air=col(0xb8c3d7), basalt=col(0x24365a), alpenglow=col(0xffeada);
  for(let layer=0;layer<3;layer++) {
    const r=[294,260,221][layer], n=layer===0?704:332, rows=layer===0?11:7;
    function sample(a,t) {
      const peak=sin(a)*5+layer*8, phase=cos(a)*6+layer*15;
      // A crest with a dominant alpine summit, broken up by small arêtes.
      const peakLine=max(0,1-abs((a+PI)%tau-PI-.08)*3.62);
      const broad=.73*noise(peak,phase)+.27*noise(peak*1.9,phase*1.9);
      const folds=noise(peak*3+1.2*t,phase*4+t*.2);
      const edge=noise(peak*10+3*t,phase*11-t);
      const sharp=noise(peak*27+8*t,phase*24-3*t);
      const ridge=.54*folds+.28*edge+.18*sharp;
      const crest=[.105,.072,.052][layer]+broad*[.154,.113,.076][layer]+
          (layer===0?.155*peakLine:0)+ridge*[.106,.083,.060][layer];
      return {crest,ridge,sharp,edge};
    }
    for(let i=0;i<=n;i++) {
      const a=tau*i/n;
      for(let j=0;j<=rows;j++){
        const t=j/rows, u=a-.095*t+(.036*sin(12*a+1.6*t)+.013*sin(56*a+2.3*t))*t;
        const {crest,ridge,sharp,edge}=sample(a,t);
        const prev=sample(a-.012,t).crest;
        const run=(crest-prev)*19*(.64+.36*cos(a));
        const shade=sat(.47+run+.58*(edge-.5)+.25*(sharp-.5));
        const d=r*(1.-.246*t+(.5-ridge)*.103);
        const x=sin(u),z=-cos(u);
        const y=r*(crest*(1.-t)+.069*(ridge-.51)*t+.018*(sharp-.5));
        let c;
        if(!layer) {
          const snow=sat(30*(y/r-.209+.084*(sharp-.5)+.106*(edge-.5)-.144*t));
          c=basalt.clone().lerp(col(0xb88877),shade*.64)
            .lerp(col(0x879ccd).lerp(alpenglow,shade).multiplyScalar(1.15),snow)
            .lerp(air,.18+.50*t);
        } else {
          c=col(layer===1?0x28486e:0x19353a).lerp(col(layer===1?0x727b8b:0x567432),shade)
            .lerp(air,(layer===1?.18:.09)+.168*t);
        }
        const k=point(x*d,j===rows?-16:y,z*d,c);
        if(i&&j)idx.push(k-rows-2,k-1,k,k-rows-2,k,k-rows-1);
      }
    }
    flush();
  }

  function quad(a,b,c,d,color) {
    const i=point(...a,color);
    point(...b,color);point(...c,color);point(...d,color);
    idx.push(i,i+1,i+2,i,i+2,i+3);
  }
  function block(x,y,z,w,h,d,color) {
    const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2,u=y+h;
    quad([l,y,b],[r,y,b],[r,u,b],[l,u,b],color);
    quad([l,y,a],[r,y,a],[r,u,a],[l,u,a],color.clone().multiplyScalar(.63));
    quad([l,y,b],[l,y,a],[l,u,a],[l,u,b],color.clone().multiplyScalar(1.1));
    quad([r,y,b],[r,y,a],[r,u,a],[r,u,b],color.clone().multiplyScalar(.57));
    quad([l,u,b],[r,u,b],[r,u,a],[l,u,a],color.clone().multiplyScalar(1.34));
  }
  function spire(x,y,z,r,h,c,n=5) {
    const tip=point(x,y+h,z,c.clone().multiplyScalar(1.58));
    for(let i=0;i<=n;i++) {
      const a=i*tau/n, cs=cos(a),sn=sin(a);
      const k=point(x+r*cs,y,z+r*sn,c.clone().multiplyScalar(.83-.49*cs+.26*sn));
      if(i)idx.push(tip,k-1,k);
    }
  }
  function crown(x,y,z,r,c) {
    const cap=point(x-r*.2,y+r*1.18,z,c.clone().multiplyScalar(1.44));
    const base=point(x,y-r,z,c.clone().multiplyScalar(.18));
    for(let i=0;i<6;i++) {
      const a=i*tau/6, cs=cos(a),sn=sin(a);
      const k=point(x+r*cs,y+r*.32*sin(3*x+a*2),z+r*sn,
        c.clone().multiplyScalar(.73-.36*cs+.17*sn));
      const next=i===5?base+1:k+1;
      idx.push(cap,k,next,base,next,k);
    }
  }
  function villa(x,y,z,w,h,d,tower=false) {
    const c=col(0xeab77f);
    block(x,y-6,z,w,h+6,d,c);
    block(x,y+h-.24,z,w+.42,.24,d+.42,col(0x945f3a));
    if(tower)spire(x,y+h,z,w*.83,w*1.86,col(0x454659),6);
    else {
      const a=x-w*.54,b=x+w*.54,k=z-d*.54,l=z+d*.54;
      const t=y+h,u=t+d*.33;
      quad([a,t,l],[b,t,l],[b,u,z],[a,u,z],col(0xbd5939));
      quad([a,t,k],[b,t,k],[b,u,z],[a,u,z],col(0x954632));
      quad([a,t,k],[a,t,l],[a,u,z],[a,u,z],c);
      quad([b,t,k],[b,t,l],[b,u,z],[b,u,z],c);
      block(b-2,u-.9,z+.3,.58,1.9,.75,col(0x9f6b4f));
    }
    const dark=windowGlass;
    for(let i=0;i<floor(d/2);i++)for(let j=0;j<h-1;j+=3) {
      const k=z-d*.5+1.32+i*2,b=y+h-j-.65;
      for(const side of [-1,1]) {
        const l=x+side*(w*.5+.04);
        quad([l,b,k-.38],[l,b,k+.38],[l,b-1.45,k+.38],[l,b-1.45,k-.38],dark);
      }
    }
    for(let i=0;i<floor(w/1.9);i++)for(let j=0;j<h-1;j+=3){
      const l=x-w*.5+1+i*2,b=y+h-j-.65;
      for(const side of [-1,1]) {
        const k=z+side*(d*.5+.04);
        quad([l-.38,b,k],[l+.38,b,k],[l+.38,b-1.45,k],[l-.38,b-1.45,k],dark);
      }
    }
  }
  // Short terraces close the gaps between the playable floor and the skyline.
  function hill(x,z) {
    const slope=max(0,abs(x)-76,-68-z,z-100);
    const foot=ground(max(-82,min(82,x)),max(-68,min(100,z)));
    let h=foot+min(1,slope/18)*(8*noise(x*.052,z*.046)-3)+min(1,slope/55)*(8+20*noise(x*.031,z*.024));
    if(z<=-68) {
      const valley=1-sat((abs(x)-12)/16);
      h=mix(h,min(30,max(-4,(-z-86)*.77)),valley);
      if(abs(x)<12 && z>-85)h=-3.9;
    }
    if(z>=100)h=mix(h,3,sat((-abs(x)+20)/7));
    return h;
  }
  const dyes=[0x346047,0x315144,0x456335,0x768535,0x566d36,0x254834].map(col);
  for(let side=0;side<4;side++){
    const coord=(i,j)=>side===0?[i,-68-j]:side===1?[i,100+j]:[(side===2?1:-1)*(76+j),i];
    const start=side<2?-164:-68,end=side<2?164:100;
    const m=17;
    for(let i=start;i<=end+3;i+=3)for(let j=0;j<=m;j++){
      const [x,z]=coord(i,90*j/m);
      const y=hill(x,z)-.08;
      const c=col(0x446341).lerp(col(0xb3b946),noise(x*.053,z*.044)).multiplyScalar(.7+.35*rnd()).lerp(air,.11*j/m);
      const k=point(x,y,z,c);
      if(i>start && j)idx.push(k-m-2,k-1,k,k-m-2,k,k-m-1);
    }
    for(let i=0;i<(side<2?704:368);i++) {
      const [x,z]=coord(mix(start,end,rnd()),3+pow(rnd(),1.5)*59);
      if((abs(x)<14&&side<2)||(x< -76&&z<16&&z>-47))continue;
      const y=hill(x,z), h=2.4+rnd()*6,r=h*(.1+rnd()*.16);
      const c=dyes[floor(rnd()*dyes.length)].clone().lerp(air,.024);
      if(i%4===0){
        const c2=c.clone().lerp(col(0xd2bd48),.14);
        crown(x,y+r*.37,z,r*1.8,c2);
        crown(x+r,y+r*.9,z+r,r*1.7,c2);
      } else {
        spire(x,y-.81,z,r*1.27,h*.94,c);
        if(i%2===0)spire(x,y+h*.29,z,r*.98,h*.75,c);
      }
      const dark=c.clone().multiplyScalar(.4);
      spire(x+.61,y-.87,z-.4,r*1.7,1.19,dark,4);
    }
    flush();
  }
  // Vine rows climbing the western ridge, with Tuscan farmhouses.
  for(let z=-45;z<=14;z+=2.62){
    for(let x=-121;x<-79;x+=2) {
      if(x>-113 && x< -81 && abs(z+22)<6) continue;
      const y=hill(x,z), height=1+rnd()*.41;
      block(x,y-.69,z,2.18,height+.67,1.32,col(rnd()<.55?0x849832:0x9caa35));
    }
  }
  for(const [x,z] of [[-97,-22],[-49,-112],[93,23],[-64,127]]) {
    const y=hill(x,z);
    villa(x,y,z,12,7,7);
    villa(x-8,y,z-2,4,13,4,true);
    villa(x+11,y-1,z+3,10,5,7);
    for(let i=0;i<8;i++)spire(x-15+i*4,hill(x-15+i*4,z+8)-1,z+8,.9,8+rnd()*4,col(0x274338));
  }
  // Northern and southern groves break the skyline below the ridges.
  for(const side of [-1,1])for(let i=0;i<156;i++){
    const x=side*(15+18*noise(i*.1,2)+rnd()*9),z=-78-rnd()*30,y=hill(x,z);
    const c=col(0x45633c).lerp(col(0xb79328),.56*rnd());
    crown(x,y+1,z,1.2+rnd()*1.65,c);
  }
  for(const side of [-1,1])for(let i=0;i<62;i++){
    const x=side*(10+rnd()*17),z=69+rnd()*32,y=hill(x,z);
    const c=col(0x294e36).lerp(col(0x80912a),rnd());
    crown(x,y+1.5,z,2+rnd()*2,c);
    spire(x-.9,y,z,1.56,8+rnd()*3,c);
  }
  // The river leaves through a distant spillway at the base of the pines.
  block(0,-2,98,24,9,4,col(0xa3846a));
  block(0,6.8,98,26,.69,4.5,col(0xe3b684));
  for(let i=-2;i<=2;i++){
    block(i*4,-2,95.82,3.14,5.75,.6,col(0x38393b));
    block(i*4,3.61,95.62,3.56,.45,.9,col(0xdbbd95));
    for(let j=-2;j<=2;j++)block(i*4+j*.66,-2,95.35,.13,5.56,.18,col(0x746356));
  }
  // High aqueduct beyond the northern ridge.
  block(117,1,-118,2.1,30,3.2,col(0xbb9874));
  villa(117,5,-118,7.45,35,7,true);
  for(let x=17;x<108;x+=10) {
    const stone=col(0xbb9874), arch=col(0xe6bf8d), z=-118;
    block(x,1,z,2.1,30,3.2,stone);
    block(x+5,36,z,10,2,3.2,stone);
    block(x+5,38,z,10,.44,3.69,arch);
    block(x,30.58,z,2.76,.52,3.82,arch);
    block(x,22,z,2.46,.37,3.59,stone);
    block(x,38.37,z,.87,.94,3.69,arch);
    for(let j=0;j<12;j++) {
      const a=j*PI/12,b=(j+1)*PI/12;
      const ax=x+5+4*cos(a),bx=x+5+4*cos(b),ay=31+5*sin(a),by=31+5*sin(b);
      quad([ax,ay,z+1.6],[bx,by,z+1.6],[bx,36,z+1.6],[ax,36,z+1.6],stone);
      quad([ax,ay,z+1.6],[bx,by,z+1.6],[bx,by,z-1.6],[ax,ay,z-1.6],col(0x654836));
      quad([ax,ay,z+1.62],[bx,by,z+1.62],[bx,by+.37,z+1.62],[ax,ay+.37,z+1.62],arch);
    }
  }
  flush();
  install();
}

// Three independent, seamless scales for ripples, surf and falling spray.
function turbulence(T,rnd) {
  const n=128, v=new Uint8Array(n*n*4);
  for(let i=0;i<v.length;i++)v[i]=rnd()*255;
  const t=new T.DataTexture(v,n,n);
  t.wrapS=t.wrapT=T.RepeatWrapping;
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipMapLinearFilter;
  t.generateMipmaps=true; t.needsUpdate=true;
  return t;
}
function river({THREE:T,scene},uniforms) {
  // One continuous surface with enough sections for the curved walls.
  // The outside edge follows the wall while the plaza hides the inner disc.
  const surface=new T.PlaneGeometry(2,188,20,212);
  surface.rotateX(-PI/2);
  const xyz=surface.attributes.position;
  for(let i=0;i<xyz.count;i++){
    const dz=xyz.getZ(i)+12-basinZ;
    const width=Math.max(9,Math.sqrt(Math.max(0,basinR*basinR-dz*dz)));
    xyz.setX(i,xyz.getX(i)*(width+.065));
  }
  // The fragment shader shares its shoreline dimensions with the geometry.
  const m=new T.ShaderMaterial({
    // Keep depth writes so the Field Lens measures the surface, not
    // the bed visible through it. The opaque fish have already rendered.
    transparent:true,
    uniforms:{...uniforms, basin:{value:new T.Vector3(basinZ,basinR,islandR)},outfall:{value:outfallZ}},
    vertexShader:`uniform float clock; varying vec3 wp;
      void main() {
        wp=(modelMatrix*vec4(position,1.)).xyz;
        wp.y+=.017*sin(2.4*wp.z-.6*wp.x-2.8*clock)+.014*cos(.72*wp.z+1.9*wp.x-.9*clock);
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      }`,
    fragmentShader:`uniform float dusk,outfall;
      uniform vec3 basin;
      uniform sampler2D fleck; uniform float clock,amber;
      varying vec3 wp;
      // Reflected masonry and the three footbridges. Intersect the main
      // silhouettes analytically, avoiding a second full valley render.
      float bridge(vec3 ray, float z, float shore) {
        float at=(z-wp.z)/(abs(ray.z)<.0001 ? .0001 : ray.z);
        float y=at*ray.y, x=abs(wp.x+at*ray.x);
        float head=2.1+1.55*(1.-pow(min(1.,x*.106),2.));
        return step(0.,at)*step(at,shore+1.)*step(y,head)*step(head-1.6,y);
      }
      // Nearest intersection with the quay, the outside of the basin
      // or the curved island wall. The two spillways have no circular wall.
      vec3 reflected(vec3 v,out float lantern) {
        vec2 p=wp.xz-vec2(0.,basin.x), dir=v.xz;
        float bank=min(500.,(9.-wp.x*sign(v.x))/max(.0001,abs(v.x)));
        float shore=(bank>0. && length(p+dir*bank)>basin.y)?bank:500.;
        float A=max(.0001,dot(dir,dir)),B=dot(p,dir);
        float C=B*B-A*dot(p,p);
        float outer=C+A*basin.y*basin.y, inner=C+A*basin.z*basin.z;
        float bend=(sqrt(max(0.,outer))-B)/A;
        if(outer>0. && bend>0. && abs(wp.x+bend*dir.x)>9.) shore=min(shore,bend);
        float wall=(-sqrt(max(0.,inner))-B)/A;
        if(inner>0. && wall>0.)shore=min(shore,wall);
        vec2 hit=vec2(wp.z+v.z*shore,v.y*shore);
        vec2 rim=p+shore*dir;
        float spacing=hit.x/6.;
        if(shore!=bank && shore<500.) spacing=atan(rim.y,rim.x)*2.546479;
        float line=abs(fract(spacing+.5)-.5);
        float bulb=1.-smoothstep(.1,4.9,abs(hit.y-3.65));
        lantern=(1.45*exp(-line*line*1600.)+.34*exp(-line*line*80.))*bulb;
        float trim=smoothstep(.25,.4,hit.y);
        vec3 quay=mix(vec3(.045,.112,.124),vec3(.23,.18,.131),trim);
        vec3 palace=mix(vec3(.072,.145,.108),vec3(.8,.51,.25),
           smoothstep(.38,.89,sin(hit.x*1.35)+.24*cos(hit.x*3.2)));
        float gleam=texture2D(fleck,hit*vec2(.025,.010)).r;
        vec3 horizon=mix(vec3(.108,.21,.251),vec3(.711,.881,1.),
           smoothstep(.065,.31,v.y+.02*gleam));
        vec3 hillside=mix(palace,horizon,smoothstep(5.,14.,hit.y));
        vec3 light=mix(quay,hillside,smoothstep(1.27,1.6,hit.y))*(.64+.66*gleam);
        float stone=max(bridge(v,16.,shore),max(bridge(v,-29.,shore),bridge(v,43.,shore)));
        return mix(light,vec3(.066,.087,.068),stone);
      }
      void main() {
        vec2 p=wp.xz;
        float t=clock,dist=length(wp-cameraPosition);
        vec2 delta=p-vec2(0.,basin.x);
        float radius=length(delta);
        if(radius<basin.z-.09)discard;
        float shore=min(radius-basin.z,max(9.-abs(p.x),basin.y-radius));
        vec2 eddy=texture2D(fleck,p*.0019-vec2(.0,.00135*t)).rg-.5;
        vec2 q=p+eddy*.31;
        vec4 coarse=texture2D(fleck,q*vec2(.011,.027)-vec2(.002,.006)*t);
        vec4 small=texture2D(fleck,q.yx*vec2(.076,.028)-vec2(.022,.007)*t);
        vec2 ripple=(coarse.rg-.5)*.197+(small.rb-.5)*.164+eddy*.029;
        ripple.y+=.041*sin(p.y*5.1+1.46*p.x-3.6*t+eddy.y*6.);
        vec3 n=normalize(vec3(ripple.x,1.,ripple.y)),v=normalize(cameraPosition-wp);
        float d=min(abs(p.y-16.),min(abs(p.y+29.),abs(p.y-43.)));
        float lit=mix(.28,1.,smoothstep(2.1,4.6,d))*mix(.38,1.,smoothstep(.05,1.8,shore));
        float depth=smoothstep(.1,4.5,shore+eddy.y*2.);
        float silt=texture2D(fleck,p*.008+ripple*.008).r;
        vec3 tint=mix(vec3(.065,.46,.37),vec3(.009,.176,.247),depth)*(.81+.44*silt+.19*eddy.y);
        float caustic=pow(max(0.,1.-abs(coarse.r+small.g-1.)*4.),4.);
        tint+=vec3(.12,.24,.18)*caustic*(.67-.59*depth);
        // Suspended sediment curls from the east outfall, dispersing downstream.
        vec2 plume=vec2(8.3-p.x,p.y-outfall)+.34*eddy+.11*(coarse.rb-.5);
        float along=max(0.,plume.y);
        float dx=plume.x-.47-4.24*(1.-exp(-.70*along))-.49*sin(1.33*along+eddy.x+.22*sin(t*1.25));
        float density=exp(-dx*dx/(.47+.44*along))*smoothstep(-.42,.36,plume.y)*
          (1.-smoothstep(3.,11.,along))*(.92+.28*eddy.x+.18*small.g);
        float arm=plume.y-.14*plume.x-.072*plume.x*plume.x;
        density=max(density,.79*exp(-arm*arm*1.61)*(1.-smoothstep(2.,6.5,plume.x)));
        float stream=max(density,.94*(1.-smoothstep(.15,1.14,length(plume-vec2(.63,.23)))));
        tint=mix(tint,vec3(.76,.285,.041)*(.75+.38*coarse.b),min(.96,stream*amber));
        float foam=(1.-smoothstep(.0,.31,shore+.15*eddy.y))*.49;
        float splash=length(p-vec2(7.91,outfall));
        foam+=.9*(1.-smoothstep(.25,.82,splash+.17*eddy.x));
        foam+=.48*(1.-smoothstep(.52,1.84,splash))*pow(.5+.5*sin(splash*19.-6.4*t+eddy.x*2.),9.);
        foam+=1.-smoothstep(-77.,-62.,p.y+3.*eddy.y);
        vec3 ray=reflect(-v,n);
        float fresnel=.14+.71*pow(1.-clamp(dot(n,v),0.,1.),4.);
        float lantern;
        vec3 image=reflected(ray,lantern);
        vec3 col=mix(tint*lit,image,fresnel*(1.-.49*stream*amber));
        float shimmer=pow(max(0.,dot(ray,normalize(vec3(-68.,85.,35.)))),160.);
        float glitter=smoothstep(.768,.96,.52*coarse.a+.48*small.a);
        col+=vec3(1.,.893,.628)*(shimmer*4.+glitter*1.8)*lit;
        col=mix(col,vec3(.84,.97,1.),clamp(foam*(coarse.b+small.b-.23),0.,.97));
        col=mix(col,vec3(.81,.865,.91),smoothstep(47.,179.,dist)*.8);
        if(dusk>.5){
          // Narrow, twisted streamlines run past the curved quay and peel
          // into eddies behind the island. The second current crosses the first.
          vec2 pool=delta+eddy*.31;
          float angular=atan(pool.y,pool.x);
          float ring=1.-smoothstep(17.7,26.,radius);
          float flow=mix(p.x+.38*sin(.87*p.y-1.17*t+eddy.y),length(pool)+.42*sin(6.*angular-.6*t),ring);
          float curl=flow+.27*eddy.x+.11*coarse.g+.14*sin(flow*2.34+q.y*.7-.43*t);
          float vein=pow(abs(sin(curl*4.39+.67*sin(5.*angular-t)+.43*t)),22.);
          float threads=pow(abs(cos(curl*8.32-.72*t+coarse.b)),25.);
          float light=vein*.5+threads*.23+caustic*.17;
          vec3 deep=mix(vec3(.004,.127,.322),vec3(.002,.036,.167),depth);
          vec3 radiance=deep*(.67+.66*silt+eddy.x*.49);
          radiance+=vec3(.008,.248,.61)*light*(.33+eddy.g*.53+.26*coarse.g);
          vec3 reflectedSky=image*vec3(.095,.211,.58);
          vec3 blue=mix(radiance*(.36+.64*lit),reflectedSky,fresnel*.72);
          // Each warm streak belongs to a lantern above the reflected ray.
          float gold=pow(max(0.,dot(ray,normalize(vec3(.312,.278,-1.)))),115.);
          blue+=vec3(1.,.381,.062)*(lantern*(.53+.93*small.g)+gold*1.52);
          float sparks=smoothstep(.717,.95,coarse.a*.61+small.a*.39);
          blue+=vec3(.45,.90,1.)*(2.83*sparks+glitter*2.3)*(.35+.65*lit);
          blue=mix(blue,vec3(.91,.327,.035)*(.54+.58*coarse.b),min(.97,stream*amber));
          blue=mix(blue,vec3(.325,.719,.986),clamp(foam*(coarse.b+small.b-.23),0.,.88));
          col=mix(blue,vec3(.082,.18,.392),smoothstep(60.,180.,dist)*.57);
        }
        // Leave a window into the shoals when looking down. Keep the
        // reflection on the horizon, in foam and on the aerial map.
        float veil=max(foam,max(fresnel,stream*amber));
        float alpha=mix(.31,1.,max(clamp(veil,0.,1.),smoothstep(9.,34.,dist)));
        gl_FragColor=vec4(col,alpha);
        #include <colorspace_fragment>
      }`
  });
  const water=new T.Mesh(surface,m);
  water.position.set(0,-1.55,12); water.renderOrder=6;
  // A single riverbed under both reaches and the circular basin.
  const bed=new T.Mesh(new T.PlaneGeometry(54,210),new T.ShaderMaterial({
    uniforms,
    vertexShader:`varying vec2 p;
      void main(){
        vec4 wp=modelMatrix*vec4(position,1.);
        p=wp.xz;
        gl_Position=projectionMatrix*viewMatrix*wp;
      }`,
    fragmentShader:`varying vec2 p; uniform sampler2D fleck; uniform float dusk;
      void main(){
        float light=.53+.85*texture2D(fleck,p*.021).r;
        vec3 sand=mix(vec3(.014,.21,.19),vec3(.002,.044,.14),dusk);
        gl_FragColor=vec4(sand*light,1.);
        #include <colorspace_fragment>
      }`
  }));
  bed.rotation.x=-PI/2;bed.position.set(0,-3.45,12);
  scene.add(bed,water);
}

function retainingWalls({THREE:T,scene,box,cyl},rnd) {
  const canvas=document.createElement('canvas'); canvas.width=1024; canvas.height=256;
  const g=canvas.getContext('2d');
  const palette=['#b79873','#af9279','#b69b8e','#97877c','#aea08c','#c6a884','#ae8e75'];
  g.fillStyle='#4a4843';g.fillRect(0,0,1024,256);
  for(let i=0;i<5;i++){
    const y=i*51, step=i===0?128:1024/10;
    for(let j=-1;j<1024/step;j++) {
      const x=j*step+31*(i%3), h=47;
      g.fillStyle=palette[floor(rnd()*palette.length)];
      g.beginPath();g.roundRect(x+1,y+1,step-2,h,3);g.fill();
      g.fillStyle='rgba(255,242,211,.39)';
      g.fillRect(x+3,y+1,step-6,2);g.fillRect(x+1,y+1,1,h-2);
      g.fillStyle='rgba(51,26,18,.3)';g.fillRect(x+2,y+h-2,step-3,3);
      for(let l=0;l<160;l++) {
        g.fillStyle=rnd()<.5?'rgba(252,236,189,.23)':'rgba(63,55,53,.16)';
        g.fillRect(x+1+rnd()*(step-9),y+rnd()*(h-2),1+rnd()*8,1+rnd()*2);
      }
    }
  }
  const damp=g.createLinearGradient(0,0,0,256);
  damp.addColorStop(0,'rgba(94,64,40,.65)');
  damp.addColorStop(.09,'rgba(54,39,26,.08)');
  damp.addColorStop(.55,'rgba(39,53,41,.18)');
  damp.addColorStop(.88,'rgba(14,56,51,.83)');
  damp.addColorStop(1,'rgba(3,24,21,.92)');
  g.fillStyle=damp;g.fillRect(0,0,1024,256);
  const map=new T.CanvasTexture(canvas);
  map.wrapS=T.RepeatWrapping;map.anisotropy=4;
  map.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshLambertMaterial({map});
  const junction=sqrt(basinR*basinR-9*9);
  const limestone=new T.MeshLambertMaterial({color:0xe1c5a0});
  for(const [start,end] of [[-80,basinZ-junction],[basinZ+junction,100]]){
    const span=end-start,z=(start+end)*.5;
    const face=new T.PlaneGeometry(span,1.85),uv=face.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*span/7.2);
    const lip=new T.BoxGeometry(.24,.18,span);
    for(const side of [-1,1]){
      const bank=new T.Mesh(face,mat);
      bank.position.set(8.994*side,-.925,z);bank.rotation.y=-side*PI/2;
      bank.receiveShadow=true;scene.add(bank);
      const brim=new T.Mesh(lip,limestone);
      brim.position.set(9.02*side,-.091,z);
      brim.receiveShadow=true;scene.add(brim);
    }
  }
  // One identifiable side channel. A stone arch and metal bars keep its
  // source legible even when the brown plume has dispersed.
  const x=8.87, y=-.935,z=outfallZ;
  cyl(x-.018,y,z,.535,.535,.20,0x223433,24,0,0,PI/2);
  box(x,y-.18,z,.24,.36,1.08,0x223433);
  for(let j=0;j<11;j++) {
    const a=(j-5)*PI/11;
    box(x,y+cos(a)*.631,z+sin(a)*.631,.34,.21,.16,j===5?0xe6cc98:0xb39475,0,a);
  }
  for(const s of [-1,1])box(x,y-.29,z+.635*s,.41,.58,.23,0xa78b6b);
  for(let i=-3;i<=3;i++) {
    const h=.29+sqrt(.28-.021*i*i);
    box(x-.125,y+h/2-.29,z+i*.145,.07,h,.034,0x4a4339);
  }
  box(x-.10,y-.30,z,.46,.10,1.15,0xa98a68);
}

// The stream consists of three successive rock shelves. Interrupting each lip
// with little outcroppings makes separate curtains at the foot of each fall.
function falls({THREE:T,scene},uniforms,rnd) {
  const rock=[],colors=[], indices=[];
  const green=[0x8b9b3c,0x356339,0x778538,0x506625,0x454d26,0x75813e];
  const stone=[0x726560,0x635a63,0x756b65,0x948471,0x646463,0x918373,0x525257];
  const pick=t=>t[floor(rnd()*t.length)];
  function crag(x,y,z,w,h,d,tint,tip=.72) {
    const tintColor=new T.Color(tint), n=7;
    const shiftX=.42*w*(rnd()-.5),shiftZ=.26*d*(rnd()-.5);
    for(let j=0;j<3;j++){
      for(let i=0;i<n;i++){
        const a=tau*i/n, ca=cos(a), sa=sin(a);
        const r=(j===0?1.13:j===1?1:tip)*(.70+.55*rnd());
        const shade=(.54+.42*(.5+.5*sa)-ca*.46)*(j===0?.32:j===1?.96:1.22);
        const k=rock.push(x+ca*w*r+j*shiftX,y+h*(j*.5+rnd()*.042),z+sa*d*r+j*shiftZ)/3-1;
        colors.push(tintColor.r*shade,tintColor.g*shade,tintColor.b*shade);
        const next=i<n-1?k+1:k+1-n;
        if(j)indices.push(k-n,k,next,k-n,next,next-n);
        if(j===2&&i>0&&i<n-1)indices.push(k-i,k+1,k);
      }
    }
  }
  const sheets=[], uv=[], kind=[], faces=[];
  function curtain(x,z,top,base,width,forward,channel=false,drain=false){
    const rows=20, cols=channel?4:14;
    for(let j=0;j<=rows;j++) {
      const a=j/rows, flare=.22*a*a;
      for(let i=0;i<=cols;i++){
        const f=i/cols, axis=f-.5,dist=forward*a;
        const side=width*(axis*(1+flare)+.01*sin(1.7*i+5*a));
        const Y=top-(top-base)*a*a + width*.008*sin(1.2*i+a*6.2);
        const Z=dist+min(.056,width*.045)*sin(i*1.73+a*3.);
        const k=channel?sheets.push(x-Z,Y,z+side)/3-1:sheets.push(x+side,Y,z+Z)/3-1;
        uv.push(f,a);kind.push(drain?-width:width);
        if(i&&j)faces.push(k-cols-2,k-1,k,k-cols-2,k,k-cols-1);
      }
    }
  }
  curtain(8.55,outfallZ,-1.16,-1.65,.84,.72,true,true);
  curtain(4.53,-71.59,5.78,4.67,1.12,1.11,true);
  curtain(2.15,-71.59,2.36,-1.65,.75,.61,true);
  const spray=[], seeds=[];
  function sprayAround(x,y,z,w,d,count) {
    for(let n=0;n<count;n++){
      spray.push(x+(rnd()-.5)*w,y,z+rnd()*d);
      seeds.push(rnd(),rnd());
    }
  }
  sprayAround(1.6,-1.52,-71.96,.81,.75,54);
  const shelves=[
    // centre, lip, crest, pool, width, reach
    [-3,-83.5,6.75,-1.72,11.4,5.8],
    [ 1,-94.8,15.4,6.35,15,7.9],
    [-3,-108,31,15.05,13.5,8.6]
  ];
  for(let i=0;i<shelves.length;i++) {
    const [x,z,y,b,w,f]=shelves[i];
    crag(x,-3,z-6,21,y+2.36,6.56,0x444248,.89);
    for(let j=0;j<41;j++) {
      const sign=j%2===0?1:-1, ox=sign*(w*.48+rnd()*12);
      const p=x+ox, q=z-5+rnd()*10;
      const h=max(1.6,y+rnd()*5-1.3-.54*(abs(ox)-w*.49));
      crag(p,-2.1,q,2+rnd()*1.2,h+2,2+rnd()*1.8,pick(stone));
      if(j%2===0) {
        const sy=rnd()*(h-2);
        crag(p,sy-2,q+1.4,1.8,2.66,2.6,pick(stone));
        crag(p,sy+.29,q+1.4,1.66,.63,2.47,pick(green));
      }
      crag(p,h-.4,q,1.8+rnd(),.35+rnd()*1.3,2,pick(green));
      if(j%2===1)crag(p-.38,h+.27,q+.36,1.82,1.12+rnd()*1.13,1.74,pick(green),.42);
      if(rnd()<.35)crag(p,h,q,.7+rnd()*.65,3+rnd()*5,.86,0x214635,.05);
    }
    for(let j=0;j<14;j++) {
      const p=x+(rnd()-.5)*w;
      crag(p,b-1.2,z-1.5,.8+rnd(),y-b+1.6,rnd()*.9+1.4,pick(stone));
    }
    curtain(x-.318*w,z,y,b,.35*w,f);
    curtain(x+.08*w,z+.24,y+.1,b,.396*w,f*.91);
    curtain(x+.417*w,z,y-.22,b,.207*w,f*.97);
    // Connecting head pool flows right to the edge of the next drop.
    if(i>0) {
      const k=sheets.length/3,t=shelves[i-1], bank=w*.46;
      sheets.push(x-bank,b+.46,z+f-1,x+bank,b+.46,z+f-1,t[0]+bank,b+.46,t[1]+.47,t[0]-bank,b+.46,t[1]+.47);
      uv.push(0,.29,1,.29,1,.65,0,.65);kind.push(1.1,1.1,1.1,1.1);
      faces.push(k,k+1,k+2,k,k+2,k+3);
    }
    sprayAround(x,b+.12,z+f-.9,w,1.65,360);
    for(let j=0;j<40;j++) {
      const ox=(rnd()-.5)*w*1.4;
      crag(x+ox,b-1,z+f+rnd()*2.53,.54+rnd()*.7,1.23+rnd()*(.43+abs(ox)*.21),.64+rnd()*.61,pick(stone));
    }
  }
  for(let i=0;i<36;i++){
    const x=(i%2===0?1:-1)*(6.7+rnd()*2.41);
    const z=-74+7*rnd();
    crag(x,-2.33,z,.57+rnd(),.96+rnd()*1.6,1.26,pick(stone));
  }
  const outcrop=new T.BufferGeometry();
  outcrop.setAttribute('position',new T.Float32BufferAttribute(rock,3));
  outcrop.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  outcrop.setIndex(indices);
  const cliffMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
  cliffMat.onBeforeCompile=shader=>{
    shader.uniforms.detail=uniforms.fleck;shader.uniforms.dusk=uniforms.dusk;
    shader.vertexShader='varying vec3 world;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nworld=position;');
    shader.fragmentShader='uniform float dusk;uniform sampler2D detail;varying vec3 world;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 n=normalize(cross(dFdx(world),dFdy(world)));
      vec2 p=(world.xy+vec2(.52,.41)*world.z)*vec2(.016,.023);
      vec3 stone=texture2D(detail,p).rgb;
      vec3 grain=texture2D(detail,p*3.9+stone.r*.0035).rgb;
      float moss=smoothstep(.59,.8,stone.r*.42+.38*grain.g+.29*max(0.,n.y));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.117,.185,.037),moss*.8);
      diffuseColor.rgb*=.59+.42*stone.g+.39*grain.b+.33*dot(n,vec3(-.68,.65,.29));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.61,.64,.77),smoothstep(22.,163.,distance(cameraPosition,world))*.23);
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.075,.16,.39)+vec3(.003,.012,.033),dusk);
    `);
  };
  scene.add(new T.Mesh(outcrop,cliffMat));

  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(sheets,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setAttribute('width',new T.Float32BufferAttribute(kind,1));
  geo.setIndex(faces);
  scene.add(new T.Mesh(geo,new T.ShaderMaterial({
    uniforms,side:T.DoubleSide,
    vertexShader:`attribute float width; varying vec3 water;
      void main(){
        water=vec3(uv,width);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`uniform float clock,amber,dusk; uniform sampler2D fleck; varying vec3 water;
      void main(){
        float a=water.y,x=water.x*abs(water.z);
        vec2 p=vec2(x*.054,.065*(a-clock*.58));
        vec3 fine=texture2D(fleck,p*1.9).rgb;
        vec3 band=texture2D(fleck,p*vec2(1.0,.46)+fine.xy*.002).rgb;
        float ice=smoothstep(.24,.97,band.r*.62+fine.g*.19+.21*a*a+.09*band.b+.16*pow(abs(sin(x*7.4)),2.));
        ice*=.87+.13*texture2D(fleck,p*6.).b;
        ice=mix(ice,.89,smoothstep(.83,.97,a));
        vec3 c=mix(vec3(.041,.194,.274),vec3(.88,.97,1.),ice);
        c=mix(c,mix(vec3(.007,.055,.228),vec3(.322,.70,.97),pow(ice,1.32)),dusk);
        if(water.z<0.)c=mix(c*.52,vec3(.73,.282,.049)*(.53+.41*ice),amber);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  })));
  // The small outfall sends a low fan of droplets across the current.
  sprayAround(7.88,-1.52,outfallZ-.42,.21,.84,36);
  const foam=new T.BufferGeometry();
  foam.setAttribute('position',new T.Float32BufferAttribute(spray,3));
  foam.setAttribute('seed',new T.Float32BufferAttribute(seeds,2));
  scene.add(new T.Points(foam,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`uniform float clock;attribute vec2 seed; varying float age;
      void main(){
        age=fract(clock*(.57+seed.x*.39)+seed.y);
        vec3 start=position+vec3((seed.y-.5)*age,4.*(1.-age)*age*(.65+seed.x*1.71),age*1.81);
        bool small=position.z>0.;
        if(small){
          age=fract(clock*(2.1+seed.x)+seed.y);
          start=position+vec3(-age*.44,(1.-age)*age*(.4+seed.x*.85),age*(seed.y-.5)*.38);
        }
        vec4 e=modelViewMatrix*vec4(start,1.);
        gl_Position=projectionMatrix*e;gl_PointSize=clamp((small?24.+30.*seed.x:425.+411.*seed.x)/(-e.z),2.,38.);
      }`,
    fragmentShader:`varying float age;
      void main(){
        float d=distance(gl_PointCoord,vec2(.5));
        gl_FragColor=vec4(.93,.98,1.,.32*(1.-age)*(1.-smoothstep(.0,.5,d)));
        #include <colorspace_fragment>
      }`
  })));
}
export function valley(k) {
  const {THREE:T,scene,tick,ground,state}=k;
  const {random,noise}=noiseSource();
  const uniforms={dusk:{value:k.twilight?1:0},clock:{value:0},amber:{value:1},fleck:{value:turbulence(T,random)}};
  uniforms.daySun={value:new T.Vector3(-68,85,35).normalize()};
  uniforms.eveningSun={value:new T.Vector3(.312,.278,-1).normalize()};
  k.sunDirection=()=>k.twilight?uniforms.eveningSun.value:uniforms.daySun.value;
  dome(T,scene,noise,uniforms);
  landscape(T,scene,noise,random,ground,uniforms.fleck,uniforms.dusk);
  retainingWalls(k,random);
  river(k,uniforms);
  falls(k,uniforms,random);
  mill(k,random);
  tick(t=>{
    uniforms.clock.value=t;uniforms.dusk.value=k.twilight?1:0;
    uniforms.amber.value=state.quest?.served ? .08 : 1;
  });
}

// A mill built into the east abutment. Its race catches a small portion
// of the first cascade; the wheel's two rims, spokes and buckets turn as one.
function mill(k,rnd) {
  const {THREE:T,scene,box:drawBox,cyl,rod,mesh,tick}=k;
  function box(x,...args){drawBox(x+1.6,...args)}
  const wall=0xe5c68d, sill=0xdbc394, stone=0x957862, oak=0x7c492b, cedar=0x8c4d2c;
  const iron=0x413632, coal=0x322e2f, wood=0x573121;
  box(12.5,3,-74.5,11,10,8,wall);
  box(12.5,.1,-74.5,11.24,3.5,8.23,stone);
  for(let j=0;j<5;j++)for(let i=0;i<12;i++) {
    const a=(j%2)*.39;
    box(7.36+i*.90+a,-.87+j*.588,-70.355,.857,.56,.20,rnd()>.4?0xc1ab8c:0xb8a07c);
  }
  // Gabled roof and timber truss.
  const face=new T.Shape();
  face.moveTo(-5.5,0);face.lineTo(5.5,0);face.lineTo(0,3.36);face.closePath();
  mesh(new T.ExtrudeGeometry(face,{depth:8,bevelEnabled:false}),wall,14.1,8,-78.5);
  for(const s of [-1,1]){
    box(12.5+s*3.,9.61,-74.5,7.28,.33,9.3,cedar,0,0,-s*.53);
    box(12.5+s*3.,9.46,-69.86,7.29,.29,.33,wood,0,0,-s*.53);
    box(12.5+s*1.56,9.58,-70.29,4.33,.19,.25,oak,0,0,s*.77);
    for(let i=0;i<10;i++)
      box(12.5+s*i*.65,11.55-i*.382,-74.5,.24,.16,9.49,0xad5033);
  }
  box(12.5,9.73,-70.31,.26,3.34,.28,wood);
  box(12.5,8,-70.31,11.05,.28,.28,wood);
  box(16,10,-76,.96,4.8,.89,0x9c6f5e);
  box(16,12.44,-76,1.18,.31,1.09,coal);
  const panes=new T.MeshLambertMaterial({color:coal,emissive:0xffa12e});
  for(const y of [3.32,6.29]){
    for(const x of [8.68,12.5,16.41]) {
      box(x,y,-70.4,1.44,1.96,.11,panes);
      k.beacon?.(x+1.6,y,-70.20,.49);
      for(const s of [-1,1])box(x+s*1.05,y,-70.39,.60,1.89,.16,0x345d53);
      box(x,y,-70.26,.1,1.94,.1,oak);
      box(x,y+.16,-70.26,1.44,.10,.1,oak);
      box(x,y-1.05,-70.28,1.95,.19,.37,sill);
    }
    box(6.94,y,-74.3,.14,2,1.65,panes);
    box(6.81,y,-74.3,.1,2,.1,oak);
    box(6.81,y+.2,-74.3,.1,.11,1.69,oak);
  }
  for(const x of [7.09,10.62,14.48,17.9])box(x,4.86,-70.41,.18,6.21,.19,oak);
  for(const z of [-72.4,-70.82]){
    drawBox(7.7,5.42,z,6.4,.24,.24,0x6a3d25);
    drawBox(7.7,5.91,z,6.42,.73,.22,oak);
    rod([8.59,3.62,z],[6.33,5.43,z],.17,wood);
  }
  drawBox(7.7,5.71,-71.63,6.41,.15,1.52,0x429892);
  const wheel=new T.Group();
  wheel.position.set(4.96,1.89,-71.59);scene.add(wheel);
  const blades=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),72);
  const pose=new T.Object3D();let i=0;
  function piece(x,y,z,w,h,d,color,a){
    pose.rotation.z=a;pose.position.set(x,y,z);pose.scale.set(w,h,d);
    pose.updateMatrix();blades.setMatrixAt(i,pose.matrix);blades.setColorAt(i++,new T.Color(color));
  }
  for(let n=0;n<18;n++){
    const a=n*tau/18,s=sin(a),c=cos(a);
    piece(2.98*c,2.98*s,0,.51,1.02,1.24,0xad6332,a);
    for(const side of [-1,1])piece(2.83*c,2.83*s,side*.68,.30,1.08,.18,wood,a);
    piece(1.54*c,1.54*s,.68,.17,2.75,.17,0x905225,a+PI/2);
  }
  wheel.add(blades);
  cyl(4.96,1.89,-71.68,.35,.35,2.24,iron,16,PI/2);
  cyl(4.96,1.89,-70.82,.57,.57,.27,oak,16,PI/2);
  cyl(4.96,1.89,-70.50,.21,.21,.26,0xb48149,16,PI/2);
  drawBox(4.96,.22,-72.8,.37,4,.46,wood);
  rod([4.96,-1.37,-72.8],[8.71,1.88,-72.8],.20,oak);
  rod([4.96,1.89,-72.8],[8.71,1.89,-72.8],.19,wood);
  rod([4.96,1.89,-72.8],[8.71,-1.37,-72.8],.19,wood);
  tick(t=>{
    wheel.rotation.z=t*.36;
    panes.emissiveIntensity=k.twilight?1.2:0;
  });
}
