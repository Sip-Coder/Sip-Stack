import {setback} from './hand-proportions.js';
import {Vector3,Color} from 'three';

// Shared topology of the 23 × 19 palm and five 9 × 16 digit slots in
// the campus work rig. Fit in mm, with the four fingers ordered index
// to little and the thumb exiting through a task-specific palm sector.
// Compress the arc around the shaft. Leave the welded wall and the
// distal contact unchanged. The little root stays inside the web.
export function workPhase(f,k,t) {
  return f===4?t:t-.55*setback[f]*Math.max(0,1-k/6)**2;
}

export function workHand(actor, hand, fore, sector) {
  const {geometry}=actor.body;
  const {color,stitch}=geometry.attributes;
  const skin=new Color().fromBufferAttribute(color,fore.vert+15*13);
  const {indices}=actor.rig, first=hand.vert,s=hand.side;
  const at=Array.from({length:1157},()=>new Vector3());
  let cursor=hand.start;
  function triangle(a,b,c){
    indices[cursor++]=first+a;
    indices[cursor++]=first+(s>0?b:c);
    indices[cursor++]=first+(s>0?c:b);
  }
  function bridge(lo,hi,skip=false){
    const m=lo.length,k=hi.length;
    let i=0,j=0;
    while(i<m||j<k){
      if(skip&&i===sector&&j===sector){i=j=sector+4;continue;}
      if((i+1)*k<=(j+1)*m)triangle(lo[i%m],lo[++i%m],hi[j%k]);
      else triangle(lo[i%m],hi[(j+1)%k],hi[j++%k]);
    }
  }
  function paint(i,x,y,d,fold=0){
    const value=.985-.048*fold+.035*d;
    color.setXYZ(first+i,skin.r*(value+.029*fold),skin.g*value,skin.b*(value-.023*fold));
    stitch.setXYZW(first+i,Math.round(100*x),Math.round(100*y),-1,Math.round(-20000-800*d));
  }
  const ring=(f,k)=>Array.from({length:9},(_,i)=>437+144*f+9*k+i);
  const height=[86,92,98,104,111,116,121,129,135,139,143,147,151,155,158,160];

  const roots=Array.from({length:4},(_,f)=>ring(f,0));
  const web=[];
  for(let f=0;f<3;f++)for(let j=1;j<=3;j++){
    const i=roots[f][9-j];
    roots[f+1][j]=i;
    web.push({i,f,j});
  }
  const edge=[];
  for(let f=3;f>=0;f--){
    if(f===3)edge.push(roots[f][7],roots[f][8]);
    edge.push(roots[f][0],roots[f][1]);
    if(f===0)edge.push(roots[f][2]);
  }
  for(let f=0;f<4;f++)edge.push(...roots[f].slice(f?4:3,7));

  // A side opening spans three palm rows and four sectors for the
  // thumb mound. Leave the far end of the wrist inside the forearm.
  let start=0;
  const rows=Array.from({length:17},(_,k)=>
    Array.from({length:k===0?22:k===1?23:24},()=>start++));
  rows.push(edge);
  for(let k=0;k<17;k++)bridge(rows[k],rows[k+1],k>=8&&k<11);
  const a=sector,b=a+4;
  const rim=[...rows[8].slice(a+1,b+1),rows[9][b],rows[10][b],
    ...rows[11].slice(a,b+1).reverse(),rows[10][a],rows[9][a],rows[8][a]];
  roots[4]=rim;
  for(const [f,root] of roots.entries()){
    let row=root;
    for(let k=1;k<=15;k++){
      const next=ring(f,k);
      bridge(row,next);
      row=next;
    }
    for(let j=1;j<8;j++)triangle(row[0],row[j],row[j+1]);
  }
  if(cursor!==hand.end)throw Error('Campus hand index range');
  geometry.index.needsUpdate=color.needsUpdate=stitch.needsUpdate=true;
  // Use valid skin positions even for the unused end of the former palm
  // and the nine original thumb base slots. Neither is drawn.
  for(let i=start;i<437;i++)at[i]=at[0];
  for(let i=0;i<9;i++)at[1013+i]=at[rim[Math.round(14*i/9)]];
  return {at,ring,web,height,paint,rows,rim,edge};
}
