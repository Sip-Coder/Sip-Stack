import {chefCases} from './classics.js';
import {plantPhoto} from './plant-photos.js';
// Field plates are drawn in the journal's coordinate space, not sampled from the world.
import { spots, crossings, court, spokes, radius } from './world.js';

import {herbarium} from './botany.js';

const teal = '#37776b', amber = '#ce852b', grape = '#8c3743', ink = '#173d36';
const paper = '#fff3d2', leaf = '#92a16a', blue = '#75b4b9', gold = '#efbf55';
const path = (d, fill = 'none', attrs = '') => `<path d="${d}" fill="${fill}" ${attrs}/>`;
const circle = (x, y, r, fill = 'none') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const group = (transform, contents) => `<g transform="${transform}">${contents}</g>`;
const text = (x, y, s) => `<text x="${x}" y="${y}" text-anchor="middle">${s}</text>`;
const times = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
const line = (d, conflict = false) => path(d, 'none',
  `stroke="${conflict ? '#be392a' : '#167369'}" stroke-width="3.7" stroke-dasharray="7 5" class="flow"`);
const svg = (content, box = '0 0 240 160') =>
  `<svg viewBox="${box}" fill="none" stroke="${ink}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${content}</svg>`;

const leaves = path('M0 0Q-21 -5 -20 -22Q-3 -23 0 0M0 0Q5 -20 23 -16Q18 1 0 0', leaf)
  + path('M-14 -16L0 0L15 -11M0 0V9');
const lemon = path('M-21 -3Q-9 -21 10 -16Q23 -13 21 2Q13 21 -8 16Q-23 13 -21 -3Z', gold)
  + path('M-16 -2Q-13 -9 -6 -10M11 11L13 8M16 6L17 4')
  + group('translate(14 -13) scale(.77)', leaves);
const berry = circle(0, 0, 5.5, grape);
const bunch = times(3, i => group(`translate(${(i-1)*11} 0)`, berry))
  + group('translate(-5 10)', berry) + group('translate(6 10)', berry)
  + group('translate(0 20)', berry) + group('translate(0 -5) scale(.7)', leaves);
const wheel = circle(0,0,16,gold) + circle(0,0,13,paper)
  + times(8,i=>group(`rotate(${45*i})`, path('M0 0V-13')));
const shield = path('M-27 -28Q0 -22 27 -28V0Q25 22 0 34Q-25 22 -27 0Z', grape)
  + group('translate(0 -4) scale(.96)', bunch.replaceAll(grape, gold).replaceAll(leaf, gold));
const alert = (x,y) => group(`translate(${x} ${y})`, circle(0,0,12,'#fff4da')
  + path('M-5 -5L5 5M-5 5L5 -5','none','stroke="#be392a" stroke-width="3"'));

// Academy ID → object, practical use, thumbnail engraving in a 100-unit square.
const plates = {
  water: ['Turbidity meter', 'The meter reads light scattered by suspended particles. The bridge sample measures 18 NTU and the clearer upstream sample measures 2 NTU. Neither reading alone establishes that water is safe to drink.',
    path('M35 27V14H65V27M30 27H70V86H30Z',teal)+path('M35 33H65V55H35Z',paper)
      +path('M43 40Q51 34 51 42L43 48H51M55 48H56M60 39V48M38 62H62M38 79H62')
      +times(3,i=>circle(40+i*10,70,3,gold))
      +times(2,i=>group('translate('+(9+69*i)+' 0)',path('M0 51H13V84H0Z',paper)+path('M0 59H13V84H0Z',i?gold:blue)+path('M-1 45H14V51H-1Z',ink)))],
  juice: ['Fruit press', 'Squeeze crushed fruit so juice drains through the basket and the pulp stays behind.',
    path('M18 88V24H80V88M14 78H85M50 12V50M32 12H68M32 18L68 13')
      + path('M23 47H76L71 77H28Z','#d5985b')+path('M24 53H75M28 71H71M35 48L37 77M50 48V77M64 48L62 77M30 43H70')],
  milk: ['Milk cooler', 'The motor on top drives a gentle agitator. The cooling jacket draws heat from the milk, and the display shows the tank temperature. Chilling slows spoilage.',
    path('M26 28H74C93 28 93 76 74 76H26C7 76 7 28 26 28Z','#bdd4d0')
      +path('M31 28V76M69 28V76M25 76V84H33V76M67 76V84H75V76M47 28V19H58V28M45 19V10H60V19Z',teal)
      +path('M37 42H64V61H37Z',paper)+path('M43 46V52H51M49 46V57M55 56H56')+circle(59,48,2)],
  wine: ['Oak barrel', 'Six metal hoops hold the curved oak staves together. Look for the bung on top and the recessed head at each end. The oak can lend wine aromas of vanilla or toast.',
    path('M26 20Q45 11 75 21C94 25 94 71 75 76Q48 84 26 75Z','#c58a4d')
      +path('M46 17C62 26 62 72 46 79M57 17C73 26 73 72 57 79M71 20C87 26 87 72 71 77M41 36H86M43 48H88M41 61H86')
      +path('M29 20C56 20 56 76 29 76C2 76 2 20 29 20Z','#dda765')
      +path('M29 25C49 25 49 71 29 71C9 71 9 25 29 25ZM17 36H41M14 49H44M17 61H41M46 16V12H54V16')],
  beer: ['Brew kettle', 'Boil the sweet liquid from grain with hops to draw out bitterness and aroma.',
    path('M43 11H57V29Q80 36 80 49V76Q52 89 20 76V49Q20 36 43 29Z','#e1a161')
      + path('M16 51H84M19 71Q50 78 81 71M29 42L36 36M32 80V88M68 80V88M43 23H57')
      + circle(50,43,5,paper)],
  spirits: ['Botanical still', 'Follow the curved copper neck from the onion-shaped head to the cooling tub. Inside the tub, vapor cools and condenses in a coiled pipe called a worm. Juniper berries and citrus peel are two sources of aroma.',
    path('M22 44C10 34 27 31 28 23C30 11 39 9 49 12L73 19Q81 21 81 32H76Q76 25 70 24L46 17Q35 14 34 24C35 32 53 34 40 44Z','#d28050')
      +path('M22 44C24 51 10 50 9 65Q7 84 31 84Q55 84 53 65C52 50 38 51 40 44Z','#df8f54')
      +path('M21 45H41M22 48H40M10 67Q31 72 52 67M18 57Q12 60 14 65M51 13L49 18')
      +path('M63 32H93L90 67H66Z','#bc6944')+path('M63 36H93M66 64H90M68 67L66 84M88 67L90 84M78 65V72')
      +path('M78 36V39C58 41 89 48 89 44S65 39 67 48S90 56 89 52S66 48 68 56Q69 59 78 63','none','stroke="#ffdb8b" stroke-dasharray="2 2"')
      +path('M75 75H81L85 85H71Z',blue)],
  coffee: ['Drum roaster', 'The drum tumbles coffee beans as they roast. The roaster can pull a sample with the small trier. The beans then drop through the front flap into the cooling tray.',
    path('M33 31L17 10H66L50 31Z',gold)+path('M15 29H67V78H15Z','#c5703b')+path('M67 41H82V79H67ZM11 83H88')
      +circle(41,52,17,paper)+circle(41,52,11,amber)+path('M38 42Q50 53 39 63M41 72L64 81')],
  tea: ['Leaf tray', 'Spread fresh tea leaves in a thin layer to let them wilt evenly before rolling.',
    path('M14 43L60 20L89 50L41 78L14 51Z','#dfbf89')+path('M14 43L41 68L88 43M41 68V78')
      +group('translate(43 55) rotate(-15) scale(.7)',leaves)+group('translate(65 46) rotate(21) scale(.59)',leaves)],
  kombucha: ['Fermentation jar', 'The cloth cover lets air reach the surface while keeping insects out. A cellulose layer can form at the top as yeasts and bacteria transform sweet tea.',
    path('M27 24H73V33L78 40V81Q50 90 22 81V40L27 33Z',paper)
      +path('M23 47Q49 55 77 47V79Q49 87 23 79Z',gold)+path('M22 17Q50 7 78 17L82 29H18Z',leaf)
      +path('M22 23H78M23 54Q49 62 77 54')+circle(41,65,2)+circle(56,70,3)],
  health: ['Ingredient label', 'Check serving size, caffeine and allergens against a guest’s request before choosing a drink.',
    path('M22 11H77V89H22Z',paper)+path('M28 21H71M28 31H57M28 37H67M28 68H69M28 75H53M28 82H72')
      +path('M40 46H29V58H40Z',leaf)+path('M47 52H69')],
  protein: ['Shaker', 'The loose wire ball moves through the liquid as the bottle shakes. It helps break up clumps of powder. The marks on the cup show volume.',
    path('M24 31H76L68 88H32Z','#c5d6c5')+path('M20 21H80V31H20ZM33 11H52V21H33Z',gold)
      +path('M61 40H73M65 49H73M61 58H72M65 67H71M39 38L43 80')],
  energy: ['Serving comparison', 'These glasses hold the same example drink. A 250 mL serving provides 80 kcal and 40 mg of caffeine. Double the portion and both amounts double. Calories measure energy, while milligrams tell you the mass of caffeine.',
    times(2,i=>group('translate('+(12+i*43)+' 0)',path('M4 15H30V76H4Z',paper)
      +path('M4 '+(i?23:49)+'H30V76H4Z',i?amber:gold)+path('M0 76H34V85H0Z',teal)
      +times(5,j=>path('M4 '+(23+j*10)+'h6'))))],
  carbonated: ['Soda tap', 'Dispense sparkling water slowly into a tilted glass to preserve more of the dissolved carbon dioxide.',
    path('M22 85V32H70V46H37V85ZM15 85H44M63 46V53H73V46Z',gold)
      +path('M60 11H75L71 32H63Z',grape)+path('M56 61H81L77 85H61Z',blue)+circle(67,68,2)+circle(72,76,2)],
  fermented: ['Pickling crock', 'Keep vegetables submerged under brine with a fitted weight while lactic acid develops.',
    path('M25 31Q12 50 27 84Q50 92 73 84Q88 50 75 31Z','#d49265')
      +path('M20 22H80V31H20ZM40 15Q50 10 60 15V22H40Z',amber)+path('M21 47H79M22 54H78M25 76H75M32 37L28 42')],
  regional: ['Regional atlas', 'The atlas pairs Mexico’s agua de jamaica, made with hibiscus, with the tiger nut horchata of Valencia, Spain. The red dot marks Valencia.',
    path('M8 21Q28 11 50 23Q72 11 92 21V81Q71 74 50 85Q29 74 8 81Z',paper)
      +path('M50 23V85M13 65L28 43L38 56L44 49M58 32Q91 53 64 56T78 74')+circle(72,43,7,leaf)+circle(24,32,4,blue)]
};

