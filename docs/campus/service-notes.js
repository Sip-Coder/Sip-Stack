// The distributor sends two separate orders. The same counters appear on
// every walk, but the packaging, service and retail checks depend on the lot.
// Each entry gives a short observation, a deeper explanation and the kit.
const restaurant={
  water:[
    'Why let the guest see the cap before opening the bottle?',
    'An intact seal helps the guest see that the bottle is being opened for the first time. The source and lot code stay on the bottle for reference.',
    'Sealed water bottle, opener, water glass'
  ],
  juice:[
    'Think about what would end up in the last glass if all the pulp stayed at the bottom.',
    'Pulp settles while this juice stands. Mixing it back through the juice before pouring gives each guest a similar texture.',
    'Chilled bottle, juice glass'
  ],
  milk:[
    'How would a server tell which carton holds whole milk?',
    'Check the milk type on the carton. A clean pitcher holds the portion for the café order while the rest of the carton stays refrigerated.',
    'Refrigerated carton, milk pitcher and rinsing station'
  ],
  wine:[
    'Look at the deep red wine in the stemmed glass. Which part of the grape gave it that color?',
    'Color comes from the grape skins. If sediment has settled in the bottle, careful decanting can leave the deposit behind.',
    'Bottle, corkscrew, decanter, stemware'
  ],
  beer:[
    'Trace the ale from keg to tap in the draft tower model. Where does it reach open air?',
    'A line carries cold ale from the keg to the faucet. As pressure falls at the outlet, dissolved carbon dioxide can escape and form a head of foam.',
    'Chilled keg, draft line, faucet, beer glass'
  ],
  spirits:[
    'Compare the amber pour with the clear spirit that entered the cask.',
    'The server measures the portion before serving it. The guest can compare its sweetness and toasted aromas with the tasting notes for this bottling.',
    'Spirit measure, tasting glass'
  ],
  coffee:[
    'How do beans from the bag become a cup of espresso?',
    'The café grinds a portion of beans. The espresso machine pushes hot water through the bed of ground coffee, carrying dissolved compounds into the cup.',
    'Grinder, portafilter, espresso machine, cup'
  ],
  tea:[
    'Look at the amber tea in the cup. Where did the leaves go?',
    'The server measures loose tea from the pouch, steeps it in hot water and strains out the leaves. Removing the leaves limits further extraction.',
    'Tea pouch, infusion pot, strainer, cup'
  ],
  kombucha:[
    'What could happen to the pressure if the bottle warmed up?',
    'The drink contains dissolved carbon dioxide. In a warm bottle more of that gas can enter the space above the liquid, and the living culture can produce more gas.',
    'Refrigerator, sealed bottle, serving glass'
  ],
  health:[
    'Which ingredient adds the warming sensation even in a chilled glass?',
    'The citrus brings acidity and the ginger gives a lingering pungency. Describing both helps a guest choose a flavor they enjoy.',
    'Refrigerator, sealed bottle, serving glass'
  ],
  protein:[
    'What would you check before serving this shake to someone with a food allergy?',
    'The protein comes from peas. The server checks the full ingredient list and the venue’s allergen information before answering a guest’s question.',
    'Refrigerator, labeled bottle, serving glass'
  ],
  energy:[
    'Which figure on the label tells the guest how much caffeine a serving contains?',
    'The guarana extract supplies caffeine. The server checks the amount per serving and whether one bottle holds more than one serving.',
    'Labeled bottle, serving glass'
  ],
  carbonated:[
    'Compare a pour down the side of the glass with one that splashes into the center.',
    'Opening the bottle lowers the pressure above the soda. Splashing gives carbon dioxide more opportunities to escape, leaving less fizz in the glass.',
    'Chilled bottle, tilted glass'
  ],
  fermented:[
    'What do “dry” and “still” each tell a guest about this cider?',
    'This cider has little residual sweetness and no sparkle. Its brisk acidity contrasts with the richness of the cheese.',
    'Chilled cider bottle, cider glass'
  ],
  regional:[
    'Which part of the hibiscus gave this drink its ruby color?',
    'The red cups around the seed pods are called calyces. Their pigments and acids pass into the water and give the finished drink its color and tartness.',
    'Chilled bottle, serving glass'
  ]
};

const shop={
  water:[
    'What can laboratory tests tell us that a clear bottle of water cannot?',
    'A laboratory can test for microbes even in clear water. The lot code links this bottle to the results for its batch.'
  ],
  juice:[
    'If two bottles arrived together, which use-by date should face the shopper first?',
    'The earliest use-by date goes first. Keeping the juice cold slows spoilage even after pasteurization.'
  ],
  milk:[
    'Compare equal volumes of whole and skim milk. Which carton lists more fat?',
    'Whole milk has more fat per 100 mL because the dairy includes a larger share of cream.'
  ],
  wine:[
    'Which tasting note would you associate with a toasted oak barrel?',
    'Toasted oak can contribute aromas of toast, spice or vanilla. The exact flavors depend on the barrel and time in contact with the wood.'
  ],
  beer:[
    'Why might the amount paid at the till include a refundable keg deposit?',
    'The deposit encourages customers to bring the empty keg back. Returning it lets the brewery reuse the keg.'
  ],
  spirits:[
    'Why does another year on this shelf leave the whisky’s stated age unchanged?',
    'The age describes time spent maturing in wood. Time on the shelf does not add another year of contact with the cask.'
  ],
  coffee:[
    'Which way can gas travel through the valve on the sealed bag?',
    'Roasted beans release carbon dioxide. A one-way valve lets gas out of the bag while limiting the air that enters.'
  ],
  tea:[
    'Why keep a pouch of dry tea away from scented goods?',
    'Dry tea can absorb other aromas. A sealed pouch and a shelf away from strong scents help preserve its fragrance.'
  ],
  kombucha:[
    'Why does this live drink need a refrigerated shelf even after sealing?',
    'The live culture can still produce carbon dioxide inside a sealed bottle. Cold storage slows that activity.'
  ],
  health:[
    'How could you compare sugar in a small bottle and a large one?',
    'Compare grams of sugar per 100 mL on both labels. That puts the amounts on the same basis even if the bottles hold different volumes.'
  ],
  protein:[
    'How many servings would you count to find the protein in the whole bottle?',
    'Multiply the grams of protein per serving by the number of servings in the bottle to find the total.'
  ],
  energy:[
    'Which number measures caffeine, and which measures food energy?',
    'Caffeine is measured in milligrams. Calories describe the food energy in the drink.'
  ],
  carbonated:[
    'Why keep a lime soda bottle sealed and cold before the sale?',
    'The seal holds pressure in the bottle, and cold soda keeps more carbon dioxide dissolved.'
  ],
  fermented:[
    'Would a dry cider always have to be still?',
    'Dry cider can sparkle. Dry describes sweetness, while still describes a lack of fizz.'
  ],
  regional:[
    'What plant name would help a shopper recognize flor de jamaica?',
    'Flor de jamaica comes from roselle, a type of hibiscus. The dried red calyces give the drink its color.'
  ]
};

export function stationNotes(station,key,stage){
  if(station.id==='trade-sommelier'){
    const [watch,action,gear]=restaurant[key];
    return {watch,action,gear};
  }
  if(station.id==='trade-retail'){
    const chilled=stage.tools.includes('@Refrigerated display');
    const [watch,action]=shop[key];
    return {
      watch,action,
      gear:chilled?'Refrigerated display, price strip, register':'Stock shelves, price strip, register'
    };
  }
  return station;
}
