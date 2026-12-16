// One instanced draw for the whole trail. Each camera-facing disc shades a
// sphere analytically, so bubbles stay round even looking down from the steps.
export function bubbleTrail({THREE:T,scene,tick,state}){
  const capacity=300;
  const geometry=new T.InstancedBufferGeometry();
  // One big guide, one halfway to the next guide, two smaller bubbles
  // and four flecks of fizz. Their local z selects the bubble in the group.
  const vertices=[], indices=[], bubblesPerStep=8;
  for(let j=0;j<bubblesPerStep;j++){
    vertices.push(-1,-1,j, 1,-1,j, 1,1,j, -1,1,j);
    const v=j*4;
    indices.push(v,v+1,v+2, v,v+2,v+3);
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setIndex(indices);
  const anchors=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4);
  anchors.setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('anchor',anchors);
  const spans=new T.InstancedBufferAttribute(new Float32Array(capacity*3),3);
  spans.setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('span',spans);
  geometry.instanceCount=0;
  const clock={value:0};
  const material=new T.ShaderMaterial({
    uniforms:{clock},transparent:true,depthWrite:false,
    extensions:{derivatives:true},
    vertexShader:`
      uniform float clock;
      attribute vec4 anchor;
      attribute vec3 span;
      varying vec2 disc;
      varying float strength;
      void main(){
        // Size, shimmer and lateral drift belong to the paving stone, not its
        // index in the route. They stay stable as the walk consumes waypoints.
        float seed=fract(dot(anchor.xz,vec2(.618034,.414214)));
        float child=position.z;
        float phase=fract(seed*7.39+child*.618034);
        float variation=fract(seed*13.13+child*child*.2357+child*.73);
        float angle=phase*6.283185;
        // w counts remaining waypoints, including when the route replans.
        bool finish=anchor.w==1.;
        float lift=.5+.5*sin(clock*(1.06+1.14*variation)+angle);
        float radius=finish?.41:.093+.095*seed;
        vec3 center=anchor.xyz;
        center.y+=finish?1.11+.095*lift:.225+.095*lift+.028*cos(angle);
        float alpha=1.;
        vec2 lateral=vec2(-span.z,span.x);
        if(!finish)center.xz+=lateral*(.09*sin(angle+clock*(.7+.6*seed)));
        if(child>0.){
          // Offset each stream along the paving, including on sloping bridges.
          // Slow, larger bubbles hold the line while the smaller ones rise.
          bool middle=child==1.;
          bool fine=child>=4.;
          float gap=middle?.46+.12*seed:fract(phase*.6+child*.43);
          float side=mod(child,2.)<1.?-1.:1.;
          float rate=middle ? .17+.08*variation : (fine ? .53+.43*variation : .27+.21*variation);
          float age=fract(clock*rate+phase);
          float drift=sin(angle+age*6.283185);
          float width=middle ? .145 : (fine ? .23 : .18);
          float offset=side*(width*(.60+variation)+.11*age)+.067*drift;
          center=anchor.xyz+span*gap;
          center.xz+=lateral*offset;
          center.y+=middle?.14+.18*lift:.095+age*(fine?.57+.46*phase:.36+.28*phase);
          radius=middle ? .060+.046*variation : (fine ? .015+.016*variation : .034+.026*variation);
          if(finish){
            center.y+=.39+.72*age;
            center.xz+=vec2(cos(angle),sin(angle))*(.37+.22*age);
          }
          if(!middle){
            alpha=smoothstep(0.,.13,age)*(1.-smoothstep(.70,1.,age));
            radius*=.53+.47*alpha;
          }
        }
        vec4 view=modelViewMatrix*vec4(center,1.);
        float d=length(view.xyz);
        // Fade out tiny, subpixel specks before they shimmer at a distance.
        if(child>=2.){
          float reach=child>=4.?10.:15.;
          alpha*=1.-smoothstep(reach*.6,reach,d);
          if(child>=4.)alpha*=1.32;
          radius*=step(.01,alpha);
        }
        // Keep the route readable where successive points converge.
        float horizon=smoothstep(4.,12.,d)*(1.-smoothstep(.18,.65,abs(view.y)/max(d,.01)));
        if(finish && child==0.){
          // Bring the last bubble up to eye level and cap its apparent
          // diameter as the camera crosses the destination.
          view.xyz=mix(vec3(0.,0.,-1.),view.xyz,smoothstep(.76,2.4,d));
          float lens=max(projectionMatrix[0][0],projectionMatrix[1][1]);
          radius=min(radius,.18*max(0.,-view.z)/lens);
          strength=1.;
        }else{
          radius*=1.-.49*horizon;
          strength=alpha*smoothstep(.76,1.83,d)*(1.-.38*horizon);
        }
        disc=position.xy;
        view.xy+=disc*radius;
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`
      varying vec2 disc;
      varying float strength;
      void main(){
        float r=length(disc);
        float aa=clamp(fwidth(r),.008,.25);
        float edge=1.-smoothstep(1.-aa,1.,r);
        if(edge*strength<.01)discard;
        vec3 n=vec3(disc,sqrt(max(0.,1.-r*r)));
        float rim=smoothstep(.5,.97,r);
        float lip=smoothstep(.895,.98,r);
        float glint=(1.-smoothstep(.01,.064,abs(r-.81)))*
          smoothstep(.58,.79,dot(disc,vec2(-.74,.68)));
        float sheen=dot(n,vec3(-.48,.62,.62));
        float gleam=smoothstep(.958,.997,sheen);
        float star=1.-smoothstep(.046,.12,distance(disc,vec2(-.18,.72)));
        float arc=smoothstep(.52,.84,dot(disc,vec2(.46,-.89)))*(1.-lip);
        vec3 col=mix(vec3(.58,1.,.66),vec3(.33,.87,.46),rim);
        col=mix(col,vec3(.81,1.,.81),smoothstep(.16,.94,n.y));
        col=mix(col,vec3(.93,1.,.62),arc);
        col=mix(col,vec3(.76,1.,.90),.93*lip);
        col=mix(col,vec3(.97,1.,.96),max(max(gleam,star),glint*.95));
        float alpha=.31+.51*rim+.18*max(n.y,0.)+.78*gleam+star+.35*arc+.54*glint;
        gl_FragColor=vec4(col,min(1.,edge*strength*min(1.,alpha)));
      }`
  });
  const bubbles=new T.Mesh(geometry,material);
  bubbles.name='Bubble trail';
  bubbles.frustumCulled=false;
  bubbles.visible=false;
  scene.add(bubbles);
  tick(t=>{clock.value=t});
  return route=>{
    const count=Math.min(route.length,capacity);
    for(let i=0;i<count;i++){
      const {x,y,z}=route[i];
      const next=route[i+1]||route[i];
      anchors.setXYZW(i,x,y,z,route.length-i);
      spans.setXYZ(i,next.x-x,next.y-y,next.z-z);
    }
    // In Quiet mode keep one steady guide per step, without the surrounding fizz.
    geometry.setDrawRange(0,state.quiet?6:indices.length);
    geometry.instanceCount=count;
    bubbles.visible=count>0;
    anchors.needsUpdate=spans.needsUpdate=true;
  };
}

// The finish crosses the camera's near plane. Complete the pop in screen
// space so the last turn, a nearby wall or a new lesson cannot hide it.
export function arrivalBubble(root,state,audio){
  const orb=root.firstElementChild;
  function clear(){
    if(root.hidden)return;
    for(const animation of root.getAnimations({subtree:true}))animation.cancel();
    root.hidden=true;
    root.classList.remove('burst');
    root.replaceChildren(orb);
  }
  document.addEventListener('visibilitychange',clear);
  window.addEventListener('pagehide',clear);

  function burst(){
    if(document.hidden||root.hidden)return clear();
    root.classList.add('burst');
    audio.pop();
    if(state.reduced){
      orb.animate([{opacity:.85},{opacity:0}],150).onfinish=clear;
      return;
    }
    orb.animate([{transform:'scale(1.04)'},{transform:'scale(1.55)',opacity:0}],
      {duration:210,easing:'ease-out',fill:'forwards'});
    // Vary the throw, size and height of the fizz. The final drops fall
    // slightly before fading, leaving the surrounding controls usable.
    const size=root.offsetWidth;
    for(let i=0;i<14;i++){
      const a=i*2.4, length=size*(.74+.16*(i%4));
      const x=Math.cos(a)*length,y=Math.sin(a)*length;
      const bit=document.createElement('i');
      bit.className=i%4===0?'spark':'drop';
      bit.style.width=(6+i%5*2.4)+'%';
      root.append(bit);
      const pos=(t,fall,scale)=>'translate(-50%,-50%) translate('+x*t+'px,'+(y*t+size*fall)+'px) scale('+scale+')';
      bit.animate([
        {transform:pos(.36,0,.48)},
        {transform:pos(.83,-.09,1),opacity:1,offset:.43},
        {transform:pos(1,.16,.28),opacity:0}
      ],{duration:355+(i%5)*45,fill:'forwards'});
    }
    root.animate([{opacity:1},{opacity:0}],{delay:480,duration:80}).onfinish=clear;
  }
  return ()=>{
    clear();
    if(document.hidden)return;
    // A guided stop may open its observation panel on this same frame.
    requestAnimationFrame(()=>{
      if(root.hidden)return;
      const panel=document.querySelector('#walks.live[open]')?.getBoundingClientRect();
      const side=innerWidth>760||innerWidth>innerHeight;
      root.style.left=(panel&&side?panel.left:innerWidth)/2+'px';
      root.style.top=(panel&&!side?panel.top:innerHeight)/2+'px';
    });
    root.hidden=false;
    const swell=state.reduced?[{opacity:.75},{opacity:1}]:[
      {transform:'scale(.7)'},{transform:'scale(1.06,.98)',offset:.7},{transform:'scale(1.04)'}
    ];
    orb.animate(swell,{duration:state.reduced?110:205,easing:'ease-out'}).onfinish=burst;
  };
}
