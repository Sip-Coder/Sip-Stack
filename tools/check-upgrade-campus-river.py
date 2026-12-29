"""Probe both campus editions in Chromium. Pass a locally served docs URL."""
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
    data = page.evaluate("""async()=>{
      const {revision}=await import('../upgrades/revision.js');
      const {dispose,model}=await import('./models.js');
      const out=[], signal=new AbortController().signal;
      for(const group of [423,445])for(let id=0;id<5;id++) {
        const index=group+id,row=cast[index],root=await revision(row,signal);
        const mesh=root.children[0],{position:p,labRest,field,normal}=mesh.geometry.attributes;
        const check=(ok,msg)=>{if(!ok)throw Error(index+' '+msg)};
        check(field&&labRest&&root.userData.upgradeAction,'missing river rig');
        check(normal.count===p.count&&normal.array.every(Number.isFinite),'incomplete normals');
        const ray=id===3,seal=id===4;
        const xz=(q,n,w)=>{
          let d=0,a=0,b=0;
          for(let j=0;j<n;j++) {
            const k=j*w;
            const x=(q.getX(k)+q.getX(k+w/2))*.5,z=(q.getZ(k)+q.getZ(k+w/2))*.5;
            if(j)d+=Math.hypot(a-x,b-z);
            a=x;b=z;
          }
          return d;
        };
        const span=q=>{
          let d=0,a=0,b=0;
          for(let k=0;k<33;k++) {
            const j=k*13+6;
            const y=(q.getY(j)+q.getY(j+429))*.5,z=(q.getZ(j)+q.getZ(j+429))*.5;
            if(k)d+=Math.hypot(a-y,b-z);
            a=y;b=z;
          }
          return d;
        };
        const length=q=>ray?span(q):seal?xz(q,43,40):xz(q,34,20);
        const base=length(labRest);
        const markers=[];
        let first=null,strain=0,travel=0,last=0,min=10,max=-10,gape=0,blink=1,edge=0,accel=0,prev=0;
        for(let j=0;j<p.count;j++)if(field.getX(j)===3&&p.getZ(j)>0)markers.push(j);
        for(let frame=0;frame<=360;frame++) {
          root.userData.animate(frame/30,1/30);
          if(!frame)first=p.array.slice();
          const l=length(p);
          strain=Math.max(strain,Math.abs(l/base-1));
          const end=ray?p.getY(6):seal?p.getZ(42*40):p.getZ(683);
          const step=end-last;
          if(frame)travel=Math.max(travel,Math.abs(step));
          if(frame>1)accel=Math.max(accel,Math.abs(step-prev));
          min=Math.min(min,end);
          max=Math.max(max,end);
          prev=step;
          last=end;
          if(ray) {
            for(let j=0;j<429;j++)if(j<13||j>=416||j%13===0||j%13===12) {
              edge=Math.max(edge,Math.hypot(p.getY(j)-p.getY(j+429),p.getZ(j)-p.getZ(j+429)));
            }
          } else if(seal) {
            let low=1,high=-1;
            for(const k of markers){low=Math.min(low,p.getY(k));high=Math.max(high,p.getY(k))}
            blink=Math.min(blink,high-low);
            gape=Math.max(gape,high-low);
          } else {
            const lip=p.count-60;
            gape=Math.max(gape,p.getY(lip)-p.getY(lip+10));
          }
        }
        root.userData.animate(0,0);
        check(first.every((n,j)=>Number.isFinite(n)&&n===p.array[j]),'unstable seek');
        const original=await model(row,signal);
        check(!original.children[0].geometry.attributes.field&&!original.userData.upgradeAction,'changed original');
        check(strain<.0005,'length changed by '+strain);
        check(max-min>.21&&travel<.102&&accel<.031,'stroke range, velocity or acceleration '+[max-min,travel,accel]);
        if(ray)check(edge<.00001,'open wing seam');
        if(seal)check(blink<.009&&gape>.1,'eyelid excursion '+[blink,gape]);
        if(!ray&&!seal)check(gape>.014,'jaw remained closed');
        out.push({index,name:row.name,strain,travel,accel,range:max-min,edge,blink,gape,vertices:p.count});
        dispose(root);dispose(original);
      }
      return out;
    }""")
    for r in data:
        print(f"{r['index']} {r['name']}: axial deviation {r['strain']:.4%}, stroke {r['range']:.3f}, "
              f"max step {r['travel']:.4f}, second difference {r['accel']:.4f}, vertices {r['vertices']}")
    browser.close()