export function objectPlate(id) {
  return svg(plates[id][2], '0 0 100 100');
}

function spritz(q, filled = false, pouring = false) {
  if(q.served&&!pouring)return '<span class="case-glass drink-60" role="img" aria-label="Sunset spritz with a lemon wheel"></span>';
  const garnish = q.citrus === 'juice' ? group('translate(152 44)',wheel)
    : q.citrus === 'peel' ? path('M149 54C114 16 182 17 158 48S137 21 179 23L180 29C149 29 151 45 155 42S157 15 144 35L153 53Z', gold) : '';
  const liquid = path('M80 52Q115 57 150 52Q148 101 115 102Q82 101 80 52Z', q.citrus==='juice' ? '#efb441' : '#da8d3b')
    + times((q.fizz||1)*5,i=>circle(89+(i*13)%51,59+(i*19)%28,1+i%2,paper));
  return svg(path('M25 139H212M39 144H97M139 144H184','none','opacity=".45"')
    +group('translate(61 116) rotate(-23) scale(1.25)',lemon)
    +path('M79 30H151C151 66 153 101 115 104C77 101 79 66 79 30Z','#c4e0d94d')
    +(filled ? `<g class="${pouring ? 'pour' : ''}">${liquid}</g>` : '')
    +path('M112 104V128Q109 133 91 135H139Q121 133 118 128V104M85 38Q84 65 90 75M145 35L144 52')
    +garnish+group('translate(177 119) rotate(30)',wheel)
    +path('M41 76L49 79M53 58L61 65M189 66L180 72M184 83H197'));
}

function samples(q, wrong) {
  function vial(x,label,hue,dots) {
    return group(`translate(${x} 0)`, path('M-17 24H17V41L24 49V106Q0 116 -24 106V49L-17 41Z',paper)
      +path('M-21 57H21V104Q0 112 -21 104Z',hue)+path('M-21 16H21V30H-21Z',teal)
      +path('M-17 20V26M-12 20V26M-7 20V26M-2 20V26M3 20V26M8 20V26M13 20V26M18 20V26M-13 53V72')
      +times(dots,i=>circle(-16+i*7%34,63+(i*11)%38,.7,ink))
      +text(0,130,label)+text(0,146,dots===2?'2 NTU':'18 NTU'));
  }
  return svg(vial(65,'Upstream','#c1dfdf',2)+vial(174,'At the bridge','#e1ad5c',19)
    +(wrong ? alert(197,43) : q.upstream ? circle(65,78,31) : ''));
}

function riverChart(wrong, linked, garden = false) {
  return svg(path('M48 0Q27 48 42 78Q57 108 27 160H75Q96 111 78 79Q67 46 84 0Z','#acd3d2')
    +path('M51 25L48 49M44 42L48 49L54 44M62 74L66 90M61 85L66 90L69 83')
    +path('M76 66Q143 74 203 70V84Q161 86 78 78Z',garden ? blue : '#e4ad5e')
    +path('M76 68Q57 80 58 145L85 143Q88 116 76 68Z','#d9943977','stroke="none"')
    +path('M20 108H108V120H20Z',paper)+path('M24 112H104M24 116H104')
    +text(135,20,'Upstream')+text(147,137,'Bridge')
    +(garden ? group('translate(186 55)',lemon)+text(180,107,'Citrus bed') : text(166,56,'Side channel'))
    +(wrong ? line('M64 12L56 65',true)+alert(59,23) : '')
    +(linked ? line('M191 77L78 73Q64 76 67 98') : ''));
}

