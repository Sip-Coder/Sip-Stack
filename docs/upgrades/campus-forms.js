// Coordinates on the page half of the atlas. Each pair of marks is
// printed at the same location that the performer's gaze resolves.
export const forms={
  61:{action:'Match the bottle lot to the case',title:'PACKING',heading:'Lot check',color:'#173c53',
    marks:[[707,156],[823,234]],lines:['Bottle  ·  Citrus C','Case  ·  Citrus C'],note:'Keep chilled',
    crest:'M-52 -25 0 -51 52 -25 52 26 0 51 -52 26 Z M-52 -25 0 1 52 -25 M0 1V51 M-26 -38 26 -12V9'},
  67:{action:'Check two incoming orders',title:'RECEIVING',heading:'Inbound orders',color:'#80432f',
    marks:[[698,169],[827,251]],lines:['Restaurant','Bottle shop'],note:'Check seals and counts',
    crest:'M-55 -27H10V25H-55Z M10 -14H35L53 4V25H10 M-49 -10H-20 M-49 5H-33 M-40 32a10 10 0 1 0 20 0a10 10 0 1 0 -20 0 M24 32a10 10 0 1 0 20 0a10 10 0 1 0 -20 0'},
  68:{action:'Recommend a dinner pairing',title:'PAIRINGS',heading:'For the table',color:'#50283b',
    marks:[[745,135],[745,245]],lines:['Roast squash','Herb salad'],notes:['Dry cider','Sparkling lime'],
    crest:'M-44 -48H-26V-18Q-25 -11 -15 0V45H-55V0Q-45 -10 -44 -18Z M-55 9H-15V28H-55 M4 -15H50Q54 20 27 20Q0 20 4 -15 M27 20V45 M9 45H45 M5 -2H49'},
  83:{action:'Confirm the order by seat',title:'TERRACE',heading:'Table one',color:'#135147',
    marks:[[708,151],[815,234]],lines:['Seat A  ·  Tea','Seat B  ·  Cider'],note:'Confirm with each guest',
    crest:'M-55 23a55 55 0 0 1 110 0Z M-66 23H66 M-53 37H53 M-9 -42a9 9 0 1 0 18 0a9 9 0 1 0 -18 0 M-35 4Q-26 -12 -12 -14'}
};

// Single draw for the grained cover, pressed edge, spine, fore-edge and
// illustrated page. Printed matter stays on the paper, even in motion.
export function illustrate(g,form) {
  const gold='#f8cd7c',ink=form.color;
  const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const frame=(x,y,w,h,c,line)=>{g.strokeStyle=c;g.lineWidth=line;g.strokeRect(x,y,w,h)};
  const label=(x,y,text,size,c)=>{
    g.fillStyle=c;g.font='bold '+size+'px Georgia,serif';g.textAlign='center';g.textBaseline='middle';
    g.fillText(text,x,y);
  };
  fill(0,0,1024,512,ink);
  for(let j=0;j<29000;j++)fill(j*29%512,193+187*Math.sin(j*1.73),2,1,j%3?'#170a073b':'#e8ae731b');
  fill(34,0,12,384,'#26150845');fill(34,0,2,384,'#19081269');fill(46,0,2,384,'#ffddbd55');
  frame(55,23,432,338,gold,3);
  g.setLineDash([4,5]);frame(64,32,414,320,gold,1.5);g.setLineDash([]);
  label(270,78,'S I P   C A M P U S',19,gold);
  label(270,311,form.title,29,gold);
  g.save();g.translate(270,188);
  for(const radius of [79,86]) {
    g.beginPath(); g.arc(0,0,radius,0,2*Math.PI);g.strokeStyle=gold;g.lineWidth=radius===79?1:3;g.stroke();
  }
  const mark=new Path2D(form.crest);
  g.lineCap='round';g.lineJoin='round';
  g.lineWidth=7;g.strokeStyle='#00000061';g.stroke(mark);
  g.lineWidth=4;g.strokeStyle=gold;g.stroke(mark);
  g.restore();

  fill(512,0,512,384,'#ecdcc2');fill(526,11,474,359,'#fff3dc');
  frame(538,23,451,334,ink,2);
  label(765,61,form.heading,34,ink);
  fill(590,92,348,2,'#bca06c');
  for(const [i,[x,y]] of form.marks.entries()) {
    const tone=i?'#975029':'#226457';
    fill(x-90,y-21,180,42,tone);
    label(x,y+1,form.lines[i],21,'#fff9dd');
    if(form.notes)label(x,y+39,form.notes[i],21,ink);
  }
  if(form.note) {
    g.beginPath();g.moveTo(form.marks[0][0],form.marks[0][1]+24);
    g.lineTo(form.marks[0][0],form.marks[0][1]+31);
    g.lineTo(form.marks[1][0],form.marks[1][1]-31);g.lineTo(form.marks[1][0],form.marks[1][1]-24);
    g.strokeStyle='#a28965';g.lineWidth=2;g.stroke();
    label(763,315,form.note,20,ink);
  }
  for(let i=0;i<13;i++) {
    fill(994,26+27*i,13,12,'#2d1b1888');fill(997,27+27*i,27,7,'#e2b568');
  }
  for(let y=395;y<502;y++)fill(512,y,512,1,y%4?'#e7d7b6':'#b69467');
  for(const x of [50,66,209,290,445,461])fill(x,391,5,111,gold);
}
