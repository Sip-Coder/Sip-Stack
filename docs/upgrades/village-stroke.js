import * as T from 'three';

const {sin,cos,PI}=Math;
const ease=T.MathUtils.smoothstep;
// All dimensions are in the cutter's frame, before viewport normalisation.
const pin=.444, waterline=.076, platform=.215, toeStop=.359;
const support=x=>x>.15 && x<toeStop ? platform : NaN;

function fitting(parent,name,geometry,material,x=0,y=0,z=0) {
  const part=new T.Mesh(geometry,material);
  part.position.set(x,y,z);
  part.name=name;
  parent.add(part);
  return part;
}

// The cutaway boat has open edges at the stems. At the low working
// camera the deck used to show through the gaps between painted strakes.
// Share the edge elevation and close the ends on this study's clone.
function fitShell(boat,oak) {
  const hull=boat.getObjectByName('Painted planking');
  const g=hull.geometry=hull.geometry.clone();
  const {position:p,uv}=g.attributes;
  for(let i=0;i<p.count;i++){
    const z=p.getZ(i),s=Math.sign(z),k=uv.getY(i);
    // Each upper lip overhangs the lower edge of the next plank by 4 mm.
    const d=Math.abs(z)-.004*k;
    const keel=p.getY(i)-.132*(Math.abs(p.getX(i))/1.1)**3;
    p.setZ(i,(Math.abs(keel-.087)<1e-5 || keel<-.114)?0:s*d);
  }
  g.computeVertexNormals();
  for(const sign of [-1,1]){
    const stem=fitting(boat,'Oak stem',new T.CylinderGeometry(.017,.012,.492,16),oak,
      sign*1.097,.263,0);
    stem.scale.x=.72;
  }
}

function hardware(boat,targets) {
  const bronze=new T.MeshStandardMaterial({color:0xb48347,metalness:.73,roughness:.39});
  const shoe=new T.MeshStandardMaterial({color:0x553522,roughness:.66});
  shoe.userData.surfaceDetail={kind:'leather'};
  const oak=new T.MeshStandardMaterial({color:0x805638,roughness:.58});
  fitShell(boat,oak);
  fitting(boat,'Foot stretcher',new T.BoxGeometry(.19,.011,.31),oak,.27,platform-.0055);
  fitting(boat,'Toe board',new T.BoxGeometry(.017,.046,.31),oak,toeStop+.0085,platform+.017);
  for(const s of [-1,1]) {
    fitting(boat,'Heel pad',new T.BoxGeometry(.011,.019,.09),shoe,.1926,platform+.009,s*.063);
    fitting(boat,'Stretcher rivet',new T.CylinderGeometry(.004,.004,.002,12),bronze,.365,platform+.04,s*.136);
  }
  // Recess the pair of wooden blocks under the moving looms. The three
  // thwarts and these blocks share a batched, cached geometry with People.
  const hull=boat.getObjectByName('Painted planking').parent;
  for(const part of hull.children) {
    const p=part.geometry.attributes.position;
    for(let i=0;i<p.count;i++) {
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      // Shape each rectangular floorboard end to the beam at that
      // station. Keep the seat and foot platform at their original height.
      const deck=Math.abs(x/.103-Math.round(x/.103));
      if(part.name!=='Painted planking' && y>.177 && y<.284 && Math.abs(deck-.5)<.0001) {
        const beam=.321*(1-(Math.abs(x)/1.1)**1.78);
        if(Math.abs(z)>beam) {
          if(part.geometry.attributes.position===p)part.geometry=part.geometry.clone();
          part.geometry.attributes.position.setZ(i,Math.sign(z)*beam);
        }
        continue;
      }
      if(Math.abs(Math.abs(y-.39)-.0305)>.00001 || Math.abs(x+.025)>.028 || Math.abs(Math.abs(z)-.402)>.03) continue;
      if(part.geometry.attributes.position===p) part.geometry=part.geometry.clone();
      part.geometry.attributes.position.setXYZ(i,x+.016,y>.39?.386:y,z+.017*Math.sign(z));
    }
    if(part.geometry.attributes.position!==p) {
      part.geometry.computeBoundingBox();
      part.geometry.computeBoundingSphere();
    }
  }
  for(const grip of targets) {
    const pivot=grip.parent;
    const {x,z}=pivot.position.set(-.009,pin,Math.sign(pivot.position.z)*.419);
    fitting(boat,'Rowlock socket',new T.CylinderGeometry(.017,.025,.009,24),bronze,x,.3905,z);
    fitting(boat,'Rowlock pin',new T.CylinderGeometry(.008,.011,.031,20),bronze,x,.4075,z);
    // The rotating bronze eye surrounds a leather sleeve coaxial with the
    // shaft. Only the wood turns inside this bearing when the blades feather.
    fitting(pivot,'Rowlock eye',new T.TorusGeometry(.026,.005,10,32),bronze);
    const sleeve=fitting(pivot,'Oar leather',new T.CylinderGeometry(.021,.021,.062,32),shoe);
    sleeve.rotation.x=PI/2;
  }
}

