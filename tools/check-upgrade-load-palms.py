"""Trace the hand meshes against the rendered delivery and freight grips."""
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
      const {goods}=await import('../upgrades/campus-goods.js');
      const {shopJobs}=await import('../upgrades/campus-stockroom.js');
      const {TourPeople}=await import('../campus/people.js?v=carry1');
      const {Vector3,Matrix4,Quaternion}=await import('three');
      let rig;
      for(const key of ['createCrew','fromMesh']){
        const build=TourPeople[key];
        TourPeople[key]=(...args)=>rig=build(...args);
      }
      const {min,max,abs,hypot}=Math,V=()=>new Vector3();
      const summary=()=>({actors:0,hands:0,poses:0,triangles:0,clearanceMM:1,gapMM:0,thumbMM:0,seekMM:0});
      const reports={cases:summary(),trays:summary(),freight:summary()};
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
      // Find the actual handle and its axis, including the rake of each
      // crate upright. Use the outer envelope for penetration and the
      // inscribed polygon for an upper bound on the gap to the surface.
      function handle(tool,side){
        const matrix=new Matrix4(),at=V(),scale=V(),turn=new Quaternion();
        if(tool.name==='Rubber grip'){
          const {radiusTop:r,radialSegments:n}=tool.geometry.parameters;
          return {r,n,matrix};
        }
        for(const batch of tool.children){
          if(!batch.isInstancedMesh||batch.geometry.type!=='CylinderGeometry')continue;
          for(let j=0;j<batch.count;j++){
            batch.getMatrixAt(j,matrix);
            matrix.decompose(at,turn,scale);
            if(at.x*side>.25&&scale.y>.13&&abs(scale.x-.015)<1e-7){
              matrix.compose(at,turn,scale.setScalar(1));
              return {r:.015,n:batch.geometry.parameters.radialSegments,matrix};
            }
          }
        }
        throw Error('Missing side grip '+side);
      }
      function study(g,tool,name,report){
        const check=(ok,why)=>{if(!ok)throw Error(name+' '+g.name+' '+why)};
        const {r,n,matrix}=handle(tool,g.side);
        const inset=r*(1-Math.cos(Math.PI/n));
        const {positions:P,indices:I,normals:N}=rig;
        const inverse=new Matrix4(),base=g.vert;
        const used=new Set(),edges=new Set();
        for(let i=g.start;i<g.end;i+=3){
          for(let k=0;k<3;k++){
            const a=I[i+k]-base,b=I[i+(k+1)%3]-base;
            check(a>=0&&a<1157&&!edges.has(a*1157+b),'damaged skin');
            used.add(a);edges.add(a*1157+b);
          }
        }
        let boundary=0;
        for(const pair of edges){
          const b=pair%1157,a=(pair-b)/1157;
          if(edges.has(b*1157+a))continue;
          check(a<22&&b<22,'open hand seam');
          boundary++;
        }
        check(boundary===22 && used.size-(edges.size+22)/2+edges.size/3===1,'broken web');
        const points=Array.from({length:1157},V),centres=Array.from({length:80},V);
        const q=V(),u=V(),v=V(),a=V(),b=V();
        const snapshot=P.slice(g.from,g.to);
        let high=-1,low=1;
        report.hands++;
        return (t,replay)=>{
          tool.updateMatrix();
          inverse.multiplyMatrices(tool.matrix,matrix).invert();
          const gaps=[1,1,1,1,1,1];
          for(const i of used){
            if(replay)report.seekMM=max(report.seekMM,1000*u.fromArray(P,g.from+3*i).distanceTo(v.fromArray(snapshot,3*i)));
            const p=points[i].fromArray(P,g.from+3*i).applyMatrix4(inverse);
            if(!Number.isFinite(p.lengthSq()))check(false,'non-finite '+i);
            if(tool.name==='Rubber grip'){
              if(!(-g.side*p.y>.0845&&-g.side*p.y<.2265))check(false,'trim '+p.y);
            } else if(!(abs(p.y)<(tool.name==='Serving tray'?.0755:.0545)))check(false,'collar '+p.y);
            if(i<437||(i-437)%144>=99) {
              // Only the last five rings count as distal pad contact.
              const digit=i<437?5:Math.floor((i-437)/144);
              gaps[digit]=min(gaps[digit],hypot(p.x,p.z)-r);
            }
          }
          if(replay){
            check(high-low>.0004,'no change in thumb pressure');
            return;
          }
          check(max(...gaps)+inset<.0004,'lost grip '+gaps+' t='+t);
          report.gapMM=max(report.gapMM,1000*(max(...gaps)+inset));
          report.thumbMM=max(report.thumbMM,1000*gaps[4]);
          for(let k=0;k<80;k++)if(k%16){
            const c=centres[k].setScalar(0);
            for(let i=437+9*k;i<446+9*k;i++)c.add(points[i]);
            c.divideScalar(9);
          }
          high=max(high,centres[79].y);low=min(low,centres[79].y);
          for(let j=g.start;j<g.end;j+=3){
            const x=I[j]-base,y=I[j+1]-base,z=I[j+2]-base;
            const A=points[x],B=points[y],C=points[z];
            const clearance=distance(A,B,C)-r;
            if(!(clearance>.000015))check(false,'overlap '+[x,y,z]+' '+clearance+' t='+t);
            report.clearanceMM=min(report.clearanceMM,1000*clearance);
            q.fromArray(N,3*I[j]).add(a.fromArray(N,3*I[j+1])).add(b.fromArray(N,3*I[j+2])).transformDirection(inverse);
            if(!(u.subVectors(B,A).cross(v.subVectors(C,A)).dot(q)>0))check(false,'inverted '+[x,y,z]);
            if(min(x,y,z)<437)continue;
            const l=Math.floor((x-437)/9),m=Math.floor((y-437)/9),h=Math.floor((z-437)/9);
            if(!(l%16&&m%16&&h%16)||l===m&&m===h)continue;
            q.copy(A).add(B).add(C).sub(centres[l]).sub(centres[m]).sub(centres[h]);
            if(!(u.dot(q)>0))check(false,'inward face '+[x,y,z]);
          }
          report.poses++;
          report.triangles+=(g.end-g.start)/3;
        };
      }
      for(const base of [27,168])for(const id of [36,42,46,66,87,104,75,77,82]){
        const row=cast[base+id],root=await revision(row,new AbortController().signal);
        const task=goods[id]||shopJobs[id];
        const report=goods[id]?reports.cases:task?reports.freight:reports.trays;
        const tool=root.getObjectByName(goods[id]?'Delivery case':task?'Rubber grip':'Serving tray');
        const period=task?.period||(id===87?7.75:9.18);
        root.userData.animate(0);
        const hands=rig.groups.filter(g=>g.center).map(g=>study(g,tool,row.tab+' '+row.name,report));
        for(let k=0;k<=48;k++){
          const t=k%48*period/48;
          root.userData.animate(t);
          for(const read of hands)read(t,k===48);
        }
        report.actors++;
        dispose(root);
      }
      return reports;
    }""")
    browser.close()
    print(results)
    for kind, actors in [("cases", 8), ("trays", 4), ("freight", 6)]:
        group = results[kind]
        assert group["actors"] == actors and group["hands"] == 2 * actors
        assert group["poses"] == 48 * group["hands"] and group["seekMM"] < .01
