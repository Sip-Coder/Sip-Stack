import * as T from 'three';

// Model IDs, not collection object numbers. Substrates follow the shipped
// room guides in isg/catalogue.js and the highlights in isg/objects.js.
// Preserve each model's own pigments, including the painted and gilt pieces.
const materials = {
  metal: ['gold','diana','obj005','obj006','obj014','obj019','obj043','obj046','obj053',
    'obj083','obj084','obj085','obj131','obj134','obj139'],
  wood: ['obj007','obj016','obj031','obj042','obj044','obj052','obj054','obj061','obj067',
    'obj068','obj071','obj072','obj074','obj075','obj079','obj100','obj101','obj102','obj103',
    'obj111','obj119','obj120','obj121','obj122','obj123','obj124','obj125','obj126','obj127',
    'obj128','obj132','obj133','obj136','obj137','obj138','obj141','obj142','obj143','obj144',
    'obj145','obj147','obj148'],
  clay: ['obj076','obj078','obj088','obj091','obj093','obj094','obj106','obj112','obj116','obj129','obj140']
};
const plaster=['obj015','obj018','obj105','obj146'];
const gilding=['obj018','obj031','obj042','obj046','obj052','obj054','obj074','obj075','obj079',
  'obj100','obj111','obj122','obj124','obj131','obj132','obj139','obj141','obj142','obj143','obj144','obj145','obj146'];
const polished=['obj000','obj021','obj029','obj038','obj039','obj040','obj041','obj049','obj050','obj082',
  'obj087','obj089','obj090','obj092','obj096','obj098','obj099','obj104','obj108','obj110','obj114',
  'obj117','obj149','obj151','obj152','obj086'];
const glaze=['obj078','obj091','obj116'];

// Centres in the stage's common two-unit frame. Aim Detail at an existing
// relief, face, animal or gesture, rather than empty space between figures.
// A third value adjusts the framing radius for a particularly broad motif.
const studies = {
  stone:[0,.395,.665],gold:[0,.395,.665],diana:[-.075,.12,.47],
  obj000:[0,.024],obj001:[0,.16,.45],obj005:[-.04,.468,.57],obj006:[-.445,.148,.557],
  obj007:[-.025,.32],obj014:[.52,-.066,.521],obj015:[0,.34,.49],obj016:[.167,.054,.592],
  obj018:[-.345,.316,.565],obj019:[-.023,.481,.553],obj042:[-.023,.489,.555],
  obj021:[-.325,-.68,.368],obj073:[-.325,-.68,.368],obj027:[-.416,.17],obj028:[-.103,.065,.49],
  obj029:[-.44,.225,.45],obj031:[-.086,.475,.563],obj032:[-.036,.136,.449],obj035:[-.012,-.122,.45],
  obj088:[-.06,.405,.618],obj128:[-.056,.46,.577],obj043:[0,.209,.50],obj044:[.167,.04,.53],
  obj046:[-.515,.186,.495],obj049:[-.12,-.378,.616],obj052:[0,.026,.415],
  obj053:[-.03,.479,.573],obj067:[-.116,-.386],obj071:[-.091,.344,.698],
  obj090:[-.026,.425,.625],obj096:[-.026,.425,.625],obj099:[-.028,.512,.54],
  obj109:[0,.357,.709],obj113:[0,.31,.52],obj114:[-.13,.51,.472],
  obj072:[0,.265,.485],obj074:[0,.12],obj075:[-.036,.395,.475],obj077:[.59,0],obj078:[.603,0,.454],
  obj082:[-.035,.49,.477],obj087:[0,.47],obj092:[0,.47],obj093:[0,.47],obj098:[-.035,.49,.477],
  obj146:[0,.47],obj083:[.12,.53],obj084:[.05,.495,.557],obj085:[-.1,.38,.48],
  obj097:[.018,.35,.592],obj100:[0,.24],obj122:[0,.4],obj124:[0,.04],obj132:[0,.22],
  obj133:[0,.14],obj136:[0,.23],obj148:[.58,.22],obj104:[0,.304,.47],obj105:[0,.31],
  obj106:[0,.24,.466],obj107:[0,.21],obj108:[0,.304,.47],obj116:[0,.05],
  obj126:[0,.11],obj131:[0,.487,.592],obj143:[0,.27],obj134:[-.54,0,.462],obj137:[0,.50,.513],
  obj138:[.13,.425,.513],obj139:[0,.46],obj149:[.56,0,.458],obj151:[-.06,.537,.475],obj152:[.074,.335],
  obj079:[.073,.5],obj147:[0,.529,.544]
};
for (const id of ['038','039','040','041','117']) studies['obj'+id]=[-.043,.422,.632];
for (const id of ['036','089','094','110','112','130','142','144']) studies['obj'+id]=[0,.535,.441];
for (const id of ['102','123','127']) studies['obj'+id]=[-.084,.44,.423];

