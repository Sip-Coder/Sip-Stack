"""Inspect the moving finger joins and the cellar spout in Uni and Sip Academy."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url")
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    page.goto(args.url.rstrip("/") + "/people/")
    page.wait_for_selector("article")
    print(page.evaluate("""async () => {
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const {TourPeople}=await import('../campus/people.js?v=carry1');
      const T=await import('three'),v=()=>new T.Vector3();
      const rigs=new WeakMap();
      for(const key of ['createCrew','fromMesh']){
        const build=TourPeople[key];
        TourPeople[key]=(...args)=>{
          const rig=build(...args);rigs.set(rig.positions,rig);return rig;
        };
      }
      const result={hands:0,poses:0,minArea:1,maxStep:0,jet:0,gravityError:0,
        tipError:0,clearance:1,minTravel:1,drift:0};
      for(const id of [39,50,60,69,86])for(const base of [27,168]){
        const row=cast[base+id];
        const check=(ok,msg)=>{if(!ok)throw Error(row.image+' '+msg)};
        const root=await revision(row,new AbortController().signal);
        try{
          let body;
          root.traverse(o=>{if(o.geometry?.attributes.locks)body=o});
          const {position:p,normal:n}=body.geometry.attributes;
          const I=body.geometry.index.array;
          const {groups}=rigs.get(p.array);
          const arms=groups.filter(g=>g.wrist).map(g=>{
            const wide=g.to/3-g.vert===1157;
            const first=g.vert+19*(wide?23:11),width=wide?9:8,stride=wide?144:96;
            const joint=k=>k>=first&&k<first+4*stride&&(k-first)%stride<width;
            // Every edge touching a root must have both an entering and
            // leaving face. Check that all four digits lead into the palm.
            const vertices=new Set(),edges=new Set(),tris=[],attached=new Set();
            for(let i=g.start;i<g.end;i+=3){
              const tri=[I[i],I[i+1],I[i+2]];
              if(!tri.some(joint))continue;
              tris.push(tri);
              for(let j=0;j<3;j++){
                const a=tri[j],b=tri[(j+1)%3];
                if(joint(a)){
                  vertices.add(a);
                  if(tri.some(k=>k<first))attached.add(Math.floor((a-first)/stride));
                }
                if(!joint(a)&&!joint(b))continue;
                const k=a*p.count+b;
                check(!edges.has(k),'repeated edge');
                edges.add(k);
              }
            }
            check(vertices.size===4*width-9&&attached.size===4,'independent fingers');
            for(const k of edges)check(edges.has(k%p.count*p.count+Math.floor(k/p.count)),'open web');
            result.hands++;
            return {tris,points:[...vertices].map(k=>({k,initial:v(),prior:v()}))};
          });
          const jet=root.getObjectByName('Red wine'),spout=root.getObjectByName('Spout');
          const a=v(),b=v(),c=v(),lip=v(),top=v(),end=v(),axis=v();
          const fps=id===39?48:12,cycle=body.userData.service?.cycle??7.87;
          const count=Math.ceil(fps*cycle);
          let release=0,contact=0,first=0,impact=0,travel=0;
          for(let frame=0;frame<=count+1;frame++){
            const t=frame>count?0:frame*cycle/count;
            root.userData.animate(t);
            result.poses++;
            for(const {tris,points} of arms){
              for(const [i,j,k] of tris){
                a.fromBufferAttribute(p,i);
                const area=b.fromBufferAttribute(p,j).sub(a).cross(c.fromBufferAttribute(p,k).sub(a)).length()/2;
                result.minArea=Math.min(result.minArea,area);
              }
              for(const {k,initial,prior} of points){
                check(Math.abs(a.fromBufferAttribute(n,k).length()-1)<.001,'invalid normal');
                a.fromBufferAttribute(p,k);
                if(!frame)initial.copy(a);
                if(frame&&frame<=count)result.maxStep=Math.max(result.maxStep,prior.distanceTo(a)*fps);
                if(frame>count)result.drift=Math.max(result.drift,initial.distanceTo(a));
                prior.copy(a);
              }
            }
            if(id!==39||!jet.visible)continue;
            root.updateMatrixWorld(true);
            result.jet++;
            first ||= t;
            const src=spout.geometry.attributes.position;
            lip.setScalar(0);
            for(let j=1;j<=16;j++)lip.add(a.fromBufferAttribute(src,src.count-1-j));
            lip.multiplyScalar(1/16).applyMatrix4(spout.matrixWorld);
            const geo=jet.geometry.attributes.position;
            const point=(target,i)=>target.fromBufferAttribute(geo,i).applyMatrix4(jet.matrixWorld);
            const centre=(target,i)=>point(target,17*i).lerp(point(c,17*i+8),.5);
            centre(top,0);centre(end,28);
            if(end.y<1.04){impact ||= t;contact++;}
            if(t<4.97)result.tipError=Math.max(result.tipError,top.distanceTo(lip));
            else if(top.y<lip.y-.002)release++;
            travel=Math.max(travel,top.y-end.y);
            // Test the actual stream vertices against the inside of
            // the lathed filter, including the narrow 14 mm throat.
            for(let j=0;j<geo.count;j++){
              point(a,j);
              if(a.y>1.151)continue;
              const radius=.014
                +.073*T.MathUtils.clamp((a.y-1.054)/.091,0,1);
              result.clearance=Math.min(result.clearance,radius-Math.hypot(a.x,a.z-.502));
            }
            if(t>=3.55&&t<=4.5){
              axis.copy(spout.geometry.parameters.path.getTangent(1)).transformDirection(spout.matrixWorld);
              for(let j=1;j<=28;j++){
                const d=centre(a,j).sub(lip),seconds=d.x/(.105*axis.x);
                const err=Math.abs(d.y-(.105*axis.y-4.905*seconds)*seconds);
                result.gravityError=Math.max(result.gravityError,err);
              }
              check(point(a,0).distanceTo(top)>3*point(b,28*17).distanceTo(end),'constant jet width');
            }
          }
          if(id===39){
            check(release>=5&&contact>=90&&impact-first>.15&&impact-first<.26,'no arrival delay or tail');
            result.minTravel=Math.min(result.minTravel,travel);
          }
        }finally{dispose(root)}
      }
      if(!(result.hands===20&&result.minArea>1e-10&&result.maxStep<1&&result.drift<1e-6&&
          result.minTravel>.19&&result.tipError<1e-5&&result.gravityError<.0002&&result.clearance>.001))
        throw Error(JSON.stringify(result));
      return result;
    }"""))
    browser.close()
