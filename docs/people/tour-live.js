import * as T from 'three';

// The museum uses classic scripts. Load their factories once, but allocate
// a separate full-detail wardrobe, body and animation state in each panel.
const scripts = new Map();
function classic(path) {
  if (!scripts.has(path)) scripts.set(path, new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = new URL(path, import.meta.url);
    script.onload = () => resolve();
    script.onerror = () => {
      scripts.delete(path);
      script.remove();
      reject(new Error('Unable to load ' + path));
    };
    document.head.appendChild(script);
  }));
  return scripts.get(path);
}

async function visitor(id, signal, upgraded) {
  await Promise.all([classic('../tour-people.js'), classic('../isg/visitors.js')]);
  if (signal?.aborted) return new T.Group();
  const {rig, mesh, spec} = window.visitorPortrait(T, id, upgraded);
  mesh.rotation.y = -.24;
  mesh.userData.action = spec.reader ? 'Walk and read the guide' : 'Walk and study the art';
  mesh.userData.animate = (seconds) => {
    // Walk four strides on the spot, using the pause and ease durations
    // of the room paths. No world translation or turn at the end of the path.
    const timing = spec.studioTiming;
    const {ramp, pause, walk} = timing || {ramp:.28, pause:3.33, walk:4.96};
    const t = seconds % (walk + pause);
    const swing = T.MathUtils.clamp(Math.min(t, walk - t) / ramp, 0, 1);
    const progress = Math.max(0, t - walk) / pause;
    const studyArt = timing ? timing.focus(progress) : Math.sin(Math.PI * Math.max(0, t - walk) / pause);
    // Integrate the two speed ramps. Four complete strides land on the
    // planted foot, so the traveler cannot skip ahead during a longer pause.
    const distance = t < ramp ? t*t/(2*ramp) : t < walk-ramp ? t-ramp/2 :
      walk-ramp-Math.max(0,walk-t)**2/(2*ramp);
    const phase = timing ? 4*distance/(walk-ramp) : t/1.24;
    rig.pose(seconds + id * 3.15 + .81, swing, phase, {studyArt,progress,stride:phase});
    const {position, normal} = mesh.geometry.attributes;
    position.needsUpdate = normal.needsUpdate = true;
  };
  mesh.userData.animate(0);
  return mesh;
}

// Each callback owns a private copy of the inline estate model builders.
// The frame is needed only during loading. Its renderless entry point does
// not create a GL renderer, add input handlers or start a frame loop.
function estate(signal) {
  return new Promise((resolve, reject) => {
    const frame = document.createElement('iframe');
    const abort = () => {
      frame.remove();
      resolve(null);
    };
    if (signal?.aborted) return abort();
    signal?.addEventListener('abort', abort, {once:true});
    frame.hidden = true;
    frame.src = new URL('../astra/index.html#people', import.meta.url);
    frame.onload = () => {
      signal?.removeEventListener('abort', abort);
      try {
        const pose = frame.contentWindow.astraPose;
        if (!pose) throw new Error('Astra model builder unavailable');
        resolve(pose);
      } catch (error) {
        reject(error);
      } finally {
        frame.remove();
      }
    };
    document.body.appendChild(frame);
  });
}

const cast = {
  sippy: ['guide', 0, 'Greet and change expression'],
  roma: ['guide', 1, 'Greet and change expression'],
  hummin: ['guide', 2, 'Wave and change display'],
  astra01: ['picker', 1, 'Pick a grape cluster'],
  astra02: ['carrier', 1, 'Carry a tray of grapes'],
  astra03: ['press', 2, 'Turn the press lever'],
  astra04: ['near', 1, 'Walk the near path'],
  astra05: ['far', 1, 'Walk the far path'],
  astra06: ['pour', 5, 'Pour a tasting glass'],
  astra07: ['walk', 3, 'Walk the fermentation hall'],
  astra08: ['stir', 3, 'Stir with the paddle'],
  astra09: ['walk', 4, 'Walk the barrel cellar'],
  astra10: ['sampler', 4, 'Draw a barrel sample'],
  astra11: ['dog', 0, 'Walk and follow a scent'],
  astra12: ['bird', 0, 'Bank, flap and glide'],
  astra13: ['butterfly', 0, 'Hover and beat wings']
};

const linear = Array.from({length:256}, (_,i) => T.ColorManagement.toWorkingColorSpace(
  new T.Color().setScalar(i/255), T.SRGBColorSpace
).r);

// Astra packs colour as four bytes in the last float of each 7-float vertex.
// Reuse the dynamic GPU buffers; counts vary with blinks and flowing liquid.
// The last byte identifies the actual surface, even when skin and a sleeve
// have similar pigments. Props and glass keep their own authored colours.
const fabrics = new Float32Array(256).fill(9);
for (const [id, type] of [[1,0],[2,1],[17,1],[15,2],[3,3],[10,4],[11,5],[22,5],[25,5],[4,11],[6,5],[26,4]]) fabrics[id] = type;

