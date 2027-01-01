"""Measure both alternating punch-downs against the posed teeth and fruit."""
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
    result = page.evaluate("""async () => {
      const T=await import('three');
      const {villageModel}=await import('./village-live.js');
      const {villageStudy}=await import('../upgrades/village.js');
      const row=cast.find(r=>r.tab==='Village' && r.name==='Cellar worker');
      const root=villageModel(row,true),w=root.userData.worker;
      villageStudy(root,row);
      const {vat,level,fruit,fragments}=w.vat;
      const plate=w.rake.getObjectByName('Punch-down rake');
      const iron=plate.children[0].geometry;
      iron.computeBoundingBox();
      const skin=fruit.geometry.attributes.position,rest=skin.clone();
      const bits=fragments.geometry.attributes.position,home=fragments.instanceMatrix.array.slice();
      const v=new T.Vector3(),m=new T.Matrix4(),centre=new T.Vector3();
      const {bones,hip,head,chest,sides}=w.rig;
      const probes=[plate,bones[hip],bones[chest],bones[head],...w.palms,...sides.map(s=>bones[s.elbow])];
      // Nine 17 mm teeth at 30.5 mm pitch. Exclude the slots between them.
      function under(x,z){
        const dx=x-centre.x;
        return Math.abs(z-centre.z)<.0495 && Math.abs(dx)<.131 &&
          Math.abs(dx-.0305*Math.round(dx/.0305))<.0085;
      }
      // Track a fixed wet patch common to both footprints, including recovery.
      let core=0,best=Infinity;
      for(let k=0;k<skin.count;k++){
        const d=Math.hypot(skin.getX(k)+vat.position.x+.154,skin.getZ(k)+vat.position.z-.60);
        if(d<best){best=d;core=k}
      }
      const nearby=[];
      for(let i=0;i<fragments.count;i++){
        if(Math.hypot(home[16*i+12]-skin.getX(core),home[16*i+14]-skin.getZ(core))<.06)nearby.push(i);
      }
      function sample(j){
        root.userData.animate(j/60);
        root.updateMatrixWorld(true);
        vat.worldToLocal(plate.getWorldPosition(centre));
        const pose=probes.map(n=>vat.worldToLocal(n.getWorldPosition(new T.Vector3())));
        for(const i of nearby){
          fragments.getMatrixAt(i,m);
          pose.push(new T.Vector3().setFromMatrixPosition(m));
        }
        pose.push(new T.Vector3(0,skin.getY(core),0));
        return pose;
      }
      const error=(a,b)=>Math.max(...a.map((p,i)=>p.distanceTo(b[i])));
      const frames=[],stroke=231; // 3.85 s at 60 Hz, alternating left/right
      let press=0,contact=0,approach=0,penetration=0,grip=0,slip=0,lag=0;
      const heels=[];
      let recovered=0,seam=0,seek=0,transfer=0,depth=0,recoil=0;
      for(let j=0;j<=2*stroke;j++){
        const pose=sample(j),phase=(j%stroke)/stroke;
        frames.push(pose);
        const bottom=centre.y+iron.boundingBox.min.y;
        depth=Math.max(depth,level-bottom);
        for(const [i,palm] of w.palms.entries()){
          w.rake.worldToLocal(palm.getWorldPosition(v));
          grip=Math.max(grip,Math.hypot(v.x,v.z,v.y-(i?.094:-.141)));
          const foot=w.feet[i];
          vat.worldToLocal(foot.ankle.localToWorld(v.copy(foot.heel)));
          if(!j)heels.push(v.clone());
          slip=Math.max(slip,v.distanceTo(heels[i]),Math.abs(v.y));
        }
        if(!j)transfer=-w.dynamics.com[2];
        if(j===120)transfer+=w.dynamics.com[2];
        for(let k=0;k<skin.count;k++){
          const y=skin.getY(k);
          if(j%stroke===0)recovered=Math.max(recovered,Math.abs(y-rest.getY(k)));
          if(phase>.59 || !under(skin.getX(k),skin.getZ(k)))continue;
          if(bottom>level)approach=Math.max(approach,Math.abs(y-Math.min(rest.getY(k),bottom)));
          if(phase>=.44){contact=Math.max(contact,Math.abs(bottom-y));press++}
        }
        for(let i=0;i<fragments.count;i++){
          fragments.getMatrixAt(i,m);
          if(j%stroke===0)for(const k of [12,13,14])
            recovered=Math.max(recovered,Math.abs(m.elements[k]-home[16*i+k]));
          if(Math.abs(m.elements[12]-centre.x)>.16 || Math.abs(m.elements[14]-centre.z)>.08)continue;
          for(let k=0;k<bits.count;k++){
            v.fromBufferAttribute(bits,k).applyMatrix4(m);
            if(under(v.x,v.z))penetration=Math.max(penetration,v.y-bottom);
          }
        }
        if(phase>.59 && bottom>level && bottom<level+.025)
          lag=Math.max(lag,rest.getY(core)-skin.getY(core));
        if(phase>.59)recoil=Math.max(recoil,frames[j-1].at(-1).y-skin.getY(core));
        if(j && (j%stroke===0 || j%stroke===1))seam=Math.max(seam,error(pose,frames[j-1]));
      }
      for(let j=frames.length-1;j>=0;j--)seek=Math.max(seek,error(sample(j),frames[j]));
      return {press,approach,contact,penetration,depth,lag,recovered,recoil,grip,slip,transfer,seam,
        loop:error(frames[0],frames.at(-1)),seek};
    }""")
    browser.close()

samples = result.pop('press')
print(samples, 'tooth samples · peak distances in mm', {k: round(1000*v, 5) for k, v in result.items()})
assert samples > 1000, 'Missing tooth coverage'
assert result['approach'] < .0005 and result['contact'] < .0005, 'Fruit moved away from the teeth'
assert result['penetration'] < .0005, 'Marc crosses the teeth'
assert result['depth'] > .08 and .004 < result['lag'] < .055 and result['recovered'] < .0001, 'Missing press or recovery'
assert result['recoil'] < .0001, 'Skins sank again during withdrawal'
assert result['grip'] < .0005 and result['slip'] < .0005 and result['transfer'] > .04, 'Unbraced press'
assert result['seam'] < .002 and result['loop'] < .0001 and result['seek'] < .0001, 'Discontinuous stroke'
