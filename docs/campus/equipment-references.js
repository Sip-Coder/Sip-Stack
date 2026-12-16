// Corrections for the imported Sip Equip snapshot. Keep generated data intact.
// Reading lists describe equipment principles, sometimes in a related product.
// See EQUIPMENT-SOURCES.md for the checks and limits of each kind of evidence.
const readings = {
  refrigeration: {label:'Perlick · Refrigerated underbar storage',
    url:'https://www.perlick.com/commercial/refrigeration'},
  underbar: {label:'Perlick · Modular workstation layout',
    url:'https://www.perlick.com/commercial/underbar'},
  hand: {label:'FDA Food Code 2022 · Handwashing sinks (§§ 5-205.11 and 6-301)',
    url:'https://www.fda.gov/media/164194/download'},
  ice: {label:'FDA Food Code 2022 · Utensil storage and ice scoops (§ 3-304.12)',
    url:'https://www.fda.gov/media/164194/download'},
  brew: {label:'La Marzocco · Hot-water outlet and steam service',
    url:'https://www.lamarzocco.com/uk/en/wp-content/uploads/2023/06/MAN.12.0.1_LINEAMINI.pdf'},
  infuse: {label:'Hario · Removable strainer and fruit infusion',
    url:'https://www.hario-usa.com/products/cold-brew-tea-wine-bottle-1'},
  dispenser: {label:'Cambro · Insulated beverage dispensers',
    url:'https://www.cambro.com/products/insulated-food-transport/insulated-beverage-transport/'},
  decant: {label:'Wine Folly · Decanter shapes and wine service',
    url:'https://winefolly.com/tips/decanting-wine/'},
  well: {label:'US EPA · Well construction and pumps',
    url:'https://www.epa.gov/privatewells/learn-about-private-water-wells'},
  sampling: {label:'US EPA · Groundwater sampling and field equipment',
    url:'https://www.epa.gov/quality/procedures-groundwater-sampling-laboratory-services-and-applied-science-division'},
  inspection: {label:'Krones · Bottle and container inspection',
    url:'https://www.krones.com/en/products/filling-and-packing-technology/single-machines/inspection-technology/'},
  hpp: {label:'Hiperbaric · In-pack high-pressure processing',
    url:'https://www.hiperbaric.com/en/high-pressure/'},
  orange: {label:'Tetra Pak Orange Book · Blending, weighing, Brix and filling',
    url:'https://orangebook.tetrapak.com/chapter/processing-juice-packer'},
  membrane: {label:'Tetra Pak · Membrane separation principles (dairy example)',
    url:'https://dairyprocessinghandbook.tetrapak.com/chapter/membrane-technology'},
  milk: {label:'Tetra Pak · Farm milking and cooling systems',
    url:'https://dairyprocessinghandbook.tetrapak.com/chapter/primary-production-milk'},
  reception: {label:'Tetra Pak · Milk collection and reception',
    url:'https://dairyprocessinghandbook.tetrapak.com/chapter/collection-and-reception-milk'},
  cream: {label:'Tetra Pak · Centrifugal separation and fat standardization',
    url:'https://dairyprocessinghandbook.tetrapak.com/chapter/centrifugal-separators-and-milk-standardization'},
  oxygen: {label:'AWRI · Dissolved oxygen measurements in finished wines',
    url:'https://www.awri.com.au/industry_support/winemaking_resources/storage-and-packaging/pre-packaging-preparation/gas-adjustment/'},
  pump: {label:'Watson-Marlow · Peristaltic pumps in food and beverage',
    url:'https://www.wmfts.com/en/food-and-beverage/'},
  label: {label:'Sidel · Bottle labelling systems',
    url:'https://www.sidel.com/media/cr3pkkxr/labelling_solutions_catalogue_sidel_en.pdf'},
  hops: {label:'British Hop Association · Training and harvesting',
    url:'https://www.britishhops.org.uk/hops/the-growing-year/'},
  malt: {label:'Bühler · Malting systems and barley intake',
    url:'https://dam.buhlergroup.com/asset/a500a039bfbd4204bb7ccc9190f6d838'},
  brewery: {label:'Alfa Laval · Brew series separators',
    url:'https://www.alfalaval.us/industries/food-dairy-and-beverage/beverage-processing/beer-production/brewery-solutions/'},
  cask: {label:'Glasgow Distillery · Cooper’s tools and stave repair',
    url:'https://www.glasgowdistillery.com/the-distillery/latest-news/the-history-behind-shug-our-cooper'},
  botanicals: {label:'The Botanist · Botanical ingredients for gin',
    url:'https://www.thebotanist.com/products/the-botanist-70cl'},
  vapour: {label:'Bombay Sapphire · Vapour infusion for comparison',
    url:'https://www.bombaysapphire.com/our-story/'},
  cupping: {label:'Specialty Coffee Association · SCA-102 sample preparation and tasting',
    url:'https://sca.coffee/research/coffee-standards'},
  coffee: {label:'VST · Coffee refractometer',
    url:'https://store.vstapps.com/products/vst-lab-coffee-iii-refractometer'},
  parchment: {label:'FAO · Arabica coffee processing and washing',
    url:'https://www.fao.org/4/ae939e/ae939e08.htm'},
  harvest: {label:'Tea Research Institute of Sri Lanka · Harvest mechanization research',
    url:'https://www.tri.lk/agronomy/'},
  dry: {label:'UK Tea & Infusions Association · Withering and drying',
    url:'https://www.tea.co.uk/assets/uploads/files/news/4ea32-uk-tea-report-2023-3149-for-web-spreads.pdf'},
  storage: {label:'Ippodo · Tea freshness and storage',
    url:'https://ippodotea.com/blogs/frequently-asked-questions/how-long-will-my-tea-be-fresh-after-opening'},
  leaf: {label:'World Green Tea Association · Sencha processing',
    url:'https://www.o-cha.net/english/teacha/cultivation/crudetea.html'},
  shade: {label:'World Green Tea Association · Shade-grown leaf and tencha',
    url:'https://www.o-cha.net/english/cup/pdf/24.pdf'},
  tea: {label:'GEA · Ready-to-drink tea extraction, clarification and processing',
    url:'https://cdn.gea.com/-/media/migratedfromtridion/stories/solutions-rtd-tea-69649.pdf?rev=8e6c1ec1d7944d16af37d73ff4a1ffb1'},
  ph: {label:'Hanna Instruments · pH and titratable acidity (kombucha example)',
    url:'https://blog.hannainst.com/kombucha-brewing'},
  pea: {label:'Saskatchewan Pulse Growers · Field-pea establishment and soil',
    url:'https://saskpulse.com/growing-pulses/peas/peas-seeding/'},
  combine: {label:'Saskatchewan Pulse Growers · Harvest, handling and bin aeration',
    url:'https://saskpulse.com/resources/pea-harvest-management/'},
  protein: {label:'Alfa Laval · Plant-protein processing',
    url:'https://www.alfalaval.com/industries/food-dairy-and-beverage/food-processing/protein-processing/'},
  powder: {label:'Tetra Pak · Spray drying and powder handling (dairy example)',
    url:'https://dairyprocessinghandbook.tetrapak.com/chapter/milk-and-whey-powdered-ingredients'},
  decanter: {label:'Alfa Laval · Decanter centrifuges for solids separation',
    url:'https://www.alfalaval.com/products/separation/centrifugal-separators/decanters/'},
  balance: {label:'OHAUS · Precision balance range',
    url:'https://ohaus.com/us/en/laboratory-weighing/c/precision-balances'},
  seam: {label:'Canadian Food Inspection Agency · Metal can defects and double seams',
    url:'https://inspection.canada.ca/en/preventive-controls/controls-food/metal-can-defects'},
  fermented: {label:'Tetra Pak · Cultured dairy, kefir, fruit preparation and storage',
    url:'https://dairyprocessinghandbook.tetrapak.com/chapter/fermented-milk-products'},
  lobe: {label:'Alfa Laval · Rotary lobe pumps',
    url:'https://www.alfalaval.com/products/fluid-handling/pumps/rotary-lobe-pumps/'},
  furrow: {label:'FAO · Furrow irrigation',
    url:'https://www.fao.org/4/s8684e/s8684e04.htm'},
  drip: {label:'FAO · Drip irrigation',
    url:'https://www.fao.org/4/s8684e/s8684e07.htm'},
  soil: {label:'University of Minnesota · Soil moisture sensors',
    url:'https://extension.umn.edu/natural-resources/conservation/agricultural-soil-and-water/irrigation/soil-moisture-sensors-for-irrigation-scheduling'},
  tuber: {label:'D.O. Chufa de Valencia · Chufa production',
    url:'https://chufadevalencia.org/la-chufa/'},
  horchata: {label:'D.O. Chufa de Valencia · Washing, pressing and horchata types',
    url:'https://chufadevalencia.org/la-horchata/'},
  drying: {label:'Chufas Bou · Chufa drying',
    url:'https://www.chufasbou.com/chufas-bou/cultivo-de-la-chufa/'},
  aseptic: {label:'Tetra Pak · UHT processing and aseptic filling (dairy example)',
    url:'https://dairyprocessinghandbook.tetrapak.com/chapter/long-life-dairy-products'},
  granita: {label:'Elmeco · Granita equipment',
    url:'https://elmeco.com/'},
};

