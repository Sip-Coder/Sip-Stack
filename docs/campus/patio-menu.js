import {serviceDrink} from './drinkware.js';
import {orchard} from './orchard.js';
import {paintContext,paintedTexture} from './surface-texture.js';

const menu=[
  ['Orange juice','juice','Taste for sweetness and acidity. Press to order, strain to the guest’s preference and serve in a chilled glass.'],
  ['Berry smoothie','protein','Our berry smoothie contains yogurt. Check for milk allergy and clean the blender between orders to prevent cross-contact.',0xd55179],
  ['Whole milk','milk','Keep pasteurized milk refrigerated. Pour just before the runner leaves so it stays cold on the sunny terrace.'],
  ['Kombucha','kombucha','We use a verified 0.0% batch. Other kombuchas may contain alcohol. Keep the bottles cold and open gently to preserve the fizz.'],
  ['Espresso','coffee','Grind to order. If a shot runs too quickly and tastes thin, try a finer grind. Serve straight away while the crema is intact.'],
  ['Black tea','tea','Time the infusion, then remove the leaves so the tea stays balanced. Offer milk separately and tell the guest this tea has caffeine.'],
  ['Hibiscus','regional','Cool the hibiscus infusion before adding ice. Taste its tartness first and offer syrup separately. This batch is caffeine-free.'],
  ['Lime soda','carbonated','Chill the water and add the bubbles last. A gentle pour keeps more carbon dioxide in the glass.']
];

function choice(text,select){
  const button=document.createElement('button');
  button.type='button';button.textContent=text;button.onclick=select;
  return button;
}

function note(text){
  const p=document.createElement('p');p.textContent=text;
  p.setAttribute('role','status');
  return p;
}

const {PI,sin,cos}=Math;
const teal=0x10544c,cream=0xffedc2,berry=0xa33a52;