// Vertex height in cutter coordinates also controls the submerged finish.
// Hide the underwater end from above the river, even at a grazing angle
// where a finite patch of water would otherwise expose it beyond its edge.
function wetWood(grip) {
  const pivot=grip.parent,blade=pivot.children[0];
  const plane=new T.Vector4(),up=new T.Vector3(),inverse=new T.Quaternion();
  const wood=blade.material=blade.material.clone();
  wood.customProgramCacheKey=()=> 'village-oar';
  wood.onBeforeCompile=shader=>{
    shader.uniforms.waterPlane={value:plane};
    shader.vertexShader='uniform vec4 waterPlane; varying vec4 oar;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',`#include <begin_vertex>
      float facing=step(0.,(normalMatrix*waterPlane.xyz).z);
      oar=vec4(position,mix(1.,dot(waterPlane,vec4(position,1.)),facing));`
    );
    shader.fragmentShader='varying vec4 oar;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
      if(oar.w<-.009) discard;
      float woodAge=sin(780.*oar.x+30.*oar.y+1.3*sin(24.*oar.z))*.071+
        .056*sin(190.*oar.x+39.*oar.y+1.7*sin(12.*oar.z));
      diffuseColor.rgb*=1.+woodAge;
      diffuseColor.rgb=mix(vec3(.026,.124,.129),diffuseColor.rgb,smoothstep(-.008,.022,oar.w));`
    ).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      roughnessFactor*=1.-.41*smoothstep(.78,1.,abs(oar.z));`);
  };
  return (attitude,offset)=>{
    inverse.setFromEuler(attitude).multiply(pivot.quaternion).multiply(blade.quaternion).invert();
    up.set(0,1,0).applyQuaternion(inverse);
    plane.set(up.x,up.y,up.z*pivot.scale.z,offset);
  };
}

