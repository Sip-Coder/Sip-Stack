"""Measure jaw motion and lip perimeter against both moving face surfaces."""
import argparse
import os
from playwright.sync_api import sync_playwright

# Intersect the actual cheek triangles with the mouth plane and three
# sagittal stations. Stay lateral to the chin pad so the near-side
# mandibular edge is not hidden by the centre of the rounded chin.
def contours(page):
    return page.evaluate("""async()=>{
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const {TourPeople}=await import('../campus/people.js?v=carry1');
      const heads=new WeakMap();
      for(const key of ['createCrew','createVisitor','fromMesh']){
        const build=TourPeople[key];
        TourPeople[key]=(...args)=>{
          const spec=key==='fromMesh'?args[0].spec:args[0];
          const pose=spec?.studioPose;
          if(!pose)return build(...args);
          let mesh;
          spec.studioPose=(m,...args)=>{mesh=m;return pose(m,...args)};
          const rig=build(...args);
          heads.set(rig.positions,()=>mesh);
          return rig;
        };
      }
      const result=[];
      for(const i of [0,1,3,4,274,307,308,27,33,39,40]){
        const row=cast[i], root=await revision(row,new AbortController().signal);
        try{
          const uni=row.tab==='Uni',guide=row.tab==='Astra';
          const face=(uni?root.getObjectByName('Mouth lining').parent:
            guide?root.getObjectByName('Guide expression'):i===0?root.getObjectByName('sippy-face-sculpt'):
            i===1?root.getObjectsByProperty('name','Roma face and band').find(o=>o.material.metalness<.1):
            root.getObjectByName('Facial contours'));
          const g=face.geometry;
          const m=uni?heads.get(g.attributes.position.array)():null;
          const p=uni?m.V:g.attributes.position.array;
          const tris=uni?m.indices:guide?null:g.index.array;
          const count=uni?72*60*6:guide?56*360:i===1?72*46*6*4:tris.length;
          const scale=uni?10:1000;
          const xyz=k=>[p[3*k]*scale,(p[3*k+1]-(m?.head||0))*scale,p[3*k+2]*scale];
          const vertices=Array.from({length:count},(_,j)=>xyz(tris?tris[j]:j));
          const mouth=uni?-64:guide?(i===3?-94:-85):i===0?30:i===1?33:73;
          let left=Infinity,right=-Infinity;
          for(let j=0;j<count;j++){
            const a=vertices[j],b=vertices[j%3===2?j-2:j+1];
            if(a[1]===b[1])continue;
            const t=(mouth-a[1])/(b[1]-a[1]);
            if(t>=0&&t<=1){
              const x=a[0]+t*(b[0]-a[0]);
              left=Math.min(left,x);
              right=Math.max(right,x);
            }
          }
          const width=right-left;
          const side=uni?30:guide?70:i<2?26:32;
          function height(z,offset=side){
            let low=Infinity;
            for(let j=0;j<count;j++){
              const a=vertices[j],b=vertices[j%3===2?j-2:j+1];
              if(a[2]===b[2])continue;
              const t=(z-a[2])/(b[2]-a[2]);
              if(t>=0&&t<=1&&Math.abs(a[0]+t*(b[0]-a[0]))>=offset)
                low=Math.min(low,a[1]+t*(b[1]-a[1]));
            }
            return low;
          }
          const arm=guide?56:28, corner=uni?-7:0;
          const rear=height(corner-arm),angle=height(corner),front=height(corner+arm);
          const degrees=180-(Math.atan2(rear-angle,arm)+Math.atan2(front-angle,arm))*180/Math.PI;
          root.updateMatrixWorld(true);
          const T=await import('three'),point=new T.Vector3();
          const frame=(i>200?face.skeleton.bones[face.parent.userData.equipPanels.y]:face).matrixWorld.clone().invert();
          const jawY=vertices.reduce((y,v)=>Math.min(y,v[1]),Infinity);
          const jawZ=vertices.reduce((z,v)=>v[1]<jawY+(guide?22:9)?Math.max(z,v[2]):z,-Infinity);
          const neckY=jawY-(guide?10:4);
          let neckZ=-Infinity;
          // Compare the chin edge and the actual front of the neck
          // immediately below it in the same head-local profile.
          function intersect(a,b){
            const t=(neckY-a[1])/(b[1]-a[1]);
            if(!(t>=0&&t<=1)||Math.abs(a[0]+t*(b[0]-a[0]))>16)return;
            const z=a[2]+t*(b[2]-a[2]);
            // Ignore tools and raised hands beyond the facial envelope.
            if(z<(guide?180:110))neckZ=Math.max(neckZ,z);
          }
          if(uni){
            const index=m.groups.findIndex(g=>g.name==='Neck');
            for(let j=m.groups[index].start;j<m.groups[index+1].start;j++){
              intersect(xyz(m.indices[j]),xyz(m.indices[j%3===2?j-2:j+1]));
            }
          }else root.traverse(n=>{
            if(!n.isMesh||n===face)return;
            if(i<2&&n.name!=='Subcutaneous torso and neck')return;
            if(guide&&n.name)return;
            if(i>200&&n!==face.parent)return;
            const geo=n.geometry,attr=geo.attributes.position;
            const points=[],matrix=frame.clone().multiply(n.matrixWorld);

            for(let j=0;j<attr.count;j++){
              n.getVertexPosition(j,point).applyMatrix4(matrix).multiplyScalar(1000);
              points.push(point.toArray());
            }
            const end=Math.min(geo.drawRange.count,geo.index?.count||attr.count);
            for(let j=0;j<end;j++){
              const k=j%3===2?j-2:j+1;
              const a=points[geo.index?geo.index.getX(j):j],b=points[geo.index?geo.index.getX(k):k];
              intersect(a,b);
            }
          });
          const step=jawZ-neckZ;
          // Orthographic 90° face silhouette. Intersect every surface
          // edge, including the medial pad which can hide a lateral bend.
          // A circumcircle on equal depth chords measures local curvature
          // independently of the much longer arms of the angle check.
          let radius;
          if([0,1,3,4,27,40].includes(i)){
            const unit=guide?2:1;
            radius=Infinity;
            for(let z=-7;z<=13;z++){
              const at=d=>height(d*unit,0)/unit;
              const a=at(z-5),b=at(z),c=at(z+5);
              const twiceArea=5*(a+c-2*b);
              if(twiceArea>0){
                const r=Math.hypot(5,b-a)*Math.hypot(5,c-b)*Math.hypot(10,c-a)/(2*twiceArea);
                radius=Math.min(radius,r);
              }
            }
          }
          result.push({i,name:row.name,width,degrees,step,radius});
          if(guide){
            root.userData.animate(2.45,1/60);
            const {cheekDepth}=await import('../upgrades/guide-portrait.js');
            const pos=g.attributes.position,lookup=cheekDepth(pos);
            let maxError=0,bad=0;
            for(let k=g.drawRange.count-1320;k<g.drawRange.count;k++){
              const x=pos.getX(k),y=pos.getY(k);
              let depth=-Infinity;
              for(let j=0;j<56*360;j+=3){
                const ax=pos.getX(j),ay=pos.getY(j);
                const bx=pos.getX(j+1)-ax,by=pos.getY(j+1)-ay;
                const cx=pos.getX(j+2)-ax,cy=pos.getY(j+2)-ay;
                const d=bx*cy-by*cx;
                if(!d)continue;
                const b=((x-ax)*cy-(y-ay)*cx)/d,c=((y-ay)*bx-(x-ax)*by)/d;
                if(b>=-1e-6&&c>=-1e-6&&b+c<=1.000001)
                  depth=Math.max(depth,(1-b-c)*pos.getZ(j)+b*pos.getZ(j+1)+c*pos.getZ(j+2));
              }
              const err=Math.abs(lookup(x,y)-depth)*1000;
              maxError=Math.max(maxError,err);
              if(err>1)bad++;
            }
            if(!(maxError<.001)||bad)throw Error('Lip contact '+[i,maxError,bad]);
          }
        }finally{dispose(root)}
      }
      return result;
    }""")

