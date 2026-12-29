"""Check the nasal rim, work cap and speech edges against the moving face."""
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
      function clearance(actor,first){
       const {index,attributes:{position:p}}=actor.geometry;
       const crown=[],trim=[];
       for(let j=0;j<index.count;j+=3){
         const i=index.getX(j);
         if(i<first+853||i>=first+993)continue;
         const group=i<first+953?crown:trim;
         // Exclude the interior lid and liner triangles across the head. Only
         // sidewall triangles bridge the two rows.
         const band=[0,1,2].map(k=>index.getX(j+k)-first-(group===crown?853:953))
         if(band.some(v=>v>=40))continue
         const upper=band.map(x=>x<4?x>=2:(x%2===1));
         if(upper.every(v=>v===upper[0]))continue;
         group.push([0,1,2].map(k=>new T.Vector3().fromBufferAttribute(p,index.getX(j+k))))
       }
       let max=-1,min=1,inside=0,count=0;
       const ray=new T.Ray(),target=new T.Vector3();
       const hit=tri=>{
        let best=0;
        for(const [a,b,c]of tri){
         if(ray.intersectTriangle(a,b,c,false,target))best=Math.max(best,Math.hypot(target.x,target.z));
        }
        return best;
       };
       for(let yaw=0;yaw<360;yaw++){
        ray.direction.set(Math.sin(yaw*Math.PI/180),0,Math.cos(yaw*Math.PI/180))
        for(let y=156.05;y<170;y+=.1){
         ray.origin.y=y*.001
         const a=hit(crown), b=hit(trim)
         if(!a||!b)continue;
         count++; const gap=(b-a)*1000;
         if(gap<0)inside++;
         max=Math.max(max,gap);min=Math.min(min,gap)
        }
       }
       return {min,max,inside,count}
      }

      const rows=cast.filter(r=>r.tab==='Sip Equip'&&r.kind==='Human');
      const check=(ok,why)=>{if(!ok)throw Error(why)};
      let caps=0,contact=0,visible=0,seals=0,frames=0,peak=0,maxGap=0,maxClose=0;
      const profiles=new Set();
      for(const row of rows) {
        const root=await revision(row,new AbortController().signal);
        try {
          const actor=root.userData.duetSide?root.children[0]:root;
          const skin=actor.getObjectByName('Facial contours');
          const mouth=actor.getObjectByName('Lip contours');
          check(mouth?.skeleton===actor.skeleton,row.image+' missing lips');
          const {position:p,skinIndex}=actor.geometry.attributes;
          const band=actor.getObjectByName('Cap binding');
          if(band) {
            caps++;
            const head=actor.userData.equipPanels.y;
            let first=0;
            while(first<p.count&&skinIndex.getX(first)!==head)first++;
            check(head===skinIndex.getX(first)&&band.parent===actor.skeleton.bones[head],
              row.image+' detached cap');
            const profile=Array.from(p.array.slice(3*(first+853),3*(first+993))).join(',');
            if(!profiles.has(profile)) {
              const gap=clearance(actor,first);
              check(gap.inside===0&&gap.min>.3&&gap.count>20000,row.image+' binding '+JSON.stringify(gap));
              profiles.add(profile);
            }
          }
          const face=skin.geometry,shade=face.attributes.finishMask,flare=face.morphAttributes.position[3];
          const rims=[0,0];
          for(let j=0;j<shade.count;j++)if(shade.getW(j)>.9) {
            const sign=Math.sign(face.attributes.position.getX(j));
            check(sign*flare.getX(j)>0,'inverted nose motion');
            rims[sign>0?1:0]++;
          }
          check(Math.min(...rims)>5,'missing nose '+row.image);
          if(!root.userData.duetSide)continue;
          const speech=actor.getObjectByName('Speech aperture');
          const lips=mouth.geometry.attributes.position,inner=speech.geometry.attributes.position;
          const history=new Float32Array(lips.array.length);
          const a=new T.Vector3(),b=new T.Vector3();
          for(let i=0;i<=708;i++) {
            root.userData.animate(i/60);
            frames++;
            for(let j=0;j<lips.count;j++) {
              if(i)peak=Math.max(peak,a.fromBufferAttribute(lips,j).distanceTo(b.fromArray(history,3*j)));
            }
            history.set(lips.array);
            if(speech.visible)visible++;
            const width=lips.getY(98)-lips.getY(97);
            if(width<.0001)seals++;
            if(skin.morphTargetInfluences[2]===0)maxClose=Math.max(maxClose,width);
            for(let k=0;k<13;k++)for(let side=0;side<2;side++) {
              a.fromBufferAttribute(lips,15*k+7+side);
              b.fromBufferAttribute(inner,5*k+4*side);
              maxGap=Math.max(maxGap,a.distanceTo(b));
              contact++;
            }
          }
        } finally {dispose(root)}
      }
      check(caps===66&&frames===1418&&seals>600&&visible>200,'missing closure or service rig');
      check(peak<.003&&maxClose<.0001&&maxGap<.00018,JSON.stringify({peak,maxClose,maxGap}));
      return {caps,profiles:profiles.size,frames,contact,visible,seals,peak,maxClose,maxGap};
    }"""))
    browser.close()
