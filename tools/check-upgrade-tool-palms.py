"""Inspect the spoon and all five paddle grips across both campuses."""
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
      const report={actors:0,hands:0,poses:0,triangles:0,clearanceMM:1,gapMM:0,facetMM:0,thumbMM:0,seekMM:0};
      const inverse=new Matrix4();
      function edge(a,b) {
        const x=b.x-a.x,z=b.z-a.z;
        const u=min(1,max(0,-(a.x*x+a.z*z)/(x*x+z*z||1)));
        return Math.hypot(a.x+u*x,a.z+u*z);
      }
      function radius(a,b,c) {
        const u=a.x*b.z-a.z*b.x,v=b.x*c.z-b.z*c.x,w=c.x*a.z-c.z*a.x;
        if(min(u,v,w)>0||max(u,v,w)<0)return 0;
        return min(edge(a,b),edge(b,c),edge(c,a));
      }
      function study(g,geo,name,tool,grip){
        const check=(ok,why)=>{if(!ok)throw Error(name+' '+g.name+' '+why)};
        // The shaft is turned around local Y. Read the two rings
        // bracketing the whole grip, clear of the collars and tools.
        const source=tool.geometry.attributes.position;
        const ys=Array.from({length:source.count},(_,i)=>source.getY(i)-grip);
        const near=max(...ys.filter(y=>y<=0)),far=min(...ys.filter(y=>y>0));
        const radii=ys.flatMap((y,i)=>y===near||y===far?[Math.hypot(source.getX(i),source.getZ(i))]:[]);
        const r=max(...radii);
        // Nina’s paddle flattens into the blade at the lower ring.
        // Allow its 0.006 mm taper. Bound the contact gap against
        // the inscribed polygon as well as the outer cylinder.
        const facets=tool.geometry.parameters.segments;
        const inset=r-min(...radii)*Math.cos(Math.PI/facets);
        check(near<-.064&&far>.064&&r>0&&inset<.00008,'unexpected handle profile');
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
        const group=i=>Math.floor((i-offset-437)/9);
        const centres=Array.from({length:80},vec);
        report.hands++;
        return (t,replay)=>{
          const gaps=[1,1,1,1,1,1];
          for(const i of used){
            const j=3*(offset+i);
            if(replay)report.seekMM=max(report.seekMM,1000*a.fromArray(P,j).distanceTo(b.fromArray(snapshot,3*i)));
            const p=v[i].fromArray(P,j).applyMatrix4(inverse);
            if(!Number.isFinite(p.lengthSq())||!(abs(n.fromArray(N,j).length()-1)<.01))
              check(false,'invalid vertex '+i+' t='+t);
            p.y-=grip;
            if(!(abs(p.y)<.064))check(false,'beyond straight handle '+i+' height '+p.y);
            // Require each opposing pad independently. Knuckles alone
            // can make a floating thumb pass a whole-digit gap check.
            if(i<437||(i-437)%144>=99) {
              const digit=i<437?5:Math.floor((i-437)/144);
              gaps[digit]=min(gaps[digit],Math.hypot(p.x,p.z)-r);
            }
          }
          if(replay)return;
          check(max(...gaps)+inset<.0004,'lost contact '+gaps+' at '+t);
          report.gapMM=max(report.gapMM,1000*max(...gaps));
          report.facetMM=max(report.facetMM,1000*(max(...gaps)+inset));
          report.thumbMM=max(report.thumbMM,1000*gaps[4]);
          for(let k=0;k<80;k++)if(k%16){
            const c=centres[k].setScalar(0);
            for(let i=437+9*k;i<446+9*k;i++)c.add(v[i]);
            c.divideScalar(9);
          }
          for(let j=g.start;j<g.end;j+=3){
            const u=I[j],w=I[j+1],z=I[j+2];
            const A=v[u-offset],B=v[w-offset],C=v[z-offset];
            // Exact distance to the axial projection of the triangle.
            // A chord between clear vertices can cut into the cylinder.
            const clear=radius(A,B,C)-r;
            if(!(clear>.000015))check(false,'shaft overlap '+[u-offset,w-offset,z-offset]+' at '+t+' by '+clear);
            report.clearanceMM=min(report.clearanceMM,1000*clear);
            n.fromArray(N,u*3).add(q.fromArray(N,w*3)).add(q.fromArray(N,z*3)).transformDirection(inverse);
            if(!(a.subVectors(B,A).cross(b.subVectors(C,A)).dot(n)>0))
              check(false,'inverted triangle '+[u-offset,w-offset,z-offset]+' t='+t);
            // Check digit sidewalls against the ring axes independently
            // of normals. The former thumb folded inwards near ring 3.
            if(min(u,w,z)-offset<437)continue;
            const x=group(u),y=group(w),h=group(z);
            if(!(x%16&&y%16&&h%16)||x===y&&y===h)continue;
            q.copy(A).add(B).add(C).sub(centres[x]).sub(centres[y]).sub(centres[h]);
            if(!(a.dot(q)>0))check(false,'folded finger '+[x,y,h]+' t='+t);
          }
          report.poses++;
          report.triangles+=(g.end-g.start)/3;
        };
      }
      const jobs=[
        [0,6.9,0], [2,10.77,.623,.37],
        [37,10.43,.682,.441], [47,10.43,.669,.428],
        [54,10.43,.667,.425], [64,10.43,.674,.429]
      ];
      for(const base of [27,168])for(const [id,duration,right,left] of jobs){
        const row=cast[base+id],root=await revision(row,new AbortController().signal);
        const tool=root.getObjectByName(id?'Paddle':'Beech spoon');
        let geo;
        root.traverseVisible(n=>{if(n.geometry?.attributes.position?.array===rig.positions)geo=n.geometry});
        root.userData.animate(0);
        const hands=(id?['R','L']:['R']).map(side=>study(rig.groups.find(g=>g.name==='Hand '+side),
          geo,row.tab+' '+row.name,tool,side==='R'?right:left));
        for(let k=0;k<=48;k++){
          const t=k%48*duration/48;
          root.userData.animate(t);
          tool.updateMatrix();
          inverse.copy(tool.matrix).invert();
          for(const sample of hands)sample(t,k===48);
        }
        report.actors++;
        dispose(root);
      }
      return report;
    }""")
    browser.close()
    print(result)
    assert result["actors"] == 12 and result["hands"] == 22
    assert result["poses"] == 1056 and result["seekMM"] < .01
