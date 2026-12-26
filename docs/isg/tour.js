// ISG · local WebGL gallery viewer
(function(T){
'use strict';
const $=id=>document.getElementById(id),canvas=$('view'),drawer=$('drawer'),dom=(tag,text)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;return e};
const museum='https://www.gardnermuseum.org',DIANA='10.3.18';
const {at,stops,places,build,titles,stairs,overlookStairs}=gardnerSite();

// Eye height and portal-based motion in plan coordinates. The virtual courtyard can also be explored at ground level.
const limit=(v,l,h)=>Math.max(l,Math.min(h,v));
const eye={x:0,y:0,z:0,yaw:0,pitch:0};
let flight=null,current=40,detail=null,study=false,overlook=false,orbit=0,tilt=.085,zoom=1;
// Target, visible spans, orbit and tilt for the bronze inspection camera.
const studies={
 whole:['Full sculpture',-.045,1.115,0,2.01,3.18,.015,.039],
 face:['Face & hand',-.224,1.49,.012,.524,.451,.765,.075],
 cloth:['Quiver & folds',-.046,1.26,-.159,1.05,.97,3.46,.14],
 dog:['Hound',-.363,.536,.058,.902,.78,.38,.053],
 plinth:['Base & scroll',.02,.338,0,1.312,1.035,-.34,.135]
};
let bronzeView='whole',studySize;
function inspectBronze(id){
 bronzeView=id;orbit=studies[id][6];tilt=studies[id][7];zoom=1
}
// Study coordinates use the measured bounds after fitting the object to the
// turntable. Move the image plane for details, keeping the lens outside the mesh.
let lensX=0,lensY=0,viewName='whole';
function studyViews(m){
 const {flat,wide,tall}=studySize;
 const sides=wide>tall*1.12,heading=flat?0:m.lion?.26:-.46;
 const angle=flat?0:m.lion?.093:m.k==='8.1.7'?.51:m.k==='4.h.13077'?.69:.205;
 const views={whole:['Full view',0,0,1,heading,angle]};
 if(m.screen){
  views.whole[5]=.09;
  if(m.screen===8){
   views.race=['River crossing',-.089,.086,.312,0,0];
   views.bridge=['Bridge',.273,.018,.26,0,.06]
  }else{
   views.sages=['Three sages',0,-.14,.73,0,0];
   views.barrel=['Barrel',0,.245,.43,0,.07]
  }
  for(let i=0;i<m.screen;i++){
   views['panel'+i]=['Panel '+(i+1)+' from left',(i+.5)/m.screen-.5,0,.95/m.screen,0,0]
  }
  views.folds=['Folds from above',0,0,1,.23,.98];
  views.reverse=['Reverse',0,0,1,Math.PI,.16]
 }else if(m.lion){
  views.mane=['Head and mane',.248,-.022,.63,.17,.08];
  views.face=['Face',.155,.016,.70,1.165,.065];
  views.paws=['Forepaws',.13,.47,.416,.91,.09];
  views.tail=['Tail',-.347,.17,.61,-.33,.08];
  views.base=['Column base',-.155,-.324,.43,0,.24];
  views.profile=['Other side',0,0,1,Math.PI,.08]
 }else{
  views.center=['Center',0,0,.44,0,0];
  if(sides||flat){
   views.left=['Left detail',-.29,0,.48,0,0];
   views.right=['Right detail',.29,0,.48,0,0]
  }
  if(!sides||flat){
   views.top=['Upper detail',0,-.285,.48,0,0];
   views.foot=['Lower detail',0,.285,.48,0,0]
  }
  if(!flat){
   views.over=['From above',0,0,.96,.25,.98];
   views.back=['Reverse',0,0,1,Math.PI,.08]
  }
 }
 if(m.kind==='seat'){
  const note=m.e[1]+' '+m.e[3],woven=/cane|caning|rush/i.test(note);
  if(woven){
   const rush=/rush/i.test(note);
   views.weave=[rush?'Rush wrapping':'Cane weave',0,.035,.38,.18,.993];
   if(!/day bed/i.test(note))views.rail=[rush?'Ladder back':'Crest and cane',0,-.258,.477,0,.027]
  }
  if(/Chippendale/i.test(note)){
   views.splat=['Pierced back',0,-.234,.491,0,0];
   views.feet=['Curved legs',0,.335,.446,.144,.1]
  }
 }
 if(m.k==='10.2.15'){
  views.gifts=['Green jar',.22,-.304,.222,.027,.172];
  views.drawers=['Painted drawers',0,.026,.71,0,.03];
  views.cloth=['Floral cover',0,-.236,.69,-.14,.91]
 }
 if(['10.1.5','10.1.11','10.2.22','10.3.4'].includes(m.k)){
  views.flowers=[/lacquer/i.test(m.e[3])?'Pearl inlay':'Flower spray',0,-.108,.68,0,.24];
  views.tripod=['Tripod feet',0,.324,.46,.1,.08]
 }
 if(m.kind==='case'&&/vitrine|\bcases?\b/i.test(m.e[1])){
  const level=/tall case/i.test(m.e[1])?-.084:['25.0.9','5.3.5','23.0.6'].includes(m.k)?-.203:-.295;
  const low=/lace|book|musicians|actors|dante|authors|autographs|painters|memorabilia|napoleon/i.test(m.e[1]+' '+m.e[3]);
  views.items=['Inside the case',0,low?-.011:level,low?.544:.66,0,low?1.54:.09];
  if(m.k==='25.0.9'){
   views.viola=['Viola d’amore',-.146,-.174,.481,0,.037];
   views.mandolin=['Miniature mandolin',.213,-.087,.319,.067,.069]
  }
  if(m.k==='5.3.5'){
   views.jar=['Canopic jar',-.334,-.31,.224,0,.037];
   views.censers=['Incense burners',.21,-.007,.34,.153,.422]
  }
 }
 if(m.k==='10.3.15'){
  views.left=['Left bracket',-.43,0,.365,0,.03];
  views.right=['Right bracket',.43,0,.365,0,.03]
 }
 if(m.k==='10.3.16')views.crest=['Carved crest',0,-.365,.329,0,.03];
 if(m.k==='10.3.17'){
  views.apron=['Shell and gilt edge',0,-.266,.364,0,.027];
  views.knee=['Gilded knee',.398,-.25,.278,.18,.066]
 }
 if(['9.1.25','9.2.6','9.2.7','9.2.8','9.2.9'].includes(m.k))views.face=['Face',0,-.198,.332,0,.067];
 if(["5.1.13","10.0.8","12.0.10","18.2.19","18.1.12","18.1.10","0.1.9","10.0.13","23.0.13","23.1.4","8.0.29","8.1.9","18.0.11","4.0.15","4.2.17","12.1.7","10.0.15","8.0.23","8.1.2"].includes(m.k)){
  views.surface=['Tabletop',0,-.296,.736,0,.726];
  views.tools=['From above',0,-.018,.713,0,1.493];
  if(m.k==='0.1.9')views.keys=['Tray and keys',-.35,-.232,.308,0,1.33];
  if(m.k==='5.1.13')views.beads=['Strings of beads',-.07,-.023,.446,0,1.464]
 }
 if(CARVINGS[m.k]){
  const kind=CARVINGS[m.k][2];
  views.whole[4]=kind==='horse'?-.22:.164;
  views.whole[5]=.074;
  if(kind==='prayer'){
   views.whole[4]=m.k==='1.0.13'?.715:.163;
   if(m.k==='9.0.13')views.child=['Reclining child',.114,.254,.453,.066,.449];
   else if(m.k==='2.0.6')views.family=['Family group',0,.043,.694,0,.112];
   else views.knees=['Folded knees',0,.22,.572,1.163,.226]
  }else if(kind==='putti'){
   views.whole[4]=m.k==='21.1.6'?-1.07:.185;
   if(m.k==='21.1.6')views.horn=['Horn and lips',.101,-.212,.528,-.785,.039];
   else views.bowls=['Silver bowls',0,.007,.746,0,.713]
  }else if(kind==='cast'){
   views.whole[4]=0;
   if(m.k==='0.0.15'){
    views.crest=['Plumes and crests',0,-.207,.45,.08,0];
    views.feathers=['Tail feathers',.179,.19,.447,.186,.032]
   }else views.horns=['Horns and beard',-.087,-.175,.485,-.14,.038]
  }else if(kind==='moulds'){
   views.cat=['Cat’s head',-.254,0,.508,.126,0];
   views.gourd=['Gourd',.258,0,.508,-.253,0]
  }else if(kind==='chapel'){
   if(m.k==='16.0.11')views.capitals=['Six capitals',0,-.396,.752,0,.097];
   if(m.k==='16.0.6')views.mitre=['Mitre and crozier',-.024,-.31,.398,-.036,.08];
   if(m.k==='7.0.11')views.silver=['Silver plaques',0,-.153,.69,0,.611];
   if(m.k==='7.2.15')views.gable=['Gable and finials',0,-.276,.494,0,.065]
  }else if(kind==='column'){
   views.lions=[m.k==='4.0.12'?'Lion bases':'Animal bases',0,.361,.401,0,.047];
   views.capital=['Carved capitals',0,-.422,.39,0,-.031]
  }else if(kind==='horse'){
   views.rider=['Rider and reins',.025,-.264,.537,.186,.058];
   views.horse=['Mane and bridle',.296,-.184,.374,.368,.011]
  }else if(kind==='angel'){
   views.gabriel=['Gabriel',-.214,-.154,.64,.357,.09];
   views.virgin=['The Virgin',.232,-.192,.615,-.41,.05]
  }else if(kind==='grief'){
   views.mourners=['Mourners',0,-.139,.575,0,.045];
   views.bier=['Recumbent figure',0,.212,.729,-.18,.368]
  }else if(kind==='magus')views.gift=['The gift',0,-.149,.29,0,.281];
  else if(kind==='martin')views.cloak=['Shared cloak',0,0,.671,0,.187];
  else if(kind==='nativity')views.manger=['Manger',0,.235,.389,0,.278];
  else if(kind==='throne'){
   views.friar=['Bearded friar',-.348,-.136,.347,.187,0];
   views.anne=['Saint Anne and family',.315,-.115,.412,-.229,0]
  }else{
   views.faces=['Faces',0,-.202,.567,0,.04];
   if(m.k==='7.0.12'||m.k==='9.2.17')views.bishop=['Bishop',.293,-.102,.412,-.31,.014]
  }
 }
 if(m.support){
  const profiles={paper:'Window mat',print:'Print mount',scroll:'Silk border',canvas:'Frame profile',panel:'Panel edge',gold:'Gilt corner',copper:'Copper edge',plaster:'Plaster edge',stone:'Stone edge',ceiling:'Ceiling surround',mount:'Mount detail'};
  const backs={canvas:'Stretcher study',gold:'Panel construction',panel:'Panel construction',paper:'Backboard',print:'Backboard',scroll:'Scroll reverse',copper:'Copper support'};
  views.profile=[profiles[m.support],-.373,-.371,.32,-.418,.183];
  if(m.support==='scroll')views.roller=['Lower roller',.237,.429,.264,.225,-.033];
  if(m.support!=='ceiling')views.reverse=[backs[m.support]||'Reverse',0,0,.978,Math.PI,.067]
 }
 if(m.kind==='hearth'){
  views.whole[4]=.168;views.whole[5]=.105;
  views.mantel=['Mantel',0,-.322,.704,0,.09];
  if(m.k==='12.0.1')views.inscription=['Motu et Lumine',0,-.319,.652,0,0];
  if(m.k==='4.1.12')views.tiles=['Mercer tiles',-.343,.067,.433,-.091,.036];
  if(m.k==='7.1.9')views.arch=['Stone arch',.162,-.16,.562,.271,.158];
  if(m.k==='18.2.23'){
   views.iron=['Screen and andirons',0,.177,.599,.246,.132];
   views.fireback=['Fireback',.012,.066,.573,-.343,.344]
  }
 }
 if(m.k==='8.0.9')views.birds=['Meissen birds',0,.339,.694,0,.145];
 const joineryViews={
  '8.0.20':['Painted crest',0,-.384,.315],
  '8.1.20':['Gilt crest',0,-.384,.315],
  '8.0.6':['Panel mouldings',.206,-.215,.471],
  '8.0.7':['Painted frame',.386,-.36,.381],
  '5.2.8':['Walnut and inlay',0,.026,.301],
  '15.1.8':['Bronze knobs',0,.042,.234],
  '18.0.5':['Rails and stiles',.239,.177,.445],
  '18.2.30':['Doorway head',-.181,-.39,.352]
 };
 if(joineryViews[m.k]){
  const [label,x,y,r,tilt=0]=joineryViews[m.k];
  views.whole[4]=m.k==='8.0.20'||m.k==='8.1.20'?.386:.112;
  views.detail=[label,x,y,r,.043,tilt];
  if(m.k==='8.0.20'||m.k==='8.1.20'){
   views.profile=['Concave profile',0,0,.806,0,1.443];
   views.back=['Reverse',0,0,1,Math.PI+.22,.091]
  }
 }
 if(m.k==='5.0.6'){
  views.head=['Iron dragon',-.141,-.225,.354,.069,.084];
  views.scroll=['Curled tail',.411,.202,.404,-.167,.102]
 }
 if(m.k==='5.2.1'){
  views.wing=['Flight feathers',-.111,.095,.553,-.284,.11];
  views.head=['Beak and eye',.164,-.154,.374,.193,.115]
 }
 if(m.k==='12.3.6'){
  views.cats=['Leopards',.003,0,.487,0,.113];
  views.tail=['Curling tail',.386,-.092,.257,.185,.114]
 }
 const composition=ROOM_PAPERS[SAME_WORK[m.k]||m.k];
 if(composition){
  const k=SAME_WORK[m.k]||m.k;
  const named={whole:views.whole};
  if(k==='10.2.9'){
   named.skirt=['Skirt and gesture',.049,-.036,.281,0,.02];
   named.slippers=['Slippers',-.061,.2,.409,0,.01]
  }else if(k==='10.2.16'){
   named.plumage=['Plumage',0,-.057,.278,0,.02];
   named.tail=['Tail feathers',0,.109,.232,0,0]
  }else{
   named.portrait=['Portrait',0,-.165,.282,0,.008];
   named.dress=['Blue dress',0,.117,.413,0,.02]
  }
  named.bevel=['Window mat',-.243,.024,.235,-.43,.076];
  named.reverse=['Backboard',0,0,.949,Math.PI,.056];
  return named
 }
 const landmarks={
  '10.3.20':[['Clock face',0,-.263,.37],['Scale and case',0,.18,.41]],
  '8.0.22':[['Crown and pins',-.041,-.272,.48],['Pedals',0,.392,.29]],
  '8.1.7':[['Keyboard',0,-.156,.64,0,.79],['Rose and strings',-.156,-.276,.42,0,1.19]],
  '10.3.7':[['Strings and rosettes',0,0,.53],['Right bridge',.377,0,.31]],
  '12.h.11789':[['Strings and rose',-.034,.182,.273],['Tuning pegs',.058,-.398,.259],['Soundboard',-.036,.226,.51]],
  '25.h.11005':[['Pipes',0,-.19,.53,.16,.31],['Mouthpiece',.17,.29,.42,.18,.15]],
  '3.h.11270':[['Medusa',0,0,.28],['Interlocking border',0,.34,.3]],
  '18.h.13425':[['Left specimen',-.213,.01,.612],['Right specimen',.214,.036,.612],['Roots',0,.233,.446]],
  '18.h.13426':[['Candle',.09,-.2,.39],['Red sling',-.049,-.057,.332],['Falcon',.295,.155,.336]],
  '19.h.11862':[['Moon',.101,-.242,.34],['Geese and reeds',0,.114,.42],['Lower roller',0,.403,.38]]
 }[m.k];
 if(landmarks){
  const named={whole:views.whole};
  landmarks.forEach(([label,x,y,z,a=0,b=0],i)=>named['detail'+(i+1)]=[label,x,y,z,a,b]);
  return {...named,...views}
 }
 return views
}
function setStudyView(id){
 const [,x,y,z,a,b]=studyViews(detail)[id];
 viewName=id;lensX=x*studySize.wide;lensY=y*studySize.tall;zoom=z;orbit=a;tilt=b
}
function panStudy(dx,dy){
 if(!study||detail.kind==='bronze')return;
 manual();
 const perPixel=zoom*Math.max(studySize.height/innerHeight,studySize.width/innerWidth);
 const w=studySize.width*.48,h=Math.max(studySize.height*.37,w*.66);
 lensX=limit(lensX-dx*perPixel,-w,w);
 lensY=limit(lensY-dy*perPixel,-h,h);dirty=true
}
const PARK=[40,48,55];
const jordan=at(48),gardenGate=jordan.doors[3][0];
// A second outlook at two stops. Stay in free walk, with the same music and
// route index, and return to the landing point with the same control or R.
const outlooks={
 40:['Park path','Museum entrance','Follow the path past the willow. Look down for ferns, sedges and fallen leaves.',
     ()=>({x:-51.3,z:43.46,yaw:-2.66,pitch:.117})],
 10:['Floral doorway','West wall','Look for the hanging lantern above the doorway, the painted chest on the left and the tilted table on the right.',
     ()=>cam.aspect<.85?{x:22.48,z:-5.53,yaw:-Math.PI/2,pitch:.03}:
                        {x:22.31,z:-4.18,yaw:-Math.PI/2-.045,pitch:.051}]
};
let outlook=null;
function showOutlook(id){
 const second=outlook!==id;
 locate(id);
 if(second){outlook=id;Object.assign(eye,outlooks[id][3]())}
 visit()
}
function locate(id){
 flight=null;outlook=null;
 const r=at(id),long=r.w>r.d,portrait=cam.aspect<.85;
 let x=r.x,z=r.z,yaw=r.heading,pitch=.032;
 if([40,41,44,56,47,48,49,50,51,14,20,52,3,6,10,17,16,55,1,21,7,23,58,18,4].includes(id)){
  [x,z,yaw,pitch]=({
   40:portrait?[-51.64,44.147,.025,.117]:[-51.85,44.147,-.008,.18],41:[-52,24.74,.29,.033],44:[-52.5,16.68,0,.127],56:[-52.5,6.68,Math.PI,-.55],
   47:[-37.55,10,1.571,.084],48:[...gardenPoint(gardenGate.x),0,.033],49:[-22.437,10,1.571,.033],
   6:[-6.278,10.804,.433,.215],3:[-.72,7.515,0,.319],50:[13.72,7.21,-Math.PI/2,.074],51:[-7.93,-10.79,Math.PI/2,.1],
   14:[-7.93,-10.79,Math.PI/2,.124],20:[7.93,-10.79,-Math.PI/2,-.446],52:[-14.37,-1.09,1.533,.198],
   10:[18.19,-3.957,portrait?.165:-.041,portrait?-.086:.076],17:[-4.789,15.038,-1.571,.078],16:[13.398,18.78,3.142,.2],
   55:[-2,24.003,-2.32,.117],1:[-18.523,10.348,-1.571,.252],21:[14.704,3.07,3.131,.075],
   7:[-17.821,-6.82,0,.081],23:[18.41,-6.658,-.102,.65],58:[-47.24,3.114,-.04,.244],18:[7.17,15.81,-1.634,.144],4:[-20.732,-2.421,1.356,.113]
  })[id]
 }else if(long&&Math.abs(yaw)<.1&&r.d<6){yaw=Math.PI/2;x=r.x1+1.95}
 else if(x===r.x&&z===r.z){x-=Math.sin(yaw)*r.w*.201;z+=Math.cos(yaw)*r.d*.201}
 Object.assign(eye,{x,z,y:r.y+1.599,yaw,pitch});
 current=id;detail=null;study=false;overlook=false;zoom=1
}
function focus(item,aspect,spin=false){
 flight=null;
 const {r,x,y,z,angle,w,h}={...item,...item.panel};current=r.id;overlook=false;detail=item;
 if(item.kind==='source'||(item.kind==='plant'||item.paper)&&!spin){locate(r.id);detail=item;return}
 const roomDepth=item.j%2?r.d:r.w;
 const dist=item.frieze||item.series?3.57:limit(Math.max(w/Math.max(.44,aspect),h)*1.374,.89,roomDepth-1.21);
 Object.assign(eye,{x:x+Math.sin(angle)*dist,y:item.frieze||item.series?r.y+1.755:limit(y,r.y+1.214,r.y+2.447),z:z+Math.cos(angle)*dist,yaw:-angle});
 eye.pitch=Math.atan2(y-eye.y,dist);
 if(item.kind==='label'){eye.y=y;eye.pitch=0}
 if(item.kind==='mosaic')Object.assign(eye,{x:0,z:.09,y:2.15,yaw:0,pitch:-1.53});
 if(item.kind==='ceiling'){eye.z=z;eye.y=r.y+1.64;eye.pitch=1.569}
 inspectBronze('whole');study=spin&&(item.kind==='bronze'||!!item.inspect);
 if(study&&item.kind!=='bronze'){
  studySize=item.inspect();
  setStudyView("whole")
 }
}
function placeCamera(cam){
 const {x,y,z,yaw,pitch}=eye;
 cam.up.set(0,1,0);
 if(cam.view?.enabled)cam.clearViewOffset();
 if(study){
  const [,cx,cy,cz,w,h]=detail.kind==='bronze'?studies[bronzeView]:[null,0,1.1,0,studySize.width,studySize.height];
  const span=Math.max(h,w/cam.aspect);
  const viewSpan=span*zoom,d=Math.max(detail.kind==="bronze"?0:2.65,viewSpan/(2*Math.tan(Math.PI/10)));
  cam.position.set(cx+d*Math.sin(orbit)*Math.cos(tilt),cy+d*Math.sin(tilt),cz+d*Math.cos(orbit)*Math.cos(tilt));
  cam.lookAt(cx,cy,cz);cam.fov=360/Math.PI*Math.atan(viewSpan/(2*d));
  // In portrait layout leave space for the caption and the view selector.
  if(detail.kind!=='bronze')cam.setViewOffset(cam.aspect,1,lensX/viewSpan,lensY/viewSpan+(cam.aspect<1?.097:.066),cam.aspect,1);
  else if(cam.aspect<1)cam.setViewOffset(cam.aspect,1,0,Math.min(.078,(1-cam.aspect)*.2),cam.aspect,1)
  else cam.clearViewOffset()
 }else{
  cam.position.set(x,y,z);cam.lookAt(x+Math.sin(yaw),y+Math.tan(pitch),z-Math.cos(yaw));cam.fov=limit((cam.aspect<.845?74:64)*zoom,24,88)
 }
 cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
}
function visibility(){
 const id=current,r=at(id);
 const set=new Set([id,...r.next]);
 if(study)return new Set([detail.kind==='bronze'?'study':'object']);
 if([40,41,42,43,44,46,47,48,49,55,2].includes(id)){
  set.add('outside');
  for(const k of [41,43,47,49,2])set.add(k)
 }
 if([3,6,50,51,52,11,17,49,53,24,10,0,22].includes(id)){
  for(const k of [6,50,51,52,'court'])set.add(k)
 }
 if(PARK.includes(id)||id===41)for(const k of [42,44,45,46,17,25,16])set.add(k);
 if(id===3)for(const passage of [6,50,51,52])for(const k of at(passage).next)set.add(k);
 // Draw both ends before crossing the threshold, including the view back
 // down. A flight can be visible through an adjacent room's doorway.
 for(const f of stairs)if(id===f.lower||id===f.upper){set.add(f.lower);set.add(f.upper)}
 for(const f of stairs)if(set.has(f.lower)||set.has(f.upper))set.add('stairs'+f.lower);
 if(id===44||id===56)for(const k of [41,42,43,46,57,58])set.add(k);
 // Continue the view through the doorway directly beyond each landing.
 if(id===51)set.add(at(5).shell);
 if(id===14){set.add(at(23).shell);set.add(24);if(flight?.lower===51)set.add('court')}
 if(id===20)set.add(at(4).shell);
 if(id===43)set.add(42);
 if(id===47)set.add(at(6).shell);
 if(set.has('outside')&&![41,42,43,44,46].includes(id))set.add('pavilions');
 for(const k of set)if(typeof k==='number'&&at(k).shell)set.add(at(k).shell);
 return set
}
// Free movement uses the open arches and garden paths in addition to the mapped doorways.
function openGround(id,x,z){
 const ax=Math.abs(x),az=Math.abs(z);
 if(PARK.includes(id)){
  // Stay within the modeled streets. The three entrances use the same portal
  // widths as the rooms inside, even where garden polygons meet the park.
  if(x< -82.2&&z<21.1||x< -94||x>48.9||z< -34.2||z>96)return -1;
  if(Math.abs(x+52)<1.83&&Math.abs(z-26)<.37)return z<26?41:40;
  if(Math.abs(x-gardenGate.x)<gardenGate.w/2-.165&&Math.abs(z-gardenGate.z)<.354)return z<gardenGate.z?47:48;
  if(ax<.86&&Math.abs(z-21.6)<.37)return z<21.6?2:55;
  if(x> -65.38&&x< -38.64&&z> -10.36&&z<26.32||
    x> -39.35&&x< -24.36&&z>7.61&&z<12.33||
    ax<25.09&&z> -13.29&&z<22.22&&!(ax<.86&&z>21.57))return -1;
  if(x>=-13&&x<=16.5&&z>=21.6&&z<=38)return 55;
  if(x>=jordan.x1&&x<jordan.x2&&z>jordan.z1&&z<=jordan.z2)return 48;
  return 40
 }
 if(![3,6,50,51,52].includes(id))return;
 // Preserve the paired columns and stair mass. The central mosaic is walkable.
 if(Math.abs(az-7.96)<.47&&ax<11.42){
  for(let j=1;j<7;j++)if(Math.abs(x+11.4-22.8*j/7)<.337)return -1
 }
 if(Math.abs(ax-11.4)<.47&&az<8.16){
  for(let j=1;j<5;j++)if(Math.abs(z+8-3.2*j)<.337)return -1
 }
 if(x>=-11.4&&x<=11.4&&z>=-8&&z<=7.9){
  // The twin garden stairs meet at an overlook, with access from
  // either foot only. Never step through the side of the stonework.
  const b=overlookStairs;
  if(x>b.x-b.width/2-.17&&az<b.foot){
   if(Math.abs(x-b.x)>b.width/2-.48)return -1
  }else if(x>7.96&&az<2.01)return -1;
  if(Math.hypot(ax-3.72,az-3.37)<.41||Math.hypot(x-2.95,az-2.61)<.265||
     Math.hypot(ax-3.02,az-1.7)<.444||Math.hypot(ax-8.63,az-5.41)<.54||
     Math.abs(x-.23)<.61&&Math.abs(az-4.4)<.59)return -1;
  return 3
 }
 if(id===3){
  if(x< -11.4&&z> -7.82&&z<7.71)return 52;
  if(x>11.4&&z> -7.82&&z<7.71)return 50;
  if(ax<11.19&&z>7.9&&z<9)return 6;
  if(ax<11.19&&z< -8&&z> -9)return 51;
  return -1
 }
 if(ax<11.19&&(id===6&&z<8.2||id===51&&z> -8.3))return id;
 if(az<7.69&&(id===50&&x<11.71||id===52&&x> -11.71))return id
}
// Progress along a flight controls elevation continuously, including when
// backing up. Only the ends are portals. At the second floor the two runs
// share a footprint, so pick by the end crossed, never by plan position alone.
function stairStep(x,z){
 let blocked=false;
 for(const f of stairs){
  if(flight?flight!==f:current!==f.lower&&current!==f.upper)continue;
  const {alongX,x1,x2,z1,z2,lower,upper}=f;
  const run=alongX?x2-x1:z2-z1;
  const t=alongX?x-x1:z2-z;
  const margin=alongX?Math.min(z-z1,z2-z):Math.min(x-x1,x2-x);
  if(!flight){
   if(t<=0||t>=run||margin<-.16)continue;
   // The ground-floor cross aisle passes beneath the high end of the
   // open risers. Leave head clearance under the treads and stringers.
   if(current===lower&&at(lower).l===0&&t/run*at(upper).y>2.36)continue;
   blocked=true;
   const from=alongX?eye.x-x1:z2-eye.z;
   if(current===lower?from>0:from<run)continue
  }
  if(margin<.25)return false;
  flight=f;
  eye.x=x;eye.z=z;
  eye.y=at(lower).y+1.599+(at(upper).y-at(lower).y)*limit(t/run,0,1);
  if(t<=0||t>=run){current=t<=0?lower:upper;flight=null}
  return true
 }
 if(blocked)return false
}
function moveStep(dx,dz){
 const id=current,r=at(id);
 const x=eye.x+dx,z=eye.z+dz;
 const stair=stairStep(x,z);
 if(stair!==undefined)return stair;
 const inside=(s,margin)=>x>=s.x1+margin&&x<=s.x2-margin&&z>=s.z1+margin&&z<=s.z2-margin;
 const free=openGround(id,x,z);
 if(free===-1)return false;
 let next=free??id;
 if(free==null&&!inside(r,.239)){
  let valid=false;
  for(let j=0;j<4;j++)for(const p of r.doors[j]){
   const near=Math.abs(j%2?z-p.z:x-p.x)<.354,aligned=Math.abs((j%2?x:z)-p.c)<p.w*.5-.165;
   if(!near||!aligned)continue;
   const s=at(p.a===id?p.b:p.a);
   if(inside(s,0))next=s.id;
   valid=inside(r,0)||inside(s,0)
  }
  if(!valid)return false
 }
 if(at(next).solids.some(([a,b,w,d])=>Math.abs(x-a)<w+.17&&Math.abs(z-b)<d+.17))return false;
 if(next===41&&Math.abs(z-21.5)<.777&&Math.abs(Math.abs(x+52)-6.4)<2.496)return false;
 if(next===58&&Math.abs(z+2)<1.477&&Math.abs(x+47)<1.13)return false;
 if(next!==current)outlook=null;
 eye.x=x;eye.z=z;current=next;eye.y=at(next).y+1.599;
 const b=overlookStairs;
 if(next===3&&Math.abs(x-b.x)<b.width/2)eye.y+=b.height*limit((b.foot-Math.abs(z))/(b.foot-b.top),0,1);
 return true
}
function walk(dx,dz){
 const n=Math.ceil(Math.hypot(dx,dz)/.115);
 for(let i=0;i<n;i++){
  if(dx)moveStep(dx/n,0);if(dz)moveStep(0,dz/n)
 }
}

let renderer;
const world=new T.Scene(),cam=new T.PerspectiveCamera(64,1,.023,214),plates=[];
const scene=build(T,world,plates),{sections,markers,exhibits}=scene;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches,elapsed=.84,dirty=true,keys=new Set(),touches=new Map(),moved=false,lastGap=0,page=0;
const key=new T.DirectionalLight(0xffe5bf,2.19),fill=new T.HemisphereLight(0xfff6e8,0xd7b58e,1.91),bounce=new T.DirectionalLight(0xb3d7ff,.81),point=new T.PointLight(0xffddaa,3.9,8,1.52);
world.add(fill,key,bounce,point);
bounce.position.set(4,3,-5);
key.position.set(-37,44,21);
const lighting=galleryLight(T,world,at,scene);
const labelFor=r=>PARK.includes(r.id)?'Fenway · Boston':r.l<0?'New Wing · Upper level':r.id>=41&&r.id<=47?'New Wing · Ground':titles[r.l]+' · Palace';
const sourceFor=k=>'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(PICTURES[k].replaceAll(' ','_'));
const wallOf=m=>m.frieze?'Gothic frieze':m.k==='12.hero2'?'Companion panel':m.e[2]==='highlight'?'Room highlight':m.e[2]==='exhibition'?'Virtual exhibition':m.r.id===13?'Grapevine screens':Object.keys(m.r.guide.walls)[+m.k.split('.')[1]]||'Ceiling';
const imageKey=m=>SAME_WORK[m.k]||m.k;
const itemLabel=m=>m.frieze?wallOf(m)+' · '+FRIEZE_DATA[m.k][0]:m.k==='12.hero2'?'Companion to no. 4 · P16s12':m.k==='12.2.4'?wallOf(m)+' · 4 · P16s13':m.e[2]==='highlight'?wallOf(m):m.e[0]?wallOf(m)+' · '+m.e[0]:'Ceiling';
function btn(label,action,cls='',target=$('actions')){
 const b=dom('button',label);b.type='button';b.className=cls;b.onclick=action;target.append(b);return b
}
function link(label,href){
 const a=dom('a',label+' ↗');a.href=href;a.rel='noopener';a.target='_blank';$('actions').append(a)
}
// The original museum link remains available for new tabs and for browsers
// without modal support. No image is requested until the visitor opens it.
const guideList=$('guideList');
$('listClose').onclick=()=>guideList.close();
guideList.onclose=()=>{dirty=true};
// Match a group listing to the separately catalogued highlight where known.
// Numbering is one-based within each list, after the location label.
const GUIDE_LINKS={
 '5.3.5':{8:'5.h.15370'},'7.0.18':{6:'7.h.14831'},'12.1.13':{2:'12.h.11789'},
 '16.0.7':{7:'16.h.11315'},'17.0.15':{1:'17.h.11327'},
 '18.3.22':{1:'18.h.13426',2:'18.h.13425'},'23.0.14':{1:'23.h.12188',2:'23.ceiling'}
};
function openList(m){
 const [place,...entries]=GUIDE_GROUPS[m.k];
 manual();clearMotion();
 $('listRoom').textContent=m.r.name+' · '+itemLabel(m);
 $('listTitle').textContent=m.e[1];$('listPlace').textContent=place;
 $('listWorks').replaceChildren(...entries.map((t,i)=>{
  const li=dom('li',t),k=GUIDE_LINKS[m.k]?.[i+1];
  if(k){
   const buttons=dom('div'),a=dom('a','Explore object details ↗');
   a.href=museum+'/experience/collection/'+HIGHLIGHTS[k][0];a.target='_blank';a.rel='noopener';
   btn('Open in ISG',()=>{guideList.close();openEntry(k)},'',buttons);
   buttons.append(a);li.append(buttons)
  }
  return li
 }));
 $('listSource').href=m.r.guide.guide||museum+m.r.guide.path;
 guideList.showModal();guideList.scrollTop=0
}
const sourceView=$('sourceView'),mount=$('sourceMount'),matView=$('sourceMat');
let scalePhoto=1,pan=null;
function zoomPhoto(value){
 const prior=scalePhoto,next=limit(value,1,4);
 const halfX=matView.clientWidth/2,halfY=matView.clientHeight/2;
 scalePhoto=next;
 mount.style.width=mount.style.height=next*100+'%';
 mount.classList.toggle('enlarged',next>1);
 matView.scrollLeft=next===1?0:(matView.scrollLeft+halfX)*next/prior-halfX;
 matView.scrollTop=next===1?0:(matView.scrollTop+halfY)*next/prior-halfY;
 $('sourceLess').disabled=next===1;$('sourceMore').disabled=next===4;
 $('sourceReset').textContent=next===1?'Fit':next*100+'%';
}
function museumPhotoURL(k){
 return museum+'/sites/default/files/images/art/'+MUSEUM_PHOTOS[k][0]
}
// Printed numbers refer to the current guide image, including alternate
// sightlines. Never substitute a coordinate from another wall.
function wallPosition(entry){
 return LABELS[entry.k]||LABELS[entry.k.split('.').slice(0,3).join('.')]
}
function centerNumber(photo,xy){
 if(!xy||photo.hidden||!photo.naturalWidth||!photo.naturalHeight)return;
 zoomPhoto(4);
 // object-fit: contain can add letterboxing in either dimension.
 const w=photo.clientWidth,h=photo.clientHeight;
 const scale=Math.min(w/photo.naturalWidth,h/photo.naturalHeight);
 const dx=(xy[0]/1000-.5)*photo.naturalWidth*scale;
 const dy=(xy[1]/1000-.5)*photo.naturalHeight*scale;
 matView.scrollLeft=limit((w-matView.clientWidth)/2+dx,0,Math.max(0,w-matView.clientWidth));
 matView.scrollTop=limit((h-matView.clientHeight)/2+dy,0,Math.max(0,h-matView.clientHeight))
}
function sourceCredit(entry){
 const reference=OBJECT_PAGES[entry.k]||OBJECT_PAGES[imageKey(entry)];
 const title=HIGHLIGHTS[entry.k]?.[1]||entry.e[1],caption=entry.r.name+' · '+itemLabel(entry);
 $('sourceLocation').textContent=caption;
 $('sourceTitle').textContent=title;
 const record=$('sourceRecord');
 record.href=reference?museum+'/experience/collection/'+reference:museum+(entry.r.guide?.path||'/experience/rooms');
 record.textContent=reference?'Explore object details ↗':'Room guide ↗';
 return {title,caption}
}
function wallControls(first,photo){
 const list=$('sourceWorks'),find=$('findNumber'),visit=$('sourceVisit');
 const wallId=first.k.split('.')[1];
 const works=exhibits.filter(e=>e.r.id===first.r.id&&e.k.split('.')[1]===wallId&&e.e[0]&&!e.frieze);
 works.sort((a,b)=>Number(a.e[0])-Number(b.e[0]));
 list.replaceChildren();
 for(const item of works){
  const option=dom('option',item.e[0]+' · '+(HIGHLIGHTS[item.k]?.[1]||item.e[1]));
  option.value=item.k;list.append(option)
 }
 list.value=first.k;
 let selected=first;
 function select(entry){
  selected=entry;
  const {caption}=sourceCredit(entry);
  photo.alt=caption+' in the Gardner wall guide';
  const pos=wallPosition(entry);
  $('sourceCaption').textContent='Museum wall guide · Look for number '+entry.e[0]+'.'+(pos?' Zoom position estimated.':'');
  find.hidden=!pos;
  find.textContent='Find '+entry.e[0];
  find.disabled=photo.hidden;
  find.setAttribute('aria-label','Zoom to approximate location of number '+entry.e[0]);
  visit.textContent=entry.comparison?'Compare':entry.inspect||entry.kind==='bronze'?'See in 3D':'See entry'
 }
 select(first);
 list.onchange=()=>{
  const entry=works.find(e=>e.k===list.value);
  if(!entry)return;
  select(entry);zoomPhoto(1);
  centerNumber(photo,wallPosition(entry))
 };
 find.onclick=()=>centerNumber(photo,wallPosition(selected));
 visit.onclick=()=>{
  sourceView.close();
  openEntry(selected.k)
 }
}
function museumImage(m,wall,href,large=false){
 const a=dom('a',wall?'Wall view':large?'Large photo':'Gallery photo');
 a.href=href;a.rel='noopener';a.target='_blank';a.setAttribute('aria-haspopup','dialog');
 a.onclick=e=>{
  if(!sourceView.showModal||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  if(autoMode==='running')setAuto('paused');
  clearMotion();
  const {title}=wall?{}:sourceCredit(m);
  $('sourceOriginal').href=href;
  $('sourceTitle').hidden=wall;
  $('sourceWorks').hidden=$('sourceVisit').hidden=!wall;
  $('findNumber').hidden=true;
  if(!wall)$('sourceCaption').textContent=large?'Gardner photograph · '+MUSEUM_PHOTOS[m.k][3]+' · '+MUSEUM_PHOTOS[m.k][1]+' × '+MUSEUM_PHOTOS[m.k][2]:'Museum gallery preview · The photograph may show a detail.';
  const msg=$('sourceStatus'),photo=dom('img');
  msg.hidden=false;msg.textContent='Loading museum image…';
  if(!wall)photo.alt=title+' in the Gardner gallery photograph';
  photo.draggable=false;photo.hidden=true;
  if(wall)wallControls(m,photo);
  photo.onload=()=>{if(mount.firstElementChild!==photo)return;photo.hidden=false;msg.hidden=true;if(wall)$('findNumber').disabled=false};
  photo.onerror=()=>{if(mount.firstElementChild!==photo)return;msg.hidden=false;msg.textContent='The museum image could not load here. Open the image or follow the museum link below.'};
  mount.replaceChildren(photo);sourceView.showModal();zoomPhoto(1);photo.src=href
 };
 $('actions').append(a)
}
$('sourceClose').onclick=()=>sourceView.close();
$('sourceMore').onclick=()=>zoomPhoto(scalePhoto*2);
$('sourceLess').onclick=()=>zoomPhoto(scalePhoto*.5);
$('sourceReset').onclick=()=>zoomPhoto(1);
sourceView.onclose=()=>{if(sourceView.open)return;$('sourceWorks').onchange=$('sourceVisit').onclick=$('findNumber').onclick=null;$('sourceWorks').replaceChildren();pan=null;mount.classList.remove('moving');mount.replaceChildren();dirty=true};
sourceView.onkeydown=e=>{
 if(e.target===$('sourceWorks'))return;
 if(!['+','=','-','0'].includes(e.key)||e.metaKey||e.ctrlKey||e.altKey)return;
 e.preventDefault();zoomPhoto(e.key==='0'?1:e.key==='-'?scalePhoto/2:scalePhoto*2)
};
matView.onpointerdown=e=>{
 if(e.pointerType==='touch'||e.button!==0||scalePhoto===1)return;
 pan=[e.pointerId,e.clientX,e.clientY,matView.scrollLeft,matView.scrollTop];
 matView.setPointerCapture(e.pointerId);mount.classList.add('moving')
};
matView.onpointermove=e=>{
 if(!pan||e.pointerId!==pan[0])return;
 matView.scrollLeft=pan[3]+pan[1]-e.clientX;matView.scrollTop=pan[4]+pan[2]-e.clientY
};
matView.onlostpointercapture=matView.onpointercancel=matView.onpointerup=()=>{pan=null;mount.classList.remove('moving')};
mount.onclick=()=>{if(scalePhoto===1)zoomPhoto(2)};
function sketch(m){
 if(ROOM_PAPERS[SAME_WORK[m.k]||m.k])return 'Illustrated study from the room photo · Details approximate';
 if(m.kind==='case'&&/vitrine|\bcases?\b/i.test(m.e[1]))return '3D interpretation · Contents illustrative';
 if(m.series)return 'Frieze · Browse the panels in inventory order';
 if(m.frieze)return m.inspect?'Painted panel · Estimated placement':'Museum record only · Image unverified';
 if(m.kind==='bronze')return 'Sculptural study';
 if(m.e[2]==='absent')return 'Missing work · empty frame';
 if(m.kind==='plant')return 'Seasonal plant · 3D interpretation';
 if(m.paper)return 'Illustrated study · See gallery photo for the original';
 if(m.kind==='source')return 'Museum record only · See gallery photo';
 if(m.comparison)return 'Related work · '+COMPARISONS[m.k][2];
 if(m.kind==='label')return MUSEUM_PHOTOS[m.k]?'Catalogue entry · See large photo':'Catalogue entry';
 if(m.support)return m.e[2]==='facsimile'?'Image study · facsimile on display · Illustrative mount':'Image study · Illustrative mount';
 if(PLATES[imageKey(m)])return m.e[2]==='facsimile'?'Image study · facsimile on display':'Image study';
 return m.kind==='picture'||m.kind==='hanging'?'Illustrative reconstruction':'3D interpretation'
}
function directAction(){return detail || current===40 || current===10 || current===3}
function ui(){
 const r=at(current),index=stops.indexOf(current);
 if(!detail||selection?.m!==detail)selection=null;
 document.body.classList.toggle('inspect',!!detail);
 document.body.classList.toggle('bronze',study);
 document.body.classList.toggle('object-study',study&&detail.kind!=='bronze');
 $('actions').replaceChildren();
 $('browse').hidden=!browsing();$('caption').scrollTop=0;
 $('closer').textContent=detail&&LOOK_CLOSER[detail.k]||'';
 $('hint').textContent=study?(detail.kind==='bronze'?'Drag to rotate · Scroll to zoom · Esc to return':'Shift + drag to pan · 0 to reset · Esc to return'):detail?'Scroll to zoom · Esc to return':'WASD to walk · E to interact · N for next stop';
 if(detail){
  const m=detail,wall=+m.k.split('.')[1];
  $('place').textContent=(browsing()?(selection.index+1)+' / '+selection.list.length+' · ':'')+r.name+' · '+itemLabel(m);
  $('name').textContent=HIGHLIGHTS[m.k]?.[1]||m.e[1];
  $('note').textContent=m.kind==='bronze'?'Paul Manship · 1921 · Bronze. Interpretive model. '+(study?'Drag to turn or choose a detail.':'Select Rotate to inspect the sculpture.'):[HIGHLIGHTS[m.k]?.[2]||m.e[3],sketch(m)].filter(Boolean).join(' · ');
  if(study&&m.comparison){
   const [name,artist,institution,license,question]=COMPARISONS[m.k];
   $('place').textContent='Comparison · '+r.name+' · '+itemLabel(m);
   $('name').textContent=name;
   $('note').textContent=artist+' · '+institution+' · '+license;
   $('closer').textContent=question
  }
  if(m.kind==='bronze'){
   btn(study?'In the room':'Rotate',()=>look(m,!study),'accent');
   if(study){
    const selector=dom('select');
    selector.setAttribute('aria-label','Inspect a detail of Diana');
    for(const [key,[title]] of Object.entries(studies)){
     const option=dom('option',title);option.value=key;selector.append(option)
    }
    selector.value=bronzeView;
    selector.onchange=()=>{manual();inspectBronze(selector.value);dirty=true;canvas.focus({preventScroll:true})};
    $('actions').append(selector)
   }else btn('Back',()=>go(10));
   if(selection?.m===m)btn('Collection',()=>panel(1,current,true))
  }else{
   if(m.series)btn('Browse panels',()=>openFrieze(),'accent');
   if(m.inspect)btn(study?(m.kind==='plant'?'Courtyard':m.paper?'Room view':m.comparison?'Gardner label':'In the room'):m.comparison?'Compare in 3D':'Inspect in 3D',()=>m.kind==='plant'&&study?go(3):look(m,!study),'accent');
   if(!study)btn('Back to room',()=>go(current),m.inspect?'':'accent');
   btn('Collection',()=>panel(1,current,true))
   if(study){
    const selector=dom('select');
    selector.setAttribute('aria-label','Detail views of '+(HIGHLIGHTS[m.k]?.[1]||m.e[1]));
    for(const [id,[label]] of Object.entries(studyViews(m))){
     const option=dom('option',label);option.value=id;selector.append(option)
    }
    selector.value=viewName;
    selector.onchange=()=>{manual();setStudyView(selector.value);dirty=true;canvas.focus({preventScroll:true})};
    $('actions').append(selector)
   }
  }

  if(GUIDE_GROUPS[m.k])btn('Guide list · '+(GUIDE_GROUPS[m.k].length-1),()=>openList(m));
  const objectId=OBJECT_PAGES[m.k]||OBJECT_PAGES[imageKey(m)];
  if(objectId)link('Explore object details',museum+'/experience/collection/'+objectId);
  else if(r.guide&&!WALLS[r.id]?.[wall])link('Room guide',museum+r.guide.path);
  if(m.e[0]&&WALLS[r.id]?.[wall])museumImage(m,true,museum+WALLS[r.id][wall]);
  if(PLATES[imageKey(m)])link('Image source',sourceFor(imageKey(m)));
  if(m.k==='12.hero2'||m.k==='12.2.4')link('CC BY-SA 4.0','notes.html?v=16#neroccio');
  if(MUSEUM_PHOTOS[m.k])museumImage(m,false,museumPhotoURL(m.k),true);
  if(GUIDE_PHOTOS[m.k])museumImage(m,false,museum+'/sites/default/files/styles/focal_art_object_grid/public/'+GUIDE_PHOTOS[m.k])
 }else{
  $('place').textContent=labelFor(r)+'   /   '+String(index+1).padStart(2,'0')+' of '+stops.length;
  $('name').textContent=current===40?'Isabella Stewart Gardner Museum':r.name;
  $('note').textContent=outlook===current?outlooks[current][2]:r.note;
  if(current===3){
   btn(overlook?'Cloister view':'Balcony view',()=>{
    if(overlook){go(3);return}
    overlook=true;Object.assign(eye,{x:-3.18,y:12.397,z:-6.832,yaw:2.778,pitch:-.614});visit()
   },'accent');btn('Mosaic',()=>{go(3);Object.assign(eye,{x:0,z:0,yaw:.59,pitch:-1.27});visit()});if(r.items.length)btn('Collection',()=>panel(1,current));btn('Macknight Room',()=>go(10));btn('Next stop  →',()=>step(1))
  }else if(current===40){
   btn('Enter museum  →',()=>go(41),'accent');btn('Courtyard',()=>go(3));
   btn(outlooks[40][outlook===40?1:0],()=>showOutlook(40))
  }else{
   if(current===7)btn('Gothic frieze',()=>openFrieze(),'accent');
   if(current===6&&markers.has(LION_KEY))btn('Stylobate Lion',()=>look(markers.get(LION_KEY),true),'accent');
   const to={41:47,44:56,56:44,51:14,14:20,20:14,3:10,10:DIANA}[current];
   if(to!=null)btn(({41:'Glass Walkway',44:'Go upstairs',56:'Go downstairs',51:'Second floor',14:'Third floor',20:'Second floor',3:'Macknight Room',10:'View Diana'})[current],()=>to===DIANA?look(markers.get(DIANA),true):go(to),'accent');
   if(current===14)btn('First floor',()=>go(51));
   if(current===50)btn('Garden stairs',()=>{
    locate(3);Object.assign(eye,{x:overlookStairs.x,z:7.72,yaw:0,pitch:.14});visit()
   },'accent');
   if(current===10)btn(outlooks[10][outlook===10?1:0],()=>showOutlook(10));
   if(r.items.length||r.references)btn('Collection',()=>panel(1,current),to==null&&current!==6?'accent':'');
   if(!r.references&&!r.items.length&&r.guide&&current!==3)link('Room guide',museum+r.guide.path);
   btn(index===stops.length-1?'Back outside':'Next stop  →',()=>step(1),to==null&&!r.items.length?'accent':'')
  }
 }
 // Only advertise a direct shortcut where a centred artwork cannot take priority.
 if(!detail && directAction())$('actions').firstElementChild?.setAttribute('aria-keyshortcuts','E');
 $('motion').textContent=paused?'Animate visitors':'Pause visitors';
 $('hide').setAttribute('aria-label',document.body.classList.contains('clear')?'Show labels':'Hide labels')
}
// Keep the fast first view. Load larger plates only for the active gallery.
const artGroups={"12.1.14":"12a","4.0.4":"4a","21.1.1":"21a","23.ceiling":"23a","17.0.1":"17a","7.3.1":"7a","5.1.11":"5a","9.0.8":"9a","0.2.16":"0a","7.3.7":"7a","25.0.2":"25a","4.0.8":"4a","4.1.2":"4a","12.1.1":"12a","4.2.15":"4a","0.2.3":"0a","23.3.17":"23a","9.4.22":"9a","9.3.7":"9a","5.2.5":"5a","9.0.17":"9a","4.0.5":"4a","21.3.9":"21a","21.1.14":"21a","25.0.8":"25a","12.1.15":"12a","4.1.3":"4a","5.3.17":"5a","4.2.10":"4a","15.0.12":"15a","21.1.11":"21b","0.1.8":"0a","4.2.1":"4a","9.1.16":"9a","5.1.8":"5a","21.3.10":"21b","5.3.7":"5a","10.1.8":"10a","0.1.6":"0a","5.0.2":"5a","5.0.1":"5a","15.0.16":"15a","9.2.14":"9a","5.3.19":"5b","12.1.4":"12a","23.1.9":"23a","23.3.14":"23b","12.3.9":"12a","5.0.10":"5b","5.0.11":"5b","10.1.7":"10a","21.0.4":"21b","0.0.13":"0a","4.0.1":"4a","25.1.19":"25a","25.0.1":"25a","25.1.6":"25a","18.3.4":"18a","10.1.15":"10a","4.2.11":"4a","18.1.11":"18a","10.2.12":"10a","0.0.22":"0a","25.1.17":"25a","0.3.24":"0a","0.3.25":"0a","0.2.26":"0a","0.0.3":"0a","0.3.22":"0b","0.3.23":"0b","10.3.11":"10a","8.0.5":"8a","23.3.13":"23b","10.0.11":"10a","15.1.3":"15a","15.1.2":"15a","15.0.23":"15a","0.3.9":"0b","5.2.4":"5b","5.2.6":"5b","5.1.10":"5b","5.2.2":"5b","5.3.6":"5b","0.1.12":"0b","10.1.14":"10a","5.1.4":"5b","9.3.9":"9a","0.0.2":"0b","0.0.5":"0b","21.0.11":"21a","5.1.7":"5c","0.1.3":"0b","12.1.9":"12a","0.0.19":"0b","12.3.2":"12b","0.3.13":"0b","0.2.9":"0b","0.3.15":"0c","15.1.14":"15a","12.3.3":"12a","0.0.21":"0c","0.0.11":"0c","5.1.1":"5c","0.2.20":"0c","0.2.5":"0c","7.0.1":"7a","7.1.5":"7a","12.3.11":"12b","0.3.14":"0c","5.3.2":"5c","5.0.5":"5b","5.1.5":"5c","5.1.12":"5c","0.0.8":"0c","0.0.7":"0c","10.3.24":"10a","0.2.10":"0d","0.0.1":"0d","0.2.24":"0d","0.2.29":"0d","25.1.16":"25a","21.1.18":"21b","25.0.3":"25a","4.2.13":"4a","0.2.13":"0d","25.1.18":"25a","5.0.12":"5c","7.0.3":"7a","21.2.6":"21b","9.3.25":"9-supplement-1","0.2.14":"0-supplement-1","0.2.25":"0-supplement-1","0.3.6":"0-supplement-1","1.0.8":"1-supplement-1","4.1.17":"4-supplement-1","5.1.14":"5-supplement-1","5.3.18":"5-supplement-1","10.0.1":"10-supplement-1","10.1.1":"10-supplement-1","10.2.3":"10-supplement-1","10.2.25":"10-supplement-1","12.0.5":"12-supplement-1","12.3.12":"12-supplement-1","16.0.1":"16-supplement-1","21.2.2":"21-supplement-1","21.3.7":"21-supplement-1","23.1.11":"23-supplement-1","25.1.14":"25-supplement-1","54.1.1":"54-supplement-1","54.3.1":"54-supplement-1","57.1.1":"57-supplement-1","57.3.1":"57-supplement-1","15.1.1":"15-supplement-1","15.1.1.5":"15-supplement-1","5.3.3.2":"5-supplement-1","9.3.24":"9-supplement-2","0.0.27":"0-supplement-1","0.3.3":"0-supplement-1","1.0.7":"1-supplement-1","4.0.13":"4-supplement-1","5.0.7":"5-supplement-1","5.3.15":"5-supplement-1","7.3.6":"7-supplement-1","10.0.17":"10-supplement-1","10.2.1":"10-supplement-1","10.2.24":"10-supplement-1","10.3.27":"10-supplement-1","12.3.10":"12-supplement-1","15.0.13":"15-supplement-1","21.1.13":"21-supplement-1","21.3.4":"21-supplement-1","23.0.12":"23-supplement-1","25.1.2":"25-supplement-1","54.0.2":"54-supplement-1","54.2.2":"54-supplement-1","57.0.2":"57-supplement-1","57.2.2":"57-supplement-1","13.0.2":"13-supplement-1","15.1.1.4":"15-supplement-1","15.1.1.8":"15-supplement-1","9.1.17":"9-supplement-2","0.0.18":"0-supplement-1","0.2.15":"0-supplement-1","0.3.1":"0-supplement-1","0.3.12":"0-supplement-2","1.0.15":"1-supplement-1","4.1.18":"4-supplement-1","5.2.3":"5-supplement-1","5.3.20":"5-supplement-1","10.0.10":"10-supplement-2","10.1.2":"10-supplement-2","10.2.13":"10-supplement-2","10.3.12":"10-supplement-2","12.1.5":"12-supplement-1","15.0.1":"15-supplement-1","18.1.8":"18-supplement-1","21.2.3":"21-supplement-1","21.3.8":"21-supplement-1","23.1.18":"23-supplement-1","25.1.15":"25-supplement-1","54.1.2":"54-supplement-1","54.3.2":"54-supplement-1","57.1.2":"57-supplement-1","57.3.2":"57-supplement-1","15.1.1.2":"15-supplement-1","15.1.1.6":"15-supplement-1","9.1.18":"9-supplement-3","0.0.23":"0-supplement-2","0.2.19":"0-supplement-2","0.3.2":"0-supplement-2","0.3.16":"0-supplement-2","1.0.24":"1-supplement-1","4.2.8":"4-supplement-1","5.3.3":"5-supplement-1","7.1.1":"7-supplement-1","10.0.12":"10-supplement-2","10.1.9":"10-supplement-2","10.2.18":"10-supplement-2","10.3.26":"10-supplement-2","12.3.1":"12-supplement-1","15.0.9":"15-supplement-1","18.2.24":"18-supplement-1","21.3.1":"21-supplement-1","21.3.14":"21-supplement-1","25.0.5":"25-supplement-1","54.0.1":"54-supplement-1","54.2.1":"54-supplement-1","57.0.1":"57-supplement-1","57.2.1":"57-supplement-1","13.0.1":"13-supplement-1","15.1.1.3":"15-supplement-1","15.1.1.7":"15-supplement-1"};
artGroups['19.h.11863']=artGroups['57.0.2'];artGroups['22.h.10910']=artGroups['54.0.2'];
Object.assign(artGroups,STUDY_GROUPS);
const fetched=new Set();
function refineArt(id){
 if(!quality||study&&detail.kind==='bronze'||typeof fetch!=='function')return;
 const groups=new Set(plates.filter(([k])=>+k.split('.')[0]===id&&
  (!STUDY_GROUPS[k]||(study&&imageKey(detail)===k))).map(([k])=>artGroups[k]));
 for(const group of groups){
  if(!group||fetched.has(group))continue;
  fetched.add(group);
  fetch('art/'+group+'.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(tiles=>{
   for(const [k,m] of plates){
    const source=({'19.h.11863':'57.0.2','22.h.10910':'54.0.2'})[k]||k;
    if(!tiles[source]||!m.map&&!STUDY_GROUPS[k])continue;
    const loader=new T.TextureLoader();
    loader.load('data:image/webp;base64,'+tiles[source],t=>{
     t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
     m.fitArtwork?.(t.image);m.map?.dispose();m.map=t;m.color.setHex(0xffffff);m.needsUpdate=true;dirty=true
    })
   }
  }).catch(()=>fetched.delete(group))
 }
}
function apply(){
 const show=visibility();
 sections.forEach((obj,id)=>obj.visible=show.has(id));
 if(renderer)for(const [k,m] of plates){
  if(m.map||!(show.has(+k.split('.')[0])||study&&imageKey(detail)===k))continue;
  const t=new T.TextureLoader().load('data:image/webp;base64,'+PLATES[k].b,()=>{dirty=true});
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),4);
  m.map=t;m.color.setHex(0xffffff);m.needsUpdate=true
 }
 if(renderer)refineArt(current);
 lighting.set(current,study,sun,quality,key,fill,bounce,point,renderer);
 ambience();ui();dirty=true
}
// Like Astra, autoplay counts visible time and leaves control with the visitor.
const route=stops.flatMap(id=>id===10?[id,DIANA]:[id]);
const sceneMs=3000,joy=[0,0];let stick=null,autoMode='off',clock=0,stamp=null,entry=-1,opening;
let sun=0,quality=innerWidth<750?1:2;
function showProgress(){
 $('progress').style.transform='scaleX('+clock/sceneMs+')'
}
function setAuto(mode,refreshSound=true){
 const run=mode==='running';
 autoMode=mode;stamp=run?performance.now():null;
 if(mode==='off')clock=0;
 document.body.classList.toggle('autoplay',run);
 const text=run?'Pause':mode==='paused'?'Resume':'Autoplay';
 $('play-label').textContent=text;$('auto').title=text+' · 3 seconds per scene (P)';
 $('auto').setAttribute('aria-pressed',String(run));
 $('play-icon').setAttribute('d',run?'M3 2h4v12H3zM9 2h4v12H9z':'M3 1l11 7-11 7Z');
 showProgress();canvas.style.opacity=1;
 if(refreshSound)ambience()
}
function manual(){if(autoMode!=='off')setAuto('off')}
function playStop(index){
 entry=index;const id=route[index];
 if(id===DIANA)focus(markers.get(DIANA),cam.aspect,true);
 else locate(id);
 opening=eye.yaw;apply()
}
function toggleAuto(){
 if(autoMode==='running'){setAuto('paused');return}
 if(drawer.open)drawer.close();
 clearMotion();document.body.classList.remove('clear');
 if(autoMode==='off'){
  setAuto('running',false);
  playStop(route.indexOf(study&&detail.kind==='bronze'?DIANA:current))
 }else setAuto('running')
}
function advance(now){
 if(autoMode!=='running')return;
 if(stamp!==null)clock+=Math.max(0,now-stamp);
 stamp=now;
 if(clock>=sceneMs){
  if(entry===route.length-1){setAuto('off',false);go(40);return}
  clock%=sceneMs;playStop(entry+1)
 }
 const t=clock/sceneMs;
 if(!reduced.matches){
  // A gentle push-in, with its own three-quarter orbit for the bronze.
  if(study)orbit=-.56+1.79*t;
  else eye.yaw=opening+.113*(t-.5);
  zoom=1.017-.075*t;canvas.style.opacity=.26+.74*Math.min(1,(1-t)*16,t*19);dirty=true
 }
 showProgress()
}
function releaseStick(){
 stick=null;joy[0]=joy[1]=0;$('stick').firstElementChild.style.transform=''
}
function sceneOptions(node,labels,index,fn){
 const group=$(node);
 labels.forEach((label,i)=>{
  const b=btn(label,()=>{
   for(const el of group.children)el.setAttribute('aria-pressed',String(el===b));
   fn(i);apply()
  },'',group);
  b.setAttribute('aria-pressed',String(i===index))
 })
}
// One uninterrupted promenade for Autoplay. Room cues return on manual takeover.
let audio,gain,selectCue,sounding=false,beat=0;
function listen(){
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio){$('sound').hidden=true;return}
 if(!audio){
  audio=new Audio();
  gain=audio.createGain();gain.gain.value=0;gain.connect(audio.destination);
  selectCue=ISGMusic.museumScore(audio,gain)
 }
 sounding=!sounding;
 if(sounding)audio.resume();
 ambience()
}
function ambience(){
 const id=autoMode!=='off'?'tour':study&&detail.kind==='bronze'?'diana':current,[title,parts]=ISGMusic.suites[id];
 const desc=parts.split(' ').map(k=>({clave:'harpsichord',bell:'bells',pizz:'plucked cello'}[k]||k)).join(' · ');
 $('music-title').textContent=title+' — '+desc;
 for(const b of [$('sound'),$('music-toggle')])b.setAttribute('aria-pressed',String(sounding));
 $('sound').title=(sounding?'Mute':'Play music')+' · '+title;
 $('music-toggle').textContent=sounding?'Mute sound':'Play music';
 $('audio-path').setAttribute('d',sounding?'M15 8q4 4 0 8m3-11q7 7 0 14':'M16 10l5 5m0-5l-5 5');
 if(!audio)return;
 const active=sounding&&!document.hidden&&autoMode!=='paused';
 gain.gain.setTargetAtTime(active?Number($('volume').value)/100:0,audio.currentTime,.029);
 selectCue(active?id:null,id==='tour'?(entry*sceneMs+clock)/1000:0)
}
function footfall(dt){
 if(!sounding)return;
 beat-=dt;if(beat>0)return;beat=keys.has('shift')?.335:.49;
 const hit=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime;
 hit.frequency.setValueAtTime(134+Math.random()*23,t);hit.frequency.exponentialRampToValueAtTime(52,t+.09);
 v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.026,t+.008);v.gain.exponentialRampToValueAtTime(.0001,t+.126);
 hit.connect(v);v.connect(gain);hit.start(t);hit.stop(t+.137)
}
function clearMotion(){releaseStick();keys.clear();touches.clear();lastGap=0}
function visit(){
 manual();
 if(drawer.open)drawer.close();
 clearMotion();document.body.classList.remove('clear');apply();canvas.focus({preventScroll:true})
}
function go(id){locate(id);visit()}
function step(n){go(stops[(stops.indexOf(current)+stops.length+n)%stops.length])}
function look(m,spin=false){focus(m,cam.aspect,spin);visit()}
function uncover(){if(autoMode==='running')setAuto('paused');document.body.classList.toggle('clear');$('hide').setAttribute('aria-label',document.body.classList.contains('clear')?'Show labels':'Hide labels')}
function level(l){
 const area=places.filter(r=>r.l===l);
 $('levels').replaceChildren();$('roomList').replaceChildren();
 for(const i of [0,1,2,-1])btn(i<0?'New Wing':titles[i].split(' ')[0],()=>level(i),i===l?'active':'',$('levels'));
 const svg=$('plan');svg.replaceChildren();
 svg.setAttribute('viewBox',l===0?'-68 -16 96 61':l<0?'-68 -13 32 38':'-26 -15 52 39');
 const make=(parent,tag,props)=>{
  const e=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const k in props)e.setAttribute(k,props[k]);parent.append(e);return e
 };
 for(const r of area){
  const id=r.id,num=stops.indexOf(id)+1;
  const g=make(svg,'g',{role:'button',tabindex:'0','aria-label':r.name});
  const color=id===current?'#a64b2a':PARK.includes(id)||id===3?'#597851':id>=41&&id<=47||id>=56?'#527879':'#264f4d';
  const x=id===40?-65:r.x1,z=id===40?39:r.z1,w=id===40?89:r.w,h=id===40?4:r.d;
  make(g,'rect',{x,y:z,width:w,height:h,fill:color,stroke:'#f5efdb','stroke-width':'.33'});
  make(g,'title',{}).textContent=r.name;make(g,'text',{x:x+w/2,y:z+h/2+.677}).textContent=num;
  g.onclick=()=>go(id);g.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();go(id)}}
 }
 if(l>0){
  make(svg,'rect',{x:-11.4,y:-8,width:22.8,height:15.9,fill:'#9aab85'});
  make(svg,'text',{x:0,y:0}).textContent='Courtyard'
 }
 for(const id of stops){
  const r=at(id);if(r.l!==l)continue;
  const b=btn(null,()=>go(id),'row',$('roomList'));
  b.setAttribute('aria-current',String(id===current));b.append(dom('span',String(stops.indexOf(id)+1).padStart(2,'0')),dom('b',r.name),dom('span',id===current?'●':'→'))
 }
}
let selection=null;
function browsing(){
 return detail&&selection?.m===detail&&selection.list.length>1
}
function openEntry(key){
 const entry=markers.get(key);
 if(!entry)return;
 if(entry.frieze){openFrieze(FRIEZE.indexOf(key));return}
 $('query').value='';$('roomFilter').value=String(entry.r.id);$('kindFilter').value='';
 const list=search(),index=list.indexOf(entry);
 if(index<0)return;
 selection={list,m:entry,index,scroll:0};
 look(entry,entry.kind==='bronze'||!!entry.inspect)
}
function openFrieze(index=0){
 $('query').value='';$('roomFilter').value='7';$('kindFilter').value='frieze';
 const list=search(),m=list[index];
 if(!m)return;
 selection={list,m,index,scroll:0};
 look(m,!!m.inspect)
}
function browse(delta){
 if(!browsing()||autoMode==='running')return;
 const list=selection.list;
 selection.index=(selection.index+delta+list.length)%list.length;
 const m=selection.m=list[selection.index];
 look(m,m.kind==='bronze'||!!m.inspect)
}
function search(){
 const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const q=norm($('query').value).trim().split(/\s+/),id=$('roomFilter').value;
 const mode=$('kindFilter').value;
 const include=m=>{
  if(mode==='groups')return !!GUIDE_GROUPS[m.k];
  if(mode==='frieze')return !!m.frieze;
  if(mode==='reference')return m.kind==='source'||m.kind==='label'&&!m.comparison;
  if(mode==='compare')return !!m.comparison;
  if(mode==='photos')return !!(MUSEUM_PHOTOS[m.k]||GUIDE_PHOTOS[m.k]);
  if(mode==='highlights')return !!HIGHLIGHTS[m.k];
  if(mode==='studies')return !!m.inspect||m.kind==='bronze';
  if(mode==='images')return !m.comparison&&!!PLATES[imageKey(m)];
  if(mode==='records')return !!(OBJECT_PAGES[m.k]||OBJECT_PAGES[imageKey(m)]);
  return true
 };
 const matches=exhibits.filter(m=>(!id||m.r.id===+id)&&include(m)&&q.every(word=>norm([m.r.name,itemLabel(m),m.e.join(' '),GUIDE_GROUPS[m.k]?.join(' ')||'',COMPARISONS[m.k]?.slice(0,3).join(' ')||'',MUSEUM_PHOTOS[m.k]?.[3]||'',HIGHLIGHTS[m.k]?.slice(1).join(' ')||'',OBJECT_PAGES[m.k]||OBJECT_PAGES[imageKey(m)]||''].join(' ')).includes(word)));
 if(mode==='frieze')matches.sort((a,b)=>FRIEZE.indexOf(a.k)-FRIEZE.indexOf(b.k));
 if(mode==='highlights'){
  const order=new Map(Object.keys(LOOK_CLOSER).map((k,i)=>[k,i]));
  matches.sort((a,b)=>order.get(a.k)-order.get(b.k))
 }
 $('hits').replaceChildren();$('count').textContent=matches.length?(matches.length+(matches.length===1?' entry':' entries')+(mode==='highlights'?' · Selected by the Gardner':' · A work can appear in more than one wall view.')):'No matches. Try All galleries or clear your search.';
 let index=0;
 function more(){
  const stop=Math.min(index+45,matches.length);
  while(index<stop){
   const m=matches[index++],b=btn(null,()=>{selection={m,list:matches,index:matches.indexOf(m),scroll:drawer.scrollTop};look(m,m.kind==='bronze'||!!m.inspect)},'row',$('hits'));
   if(PLATES[imageKey(m)]){const img=dom('img');img.loading='lazy';img.src='data:image/webp;base64,'+PLATES[imageKey(m)].b;img.alt='';b.append(img)}
   else b.append(dom('span',m.inspect?'3D':m.kind==='bronze'?'✧':m.e[0]||'—'));
   const t=dom('b',HIGHLIGHTS[m.k]?.[1]||m.e[1]);t.append(dom('em',m.r.name+' · '+itemLabel(m)),dom('em',HIGHLIGHTS[m.k]?.[2]||m.e[3]||''),dom('em',sketch(m)));
   if(GUIDE_GROUPS[m.k]){
    const [where,...items]=GUIDE_GROUPS[m.k];
    const found=items.find(a=>q.some(word=>word&&norm(a).includes(word)));
    t.append(dom('em',found||where+' · '+items.length+(items.length===1?' listing':' listings')))
   }
   b.append(t)
  }
  if(index<matches.length){const next=btn('Show more',()=>{next.remove();more()},'',$('hits'))}
 }
 more();return matches
}
function panel(p,room,back=false){
 const resume=p===1&&back&&selection?.m===detail;
 if(autoMode==='running')setAuto('paused');
 $('explore').setAttribute('aria-expanded',String(p<2));$('help').setAttribute('aria-expanded',String(p===2));
 clearMotion();page=p;
 ['rooms','art','about'].forEach((k,i)=>{$(k+'Page').hidden=i!==page;$(k+'Tab').classList.toggle('active',page===i)});
 $('panelTitle').textContent=['Tour stops','Collection','Scene settings'][p];
 if(p===0)level(at(current).l);
 if(p===1&&!resume){selection=null;$('kindFilter').value='';$('query').value='';$('roomFilter').value=room==null?'':String(room);search()}
 if(!drawer.open)drawer.showModal();drawer.scrollTop=resume?selection.scroll:0;
 if(p===1&&innerWidth>680&&!resume)$('query').focus()
}
function choose(clientX,clientY){
 if(study)return;
 const rect=canvas.getBoundingClientRect(),px=(clientX-rect.left)*2/rect.width-1,py=1-(clientY-rect.top)*2/rect.height;
 const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(px,py),cam);
 let pickItem=null,nearest=Infinity;
 for(const m of at(current).items){
  const wide=m.j%2||m.kind==='ceiling',d=['picture','hanging','relief','label'].includes(m.kind)?.163:.508;
  if(m.kind==='mosaic'||m.series||m.kind==='source'||m.paper)continue;
  const shape=new T.Box3().setFromCenterAndSize(new T.Vector3(m.x,m.y,m.z),new T.Vector3(wide?m.w:d,m.kind==='ceiling'?.202:m.h,m.kind==='ceiling'?m.h:wide?d:m.w));
  const p=ray.ray.intersectBox(shape,new T.Vector3());
  if(!p)continue;
  const dist=cam.position.distanceTo(p);
  if(dist<nearest){nearest=dist;pickItem=m}
 }
 if(pickItem?.frieze)openFrieze(FRIEZE.indexOf(pickItem.k));
 else if(pickItem)look(pickItem,pickItem.kind==='bronze'||!!pickItem.inspect);return !!pickItem
}
function rotate(dx,dy){
 manual();
 if(study){orbit-=dx;tilt=limit(tilt+dy,-.34,detail.kind==='bronze'?1.27:1.55)}
 else{eye.yaw-=dx;eye.pitch=limit(eye.pitch+dy,-1.34,1.568)}
 dirty=true
}
function changeZoom(delta){manual();zoom=limit(zoom*delta,study?(detail.kind==='bronze'?.41:.105):.365,study?1.7:1.33);dirty=true}
function input(){
 $('prevWork').onclick=()=>browse(-1);$('nextWork').onclick=()=>browse(1);
 for(const r of places.filter(r=>r.items.length||r.references).sort((a,b)=>a.name.localeCompare(b.name))){
  const opt=dom('option',r.name);opt.value=r.id;$('roomFilter').append(opt)
 }
 $('bronze').onclick=()=>look(markers.get(DIANA),true);
 $('explore').onclick=()=>panel(0);$('help').onclick=()=>panel(2);$('hide').onclick=uncover;
 $('dismiss').onclick=()=>drawer.close();drawer.onclick=e=>{
  if(e.target!==drawer)return;
  const r=drawer.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)drawer.close()
 };
 $('motion').onclick=()=>{paused=!paused;ui();dirty=true};
 $('query').oninput=search;$('roomFilter').onchange=search;$('kindFilter').onchange=search;
 ['roomsTab','artTab','aboutTab'].forEach((k,i)=>$(k).onclick=()=>panel(i));
 $('auto').onclick=toggleAuto;$('home').onclick=()=>go(40);
 $('sound').onclick=$('music-toggle').onclick=listen;
 $('volume').oninput=ambience;
 window.addEventListener('pagehide',()=>{if(audio)selectCue(null)});
 window.addEventListener('pageshow',ambience);
 if(!window.AudioContext&&!window.webkitAudioContext)$('sound').hidden=$('music').hidden=true;
 sceneOptions('light',['Golden hour','Midday','Last light'],sun,i=>sun=i);
 sceneOptions('quality',['Light','High','Ultra'],quality,i=>{quality=i;resize()});
 drawer.onclose=()=>{for(const id of ['explore','help'])$(id).setAttribute('aria-expanded','false')};
 window.addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();
  if(e.altKey||e.metaKey||e.ctrlKey||e.target.matches?.('input,textarea,select'))return;
  if(sourceView.open||guideList.open||portraits?.open)return;
  if(drawer.open){if(k==='m')drawer.close();return}
  if(['arrowleft','arrowright','arrowdown','arrowup','w','a','s','d','shift'].includes(k)){
   if(k!=='shift'){manual();e.preventDefault()}keys.add(k);return
  }
  if(e.repeat)return;
  if(k==='['||k===']')browse(k==='['?-1:1);
  if(k==='p')toggleAuto();
  if(k==='n')step(1);if(k==='b')step(-1);if(k==='m')panel(0);if(k==='h')panel(2);if(k==='v')uncover();
  if(k==='0'&&study){manual();if(detail.kind==='bronze')inspectBronze('whole');else setStudyView('whole');dirty=true;ui()}
  if(k==='r')go(current);if(/^[1-9]$/.test(k))go(stops[+k]);
  if(k==='e'){
   manual();if(directAction())$('actions').firstElementChild?.click();
   else if(!choose(innerWidth/2,innerHeight/2)){const el=$('actions').children[0];if(el?.tagName==='A')step(1);else el?.click()}
  }
  if(k==='escape'){
   if(autoMode==='running')setAuto('paused');
   else if(document.body.classList.contains('clear'))uncover();
   else if(detail||overlook)go(current);else go(40)
  }
  if(k==='+'||k==='=')changeZoom(.875);if(k==='-')changeZoom(1.143)
 });
 window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',clearMotion);
 const pad=$('stick');
 function steer(e){
  if(e.pointerId!==stick)return;
  const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,d=Math.max(32,Math.hypot(x,y));
  joy[0]=x/d;joy[1]=-y/d;pad.firstElementChild.style.transform='translate('+28*joy[0]+'px,'+(-28*joy[1])+'px)'
 }
 pad.onpointerdown=e=>{if(stick!==null)return;manual();stick=e.pointerId;pad.setPointerCapture(stick);steer(e)};
 pad.onpointermove=steer;
 pad.onpointercancel=pad.onpointerup=pad.onlostpointercapture=e=>{if(e.pointerId===stick)releaseStick()};
 canvas.onpointerdown=e=>{
  if(autoMode==='running'){setAuto('paused');return}
  canvas.focus();canvas.setPointerCapture(e.pointerId);
  moved=touches.size>0;touches.set(e.pointerId,[e.clientX,e.clientY,e.clientX,e.clientY])
 };
 canvas.onpointermove=e=>{
  const p=touches.get(e.pointerId);if(!p)return;
  const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;
  if(Math.hypot(e.clientX-p[2],e.clientY-p[3])>4)moved=true;
  if(touches.size===2){
   const [a,b]=[...touches.values()],gap=Math.hypot(a[0]-b[0],a[1]-b[1]);
   panStudy(dx*.5,dy*.5);
   if(lastGap&&gap>1)changeZoom(lastGap/gap);lastGap=gap;moved=true
  }else if(moved&&e.shiftKey&&study&&detail.kind!=='bronze')panStudy(dx,dy);
  else if(moved){
   // Match Uni while walking. Dragging an artwork still pulls it under the finger.
   const span=Math.min(innerWidth,innerHeight);
   const speed=detail?1.8/Math.max(260,span):(e.pointerType==='touch'?-1:1)*2.2/Math.max(430,span);
   rotate(dx*speed,dy*speed)
  }
 };
 canvas.onpointerup=e=>{
  if(touches.has(e.pointerId)&&!moved)choose(e.clientX,e.clientY);
  touches.delete(e.pointerId);lastGap=0
 };
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{touches.delete(e.pointerId);lastGap=0};
 canvas.addEventListener('wheel',e=>{e.preventDefault();changeZoom(Math.exp(limit(e.deltaY*.0011,-.29,.29)))},{passive:false});
 window.addEventListener('resize',resize);document.addEventListener('visibilitychange',()=>{clearMotion();stamp=null;ambience()})
}
function resize(){
 const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);
 cam.aspect=w/h;cam.updateProjectionMatrix();
 if(renderer){renderer.setPixelRatio(Math.min(devicePixelRatio||1,[1,1.5,2][quality],Math.sqrt([870000,1640000,3100000][quality]/(w*h))));renderer.setSize(w,h,false)}
 dirty=true
}
function update(dt){
 const key=(...kk)=>Number(kk.some(k=>keys.has(k)));
 const f=key('w')-key('s')+joy[1],s=key('d')-key('a')+joy[0],r=key('arrowleft')-key('arrowright'),u=key('arrowup')-key('arrowdown');
 if(study&&detail.kind!=='bronze'&&key('shift')){panStudy(r*dt*320,u*dt*320);return}
 if(study){if(f)changeZoom(Math.exp(-f*dt));if(r||s||u)rotate((r-s)*dt*1.5,u*dt*1.3);return}
 if(r||u)rotate(r*dt*1.7,u*dt*1.35);
 if(!f&&!s)return;
 if(overlook){go(3);return}
 const before=current,onStairs=flight,inspecting=detail;
 if(inspecting){detail=null;zoom=1;eye.pitch=limit(eye.pitch,-.54,.55)}
 const speed=dt*(key('shift')?6.5:3.45)/Math.max(1,Math.hypot(f,s));
 const px=eye.x,pz=eye.z;
 walk(speed*(f*Math.sin(eye.yaw)+s*Math.cos(eye.yaw)),speed*(-f*Math.cos(eye.yaw)+s*Math.sin(eye.yaw)));
 if(px!==eye.x||pz!==eye.z)footfall(dt);
 if(before!==current||inspecting||current===14&&onStairs!==flight)apply();dirty=true
}
let last=0,portraits;
function loop(now){
 requestAnimationFrame(loop);
 if(document.hidden||drawer.open||sourceView.open||guideList.open){
  last=now;
  if(!document.hidden&&portraits?.open)portraits.draw(now,paused);
  return
 }
 const dt=limit((now-last)/1000,0,.086);last=now;
 advance(now);update(dt);
 if(!paused&&!study){elapsed+=dt;dirty=true}
 if(dirty&&renderer)renderMuseum()
}
function renderMuseum(){
 placeCamera(cam);
 if(study)point.position.set(-2,2.75,1.85);
 else point.position.copy(cam.position).add(new T.Vector3(0,.612,0));
 scene.animate(elapsed,eye,detail);lighting.follow(cam);lighting.reflect(renderer,cam,quality);renderer.render(world,cam);dirty=false
}
function start(){
 input();
 try{renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false})}
 catch(e){console.error(e)}
 if(renderer){
  // Restore the room behind Settings even while the drawer suspends the walk.
  portraits=visitorGallery(T,scene,renderer,()=>current,renderMuseum);
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
  key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.00022;key.shadow.normalBias=.023;
 }
 resize();go(40);
 const requestedKey=window.location?.search?.match(/[?&]work=([a-z0-9.]+)(?:&|$)/i)?.[1];
 if(!renderer){
  $('auto').hidden=true;$('loading').hidden=true;$('note').textContent='WebGL is unavailable. Use Tour stops to explore the map, collection and linked museum views.';
  const ref=markers.get(requestedKey);
  if(ref){panel(1,ref.r.id);$('query').value=FRIEZE_DATA[ref.k]?.[0]||ref.e[1];search()}else panel(0);
  return
 }
 // Resolve links only against the local catalogue.
 const panelNumber=Number(window.location?.search?.match(/[?&]frieze=(\d+)(?:&|$)/)?.[1]);
 const requested=window.location?.search?.match(/[?&]highlight=(\d+)(?:&|$)/)?.[1];
 const jump=requestedKey;
 if(jump&&markers.has(jump))openEntry(jump);
 else if(panelNumber>0&&panelNumber<=FRIEZE.length)openFrieze(panelNumber-1);
 else if(requested&&Object.values(HIGHLIGHTS).some(v=>String(v[0])===requested)){
  $('kindFilter').value='highlights';
  const list=search(),index=list.findIndex(m=>String(HIGHLIGHTS[m.k][0])===requested);
  if(index>=0){
   const m=list[index];selection={m,list,index,scroll:0};
   look(m,m.kind==='bronze'||!!m.inspect)
  }
 }
 const requestedView=window.location?.search?.match(/[?&]view=([a-z0-9]+)(?:&|$)/i)?.[1];
 if(study&&requestedView){
  const bronze=detail.kind==='bronze',views=bronze?studies:studyViews(detail);
  if(Object.prototype.hasOwnProperty.call(views,requestedView)){
   if(bronze)inspectBronze(requestedView);else setStudyView(requestedView);
   ui();dirty=true
  }
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();$('loading').textContent='Restoring the museum…';$('loading').hidden=false});
 canvas.addEventListener('webglcontextrestored',()=>{dirty=true;$('loading').hidden=true});
 loop(0);$('loading').hidden=true
}

start();
})(window.THREE);
