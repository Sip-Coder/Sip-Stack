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
          const g=(uni?root.getObjectByName('Mouth lining').parent:
            guide?root.getObjectByName('Guide expression'):i===0?root.getObjectByName('sippy-face-sculpt'):
            i===1?root.getObjectsByProperty('name','Roma face and band').find(o=>o.material.metalness<.1):
            root.getObjectByName('Facial contours')).geometry;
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
          function height(z){
            let low=Infinity;
            for(let j=0;j<count;j++){
              const a=vertices[j],b=vertices[j%3===2?j-2:j+1];
              if(a[2]===b[2])continue;
              const t=(z-a[2])/(b[2]-a[2]);
              if(t>=0&&t<=1&&Math.abs(a[0]+t*(b[0]-a[0]))>=side)
                low=Math.min(low,a[1]+t*(b[1]-a[1]));
            }
            return low;
          }
          const arm=guide?56:28, corner=uni?-7:0;
          const rear=height(corner-arm),angle=height(corner),front=height(corner+arm);
          const degrees=180-(Math.atan2(rear-angle,arm)+Math.atan2(front-angle,arm))*180/Math.PI;
          // Posterior rise is a jaw-side step proxy. Neck skin and hair
          // visibility still need a separate profile inspection.
          result.push({i,name:row.name,width,degrees,rise:rear-angle});
        }finally{dispose(root)}
      }
      return result;
    }""")

# Full mouth-level spans on 65fa60d in local millimetres, rounded up.
BASE = {0:94.02,1:97.74,3:258.03,4:250.08,274:126.61,307:128.48,
        308:128.06,27:125.61,33:109.79,39:113.46,40:102.57}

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
    for m in measurements:
        print(m)
        assert 0 < m["width"] <= BASE[m["i"]], m
        assert 100 < m["degrees"] < 160, m
        assert m["rise"] > 12, m
    browser.close()
