"""Check sampling posture from the moving arm and palm frames, including the loop seam."""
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
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const rows=cast.filter(r=>r.tab==='Sip Equip' && r.kind==='Human' &&
        /· (Intake|Preparation|Process|Quality|Cooper)$/.test(r.location));
      const v=new T.Vector3(), inv=new T.Quaternion();
      const deg=180/Math.PI, palm=new T.Vector3();
      const miss=(upper,distance,end,offset=0)=>{
        v.set(0,-distance*upper.scale.y,0).applyQuaternion(upper.quaternion).add(upper.position);
        if(offset) v.addScaledVector(palm.set(0,-1,0).applyQuaternion(end.quaternion),offset*end.scale.y);
        return v.distanceTo(end.position);
      };
      const stats={workers:rows.length,arms:0,bend:0,lateral:0,rate:0,segmentError:0,elbowRoom:1};
      for (const row of rows) {
        const actor=await revision(row,new AbortController().signal);
        try {
          const {animate,duration,equipPanels:{x:base,z:left,w:right}}=actor.userData;
          const bones=actor.skeleton.bones,chest=bones[base+1];
          const last=[new T.Quaternion(),new T.Quaternion()],relative=new T.Quaternion();
          for(let k=0;k<=Math.ceil(duration*30)+1;k++) {
            animate(k/30);
            for(const [side,index] of [left,right].entries()) {
              const arm=bones[index],fore=bones[index+1],hand=bones[index+3];
              // In the palm frame -Y points toward the fingers and +Z
              // toward the thumb. Measure the sideways component separately.
              relative.copy(hand.quaternion).invert().multiply(fore.quaternion);
              v.set(0,-1,0).applyQuaternion(relative);
              const flex=deg*Math.acos(T.MathUtils.clamp(-v.y,-1,1));
              const sideBend=deg*Math.asin(Math.min(1,Math.abs(v.z)));
              stats.bend=Math.max(stats.bend,flex);
              stats.lateral=Math.max(stats.lateral,sideBend);
              if(k) stats.rate=Math.max(stats.rate,deg*relative.angleTo(last[side]));
              last[side].copy(relative);
              // Both arm segments must end on their actual joint centres.
              stats.segmentError=Math.max(stats.segmentError,miss(arm,.311,fore),miss(fore,.261,hand,.056));
              // Conservative trunk check on the elbow centre in chest space.
              v.subVectors(fore.position,chest.position).applyQuaternion(inv.copy(chest.quaternion).invert())
                .divide(chest.scale);
              stats.elbowRoom=Math.min(stats.elbowRoom,Math.hypot(v.x,1.18*v.z));
              stats.arms++;
            }
          }
        } finally { dispose(actor); }
      }
      // Pouring and serving have faster transitions than inspection.
      // Check both arms, including the hand returning to the counter.
      stats.counterBend=stats.elbowStep=0;
      // Each clip has a different grip. Bound each peak below its own
      // pre-adjustment maximum rather than hiding outliers in a total.
      const limits=[[10,33],[28,36],[54,35],[62,35.5],[70,37.5],[78,34],
                    [86,35.5],[94,37.5],[102,34],[110,39.5],[118,36]];
      for(const [id,limit] of limits){
        const row=cast.find(r=>r.image.endsWith('/shots-'+id+'.webp'));
        const actor=await revision(row,new AbortController().signal);
        try {
          const {animate,duration,equipPanels:{z,w}}=actor.userData;
          const last=[v.clone(),v.clone()],down=new T.Vector3(0,-1,0);
          for(let i=0;i<=Math.ceil(duration*60);i++){
            animate(i/60);
            for(const [side,j] of [z,w].entries()){
              const b=actor.skeleton.bones,fore=b[j+1],hand=b[j+3];
              if(i)stats.elbowStep=Math.max(stats.elbowStep,last[side].distanceTo(fore.position));
              last[side].copy(fore.position);
              v.copy(down).applyQuaternion(fore.quaternion);
              palm.copy(down).applyQuaternion(hand.quaternion);
              const bend=deg*v.angleTo(palm);
              if(bend>=limit)throw Error('Wrist bend '+bend+' on '+id+' at '+i/60);
              stats.counterBend=Math.max(stats.counterBend,bend);
              stats.segmentError=Math.max(stats.segmentError,miss(b[j],.311,fore),miss(fore,.261,hand,.056));
            }
          }
        } finally {dispose(actor);}
      }
      return stats;
    }""")
    print(result)
    assert result["workers"] == 61 and result["arms"] > 17000
    assert result["bend"] < 37 and result["lateral"] < 35
    assert result["elbowRoom"] > .23 and result["segmentError"] < 1e-6
    assert result["rate"] < 10
    assert result["elbowStep"] < .035
    browser.close()