function drainChart(q, wrong) {
  const plan = group(`rotate(${q.turns*90} 113 79)`,
    path('M44 10H182V148H44Z','#f4e4bb')
    +path('M49 15H177V143H49Z')
    +path('M100 39L86 56H61V80H108V56L100 39Z','#ceb58b')
    +path('M119 75Q153 70 152 109H173M53 93H92V123H112V82M57 105H78V139')
    +group('translate(87 57) scale(.46)',shield)
    +path('M118 75V131H55M65 121L55 131L65 141','none','stroke-width="3.4" stroke="#166c63"')
    +text(113,31,'N')+path('M105 41L113 34L121 41')
    +(wrong && q.turns === 0 ? line('M118 75L172 75',true)+alert(165,75) : ''));
  return svg(plan+path('M201 10Q179 61 205 95Q221 110 208 150H230V10Z',blue)
    +path('M13 44V19L7 25M13 19L19 25')+text(13,12,'N')
    +(wrong && q.turns ? alert(113,18) : ''));
}

function splitPipe(repaired, wrong) {
  return svg(path('M11 102Q71 77 117 90T229 96V125H11Z','#cc9766')
    +group('translate(52 81) scale(1.6)',leaves)+group('translate(176 56) rotate(-35) scale(1.2)',lemon)
    +path('M9 60H104L98 68L106 77H9ZM230 60H118L111 68L117 77H230Z',teal)
    +path('M15 65H95M123 65H220')
    +path('M137 110H201L211 122H147Z',paper)+times(7,i=>path(`M${142+8*i} 112l8 8`))
    +(repaired ? path('M91 55H126V82H91ZM98 55V82M119 55V82',amber)
      : line('M107 69Q106 106 145 116')+circle(107,69,17)+path('M110 66L122 42M105 68L96 45M109 78L123 90'))
    +(wrong ? alert(179,37) : ''));
}

const specimen={Juniper:'Juniper berries',Coriander:'Coriander seeds',Angelica:'Angelica root'};

// The old archive layer and current garden share the same north arrow.
function overlayMap(q, wrong, miss) {
  const overlay = q.overlay ? line('M53 78H183') +
    path('M124 72V84M131 72V84M137 72V84', 'none', 'stroke="#9d6526"') : '';
  const y = miss==='tea' ? 132 : 31;
  const mark = q.linked ? path('M51 78H183','none','stroke-width="3" stroke="#a95131"') : wrong ? line('M50 78L155 '+y, true)+alert(218,y) : '';
  return svg(path('M15 5Q1 26 16 66Q36 112 12 153H49Q69 100 52 68T53 5Z',blue)
    +path('M5 5H234V155H5ZM112 5V155M118 5V155M54 49H234M54 56H234M54 106H234M54 113H234')
    +path('M131 16H224V43H131ZM131 60H224V101H131ZM131 119H224V145H131Z','#94b67355')
    +text(178,34,'Orchard')+text(177,137,'Tea')
    +group('translate(175 82) scale(.72)',lemon)
    +overlay +circle(51,78,7,amber)+mark
    +path('M89 37V19L84 24M89 19L94 24')+text(89,15,'N')
    + (q.draw && !q.linked ? '<path id="pencil-line" stroke="#a95131" stroke-width="3" fill="none"/>' : ''));
}

const stages = [
  ['stall','accepted','Meet the chef at the striped stall','The striped awning marks the west bank, south of the flower bridge.'],
  ['bridge','reported','Compare samples on the flower bridge','Northeast of the stall, the flower bridge spans the river south of Compass Court. Meet the Water Academy student halfway across.'],
  ['cellar','traced','Trace the drain at the cellar arch','Climb the west bank to the grape shield at the foot of the vineyard. The brewery is next door.'],
  ['library','linked','Check the map at the globe library','Look for the golden globe on the east bank, just north of the upstream bridge.'],
  ['leak','sent','Inspect the citrus bed under glass','Look for the glass roof south of the library on the east bank. Check the pipe beneath the citrus trees.'],
  ['citrus','citrus','Pick a citrus finish at the grove','In the east bank glasshouse, look just south of the irrigation grate for the kitchen basket by the lemons.'],
  ['lab','base','Read the labels at the infusion lab','Take the iron bridge past the tea plants to the east bank lab. Find the two teapots by the door.'],
  ['service','served','Pour a spritz on the dining terrace','Find the soda tap with fresh lemons by the restaurant on the east bank, south of the glasshouse.'],
  ['stall','reward','Return to the chef for your sketch','Visit the repaired pipe in the glasshouse or head straight to the striped stall on the west bank.']
];
const spot = id => spots.find(p => p.id === id);
const guilds = { Source:'West bank, upstream by the falls and orchard', Cask:'West bank, at the foot of the vineyard',
  Steep:'East bank, under the conservatory roof', Energy:'East bank, beside the garden laboratory', Culture:'East bank, outside the riverside restaurant' };