// Exact retired paths only. A temporary access denial does not retire a paper.
const missing = new Set([
  'https://www.perlick.com/media/porto_child/web/pdf/commercial/barlayout/Z2947_Perlick-Bar-Design-Guide-Brochure_08-15-23_LR.pdf',
  'https://www.riedel.com/en/shop/decantador/eve-decanter-195000009',
  'https://www.hiperbaric.com/media/uploads/equipos/documentos/In-pack_range_Hiperbaric_Flyer.pdf',
  'https://www.delmhorst.com/faq',
  'https://www.awri.com.au/files/attachment/technical_review_issue_213_day/',
  'https://static1.squarespace.com/static/584f6bbef5e23149e5522201/t/6671718291f0e05996844e45/1718710659158/SCA-102_Sample-Preparation%2B-%2BJune%2B2024%2B%28Secured%29.pdf',
  'https://www.tri.lk/motorized-selective-tea-harvester/',
  'https://www.tri.lk/wp-content/uploads/2024/08/02-241-EE-Paper-I-Dr-K-Raveendran-TRI.pdf',
  'https://ferrum.net/wAssets/docs/pa/brochures/ferruPractice-Training-Program_EN.pdf',
]);

// A companion source loaded successfully when the first publisher was
// inaccessible. Prefer the companion, preserving the original citation.
const secondary = new Set([
  'https://www.extension.iastate.edu/wine/wp-content/uploads/2021/09/Red-Wine-Production-PDF.pdf',
  'https://wine.wsu.edu/extension/weather/',
  'https://www.extension.iastate.edu/wine/oak-wood-composition',
  'https://jars.terracotta-artenova.com/portfolio/wine-jars/',
  'https://parsecsrl.net/en/micro-oxygenation/',
  'https://parsecsrl.net/en/the-thousand-bubbles-of-the-micro-oxygenation-diffusers-and-microbubbles-in-the-distribution-of-oxygen/',
  'https://scholars.uky.edu/en/publications/measuring-the-airflow-characteristics-in-a-bourbon-warehouse/',
  'https://www.gea.com/assets/167371/',
  'https://www.ndsu.edu/agriculture/extension/publications/field-pea-production',
  'https://www.tetrapak.com/solutions/categories/plant-based',
  'https://www.gea.com/en/products/mixers-blenders/liquid-mixers/dibatch-batch-mixer/',
  'https://www.sciencedirect.com/science/article/pii/S0308814604003723',
]);

