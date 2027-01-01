"""Check shelf grips, skin, pad timing and both transfers in the rendered rig."""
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
    results = page.evaluate("""async () => {
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const {shopJobs}=await import('../upgrades/campus-stockroom.js');
      const {TourPeople}=await import('../campus/people.js?v=carry1');
      const {Vector3,Matrix4,Box3,Ray}=await import('three');
      let rig;
      for(const key of ['createCrew','fromMesh']){
        const build=TourPeople[key];
        TourPeople[key]=(...args)=>rig=build(...args);
      }
      const {min,max,abs,hypot}=Math,V=()=>new Vector3();
      const reports=[];
      // A straight edge between two clear vertices can pass through
      // the cylinder. Test the complete triangle in cross-section.
      function edge(a,b) {
        const x=b.x-a.x,z=b.z-a.z;
        const u=min(1,max(0,-(a.x*x+a.z*z)/(x*x+z*z||1)));
        return hypot(a.x+u*x,a.z+u*z);
      }
      function distance(a,b,c) {
        const u=a.x*b.z-a.z*b.x,v=b.x*c.z-b.z*c.x,w=c.x*a.z-c.z*a.x;
        if(min(u,v,w)>0||max(u,v,w)<0)return 0;
        return min(edge(a,b),edge(b,c),edge(c,a));
      }
      // A thumb can still fold into the palm without touching the bottle.
      // Probe the nonadjacent faces in the open, partial and closed grips.
      const ray=new Ray(),hit=V(),normal=V(),edge1=V(),edge2=V();
      function crosses(p,q){
        normal.crossVectors(edge1.subVectors(q[1],q[0]),edge2.subVectors(q[2],q[0])).normalize();
        for(let k=0;k<3;k++){
          if(q.includes(p[k])||q.includes(p[(k+1)%3]))continue;
          ray.origin.copy(p[k]);
          ray.direction.subVectors(p[(k+1)%3],p[k]);
          const length=ray.direction.length();
          ray.direction.normalize();
          // Neighbouring triangles on the inside of the grip can be coplanar.
          if(abs(normal.dot(ray.direction))<1e-7)continue;
          if(ray.intersectTriangle(q[0],q[1],q[2],false,hit)){
            const d=hit.distanceTo(ray.origin);
            if(d>1e-7&&d<length-1e-7)return true;
          }
        }
        return false;
      }
      for(const base of [27,168])for(const id of [74,76]){
        const row=cast[base+id],root=await revision(row,new AbortController().signal);
        const name=row.tab+' '+row.name;
        const check=(ok,why)=>{if(!ok)throw Error(name+' '+why)};
        const {positions:P,indices:I,normals:N}=rig;
        const [hand,forearm]=['Hand R','Forearm R'].map(n=>rig.groups.find(g=>g.name===n));
        const tool=root.getObjectByName('Shelf bottle'),label=tool.getObjectByName('Bottle label');
        const {height,radiusTop:r,radialSegments:facets}=label.geometry.parameters;
        const inset=r*(1-Math.cos(Math.PI/facets));
        check(abs(r-.04242)<1e-7&&tool.geometry.parameters.points.every(p=>p.x<r),'glass exceeds label');
        const report={name,poses:0,loaded:0,resting:0,triangles:0,clearanceMM:1,gapMM:0,
          thumbMM:0,thumbTurn:0,releaseMM:50,bend:0,stretchMM:0,spin:0,seekMM:0};
        const u=V(),v=V(),a=V(),b=V(),q=V(),inverse=new Matrix4();
        const points=Array.from({length:1157},V),joints=Array.from({length:80},V);
        const mean=(i,n)=>{
          const p=V();
          for(let k=i;k<i+n;k++)p.add(q.fromArray(P,k*3));
          return p.divideScalar(n);
        };
        // The only open loop must be the wrist. Check oriented edge
        // pairs as well as connectivity so a separate thumb cannot pass.
        root.userData.animate(0);
        const used=new Set([0]),links=new Map(),edges=new Set(),start=hand.vert;
        for(let i=hand.start;i<hand.end;i+=3)for(let j=0;j<3;j++){
          const x=I[i+j]-start,y=I[i+(j+1)%3]-start;
          check(x>=0&&x<points.length&&!edges.has(1157*x+y),'bad edge');
          if(!links.has(x))links.set(x,[]);
          links.get(x).push(y);edges.add(1157*x+y);
        }
        let open=0;
        for(const x of used)for(const y of links.get(x)){
          used.add(y);
          if(!edges.has(y*1157+x)){
            check(x<22&&y<22,'open finger or palm seam');
            open++;
          }
        }
        check(open===22&&used.size===links.size,'disconnected surface');

        const duration=shopJobs[id].period,steps=Math.ceil(duration*24);
        const segments=new Map(),faces=[];
        for(let j=hand.start;j<hand.end;j+=3){
          const p=[0,1,2].map(k=>points[I[j+k]-start]);
          faces.push({p,box:new Box3(),first:j});
        }
        const samples=new Set([0,.06,.17,.441,.51,.566,.89,.951].map(t=>Math.round(steps*t)));
        let saved,prev;
        for(let frame=0;frame<=steps;frame++){
          const t=frame*duration/steps;
          root.userData.animate(t);
          tool.updateMatrix();
          inverse.copy(tool.matrix).invert();
          const gaps=[1,1,1,1,1,1];
          // The base must have real support before a finger can release.
          // Both flat supports are in the same frame as the bottle.
          const p=tool.position;
          const onCart=abs(p.x-.079)<1e-7&&abs(p.z-.489)<1e-7&&abs(p.y-.961)<1e-7;
          const onShelf=abs(p.x-shopJobs[id].left)<1e-7&&abs(p.z-.536)<1e-7&&abs(p.y-1.231)<1e-7;
          const carried=!onCart&&!onShelf;
          for(const i of used){
            const w=points[i].fromArray(P,3*(start+i)).applyMatrix4(inverse);
            if(!Number.isFinite(w.lengthSq()))check(false,'nonfinite vertex at '+t);
            // Only the last five rings of each digit count. A contact
            // outside the printed band cannot rely on its extra thickness.
            if((i<437||(i-437)%144>=99)&&abs(w.y-label.position.y)<height/2){
              const f=i<437?5:Math.floor((i-437)/144);
              gaps[f]=min(gaps[f],hypot(w.x,w.z)-r);
            }
          }
          if(carried){
            check(max(...gaps)+inset<.0004,'lift without all pads at '+t+' '+gaps);
            report.gapMM=max(report.gapMM,1000*(max(...gaps)+inset));
            report.thumbMM=max(report.thumbMM,1000*gaps[4]);
            report.loaded++;
          }
          if(frame===0||frame===steps||abs(frame/steps-.5)<.018){
            check(onShelf||onCart,'unsupported stop');
            const release=min(...gaps.slice(0,5));
            check(release>.00085,'frozen grip at '+t);
            report.releaseMM=min(report.releaseMM,1000*release);
            report.resting++;
          }
          // Check the actual palm direction separately from the
          // stockroom test's wrist-to-bottle-centre proxy.
          const elbow=mean(forearm.vert+5*15,15);
          const joint=mean(forearm.vert+14*15,15).lerp(mean(forearm.vert+15*15,15),.71);
          const palm=mean(start+309,24);
          const degrees=u.subVectors(joint,elbow).angleTo(v.subVectors(palm,joint))*180/Math.PI;
          report.bend=max(report.bend,degrees);
          if(prev!==undefined)report.spin=max(report.spin,abs(tool.rotation.y-prev)*steps/duration);
          prev=tool.rotation.y;
          for(let k=0;k<80;k++)if(k%16){
            const centre=joints[k].setScalar(0);
            for(let i=437+9*k;i<446+9*k;i++)centre.add(points[i]);
            centre.divideScalar(9);
            if(k%16>1){
              const length=centre.distanceTo(joints[k-1]);
              if(frame===0)segments.set(k,length);
              report.stretchMM=max(report.stretchMM,1000*abs(length-segments.get(k)));
            }
          }
          // Measure how abruptly the centreline changes direction between
          // adjacent thumb sections, including the bend above the web.
          for(let k=66;k<79;k++){
            u.subVectors(joints[k],joints[k-1]);
            v.subVectors(joints[k+1],joints[k]);
            report.thumbTurn=max(report.thumbTurn,u.angleTo(v)*180/Math.PI);
          }
          for(let j=hand.start;j<hand.end;j+=3){
            const x=I[j]-start,y=I[j+1]-start,z=I[j+2]-start;
            const A=points[x],B=points[y],C=points[z];
            const clearance=distance(A,B,C)-r;
            if(!(clearance>.000015))check(false,'glass overlap '+[x,y,z]+' at '+t);
            report.clearanceMM=min(report.clearanceMM,1000*clearance);
            q.fromArray(N,3*I[j]).add(a.fromArray(N,3*I[j+1])).add(b.fromArray(N,3*I[j+2])).transformDirection(inverse);
            if(!(u.subVectors(B,A).cross(v.subVectors(C,A)).dot(q)>0))check(false,'inverted '+[x,y,z]);
            if(min(x,y,z)<437)continue;
            const l=Math.floor((x-437)/9),m=Math.floor((y-437)/9),h=Math.floor((z-437)/9);
            if(!(l%16&&m%16&&h%16)||l===m&&m===h)continue;
            q.copy(A).add(B).add(C).sub(joints[l]).sub(joints[m]).sub(joints[h]);
            if(!(u.dot(q)>0))check(false,'inward digit '+[x,y,z]+' t='+t);
          }
          if(samples.has(frame)){
            for(const {box,p} of faces)box.setFromPoints(p);
            faces.sort((x,y)=>x.box.min.y-y.box.min.y);
            for(let i=0;i<faces.length;i++){
              const {box,p,first}=faces[i];
              for(let j=i+1;j<faces.length&&faces[j].box.min.y<=box.max.y;j++){
                const q=faces[j].p;
                if(!box.intersectsBox(faces[j].box))continue;
                if(crosses(p,q)||crosses(q,p))check(false,'crossed triangles '+first+' '+faces[j].first+' at '+t);
              }
            }
          }
          if(frame===11)saved=P.slice(hand.from,hand.to);
          report.poses++;
          report.triangles+=(hand.end-hand.start)/3;
        }
        root.userData.animate(11*duration/steps);
        for(const i of used)report.seekMM=max(report.seekMM,1000*a.fromArray(P,hand.from+i*3).distanceTo(b.fromArray(saved,i*3)));
        reports.push(report);
        dispose(root);
      }
      return reports;
    }""")
    browser.close()
    for row in results:
        print(row)
    assert len(results) == 4
    for row in results:
        assert row["loaded"] > 140 and row["resting"] > 6
        assert row["seekMM"] < .01 and row["stretchMM"] < .01
        assert row["thumbTurn"] < 20
        assert row["bend"] < 30 and row["spin"] < 1.6