// The plan uses metres as SVG units. North is up, so pins and the player's
// heading stay registered to the same ground coordinates as the crossings.
function drawCampusPlan() {
  const sepia = '#684820', ochre = '#c88535', parchment='#ffedbb', verdigris='#377e77';
  const at = (x,z,s) => group(`translate(${x} ${z})`,s);
  const pen = (d,hue,width=.4) => path(d,'none',`stroke="${hue}" stroke-width="${width}"`);
  const name = (x,y,label,size=7.3) =>
    `<text x="${x}" y="${y}" text-anchor="middle" style="font: bold ${size}px Georgia,serif;stroke:#fff2ce;stroke-width:2.7;paint-order:stroke">${label}</text>`;
  const tints = `<defs>
    <radialGradient id="plan-paper" r="68%">
      <stop stop-color="#fff6d7"/><stop offset=".68" stop-color="#f4e1ad"/><stop offset="1" stop-color="#dec18b"/>
    </radialGradient>
    <linearGradient id="plan-current">
      <stop stop-color="#4f968d"/><stop offset=".5" stop-color="#8cd0c7"/><stop offset="1" stop-color="#4f968d"/>
    </linearGradient>
    <pattern id="plan-hatch" width="1.7" height="1.7" patternUnits="userSpaceOnUse">
      <path d="M0 1.7L1.7 0" stroke="#55351f" stroke-width=".32"/>
    </pattern>
  </defs>`;
  const lawn = path('M-81 -72H81V65H-81Z','url(#plan-paper)')
    + path('M-81 -33Q-48 -43 -18 -22L-23 -9L-50 -9Q-47 24 -81 32ZM81 -71V-38Q53 -26 22 -47L46 -71ZM81 4Q47 8 51 43L12 65H81ZM-81 64V40Q-44 14 -16 51V65Z','#e3dc9d','stroke="none"')
    + times(6,j=>pen(`M-78 ${-33+j*4}q27 -10 53 4`,'#a5a05c',1.65)
      +pen(`M76 ${32+j*4}q-6 9 -24 12`,'#a5a05c',1.65));
  const roads='M-12 -66V-26L-20 -6L-12 10V58M12 -64V-24L20 -6L12 11V58'
    +'M-48 -46H-29L-12 -29H34L49 -39M-48 2H-30L-12 16H53L56 0M-17 29L-49 6M-20 43H21L35 48L55 33V0'
    +'M-55 -45V2H-45M35 -29V32H59L71 16V0H17M54 0V-21L65 -38';
  const river = at(0,court.z,
    path('M-9 -64V-19Q-9 -15 -13 -11.7A17.5 17.5 0 0 0 -13 11.7Q-9 15 -9 19V71.5H9V19Q9 15 13 11.7A17.5 17.5 0 0 0 13 -11.7Q9 -15 9 -19V-64Z','url(#plan-current)','stroke="#306663" stroke-width="1.1"')
    +pen('M-7 -63V-29M7 -59V-25M-7 30V67M7 28V69','#d0e2bf',.42)
    +times(15,i=>pen(`M${-7+i*5%9} ${-61+i*9}q2 1 4 0t3 0`,'#d1f3dc',.64))
    +path('M-13 -8Q-17 -1 -13 6M13 -8Q17 -1 13 6','none','stroke="#d2f5de" stroke-width=".8"'))
    +pen('M10 8.6L31 5','#709998',1.5);
  const footbridge = path('M-11 -2.1H11V2.1H-11Z',parchment)
    +pen('M-11 -1.2H11M-11 1.2H11',ochre)
    +times(4,j=>circle(j<2?-10:10,j%2?-1.8:1.8,.94,gold));
  const span = path('M-1.81 -18.55H1.81V-11H-1.81Z',parchment)
    +pen('M-1 -18.5V-11M1 -18.5V-11',ochre)
    +circle(-1.64,-17.9,.78,gold)+circle(1.64,-17.9,.78,gold);
  const rose = circle(0,0,9.8,verdigris) + circle(0,0,8.5,paper)
    + times(24,i=>group(`rotate(${i*15})`,pen('M0 -8.7V-9.4',paper,.42)))
    + times(4,i=>group(`rotate(${i*90})`,path('M0 0L5.4 -5.4L2.1 0Z',ochre)
      +path('M-2.3 -2.3L0 -9.35L2.3 -2.3L0 0Z',gold)+path('M0 0V-9.35L2.3 -2.3Z',ink)))
    +circle(0,0,1.9,ochre)+circle(0,0,.89,gold);
  const plaza = at(0,court.z,spokes.map(({deg})=>group(`rotate(${deg})`,span)).join('')
    +circle(0,0,court.island,parchment)+rose);
  // Each of the guilds gets a small engraved elevation on its own bank.
  const wing = path('M-14 0V-6H14V0Z',parchment)+path('M-16 -6L-12 -11H12L16 -6Z','#ba6240')
    +path('M-16 -6L-12 -11H12L16 -6Z','url(#plan-hatch)')
    +pen('M-14 -8.5H14','#edbb6d',.33)
    +times(7,i=>at(i*4-12,0,path('M-1 0V-3Q0 -5 1 -3V0Z',verdigris)))
    +path('M-5 0V-8L0 -12L5 -8V0Z',paper)+path('M-6 -8L0 -13L6 -8L5 -7L0 -11L-5 -7Z',ochre)
    +path('M-2 0V-4Q0 -8 2 -4V0Z','#775733')+circle(0,-8,1,gold);
  const tower = path('M-2 0V-10L0 -14L2 -10V0Z',paper)+path('M-2.8 -10L0 -16L2.8 -10Z',verdigris)
    +circle(0,-7.5,1.5,gold)+path('M0 -8.5V-7.5H1M-1 -1V-4M1 -1V-4');
  const library = at(23,-39,path('M-8 0V-7H8V0Z',parchment)+path('M-9 -7Q0 -14 9 -7Z',ochre)
    +times(5,j=>at(j*3-6,0,path('M-1 0V-4Q0 -7 1 -4V0Z',verdigris)))
    +group('translate(0 -13) rotate(18)',circle(0,0,5,gold)+path('M-5 0H5M0 -5Q-4 0 0 5Q4 0 0 -5Z')));
  const glass = at(34,4,path('M-11 0V-7A11 10 0 0 1 11 -7V0Z','#9fc9bd')
    +path('M-8 0V-7Q-8 -16 0 -17Q8 -16 8 -7V0M-11 -7H11M-9 -12H9M0 -17V-7M-4 -7Q-4 -13 0 -17Q4 -13 4 -7')
    +path('M-4 0V-5Q0 -12 4 -5V0Z',parchment)+path('M-2 0V-4Q0 -8 2 -4V0Z',verdigris)
    +circle(0,-18,1,gold));
  const market = at(-19,33,path('M-5 0V-8H5V0Z',parchment)+path('M-6 -2H6V0H-6Z',ochre)
    +times(5,i=>at(i*2.4-6,0,path('M0 -6V-9H2.4V-6Q1.2 -4 0 -6Z',i%2?paper:teal))));
  const cypress = path('M0 0V-6M0 -2Q-4 -2 0 -11Q4 -2 0 -2Z','#718441');
  const oak = path('M0 0V-4M0 -2Q-5 -2 -3 -6Q0 -11 3 -6Q5 -2 0 -2Z','#9bae67')
    +pen('M0 -1V-6M0 -3L-2 -5',sepia);
  const woods = [[-55,-46],[-69,-6],[-60,15],[-29,21],[-62,48],[-35,58],[44,-32],[62,-24],[69,23],[58,49],[22,58],[49,29]]
    .map(([x,z],j)=>at(x,z,path('M-5 -2L7 0L2 4L-2 3Z','url(#plan-hatch)','stroke="none"')+at(-4,-2,cypress)+at(3,0,j%2?cypress:oak)+at(-1,3,oak))).join('');
  const landmarks = at(-35,-49,wing+at(-7,-3,tower))
    +at(-35,-2,at(9,-7,path('M-2 0V-11H2V0Z','#b16442')+path('M-3 -11H3V-9H-3Z',ochre))+wing)
    +at(62,-3,wing+at(6,-4,tower))+at(31,40,wing)+library+glass+market;
  const titles = name(-35,-39,'Source')+name(-37,6,'Cask')+name(34,14,'Steep')
    +name(62,6,'Energy')+name(31,49,'Culture')+name(26,-31,'Library')+name(-39,31,'Stall');
  const north = at(-69,-46,name(0,-11,'N',6.3)+circle(0,0,5.7)+circle(0,0,4.9)
    +path('M0 -10L3 0L0 8L-3 0Z',paper)+path('M0 -10V8L-3 0Z',teal)
    +path('M-8 0H8')+circle(0,0,1.25,gold));
  const measure = at(-63,55,name(10,6,'20 m',4.2)
    +path('M0 0H20V1.8H0Z',paper)+path('M0 0H5V1.8H0ZM10 0H15V1.8H10Z',ink));
  const peaks = at(55,-45,path('M-19 0L-9 -14L-5 -10L2 -19L9 -9L13 -14L20 -2Z','#b6b981')
    +path('M-13 -8L-9 -14L-5 -10L-7 -9L-9 -11ZM-3 -12L2 -19L7 -12L4 -14L2 -11L0 -14Z',paper)
    +path('M-15 -2L-9 -10L-8 -6L-4 -8L2 -14L-1 -6L-4 -3ZM6 -4L12 -11L16 -6Z','url(#plan-hatch)','stroke="none"'));
  const border = path('M68 -70H79V-59Q78 -69 68 -70Z',sepia)
    +pen('M79 -55Q75 -68 60 -70M78 -63Q68 -71 67 -64Q67 -61 70 -62Q72 -63 70 -64',sepia,.56)
    +path('M75 -64Q70 -60 75 -57Q78 -62 75 -64Z',ochre)+circle(77,-68,1,gold);
  const edge = path('M-81 -72H81V65H-81ZM-79.5 -70.5H79.5V63.5H-79.5Z','none','stroke="#985b27"')
    +[-1,1].map(i=>group(`scale(${i} 1)`,border+group('translate(0 -7) scale(1 -1)',border))).join('');
  return '<g stroke="#604523" stroke-width=".48">'+tints+lawn+peaks+pen(roads,'#c7a46f',3.6)+pen(roads,paper,2.7)
    +river+crossings.map(z=>at(0,z,footbridge)).join('')+plaza+woods+landmarks+titles+north+measure+edge+'</g>';
}

