"""Check actual posed workwear, including the original barista failure frame."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    page.goto(args.url.rstrip('/') + '/people/')
    page.wait_for_selector('article')
    print(page.evaluate("""async () => {
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const T=await import('three');
      const rows=cast.filter(r=>r.tab==='Sip Equip' && /apron/.test(r.look));
      let towels=0, poses=0, pocketGap=Infinity, towelGap=Infinity, widestSeam=0;
      const p=new T.Vector3(), q=new T.Vector3(), hit=new T.Vector3();
      const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,0,-1));
      for(const row of rows) {
        const actor=await revision(row,new AbortController().signal);
        const check=(ok,why)=>{if(!ok) throw Error(row.image+' '+why);};
        try {
          const {index,attributes:{position,skinIndex}}=actor.geometry;
          const waist=actor.userData.equipPanels.x;
          const hips=actor.skeleton.bones[waist];
          const ids=Array.from({length:position.count},(_,i)=>i);
          const shirt=ids.find(i=>skinIndex.getX(i)===waist && position.getY(i)===Math.fround(.041));
          const skirt=ids.find(i=>skinIndex.getX(i)===waist+2);
          const bib=shirt+344;
          const towel=actor.getObjectByName('Folded service towel');
          check(Boolean(towel)===/stitched pen pocket/.test(row.look),'missing or extra towel');
          if(towel) {
            towels++;
            check(towel.parent===hips && actor.getObjectByName('Towel rail')?.parent===hips,'unbound towel');
            for(let i=0;i<index.count;i+=3) {
              const a=index.getX(i);
              if(a>=bib+258 && a<bib+306) check(a===index.getX(i+1) && a===index.getX(i+2),'old towel visible');
            }
            towel.geometry.computeBoundingBox();
            const box=towel.geometry.boundingBox;
            const pants=ids.filter(i=>i>=skirt-96 && i<skirt);
            // Both cloth and hip are rigid to the waist. Compare the entire
            // width of the hips, including their outermost point.
            const hipEdge=Math.max(...pants.map(i=>position.getX(i)));
            towelGap=Math.min(towelGap,box.min.x-hipEdge);
            check(box.max.z<.05 && box.min.y<-.105 && box.max.y>.065,'towel left the belt');
          }
          const under=ids.filter(i=>(i>=shirt && i<shirt+48 || i>=skirt-96 && i<skirt)
            && position.getY(i)>=.04 && position.getY(i)<.085);
          const panel=Array.from({length:54},()=>new T.Vector3());
          const faces=[];
          for(let i=0;i<index.count;i+=3) {
            const tri=[0,1,2].map(j=>panel[index.getX(i+j)-skirt]);
            if(tri.every(Boolean)) faces.push(tri);
          }
          const inverse=new T.Matrix4();
          const pocket=Array.from({length:18},()=>new T.Vector3());
          const samples=Array.from({length:32},(_,i)=>i*actor.userData.duration/32);
          for(const t of [...samples,55/60]) {
            actor.userData.animate(t);
            actor.updateMatrixWorld(true);
            inverse.copy(hips.matrixWorld).invert();
            poses++;
            for(const i of under) {
              actor.getVertexPosition(i,p).applyMatrix4(inverse);
              check(Math.hypot(p.x/.164,p.z/.122)<.96,'shirt or trousers pierce the waistband');
            }
            for(const [a,b] of [[0,100],[2,101],[18,104],[27,107],[36,110],
                                [16,162],[17,164],[26,168],[35,171],[44,174]]) {
              actor.getVertexPosition(bib+a,p);
              actor.getVertexPosition(bib+b,q);
              widestSeam=Math.max(widestSeam,p.distanceTo(q));
            }
            // The carriers' pocket used to cut through the knee bend
            // between its top and bottom rows, despite all corners clearing.
            panel.forEach((v,i)=>actor.getVertexPosition(skirt+i,v));
            pocket.forEach((v,i)=>actor.getVertexPosition(skirt+72+i,v));
            for(let j=0;j<9;j++) {
              const lo=pocket[j<2?j:j*2], hi=pocket[j<2?j+2:j*2+1];
              for(let k=0;k<=8;k++) {
                p.lerpVectors(lo,hi,k/8);
                ray.origin.set(p.x,p.y,.8);
                let front=-Infinity;
                for(const [a,b,c] of faces)
                  if(ray.intersectTriangle(a,b,c,false,hit)) front=Math.max(front,hit.z);
                check(Number.isFinite(front),'pocket missed the apron');
                pocketGap=Math.min(pocketGap,p.z-front);
              }
            }
          }
        } finally {dispose(actor);}
      }
      if(rows.length!==27 || towels!==9 || towelGap<.003 || widestSeam>.0001 || pocketGap<.001)
        throw Error(JSON.stringify({towels,widestSeam,pocketGap,towelGap}));
      return {aprons:rows.length,towels,poses,widestSeam,pocketGap,towelGap};
    }"""))
    browser.close()