// Extend the soda fountain with a second work surface. Local coordinates
// are relative to the spritz counter at (28, .94, 32), facing north.
export function patioMenu(d,k,s,Y){
  const {T,box,rod,tube,disc,ring,metal,glass,wood,lathe,pipe,mesh,shadow}=d;
  const brass=metal(0xdca852),oak=wood(0x95562e),iron=metal(0x233734);
  const x=2,z=-.85;
  k.block(s.x+x,s.z+z,2.24,.82);
  box(x,-.493,z,2.15,.875,.741,oak);
  box(x,-.45,z-.371,2.09,.7,.034,teal);
  for(let i=0;i<20;i++)box(.988+i*.107,-.45,z-.394,.012,.683,.012,0x0f413e);
  for(const y of [-.8,-.103])box(x,y,z-.396,2.174,.031,.036,brass);
  box(x,-.047,z,2.24,.094,.82,cream);
  // Scallops at the leading edge of each stripe catch the afternoon sun.
  for(const u of [.935,3.065]){
    box(u,.602,z+.32,.064,1.752,.066,oak);
    rod([u,.901,z+.321],[u,1.247,z-.39],.025,brass);
    rod([u,1.485,z+.56],[u,1.25,z-.559],.032,iron);
    tube(u,1.506,z+.32,.058,.111,brass,12);
  }
  const scallop=new T.Shape();
  scallop.moveTo(-.11,0);scallop.lineTo(.11,0);scallop.lineTo(.11,-.079);
  scallop.quadraticCurveTo(0,-.202,-.11,-.079);scallop.closePath();
  const border=new T.ShapeGeometry(scallop,8);
  for(let i=0;i<11;i++){
    const u=.9+i*.22,c=i%2?cream:teal;
    box(u,1.392,z,.22,.042,1.159,c,0,-.208);
    mesh(border,u,1.276,z-.565,c);
  }

  function placard(cx,cy,cz,w,h,title,sub,yaw=PI){
    const board=document.createElement('canvas');
    board.width=512;board.height=144;
    const c=paintContext(board);
    c.fillStyle='#103f3c';c.fillRect(0,0,512,144);
    c.strokeStyle='#efb958';c.lineWidth=3;c.strokeRect(5,5,502,134);
    c.textAlign='center';c.fillStyle='#ffdd93';c.font='bold 25px sans-serif';
    c.fillText(sub,256,43,474);
    c.fillStyle='#fff3d9';c.font='bold 70px Georgia, serif';c.fillText(title,256,116,474);
    const map=paintedTexture(board,2);map.colorSpace=T.SRGBColorSpace;
    k.mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),cx,cy,cz,yaw);
  }
  box(x,-.438,z-.422,1.619,.474,.039,brass);
  placard(s.x+x,Y-.438,s.z+z-.445,1.59,.445,'Nina’s Café','NON-ALCOHOLIC DRINKS');
  placard(s.x+x,Y+1.329,s.z+z-.616,1.635,.286,'Juice & smoothies','COFFEE   •   TEA   •   MILK   •   KOMBUCHA');
  // Copper tea urn, fruit press tray and blender, with a clear pickup spot.
  const urn=metal(0xc97b4e);
  lathe(1.101,0,z,[[.14,0],[.131,.043],[.097,.056],[.112,.131],[.139,.178],[.141,.383],
    [.124,.441],[.144,.451],[.109,.473],[.041,.497],[0,.504]],urn,24);
  for(const y of [.19,.385,.453])ring(1.101,y,z,.14,.008,brass,'y');
  tube(1.101,.512,z,.025,.041,iron);
  pipe([[1.08,.21,z-.12],[1.08,.21,z-.201],[1.08,.159,z-.221]],.015,brass,9);
  box(1.08,.246,z-.201,.069,.023,.013,iron);
  // The mixing bowl surrounds Nina’s moving paddle.
  lathe(1.4,.001,-.497,[[.147,0],[.183,.057],[.214,.152],[.224,.155],[.209,.128],[.148,.013]],urn,24);
  tube(1.4,.113,-.497,.197,.022,0xc94845,24);
  ring(1.4,.156,-.497,.219,.008,brass,'y');
  const bx=2.864;
  lathe(bx,0,z,[[.158,0],[.165,.046],[.143,.185],[.125,.19],[.125,.221],[0,.221]],berry,20);
  disc(bx,.115,z-.149,.042,.027,brass,16);
  tube(bx,.211,z,.124,.042,iron);
  lathe(bx,.229,z,[[.096,0],[.148,.348],[.143,.365],[.137,.359],[.092,.01]],glass(0xc3eced),12);
  lathe(bx,.231,z,[[.091,0],[.121,.214],[0,.214]],0xe17389,12);
  pipe([[bx+.128,.537,z],[bx+.21,.531,z],[bx+.209,.339,z],[bx+.111,.315,z]],.019,iron,16);
  tube(bx,.597,z,.149,.038,iron);
  tube(bx,.63,z,.047,.032,brass);
  box(2.452,.037,z,.409,.072,.442,oak);
  const fruit=orchard(k);
  for(let i=0;i<6;i++){
    const u=2.366+i%2*.155,v=z-.151+.151*Math.floor(i/2);
    fruit.orange(s.x+u,Y+.141,s.z+v,.071,i*.729);
  }
  fruit.half(s.x+2.444,Y+.253,s.z+z-.076,.083,.7,1.22);
  for(const u of [bx,1.1,1.954])shadow(u,z,.211,.189);
  tube(1.959,.012,-1.019,.215,.023,teal);
  ring(1.959,.023,-1.019,.208,.005,brass,'y');

  const tableX=17.78,tableZ=30.5;
  for(const angle of [0,PI]){
    placard(tableX,1.386,tableZ+.046*cos(angle),.546,.152,'Table 4','TERRACE',angle);
  }
  k.box(tableX,1.386,tableZ,.562,.166,.084,0xc59545);
  const drinks=new Map();
  let selected=0,atTable=false;
  function display(index,served=false){
    const [name,id,,color]=menu[index];
    if(!drinks.has(index)){
      const glass=serviceDrink(k,id,color);
      glass.name='Nina · '+name;
      if(color){
        const straw=new T.Mesh(new T.CylinderGeometry(.007,.007,.182,8),new T.MeshPhongMaterial({color:teal}));
        straw.position.set(.041,.245,0);straw.rotation.z=-.17;glass.add(straw);
      }
      k.scene.add(glass);
      drinks.set(index,glass);
    }
    for(const [key,glass] of drinks)glass.visible=key===index;
    const glass=drinks.get(index);
    glass.rotation.y=PI;
    if(served)glass.position.set(tableX+.012,.807,tableZ+.368);
    else glass.position.set(s.x+1.959,Y+.024,s.z-1.019);
    glass.scale.setScalar(served?1:1.32);
    selected=index;atTable=served;
  }
  display(0);

  function activity(area,redraw){
    const list=document.createElement('div');
    list.className='patio-list';
    const message=note('');
    const send=choice('Send to table 4',()=>{
      display(selected,true);redraw();
      message.textContent=menu[selected][0]+' sent to table 4. Find the red striped parasol beside the service counter to check on the guest.';
      send.hidden=true;
    });
    send.className='patio-send';
    const buttons=menu.map(([name],index)=>{
      const b=choice(name,()=>{
        display(index);refresh();redraw();
      });
      list.append(b);
      return b;
    });
    function refresh(){
      for(const [index,b] of buttons.entries())b.setAttribute('aria-pressed',String(index===selected));
      send.hidden=atTable;
      message.textContent=atTable?menu[selected][0]+' is at table 4. Visit the red striped parasol next to the service counter or choose another drink.':menu[selected][2];
    }
    refresh();
    area.append(list,message,send);
  }
  k.patio={patio:true,action:'Order drinks',activity,
    kind:'Sunset Terrace · Non-alcoholic café',
    detail:'Pick a drink and I’ll make it here. For packages to take home, visit the market inside.',
    focusX:s.x+1.926,focusY:1.617,focusWidth:2.75,focusHeight:1.89,viewFrom:[29.49,1.875,27.91]};
  k.discover({...k.patio,x:s.x+x,y:1.232,z:s.z+z,w:2.337,h:2.446,d:.858,name:'Nina’s café'});
  k.discover({name:'Table 4',kind:'Sunset Terrace · Table service',action:'Check table',patio:true,
    x:tableX,y:1.087,z:tableZ,w:1.23,h:.874,d:1.287,focusWidth:1.786,focusHeight:1.391,
    viewFrom:[18.041,1.573,32.156],
    detail:'A runner confirms the table and seat before setting down a drink. Hold the glass by its base and keep fingers off the rim.',
    activity(area){
      if(!atTable){
        area.append(note('No ticket yet. Order at Nina’s café under the green striped awning and send the drink here.'));
        return;
      }
      const [name,id]=menu[selected];
      const dairy=id==='milk'||id==='protein';
      const message=note('You arrive with the '+name.toLowerCase()+'. The guest mentions a severe milk allergy. What do you do?');
      message.className='patio-check';
      area.append(message,
        choice('Read the label only',()=>{
          message.textContent='A label can miss cross-contact at the café. Our blender and steam wand both handle milk.';
        }),
        choice('Pause and verify',()=>{
          message.textContent=dairy?
            'Correct. This drink contains milk. Take it back, alert the team and ask the kitchen about alternatives and clean equipment before offering a replacement.':
            'Correct. Hold the drink, flag the allergy and check ingredients and shared equipment with the kitchen. If you cannot verify safety, explain the risk and withhold the drink.';
        }));
    }});
}