// Some IDs are shared across academies. Keep station keys scoped.
const supplements = {
  water: {
    'production-well':['well'], 'observation-well':['sampling'], 'sampling-pump':['sampling'],
    'bottle-vision':['inspection']
  },
  juice: {'hpp-vessel':['hpp'], ultrafiltration:['membrane']},
  milk: {
    'milking-cluster':['milk'], 'vacuum-service':['milk'], 'milk-flow-meter':['milk'],
    'farm-pre-cooler':['milk'], 'farm-bulk-tank':['milk','reception'], 'heat-recovery':['milk'],
    'milk-quality':['reception']
  },
  wine: {
    'winery-service-wine':['decant'], 'oxygen-meter':['oxygen'],
    'wine-peristaltic-transfer':['pump'], 'labelling-line':['label']
  },
  beer: {
    'beer-centrifuge':['brewery'], 'hop-trellis':['hops'], 'hop-training':['hops'],
    'hop-sampling':['hops'], 'barley-combine':['malt']
  },
  spirits: {
    'botanical-macerator':['botanicals','vapour'], 'cask-croze':['cask'], 'cask-stave-repair':['cask'],
    'distilling-barley-harvest':['malt'], 'grain-moisture':['malt']
  },
  coffee: {'cupping-table':['cupping'], 'brew-refractometer':['coffee'], 'mucilage-tank':['parchment']},
  tea: {
    'selective-shear':['harvest'], 'tea-harvester':['harvest'], 'moisture-check':['dry'],
    'barrier-packer':['storage'], 'shade-canopy':['shade'], 'needle-press':['leaf'], 'stem-separator':['leaf']
  },
  health: {
    'root-wet-mill':['tea'], 'pilot-infusion':['tea'], 'extract-ph':['ph'], 'extract-sensory':['tea']
  },
  protein: {
    'pulse-soil':['pea'], 'pulse-drill':['pea'], 'pulse-combine':['combine'], 'pulse-bin':['combine'],
    'protein-dry-store':['powder'], 'protein-spray-dryer':['powder'],
    'protein-extraction-tank':['protein'], 'protein-decanter':['protein','decanter']
  },
  energy: {
    'beverage-density':['orange'], 'beverage-acidity':['ph'], 'ingredient-balance':['balance','orange'],
    'energy-seam-check':['seam']
  },
  carbonated: {'syrup-refractometer':['orange']},
  fermented: {
    'kefir-standardizer':['cream'], 'fruit-preparation':['fermented'], 'fruit-screen':['fermented'],
    'kefir-lobe-pump':['lobe'], 'kefir-cold-store':['fermented']
  },
  regional: {
    'ridge-former':['tuber'], 'moisture-lab':['drying'], 'dry-tuber-store':['drying'],
    'furrow-gate':['furrow'], 'soil-moisture':['soil'], 'drip-bed':['drip'],
    'sanitation-bath':['horchata'], 'continuous-extractor':['horchata'],
    'uht-route':['aseptic'], 'aseptic-packer':['aseptic'], 'granita-freezer':['granita','horchata']
  }
};

const service = {
  'service-cold':['refrigeration'], 'service-hand':['hand'], 'service-ice':['ice','underbar'],
  'service-prep':['underbar'], 'service-infusion':['infuse','dispenser'], 'service-brew':['brew']
};

function readingList(previous, additions=[]) {
  const unique = new Map();
  for (const ref of [...additions.map(key=>readings[key]), ...previous]) {
    if (!missing.has(ref.url) && !unique.has(ref.url)) unique.set(ref.url,ref);
  }
  return [...unique.values()].sort((a,b)=>Number(secondary.has(a.url))-Number(secondary.has(b.url)));
}

// Legacy core models read the tour list. The remaining entries have their own.
// Safe to apply again when a user reopens the atlas in the same session.
export function reviseReferences(catalog) {
  for (const [academy,rooms] of Object.entries(catalog)) {
    for (const {tour,items,legacy} of rooms) {
      const core = legacy && academy==='health' ? ['tea'] : [];
      tour.sources=readingList(tour.sources,core);
      for (const item of items) {
        const additions=service[item.model] || supplements[academy]?.[item.id];
        item.sources=readingList(item.sources,additions);
      }
    }
  }
  return catalog;
}
