"""Measure the picker against both rendered stems and the slatted lug."""
import argparse
import os

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Server rooted at docs/')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    print(page.evaluate("""async () => {
      const T=await import('three');
      const frame=document.createElement('iframe');
      frame.hidden=true;
      frame.src='../astra/index.html#people';
      await new Promise(resolve=>{frame.onload=resolve;document.body.append(frame)});
      const pose=(t,arms,legs)=>frame.contentWindow.astraPose('picker',1,t,true,null,arms,legs)[0].mesh.v;
      const vec=a=>new T.Vector3().fromArray(a);
      const fps=50,frames=5.3*fps,feet={},elbows={'-1':[],1:[]};
      let upper=0,fore=0,slip=0,reach=0,gap=0,release=0,clearance=Infinity;
      let bunchGap=Infinity,wallGap=Infinity;
      let first,lowest,returning,hipStart,kneeStart,shoulderStart,drop,kneeTravel,shoulderDrop;
      function sample(t){
        let hip,knee,shoulder,hand,arms=0,legs=0;
        const v=pose(t,(s,a,b,c,d)=>{
          arms++;
          const root=vec(a),elbow=vec(b),wrist=vec(c);
          upper=Math.max(upper,Math.abs(root.distanceTo(elbow)-.316));
          fore=Math.max(fore,Math.abs(elbow.distanceTo(wrist)-.282));
          reach=Math.max(reach,root.distanceTo(wrist)/.598);
          if(s>0){hand=vec(d);shoulder=root}
          if(t!==2.65)elbows[s].push(elbow);
        },(s,h,k,ankle,heel,toe)=>{
          legs++;
          feet[s]??=[vec(heel),vec(toe)];
          slip=Math.max(slip,feet[s][0].distanceTo(vec(heel)),feet[s][1].distanceTo(vec(toe)));
          if(s>0){hip=vec(h);knee=vec(k)}
        });
        if(arms!==2||legs!==2)throw Error('Missing picker joints');
        if(!t){hipStart=hip;kneeStart=knee;shoulderStart=shoulder}
        if(t===2.65){
          drop=hipStart.y-hip.y;
          kneeTravel=knee.distanceTo(kneeStart);
          shoulderDrop=shoulderStart.y-shoulder.y;
        }
        const bytes=new Uint8Array(v.buffer,v.byteOffset,v.byteLength);
        let distance=Infinity,stems=0;
        // Read the actual berry vertices from both racemes. A floor-only
        // test misses a delivered bunch going right through the last one.
        const bounds=[new T.Box3(),new T.Box3()],point=new T.Vector3();
        for(let k=0;k<v.length;k+=7){
          const j=k*4+24;
          if(bytes[j+3]===9){
            point.fromArray(v,k);
            bounds[stems-1].expandByPoint(point);
            clearance=Math.min(clearance,point.y-.3155);
            if(point.y<.4645)wallGap=Math.min(wallGap,.1505-Math.abs(point.x+3.17),.1535-Math.abs(point.z-20.46));
          }
          // Each cane is a capped five-sided tube. Its first quad is
          // followed by two cap triangles starting at their centres.
          if(bytes[j+3]!==4||bytes[j]!==0x82||bytes[j+1]!==0x63||bytes[j+2]!==0x28)continue;
          const stem=new T.Line3(new T.Vector3().fromArray(v,k+6*7),new T.Vector3().fromArray(v,k+9*7));
          if(Math.abs(stem.distance()-Math.hypot(.032,.076))>.00001)throw Error('Invalid cane at '+t);
          distance=Math.min(distance,stem.closestPointToPoint(hand,true,new T.Vector3()).distanceTo(hand));
          stems++;
          k+=(5*12-1)*7;
        }
        if(stems!==2)throw Error('Expected two stems at '+t);
        const [a,b]=bounds;
        if(a.isEmpty()||b.isEmpty())throw Error('Missing berry geometry');
        const separation=Math.max(...['x','y','z'].map(axis=>Math.max(
          a.min[axis]-b.max[axis],b.min[axis]-a.max[axis])));
        bunchGap=Math.min(bunchGap,separation);
        if(t<=2.65||t===5.3)gap=Math.max(gap,distance);
        if(t===3.1)release=distance;
        return v;
      }
      for(let i=0;i<=frames;i++){
        const v=sample(i/fps);
        if(!i)first=v;
        if(i===132)lowest=sample(2.65);
        if(i===155)returning=v;
      }
      let seam=0,reversal=0;
      for(const track of Object.values(elbows)){
        seam=Math.max(seam,track[0].distanceTo(track[frames]));
        // Change of elbow displacement across adjacent 20 ms steps,
        // including the reversal at the lug and the wrap at the vine.
        for(let i=0;i<frames;i++){
          const delta=track[(i+frames-1)%frames].clone().add(track[(i+1)%frames]);
          reversal=Math.max(reversal,delta.addScaledVector(track[i],-2).length());
        }
      }
      const stats={poses:frames+2,upper,fore,slip,reach,gap,release,clearance,bunchGap,wallGap,drop,kneeTravel,shoulderDrop,seam,reversal};
      if(!(upper<.0001&&fore<.0001&&slip<.0001&&reach<.95&&gap<.0001&&release>.02&&
           bunchGap>0&&wallGap>0&&clearance>=-.0001&&clearance<.003&&drop>.15&&kneeTravel>.07&&shoulderDrop>.25&&
           seam<.0001&&reversal<.003))throw Error(JSON.stringify(stats));
      function same(a,b,t){
        const words=v=>new Uint32Array(v.buffer,v.byteOffset,v.length);
        const other=words(b);
        if(a.length!==b.length||!words(a).every((x,i)=>x===other[i]))throw Error('Replay changed at '+t);
      }
      for(const [t,v] of [[5.3,first],[3.1,returning],[2.65,lowest],[0,first]])same(v,pose(t),t);
      return stats;
    }"""))
    browser.close()