// Keep the shared texture / sheen / palette controls. Stone and plaster
// should not look like striped veneer. Vary the mineral grain without
// painting large veins on the work. The metal light is broad enough to
// retain detail in the dark portrait busts and polished bronze animals.
function finish(root,key,medium) {
  const metal=medium==='metal', wood=medium==='wood', clay=medium==='clay';
  const glazed=glaze.includes(key);
  const silver=key==='obj006'||key==='obj131';
  const iron=key==='obj043';
  const chalk=plaster.includes(key);
  const marble=polished.includes(key);
  const material=root.material;
  material.userData.medium=medium;
  material.roughness=metal ? iron?.81:silver?.61:.665 :
    wood?.755:glazed?.462:clay||chalk?.885:marble?.634:.783;
  material.metalness=metal ? iron?.36:silver?.68:.45 : 0;
  const label=metal?5:wood?11:clay?12:9;
  const geo=root.geometry;
  geo.setAttribute('astraSurface',new T.Uint8BufferAttribute(new Uint8Array(geo.attributes.position.count).fill(label),1));
  const finish=new T.Vector3(gilding.includes(key)?1:0,chalk?.043:marble?.071:.105,glazed?.27:metal?.257:.147);
  material.customProgramCacheKey=()=> 'carving-grain-1';
  material.onBeforeCompile=shader=>{
    shader.uniforms.carveFinish={value:finish};
    shader.fragmentShader='uniform vec3 carveFinish;\n'+shader.fragmentShader.replace(
      '#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
      #ifdef LAB_LABELED
        vec2 grainAt=labPoint.xy+vec2(.194,-.626)*labPoint.z;
        float fleck=texture2D(studioTile,grainAt*2.42).b-.5;
        float cloud=texture2D(studioTile,grainAt*.104).b-.5;
        float tooth=carveFinish.y*(fleck+.38*cloud);
        if (labKind==11.) {
          float sliver=texture2D(studioTile,vec2(2.31*grainAt.x+.016*cloud,.12*grainAt.y)).b-.5;
          tooth=.082*sliver+.055*fleck;
        }
        diffuseColor.rgb=labInk*(1.+labDetail*tooth);
        // Retain the existing gilded accents but only where the mesh
        // actually carries a warm yellow pigment. Do not gild the support.
        float gilt=carveFinish.x*smoothstep(.04,.22,labInk.g-labInk.b)
          *smoothstep(.05,.37,labInk.r-labInk.b)*smoothstep(.18,.43,labInk.g);
        metalnessFactor=max(metalnessFactor,.51*gilt);
        roughnessFactor=clamp(roughnessFactor+labGloss*labSatin*.47
          -labGloss*(carveFinish.z*.56+gilt*.114)+.043*labDetail*fleck,.195,.97);
        labSatin=carveFinish.z+.05*gilt;
      #endif`);
  };
}

export function carving(root,row) {
  const geo = root.geometry;
  if (!geo.attributes.normal) geo.computeVertexNormals();
  const {position:p, normal:n, color} = geo.attributes;
  const index = geo.index?.array;
  const sums = new Float32Array(p.count*4);
  const stride = index?.length ?? p.count;
  function edge(a,b) {
    const x = p.getX(b)-p.getX(a), y = p.getY(b)-p.getY(a), z = p.getZ(b)-p.getZ(a);
    const d = Math.hypot(x,y,z);
    if (d < 1e-8) return;
    // Preserve hard facets and tool cuts. Normal smoothing is limited to
    // neighbours on the same side of a ridge.
    const dot=n.getX(a)*n.getX(b)+n.getY(a)*n.getY(b)+n.getZ(a)*n.getZ(b);
    if(dot<.47)return;
    for (let k=0; k<3; ++k) {
      const diff = n.array[b*3+k]-n.array[a*3+k];
      sums[4*a+k] += diff;
      sums[4*b+k] -= diff;
    }
    const bend = ((n.getX(b)-n.getX(a))*x+(n.getY(b)-n.getY(a))*y+(n.getZ(b)-n.getZ(a))*z)/d;
    sums[4*a+3] += bend;
    sums[4*b+3] += bend;
    counts[a]++;
    counts[b]++;
  }
  const counts = new Uint16Array(p.count);
  for (let i=0; i<stride; i+=3) {
    const a=index?.[i]??i, b=index?.[i+1]??i+1, c=index?.[i+2]??i+2;
    edge(a,b); edge(b,c); edge(c,a);
  }
  for (let i=0; i<p.count; i++) {
    if (!counts[i]) continue;
    const scale = 1/counts[i];
    const curvature = Math.tanh(sums[i*4+3]*scale*3);
    const value = 1 + (curvature<0 ? .30 : .12)*curvature;
    for (let k=0; k<3; k++) {
      n.array[i*3+k] += .22*sums[i*4+k]*scale;
      color.array[i*3+k] *= value;
    }
  }
  geo.normalizeNormals();
  const key=row.image.split('/').pop().replace(/^tours-|\.webp$/g,'');
  const medium=Object.keys(materials).find(type=>materials[type].includes(key)) || 'stone';
  finish(root,key,medium);
  root.userData.carvingFocus=studies[key] || [0,.554,.432];
}
