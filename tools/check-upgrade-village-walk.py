"""Revisit Village carries on both sides of each work stop, in model metres."""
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
    results = {}
    for name in ('Harvester', 'Porter'):
        result = page.evaluate("""async name=>{
          const {villageModel}=await import('./village-live.js');
          const {villageStudy}=await import('../upgrades/village.js');
          const {skinPoint}=await import('../life/deformation.js');
          const {dispose}=await import('./models.js');
          const T=await import('three');
          const row=cast.find(r=>r.tab==='Village' && r.name===name);
          const root=villageModel(row,true),worker=root.userData.worker;
          const {g,rig,feet,hip,palms,targets}=worker;
          const {sides,bones}=rig;
          const body=worker.tiers[0][0],attr=body.geometry.attributes;
          villageStudy(root,row);
          const grips=(worker.harvest?[0]:[0,1]).map(i=>
            targets[i].children.find(n=>n.geometry?.type==='CylinderGeometry'));
          const cane=root.getObjectByName('Fruiting cane');
          const load=worker.harvest?.hamper.body || targets[0].parent;
          const soles=[[],[]];
          for(let k=0;k<attr.position.count;k++) {
            if(attr.position.getY(k)<.004) soles[Number(attr.position.getX(k)>0)].push(k);
          }
          const point=new T.Vector3();
          const local=(node,offset)=>g.worldToLocal(node.localToWorld(
            offset?offset.clone():new T.Vector3()));
          const chains=sides.map(s=>[s.shin,s.ankle,s.elbow,s.hand].map(id=>bones[id].position.length()));
          const hz=30,frames=hz*(worker.harvest?18:36);
          let grip=0,length=0,drift=0,floor=0,hold=0,reverse=0,knee=0,bend=0,stance=0;
          let seek=0,replay=0,cargo=0,stopped=0,unsupported=0,low=1,advance=0;
          let fixation=0,watching=0,transfer=0,regrown=0,lean=-Infinity,rest=-Infinity;
          const lifts=[0,0],weighted=[0,0],anchors=[{},{}];
          function sample(j) {
            root.userData.animate(j/hz);
            root.updateMatrixWorld(true);
            const legs=feet.map((f,i)=>{
              const s=sides[i],ankle=local(f.ankle),knee=local(bones[s.shin]);
              const upper=knee.clone().sub(local(bones[s.thigh]));
              const lower=ankle.clone().sub(knee);
              return {ankle,knee,flex:T.MathUtils.radToDeg(upper.angleTo(lower)),
                palm:local(palms[i]),heel:local(f.ankle,f.heel),toe:local(f.ankle,f.toe)};
            });
            return {legs,load:local(load),hip:local(hip),z:g.position.z/g.scale.y,
              head:local(bones[rig.head],new T.Vector3(0,.12,.1)),
              pitch:bones[rig.chest].rotation.x};
          }
          const head=bones[rig.head];
          const pupils=head.children.filter(n=>n.name==='Cornea and iris').map(eye=>{
            const shader={uniforms:{},vertexShader:'',fragmentShader:''};
            eye.material.onBeforeCompile(shader);
            return shader.uniforms.fixation.value;
          });
          const track=[];
          for(let j=0;j<=frames;j++) {
            const now=sample(j),prev=track.at(-1);
            track.push(now);
            body.onBeforeRender();
            const dz=prev?now.z-prev.z:0;
            advance+=dz;
            if(dz>0)lean=Math.max(lean,now.pitch);
            low=Math.min(low,now.hip.y);
            if(prev && dz===0) {
              rest=Math.max(rest,now.pitch);
              stopped++;
              if(!feet.every(f=>f.planted))unsupported++;
            } else if(!feet.some(f=>f.planted))unsupported++;
            // Compare against the metal or wooden cylinder itself.
            for(const [i,handle] of grips.entries())
              grip=Math.max(grip,local(handle).distanceTo(now.legs[i].palm));
            if(worker.harvest) {
              const {berry}=worker.harvest,{reach,drop}=rig.studioWalk;
              // Check both eyes against the fruit centre at the cane
              // and during the first part of each transfer.
              if(berry.visible && reach>.1 && drop<.4) {
                const target=head.worldToLocal(berry.localToWorld(point.set(0,-.027,0)));
                pupils.forEach((p,i)=>{
                  const sign=2*i-1,x=target.x-.033*sign,z=target.z-.083;
                  const yaw=(p.x-33*sign)/12-Math.atan2(x,z);
                  const pitch=(p.y-113.8)/12-Math.atan2(target.y-.113,Math.hypot(x,z));
                  fixation=Math.max(fixation,T.MathUtils.radToDeg(Math.hypot(yaw,pitch)));
                  watching++;
                });
              }
              if(reach===1 && drop>.1 && drop<.9 && berry.visible) {
                transfer++;
                grip=Math.max(grip,local(berry).distanceTo(now.legs[1].palm));
              }
              if(cane.visible && cane.position.z<-.01 && berry.visible)regrown++;
            }
            for(const [i,f] of feet.entries()) {
              const leg=now.legs[i],s=sides[i];
              const links=[local(bones[s.thigh]).distanceTo(leg.knee),leg.knee.distanceTo(leg.ankle),
                local(bones[s.arm]).distanceTo(local(bones[s.elbow])),
                local(bones[s.elbow]).distanceTo(local(bones[s.hand]))];
              links.forEach((d,k)=>length=Math.max(length,Math.abs(d-chains[i][k])));
              let sole=Infinity;
              for(const k of soles[i]) sole=Math.min(sole,skinPoint(body,k,point).y);
              floor=Math.max(floor,-sole);
              if(f.planted) {
                stance=Math.max(stance,leg.flex);
                floor=Math.max(floor,sole);
              } else if(sole>.025) lifts[i]++;
              // Undo the studio's camera tracking. Measure the full hold
              // of each pivot independently, including heel and toe roll.
              for(const key of ['heel','toe']) {
                const p=leg[key].clone();
                if(!f.planted || Math.abs(p.y)>1e-7) {
                  delete anchors[i][key];
                  continue;
                }
                p.z+=now.z;
                anchors[i][key]??=p;
                drift=Math.max(drift,anchors[i][key].distanceTo(p));
              }
              if(f.planted && !feet[1-i].planted && now.hip.x*s.s>.03)weighted[i]++;
              if(!prev)continue;
              const old=prev.legs[i];
              knee=Math.max(knee,leg.knee.distanceTo(old.knee));
              bend=Math.max(bend,Math.abs(old.flex-leg.flex));
              reverse=Math.max(reverse,old.ankle.z-leg.ankle.z-dz);
              if(dz===0)hold=Math.max(hold,leg.ankle.distanceTo(old.ankle));
            }
          }
          // Includes the old failures at 12.600 s (left) and 31.633 s
          // (right). Rewind through every swing, then replay the opening.
          for(let j=frames;j>=0;j--) {
            const actual=sample(j),expected=track[j];
            seek=Math.max(seek,actual.head.distanceTo(expected.head));
            cargo=Math.max(cargo,actual.load.distanceTo(expected.load));
            for(const i of [0,1]) for(const key of ['ankle','knee','palm','heel','toe'])
              seek=Math.max(seek,actual.legs[i][key].distanceTo(expected.legs[i][key]));
          }
          for(let j=0;j<=3*hz;j++) {
            const actual=sample(j),expected=track[j];
            replay=Math.max(replay,actual.hip.distanceTo(expected.hip),actual.load.distanceTo(expected.load));
            for(const i of [0,1]) replay=Math.max(replay,actual.legs[i].ankle.distanceTo(expected.legs[i].ankle));
          }
          dispose(root);
          return {watching,fixation,lean,rest,grip,length,drift,floor,hold,reverse,knee,bend,stance,seek,replay,cargo,
            stopped,unsupported,low,advance,lifts,weighted,transfer,regrown};
        }""", name)
        results[name] = result
        print(name, {k: round(v, 7) if isinstance(v, float) else v for k, v in result.items()}, flush=True)
    browser.close()

    for name, result in results.items():
        assert .025 < result['lean'] - result['rest'] < .075, 'Missing or excessive load recovery'
        assert result['seek'] < .0001 and result['replay'] < .0001, 'Pose depends on frame history'
        assert result['cargo'] < .0001 and result['grip'] < .0005, 'Load or hand slipped'
        assert result['knee'] < .08 and result['bend'] < 18, 'Knee jump at 30 Hz'
        assert result['low'] > .81 and result['stance'] < 39, 'Collapsed support'
        assert result['length'] < .00001, 'Limb stretch'
        assert result['drift'] < .0001 and result['floor'] < .0005, 'Sole skid or floor gap'
        assert result['reverse'] < .0001 and result['hold'] < .0001, 'Backward step or unstable stop'
        assert result['stopped'] > 10 and result['advance'] > 10, 'Missing walk or stop'
        assert min(result['lifts']) > 50 and not result['unsupported'], 'Missing swing or support'
        assert min(result['weighted']) > 50, 'Missing weight transfer'
        if name == 'Harvester':
            assert result['watching'] > 100 and result['fixation'] < 2, 'Lost sight of the bunch'
            assert result['transfer'] > 10 and not result['regrown'], 'Bunch vanished or reappeared'
