"""Check the two Upgrade gloves in their own rig coordinates at 60 Hz."""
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
    print(page.evaluate("""async ()=>{
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const get=tab=>revision(cast.find(row=>row.name==='Hummin'&&row.tab===tab),new AbortController().signal);
      const V=(...v)=>new T.Vector3(...v);
      const check=(ok,message)=>{if(!ok)throw Error(message)};
      const pose=(array,i)=>V().fromBufferAttribute(array,i);
      function report(name){
        const stats={name,poses:0,minBend:180,maxBend:0,step:0,opposition:1};
        let last=null;
        return {stats,track:(base,hinge,end,index,reset)=>{
          const angle=T.MathUtils.radToDeg(hinge.clone().sub(base).angleTo(end.clone().sub(hinge)));
          stats.minBend=Math.min(stats.minBend,angle);
          stats.maxBend=Math.max(stats.maxBend,angle);
          if(!reset&&last)stats.step=Math.max(stats.step,end.distanceTo(last));
          last=end;
          for(let i=1;i<index.length;i++) {
            const line=new T.Line3(index[i-1],index[i]);
            for(let k=0;k<=8;k++) {
              const pt=hinge.clone().lerp(end,k/8);
              stats.opposition=Math.min(stats.opposition,pt.distanceTo(line.closestPointToPoint(pt,true,V())));
            }
          }
          stats.poses++;
        }};
      }
      const hero=await get('Heroes');
      const gloves=['L','R'].map(side=>{
        const hand=hero.getObjectByName('hand'+side);
        const rings=Array(5).fill().map(()=>[]);
        // Each rigid sleeve runs from the distal pole to the proximal pin.
        for(const mesh of hand.children) {
          const id=mesh.material.userData.blueprintId;
          if(id!=='pearl'&&id!=='ceramicRim')continue;
          for(const d of mesh.userData.digits||[]){
            rings[d.finger][d.joint]={...d,p:mesh.geometry.attributes.position};
          }
        }
        const {stats,track}=report('Heroes '+side);
        const prev=[];
        stats.pinSpacing=1;
        stats.minInward=1;
        stats.minLift=1;
        stats.maxJointGap=0;
        stats.rollFloor=1;
        stats.fingerStep=0;
        const root=part=>pose(part.p,part.offset+part.count-1);
        const end=part=>pose(part.p,part.offset);
        return {stats,frame:(f,mode)=>{
          const reset=!f;
          // The controller precomputes a shoulder-roll hull. Check the
          // actual moving glove against the floor before camera tracking.
          if(mode==='Roll'){
            hand.updateWorldMatrix(true,true);
            for(const mesh of hand.children){
              const p=mesh.geometry.attributes.position, m=mesh.matrixWorld.elements;
              for(let i=0;i<p.count;i++){
                const y=m[1]*p.getX(i)+m[5]*p.getY(i)+m[9]*p.getZ(i)+m[13]-hero.position.y;
                stats.rollFloor=Math.min(stats.rollFloor,y);
              }
            }
          }
          const [a,b]=rings[4];
          // Thumb's flared proximal sleeve has an open skirt at both ends.
          const middle=(part,offset)=>{
            const p=V();
            for(let i=0;i<16;i++)p.add(pose(part.p,part.offset+offset+i*part.count/17));
            return p.divideScalar(16);
          };
          const [base,hinge,tip]=[middle(a,a.count/17-1),middle(a,0),middle(b,0)];
          const [i,j]=rings[side==='L'?0:3];
          // A thumb can clear the index yet point away from it. Measure
          // the distal link towards the fingers, mirrored in wrist space.
          const inward=(side==='L'?1:-1)*(tip.x-hinge.x);
          stats.minInward=Math.min(stats.minInward,inward);
          if(mode==='Emote' && reset)stats.restInward=inward;
          stats.minLift=Math.min(stats.minLift,hinge.z-base.z);
          const socket=middle(b,b.count/17-1);
          stats.maxJointGap=Math.max(stats.maxJointGap,hinge.distanceTo(socket));
          track(base,hinge,tip,[root(i),end(i),end(j)],reset);
          const pins=[];
          for(let k=0;k<4;k++){
            const [first,second]=rings[k];
            check(end(first).distanceTo(root(second))<1e-6,'pin separation '+side+k);
            pins.push(end(first));
            const tip=end(second);
            if(!reset){
              const dist=tip.distanceTo(prev[k]);
              if(dist>stats.fingerStep){stats.tick=[f,mode,k];stats.fingerStep=dist;}
              if(mode==='Roll')stats.rollStep=Math.max(stats.rollStep||0,dist);
            }
            prev[k]=tip;
            if(k)stats.pinSpacing=Math.min(stats.pinSpacing,pins[k-1].distanceTo(pins[k]));
          }
        }};
      });
      for(const [mode,ticks] of [['Emote',150],['Roll',112],['Run',90]]){
        hero.userData.selectAction(mode);
        for(let f=0;f<ticks;f++){
          if(f)hero.userData.animate(f/60,1/60);
          for(const glove of gloves)glove.frame(f,mode);
        }
      }
      for(const {stats:s} of gloves) {
        check(s.rollFloor>0,'roll clearance '+JSON.stringify(s));
        check(s.minBend>12&&s.maxBend<42&&s.maxBend-s.minBend>5,'thumb bend '+JSON.stringify(s));
        check(s.opposition>.014&&s.step<.0012,'thumb glide '+JSON.stringify(s));
        check(s.restInward>.004 && s.minInward>0,'thumb points away from grip '+JSON.stringify(s));
        check(s.minLift>.004 && s.maxJointGap<.0002,'thumb base or hinge '+JSON.stringify(s));
        check(s.pinSpacing>.008&&s.fingerStep<.003&&s.rollStep<.0022,'finger spacing or snap '+JSON.stringify(s));
      }
      dispose(hero);

      const guide=await get('Astra');
      const [,thumb,...plates]=guide.children.filter(n=>n.name==='Raised glove');
      const {position:p,normal:n}=thumb.geometry.attributes;
      const {stats,track}=report('Astra');
      const index=new T.Matrix4();
      const ring=k=>{
        const v=V();
        for(let i=0;i<20;i++)v.add(pose(p,120*Math.min(23,k)+i*6+(k===24?1:0)));
        return v.divideScalar(20);
      };
      let sample,start,flips=0;
      const a=V(),b=V(),c=V();
      for(let f=0;f<=1440;f++){
        guide.userData.animate(f/60);
        if(!f)start=p.array.slice();
        if(f===73)sample=p.array.slice();
        const tip=ring(24);
        index.copy(thumb.matrix).invert();
        const path=[0,.435,.747,1].map((t,i)=>V(.397,.9754+.089*t,.236)
          .applyMatrix4(plates[Math.min(i,2)].matrix).applyMatrix4(index));
        track(ring(8),ring(13),tip,path,f===0);
        for(let i=9*120;i<18*120;i+=3){
          a.fromBufferAttribute(p,i);
          b.fromBufferAttribute(p,i+1).sub(a);
          c.fromBufferAttribute(p,i+2).sub(a);
          if(b.cross(c).dot(a.fromBufferAttribute(n,i))<=0)flips++;
        }
      }
      check(start.every((v,i)=>Math.abs(v-p.array[i])<1e-6),'guide loop drift');
      check(!flips,'thumb crease orientation '+flips);
      check(stats.minBend>15&&stats.maxBend<48&&stats.maxBend-stats.minBend>15,'guide thumb range');
      check(stats.opposition>.028&&stats.step<.0016,'guide flexion '+JSON.stringify(stats));
      guide.userData.animate(73/60);
      check(sample.every((v,i)=>v===p.array[i]),'guide seek drift');
      dispose(guide);
      return [...gloves.map(a=>a.stats),{...stats,flips}];
    }"""))
    browser.close()
