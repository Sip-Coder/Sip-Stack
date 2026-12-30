"""Check both Sip Equip readers' contact patches over complete animated loops."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url", help="Server rooted at docs/")
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    page.goto(args.url.rstrip("/") + "/people/")
    page.wait_for_selector("article")
    print(page.evaluate("""async () => {
      const {revision}=await import('../upgrades/revision.js'),{dispose}=await import('./models.js');
      const T=await import('three'),a=new T.Vector3(),b=a.clone(),c=a.clone(),n=a.clone();
      const results={};
      for(const id of [33,36]){
        const row=cast.find(r=>r.image.endsWith('/shots-'+id+'.webp'));
        const root=await revision(row,new AbortController().signal);
        const check=(ok,msg)=>{if(!ok)throw Error(row.image+' '+msg);};
        try {
          const {animate,duration,equipPanels}=root.userData;
          const lead=id===33?1:0,frames=Math.round(duration*60);
          const joint=root.skeleton.bones[equipPanels.getComponent(lead+2)+3];
          const hand=root.getObjectByName('Fingertips');
          const {digits,palms}=hand.userData;
          const {index,attributes:{position:p,pressure,normal}}=hand.geometry;
          const book=root.getObjectByName('Reading corner').geometry.attributes.position;
          let paper=0,ink=0;
          for(let k=0;k<book.count;k++){
            if(book.getZ(k)<.5)continue; // Exclude ribbon.
            if(Math.abs(book.getX(k)-.194)<1e-5)paper=Math.max(paper,book.getY(k));
            ink=Math.max(ink,book.getY(k));
          }
          check(ink>paper&&ink-paper<.00015,'print stands too far off paper');
          const tip=digits[lead][0]+3*144;
          const trace=[],crowns=[];
          for(let k=0;k<index.count;k+=3){
            const tri=[index.getX(k),index.getX(k+1),index.getX(k+2)];
            if(tri.every(i=>i>=tip+72&&i<tip+144))trace.push(tri);
            if(tri.some(i=>palms.some(({end})=>i>=end-60&&i<end)))crowns.push(tri);
          }
          check(crowns.length===360,'missing fingertip arcs');
          let minArea=Infinity,maxArea=0,maxGap=0,maxStep=0,previous,rest,raised=false,releases=0;
          for(let frame=0;frame<=frames;frame++){
            animate(frame*duration/frames);
            const {pads,lift}=joint.userData.reading;
            if(!frame)rest=pressure.array.slice();
            for(const [s,[start]] of digits.entries())for(let f=0;f<5;f++){
              let gap=Infinity,load=0;
              const first=start+f*144;
              for(let k=0;k<144;k++){
                const h=p.getY(first+k)-ink,force=pressure.getX(first+k);
                check(h>=0&&force>=0&&force<=1,'skin below print or invalid pressure');
                if(force>0)check(k>=84&&k<132&&h<.0001,'pressure outside pad');
                gap=Math.min(gap,h);
                load=Math.max(load,force);
              }
              if(s!==lead||f===4)check(load>.08&&gap<.00008,'support released');
              else if(f<3)check(load===0&&gap>.0008,'curled fingers touch page');
              else {
                if(frame)maxStep=Math.max(maxStep,Math.abs(load-previous));
                previous=load;
                if(lift>.93){
                  const pad=pads[s*5+f];
                  check(load===0&&gap>.0025&&pad.z>2.5&&pad.w===0,'pressure or shading stuck on release');
                  if(!raised)releases++;
                }
                raised=lift>.93;
                maxGap=Math.max(maxGap,gap);
                if(lift===0){
                  // Count the projected area in mm² of fully supported triangles.
                  let area=0;
                  for(const tri of trace){
                    if(tri.some(i=>p.getY(i)>ink+.0001))continue;
                    a.fromBufferAttribute(p,tri[0]);
                    b.fromBufferAttribute(p,tri[1]).sub(a);
                    c.fromBufferAttribute(p,tri[2]).sub(a);
                    area+=Math.abs(b.cross(c).y)*5e5;
                  }
                  check(load>.8&&gap<.00006&&pads[s*5+f].w>.65,'unloaded index during trace');
                  minArea=Math.min(minArea,area);
                  maxArea=Math.max(maxArea,area);
                }
              }
            }
            for(const [i,j,k] of crowns){
              a.fromBufferAttribute(p,i);
              b.fromBufferAttribute(p,j).sub(a);
              c.fromBufferAttribute(p,k).sub(a);
              check(a.y>=ink&&p.getY(j)>=ink&&p.getY(k)>=ink,'fingertip below print');
              check(b.cross(c).dot(n.fromBufferAttribute(normal,i))>0,'inverted fingertip');
            }
          }
          check(rest.every((x,i)=>Math.abs(x-pressure.array[i])<1e-6),'load drift on replay');
          check(minArea>20&&maxArea<50&&releases===4&&maxStep<.55,'patch area, resets or pressure change '+[minArea,maxArea,releases,maxStep]);
          results[id]={frames:frames+1,minArea,maxArea,maxGap,releases,maxStep};
        } finally {dispose(root);}
      }
      return results;
    }"""))
    browser.close()
