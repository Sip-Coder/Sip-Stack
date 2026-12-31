"""Check live wrist buffers, comparing the same posed surfaces before and after blending."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')
    # Observe the last step in the live animation, including paired actors.
    def observe(route):
        route.fulfill(content_type='text/javascript', body="""
          import {wristBlend as wristBlendImpl} from './joint-blend.js?implementation';
          export function wristBlend(groups,geometry){
            const apply=wristBlendImpl(groups,geometry);
            return ()=>window.inspectWrist(groups,geometry,apply);
          }
        """)
    page.route('**/joint-blend.js', observe)
    page.goto(args.url.rstrip('/')+'/people/')
    page.wait_for_selector('article')
    print(page.evaluate(r"""async()=>{
      const {revision}=await import('../upgrades/revision.js'),{dispose}=await import('./models.js');
      const {Vector3}=await import('three');
      // Move one surface sample across each old hard cutoff by 20 micrometres.
      const {wristBlend}=await import('../upgrades/joint-blend.js?implementation');
      const {Float32BufferAttribute}=await import('three');
      function probe(radius){
        const position=new Float32BufferAttribute(new Float32Array(13*3),3);
        const normal=position.clone();
        for(let i=0;i<12;i++)position.setXYZ(i,0,Math.floor(i/3)*.01,0);
        position.setXYZ(12,radius,.02,0);
        normal.setXYZ(12,0,0,1);
        const array=new Uint16Array(54);
        array[2]=3;array[18]=3;array[36]=6;
        wristBlend([{name:'Forearm R',vert:0,start:0,end:54},
                    {name:'Hand R',vert:12,from:36,to:39}],
                   {attributes:{position,normal},index:{array}})();
        return new Vector3().fromBufferAttribute(normal,12);
      }
      for(const edge of [.011,.042]){
        const jump=probe(edge-.00001).angleTo(probe(edge+.00001));
        if(!(jump<.001))throw Error('Wrist shading jump at '+edge+' m: '+jump+' radians');
      }
      const v=new Vector3(),w=v.clone(),u=v.clone();
      let rows=0,poses=0,changed=0,before=0,after=0,pairs=0,leo=false;
      window.inspectWrist=(groups,geometry,apply)=>{
        const {normal:n,position:p}=geometry.attributes;
        const arms=groups.filter(g=>/^(Forearm|Hand) [LR]$/.test(g.name));
        const copy=arms.map(g=>n.array.slice(g.from,g.to));
        const seam=[];
        if(leo){
          const arm=groups.find(g=>g.name==='Forearm R');
          const hand=groups.find(g=>g.name==='Hand R');
          for(let i=arm.vert+13*15;i<arm.vert+17*15;i++){
            v.fromBufferAttribute(p,i);
            let d=.006**2,k;
            for(let j=hand.vert;j<hand.vert+6*23;j++){
              const r=v.distanceToSquared(w.fromBufferAttribute(p,j));
              if(r<d){d=r;k=j}
            }
            if(k!==undefined)seam.push([i,k]);
          }
        }
        const error=()=>seam.reduce((sum,[i,j])=>sum+u.fromBufferAttribute(n,i).angleTo(w.fromBufferAttribute(n,j)),0);
        before+=error();
        apply();
        after+=error();pairs+=seam.length;
        for(const [k,g] of arms.entries()){
          const data=n.array.subarray(g.from,g.to);
          if(!data.every(Number.isFinite))throw Error('Nonfinite '+g.name);
          if(data.some((x,i)=>x!==copy[k][i]))changed++;
        }
        poses++;
      };
      for(const row of cast){
        if(row.kind!=='Human'||!['Uni','Sip Academy','ISG'].includes(row.tab))continue;
        const prev=poses;
        leo=/uni-0\.webp$/.test(row.image);
        const root=await revision(row,new AbortController().signal);
        for(const t of [.35,1,2.24,4.91])root.userData.animate(t);
        if(poses===prev)throw Error('Missing finish '+row.image);
        rows++;
        dispose(root);
      }
      if(!pairs||after>=before*.3||changed!==poses*4||rows!==246)throw Error(JSON.stringify({pairs,before,after,rows}));
      return {rows,poses,changed,pairs,before:before/pairs,after:after/pairs};
    }"""))
    browser.close()
