"""Study open finger roots and sample contact on posed campus work hands."""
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
    readings = page.evaluate("""async () => {
      const {revision}=await import('../upgrades/revision.js'), {dispose}=await import('./models.js');
      const {TourPeople}=await import('../campus/people.js?v=carry1');
      const T=await import('three');
      let rig;
      for(const key of ['createCrew','fromMesh']) {
        const build=TourPeople[key];
        TourPeople[key]=(...args)=>rig=build(...args);
      }
      const {min,max,hypot}=Math;
      const triangle=new T.Triangle(), probe=new T.Vector3(), normal=probe.clone();
      const p=probe.clone(), centre=probe.clone();
      // Recover the six indexed strips on each held hand. The bottle
      // topology differs from the more common sample grip.
      function strips(hand){
        const indices=rig.indices,out=[];
        for(let j=hand.start;j<hand.end;){
          const first=indices[j],n=max(indices[j+1],indices[j+2])-first;
          let rows=1,start=j;
          do {j+=n*6;rows++;}while(j<hand.end&&indices[j]===first+(rows-1)*n);
          out.push({first,n,rows,start,end:j});
        }
        if(out.length!==6)throw Error('Unexpected hand topology');
        return out;
      }
      const ray=new T.Ray();
      const solo={5:'Brewing trial',6:'Orchard apple',8:'Break coffee'};
      const cellar={38:[.021,.021],39:[.019,.018],41:[.034,.034],49:[.024,.024]};
      const grading=[34,35,44,51,52,53,56,57,58,62];
      const pouring=[50,60,69,86,91,103];
      const vendors=[92,93,94,95,96,97];
      const jobs=[5,6,8,38,39,41,49,...grading,...pouring,...vendors];
      const poses=[0,.33,1.54,2.04,3.22,3.96,5.59,6.88,8.19,9.78];
      let roots=0,faces=0,hands=0,depth=1,worst=0,pad=0;
      let palmFit=0,marketFit=0,palmDepth=0;
      const arch=[];
      for(const base of [27,168])for(const id of jobs) {
        const actor=await revision(cast[base+id],new AbortController().signal);
        const {positions:P,indices:I}=rig;
        const sides=id===6||id===91||id===103?[-1]:solo[id]||vendors.includes(id)?[1]:[-1,1];
        for(const side of sides){
          const hand=rig.groups.find(g=>g.name===(side<0?'Hand R':'Hand L'));
          const [palm,...digits]=strips(hand),right=side<0;
          const name=solo[id]??(cellar[id]?(right?'Right grip':'Left grip'):
            pouring.includes(id)?(right?'Decanter':'Tasting glass'):
            grading.includes(id)?(right?'Right sample':'Left sample'):'Market pairing');
          const held=actor.getObjectByName(name);
          const round=[6,44,56,62,92].includes(id);
          let closest=1,closestPalm=1;
          // Compare in the moving object's local frame. Round samples
          // taper on both sides of the equator and the cup has a flare.
          function clearance({x,y,z}){
            const radius=round?.0408*Math.sqrt(max(0,1-(y/.0419)**2))*(1+.069*y/.0419):
              id===5?.025:id===8?.0348+.0028*(y+.038)/.073:
              cellar[id]?.[right?0:1]??(pouring.includes(id)&&right?.0385:.036);
            return hypot(x,z)-radius;
          }
          const inverse=new T.Matrix4();
          const centres=Array.from({length:16},()=>new T.Vector3());
          ++hands;
          for(const t of poses){
            actor.userData.animate(t);
            if(cellar[id]){
              actor.updateMatrixWorld(true);
              inverse.copy(held.matrixWorld).invert();
            }else{
              held.updateMatrix();
              inverse.copy(held.matrix).invert();
            }
            const fail=why=>{throw Error([base+id,side,t,why].join(' '))};
            // The wrist and web loops have no end caps. Cast across the
            // palm thickness, in its current local frame, and close
            // both ends for the inside test only.
            const dorsal=palm.first+10*palm.n;
            ray.direction.fromArray(P,3*dorsal)
              .sub(probe.fromArray(P,3*(dorsal+Math.floor(palm.n/2)))).normalize();
            if(id===93&&t===2.04){
              const vertex=(row,k)=>new T.Vector3().fromArray(P,3*(palm.first+row*palm.n+k));
              const half=Math.floor(palm.n/2),quarter=Math.round(palm.n/4);
              const across=row=>vertex(row,quarter).sub(vertex(row,palm.n-quarter));
              const length=vertex(11,0).sub(vertex(6,0)).normalize();
              const thickness=vertex(12,0).distanceTo(vertex(12,half).lerp(vertex(12,half+1),.5));
              const rake=Math.abs(across(14).dot(length));
              const width=across(12).length();
              if(!(width>.065&&width<.078&&thickness>.019&&thickness<.027&&rake>.004))
                fail('Unexpected metacarpal arch');
              arch.push({i:base+id,width,thickness,rake});
            }
            let palmGap=1;
            for(let i=palm.first;i<palm.first+palm.n*palm.rows;i++){
              const d=clearance(p.fromArray(P,3*i).applyMatrix4(inverse));
              palmDepth=max(palmDepth,-d);
              palmGap=min(palmGap,Math.abs(d));
            }
            if(vendors.includes(id))marketFit=max(marketFit,palmGap);
            let gap=0;
            for(const {first,n,rows,start,end} of digits){
              // The boundary loop at the finger root is open. All of
              // it must lie below the posed palm even on an open hand.
              for(let i=first;i<first+n;i++){
                p.fromArray(P,3*i);
                ray.origin.copy(p);
                let low=1,hits=0;
                for(let j=palm.start;j<palm.end;j+=3){
                  triangle.a.fromArray(P,3*I[j]);
                  triangle.b.fromArray(P,3*I[j+1]);
                  triangle.c.fromArray(P,3*I[j+2]);
                  if(ray.intersectTriangle(triangle.a,triangle.b,triangle.c,false,probe))hits++;
                  triangle.closestPointToPoint(p,probe);
                  low=min(low,p.distanceToSquared(probe));
                }
                for(const end of [palm.first,palm.first+palm.n*(palm.rows-1)]){
                  triangle.a.fromArray(P,3*end);
                  for(let j=1;j<palm.n-1;j++){
                    triangle.b.fromArray(P,3*(end+j));
                    triangle.c.fromArray(P,3*(end+j+1));
                    if(ray.intersectTriangle(triangle.a,triangle.b,triangle.c,false,probe))hits++;
                  }
                }
                const signed=Math.sqrt(low)*(hits%2?1:-1);
                if(!(signed>.001))fail('Exposed digit '+signed);
                depth=min(depth,signed);roots++;
              }
              let touch=1;
              for(let k=0;k<rows;k++){
                const c=centres[k].set(0,0,0);
                for(let i=first+n*k;i<first+n*(k+1);i++){
                  c.add(p.fromArray(P,i*3));
                  const d=clearance(p.applyMatrix4(inverse));
                  worst=max(worst,-d);
                  if(k>=rows*.55)touch=min(touch,Math.abs(d));
                }
                c.divideScalar(n);
              }
              gap=max(gap,touch);
              // A turned-in triangle faces the centre of its tube.
              for(let j=start;j<end;j+=3){
                const a=I[j],b=I[j+1],d=I[j+2];
                triangle.a.fromArray(P,3*a);triangle.b.fromArray(P,3*b);triangle.c.fromArray(P,3*d);
                centre.copy(centres[Math.floor((a-first)/n)]).add(centres[Math.floor((b-first)/n)])
                  .add(centres[Math.floor((d-first)/n)]).divideScalar(3);
                if(!(triangle.getNormal(normal).dot(triangle.getMidpoint(probe).sub(centre))>0))
                  fail('Folded digit');
                faces++;
              }
            }
            closest=min(closest,gap);
            closestPalm=min(closestPalm,max(gap,palmGap));
          }
          palmFit=max(palmFit,closestPalm);
          pad=max(pad,closest);
        }
        dispose(actor);
      }
      return {roots,faces,hands,depth,worst,pad,palmDepth,palmFit,marketFit,arch};
    }""")
    browser.close()
    print(readings)
    assert readings["hands"] == 94
    assert readings["pad"] < .0011
    assert readings["worst"] < .0005
    assert readings["palmDepth"] < .0005
    assert readings["marketFit"] < .00055
    assert readings["palmFit"] < .0012
    assert len(readings["arch"]) == 2