function update(node, packet, dynamic, labeled) {
  const data = packet.v;
  const count = data.length / 7;
  const bytes = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
  let geo = node.geometry;
  if (!geo.attributes.position || geo.attributes.position.count < count) {
    geo.dispose();
    node.geometry = geo = new T.BufferGeometry();
    const size = dynamic ? Math.ceil(count * 1.25) : count;
    for (const key of ['position','normal','color']) {
      const attribute = new T.BufferAttribute(new Float32Array(size * 3), 3);
      if (dynamic) attribute.setUsage(T.DynamicDrawUsage);
      geo.setAttribute(key, attribute);
    }
  }
  if (labeled && !geo.attributes.astraSurface) {
    const label = new T.BufferAttribute(new Float32Array(geo.attributes.position.count), 1);
    if (dynamic) label.setUsage(T.DynamicDrawUsage);
    geo.setAttribute('astraSurface', label);
  }
  const {position, normal, color, astraSurface} = geo.attributes;
  for (let i = 0, k = 0; i < count; i++, k += 7) {
    position.setXYZ(i, data[k], data[k+1], data[k+2]);
    normal.setXYZ(i, data[k+3], data[k+4], data[k+5]);
    const b = 4 * (k+6);
    if (astraSurface) astraSurface.setX(i, fabrics[bytes[b+3]]);
    color.setXYZ(i, linear[bytes[b]], linear[bytes[b+1]], linear[bytes[b+2]]);
  }
  if (astraSurface) astraSurface.needsUpdate = true;
  position.needsUpdate = normal.needsUpdate = color.needsUpdate = true;
  geo.setDrawRange(0, count);
  geo.clearGroups();
  geo.addGroup(0, packet.opaque, 0);
  if (count > packet.opaque) geo.addGroup(packet.opaque, count - packet.opaque, 1);
  // Let the viewer frame only live vertices, excluding spare buffer space.
  if (!geo.boundingBox) geo.boundingBox = new T.Box3().setFromArray(position.array.subarray(0, count * 3));
}

// Interpolate positions, normals and authored pigment in linear space.
// The source packets and their material IDs are immutable. Each pose is
// reconstructed from its endpoints, including after a backwards seek.
function facialPose(node,part,labeled) {
  const {mesh,next,blend}=part;
  if (node.userData.pose===mesh && node.userData.mix===blend && node.userData.next===next) return;
  Object.assign(node.userData,{pose:mesh,mix:blend,next});
  update(node,mesh,true,labeled);
  if (!blend || next===mesh) return;
  if (mesh.v.length!==next.v.length) throw Error('Portrait keyframes have different vertex counts');
  const {position,normal,color}=node.geometry.attributes;
  const data=next.v, bytes=new Uint8Array(data.buffer,data.byteOffset,data.byteLength);
  for (let i=0,k=0;k<data.length;k+=7,i+=3) for(let j=0;j<3;j++){
    const a=i+j;
    position.array[a]+=blend*(data[k+j]-position.array[a]);
    normal.array[a]+=blend*(data[k+j+3]-normal.array[a]);
    color.array[a]+=blend*(linear[bytes[(k+6)*4+j]]-color.array[a]);
  }
}

// Blend across the sleeve folds and rotate the lower arm, cuff, jewelry
// and fingers from the same bind pose on every tick. The other hand stays
// hooked in the pocket. Cache only the moving sleeve, never the entire body.
function guideElbow(node, roma, palm) {
  const {position,normal} = node.geometry.attributes;
  const rest = position.array.slice(), normals = normal.array.slice();
  // Graded coordinates after tailorGuide(). Pronation runs along the
  // forearm, through the cuff, rather than twisting a joint at the watch.
  const pivot=new T.Vector3(roma?.208:.227,roma?1.112:1.135,-.012);
  const wrist=new T.Vector3(roma?.229:.228,roma?.913:.911,roma?.090:.060);
  const axis=pivot.clone().sub(wrist).normalize();
  const smooth=T.MathUtils.smoothstep;
  const weights=[], masks=new Map();
  // The fingers, nails and thumb share matching endpoint topologies.
  // Interpolate them in hand space before rotating the forearm.
  if(palm.v.length!==7*position.count) throw Error('Mismatched gesture poses');
  const spread=new Float32Array(rest.length),deltaNormal=new Float32Array(rest.length);
  for(let i=0;i<position.count;i++){
    const y=rest[i*3+1];
    if(y>=pivot.y+.066)continue;
    for(let j=0;j<3;j++){
      spread[3*i+j]=palm.v[7*i+j]-rest[i*3+j];
      deltaNormal[3*i+j]=palm.v[7*i+j+3]-normals[i*3+j];
    }
    // Reuse transforms for adjacent rows and duplicated mesh vertices.
    const row=Math.round(y*1000);
    if(!masks.has(row)){
      const mask={
        elbow:1-smooth(y,pivot.y-.066,pivot.y+.066),
        roll:1-smooth(y,wrist.y+.042,pivot.y-.04),
        hand:1-smooth(y,wrist.y-.032,wrist.y+.002),
        matrix:new T.Matrix4(), vertices:[]
      };
      masks.set(row,mask);
      weights.push(mask);
    }
    masks.get(row).vertices.push(i*3);
  }
  const fromWrist=new T.Matrix4().makeTranslation(-wrist.x,-wrist.y,-wrist.z);
  const forearm=new T.Matrix4().makeTranslation(wrist.x-pivot.x,wrist.y-pivot.y,wrist.z-pivot.z);
  const spin=new T.Matrix4(), pitch=new T.Matrix4(), fan=new T.Matrix4(), flex=new T.Matrix4();
  position.setUsage(T.DynamicDrawUsage);
  normal.setUsage(T.DynamicDrawUsage);
  return ({bend,turn,wrist:extension,sweep,open}) => {
    for(const {elbow,roll,hand,matrix,vertices} of weights){
      matrix.makeTranslation(pivot)
        .multiply(flex.makeRotationX(-bend*elbow))
        .multiply(forearm)
        .multiply(spin.makeRotationAxis(axis,turn*roll))
        .multiply(pitch.makeRotationX(-extension*hand))
        .multiply(fan.makeRotationZ(sweep*hand))
        .multiply(fromWrist);
      const m=matrix.elements;
      for(const k of vertices){
        const x=rest[k]+spread[k]*open,y=rest[k+1]+spread[k+1]*open,z=rest[k+2]+spread[k+2]*open;
        const a=normals[k]+deltaNormal[k]*open,b=normals[k+1]+deltaNormal[k+1]*open,c=normals[k+2]+deltaNormal[k+2]*open;
        for(let j=0;j<3;j++){
          position.array[k+j]=x*m[j]+y*m[j+4]+z*m[j+8]+m[j+12];
          normal.array[k+j]=a*m[j]+b*m[j+4]+c*m[j+8];
        }
      }
    }
    position.needsUpdate=normal.needsUpdate=true;
  };
}

