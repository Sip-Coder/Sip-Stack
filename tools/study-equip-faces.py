"""Count exact repeats in the resting Equip surface and in its expression targets."""
import argparse
import os
from collections import Counter
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("url")
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(reduced_motion="reduce")
    page.goto(args.url.rstrip("/") + "/people/")
    page.wait_for_selector("article")
    results = page.evaluate("""async () => {
      const {revision}=await import('../upgrades/revision.js'), {dispose}=await import('./models.js');
      const rows=cast.filter(r=>r.tab==='Sip Equip'&&r.kind==='Human');
      const result=[],shapes=[],targets=[];
      // Compare every coordinate in order, in the local frame before skinning.
      function group(data,groups){
        const match=groups.findIndex(g=>g.length===data.length&&g.every((x,i)=>x===data[i]));
        if(match>=0)return match;
        return groups.push(data.slice())-1;
      }
      for(const row of rows){
        const actor=await revision(row,new AbortController().signal);
        try{
          const selected=actor.userData.duetSide?actor.children[0]:actor;
          const mesh=selected.getObjectByName('Facial contours');
          if(!mesh)throw Error('Missing face for '+row.image);
          const {attributes,morphAttributes}=mesh.geometry;
          const shape=group(attributes.position.array,shapes);
          const poses=morphAttributes.position;
          if(poses.length!==4)throw Error('Unexpected expression set for '+row.image);
          const expression=group(poses.flatMap(a=>Array.from(a.array)),targets);
          result.push({id:row.image.split('/').pop().split('.')[0],shape,expression});
        }finally{dispose(actor)}
      }
      return result;
    }""")
    browser.close()

counts = Counter(row["shape"] for row in results)
print(len(results), "appearances,", len(counts), "distinct surfaces,",
      sum(n > 1 for n in counts.values()), "used more than once")
print("Same expression grouping", all(row["shape"] == row["expression"] for row in results))
for key, count in counts.items():
    if count > 1:
        print(", ".join(row["id"] for row in results if row["shape"] == key))
