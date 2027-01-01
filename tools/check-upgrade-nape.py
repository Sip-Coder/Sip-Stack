"""Measure shirt attachment, under-jaw bend, upper seam burial and neck volume on the posed rigs."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url")
parser.add_argument("indices", nargs="*", type=int)
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    page.goto(args.url.rstrip("/") + "/people/")
    page.wait_for_selector("article")
    page.on("console", lambda msg: print(msg.text, flush=True) if msg.type == 'log' else None)
    result = page.evaluate("""async subset => {
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const {tourModel}=await import('./tour-live.js');
      const {museumStudy}=await import('../upgrades/museum.js');
      const {TourPeople}=await import('../campus/people.js?v=carry1');
      const T=await import('three');
      const {min,max,abs}=Math;
      const a=new T.Vector3(),b=a.clone(),c=a.clone(),pt=a.clone(),q=a.clone(),center=a.clone(),top=a.clone(),rim=a.clone();
      const tri=new T.Triangle(a,b,c);
      const rigs=new Map();
      for(const key of ['createCrew','fromMesh','createVisitor']) {
        const build=TourPeople[key];
        TourPeople[key]=(...args)=>{
          const body=build(...args);
          rigs.set(body.positions,body.groups);
          return body;
        };
      }
      const summary={};
      for(const [i,row] of cast.entries()) {
        if(subset.length&&!subset.includes(i))continue;
        const tour=row.tab==='ISG', estate=row.image.includes('tours-astra');
        if(!tour&&!(row.kind==='Human'&&(estate||['Uni','Sip Academy'].includes(row.tab))))continue;
        const signal=new AbortController().signal;
        const root=tour?await tourModel(row,signal,true):await revision(row,signal);
        try{
          if(tour){
            const spec=root.userData.wardrobe;
            museumStudy(root);
            const pose=spec.studioPose;
            spec.studioPose=(m,...args)=>{
              rigs.set(root.geometry.attributes.position.array,m.groups);
              return pose(m,...args);
            };
          }
          root.userData.animate(0);
          const data=summary[row.tab]??={
            count:0,frames:0,margin:1,thickness:1,alignment:1,step:0,anchor:0,replay:0,normalReplay:0
          };
          const report=()=>i+' '+row.name+' '+JSON.stringify(data);
          const heads=[];
          root.traverse(obj=>{if(obj.geometry?.attributes.locks)heads.push(obj)});
          if(!heads.length)throw Error('No skull '+i);
          for(const head of heads){
            const bridge=head.getObjectByName('Cervical bridge');
            const {position:p,normal:n}=(bridge||head).geometry.attributes;
            const face=head.geometry.attributes.position,idx=head.geometry.index.array;
            const body=estate&&root.children.find(c=>c.geometry?.attributes.astraSurface&&c!==head);
            const neck=!estate&&rigs.get(p.array).find(g=>g.name==='Neck');
            const count=estate?36:max(idx[neck.start+1],idx[neck.start+2])-neck.vert;
            const start=estate?0:neck.vert, end=(estate?p.count:neck.to/3)-count;
            const width=max(idx[1],idx[2]),ring=width*(width===72?24:30);
            const skullIndices=6*width*(width===72?60:76);
            const temple=ring+Math.round(width/4);
            const socket=()=>estate?top.set(0,.008,-.017):
              top.fromBufferAttribute(face,temple).lerp(pt.fromBufferAttribute(face,temple+width/2),.5);
            // Actual closest facial triangle to the centre of the head,
            // used as an inscribed sphere bound, independent of hair, caps
            // or ear hardware. Rigid temple ring stays above the jaw.
            let radius=1;
            socket();
            for(let j=0;j<skullIndices;j+=3){
              a.fromBufferAttribute(face,idx[j]);b.fromBufferAttribute(face,idx[j+1]);c.fromBufferAttribute(face,idx[j+2]);
              if(tri.getArea()>1e-12)radius=min(radius,tri.closestPointToPoint(top,pt).distanceTo(top));
              else radius=min(radius,a.distanceTo(top),b.distanceTo(top),c.distanceTo(top));
            }
            const size=3*(end+count-start), rest=p.array.slice(3*start,3*start+size);
            const restNormals=n.array.slice(3*start,3*start+size);
            const prev=rest.slice();
            const sample=(t,checkStep)=>{
              root.userData.animate(t);
              data.frames++;
              socket();
              for(let j=start;j<=end;j+=count) {
                center.set(0,0,0);
                for(let k=0;k<count;k++)center.add(pt.fromBufferAttribute(p,j+k));
                center.divideScalar(count);
                if(estate&&j===0)rim.copy(center).applyMatrix4(head.matrix);
                for(let k=0;k<count;k++){
                  pt.fromBufferAttribute(p,j+k);
                  if(j===end)data.margin=min(data.margin,radius-top.distanceTo(pt));
                  a.subVectors(pt,center);
                  data.thickness=min(data.thickness,a.length());
                  if(!estate&&j===end-count){
                    // Follow each longitudinal edge through the only free ring.
                    // Smoothed normals can hide a crease in the actual silhouette.
                    b.subVectors(pt,q.fromBufferAttribute(p,j+k-count));
                    c.fromBufferAttribute(p,j+k+count).sub(pt);
                    data.bendDeg=max(data.bendDeg??0,T.MathUtils.radToDeg(b.angleTo(c)));
                    data.midRadius=min(data.midRadius??1,a.length());
                    // Deep nods used to exceed 24 degrees in both casts.
                    // Keep the bend smooth without narrowing the ring.
                    if(!(data.bendDeg<21&&data.midRadius>.042))
                      throw Error(report()+' at '+t+' s, column '+k);
                  }
                  if(j>=start+count||estate)data.alignment=min(data.alignment,a.normalize().dot(b.fromBufferAttribute(n,j+k)));
                  const l=3*(j+k-start);
                  if(checkStep)data.step=max(data.step,pt.distanceTo(q.fromArray(prev,l)));
                  pt.toArray(prev,l);
                }
              }
              if(estate){
                // The fitted linen collar is an open loft. Check the centres
                // of both sewn rims, 16 mm below and 25 mm above the skin
                // anchor. Each of the 24 vertices is repeated by the two
                // adjoining panels in the unindexed triangle stream.
                const shirt=body.geometry.attributes.position, w=body.geometry.drawRange.count;
                const axis=a.fromBufferAttribute(p,count/4).sub(b.fromBufferAttribute(p,3*count/4));
                b.fromBufferAttribute(p,0).sub(c.fromBufferAttribute(p,count/2));
                b.cross(axis).transformDirection(head.matrix);
                const inverse=new T.Matrix4().copy(body.matrix).invert();
                b.transformDirection(inverse);
                rim.applyMatrix4(inverse);
                for(const [dy,inner,outer] of [[-.016,.070,.081],[.025,.063,.067]]){
                  const points=[];
                  c.copy(rim).addScaledVector(b,dy);
                  for(let k=0;k<w;k++){
                    pt.fromBufferAttribute(shirt,k).sub(c);
                    if(abs(pt.dot(b))>1e-5)continue;
                    const r=pt.length();
                    if(r<inner||r>outer||points.some(v=>v.distanceToSquared(pt)<1e-10))continue;
                    points.push(pt.clone());
                  }
                  if(points.length!==24)throw Error('Missing collar rim '+[i,t,dy,points.length]);
                  a.set(0,0,0);
                  for(const point of points)a.add(point);
                  data.anchor=max(data.anchor,a.length()/points.length);
                }
              }
            };
            for(const t of [0,.38,1.32,2.43,3.74,4.32,5.36,5.76,6.49,7.21,8.25,9.05]) {
              sample(t,false);
              if(t===1.32||t===5.36||t===7.21)sample(t+1/60,true);
            }
            if(tour){
              // Include both page holds and the turn to the wall on each
              // visitor's own clock, even when the fixed times miss them.
              const {walk,pause}=root.userData.studioTiming;
              for(const u of [.23,.52,.78])sample(walk+u*pause,false);
            }
            // Peak combined nod and turn in Uni, Academy, ISG and Astra.
            const peak=({61:5.775,202:5.776,138:6.679,22:1/3})[i];
            if(peak!==undefined){
              sample(peak,false);
              // The shared loft can be fully buried and still have a lighting
              // seam. Compare interpolated normals where each column enters
              // the skull, including crossings below the free ring.
              if(!estate){
                const ray=new T.Ray(),hit=pt.clone(),weights=pt.clone();
                const normals=head.geometry.attributes.normal;
                const seamAngle=k=>{
                  for(let j=end-count+k;j>=start;j-=count){
                    ray.origin.fromBufferAttribute(p,j);
                    ray.direction.fromBufferAttribute(p,j+count).sub(ray.origin);
                    const length=ray.direction.length();
                    ray.direction.normalize();
                    for(let l=0;l<skullIndices;l+=3){
                      a.fromBufferAttribute(face,idx[l]);
                      b.fromBufferAttribute(face,idx[l+1]);
                      c.fromBufferAttribute(face,idx[l+2]);
                      if(!ray.intersectTriangle(a,b,c,false,hit))continue;
                      const f=ray.origin.distanceTo(hit)/length;
                      if(f>1)continue;
                      tri.getBarycoord(hit,weights);
                      a.fromBufferAttribute(normals,idx[l]).multiplyScalar(weights.x)
                        .addScaledVector(b.fromBufferAttribute(normals,idx[l+1]),weights.y)
                        .addScaledVector(c.fromBufferAttribute(normals,idx[l+2]),weights.z);
                      b.fromBufferAttribute(n,j).lerp(c.fromBufferAttribute(n,j+count),f);
                      return T.MathUtils.radToDeg(a.angleTo(b));
                    }
                  }
                  throw Error('Open jaw seam '+[i,peak,k]);
                };
                for(let k=0;k<count;k++)data.seamDeg=max(data.seamDeg??0,seamAngle(k));
                if(!(data.seamDeg<(tour?40:70)))throw Error(report()+' at '+peak+' s');
              }
              sample(peak+1/60,true);
            }
            sample(0,false);
            for(let k=0;k<size;k++){
              data.replay=max(data.replay,abs(rest[k]-p.array[k+3*start]));
              data.normalReplay=max(data.normalReplay,abs(restNormals[k]-n.array[k+3*start]));
            }
            if(!(data.margin>.01&&data.thickness>.035&&data.alignment>.34&&data.anchor<.00001
              &&data.replay<1e-6&&data.normalReplay<1e-6))
              throw Error(report());
          }
          data.count++;
          if(data.count%30===0)console.log(report());
        }finally{rigs.clear();dispose(root);}
      }
      return summary;
    }""", args.indices)
    browser.close()
    if not args.indices:
        assert sum(x["count"] for x in result.values()) == 256
    for name, detail in result.items():
        print(name, detail)
