// Optional narrow phase. Only closed, rigid tools are valid inputs here.
// Use parity inside the shell. A vertex normal can be ambiguous at an edge.
import * as T from 'three';
import {MeshBVH} from './bvh.mjs';
import {appleTrial} from './pad-fit.mjs';
import {capture} from './campus.mjs';

function query(geometry) {
  const tree=new MeshBVH(geometry);
  const ray=new T.Ray();
  const hit={point:new T.Vector3()};
  const axes=[[1,.2327,.7141],[-.3471,.941,-1]].map(a=>new T.Vector3(...a).normalize());
  function inside(point,dir) {
    ray.set(point,dir);
    const hits=tree.raycast(ray,T.DoubleSide);
    return hits.length%2;
  }
  const signed=point=>{
    const d=tree.closestPointToPoint(point,hit).distance;
    if (d<1e-8) return 0;
    const side=inside(point,axes[0]);
    if (side!==inside(point,axes[1])) throw Error('Ambiguous shell parity');
    return side?-d:d;
  };
  return {signed,tree};
}

export async function compare(fit=false) {
  const results=[];
  const traces=await capture(({prop,fruit,row,body})=>{
    const surface=fruit?prop.getObjectByName('Apple peel'):prop;
    prop.updateWorldMatrix(true,true);
    if (fruit && surface.parent!==prop) throw Error('Unexpected peel hierarchy');
    const shape=surface.geometry.clone();
    if (fruit) shape.applyMatrix4(surface.matrix);
    const start=performance.now();
    const {signed,tree}=query(shape);
    const report={scale:surface.scale.toArray(),edition:row.tab,actor:row.name,triangles:shape.index.count/3,
      buildMs:performance.now()-start,queries:0,totalMs:0,rows:[],reverse:0};
    const trial=fruit && fit?appleTrial({signed,tree,body,vector:()=>new T.Vector3(),
      patch:indices=>{
        const g=new T.BufferGeometry();
        g.setIndex(indices);
        const v=new T.BufferAttribute(new Float32Array(681*3),3);
        g.setAttribute('position',v);
        const id=new T.Matrix4();
        return points=>{
          for(let j=0;j<681;j++) points[j].toArray(v.array,3*j);
          g.computeBoundingBox();
          if (g.boundsTree) g.boundsTree.refit();
          else g.boundsTree=new MeshBVH(g);
          return tree.intersectsGeometry(g,id);
        };
      }}):null;
    if (trial) report.trial=trial.report;
    results.push(report);
    const v=new T.Vector3();
    return ({k,local,positions,ranges})=>{
      const before=performance.now();
      const gaps={},points={},patches={},faces={};
      const limit=fruit?.00032:.0004;
      const inspectFaces=[0,120,229,267].includes(k) && !report.rows[k];
      for (const {name,first,end} of ranges) {
        let best=Infinity;
        const centre=new T.Vector3();
        let count=0;
        for (let j=first;j<end;j++) {
          v.fromArray(positions,3*j).applyMatrix4(local);
          if (!fruit && Math.abs(v.y)>.06) continue;
          const d=signed(v);
          if (d<=limit) {
            centre.add(v);
            count++;
          }
          if (d<best) {
            best=d;
            points[name]=v.toArray();
          }
          report.queries++;
        }
        if (!Number.isFinite(best)) throw Error('Empty patch '+name);
        gaps[name]=best;
        if (count) patches[name]=centre.divideScalar(count).toArray();
        if (inspectFaces) {
          // Compare whole triangles whose three vertices are on the pad.
          // Use prop-space vertices so distances have the same units.
          const a=body.geometry.index.array, index=[];
          for (let i=0;i<a.length;i+=3) {
            const u=a[i],b=a[i+1],c=a[i+2];
            if (u<first || b<first || c<first || u>=end || b>=end || c>=end) continue;
            index.push(u-first,b-first,c-first);
          }
          if (!index.length) throw Error('No pad triangles for '+name);
          const patch=new T.BufferGeometry();
          patch.setIndex(index);
          const xyz=new T.BufferAttribute(positions.slice(3*first,3*end),3);
          patch.setAttribute('position',xyz);
          patch.applyMatrix4(local);
          const hit=tree.closestPointToGeometry(patch,new T.Matrix4());
          faces[name]={triangles:index.length/3,unsigned:hit.distance};
          patch.dispose();
        }
      }
      report.totalMs+=performance.now()-before;
      trial?.sample({k,local,positions,ranges},points,gaps);
      if (report.rows[k]) {
        const prev=report.rows[k];
        for (const key in gaps) {
          if (!!prev.patches[key]!==!!patches[key]) throw Error('Contact changed on seek');
          report.reverse=Math.max(report.reverse,Math.abs(prev.gaps[key]-gaps[key]));
          if (patches[key]) for (let i=0;i<3;i++)
            report.reverse=Math.max(report.reverse,Math.abs(prev.patches[key][i]-patches[key][i]));
        }
      } else report.rows[k]={t:k/60,gaps,points,patches,faces};
    };
  });
  return results.map((report,i)=>{
    const original=traces[i];
    if (report.reverse>=1e-5 || original.rows.length!==report.rows.length)
      throw Error('Unstable mesh comparison');
    for (const [k,r] of report.rows.entries()) r.analytic=original.rows[k].gaps;
    return {...report,scene:original.scene};
  });
}