async function astra(key, signal, upgraded) {
  const [name, station, action] = cast[key];
  const pose = await estate(signal);
  if (!pose || signal?.aborted) return new T.Group();
  const root = new T.Group();
  const guide = name === 'guide';
  const labeled = upgraded && (guide || station !== 0);
  let portrait;
  if (upgraded && !guide && station !== 0) {
    const [, {estatePortrait}] = await Promise.all([
      classic('../tour-people.js'), import('../upgrades/portrait.js')
    ]);
    portrait = estatePortrait(TourPeople.createPortrait, key);
    root.add(portrait.mesh,portrait.grip);
  }
  const material = new T.MeshStandardMaterial({vertexColors:true, roughness:.78, side:T.DoubleSide});
  const glass = material.clone();
  glass.transparent = true;
  glass.opacity = .25;
  glass.depthWrite = false;
  const materials = [material, glass];
  // The guides use static local meshes with animated transforms. Cache each
  // surface (including blink states) only once per part, keeping both hoops.
  const partsByIndex = [];
  root.rotation.y = name === 'dog' ? -.95 : name === 'bird' ? -.61 : -.28;
  root.userData.action = action;
  root.userData.animate = seconds => {
    const parts = pose(name, station, seconds, upgraded, portrait?.socket);
    if (portrait) portrait.pose(seconds,parts[0].m);
    if (guide) for (const child of root.children) child.visible = false;
    for (const [index, part] of parts.entries()) {
      const cache = partsByIndex[index] ??= new Map();
      const id = part.next ? part.part : guide ? part.mesh : index;
      let node = cache.get(id);
      if (!node) {
        // Roma's two earrings share the same mesh data and different poses.
        node = new T.Mesh(new T.BufferGeometry(), materials);
        if (['glove','thumb','finger'].includes(part.part)) node.name = 'Raised glove';
        node.frustumCulled = node.matrixAutoUpdate = false;
        root.add(node);
        cache.set(id, node);
        if (!part.next) update(node, part.mesh, !guide, labeled);
        if (upgraded && part.part === 'gesture') node.userData.bend = guideElbow(node, station===1, part.palm);
      } else if (!guide) update(node, part.mesh, true, labeled);
      if (part.next) facialPose(node,part,labeled);
      if (node.userData.bend) node.userData.bend(part);
      node.visible = true;
      node.matrix.fromArray(part.m);
      node.matrixWorldNeedsUpdate = true;
    }
  };
  root.userData.animate(0);
  // Reserve space for full wing extension and the low sniff pose. A single
  // initial frame can otherwise crop the next wingbeat on a wider canvas.
  const node = root.children[0];
  if (name === 'butterfly' || name === 'bird') {
    const c = new T.Vector3().applyMatrix4(node.matrix.clone().invert());
    const span = name === 'butterfly' ? .092 : .35;
    node.geometry.boundingBox.setFromCenterAndSize(c, new T.Vector3(span, span, span / 2));
  } else if (name === 'dog') {
    node.geometry.boundingBox.expandByScalar(.055);
  }
  return root;
}

export async function tourModel(row, signal, upgraded = false) {
  const key = row.image.split('/').pop().replace(/^tours-|\.webp$/g,'');
  return row.tab === 'ISG' ? visitor(Number(key.slice(3)) - 1, signal, upgraded) : astra(key, signal, upgraded);
}
