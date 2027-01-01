// Build a portable, offline frame review. A page is a diagnostic artifact,
// never a substitution for the exit status of check.mjs.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {evidence} from './evidence.mjs';
import {checks} from './checks.mjs';
import {distance,separation} from './geometry.mjs';
import {shellEvidence} from './shell-evidence.mjs';
import {grips} from './grips.mjs';

const local=p=>new URL(p,import.meta.url);
const read=p=>readFileSync(local(p));
const all=evidence();
const docs=all.picker.receipt.docs;
const cases=[];
function photos(view) {
  if (process.argv.includes('--data-only')) return [];
  const base='.bench/stills/'+view;
  if (!existsSync(local(base+'.json'))) return [];
  const meta=JSON.parse(read(base+'.json'));
  if (meta.docs!==docs) throw Error('Stale stills for '+view);
  return meta.times.map((t,i)=>{
    const bytes=read(base+'-'+i+'.jpg');
    if (meta.hashes[i]!==createHash('sha256').update(bytes).digest('hex'))
      throw Error('Modified still '+view+' '+i);
    return {t,src:'data:image/jpeg;base64,'+bytes.toString('base64')};
  });
}

function add(view,title,subject,note,result,rows,units,measure) {
  const samples=rows.map(measure);
  if (!samples.every(a=>a.length===units.length && a.every(Number.isFinite)))
    throw Error('Incomplete report '+title);
  const failures=[...result.failures,...result.bottle?.failures??[],...result.glass?.failures??[]]
    .sort((a,b)=>(a.t??0)-(b.t??0));
  const images=view?[...photos(view),...view==='host'?photos('drain'):[]]:[];
  cases.push({title,subject,note,ok:result.ok,failures,units,samples,images,times:rows.map(r=>r.t)});
}

const picker=all.picker.data;
const other=i=>picker[i].boxes[i===530?0:1].slice(0,3);
add('picker','Grape picker','Astra · Vine to lug',
  'Track the second bunch across the whole cycle. The drop model assumes release from rest at 2.650 s. Box separation is a conservative clearance.',
  checks.picker(picker),picker,['Other bunch step · mm','Lug floor gap · mm','Bunch separation · mm'],
  (r,i)=>[i?1000*distance(other(i),other(i-1)):0,
    1000*(i===530?r.boxes[1][1]-r.boxes[1][4]-.3155:r.floor),1000*separation(...r.boxes)]);

const host=all.host.data;
add('host','Tasting host','Winery · Bottle to glass',
  'Splash height and wine disk scale are visual signals. Neither measures liquid volume. Jet gap is meaningful while the stream is active.',
  checks.host(host),host.rows,['Splash height · mm','Disk scale · %','Jet gap · mm','Stream active · 0/1'],
  r=>[1000*r.level,r.fill*100,1000*r.gaps.impact,Number(r.scale[0]>.001&&r.scale[1]>.0001)]);

function grip(scene,title,subject,rows,result,view) {
  const [lo,hi]=grips[scene].range.map(x=>1000*x);
  add(view,title,subject,
    'Each pad must stay within '+lo+' to '+hi+' mm. Negative gaps indicate compression. Contact distances alone cannot establish friction or muscle force.',
    result,rows,['Largest pad gap · mm','Smallest pad gap · mm',...grips[scene].sites.map(k=>k+' · mm')],
    r=>{const a=grips[scene].sites.map(k=>1000*r.gaps[k]);return [Math.max(...a),Math.min(...a),...a];});
}
grip('porter','Porter','Village · Loaded crate',all.porter.data,checks.porter(all.porter.data),'porter');
const mesh=process.argv.includes('--mesh');
const campus=mesh?shellEvidence(all.campus):checks.campus(all.campus.data);
for (const {scene,edition,rows,actor} of campus.refined??all.campus.data) {
  const surface=mesh?'triangle shell':'analytical proxy';
  grip(scene,actor+' · '+edition,edition+' · '+scene+' · '+surface,rows,
    campus.reports[edition+'/'+scene],edition==='Uni'?scene:null);
}
const vat=all.vat.data;
add('vat','Cellar worker','Village · Rake and vat',
  'Positive depth is below the cap. During each press the teeth must reach 80–120 mm. Check both strokes and surface recovery.',
  checks.vat(vat),vat.rows,['Plate depth · mm','Overlap · mm','Recovery error · mm'],
  r=>[1000*r.gaps.depth,1000*r.gaps.overlap,1000*r.gaps.recovery]);

const json=JSON.stringify({docs,cases}).replaceAll('<','\\u003c');
const html=read('review.html').toString().replace('/*DATA*/',()=>json);
writeFileSync(local('.bench/review.html'),html);
console.log('Built .bench/review.html with',cases.length,'traces and',cases.reduce((a,c)=>a+c.images.length,0),'stills');