let campusPlan;
function journalMap(target, player, expanded=false) {
  campusPlan ??= drawCampusPlan();
  const destination = spot(target);
  const pointer = player ? group(`translate(${player.x} ${player.z}) rotate(${(player.yaw || 0)*180/Math.PI})`,
    path('M0 -5L-3.4 3L0 1.7L3.4 3Z','#13579b','stroke="white" stroke-width="1.2"')) : '';
  const pin = destination ? group(`translate(${destination.x} ${destination.z})`,
    circle(0,0,4.65,paper)+circle(0,0,3.35,'#b52a21')) : '';
  const courtLink = expanded ? `<circle cx="0" cy="${court.z}" r="${court.island}" fill="transparent" stroke="none" style="cursor:pointer" data-action="compass-rose"><title>Go to Compass Court</title></circle>` : '';
  return `<svg viewBox="-82 -73 164 139" fill="none" stroke="${ink}" stroke-width=".65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="stroke-width:.65;max-height:${expanded?'min(45dvh,470px)':'205px'}">${campusPlan}${pin}${pointer}${courtLink}</svg>`;
}

const drinks = [
  ['peel','Lemon peel','A bright, fragrant nose. Oils from the zest rise above the bubbles.'],
  ['juice','Lemon juice','A tart, juicy finish. Lemon juice adds acidity to the infusion.']
];
const fizz = ['','Gentle','Lively','Brisk'];
const specimenNotes = {
  Juniper:'Blue cones that look like berries, with a pine scent.',
  Coriander:'Round tan seeds with narrow ribs and a citrus scent.',
  Angelica:'Pale, branching roots with an earthy scent.'
};

