"""Check book clearance and continuous finger webs on all ten campus ledgers."""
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
    result = page.evaluate("""async () => {
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const {TourPeople}=await import('../campus/people.js?v=carry1');
      const {Vector3,Matrix4}=await import('three');
      let rig;
      for(const key of ['createCrew','fromMesh']){
        const build=TourPeople[key];
        TourPeople[key]=(...args)=>rig=build(...args);
      }
      const {min,max,abs}=Math, vec=()=>new Vector3();
      const report={actors:0,hands:0,poses:0,triangles:0,clearanceMM:1,gapMM:0,seekMM:0};
      const inverse=new Matrix4();
      function study(g,geo,name){
        const check=(ok,why)=>{if(!ok)throw Error(name+' '+g.name+' '+why)};
        const I=geo.index.array,P=geo.attributes.position.array,N=geo.attributes.normal.array;
        const offset=g.vert, stride=g.to/3-offset;
        const links=new Map(), edges=new Set(), used=new Set([0]);
        // Exactly one connected surface. Every edge is paired in reverse
        // order except the wrist. A separate capped digit would also fail.
        function pair(a,b){
          const key=a*stride+b;
          check(a!==b&&a>=0&&a<stride&&!edges.has(key),'invalid edge '+a+' '+b);
          edges.add(key);
          if(!links.has(a))links.set(a,[]);
          links.get(a).push(b);
        }
        for(let i=g.start;i<g.end;i+=3){
          const a=I[i]-offset,b=I[i+1]-offset,c=I[i+2]-offset;
          pair(a,b);pair(b,c);pair(c,a);
        }
        let boundary=0;
        for(const [a,row] of links)for(const b of row)if(!edges.has(b*stride+a)){
          check(a<22&&b<22&&[1,21].includes(abs(b-a)),'open edge '+a+' '+b);
          boundary++;
        }
        for(const i of used)for(const j of links.get(i))used.add(j);
        check(boundary===22&&used.size===links.size&&used.size-(edges.size+22)/2+edges.size/3===1,
          'broken palm or detached finger');
        for(let f=0;f<5;f++)for(let i=9;i<144;i++)
          check(used.has(437+144*f+i),'missing digit '+f);
        const v=Array.from({length:stride},vec),a=vec(),b=vec(),n=vec(),q=vec();
        const snapshot=P.slice(g.from,g.to);
        report.hands++;
        return (t,replay)=>{
          const gaps=[1,1,1,1,1];
          for(const i of used){
            const j=3*(offset+i);
            if(replay)report.seekMM=max(report.seekMM,1000*a.fromArray(P,j).distanceTo(b.fromArray(snapshot,3*i)));
            const p=v[i].fromArray(P,j).applyMatrix4(inverse);
            if(!Number.isFinite(p.lengthSq())||!(abs(n.fromArray(N,j).length()-1)<.01))
              check(false,'invalid vertex '+i+' t='+t);
            // Each distal pad must reach the correct flat face, independent
            // of a nearer knuckle or an edge brushing a rounded corner.
            if(i>=437&&(i-437)%144>=90&&abs(p.x)<.127&&abs(p.y)<.0955){
              const digit=Math.floor((i-437)/144);
              gaps[digit]=min(gaps[digit],(digit===4?-p.z:p.z)-.023);
            }
          }
          if(replay)return;
          check(max(...gaps)<.0004,'lost contact '+gaps+' at '+t);
          report.gapMM=max(report.gapMM,1000*max(...gaps));
          for(let j=g.start;j<g.end;j+=3){
            const u=I[j],w=I[j+1],z=I[j+2];
            const A=v[u-offset],B=v[w-offset],C=v[z-offset];
            // Convex half-spaces bound the entire triangle. The actual
            // rounded case fits inside this slightly larger rectangular box.
            const clear=max(min(g.side*A.x,g.side*B.x,g.side*C.x)-.132,
              min(A.z,B.z,C.z)-.023,min(-A.z,-B.z,-C.z)-.023);
            if(!(clear>.00003))check(false,'case overlap '+[u-offset,w-offset,z-offset]+' t='+t);
            report.clearanceMM=min(report.clearanceMM,1000*clear);
            n.fromArray(N,u*3).add(q.fromArray(N,w*3)).add(q.fromArray(N,z*3)).transformDirection(inverse);
            if(!(a.subVectors(B,A).cross(b.subVectors(C,A)).dot(n)>0))
              check(false,'inverted triangle '+[u-offset,w-offset,z-offset]+' t='+t);
          }
          report.poses++;
          report.triangles+=(g.end-g.start)/3;
        };
      }
      for(const base of [27,168])for(const [id,duration] of [[33,8.93],[61,7.42],[67,9.61],[68,10.32],[83,9.07]]){
        const row=cast[base+id],root=await revision(row,new AbortController().signal);
        const book=root.getObjectByName('Campus ledger');
        let geo;
        root.traverseVisible(n=>{if(n.geometry?.attributes.position?.array===rig.positions)geo=n.geometry});
        root.userData.animate(0);
        const hands=['R','L'].map(side=>study(rig.groups.find(g=>g.name==='Hand '+side),geo,row.tab+' '+row.name));
        for(let k=0;k<=48;k++){
          const t=k%48*duration/48;
          root.userData.animate(t);
          inverse.copy(book.matrix).invert();
          for(const sample of hands)sample(t,k===48);
        }
        report.actors++;
        dispose(root);
      }
      return report;
    }""")
    browser.close()
    print(result)
    assert result["actors"] == 10 and result["hands"] == 20
    assert result["poses"] == 960 and result["seekMM"] < .01
