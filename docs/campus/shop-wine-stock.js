import {paintContext,paintedTexture} from './surface-texture.js';

// Each strip wraps one turned bottle. The center of the strip faces the aisle.
const prints=[
  ['Pauillac','MÉDOC','#192021','#71192d'],
  ['Margaux','MÉDOC','#292219','#252224'],
  ['Chambertin','GRAND CRU','#23191c','#ad873d'],
  ['Gevrey','BOURGOGNE','#342022','#852d29'],
  ['Brut','CHAMPAGNE','#22341a','#daac57'],
  ['Blanc de blancs','CHAMPAGNE','#495025','#dcc388'],
  ['Ruby','DOURO · PORT','#21181b','#9c2d27'],
  ['Tawny','DOURO · PORT','#583017','#1c1710'],
  ['Sauternes','BORDEAUX','#af7127','#bd9b66'],
  ...['187 mL','375 mL','500 mL','750 mL','1 L','1.5 L','3 L'].map(s=>[s,'VOLUME','#25311d','#873233'])
];
export function wineStock(k){
  const T=k.THREE,canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=1024;
  const c=paintContext(canvas);
  prints.forEach(([name,place,glass,foil],i)=>{
    c.save();c.translate(i%4*256,Math.floor(i/4)*256);
    const wash=c.createLinearGradient(0,0,256,0);
    for(const [p,v] of [[0,glass],[.26,'#090b09'],[.45,glass],[.7,glass],[.74,'#090a09'],[1,glass]])wash.addColorStop(p,v);
    c.fillStyle=wash;c.fillRect(0,0,256,256);
    c.fillStyle=foil;c.fillRect(0,0,256,i===4||i===5?87:57);
    c.fillStyle='#f4ce84';for(const y of [10,14,48,52,238])c.fillRect(0,y,256,2);
    for(const x of [74,87,163,169]){
      c.fillStyle=x===87?'#ffffff63':'#f9f4d838';c.fillRect(x,0,x===87?5:2,242);
    }
    const dark=i===4||i===6||i===7;
    c.fillStyle=dark?'#192431':'#fbefd1';c.fillRect(76,119,104,99);
    c.strokeStyle='#c59045';c.lineWidth=2;c.strokeRect(80,123,96,91);
    c.fillStyle=dark?'#ffdf95':'#702424';c.textAlign='center';c.font='bold 11px sans-serif';
    c.fillText(place,128,139,86);
    c.beginPath();c.moveTo(107,163);c.lineTo(128,144);c.lineTo(149,163);c.fill();
    c.fillRect(108,165,40,4);
    c.font='bold 20px Georgia,serif';c.fillText(name,128,192,86);
    c.fillStyle='#bd9241';c.fillRect(103,201,50,2);
    c.restore();
  });
  const map=paintedTexture(canvas,4);
  map.colorSpace=T.SRGBColorSpace;
  const position=[],uv=[],index=[];
  function bottle(x,y,z,i,h){
    const champagne=i===4||i===5,sloped=i>=2&&i<=5;
    const r=h*(champagne?.162:sloped?.148:i===6||i===7?.165:.133);
    let prev;
    for(const [v,w] of [[0,.88],[.014,.98],[.04,1],[sloped?.49:.61,1],[sloped?.56:.65,.96],
      [sloped?.68:.7,sloped?.61:.53],[.74,.36],[.79,.32],[.92,.31],[.935,.395],[.986,.39],[1,.34],[1,0]]){
      const start=position.length/3;
      for(let a=0;a<=20;a++){
        const angle=a/10*Math.PI;
        position.push(x+r*w*Math.sin(angle),y+h*v,z+r*w*Math.cos(angle));
        uv.push((i%4+.01+.98*a/20)/4,1-(Math.floor(i/4)+.99-.98*v)/4);
        if(prev!==undefined&&a){
          const j=prev+a,t=start+a;
          index.push(j-1,j,t,t,t-1,j-1);
        }
      }
      prev=start;
    }
  }
  function stock(x,y,z,id,row){
    if(id==='formats'){
      for(let i=0;i<7;i++)bottle(x+.546-i*.182,y,z,i+9,.135*Math.cbrt([1,2,2.67,4,5.33,8,16][i]));
      return;
    }
    for(let j=0;j<10;j++){
      const i=id==='dessert'?6+Math.floor(j/3.4):({bordeaux:0,burgundy:2,champagne:4}[id])+(j>=5?1:0);
      bottle(x+(.585-j*.13),y,z,i,.298+(i%2)*.014+.008*row);
    }
  }
  stock.finish=()=>{
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(position,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(index);g.computeVertexNormals();
    k.scene.add(new T.Mesh(g,new T.MeshPhongMaterial({map,specular:0xb7ac92,shininess:38})));
  };
  return stock;
}
