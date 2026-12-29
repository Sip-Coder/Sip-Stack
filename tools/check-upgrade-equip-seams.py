"""Check the cloth around walking knees and rolled-sleeve elbow skin at 60 Hz."""
import argparse
import os

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/')+'/people/')
    page.wait_for_selector('article')
    print(page.evaluate("""async ()=>{
      const T=await import('three');
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      // Test every exposed elbow that uses the continuous arm skin.
      const serving=r=>r.image.endsWith("/shots-18.webp") || r.image.endsWith("/shots-25.webp");
      const sampling=r=>r.role==='Cooper' || (/· (Process|Preparation)$/.test(r.location)
        && /^(Cellar worker|Brewer|Distiller|Barista)$/.test(r.role));
      const rows=cast.filter(r=>r.tab==='Sip Equip' && r.kind==='Human' &&
        (r.role==='Grower' || sampling(r) || serving(r) || r.look.includes('tray with three') && r.look.includes('coat')));
      const v=new T.Vector3(),q=v.clone(),w=v.clone(),hit=v.clone();
      const ray=new T.Ray(),matrix=new T.Matrix4();
      const stats={coats:0,growers:0,samplers:0,servers:0,frames:0,sideLift:1,maxRise:0,legGap:1,pocketGap:1,
        peak:0,serveStep:0,minSpan:1,minNormal:1,maxDist:0,cuffDepth:1,fold:1};
      function check(ok,why){if(!ok)throw Error(why)}
      function coat(actor) {
        stats.coats++;
        const {position,skinIndex,restPosition}=actor.geometry.attributes;
        const index=actor.geometry.index.array,bones=actor.skeleton.bones;
        const {x:waist,z:left,w:right}=actor.userData.equipPanels;
        const base=712;
        check(restPosition?.count===position.count && restPosition.array!==position.array,
          'Cloth pattern needs independent coordinates');
        const anchor=restPosition.getZ(base+1);
        const points=Array.from({length:274},()=>new T.Vector3());
        const panels=[],pockets=[];
        const legs=[left-4,right-4].map(j=>({j,start:v.clone(),knee:v.clone(),samples:[]}));
        const vertices=[];
        for(let n=0;n<index.length;n+=3) {
          const a=index[n],b=index[n+1],c=index[n+2];
          const lo=Math.min(a,b,c)-base,hi=Math.max(a,b,c)-base;
          const refs=[a,b,c].map(i=>points[i-base]);
          if(lo>=0 && hi<144)panels.push(refs);
          if(lo>=178 && hi<274)pockets.push(refs);
          for(const leg of legs) {
            if([a,b,c].some(i=>skinIndex.getX(i)!==leg.j))continue;
            if(Math.max(...[a,b,c].map(i=>position.getY(i)))<-.344)continue;
            leg.samples.push([a,b,c].map(i=>vertices[i]??=v.clone()));
          }
        }
        check(panels.length===252 && pockets.length===48,'Missing coat panels');
        const sample=(tri,run)=>{
          for(const [a,b,c] of tri)for(let i=0;i<=2;i++)for(let k=0;k<=2-i;k++) {
            v.copy(a).multiplyScalar((2-i-k)/2).addScaledVector(b,i/2).addScaledVector(c,k/2);
            run();
          }
        };
        const cut=measure=>{
          for(const [a,b,c] of panels) {
            if(v.y<Math.min(a.y,b.y,c.y) || v.y>Math.max(a.y,b.y,c.y))continue;
            if(ray.intersectTriangle(a,b,c,false,hit))measure();
          }
        };
        let swing=0;
        return last=>{
          check(restPosition.getZ(base+1)===anchor,'Moving weave');
          actor.updateMatrixWorld(true);
          matrix.copy(bones[waist].matrixWorld).invert();
          points.forEach((p,i)=>actor.getVertexPosition(base+i,p).applyMatrix4(matrix));
          vertices.forEach((p,i)=>actor.getVertexPosition(i,p).applyMatrix4(matrix));
          swing=Math.max(swing,Math.abs(points[1].y-points[34].y));
          stats.maxRise=Math.max(stats.maxRise,points[0].y+.26);
          // Check both thigh surfaces and edge midpoints against the actual
          // skinned coat. Ignore rays leaving through the open lower hem.
          for(const {j,start,knee,samples} of legs) {
            start.copy(bones[j].position).applyMatrix4(matrix);
            knee.copy(bones[j+1].position).applyMatrix4(matrix);
            sample(samples,()=>{
              if(v.y<-.258 || v.y>.04)return;
              ray.origin.lerpVectors(start,knee,(v.y-start.y)/(knee.y-start.y));
              ray.direction.subVectors(v,ray.origin).normalize();
              cut(()=>stats.legGap=Math.min(stats.legGap,ray.origin.distanceTo(hit)-ray.origin.distanceTo(v)));
            });
          }
          sample(pockets,()=>{
            ray.origin.set(v.x,v.y,1);
            ray.direction.set(0,0,-1);
            cut(()=>stats.pocketGap=Math.min(stats.pocketGap,v.z-hit.z));
          });
          if(last)stats.sideLift=Math.min(stats.sideLift,swing);
        };
      }
      function elbows(actor,row) {
        if(row.role==='Grower') stats.growers++;
        else if(serving(row))stats.servers++;
        else stats.samplers++;
        const step=serving(row)?'serveStep':'peak';
        const {z:left,w:right}=actor.userData.equipPanels;
        const hands=actor.getObjectByName('Fingertips');
        const {position,normal}=hands.geometry.attributes;
        const bones=actor.skeleton.bones;
        const checks=hands.userData.palms.map(({head,end,tail},i)=>{
          const arm=bones[i?right:left],elbow=bones[(i?right:left)+1];
          const upper=v.clone(),lower=v.clone(),along=v.clone();
          const at=(r,j)=>r<10?end+r*28+j:r<13?head+(r-10)*28+j:tail+j;
          const previous=Array.from({length:14*28},()=>new T.Vector3());
          let first=true;
          return ()=>{
            upper.subVectors(arm.position,elbow.position).normalize();
            lower.set(0,-1,0).applyQuaternion(elbow.quaternion);
            along.subVectors(lower,upper).normalize();
            for(let j=0;j<28;j++)for(let r=0;r<=13;r++) {
              v.fromBufferAttribute(position,at(r,j));
              q.fromBufferAttribute(normal,at(r,j));
              const last=previous[r*28+j];
              if(!first)stats[step]=Math.max(stats[step],v.distanceTo(last));
              last.copy(v);
              if(!r) {
                stats.cuffDepth=Math.min(stats.cuffDepth,v.sub(elbow.position).dot(upper)/elbow.scale.y);
                continue;
              }
              const k=at(r-1,j);
              const edge=w.fromBufferAttribute(position,k).negate().add(v);
              stats.minSpan=Math.min(stats.minSpan,edge.length());
              stats.maxDist=Math.max(stats.maxDist,edge.length());
              stats.fold=Math.min(stats.fold,edge.dot(along));
              stats.minNormal=Math.min(stats.minNormal,q.dot(w.fromBufferAttribute(normal,k)));
            }
            first=false;
          };
        });
        return ()=>checks.forEach(run=>run());
      }
      for(const row of rows) {
        const actor=await revision(row,new AbortController().signal);
        try {
          const {duration,animate}=actor.userData;
          const run=(row.role==='Grower' || sampling(row) || serving(row)) ? elbows(actor,row) : coat(actor);
          const count=Math.ceil(duration*60)+2;
          for(let i=0;i<=count;i++) {
            animate(i/60);
            run(i===count);
            stats.frames++;
          }
        }finally{dispose(actor)}
      }
      const report=JSON.stringify(stats);
      check(stats.coats===4 && stats.growers===18 && stats.samplers===9 && stats.servers===2 && stats.frames>8300,report);
      check(stats.legGap>.005 && stats.pocketGap>.0005,report);
      check(stats.maxRise<.05 && stats.sideLift>.03,report);
      check(stats.cuffDepth>.05 && stats.peak<.009 && stats.serveStep<.033 && stats.maxDist<.026,report);
      check(stats.minSpan>.0004 && stats.fold>.0001 && stats.minNormal>.58,report);
      return stats;
    }"""))
    browser.close()