# Exact triangle spans from the unmodified studio, in local millimetres.
BASE = {
    0: 94.00646350233727,
    1: 97.73096030246646,
    3: 258.01762619434726,
    4: 250.0686453301274,
    274: 126.603978236162,
    307: 128.4704230333997,
    308: 128.0502023513592,
    27: 125.60424403929979,
    33: 109.78470166814188,
    39: 113.45072826974277,
    40: 102.557163974379,
}

parser = argparse.ArgumentParser()
parser.add_argument('url')
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    for i in range(2):
        print(page.evaluate("""async index=>{
          const T=await import('three')
          const {revision}=await import('../upgrades/revision.js')
          const {model,dispose}=await import('./models.js')
          const signal=new AbortController().signal
          const row=cast[index]
          const original=await model(row,signal)
          const rig=await revision(row,signal)
          const find=m=>m.getObjectByName(index?'face and band':'sippy-head')
          const skin=m=>index?find(m).children.find(n=>n.name==='Roma face and band'&&n.material.metalness<.1)
                          :m.getObjectByName('sippy-face-sculpt')
          const face=skin(rig),p=face.geometry.attributes.position
          const lips=index?[rig.getObjectByName('Roma smile')]:find(rig).children.filter(
            o=>o.geometry?.attributes.position.count===231&&o.morphTargetInfluences?.length===5)
          const result={name:row.name,frames:0,gap:-100,inner:100,chin:0,step:0}
          const check=(ok,label)=>{if(!ok)throw Error(label+' '+JSON.stringify(result))}
          check(lips.length===(index?1:2)&&!skin(original).morphTargetInfluences?.length,'original')
          const mouth=new T.Vector3(),ref=new T.Vector3(),tmp=new T.Vector3()
          const active=new Set(),indices=face.geometry.index.array
          let chin=0,min=1
          for(let j=0;j<p.count;j++){
            const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
            if(z>.021&&y<.051&&Math.abs(x)<.036)active.add(j)
            const d=Math.abs(x)+Math.abs(y-.013)
            if(z>.026&&d<min){min=d;chin=j}
          }
          const tris=[],pts=Array.from({length:p.count},()=>null)
          for(const j of active)pts[j]=new T.Vector3()
          for(let j=0;j<indices.length;j+=3){
            const [a,b,c]=[pts[indices[j]],pts[indices[j+1]],pts[indices[j+2]]]
            if(a&&b&&c)tris.push(new T.Triangle(a,b,c))
          }
          const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,0,-1))
          let last=null
          function sample(){
            result.frames++
            for(const j of active)face.getVertexPosition(j,pts[j])
            result.chin=Math.max(result.chin,1000*pts[chin].distanceTo(ref.fromBufferAttribute(p,chin)))
            if(last)result.step=Math.max(result.step,1000*pts[chin].distanceTo(last))
            last=pts[chin].clone()
            for(const upper of [false,true]){
              const mesh=lips[index||upper?0:1]
              mesh.updateMatrix()
              for(const rim of [false,true]){
                const row=index?(upper?18:12)+(rim===upper?5:0):(rim===upper?6:0)
                const width=index?35:33
                for(let x=3;x<width-2;x+=4) {
                  mesh.getVertexPosition(row*width+x,mouth).applyMatrix4(mesh.matrix)
                  ray.origin.set(mouth.x,mouth.y,.15)
                  let depth=0
                  for(const tri of tris)if(ray.intersectTriangle(tri.a,tri.b,tri.c,false,tmp))depth=Math.max(depth,tmp.z)
                  check(depth>.027,'missing skin')
                  const gap=1000*(mouth.z-depth)
                  if(rim)result.gap=Math.max(result.gap,gap)
                  else result.inner=Math.min(result.inner,gap)
                }
              }
            }
          }
          for(const action of ['Emote','Run','Jump']){
            rig.userData.selectAction(action)
            last=null
            for(let f=0;f<=125;f++){
              rig.userData.animate(f/60,1/60)
              sample()
            }
          }
          check(result.chin>1&&result.step<1.5,'chin')
          check(result.gap<.25&&result.inner>-.25,'lip seam')
          dispose(original);dispose(rig)
          return result
        }""", i), flush=True)
    measurements = contours(page)
    assert {m["i"] for m in measurements} == set(BASE)
    # Best radius within the same anatomical window on b01fa18.
    # Millimetres in head space, normalized for the double-size guides.
    reviewed = {0:8.66, 1:9.17, 3:5.64, 4:7.42, 27:16.27, 40:15.60}
    for m in measurements:
        print(m)
        assert 0 < m["width"] < BASE[m["i"]], m
        assert 100 < m["degrees"] < 160, m
        assert 10 < m["step"] < 110, m
        if m["i"] in reviewed:
            assert 0 < m["radius"] < min(10, reviewed[m["i"]] * .95), m
    browser.close()
