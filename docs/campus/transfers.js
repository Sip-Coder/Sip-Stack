import {lookup} from './world.js';

// A handoff is keyed by what leaves the previous bench. Shared benches can
// carry different products on different tours.
const liquids={
  water:0x48cae5,juice:0xffac24,milk:0xfff5dd,wine:0x9c183b,beer:0xe88d20,
  spirits:0xe39135,kombucha:0xc47434,health:0xffc335,protein:0xe4c597,
  energy:0xff7624,carbonated:0x8bcf86,fermented:0xe39532,regional:0xbd2054
};
const solids={
  'wine-pick':0x724684,'wine-sort':0x674281,'wine-ferment':0x7e283e,
  'source-sort':0xff8b14,'source-mill':0xe2be6d,
  'leaf-cherry':0xe33828,'leaf-pulp':0xe2c688,'leaf-hull':0x9caa65,
  'leaf-roast':0x723827,'leaf-tips':0x77bc41,'leaf-roll':0xad5f2a,
  'trade-lime':0x99cf39,'trade-apple':0xe9462f,'trade-flor':0xc41d54
};

// Sight tubes use their arc length for continuous travel around both elbows.
function glass(T,clock,color,length) {
  return new T.ShaderMaterial({
    uniforms:{clock,tint:{value:new T.Color(color)},span:{value:length}},
    vertexShader:`
      varying vec2 st;
      varying vec3 norm, eye;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        norm=normalMatrix*normal;
        eye=-p.xyz;
        st=uv;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      uniform float clock,span;
      uniform vec3 tint;
      varying vec2 st;
      varying vec3 norm,eye;
      void main(){
        vec3 n=normalize(norm),v=normalize(eye);
        float rim=1.-max(0.,dot(n,v));
        float angle=6.283185*st.y;
        float stream=st.x*span-clock*.53;
        float wave=cos(stream*11.+.45*sin(angle+clock));
        float foam=smoothstep(.80,1.,wave);
        float streak=smoothstep(.85,.99,cos(angle*7.-stream*14.))*foam;
        float gleam=pow(max(0.,reflect(-v,n).y),8.);
        vec3 c=tint*(.46+.34*(n.y+.5)+.38*foam)+
               vec3(.55,.82,1.)*(.56*gleam+.43*pow(rim,2.)+.26*streak);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
}

export function transfers(k,lines) {
  const {THREE:T,scene,state,ground}=k;
  const clock={value:0},up=new T.Vector3(0,1,0);
  const brass=0xd69c49,iron=0x24454b,walnut=0x754022;
  const shapes={
    box:new T.BoxGeometry(),ball:new T.SphereGeometry(1,10,7),
    drum:new T.CylinderGeometry(1,1,1,12)
  };
  const metal=new T.MeshPhongMaterial({shininess:37,specular:0x67533b,emissive:k.twilight?0x241812:0});
  let active,group,movers=[],last=-1;

  // Navigation boxes include 28 cm for the walker's radius on all sides.
  // Mount posts inside the real footprint, clear of shoulders and hands.
  function bench(s){
    return k.boxes.find(b=>Math.abs(b.x-s.x)<.48&&Math.abs(b.z-s.z)<.08&&
      b.w>.46&&b.w<2.2&&b.d>.58);
  }
  function mounts(a,b){
    if(Math.abs(a.z-b.z)>.85||Math.abs(a.x-b.x)>4.65)return;
    const l=bench(a.x<b.x?a:b),r=bench(a.x<b.x?b:a);
    if(!l||!r)return;
    const x0=l.x+l.w-.39,x1=r.x-r.w+.39;
    const lo=Math.max(l.z-l.d,r.z-r.d)+.39,hi=Math.min(l.z+l.d,r.z+r.d)-.39;
    if(hi<lo||x1-x0<.55||x1-x0>3.2)return;
    // Prefer the back of the work surface. The crush pad and vat face
    // opposite lanes, so keep the shared tube behind the stirring hands.
    const watched=b.id==='wine-ferment'?b:a;
    const back=Math.sign(watched.z-(watched.view?.z??watched.z));
    let best=-Infinity,z;
    for(let i=0;i<=8;i++){
      const p=lo+(hi-lo)*i/8;
      let clear=1.1;
      for(const w of k.workers)for(const x of [x0,x1]){
        if(Math.abs(w.x-x)>1.6||Math.abs(w.z-p)>1.6)continue;
        const yaw=w.yaw||0;
        clear=Math.min(clear,Math.hypot(w.x-x,w.z-p),
          Math.hypot(w.x+.39*Math.sin(yaw)-x,w.z+.39*Math.cos(yaw)-p)+.19);
      }
      const score=clear+.08*Math.abs(i-4)+.16*back*(i-4);
      if(clear>.52&&score>best){best=score;z=p}
    }
    if(z===undefined)return;
    const y=Math.max(ground(x0,z),ground(x1,z),ground((x0+x1)/2,z))+2.29;
    return {x0,x1,z,y};
  }

  function build(key){
    group=new T.Group();
    group.name='Workshop transfers · '+key;
    scene.add(group);
    const parts={box:[],ball:[],drum:[]};
    const across=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2);
    const part=(shape,x,y,z,w,h,d,color,q,carrier)=>parts[shape].push({x,y,z,w,h,d,color,q,carrier});
    const ring=(x,y,z,r,h,c)=>part('drum',x,y,z,r,h,r,c);
    function arrow(a,b){
      if(!a.view||!b.view||Math.hypot(a.x-b.x,a.z-b.z)>7.1)return;
      const dx=b.view.x-a.view.x,dz=b.view.z-a.view.z,d=Math.hypot(dx,dz);
      if(d<.85||d>5.15)return;
      const u=dx/d,v=dz/d;
      const point=(f,s)=>{
        const x=a.view.x+u*(d*.5+f)+v*s,z=a.view.z+v*(d*.5+f)-u*s;
        return new T.Vector3(x,ground(x,z)+.032,z);
      };
      for(const f of [-.05,.21])for(const s of [-1,1]){
        const p=point(f,0),q=point(f-.14,.14*s);
        if(!k.valid(p.x,p.z)||!k.valid(q.x,q.z))continue;
        const mid=p.clone().lerp(q,.5),rot=new T.Quaternion().setFromUnitVectors(up,q.clone().sub(p).normalize());
        part('drum',mid.x,mid.y-.012,mid.z,.035,p.distanceTo(q),.035,iron,rot);
        part('drum',mid.x,mid.y+.003,mid.z,.022,p.distanceTo(q),.022,brass,rot);
      }
    }
    function pipe({x0,x1,y,z},dir,color){
      const a=dir>0?x0:x1,b=dir>0?x1:x0,r=.19;
      const A=new T.Vector3(a,ground(a,z)+.48,z),B=new T.Vector3(b,ground(b,z)+.48,z);
      const path=new T.CurvePath();
      const p=new T.Vector3(a,y-r,z),q=new T.Vector3(a+r*dir,y,z);
      const u=new T.Vector3(b-r*dir,y,z),v=new T.Vector3(b,y-r,z);
      path.add(new T.LineCurve3(A,p));
      path.add(new T.QuadraticBezierCurve3(p,new T.Vector3(a,y,z),q));
      path.add(new T.LineCurve3(q,u));
      path.add(new T.QuadraticBezierCurve3(u,new T.Vector3(b,y,z),v));
      path.add(new T.LineCurve3(v,B));
      const tube=new T.Mesh(new T.TubeGeometry(path,54,.062,10,false),glass(T,clock,color,path.getLength()));
      group.add(tube);
      for(const x of [x0,x1]){
        const h=ground(x,z);
        ring(x,h+.23,z,.076,.58,iron);
        for(const y0 of [h+.5,h+.97,y-.29]){
          ring(x,y0,z,.088,.093,iron);
          ring(x,y0+.016,z,.091,.043,brass);
        }
      }
    }
    function conveyor({x0,x1,y,z},dir,step){
      const span=x1-x0,mid=(x0+x1)/2;
      // Overhead rail leaves more than two metres clear over each walk.
      for(const x of [x0,x1]){
        const h=ground(x,z);
        ring(x,(h+y)/2,z,.053,y-h,iron);
        for(const level of [h+.17,h+.96,y-.16])ring(x,level,z,.075,.07,brass);
        part('drum',x,y,z,.088,.32,.088,walnut,across);
        part('drum',x,y,z,.059,.35,.059,brass,across);
        part('drum',x,y,z,.025,.36,.025,iron,across);
      }
      part('box',mid,y,z,span,.155,.27,iron);
      for(const side of [-1,1])part('box',mid,y+.033,z+.139*side,span,.024,.013,brass);
      const n=Math.max(2,Math.round(span/.49));
      for(let i=0;i<n;i++){
        const carrier={x0,span,dir,phase:(i+.5)/n,y:y+.088,z};
        const cargo=(shape,dx,dy,dz,w,h,d,c)=>part(shape,dx,y+.088+dy,z+dz,w,h,d,c,null,carrier);
        cargo('box',0,.029,0,.29,.062,.231,walnut);
        cargo('box',0,.06,0,.30,.014,.245,brass);
        if(step.mode==='cart'){
          for(const side of [-1,1]){
            cargo('box',0,.083,side*.107,.292,.041,.016,walnut);
            cargo('box',side*.135,.083,0,.016,.041,.207,walnut);
          }
        }
        if(step.id==='leaf-fill'){
          for(const dx of [-.071,.071]){
            cargo('drum',dx,.161,0,.051,.19,.051,liquids[key]);
            cargo('drum',dx,.17,0,.052,.08,.052,0xffefd0);
            cargo('drum',dx,.27,0,.032,.05,.032,iron);
            cargo('drum',dx,.30,0,.035,.015,.035,brass);
          }
        }else if(step.id==='source-mill'||step.id==='wine-ferment'){
          // A full tub of wet skins or loose grist, rather than individual fruit.
          cargo('drum',0,.134,0,.108,.131,.108,iron);
          cargo('drum',0,.199,0,.113,.016,.113,brass);
          cargo('ball',0,.205,0,.101,.039,.101,solids[step.id]);
        }else if(['leaf-pulp','leaf-hull','leaf-roast','trade-flor'].includes(step.id)){
          for(let row=0;row<2;row++)for(let col=0;col<4;col++){
            cargo('ball',-.101+col*.067,.103+row*.049,(row?0:.049),.034,.029,.046,solids[step.id]);
            if(!row)cargo('ball',-.101+col*.067,.103,-.049,.034,.029,.046,solids[step.id]);
          }
        }else{
          const c=solids[step.id],leaf=step.id==='leaf-tips'||step.id==='leaf-roll';
          for(const [x,h,d] of [[-.063,0,.045],[.063,0,.045],[-.063,0,-.045],[.063,0,-.045],[0,.074,0]])
            cargo('ball',x,.115+h,d,.068,leaf?.037:.067,.057,c);
          cargo('ball',.04,.246,0,.052,.016,.027,leaf?0x99ad45:0x488443);
        }
      }
    }

    const local=lines[key].slice(0,-4);
    for(let i=0;i<local.length-1;i++){
      const step=local[i],a=lookup[step.id],b=lookup[local[i+1].id];
      if(!a||!b)continue;
      arrow(a,b);
      const place=mounts(a,b);
      if(!place)continue;
      const dir=Math.sign(b.x-a.x);
      if(solids[step.id]||step.id==='leaf-fill')conveyor(place,dir,step);
      else if(liquids[key]){
        const spirit=['source-still','source-coil'].includes(step.id);
        pipe(place,dir,spirit?0xd0edf0:liquids[key]);
      }
    }

    const obj=new T.Object3D();
    for(const [shape,rows] of Object.entries(parts)){
      if(!rows.length)continue;
      const mesh=new T.InstancedMesh(shapes[shape],metal,rows.length);
      group.add(mesh);
      rows.forEach(({x,y,z,w,h,d,color,q,carrier},i)=>{
        obj.position.set(x,y,z);
        obj.scale.set(w,h,d);
        if(q)obj.quaternion.copy(q);else obj.quaternion.identity();
        obj.updateMatrix();
        mesh.setColorAt(i,new T.Color(color));
        mesh.setMatrixAt(i,obj.matrix);
        if(carrier)movers.push({mesh,i,carrier,x,y,z,w,h,d});
      });
      if(rows.some(r=>r.carrier)){
        mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
        // Keep a fixed culling volume that includes both ends of every rail.
        const bounds=new T.Box3();
        for(const {x,y,z,carrier} of rows){
          if(carrier){
            bounds.expandByPoint(new T.Vector3(carrier.x0,y,z));
            bounds.expandByPoint(new T.Vector3(carrier.x0+carrier.span,y,z));
          }else bounds.expandByPoint(new T.Vector3(x,y,z));
        }
        mesh.boundingSphere=bounds.expandByScalar(1.65).getBoundingSphere(new T.Sphere());
      }
    }
  }

  const m=new T.Matrix4();
  function update(){
    const key=state.study?.current;
    const changed=key!==active;
    if(changed){
      if(group){
        group.removeFromParent();
        for(const o of group.children){
          if(o.isInstancedMesh)o.dispose();
          else {o.geometry.dispose();o.material.dispose()}
        }
        group=null;
        movers=[];
      }
      active=key;
      if(lines[key])build(key);
    }
    if(!group||!movers.length||(!changed&&(state.reduced||
      clock.value-last<(state.quality==='light'?1/15:1/40))))return;
    last=clock.value;
    let previous;
    for(const {mesh,i,carrier,x,y,z,w,h,d} of movers){
      const {x0,span,dir,phase}=carrier;
      const t=(phase+clock.value*.32/span)%1;
      const s=Math.max(.01,Math.min(1,t*8,(1-t)*8));
      m.elements[12]=x0+span*(dir>0?t:1-t)+x*s;
      m.elements[13]=carrier.y+(y-carrier.y)*s;
      m.elements[14]=carrier.z+(z-carrier.z)*s;
      m.elements[0]=w*s;m.elements[5]=h*s;m.elements[10]=d*s;
      mesh.setMatrixAt(i,m);
      if(mesh!==previous)mesh.instanceMatrix.needsUpdate=true;
      previous=mesh;
    }
  }
  update();
  k.tick((_t,dt)=>{
    if(!state.reduced)clock.value+=dt;
    update();
  });
}
