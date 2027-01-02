"""Measure upgraded Village finger clearance and actual carrying and sliding contacts in mm."""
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
      const {villageModel}=await import('./village-live.js');
      const {villageStudy}=await import('../upgrades/village.js');
      const {dispose}=await import('./models.js');
      const T=await import('three');
      const villagers=cast.filter(r=>r.tab==='Village' && r.kind==='Human');
      if(villagers.length!==11) throw Error('Unexpected Village roster');
      for(const row of villagers) {
        const root=villageModel(row,true),actor=root.userData.worker;
        const body=actor.tiers[0][0],a=body.geometry.attributes;
        const {sides,bones}=actor.rig;
        if(a.handDetail)throw Error('Source skin was altered');
        villageStudy(root,row);
        const check=(ok,msg)=>{if(!ok)throw Error(row.name+' · '+msg)};
        const points=sides.map(({fingers,hand})=>[...fingers,[hand]].map((chain,d)=>{
          const vertices=[];
          let nail=0;
          for(let k=0;k<a.position.count;k++) if(chain.includes(a.skinIndex.getX(k))) {
            vertices.push(k);
            if(a.handDetail.getW(k)===3)nail++;
          }
          check(d===5 || nail===45,'Detached nail surface');
          return vertices;
        }));
        for(const [side,{fingers}] of sides.entries()){
          const constrained=['Porter','Oarsman','Stair walker'].includes(row.name) ||
            (row.name==='Harvester' && side===0) ||
            (['Cantina host','Terrace taster'].includes(row.name) && side===1);
          const depth=fingers.slice(0,4).map(([id])=>-bones[id].position.y);
          const lengths=fingers.slice(0,4).map(([,b,c])=>bones[b].position.length()+1.72*bones[c].position.length());
          // Read the distal skin in the straight bind. A changed bone
          // length alone must not pass if the old mesh remains in place.
          const surface=fingers.slice(0,4).map(([base],d)=>actor.rig.bind[base].y-
            Math.min(...points[side][d].map(i=>a.position.getY(i))));
          check(surface.every((x,d)=>Math.abs(x-lengths[d])<1e-6),'pad vs chain '+surface);
          // The bridge joins sectors 4..8 to 2..10 (wrapping through zero).
          // Read the two facing root vertices from the actual joined skin.
          const roots=points[side].slice(0,4).map(ids=>ids.filter(i=>
            a.handDetail.getW(i)===2 && a.handDetail.getY(i)===6));
          check(roots.every(r=>r.length===12),'web topology');
          const web=roots.slice(1).map((r,i)=>(a.position.getY(roots[i][6])+a.position.getY(r[0]))/2);
          const visible=surface.map((v,d)=>v-actor.rig.bind[fingers[d][0]].y+
            ((web[d]??web[2])+(web[d-1]??web[0]))/2);
          const ratios=visible.map(v=>v/visible[1]);
          const arc=(depth[1]-depth[3])/(depth[1]+lengths[1]);
          check(ratios.every((x,i)=>Math.abs(x-[.88,1,.94,.72][i])<.02),'finger reach '+ratios);
          if(constrained)check(surface.every((v,d)=>Math.abs(v/surface[1]-[.899,1,.94,.739][d])<1e-5),'loaded reach');
          if(constrained)check(depth.every(y=>Math.abs(y-.081)<1e-6),'loaded socket '+depth);
          else check(arc>=.07 && arc<=.08 && Math.abs(depth[1]-.0824)<1e-6 &&
            depth[1]>depth[0] && depth[0]>depth[2] && depth[2]>depth[3],'MCP arc '+depth);
          console.log(row.name+' side '+side+' · '+ratios.map(r=>r.toFixed(3))+' · '+
            (constrained?'loaded socket':(100*arc).toFixed(2)+'% arc'));
          for(const skeleton of new Set([actor.skeleton,actor.rig.skeleton,
            ...actor.tiers.flat().map(m=>m.skeleton)])){
            if(!skeleton)continue;
            for(const id of fingers.slice(0,4).flat()){
              const slot=skeleton.bones.indexOf(bones[id]);
              if(slot<0)continue;
              const origin=actor.rig.bind[id].clone().applyMatrix4(skeleton.boneInverses[slot]);
              check(origin.length()<1e-6,'Stale tier inverse '+id);
            }
          }
        }
        const stair=actor.motion?.tread;
        const cooper=row.name==='Cooper';
        const probe=new T.Raycaster(),last=[new T.Quaternion(),new T.Quaternion()];
        let roll=0,hits=0;
        const carrier=row.name==='Porter'||actor.harvest;
        const frame=new T.Matrix4(),local=new T.Matrix4();
        const v=new T.Vector3(),w=new T.Vector3(),axis=new T.Vector3(),p=new T.Vector3();
        const radii=[10.1,10.4,9.7,8.3,11.4],taper=[1.07,.98,.89,.47];
        let min=Infinity,max=-Infinity,clearance=Infinity,guard=Infinity,support=Infinity;
        const held=[0,0];
        // Sample two landings and both directions. Include the actual
        // releases, when the hand is no longer locked to the rail socket.
        const times=stair?[.34,1.45,63.7,64.35,...[4.5,7.1,62.2,67.4].flatMap(t=>
          Array.from({length:22},(_,k)=>t+k/30))]:
          cooper?Array.from({length:151},(_,k)=>k/30):Array.from({length:63},(_,k)=>k/6);
        for(const time of times) {
          root.userData.animate(time);
          root.updateMatrixWorld(true);
          for(const [i,side] of sides.entries()) {
            local.copy(bones[side.hand].matrixWorld).invert();
            const chain=side.fingers.map((links,d)=>{
              const tip=bones[links[2]];
              const pivots=links.map(k=>bones[k].getWorldPosition(new T.Vector3()).applyMatrix4(local));
              pivots.push(tip.position.clone().multiplyScalar(d===4?.80:.72)
                .applyMatrix4(tip.matrixWorld).applyMatrix4(local));
              return pivots.map(pos=>pos.multiplyScalar(1000));
            });
            // Tapered capsule check outside the shared web. A small amount
            // of pad compression is normal. Deep crossings are a failure.
            for(const [d,b] of chain.entries())for(let e=0;e<4;e++)if(d===4||e===d+1) {
              const c=chain[e];
              for(let j=3;j<=12;j++) {
                const k=Math.min(2,j>>2),f=j/4-k;
                v.lerpVectors(b[k],b[k+1],f);
                for(let l=0;l<3;l++){
                  axis.subVectors(c[l+1],c[l]);
                  const g=T.MathUtils.clamp(p.subVectors(v,c[l]).dot(axis)/axis.lengthSq(),0,1);
                  if(l+g<.75)continue;
                  w.lerpVectors(c[l],c[l+1],g);
                  const r=radii[d]*T.MathUtils.lerp(taper[k],taper[k+1],f)+
                    radii[e]*T.MathUtils.lerp(taper[l],taper[l+1],g);
                  clearance=Math.min(clearance,w.distanceTo(v)-r);
                }
              }
            }
            if(cooper) {
              // Check the thumb as it crosses the boundary between a
              // raised hoop and bare oak, independently of the other pads.
              const barrel=actor.targets[i].parent;
              const [base,,tip]=side.fingers[4].map(id=>bones[id]);
              if(time>0)roll=Math.max(roll,last[i].angleTo(base.quaternion));
              last[i].copy(base.quaternion);
              // The pad spans the narrow grooves between planks. A
              // single centre ray can pass through to the inside wall.
              barrel.worldToLocal(tip.localToWorld(v.copy(tip.position).multiplyScalar(.60)));
              const scale=actor.g.getWorldScale(p).x;
              const width=.003*scale/barrel.scale.x;
              axis.set(-v.z,0,v.x).setLength(width);
              let radius=Infinity;
              for(const offset of [0,-1,1]) {
                barrel.localToWorld(w.copy(v).addScaledVector(axis,offset));
                barrel.localToWorld(p.set(0,v.y,0));
                probe.set(w,p.sub(w).normalize());
                const hit=probe.intersectObjects(barrel.children,false)[0];
                if(hit)radius=Math.min(radius,hit.distance/scale);
              }
              check(radius>.003,'Thumb buried in stave');
              if(radius<.016)hits++;
              const joint=bones[side.fingers[1][1]];
              check(Math.abs(joint.rotation.z)>.23,'Rigid inspection hand');
            }
            if(stair && actor.motion.rail && actor.motion.railSide===side.s) {
              const mm=1000/actor.g.scale.y;
              const gaps=points[i].map(()=>Infinity);
              for(const part of root.children) {
                if(!part.visible||part.geometry?.type!=='CylinderGeometry'||part.material.opacity<.05)continue;
                const post=part.scale.x<actor.motion.railRadius*.8;
                frame.copy(part.matrixWorld).invert().multiply(body.matrixWorld);
                for(const [d,vertices] of points[i].entries())for(const k of vertices) {
                  body.getVertexPosition(k,v).applyMatrix4(frame);
                  const dy=Math.max(0,Math.abs(v.y)-.5)*part.scale.y;
                  const gap=mm*(Math.hypot(v.x*part.scale.x,v.z*part.scale.z,dy)-part.scale.x);
                  if(post)support=Math.min(support,gap);
                  else gaps[d]=Math.min(gaps[d],gap);
                }
              }
              guard=Math.min(guard,...gaps);
              if(actor.motion.contact===1){
                held[i]++;
                check(gaps[0]<1 && gaps[1]<2 && gaps[4]<1 && gaps[5]<1,'Rail slip');
              }
            }
            if(!carrier || (actor.harvest&&i===1))continue;
            const grip=actor.targets[i].children.find(c=>c.geometry?.type==='CylinderGeometry');
            const {radiusTop,radiusBottom,height}=grip.geometry.parameters;
            frame.copy(grip.matrixWorld).invert().multiply(body.matrixWorld);
            for(const vertices of points[i].slice(0,5)) {
              let gap=Infinity;
              for(const k of vertices) {
                body.getVertexPosition(k,v).applyMatrix4(frame);
                const radius=T.MathUtils.lerp(radiusBottom,radiusTop,v.y/height+.5);
                if(Math.abs(v.y)<height*.5)gap=Math.min(gap,1000*(Math.hypot(v.x,v.z)-radius));
              }
              min=Math.min(min,gap);
              max=Math.max(max,gap);
              held[i]++;
            }
          }
        }
        check(clearance>-2.2,'Finger crossing '+clearance);
        if(cooper)check(roll<.075 && hits>.91*2*times.length,'Thumb loses contact or jumps');
        if(carrier)check(min>-2.2&&max<.8&&held[0]&&(actor.harvest||held[1]),'Loose grip');
        if(stair)check(held.every(Boolean)&&guard>-2.1&&support>0,'Rail or post intersection');
        console.log(row.name+' · finger clearance '+clearance.toFixed(2)+' mm'+
          (cooper?' · thumb on oak/hoop '+hits+'/'+(2*times.length)+', peak roll '+T.MathUtils.radToDeg(roll).toFixed(2)+'°':'')+
          (carrier?' · carrying pad gap '+min.toFixed(2)+' to '+max.toFixed(2)+' mm':'')+
          (stair?' · rail '+guard.toFixed(2)+' mm, post '+support.toFixed(2)+' mm':''));
        dispose(root);
      }
    }""")
    browser.close()
