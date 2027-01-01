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
      function strips(hand,who){
        const indices=rig.indices,out=[];
        for(let j=hand.start;j<hand.end;){
          const first=indices[j],n=max(indices[j+1],indices[j+2])-first;
          let rows=1,start=j;
          do {j+=n*6;rows++;}while(j<hand.end&&indices[j]===first+(rows-1)*n);
          out.push({first,n,rows,start,end:j});
        }
        if(out.length!==6)throw Error('Unexpected hand topology '+who+' '+hand.name+' '+JSON.stringify(out).slice(0,184));
        return out;
      }
      // The round grip is a single surface. Check opposite edges across
      // every web and the thumb base. The only boundary is the wrist.
      function joinedHand(hand){
        const {indices}=rig, edges=new Set();
        for(let j=hand.start;j<hand.end;j+=3){
          for(let k=0;k<3;k++){
            const a=indices[j+k]-hand.vert,b=indices[j+(k+1)%3]-hand.vert;
            if(a===b || a<0 || a>=681 || edges.has(a*681+b))
              throw Error('Invalid hand triangle');
            edges.add(a*681+b);
          }
        }
        let rim=0;
        for(const edge of edges){
          const a=Math.floor(edge/681),b=edge%681;
          if(edges.has(b*681+a))continue;
          if(a>=10 || b>=10)throw Error('Unsewn hand edge');
          rim++;
        }
        if(rim!==10)throw Error('Open wrist loop');
        const digits=[];
        let start=hand.end-(4*11+10)*48-5*18;
        for(let f=0;f<5;f++){
          const first=hand.vert+209+96*f,rows=f===4?11:12,end=start+(rows-1)*48;
          digits.push({first,n:8,rows,start,end});
          start=end+18; // Six triangles close each tip.
        }
        return [{first:hand.vert,n:1,rows:182},...digits];
      }
      // Service grips use a variable-width bridge to the first four
      // digits. The rest of the indexed strips still have fixed widths.
      function serviceHand(hand){
        const wide=(hand.to-hand.from)/3===1157;
        const n=wide?23:11, w=wide?9:8;
        let first=hand.vert+19*n, start=hand.start+108*n;
        const palm={first:hand.vert,n,rows:19,start:hand.start,end:start};
        const digits=[];
        for(let f=0;f<5;f++) {
          const rows=wide?16:f===4?11:12;
          const end=start+6*w*(rows-1);
          const sewn=f<4;
          digits.push({first,n:w,rows,start,end,sewn});
          start=end;
          first+=rows*w;
        }
        if(start!==hand.end)throw Error('Unexpected service hand layout');
        return [palm,...digits];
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
      const fruit={hands:0,heel:1,taper:0,pinky:0,opposition:1,padGap:0,facetDepth:0};
      for(const base of [27,168])for(const id of jobs) {
        const actor=await revision(cast[base+id],new AbortController().signal);
        const {positions:P,indices:I}=rig;
        const sides=id===6||id===91||id===103?[-1]:solo[id]||vendors.includes(id)?[1]:[-1,1];
        for(const side of sides){
          const hand=rig.groups.find(g=>g.name===(side<0?'Hand R':'Hand L'));
          const round=[6,44,56,62,92].includes(id);
          const serving=[39,50,60,69,86].includes(id);
          const [palm,...digits]=round?joinedHand(hand):serving?serviceHand(hand):strips(hand,base+id);
          const right=side<0;
          const name=solo[id]??(cellar[id]?(right?'Right grip':'Left grip'):
            pouring.includes(id)?(right?'Decanter':'Tasting glass'):
            grading.includes(id)?(right?'Right sample':'Left sample'):'Market pairing');
          const held=actor.getObjectByName(name);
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
            if(!round){
              const dorsal=palm.first+10*palm.n;
              ray.direction.fromArray(P,3*dorsal)
                .sub(probe.fromArray(P,3*(dorsal+Math.floor(palm.n/2)))).normalize();
            }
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
            for(const {first,n,rows,start,end,sewn} of digits){
              // The boundary loop at the finger root is open. All of
              // it must lie below the posed palm even on an open hand.
              if(!round&&!sewn)for(let i=first;i<first+n;i++){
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
                for(let v=0;v<n;v++){
                  // Read the real connected base from the triangle indices.
                  // Spare bind entries can differ while the fingers open.
                  const i=round&&k===0?I[start+6*v]:first+n*k+v;
                  c.add(p.fromArray(P,i*3));
                  const d=clearance(p.applyMatrix4(inverse));
                  worst=max(worst,-d);
                  if(k>=rows*.55)touch=min(touch,Math.abs(d));
                }
                c.divideScalar(n);
              }
              gap=max(gap,touch);
              // The first ring can share an index with a neighboring web.
              const station=i=>i>=first&&i<first+rows*n?Math.floor((i-first)/n):0;
              // A turned-in triangle faces the centre of its tube.
              for(let j=start;j<end;j+=3){
                const a=I[j],b=I[j+1],d=I[j+2];
                triangle.a.fromArray(P,3*a);triangle.b.fromArray(P,3*b);triangle.c.fromArray(P,3*d);
                centre.copy(centres[station(a)]).add(centres[station(b)])
                  .add(centres[station(d)]).divideScalar(3);
                if(!(triangle.getNormal(normal).dot(triangle.getMidpoint(probe).sub(centre))>0))
                  fail('Folded digit '+first+' face '+(j-start)/3);
                faces++;
              }
            }
            if(round){
              // Inspect the posed skin in fruit coordinates. Check the
              // ulnar heel relative to the wrist-to-pinky chord.
              const point=i=>new T.Vector3().fromArray(P,3*(hand.vert+i)).applyMatrix4(inverse);
              if(t===0){
                fruit.hands++;
                const chord=point(42).lerp(point(162),.5);
                const outward=point(102).sub(point(112)).normalize();
                fruit.heel=min(fruit.heel,point(102).sub(chord).dot(outward));
                const width=(f,k)=>point(209+96*f+k*8+2).distanceTo(point(209+96*f+k*8+6));
                for(let f=0;f<4;f++)
                  fruit.taper=max(fruit.taper,width(f,5)/width(f,3));
                fruit.pinky=max(fruit.pinky,width(3,8)/width(1,8));
              }
              if(id===6){
                // Pia keeps all five pads on the apple throughout the turn.
                fruit.padGap=max(fruit.padGap,gap);
                const radial=f=>{
                  const c=new T.Vector3();
                  for(let j=0;j<8;j++)c.add(point(209+96*f+8*8+j));
                  c.y=0;
                  return c.normalize();
                };
                fruit.opposition=min(fruit.opposition,-radial(4).dot(radial(0)));
                // A triangle can cut into the curved peel even when all
                // three vertices clear it. Sample the actual face centres.
                for(let j=hand.start;j<hand.end;j+=3){
                  const c=point(I[j]-hand.vert).add(point(I[j+1]-hand.vert))
                    .add(point(I[j+2]-hand.vert)).divideScalar(3);
                  fruit.facetDepth=max(fruit.facetDepth,-clearance(c));
                }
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
      return {roots,faces,hands,depth,worst,pad,palmDepth,palmFit,marketFit,arch,fruit};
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
    fruit = readings["fruit"]
    assert fruit["hands"] == 16
    assert .0045 < fruit["heel"] < .008
    assert .79 < fruit["taper"] < .85 and .70 < fruit["pinky"] < .76
    assert fruit["opposition"] > .94
    assert fruit["padGap"] < .00032 and fruit["facetDepth"] < .00035
