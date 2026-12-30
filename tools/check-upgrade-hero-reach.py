"""Sample both hands against moving outfits through the real studio action clock."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url", help="Server rooted at docs/")
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="no-preference")
    page.on("console", lambda m: print(m.text, flush=True) if m.type == "log" else None)
    page.goto(args.url.rstrip("/") + "/people/")
    page.wait_for_selector("article")
    page.evaluate("""async () => {
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');

      function outfit(actor) {
        const layers=[];
        actor.traverseVisible(n=>{
          if (!n.isMesh || n.isInstancedMesh ||
              !/trouser|seat|pocket|pouch|tailored explorer|hoodie|vest|leg skin/.test(n.name))return;
          const v=Array.from({length:n.geometry.attributes.position.count},()=>new T.Vector3());
          layers.push({n,v,idx:n.geometry.index?.array || v.map((_,i)=>i)});
        });
        if (!layers.length) throw Error('No clothing to check');
        return layers;
      }

      function sample(n) {
        const p=n.geometry.attributes.position;
        // Skip the cuff where wrist and sleeve are intended to overlap.
        const ix=Array.from({length:p.count},(_,i)=>i).filter(k=>p.getY(k)<-.018 && k%3===0);
        if (ix.length<500) throw Error('Missing hand surface');
        let end=0;
        for(let i=1;i<p.count;i++) if(p.getY(i)<p.getY(end))end=i;
        return {n,ix,points:ix.map(()=>new T.Vector3()),end,
          motion:new T.Box3(),last:new T.Vector3(),tip:new T.Vector3()};
      }

      const handbox=new T.Box3(),tri=new T.Triangle(),nearest=new T.Vector3();
      function clearance({n,ix,points},layers) {
        for(let k=0;k<points.length;k++)n.getVertexPosition(ix[k],points[k]).applyMatrix4(n.matrixWorld);
        const {min,max}=handbox.setFromPoints(points).expandByScalar(.004);
        let gap=.004,object='';
        for(const {n:layer,v,idx} of layers){
          for(let k=0;k<idx.length;k+=3){
            const A=v[idx[k]],B=v[idx[k+1]],C=v[idx[k+2]];
            const x=Math.min(A.x,B.x,C.x),X=Math.max(A.x,B.x,C.x);
            if(x>max.x || X<min.x) continue;
            const y=Math.min(A.y,B.y,C.y),Y=Math.max(A.y,B.y,C.y);
            if(y>max.y || Y<min.y) continue;
            const z=Math.min(A.z,B.z,C.z),Z=Math.max(A.z,B.z,C.z);
            if(z>max.z || Z<min.z) continue;
            tri.set(A,B,C);
            for(const P of points) {
              if(P.x<x-gap || P.x>X+gap || P.y<y-gap || P.y>Y+gap || P.z<z-gap || P.z>Z+gap) continue;
              const d=P.distanceToSquared(tri.closestPointToPoint(P,nearest));
              if(d<gap*gap){gap=Math.sqrt(d);object=layer.name}
            }
          }
        }
        return {mm:gap*1000,object};
      }

      for(const name of ['Sippy','Roma']) {
        const row=cast.find(r=>r.tab==='Heroes'&&r.name===name);
        const actor=await revision(row,new AbortController().signal);
        const layers=outfit(actor);
        const hands=['Right hand','Left hand'].map(id=>sample(actor.getObjectByName(id)));
        const mmPerUnit=1000*actor.children[0].scale.x;
        for(const mode of actor.userData.actions) {
          actor.userData.selectAction(mode);
          let shortest=4,where='',jump=0;
          for(const hand of hands)hand.motion.makeEmpty();
          const frames=mode==='Sequence'?810:150;
          for(let f=0;f<frames;f++){
            if(f)actor.userData.animate(f/60,1/60);
            actor.updateMatrixWorld(true);
            // Wrist space isolates flexion from arm and body movement.
            for(const {n,end,tip,last,motion} of hands){
              n.getVertexPosition(end,tip).multiplyScalar(mmPerUnit);
              motion.expandByPoint(tip);
              if(f)jump=Math.max(jump,last.distanceTo(tip));
              last.copy(tip);
            }
            for(const {n,v} of layers)
              for(let k=0;k<v.length;k++)n.getVertexPosition(k,v[k]).applyMatrix4(n.matrixWorld);
            for(const hand of hands) {
              const {mm,object}=clearance(hand,layers);
              if(mm<shortest) {
                shortest=mm;
                where=hand.n.name+' / '+object+' @ '+f;
              }
            }
          }
          const spans=hands.map(({motion})=>motion.getSize(new T.Vector3()).length());
          const finish=hands.map(({tip})=>tip.clone());
          actor.userData.selectAction(mode);
          for(let f=1;f<frames;f++)actor.userData.animate(f/60,1/60);
          for(const [i,{n,end,tip}] of hands.entries()) {
            n.getVertexPosition(end,tip).multiplyScalar(mmPerUnit);
            if(!(tip.distanceTo(finish[i])<1e-6))throw Error('Playback drift '+name+' '+mode);
          }
          console.log(name,mode,frames,'clearance capped at 4 mm',shortest.toFixed(3),where,
            'tip ranges R/L',spans.map(x=>x.toFixed(2)).join('/'),'max step',jump.toFixed(2));
          if(!(spans[0]>1 && spans[1]>.1 && jump<7 && shortest>1)) throw Error(name+' '+mode+' '+where);
        }
        dispose(actor);
      }
    }""")
    browser.close()
