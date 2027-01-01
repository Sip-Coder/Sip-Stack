"""Compare jaw curvature against the same fitted head and check lid action."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(reduced_motion='reduce')

    def observe(route):
        route.fulfill(content_type='text/javascript', body="""
          import {easeJaw as apply} from './jaw-contour.js?impl';
          export function easeJaw(V,face,end) {
            const old=V.slice(face.from,face.to);
            apply(V,face,end);
            window.inspectJaw(old,V,face);
          }
        """)

    page.route('**/jaw-contour.js', observe)
    page.goto(args.url.rstrip('/')+'/people/')
    page.wait_for_selector('article')
    print(page.evaluate("""async () => {
      const {revision}=await import('../upgrades/revision.js');
      const {dispose}=await import('./models.js');
      const {lowerTravel,lidArc}=await import('../upgrades/orbital-motion.js');
      const {abs,max,round}=Math;
      if(!(lidArc(.25)>0 && lidArc(.75)<0 && abs(lidArc(1))+abs(lidArc(0))+abs(lidArc(.5))<1e-6))
        throw Error('Lid contour or anchors');
      for(const meet of [.22,.245]) {
        const smile=.14;
        let last=0;
        for(let i=0;i<=100;i++){
          const blink=i/100;
          const close=blink+(1-blink)*smile;
          const lower=lowerTravel(close,smile,blink,meet);
          const upper=lower+1-close;
          if(!(lower>=last && upper>=lower-1e-8 && upper<=1))throw Error('Crossed lids');
          if(i===0 && lower<.6*smile)throw Error('Smile not lifting lower lid');
          if(i===100 && abs(lower-meet)>1e-6)throw Error('Closure drift');
          last=lower;
        }
      }

      const stats={faces:0,improved:0,before:0,after:0,maxMM:0};
      window.inspectJaw=(old,V,{from,width,rows})=>{
        const D=3*width;
        let before=0,after=0;
        for(let i=0;i<old.length;i+=3){
          const dx=abs(old[i]-V[from+i]);
          stats.maxMM=max(stats.maxMM,10*dx);
          if(dx>.106 || (abs(old[i])<=3.1 && dx) ||
            old[i+1]!==V[from+i+1] || old[i+2]!==V[from+i+2])
            throw Error('Moved a protected landmark');
        }
        // Magnitude of the changes in lateral slope, independent of
        // sample spacing. Compare the two sides in their own rest frame.
        for(const side of [.25,.75]) {
          for(let r=round(.08*rows);r<=round(.32*rows);r++){
            const k=3*round(width*side)+D*r;
            const turn=(p,i)=>{
              const slope=j=>(p[j+D]-p[j])/(p[j+D+1]-p[j+1]);
              return (slope(i)-slope(i-D))**2;
            };
            before+=turn(old,k);
            after+=turn(V,from+k);
          }
        }
        stats.before+=before;stats.after+=after;
        if(after<before)stats.improved++;
        stats.faces++;
      };
      const rows=cast.filter(r=>r.kind==='Human'&&(['Uni','Sip Academy','ISG'].includes(r.tab)||r.image.includes('tours-astra')));
      for(const row of rows){
        const count=stats.faces;
        const actor=await revision(row,new AbortController().signal);
        dispose(actor);
        if(count===stats.faces)throw Error('Missing jaw '+row.image);
      }
      if(rows.length!==256||stats.improved!==stats.faces||!(stats.after<stats.before*.9))
        throw Error(JSON.stringify(stats));
      return {appearances:rows.length,...stats};
    }"""))
    browser.close()
