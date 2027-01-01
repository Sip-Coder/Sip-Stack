"""Check fitted Equip finger lengths and the knuckle arc."""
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
    print(page.evaluate("""async () => {
      const T = await import('three');
      const {model, dispose} = await import('./models.js');
      const {fitEquipHands, fingerRatio} = await import('../upgrades/equip-hand-fit.js');
      const ids = ['shots-36', 'shots-1', 'shots-25', 'shots-38'];
      const want = [0.773, 0.964, 1, 0.880];
      const report = [];
      function measure(actor) {
        const {position, skinIndex} = actor.geometry.attributes;
        const counts = [];
        for (let i = 0; i < skinIndex.count; i++) counts[skinIndex.getX(i)] = (counts[skinIndex.getX(i)] || 0) + 1;
        let palmBone = -1;
        for (let b = 0; b < actor.skeleton.bones.length; b++) {
          if (counts[b] === 88 && (counts[b + 1] === 80 || counts[b + 1] === 72)) { palmBone = b; break; }
        }
        if (palmBone < 0) throw Error('missing Equip hand');
        const idsOf = bone => {
          const list = [];
          for (let i = 0; i < skinIndex.count; i++) if (skinIndex.getX(i) === bone) list.push(i);
          return list;
        };
        const palm = idsOf(palmBone);
        const n = counts[palmBone + 1] === 72 ? 6 : 5;
        const tips = idsOf(palmBone + 1);
        if (n === 6) tips.push(...idsOf(palmBone + 2));
        const center = (list, from, count, skip) => {
          const point = new T.Vector3();
          const pick = count === 5 ? [0, 1, 4, 6, 8] : [0, 1, 4, 6, 8, 10];
          for (const i of pick) {
            const k = list[from + i + (skip ? (i < 2 ? 2 : 1) : 0)];
            point.add(new T.Vector3().fromBufferAttribute(position, k));
          }
          return point.multiplyScalar(1 / count);
        };
        const fingers = [];
        for (let f = 0; f < 4; f++) {
          const base = 4 * n * f;
          const root = center(palm, 48 + 10 * f, 5, false);
          const bend = center(tips, base, n, false);
          const middle = center(tips, base, n, true);
          const end = center(tips, base + 2 * n, n, true);
          fingers.push({
            rootY: root.y,
            prox: root.distanceTo(bend),
            chain: root.distanceTo(bend) + bend.distanceTo(middle) + middle.distanceTo(end)
          });
        }
        return fingers;
      }
      for (const id of ids) {
        const row = cast.find(entry => entry.image.endsWith('/' + id + '.webp'));
        if (!row) throw Error('missing ' + id);
        const actor = await model(row, new AbortController().signal);
        try {
          const before = measure(actor);
          const spread = Math.max(...before.map(f => f.prox)) - Math.min(...before.map(f => f.prox));
          if (spread > 0.0015) throw Error(id + ' source proximal segments already differ');
          fitEquipHands(actor);
          const after = measure(actor);
          const mid = after[2].chain;
          for (let f = 0; f < 4; f++) {
            const ratio = after[f].chain / mid;
            if (Math.abs(ratio - want[f]) > 0.012) throw Error(id + ' finger ' + f + ' ratio ' + ratio.toFixed(3));
            if (Math.abs(fingerRatio[f] - want[f]) > 1e-6) throw Error('ratio table drifted');
          }
          const prox = after.map(f => f.prox);
          if (Math.max(...prox) - Math.min(...prox) < 0.002) throw Error(id + ' proximal segments stayed equal');
          // Bind +Y is distal, so the middle knuckle must sit furthest along the hand.
          if (!(after[2].rootY > after[3].rootY && after[3].rootY > after[1].rootY && after[1].rootY > after[0].rootY)) {
            throw Error(id + ' knuckle line is not an arc');
          }
          if (after[2].rootY - after[0].rootY < 0.008) throw Error(id + ' little knuckle is not set back');
          report.push(id + ' ' + after.map(f => (f.chain / mid).toFixed(3)).join('/'));
        } finally {
          dispose(actor);
        }
      }
      // Bind-chain checks above cannot see the reader's rebuilt digits.
      const {revision}=await import('../upgrades/revision.js');
      for(const id of [33,36]){
        const row=cast.find(r=>r.image.endsWith('/shots-'+id+'.webp'));
        const actor=await revision(row,new AbortController().signal);
        try {
          const mesh=actor.getObjectByName('Fingertips');
          const src=mesh.geometry.attributes.position;
          const side=id===36?1:0, first=mesh.userData.digits[side][0];
          const wrist=actor.skeleton.bones[actor.userData.equipPanels.getComponent(side+2)+3];
          for(const time of [2,0,actor.userData.duration*.75,2]){
            actor.userData.animate(time);
            const inv=wrist.quaternion.clone().invert();
            const root=[],free=[],breadth=[];
            for(const f of [3,2,1,0]){
              const point=(k,j)=>new T.Vector3().fromBufferAttribute(src,first+144*f+12*k+j)
                .sub(wrist.position).applyQuaternion(inv).divide(wrist.scale);
              const width=k=>point(k,3).distanceTo(point(k,9));
              const taper=width(8)/width(1);
              if(taper<.75||taper>.81)throw Error('distal taper '+taper);
              breadth.push(width(3));
              const base=point(0,0).lerp(point(0,6),.5);
              root.push(-base.y);
              free.push(base.y-point(11,0).y);
            }
            const ratios=free.map(n=>n/free[1]);
            if(ratios.some((r,i)=>Math.abs(r-[.88,1,.94,.72][i])>.014))
              throw Error('visible reach '+ratios);
            if(breadth.some((n,i)=>Math.abs(n/breadth[1]-[.99,1,.93,.81][i])>.01))
              throw Error('PIP breadth '+breadth);
            const arc=(root[1]-root[3])/(.056+root[1]+free[1]);
            if(!(root[1]>root[0]&&root[0]>root[2]&&root[2]>root[3]&&arc>.07&&arc<.08))
              throw Error('MCP arc '+arc);
            if(time===0)report.push('visible '+id+' '+ratios.map(r=>r.toFixed(3)).join('/'));
          }
        } finally {dispose(actor);}
      }
      return report.join('; ');
    }"""))
    browser.close()