// A short surface under the boat, with ripples emitted from the actual
// waterline of each moving blade. Resample the last second analytically so
// pause, single-frame stepping and low frame rates all show the same wake.
function river(boat) {
  const wakes=Array.from({length:12},()=>new T.Vector4());
  const uniforms={seconds:{value:0},wakes:{value:wakes}};
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`
      uniform float seconds;
      uniform vec4 wakes[12];
      varying vec3 river;
      varying float crest;
      void main(){
        vec2 p=position.xz;
        float t=seconds;
        float h=.0024*sin(12.*p.x+9.*p.y-2.9*t)+.002*sin(21.*p.y-17.*p.x+4.1*t);
        crest=0.;
        for(int i=0;i<12;i++) {
          vec4 wake=wakes[i];
          float radius=wake.z;
          float d=length(p-wake.xy)-radius;
          float width=.024+.063*radius;
          float wave=wake.w*exp(-d*d/(width*width));
          h+=.016*wave*cos(54.*d);
          crest+=wave;
        }
        river=vec3(p.x,h,p.y);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(river,1.);
      }`,
    fragmentShader:`
      varying vec3 river;
      varying float crest;
      uniform float seconds;
      void main(){
        vec2 p=river.xz;
        float t=seconds;
        vec3 n=normalize(cross(dFdx(river),dFdy(river)));
        float bend=sin(11.*p.y+3.*p.x+1.5*t)+.78*sin(23.*p.x-9.*p.y-1.7*t);
        float grain=sin(42.*p.x+17.*p.y-4.*t+2.*sin(37.*p.y-3.*t+bend));
        grain+=.61*sin(79.*p.y-24.*p.x-6.*t+3.*sin(32.*p.x+2.*t-bend));
        float ripple=.5+.5*sin(23.*p.y+43.*river.y+grain);
        float edge=length(p/vec2(1.52,1.9));
        float shade=smoothstep(.03,.6,abs(p.y)+.33*p.x*p.x);
        vec3 tint=mix(vec3(.009,.043,.052),vec3(.046,.177,.181),shade);
        float glint=abs(dot(n,normalize(vec3(.35,.84,.11))))+.045*grain+.03*bend;
        tint+=vec3(.22,.35,.38)*(.066*ripple+.36*smoothstep(.96,1.10,glint));
        tint+=vec3(.72,.90,.87)*smoothstep(.42,1.55,crest+.21*grain);
        float opacity=(1.-smoothstep(.70,1.,edge))*(.87+.12*crest);
        gl_FragColor=vec4(tint,min(opacity,.97));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const plane=new T.PlaneGeometry(3.04,3.8,108,134).rotateX(-PI/2);
  const surface=fitting(boat.parent,'Blade wakes',plane,material,0,waterline*boat.scale.y);
  surface.rotation.y=boat.rotation.y;
  surface.scale.copy(boat.scale);
  return {uniforms,wakes};
}

// The catch happens just as the blades run out of horizontal travel. Square
// before entry, accelerate through the pull and feather only once extracted.
export function scull(worker) {
  const {g,targets,pose}=worker;
  const boat=g.parent;
  const stroke=worker.stroke={};
  hardware(boat,targets);
  // The original model has already planted at t=0. Reset both feet to the
  // new stretcher, then leave pitch and planted-leg IK to the foot solver.
  for(const f of worker.feet) f.hold.x=toeStop-(f.toe.z+.004)*g.scale.y;
  const {uniforms,wakes}=river(boat);
  const varnish=targets.map(wetWood);
  const origin=new T.Vector3(),direction=new T.Vector3();
  const attitude=new T.Euler(),shaft=new T.Euler(0,0,0,'YXZ');
  const tip=targets[0].parent.children[0].geometry.boundingBox.max.z;
  worker.pose=t=>{
    uniforms.seconds.value=t;
    for(let j=0;j<6;j++) {
      const age=j*.194,time=t-age,beat=2*time;
      const phase=beat+.18*sin(beat);
      const velocity=cos(phase),pull=sin(phase);
      const dip=ease(velocity,-.59,.80);
      const incline=.215+.241*dip;
      const square=ease(velocity,-.72,.02);
      // Hull follows the weight shift, independently of the water surface.
      const heave=.0032*sin(beat-.71)+.002*sin(time*2.81);
      attitude.set(.0052*sin(time*1.33),0,.013*sin(phase-.22),'XYZ');
      let pressure=0;
      for(const [i,grip] of targets.entries()) {
        const pivot=grip.parent,s=Math.sign(pivot.position.z);
        // The arms reach farther at the catch than at the finish by the ribs.
        shaft.set(s*incline,s*(.595*pull-.125*pull*pull),0,'YXZ');
        origin.copy(pivot.position).applyEuler(attitude);
        origin.y+=heave;
        direction.set(0,0,s*pivot.scale.z).applyEuler(shaft).applyEuler(attitude);
        const offset=origin.y-waterline;
        const span=-offset/direction.y;
        const immersion=Math.max(0,tip-span);
        const force=ease(immersion,0,.19)*ease(velocity,-.12,.87);
        origin.addScaledVector(direction,Math.min(tip,span));
        wakes[2*j+i].set(origin.x+age*.19,origin.z,.046+.31*age,force*(1.-age)**1.4);
        if(!j) {
          pivot.rotation.copy(shaft);
          pivot.children[0].rotation.z=s*square*PI*.5;
          varnish[i](attitude,offset);
          pressure+=force*.5;
        }
      }
      if(!j) {
        boat.position.y=heave*boat.scale.y;
        boat.rotation.set(attitude.x,-PI/2,attitude.z,'YXZ');
        Object.assign(stroke,{phase,pull,dip,load:pressure});
      }
    }
    pose(t,'row',support);
  };
}
