"""Check Astra Hummin's two-link thumb in the palm frame through all three waves."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url", help="Server root for docs/")
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    page.goto(args.url.rstrip("/") + "/people/")
    page.wait_for_selector("article")
    print(page.evaluate("""async () => {
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const row=cast.find(r=>r.tab==='Astra' && r.name==='Hummin');
      const guide=await revision(row,new AbortController().signal);
      const [palm,thumb]=guide.children.filter(n=>n.name==='Raised glove');
      const {position,normal}=thumb.geometry.attributes;
      const relative=new T.Matrix4(),point=new T.Vector3();
      // Average the 20 distinct corners, counting the last strip's far rim once.
      function ring(k){
        const center=new T.Vector3();
        const offset=120*Math.min(23,k)+(k===24?1:0);
        for(let j=0;j<20;j++)center.add(point.fromBufferAttribute(position,offset+6*j));
        return center.divideScalar(20).applyMatrix4(relative);
      }
      // Check the casting before applying a pose. The graphite ball must
      // swell between two narrower seats, with enamel on both sides.
      const radius=k=>ring(k).distanceTo(point.fromBufferAttribute(position,120*k));
      const relief=Math.min(radius(6),radius(7))-Math.max(radius(5),radius(8));
      const {color}=thumb.geometry.attributes;
      for(let i=4*120;i<9*120;i++){
        const bearing=i>=5*120 && i<8*120;
        if(!(bearing ? color.getY(i)<.1 : color.getY(i)>.3))
          throw Error('Lost socket contrast at vertex '+i);
      }
      if(!(relief>.001 && radius(4)>radius(6)))throw Error('Flat thumb socket '+relief);

      // Probe the visible back in palm coordinates, independent of tessellation.
      const panel=new T.Mesh(palm.geometry,palm.material);
      const ray=new T.Raycaster();
      const V=(...v)=>new T.Vector3(...v);
      for(const [x,y] of [[.407,.96],[.465,.96],[.435,.932]]){
        ray.set(V(x,y,0),V(0,0,1));
        const hit=ray.intersectObject(panel)[0];
        if(!hit || palm.geometry.attributes.color.getY(hit.face.a)<.6)
          throw Error('Exposed hardware on hand back at '+[x,y]);
      }
      const span=V(.013,.103,.017),across=V(span.y,-span.x,0).normalize();
      const back=V().crossVectors(span,across).normalize();
      const rowCenter=V(.416,.878,.207).addScaledVector(span,.835).addScaledVector(back,.1);
      function depth(mm){
        ray.set(rowCenter.clone().addScaledVector(across,mm/1000),back.clone().negate());
        return ray.intersectObject(panel)[0].distance;
      }
      // Each knuckle should stand proud of its two flanks.
      const knuckles=[-30,-7,15,37].map(x=>(depth(x-8)+depth(x+8))/2-depth(x));
      if(!knuckles.every(h=>h>.002))throw Error('Missing knuckle relief '+knuckles);

      const stats={minInward:1,minLift:1,outward:0,minBend:180,maxBend:0,drift:0,step:0};
      const replay=new Map();
      let lengths,last,heelSpan;
      for(let f=0;f<=1440;f++){
        guide.userData.animate(f/60);
        relative.copy(palm.matrix).invert().multiply(thumb.matrix);
        const heel=ring(0),base=ring(8),pin=ring(13),tip=ring(24);
        const first=pin.clone().sub(base),second=tip.clone().sub(pin);
        // The guide's index lies on the +X side of its thumb. Clearance
        // alone cannot distinguish opposition from a tip pointing away.
        stats.minInward=Math.min(stats.minInward,second.x);
        stats.minLift=Math.min(stats.minLift,first.z);
        if(second.x<=0)stats.outward++;
        const bend=T.MathUtils.radToDeg(first.angleTo(second));
        stats.minBend=Math.min(stats.minBend,bend);
        stats.maxBend=Math.max(stats.maxBend,bend);
        if(!f){
          lengths=[first.length(),second.length()];
          heelSpan=base.distanceTo(heel);
        }
        stats.drift=Math.max(stats.drift,Math.abs(base.distanceTo(heel)-heelSpan),
          Math.abs(first.length()-lengths[0]),Math.abs(second.length()-lengths[1]));
        if(last)stats.step=Math.max(stats.step,tip.distanceTo(last));
        last=tip;
        if([0,45,73,556,978,1029].includes(f))
          replay.set(f,[thumb.matrix.clone(),position.array.slice(),normal.array.slice()]);
      }
      if(!(stats.minInward>0 && stats.minLift>0 && stats.drift<1e-6 && stats.step<.0025))
        throw Error('Guide thumb opposition, rigidity or snap '+JSON.stringify(stats));
      for(const [f,[matrix,points,normals]] of [...replay].reverse()){
        guide.userData.animate(f/60);
        if(!matrix.equals(thumb.matrix) || !points.every((x,i)=>x===position.array[i]) ||
           !normals.every((x,i)=>x===normal.array[i]))throw Error('Replay drift at frame '+f);
      }
      return {...stats,lengths,relief,knuckles,replayed:replay.size};
    }"""))
    browser.close()
