"""Measure the same free hand in both ISG performances, including the restart."""
import argparse
import os

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url", help="Root of the served docs directory")
parser.add_argument("ids", nargs="*", type=int, help="Optional visitor numbers from 1 to 36")
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    page.goto(args.url.rstrip("/") + "/people/")
    page.wait_for_selector("article")
    page.on("console", lambda m: print(m.text, flush=True) if m.type == "log" else None)
    page.evaluate("""async ids=>{
      const {model,dispose}=await import('./models.js');
      const {museumStudy}=await import('../upgrades/museum.js');
      const visitors=cast.filter(row=>row.tab==='ISG');
      const signal=new AbortController().signal;
      const hz=48;
      // Read the posed mesh. The guide stays in the left hand, so use the
      // right hand as a common landmark on readers and other visitors.
      async function measure(row,upgraded) {
        const actor=await model(row,signal,upgraded);
        try {
          if(upgraded)museumStudy(actor);
          const {walk,pause}=actor.userData.studioTiming||{walk:4.96,pause:3.33};
          const {position}=actor.geometry.attributes;
          const {from,to}=groups.find(g=>g.name==='Hand R');
          const skip=3*Math.max(1,Math.floor((to-from)/210));
          let low=Infinity, high=-Infinity, peak=0, prior, speed;
          const frames=Math.ceil((walk+pause)*hz)+20;
          for(let i=0;i<frames;i++){
            const t=i/hz;
            actor.userData.animate(t);
            const hand=[0,0,0];
            let count=0;
            for(let j=from;j<to;j+=skip){
              for(let a=0;a<3;a++)hand[a]+=position.array[j+a];
              count++;
            }
            for(let a=0;a<3;a++)hand[a]*=1000/count;
            if(t>=.58 && t<walk-.57){
              low=Math.min(low,hand[2]);
              high=Math.max(high,hand[2]);
            }
            if(prior){
              const change=hand.map((x,j)=>x-prior[j]);
              if(speed)peak=Math.max(peak,Math.hypot(...change.map((d,j)=>d-speed[j])));
              speed=change;
            }
            prior=hand;
          }
          return {peak,span:high-low,frames};
        }finally{dispose(actor)}
      }
      // Capture group boundaries before the model loader discards the rig.
      dispose(await model(visitors[0],signal));
      const portrait=window.visitorPortrait;
      let groups;
      window.visitorPortrait=(...args)=>{
        const entry=portrait(...args);
        groups=entry.rig.groups;
        return entry;
      };
      try{
        for(const id of ids){
          const row=visitors[id-1];
          const original=await measure(row,false);
          const upgrade=await measure(row,true);
          console.log(JSON.stringify({id,original,upgrade}));
          // Permit natural differences, while catching both a rigid arm
          // and an extra swing layered on the one in the underlying rig.
          if(!(upgrade.span>.78*original.span && upgrade.span<1.12*original.span &&
              upgrade.peak<original.peak && upgrade.peak<6))
            throw Error(row.name+' arm travel or abrupt stop');
        }
      }finally{window.visitorPortrait=portrait}
    }""", args.ids or [1, 2, 3, 7, 10, 13, 20, 23, 34])
    browser.close()
