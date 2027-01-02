"""Check the shared body canon and the campus and village studio copies."""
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
    result = page.evaluate("""async () => {
      const canon = await import('../upgrades/body-proportions.js');
      const {revision} = await import('../upgrades/revision.js');
      const {villageModel} = await import('./village-live.js');
      const {villageStudy} = await import('../upgrades/village.js');
      const fail = (message) => { throw Error(message); };
      if (canon.BODY_CANON.version !== 1) fail('Canon version changed');
      if (typeof canon.segmentLengths !== 'function' || typeof canon.canonFor !== 'function') fail('Missing canon helpers');
      const male = canon.segmentLengths(1.7562, {sex:'male'});
      if (Math.abs(male.upperArm / male.forearm - canon.BODY_CANON.male.upperOverFore) > 0.01) fail('Male arm ratio');
      if (canon.BODY_CANON.female.biacromialOverHip >= canon.BODY_CANON.male.biacromialOverHip) fail('Shoulder canon');
      const source = canon.segmentLengths.toString() + canon.canonFor.toString();
      if (/three|document|window/.test(source)) fail('Canon helpers are not pure');

      const T = await import('three');
      const find = id => cast.find(r => r.image.endsWith('/'+id+'.webp'));
      const {dispose} = await import('./models.js');
      const output = {};
      for(const id of ['cast-cellar-worker','cast-stair-walker','cast-oarsman','cast-taster','cast-harvester']) {
        const row = find(id), root = villageModel(row,true), worker=root.userData.worker;
        const {rig,skeleton}=worker, {bind,sides}=rig, side=sides[0];
        const len=(a,b)=>bind[a].distanceTo(bind[b]);
        const ratio=()=>len(side.arm,side.elbow)/len(side.elbow,side.hand);
        const neck=len(rig.head,rig.neck), before=ratio();
        const rest=bind.map(p=>p.clone());
        villageStudy(root,row);
        for(const {hand,fingers} of sides)for(const joint of fingers.flat()){
          const offset=bind[joint].clone().sub(bind[hand]);
          if(offset.distanceTo(rest[joint].clone().sub(rest[hand]))>1e-6)
            fail(id+' changed grip offset at joint '+joint);
        }
        const fit=worker.proportionFit, target=canon.canonFor(fit).upperOverFore;
        if(!(Math.abs(ratio()-target)<Math.abs(before-target)))fail(id+' arm ratio');
        if(!(len(rig.head,rig.neck)>=neck))fail(id+' neck shrank');
        if(!(fit.upperNext>.292 && fit.foreNext>.239 && fit.thighNext>.409 && fit.shankNext>.403))
          fail(id+' limb lengths');
        for(const [i,matrix] of skeleton.boneInverses.entries()) {
          const p=bind[i], expected=new T.Matrix4().makeTranslation(-p.x,-p.y,-p.z);
          if(!matrix.elements.every((x,j)=>Math.abs(x-expected.elements[j])<1e-7))
            fail(id+' world placement leaked into bind '+i);
        }
        for(const t of [0,.35,2.1,.35]){
          root.userData.animate(t);root.updateMatrixWorld(true);
          const mesh=worker.tiers[0][0], box=new T.Box3().setFromObject(mesh,true);
          const height=box.getSize(new T.Vector3()).y/worker.g.scale.y;
          const center=worker.g.worldToLocal(box.getCenter(new T.Vector3()));
          if(!(height>1 && height<2.1 && center.length()<1.6))fail(id+' missing body');
        }
        output[id]={before,after:ratio(),neck,afterNeck:len(rig.head,rig.neck)};
        dispose(root);
      }
      for(const id of ['uni-6','pedia_uni-12']){
        const root=await revision(find(id),new AbortController().signal);
        root.userData.animate(0,0);
        let fit;
        (root.userData.duetSide ? root.children[0] : root).traverse(n=>{ if(n.userData.proportionFit)fit=n.userData.proportionFit });
        if(!(fit.neckGain>0 && fit.shoulderScale>1))fail(id+' neck or shoulders');
        if(id==='uni-6' && !(new T.Box3().setFromObject(root,true).getSize(new T.Vector3()).y>1.73))
          fail('Campus neck did not lengthen');
        output[id]={neckGain:fit.neckGain,shoulderScale:fit.shoulderScale};
        dispose(root);
      }
      return output;
    }""")
    print(result, flush=True)

    # Same studio renderer and pose on both sides. Bypass just the fit
    # in a disposable control page to isolate its actual pixel contribution.
    control = browser.new_page(reduced_motion='reduce')
    control.route('**/equip-proportions.js', lambda r: r.fulfill(
        content_type='application/javascript', body='export const fitStaff = root => root.userData.animate'))
    control.goto(args.url.rstrip('/') + '/people/')
    control.wait_for_selector('article')
    render = """async id=>{
      const T=await import('three'), {revision}=await import('../upgrades/revision.js');
      const row=cast.find(r=>r.image.endsWith('/shots-'+id+'.webp'));
      const m=await revision(row,new AbortController().signal);
      m.userData.animate(.35);
      const {z,w}=m.userData.equipPanels,b=m.skeleton.bones;
      const span=b[z].position.distanceTo(b[w].position);
      const camera=new T.OrthographicCamera(-.65,.65,1.95,-.05,.01,12);
      camera.position.z=4;
      const scene=new T.Scene(), render=new T.WebGLRenderer();
      scene.add(m,new T.HemisphereLight(0xffffff,0xeeeedd,2.3));
      render.setSize(260,400);
      render.render(scene,camera);
      const pixels=new Uint8Array(260*400*4), gl=render.getContext();
      gl.readPixels(0,0,260,400,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
      render.dispose();
      let data='';
      for(let i=0;i<pixels.length;i+=4096)data+=String.fromCharCode(...pixels.slice(i,i+4096));
      return {span,fit:m.userData.proportionFit,data:btoa(data)}
    }"""
    from base64 import b64decode
    for actor, sex, target in [(3, 'male', .23), (25, 'female', .22), (88, 'male', .23)]:
        before = control.evaluate(render, actor)
        after = page.evaluate(render, actor)
        a, b = (b64decode(x['data']) for x in (before, after))
        changed = sum(max(abs(a[i+j]-b[i+j]) for j in range(3)) > 8
                      for i in range(0, len(a), 4)) / (260*400)
        fit = after['fit']
        ratio = after['span']/fit['height']
        print(actor, before['span']/fit['height'], ratio, changed)
        assert changed > .002 and fit['sex'] == sex and abs(ratio-target) < .008
        assert abs(ratio-target) < abs(before['span']/fit['height']-target)
    browser.close()
