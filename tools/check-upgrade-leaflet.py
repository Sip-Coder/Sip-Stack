"""Check posed ISG visitor hands, digit spacing and the two paper surfaces."""
import argparse
import os

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url")
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    page.goto(args.url.rstrip("/")+"/people/")
    page.wait_for_selector("article")
    result = page.evaluate("""async ()=>{
      const T=await import("three");
      const {tourModel}=await import("./tour-live.js");
      const {dispose}=await import("./models.js");
      const {museumStudy}=await import("../upgrades/museum.js");
      let hands=0,readers=0,poses=0,penetration=0,maxGap=0,tipSpacing=1,edgeClearance=1,wrist=0,stretch=0;
      for(const row of cast.filter(r=>r.tab==='ISG')){
        const actor=await tourModel(row,new AbortController().signal,true);
        const spec=actor.userData.wardrobe;
        museumStudy(actor);
        const pose=spec.studioPose;
        let groups;
        spec.studioPose=(m,...args)=>{
          groups=m.groups;
          return pose(m,...args);
        };
        const {walk,pause}=spec.studioTiming;
        const {position}=actor.geometry.attributes;
        const point=j=>new T.Vector3().fromBufferAttribute(position,j);
        const check=(ok,msg)=>{if(!ok)throw Error(row.name+' '+msg)};
        actor.userData.animate(0);
        const fingers=groups.filter(g=>g.name.startsWith('Hand '));
        const paper=groups.find(g=>g.name==='Folded guide');
        check(!!paper===spec.reader && fingers.length===2,'incorrect hand assignments');
        hands+=fingers.length;
        if(paper) readers++;
        // The pinch retains five 33 × 16 digit surfaces. Free hands
        // use connected webs and rounded tips on the new control cage.
        const stride=33*16;
        const schedule=paper?[0,.86,walk,...[.16,.275,.44,.56,.72,.83,.95].map(u=>walk+u*pause)]:[0,.67,walk+.4*pause];
        for(const t of schedule){
          actor.userData.animate(t);
          poses++;
          for(const hand of fingers){
            const base=hand.to/3-5*stride;
            const tips=[];
            for(let j=0;j<5;j++){
              const tip=hand.held?point(base+(j+1)*stride-1):
                point(hand.vert+[297,393,489,585,673][j]);
              check(Number.isFinite(tip.length()),'invalid fingertip');
              for(const previous of tips)tipSpacing=Math.min(tipSpacing,tip.distanceTo(previous));
              tips.push(tip);
            }
            if(!hand.held) continue;
            const fore=groups.find(g=>g.name==='Forearm L');
            const ring=(start,n)=>{
              const center=new T.Vector3();
              for(let j=0;j<n;j++)center.add(point(start+j));
              return center.divideScalar(n);
            };
            const knuckles=new T.Vector3();
            for(let i=0;i<4;i++)knuckles.add(ring(base+stride*i+5*16,16));
            const joint=ring(fore.vert,10).lerp(ring(fore.to/3-10,10),.19/.24);
            const angle=joint.clone().sub(ring(fore.vert,10)).angleTo(knuckles.divideScalar(4).sub(joint));
            wrist=Math.max(wrist,angle*180/Math.PI);
            // Use the flat region beneath the pinch and invert the actual
            // posed basis to remove any torso rotation, bank or scale.
            const at=(u,v,side=0)=>point(paper.vert+17*v+u+425*side);
            const origin=at(16,12);
            stretch=Math.max(stretch,
              Math.abs(origin.distanceTo(at(8,12))-.1143/2),
              Math.abs(origin.distanceTo(at(16,16))-.1679/6));
            const matrix=new T.Matrix4().makeBasis(
              origin.clone().sub(at(8,12)).divideScalar(.1143/2),
              at(16,16).sub(origin).divideScalar(.1679/6),
              origin.clone().sub(at(16,12,1)).divideScalar(.0024)
            ).setPosition(origin).invert();
            const gap=[1,1,1,1,1];
            for(let k=hand.vert;k<hand.to/3;k++){
              const p=point(k).applyMatrix4(matrix);
              const finger=Math.floor((k-base)/stride);
              if(finger<0) {
                edgeClearance=Math.min(edgeClearance,Math.hypot(Math.max(0,p.x),Math.max(0,p.z,-.0024-p.z)));
                continue;
              }
              if(p.x>0)continue;
              // Test the full pad and the maximum relief of the print.
              const dist=finger===4?-.00259-p.z:p.z-.00044;
              gap[finger]=Math.min(gap[finger],dist);
            }
            penetration=Math.max(penetration,-Math.min(...gap));
            maxGap=Math.max(maxGap,Math.max(...gap));
          }
        }
        dispose(actor);
      }
      return {hands,readers,poses,penetration,maxGap,tipSpacing,edgeClearance,wrist,stretch};
    }""")
    print(result)
    browser.close()
    assert result["hands"] == 72 and result["readers"] == 12
    assert result["penetration"] < .0001 and result["maxGap"] < .00045
    assert result["tipSpacing"] > .017 and result["edgeClearance"] > .0005
    assert result["wrist"] < 45 and result["stretch"] < .0001