export function createStory({ state, save, close: focusWorld, go, visitCourt, course, walk }) {
  const dialog = document.getElementById('story');
  const actions = new Map();
  const quest = () => {
    const q = state.quest ??= {};
    q.turns ??= 2;
    q.academy ??= [];
    return q;
  };
  const next = () => stages.find(([,key]) => !quest()[key]);
  const target = () => next()?.[0] ?? null;
  const objective = () => next()?.[2] ?? 'Explore the five guilds';
  function whereabouts() {
    if(!(state.room?.outside||state.player)) return '';
    const {x,z} = (state.room?.outside||state.player);
    const r = radius(x,z);
    const bank = r<=court.island ? 'in Compass Court' : r<court.basin+.35 ? 'on a bridge to Compass Court'
      : Math.abs(x)<9.4 ? 'on a river bridge' : x<0 ? 'on the west bank' : 'on the east bank';
    return hint('The blue arrow shows your position '+bank+'.');
  }
  const button = (key, label, fn, style = '', selected) => {
    actions.set(key, fn);
    const pressed = selected == null ? '' : ` aria-pressed="${!!selected}"`;
    return `<button type="button" class="${style}" data-action="${key}"${pressed}>${label}</button>`;
  };
  const primary = (id, label, fn) => button(id,label,fn,'primary');
  const choices = (...items) => `<div class="choices">${items.join('')}</div>`;
  const hint = msg => `<p class="hint">${msg}</p>`;
  const figure = (art, caption) => `<figure>${art}<figcaption>${caption}</figcaption></figure>`;
  const spread = (plate, body) => `<div class="spread">${plate}<div>${body}</div></div>`;
  const directions = (id, label='Show directions') => id && spot(id)
    ? button('go-'+id,label,()=>{ close(); go(id); }) : '';
  const close = () => {
    if (dialog.open) {
      dialog.close();
      focusWorld();
    }
  };
  dialog.addEventListener('cancel', e=>{ e.preventDefault(); close(); });
  dialog.addEventListener('click', e=>{
    if(e.target === dialog) {
      const b = dialog.getBoundingClientRect();
      if(e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) close();
    } else {
      actions.get(e.target.closest('[data-action]')?.dataset.action)?.();
    }
  });

  function page(kicker, title, content, footer = '', conflict = '') {
    dialog.setAttribute('aria-labelledby','story-heading');
    const exit = button('close','×',close,'x').replace('data-action','aria-label="Back to campus" data-action');
    dialog.innerHTML = `<div class="page${state.reduced?' still':''}">
      <div class="ribbon"><span class="kicker">${kicker}</span>${exit}</div>
      <h2 id="story-heading" tabindex="-1">${title}</h2>
      ${content}
      ${conflict ? `<div role="alert" class="error">${conflict}</div>` : ''}
      <div class="foot">${footer}${button('walk','Back to campus',close,'secondary')}</div>
    </div>`;
    if(!dialog.open) dialog.showModal();
    dialog.querySelector('h2').focus({ preventScroll:true });
    dialog.scrollTop = 0;
    if(conflict) dialog.querySelector('.error').scrollIntoView({block:'nearest'});
  }

  const chef=chefCases({state,save,page,actions,button,primary,choices,close,walk,journal});

  function foldedMap(id, back) {
    const label = id ? 'Red mark · '+spot(id).name : 'Campus plan';
    const openMap = () => {
      actions.clear();
      const toCourt = () => { close(); visitCourt(); };
      page('Sip Academy  /  Field journal','Campus plan',
        figure(journalMap(id,(state.room?.outside||state.player),true),label)+whereabouts()
        +choices(directions(id),button('go-plaza','Go to Compass Court',toCourt)),
        button('fold','Fold map',back,'secondary'));
      actions.set('compass-rose',toCourt);
    };
    const map = button('map',journalMap(id,(state.room?.outside||state.player))+'<span style="text-decoration:underline;font-size:13px">Enlarge map</span>',openMap)
      .replace('data-action','aria-label="Enlarge campus map" style="display:block;width:100%;padding:0 0 4px;border:0;background:none;cursor:zoom-in" data-action');
    return figure(map,label);
  }

  function journal(tab='case') {
    actions.clear();
    const q = quest();
    const chapters = '<div class="chapters">'+[['case','Mystery'],['fields','Academies'],['flora','Herbarium'],['drink','Recipe']]
      .map(([key,label])=>button('tab-'+key,label,()=>journal(key),'',key===tab)).join('')+'</div>';
    const title = { case:'The Cloudy Current', fields:'Academy sketches', flora:'My herbarium', drink:q.reward?'Sunset spritz':'Kitchen notes' };
    let contents;
    if(tab==='case') {
      const notes = [
        [q.accepted,'The order','Make a caffeine-free citrus spritz for sunset. Use approved kitchen water.'],
        [q.upstream,'Samples','Upstream measured 2 NTU. At the bridge, turbidity rose to 18 NTU.'],
        [q.reported,'Plume','I reported amber water entering from the east side channel.'],
        [q.traced,'Grape crest','The cellar drain leads west, away from the river.'],
        [q.linked,'Garden plan','The old side channel passes beneath today’s citrus bed.'],
        [q.sent,'Citrus bed','A split pipe washed soil into the grate. I sent the sketch to the groundskeeper.'],
        [q.served,'Update','Pipe repaired. Water test pending.'],
        [q.reward,'Chef’s recipe','The recipe is on the last leaf of this book.']
      ].filter(([ok])=>ok);
      contents = spread(foldedMap(target(),()=>journal()),
        (q.accepted?'':hint('Optional mystery · Find out why the river turned cloudy and make a citrus spritz.'))+
        `<h3>${objective()}</h3><p>${next()?.[3] ?? 'Return to a favorite guild, or complete your collection of field sketches.'}</p>`
        + whereabouts() + (target() ? choices(directions(target())) :
            choices(button('more','Visit the academies',()=>journal('fields')), q.matched?'':directions('aroma','Find the aroma bench'))))
        + '<ul class="ledger">'+notes.map(([,t,s])=>`<li><b>${t}</b> · ${s}</li>`).join('')+'</ul>';
    } else if(tab==='flora') {
      const studied=new Set(Array.isArray(state.flora)?state.flora:[]);
      const collected=[...herbarium.values()].filter(([,kind])=>studied.has(kind));
      contents=hint(collected.length+' of '+herbarium.size+' species found. Tap a plant in the glasshouse, vineyard or hop yard to add a note.')
        +choices(directions('aroma','Visit the glasshouse'))
        +'<div class="herbarium">'+collected.map(([name,kind,detail])=>
          '<details><summary>'+name+' <i>'+kind+'</i></summary>'+plantPhoto(name)+'<p>'+detail+'</p></details>').join('')+'</div>';
    } else if(tab==='fields') {
      const study=state.study, current=study?.current||study?.paused;
      contents = hint(`${study?.complete.length||0} walks complete · ${q.academy.length} exhibits sketched. Choose a sketch for directions or field notes.`)
        + (current&&course?choices(primary('itinerary',spot(current).name+' Academy · View itinerary',()=>{close();course(current)})):'')
        + '<div class="entries">' + Object.keys(plates).map((id,n)=>{
          const found = q.academy.includes(id);
          const picture = found ? objectPlate(id) : `<span class="blank">${String(n+1).padStart(2,'0')}</span>`;
          return button('note-'+id,picture+spot(id).name,()=>academy(id,false));
        }).join('')+'</div>';
      if(q.matched) contents += choices(button('botanical', q.matched+' · Botanical sketch', ()=>interact('aroma')));
    } else {
      contents = spread(figure(spritz(q,!!(q.citrus || q.base)),q.reward?'Chef’s recipe · Sunset spritz':'Recipe preview'),
        `<p>${q.reward?'From blossom to glass. The glasshouse supplied the lemon, the lab verified the infusion, and the kitchen supplied the water.':'A caffeine-free spritz for sunset. River samples and herbarium specimens stay in the field.'}</p>
        <ul class="ledger"><li><b>Water</b> · ${q.accepted?'Approved kitchen supply':'Meet the chef'}</li>
        <li><b>Base</b> · ${q.base?'Caffeine-free rooibos':'Check the infusion labels'}</li>
        <li><b>Fruit</b> · ${q.citrus?'Lemon '+q.citrus:'Choose at the grove'}</li>
        <li><b>Carbonation</b> · ${fizz[q.fizz]||'Set at the terrace'}</li></ul>`)
        +(q.citrus ? hint(drinks.find(([v])=>v===q.citrus)[2]) : '');
    }
    page('Sip Academy  /  Field journal',title[tab],chapters+choices(chef.link())+contents,
      `<span class="number">${q.academy.length} / 15 academies</span>`);
  }

  function academy(id, inspect) {
    actions.clear();
    const q = quest(), {guild,name} = spot(id), [item,use] = plates[id];
    if(inspect && !q.academy.includes(id)) {
      q.academy.push(id);
      save();
    }
    const found = q.academy.includes(id);
    const entry = found ? figure(objectPlate(id),item)
      : foldedMap(id,()=>academy(id,false));
    const body = found ? `<p>${use}</p>`+hint(`${guilds[guild]}.`)
      : `<p>${guilds[guild]}. Look for the ${item.toLowerCase()} at the entrance to add your sketch.</p>`+whereabouts();
    page(`${guild} guild  /  ${name} Academy`,found?item:name+' Academy',
      spread(entry,body+choices(course ? primary('course','Follow production',()=>{close();course(id)}) : '',primary('fields','Academy sketches',()=>journal('fields')),inspect?'':directions(id))),
      `<span class="number">${q.academy.length} / 15 sketched</span>`+button('case','Resume mystery',()=>journal(),'secondary'));
  }


  function interact(id, conflict='', miss='') {
    actions.clear();
    const q = quest();
    if(Object.hasOwn(plates,id)) return academy(id,true);
    const update = patch => {
      Object.assign(q,patch);
      save();
      interact(id);
    };
    const fail = message => () => interact(id,message);
    const mark = (key,label,value,main=false) =>
      button(key,label,()=>update(value),main?'primary':'');
    const book = button('journal','Field journal',()=>journal(),'secondary');
    const chefMenu=id==='stall'?choices(chef.link()):'';
    const task = (heading,art,caption,body,options='',lead='The Cloudy Current') => {
      page(`${lead}  /  ${spot(id).name}`,heading,
        chefMenu+spread(figure(art,caption),'<div>'+body+'</div>'+(options?choices(...options):'')),book,conflict);
    };
    const done = (heading,art,caption,body) => {
      const [nextId,,instruction,clue] = next() ?? [];
      const prompt = nextId ? `<p><b>${instruction}.</b> ${clue}</p>` : '<p>Open the Academies page in your journal for directions to every exhibit.</p>';
      page(`The Cloudy Current  /  ${spot(id).name}`,heading,
        chefMenu+spread(figure(art,caption),`<p>${body}</p>${prompt}`+choices(primary('continue','Keep walking',close),directions(nextId))),book);
    };
    if(id==='stall') {
      if(q.served && !q.reward) return task('A page for your book',spritz(q,true),'The chef’s recipe',
        '“You traced that amber streak all the way to the garden. The pipe is mended. We’re still waiting for the water test. Here, I drew what you made.”',
        [mark('claim','Keep the recipe sketch',{reward:true},true)]);
      if(q.reward) return page('The Cloudy Current  /  Service complete','Sunset spritz',
        chefMenu+spread(figure(spritz(q,true),'Filed in your journal'),
          `<p>One garden, two journeys. Runoff carried soil from the citrus bed to the river. Your lemon went from blossom to kitchen basket to glass.</p>
          <p>You used kitchen water, caffeine-free rooibos, lemon ${q.citrus} and ${fizz[q.fizz].toLowerCase()} bubbles.</p>`
          +choices(primary('recipe','Read recipe',()=>journal('drink')),button('explore','Keep exploring',close))),book);
      if(q.accepted) return done('The chef’s order',spritz(q),'Service at sunset',
        'One caffeine-free citrus spritz, please. The water for service comes from the kitchen. Your field journal has the latest notes.');
      return task('The Cloudy Current',spritz({citrus:'peel'},true),'Order 01  ·  Sunset service',
        '“First shift? Our sunset guest would love a caffeine-free citrus spritz. I’ve set aside kitchen water. See that amber streak in the river? The Water Academy student on the bridge needs a hand.”',
        [mark('accept','Accept the order',{accepted:true},true),button('later','Explore first',close)],'Sip Academy');
    }

    if(id==='bridge') {
      if(q.reported) return done('A lead on the hillside',riverChart(false,true),'Report delivered',
        'The side channel is carrying a plume. “Our old plan shows a drain by the cellar,” the groundskeeper says. “See which way it flows.”');
      if(!q.upstream) return task('Two sealed samples',samples(q,conflict),'Water Academy  ·  Field kit',
        '“Turbidity measures cloudiness. More particles scatter more light and raise the reading in NTU. Which sample has lower turbidity?”',
        [mark('upstream','Upstream',{upstream:true}),button('downstream','At the bridge',fail('18 NTU is the higher reading. Compare it with 2 NTU upstream.'))]);
      if(!q.marked) return task('Where does the amber start?',riverChart(conflict,false),'River survey  ·  North up',
        'The upstream sample is clearer, though neither sample tells us if the water is safe. Follow the color to where it first joins the river.',
        [button('falls','At the falls',fail('That line follows clear water above the plume. Check the east bank, between Compass Court and the flower bridge.')),
         mark('channel','Side channel',{marked:true})]);
      return task('Mark the east bank',riverChart(false,true),'From 2 to 18 NTU',
        'The current changes color just below the mouth of the side channel. Keep both samples sealed. Send the map and readings for testing.',
        [mark('report','Report to groundskeeper',{reported:true},true)]);
    }

    if(id==='cellar') {
      if(q.traced) return done('The cellar is off the trail',
        drainChart(q,false),'Cellar drain  ·  West','The line runs west, away from the river. Look for the garden survey under the golden globe.');
      if(!q.crest) return task('Which drain is marked?',svg(
        path('M51 139V72A69 69 0 0 1 189 72V139M69 139V72A51 51 0 0 1 171 72V139M39 139H201M43 77H77M163 77H197')
        +path('M53 54L70 59M64 32L79 44M187 54L170 59M176 32L161 44')
        +group('translate(120 48) scale(1.32)',shield)+(conflict?alert(170,76):'')),'Cellar arch  ·  Old seal',
        'A mason stamped the same crest on this arch and on the old drainage plan. Match the symbol to find the cellar drain.',
        [mark('grapes','Grape cluster',{crest:true}),button('grain','Barley ear',fail('The crest bears a bunch of round fruit. The barley mark belongs to the brewery.'))]);
      if(q.turns) return task('Turn the survey north',drainChart(q,conflict),'Archive plan  ·  Grape seal',
        'The river is east of you. Rotate the plan until its small north mark matches the upright arrow at the left.',
        [mark('rotate','Turn 90°',{turns:(q.turns+1)%4},true),
         button('read','Read line',fail('The two north marks disagree. Keep turning the plan until both point up.'))]);
      return task('Follow the drain',drainChart(q,conflict),'West  ←   ·   →  East',
        'Read the arrow at the end of the colored drain. Does the cellar discharge toward the river or away from it?',
        [button('toward','Toward the river',fail('The thin line east is a boundary. Follow the colored drain west to the arrow.')),
         mark('away','Away from it',{traced:true})]);
    }

    if(id==='library') {
      if(q.linked) return done('A bed above the channel',overlayMap(q,false),'Link drawn  ·  Citrus',
        'The old channel runs right beneath the citrus bed in today’s glasshouse. Check the soil and the irrigation line there.');
      if(!q.overlay) return task('A map beneath a map',overlayMap(q,false),'Garden survey  ·  Today',
        'There’s a copy of the old plan under the glass. Its channel is missing from the surface map. Align both north marks to see where it ran.',
        [mark('overlay','Overlay the old plan',{overlay:true},true)]);
      if(!q.draw) return task('Under the garden',overlayMap(q,false),'Survey + archive plan',
        'A buried channel leaves the riverbank’s amber mark and crosses one of three garden beds. Take a tracing in your journal.',
        [mark('draw','Draw the link',{draw:true},true)]);
      const mismatch = 'That line misses the old channel. Follow the dashed line straight across the garden from the amber mark.';
      task('Trace the hidden channel',overlayMap(q,conflict,miss),'Field journal  ·  Tracing',
        'Draw from the amber mark to the matching bed, or choose a bed to finish the tracing.',
        [button('link-orchard','Orchard',fail(mismatch)),mark('link-citrus','Citrus',{linked:true}),button('link-tea','Tea',()=>interact(id,mismatch,'tea'))]);
      const pencil = dialog.querySelector('#pencil-line');
      const map = pencil.ownerSVGElement;
      const pos = e => new DOMPoint(e.clientX,e.clientY).matrixTransform(map.getScreenCTM().inverse());
      map.style.touchAction='none';
      map.style.cursor='crosshair';
      map.onpointerdown = e => {
        const p = pos(e);
        if(Math.hypot(p.x-51,p.y-78) > 27) return;
        map.setPointerCapture(e.pointerId);
        pencil.setAttribute('d','M51 78');
      };
      map.onpointermove = e => {
        if(!map.hasPointerCapture(e.pointerId)) return;
        const p = pos(e);
        pencil.setAttribute('d',`M51 78L${p.x} ${p.y}`);
      };
      map.onpointerup = e => {
        if(!map.hasPointerCapture(e.pointerId)) return;
        const p = pos(e);
        if(p.x>125 && p.y>54 && p.y<107) update({linked:true});
        else interact(id,mismatch,p.y>107?'tea':'orchard');
      };
      return;
    }

    if(id==='leak') {
      if(q.served) return done('Pipe repaired',splitPipe(true,false),'Water test pending',
        'A coupling now seals the irrigation pipe. The soil has stopped washing into the grate. The groundskeeper is still waiting for the water test.');
      if(q.sent) return done('Sketch delivered',splitPipe(false,false),'Testing requested',
        'The split line likely washed soil into the channel. The groundskeeper will repair it. Only the water test can settle the safety question.');
      if(!q.pipe) return task('What is moving the soil?',splitPipe(false,conflict),'Glasshouse  ·  Irrigation',
        'Fresh soil streaks lead from the wet bed to a grate. Look for the source of that small stream.',
        [button('roots','Citrus roots',fail('The streak begins beside the gap in the supply pipe. Trace the water into the grate.')),
         mark('pipe','Split irrigation pipe',{pipe:true})]);
      return task('A likely source',splitPipe(false,false),'Soil entering the grate',
        'A split irrigation line is pushing soil into the grate. This could explain the sediment. Send a sketch so the groundskeeper can repair the pipe and follow up on water quality.',
        [mark('send','Send the sketch',{sent:true},true)]);
    }

    if(id==='aroma') {
      if(q.matched) return page('Herbarium  /  Optional study','Juniper',
        spread(figure(plantPhoto(specimen.Juniper),'Juniper  ·  Berry-like cones'),
          `<p>${specimenNotes.Juniper} The dark, aromatic cones identify juniper.</p><p>Saved with your academy sketches. Specimens stay here at the bench.</p>`
          +choices(primary('fields','See my sketches',()=>journal('fields')))),book);
      const name = q.specimen||'Juniper';
      const compare = choices(...Object.keys(specimen).map((s,i)=>button('tray-'+i, 'Tray '+(i+1),()=>update({specimen:s}),'',s===name)));
      task('The distiller’s garden',plantPhoto(specimen[name]),'Specimens  ·  For study only',
        `Compare the trays. Which plant bears the blue cones in tray 1?${compare}<b>${specimenNotes[name]}</b>`,
        [mark('juniper','Juniper',{matched:'Juniper'}),button('coriander','Coriander',fail('Coriander has round, ribbed tan seeds. Compare it with the blue cones in tray 1.')),
         button('angelica','Angelica',fail('Angelica has pale, branched roots. The first tray holds cones.'))], 'Herbarium');
    }

    if(id==='citrus') {
      if(q.served) return done('The kitchen harvest',plantPhoto('Lemon '+q.citrus),'Lemon '+q.citrus,
        'The chef selected the fruit in this basket for service. Follow the lemon from blossom to glass in your journal.');
      if(!q.bloom) return task('From flower to fruit',plantPhoto('Lemon blossom'),
        '01  ·  Blossom','Look into the center of the lemon flower. Once the petals fall, the small green ovary can swell into a young lemon.',
        [mark('bloom','Follow the blossom',{bloom:true},true)]);
      if(!q.fruit) return task('A lemon takes shape',plantPhoto('Young lemon'),
        '02  ·  Green fruit','Oil collects in tiny pockets in the skin. Inside, the pulp develops a sharp, acidic juice. The kitchen has ripe fruit ready for your shift.',
        [mark('fruit','See the ripe lemons',{fruit:true},true)]);
      const choice = q.preview||q.citrus;
      const sampleNote = choice ? drinks.find(([value])=>value===choice)[2] : 'Choose a finish from the kitchen-approved basket. You can preview both before collecting one.';
      const options = drinks.map(([value,name])=>button(value,name,()=>update({preview:value}),'',choice===value));
      if(choice && q.citrus!==choice) options.push(mark('collect','Collect '+choice,{citrus:choice,poured:false,blend:false},true));
      if(q.citrus===choice && choice) options.push(primary('continue','Keep walking',close),directions(target()));
      return task(choice && q.citrus===choice ? 'Lemon '+choice+' packed' : 'Choose your finish',
        plantPhoto(choice?'Lemon '+choice:'Lemon tree'),
        choice?'Lemon  ·  '+choice:'03  ·  Kitchen basket',
        sampleNote+(choice&&choice===q.citrus?' '+objective()+'. '+next()[3]:''),options);
    }

    if(id==='lab') {
      if(q.base) return done('Rooibos selected',plantPhoto('Rooibos'),
        'Kitchen batch  ·  0 mg caffeine','The rooibos infusion meets the guest’s request. Your approved batch is ready at the terrace.');
      const teas=[['Tea bush','Black tea',42],['Rooibos','Rooibos',0]].map(([plant,name,mg])=>
        plantPhoto(plant,name+' · '+mg+' mg')).join('');
      return task('Read the infusion labels','<div class="infusions">'+teas+'</div>','Caffeine per 200 mL  ·  Kitchen batches',
        'The kitchen tested both infusions at the same serving size. Which base fits the guest’s caffeine-free order?',
        [button('tea','Black tea',fail('This batch contains 42 mg of caffeine. The guest needs a base labeled 0 mg.')),mark('rooibos','Rooibos',{base:'rooibos'})]);
    }

    if(id==='service') {
      if(q.served) return done('A toast to sunset',spritz(q,true),'Guest note  ·  '+fizz[q.fizz]+' bubbles',
        (q.citrus==='peel'?'“I smelled the lemon before I even took a sip. The peel made it so fragrant.”':'“That squeeze of lemon gives it a lovely tart finish. It cuts through the sweetness.”')
        +' The groundskeeper has mended the pipe. Water testing is still pending.');
      if(target()!=='service') return done('The table is waiting',spritz(q,!!q.citrus),'Service checklist',
        'Check in with the chef, send both field reports and gather the approved ingredients before you pour.');
      if(!q.water) return task('Start with approved water',spritz(q),'Kitchen supply',
        'The sealed samples belong to the Water Academy. The chef has set aside chilled drinking water for service.',
        [mark('water','Use kitchen water',{water:true},true)]);
      if(!q.blend) return task('Bring the flavors together',spritz(q,true),'Recipe preview',
        `Add the approved rooibos infusion to chilled kitchen water. ${q.citrus==='peel'?'Twist lemon peel over the glass to release its fragrant oils.':'Stir in lemon juice for a tart finish.'}`,
        [mark('blend','Add rooibos and '+q.citrus,{blend:true},true)]);
      if(!q.poured) {
        const options = fizz.slice(1).map((name,i)=>button('fizz'+(i+1),name,()=>update({fizz:i+1}),'',q.fizz===i+1));
        if(q.fizz) options.push(mark('pour','Pour the spritz',{poured:true},true));
        return task('Set the carbonation',spritz(q,true),'Soda tap  ·  Preview',
          ['Choose how much sparkle to add before pouring.','A few soft bubbles let the rooibos lead.','A lively stream carries the citrus aroma.','A brisk sparkle adds a sharper bite.'][q.fizz||0],options);
      }
      return task('Sunset spritz',spritz(q,true,true),'Made to order  ·  Caffeine-free',
        `Chilled kitchen water, rooibos and lemon ${q.citrus}. ${fizz[q.fizz]} bubbles lift the finish. Your guest is ready.`,
        [mark('serve','Serve the guest',{served:true},true)]);
    }
  }
  return { chef, interact, journal, objective, target, isOpen:()=>dialog.open };
}
