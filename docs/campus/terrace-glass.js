// The walkable rooms have their own coordinates. On campus, use a light
// street-scale interior behind real openings so the sight lines extend
// across the building, including oblique views through adjacent bays.
export function terraceGlass(k,stucco){
  const {THREE:T,box,cyl,ball,rod}=k;
  const wood=0x542c20,trim=0xffeac5,teal=0x164445,gold=0xdeaa58;
  const glass=new T.MeshPhongMaterial({
    color:0x9bd4df,specular:0xfff3d8,shininess:62,
    side:T.DoubleSide,transparent:true,opacity:.115,depthWrite:false
  });
  glass.forceSinglePass=true;
  glass.name='Sunset Terrace · clear glass';
  box(30,-.03,39,26,.14,10,0xcb9966);
  box(29.8,1.85,39,.15,3.69,9.9,0xb88151);
  box(30,6.51,39,26,.18,10,0xf6d3a3);
  for(const z of [35.24,39,42.76])box(30,6.36,z,25.9,.14,.18,wood);
  for(let i=1;i<=6;i++)box(17.23+i*3.65,6.34,39,.16,.18,9.82,wood);
  box(30,1.85,43.935,26,3.7,.13,0xd7a26d);

  // Model the plaster between the windows. A glazed fanlight fills the arch
  // under each front lintel. The upper dining room also has rear windows.
  function band(side,edge,origin,length,y0,y1,sill,head,openings){
    function fill(a,b,low,high){
      if(b<=a||high<=low)return;
      const mid=(a+b)*.5;
      box(side?edge:mid,(low+high)/2,side?mid:edge,side?.15:b-a,high-low,side?b-a:.15,stucco);
    }
    const end=origin+length;
    fill(origin,end,y0,sill);
    fill(origin,end,head,y1);
    let from=origin;
    for(const [centre,width] of openings){
      fill(from,centre-width/2,sill,head);
      from=centre+width/2;
    }
    fill(from,end,sill,head);
  }
  const bays=Array.from({length:7},(_,i)=>19.055+i*3.65);
  const ends=[35.9,39,42.1];
  band(false,34.075,17,26,.03,3.7,.73,3.57,bays.map(x=>[x,2.97]));
  for(const z of [34.075,43.925])
    band(false,z,17,26,3.83,6.61,4.34,6.12,bays.map(x=>[x,1.4]));
  for(const x of [17.075,42.925]){
    band(true,x,34.15,9.7,.03,3.7,.845,3.315,ends.map(z=>[z,2.35]));
    band(true,x,34.15,9.7,3.83,6.61,4.275,5.685,ends.map(z=>[z,1.23]));
  }
  // Wood surrounds on the back elevation.
  for(const x of bays){
    box(x,5.23,44,1.4,1.78,.026,glass);
    for(const dx of [-.735,0,.735])box(x+dx,5.23,44.01,.084,1.86,.1,wood);
    for(const h of [4.34,5.18,6.12])box(x,h,44.02,1.57,.081,.14,wood);
    box(x,4.275,44.08,1.74,.099,.25,trim);
  }

  // Only the silhouettes and highlights of Solenne are visible from the
  // riverfront. Use the same linen, velvet seating and brass chandeliers.
  const light=new T.MeshBasicMaterial({color:0xffeb9b});
  for(const x of bays){
    for(const s of [-1,1]){
      const z=39+s*2.8;
      cyl(x,4.39,z,.73,.86,.924,trim,14);
      cyl(x,4.851,z,.751,.75,.055,0xfff5de,16);
      for(const hand of [-1,1]){
        const u=x+hand*.95;
        for(const dx of [-.16,.16])for(const dz of [-.17,.17])
          box(u+dx,4.1,z+dz,.056,.44,.056,wood);
        box(u,4.36,z,.47,.11,.48,teal);
        ball(u+hand*.19,4.67,z,.068,.345,.27,teal,7);
        cyl(x+hand*.32,5.02,z,.015,.052,.28,gold,7);
        cyl(x+hand*.32,5.26,z,.022,.022,.25,trim,7);
        ball(x+hand*.32,5.422,z,.028,.066,.028,light,6);
      }
      cyl(x,4.994,z,.145,.083,.23,gold,8);
      for(const q of [-1,0,1])ball(x+.116*q,5.154-.044*q*q,z,.119,.096,.119,q?0xae3e4e:0xe76f69,6);
    }
    for(const z of [35.24,42.76]){
      cyl(x,6.27,z,.158,.092,.08,gold,9);
      rod([x,6.26,z],[x,5.77,z],.021,gold);
      ball(x,5.702,z,.074,.121,.074,gold,7);
      cyl(x,5.89,z,.085,.152,.29,gold,9);
      for(let j=0;j<5;j++){
        const a=j*2*Math.PI/5,u=x+.39*Math.cos(a),v=z+.39*Math.sin(a);
        rod([x,5.76,z],[u,5.88,v],.027,gold);
        ball(u,5.985,v,.095,.138,.095,light,7);
      }
    }
  }
  return glass;
}
