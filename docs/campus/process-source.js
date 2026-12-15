// Follow one product through each line. The full equipment catalog also shows
// alternatives such as reverse osmosis, apple milling and aseptic filling.
export const source = {
  water: {
    start:'Untreated water at the spring',
    steps:[
      ['source-spring','Screened spring water',
        'The collector draws from a protected spring. A screen catches leaves and grit before the covered tank feeds a steady flow to the filters.',
        'pipe',['@Covered spring collector','intake-strainer','raw-buffer']],
      ['source-filter','Filtered water',
        'Sand traps suspended particles. Activated carbon binds some taste and odor compounds. A turbidity check tracks how much cloudiness remains before UV treatment.',
        'pipe',['water-1','water-2','turbidimeter']],
      ['source-uv','UV-treated still water',
        'Water flows past a shielded ultraviolet lamp. UV inactivates susceptible microbes but leaves no lasting disinfectant, so a closed line protects the water until filling.',
        'pipe',['water-5']],
      ['source-water-pack','Cased still spring water',
        'The line inspects clean bottles, fills and caps them, then labels and cases them. Staff match lot codes to water test results before dispatch.',
        'pack',['bottle-vision','water-still-bottle','carbonated/csd-labeller','carbonated/csd-casepacker','water-case-store']]
    ],
    sources:[
      ['US EPA · Overview of drinking water treatment technologies','https://www.epa.gov/sdwa/overview-drinking-water-treatment-technologies'],
      ['Xylem · UV disinfection systems','https://www.xylem.com/en-us/catalog/products--services/disinfection-systems/uv-systems/'],
      ['Sidel · Water bottling lines','https://www.sidel.com/en/complete-lines-repository/water-lines/']
    ]
  },
  juice: {
    start:'Ripe oranges on the tree',
    steps:[
      ['source-sort','Washed whole oranges',
        'Pickers lower fruit gently into field bins. A tipper feeds the sorting belt, where workers remove damaged oranges before brushes and sprays wash the peel.',
        'belt',['picking-bag','bin-tipper','@Fruit sorting belt','kombucha/flavour-washer']],
      ['source-press','Screened orange juice',
        'Workers halve each orange before the cup presses it onto a spinning reamer. A screen holds back seeds and coarse fibers while fine pulp passes through.',
        'pipe',['citrus-reamer','pulper-finisher']],
      ['source-juice-heat','Chilled pasteurized juice',
        'Plates transfer heat to the juice. A holding tube keeps it hot for the validated treatment, then a separate cooling section chills it for filling.',
        'pipe',['juice-5','carbonated/carbonated-4']],
      ['source-juice-pack','Bottled juice in cold storage',
        'The filler meters chilled juice into clean bottles. After capping and labeling, the packer groups bottles into cases and moves them directly into cold storage.',
        'pack',['juice-6','carbonated/csd-labeller','carbonated/csd-casepacker','juice-cold-store']]
    ],
    sources:[
      ['Tetra Pak Orange Book · Fruit processing','https://orangebook.tetrapak.com/chapter/fruit-processing'],
      ['Tetra Pak Orange Book · Processing at the juice packer','https://orangebook.tetrapak.com/chapter/processing-juice-packer'],
      ['FDA · Juice hazards and controls guidance','https://www.fda.gov/regulatory-information/search-fda-guidance-documents/guidance-industry-juice-hazard-analysis-critical-control-point-hazards-and-controls-guidance-first']
    ]
  },
  milk: {
    start:'Fresh milk at the farm',
    steps:[
      ['source-chill','Accepted chilled raw milk',
        'Milk passes from the milking cluster through a plate cooler into a refrigerated farm tank. The dairy tests each delivery before admitting it to the receiving silo.',
        'pipe',['milking-cluster','farm-pre-cooler','farm-bulk-tank','milk-quality','milk-1']],
      ['source-cream','Homogenized whole milk',
        'A separator divides cream from skim milk. Blending them back sets the fat content. A homogenizer breaks up fat droplets to slow cream separation.',
        'pipe',['milk-2','milk-3']],
      ['source-milk-heat','Chilled pasteurized milk',
        'The pasteurizer heats the milk and holds it under monitored conditions. Coolant then draws heat through metal plates without mixing with the milk.',
        'pipe',['milk-4','milk-5']],
      ['source-carton','Sealed whole milk cartons',
        'The filler delivers cold milk into prepared cartons. Jaws close the tops, and the packer checks seams and lot codes before refrigerated storage.',
        'pack',['milk-6','milk-cold-store']]
    ],
    sources:[
      ['DeLaval · Milk cooling and storage','https://www.delaval.com/en-gb/farm-solutions/milking-essentials/cooling-storage--testing/'],
      ['Tetra Pak · Centrifugal separators and milk standardization','https://dairyprocessinghandbook.tetrapak.com/chapter/centrifugal-separators-and-milk-standardization'],
      ['Tetra Pak · Homogenizers','https://dairyprocessinghandbook.tetrapak.com/chapter/homogenizers'],
      ['Tetra Pak · Designing a process line','https://dairyprocessinghandbook.tetrapak.com/chapter/designing-process-line']
    ]
  }
};
