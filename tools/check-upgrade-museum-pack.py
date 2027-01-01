"""Inspect worn museum backpacks on the live mesh throughout stride, braking and study."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Server rooted at docs/')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.on('console', lambda message: print(message.text, flush=True) if message.type == 'log' else None)
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    page.evaluate("""async () => {
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const temp=new T.Vector3(), ray=new T.Ray();
      function crosses(t,a,b) {
        ray.origin.copy(a);
        ray.direction.subVectors(b,a).normalize();
        return ray.intersectTriangle(t.a,t.b,t.c,false,temp)&&temp.distanceToSquared(a)<a.distanceToSquared(b);
      }
      function edges(t,u) {return crosses(t,u.a,u.b)||crosses(t,u.a,u.c)||crosses(t,u.b,u.c)}
      function bins(box,cb) {
        for(let i=Math.floor(26*box.min.x);i<=26*box.max.x;i++)
          for(let j=Math.floor(26*box.min.y);j<=26*box.max.y;j++)
            for(let k=Math.floor(26*box.min.z);k<=26*box.max.z;k++)cb(10000*i+100*j+k);
      }
      function evaluate(root) {
        const {position:q,labRest:p,astraSurface}=root.geometry.attributes;
        const label=astraSurface.array,ix=root.geometry.index.array;
        const coat=label.indexOf(13),bag=label.indexOf(2,coat),brass=label.indexOf(5,bag),arm=label.indexOf(11,brass);
        // Two 57-station straps and their piping precede the 22 x 14 shell.
        // Restrict collision queries to the wearer's upper body and exclude
        // the brass adjusters that intentionally wrap around the strap itself.
        if(coat<0||brass-bag!==4276||arm<=brass)throw Error('Pack layout changed');
        const web=[bag,bag+1155],panel=bag+2310,shoulder=coat+34*56;
        const pts=new Map(),body=[],gear=[],core=[];
        function add(i) {
          if(!pts.has(i))pts.set(i,new T.Vector3());
          return pts.get(i);
        }
        for(let j=0;j<ix.length;j+=3) {
          const i=ix[j],y=p.getY(i),z=p.getZ(i);
          if(y<.68||y>1.66||z>.24)continue;
          if(i>=brass&&i<arm&&z>0)continue; // shoulder adjusters sit on the strap
          const t=new T.Triangle(add(i),add(ix[j+1]),add(ix[j+2]));
          t.box=new T.Box3(); t.index=i;
          if(i>=bag&&i<brass||i>=brass&&i<arm&&z<-.24) {
            gear.push(t);
            if(i>=panel&&i<panel+308)core.push(t);
          }else body.push(t);
        }
        const {walk,pause,ramp}=root.userData.studioTiming;
        const x=[],rise=[],gap=[],seats=[];
        const back=[...new Set(core.map(t=>t.index).filter(i=>p.getZ(i)>-.18))];
        const lengths=[[],[]];
        const at=(attr,i)=>new T.Vector3().fromBufferAttribute(attr,i);
        let drift=0,hits=0,sockets=0;
        const samples=[...Array.from({length:25},(_,i)=>walk*i/25),walk,walk+.12,walk+.4,walk+pause*.19,walk+pause*.52,walk+pause*.84];
        const poses=new Map();
        for(const time of samples) {
          root.userData.animate(time);
          if(time===samples[9]||time===walk+.12||time===samples.at(-1))
            poses.set(time,q.array.slice(3*bag,3*arm));
          for(const [i,v] of pts)v.fromBufferAttribute(q,i);
          const grid=new Map();
          for(const a of body) {
            a.box.set(a.a,a.a).expandByPoint(a.b).expandByPoint(a.c);
            bins(a.box,key=>{
              if(!grid.has(key))grid.set(key,[]);
              grid.get(key).push(a);
            });
          }
          const search=new T.Box3();
          function clearance(set) {
            let d=.04**2;
            for(const i of set) {
              const v=pts.get(i);
              bins(search.set(v,v).expandByScalar(.008),key=>{
                for(const face of grid.get(key)||[])if(face.index>=coat&&face.index<bag) {
                  d=Math.min(d,face.closestPointToPoint(v,temp).distanceToSquared(v));
                }
              });
            }
            return 1000*Math.sqrt(d);
          }
          for(const a of gear) {
            a.box.set(a.a,a.a).expandByPoint(a.b).expandByPoint(a.c);
            bins(a.box,key=>{
              for(const b of grid.get(key)||[])if(b.box.intersectsBox(a.box)&&(edges(a,b)||edges(b,a))){
                hits++;
                if(hits===1)console.log('First contact',a.index-bag,b.index-coat,time);
              }
            });
          }
          // The last and first few stations of each web should enter the shell.
          for(const [side,base] of web.entries()) {
            let length=0;
            for(let i=1;i<169;i+=3)length+=pts.get(base+i).distanceTo(pts.get(base+i+3));
            lengths[side].push(1000*length);
            seats.push(clearance([base+127,base+130,base+133]));
            for(const [start,dir] of [[1,3],[169,-3]]) {
              const i=base+start;
              if(core.some(t=>crosses(t,pts.get(i),pts.get(i+dir*5))))sockets++;
              const anchor=panel+104;
              const span=attr=>at(attr,i).distanceTo(at(attr,anchor));
              drift=Math.max(drift,Math.abs(span(q)-span(p))*1000);
            }
          }
          gap.push(clearance(back));
          // Express the bottom of the load relative to the posed thorax.
          // Translating or tilting the actor alone cannot pass this check.
          const mid=at(q,shoulder+14),across=at(q,shoulder+42),right=mid.clone().sub(across).normalize();
          const up=at(q,shoulder).sub(at(q,shoulder+28)).cross(right).normalize();
          const load=at(q,panel).sub(mid.lerp(across,.5));
          x.push(1000*load.dot(right));
          rise.push(1000*load.dot(up));
        }
        // Seek from rest back into stride, then braking and study. Check
        // both straps, the whole load and its fittings on each replay.
        let replay=0;
        for(const [time,pose] of poses) {
          root.userData.animate(time);
          for(let i=0;i<pose.length;i++)
            replay=Math.max(replay,Math.abs(pose[i]-q.array[3*bag+i]));
        }
        // Sample one full stride at cruising speed. Project both heights
        // onto the two beats per stride to reject the slower shoulder roll.
        const period=(walk-ramp)/4, count=24;
        const shoulders=new T.Vector2(),bottom=new T.Vector2(),beat=new T.Vector2();
        for(let i=0;i<count;i++) {
          root.userData.animate(ramp/2+period*(1+i/count));
          const angle=4*Math.PI*i/count;
          beat.set(Math.cos(angle),Math.sin(angle));
          shoulders.addScaledVector(beat,(q.getY(shoulder+14)+q.getY(shoulder+42))/2);
          bottom.addScaledVector(beat,q.getY(panel));
        }
        const lag=Math.atan2(shoulders.cross(bottom),shoulders.dot(bottom));
        const span=arr=>+(Math.max(...arr)-Math.min(...arr)).toFixed(2);
        return {hits,sockets,frames:samples.length,seatLow:+Math.min(...seats).toFixed(2),seatHigh:+Math.max(...seats).toFixed(2),
          lagMs:+(1000*period*lag/(4*Math.PI)).toFixed(2),
          gapMin:+Math.min(...gap).toFixed(2),gapMax:+Math.max(...gap).toFixed(2),travel:span(x),rise:span(rise),
          webTravel:Math.max(...lengths.map(span)),rebound:span(rise.slice(25,28)),rest:span(x.slice(-2)),replay,drift:+drift.toFixed(6)};
      }
      const roster=cast.filter(row=>row.tab==='ISG'&&/leather backpack/i.test(row.look));
      if(roster.length!==13)throw Error('Pack roster changed');
      for(const row of roster) {
        const root=await revision(row,new AbortController().signal);
        try {
          const m=evaluate(root);
          const require=(ok,reason)=>{if(!ok)throw Error(row.name+' '+reason)};
          console.log(row.name,JSON.stringify(m));
          require(m.hits===0,'pack enters the wearer');
          require(m.sockets===m.frames*4&&m.drift<.002,'moving strap socket');
          require(m.gapMax<8&&m.seatHigh<5,'floating pack or strap');
          require(m.travel>22&&m.travel<56&&m.rise>7&&m.rise<16,'excessive or absent motion');
          require(m.lagMs>0&&m.lagMs<80,'pack must trail the shoulder rise by less than 80 ms');
          require(m.rebound>.6&&m.rebound<5&&m.rest<5,'damping');
          require(m.webTravel<28,'strap extension');
          require(m.replay<1e-6,'non-repeatable pose');
        } finally {dispose(root)}
      }
    }""")
    browser.close()
