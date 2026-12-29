"""Bound the gap between each ISG reader's moving jaw and upper knitwear."""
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
    page.on("console", lambda msg: print(msg.text, flush=True) if msg.type == "log" else None)
    result = page.evaluate("""async subset=>{
      const T=await import('three');
      const {tourModel}=await import('./tour-live.js');
      const {dispose}=await import('./models.js');
      const {museumStudy}=await import('../upgrades/museum.js');
      const {min,max,floor,abs}=Math;
      const side=256, ceiling=new Float32Array(side*side);
      let opening=1,readers=0,poses=0,smallest=1,step=0,replay=0;
      for(const [index,row] of cast.entries()){
        if(row.tab!=='ISG'||subset.length&&!subset.includes(index))continue;
        const actor=await tourModel(row,new AbortController().signal,true);
        try {
          const spec=actor.userData.wardrobe;
          if(!spec.reader)continue;
          museumStudy(actor);
          const pose=spec.studioPose;
          let wardrobe,neck;
          spec.studioPose=(m,...args)=>{
            neck=m.groups.find(g=>g.name==='Neck');
            wardrobe=m.groups.filter(g=>/sweater|coat|scarf/i.test(g.name));
            return pose(m,...args);
          };
          const {walk,pause}=spec.studioTiming;
          actor.userData.animate(0);
          const p=actor.geometry.attributes.position.array, I=actor.geometry.index.array;
          const collar=wardrobe[0],rest=p.slice(collar.from,collar.to);
          const prior=rest.slice();
          // A lower collar also meets a wider cross section of throat.
          // Verify the sign and distance to the closest neck triangle
          // on every one of the four raised ribs and the top knit row.
          const trim=[];
          const {labRest}=actor.geometry.attributes;
          if(collar.name==='Jacquard sweater')for(let i=collar.vert;i<collar.to/3;i++){
            if(labRest.getY(i)>1.425)trim.push(3*i);
          }
          const pt=new T.Vector3(),q=pt.clone(),faceNormal=pt.clone();
          const triangles=[];
          for(let j=neck.start;j<neck.end;j+=3)triangles.push(new T.Triangle());
          function clearance(){
            if(!trim.length)return;
            for(const [t,tri] of triangles.entries()){
              const j=neck.start+3*t;
              tri.a.fromArray(p,3*I[j]);tri.b.fromArray(p,3*I[j+1]);tri.c.fromArray(p,3*I[j+2]);
            }
            for(const i of trim) {
              pt.fromArray(p,i);
              let near=1,side=1;
              for(const tri of triangles){
                tri.closestPointToPoint(pt,q);
                const d=q.distanceToSquared(pt);
                if(d<near){
                  near=d;
                  side=tri.getNormal(faceNormal).dot(q.sub(pt))>0?-1:1;
                }
              }
              opening=min(opening,side*Math.sqrt(near));
            }
          }
          let gap=1,event=0;
          readers++;
          // Rasterize conservative 2 mm XZ bins. Use the highest garment
          // vertex and lowest jaw vertex per triangle for its whole box.
          // A positive gap then covers edges and faces as well as points.
          function check(start,end,face,t){
            for(let k=start;k<end;k+=3){
              const a=I[k]*3,b=I[k+1]*3,c=I[k+2]*3;
              const y=face?min(p[a+1],p[b+1],p[c+1]):max(p[a+1],p[b+1],p[c+1]);
              if(!face&&y<1.35)continue;
              const x0=128+floor(min(p[a],p[b],p[c])*500),x1=128+floor(max(p[a],p[b],p[c])*500);
              const z0=128+floor(min(p[a+2],p[b+2],p[c+2])*500),z1=128+floor(max(p[a+2],p[b+2],p[c+2])*500);
              if(face&&(x0<0||z0<0||x1>=side||z1>=side))throw Error('jaw outside grid');
              for(let z=max(0,z0);z<=min(z1,side-1);z++)for(let x=max(0,x0);x<=min(x1,side-1);x++){
                const cell=x+side*z;
                if(face){
                  const dy=y-ceiling[cell];
                  if(dy<gap){gap=dy;event=t;}
                }else if(y>ceiling[cell])ceiling[cell]=y;
              }
            }
          }
          for(let frame=-1;frame<=48;frame++){
            const t=frame<0?0:walk+pause*frame/48;
            actor.userData.animate(t);
            clearance();
            ceiling.fill(0);
            for(const g of wardrobe)check(g.start,g.end,false,t);
            check(0,6*94*28,true,t);
            for(let k=collar.from;k<collar.to;k+=3){
              const j=k-collar.from;
              if(frame>0)step=max(step,abs(p[k+1]-prior[j+1]));
              prior[j+1]=p[k+1];
            }
            poses++;
          }
          actor.userData.animate(0);
          for(let k=0;k<rest.length;k++)replay=max(replay,abs(rest[k]-p[k+collar.from]));
          console.log(index+' '+wardrobe.map(g=>g.name)+' minimum '+(gap*1000).toFixed(3)+' mm at '+event.toFixed(3)+' s');
          smallest=min(smallest,gap);
        }finally{dispose(actor);}
      }
      return {readers,opening,poses,smallest,step,replay};
    }""", args.indices)
    browser.close()
    print(result)
    assert result["readers"] == (len(args.indices) or 12)
    assert .001 < result["smallest"] < .04 and result["step"] < .012 and result["replay"] < 1e-6
    assert result["opening"] > .001
