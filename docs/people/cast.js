const cast = [
  {
    "name": "Sippy",
    "tab": "Heroes",
    "location": "Test floor",
    "role": "Explorer",
    "kind": "Human",
    "score": [
      4,
      5,
      5
    ],
    "look": "Headphones frame the vest. The high collar and square shoulders run together from the front.",
    "anatomy": "1.78 m human rig with scan-based joints, individually shaped fingers and a separate muscle study. Elbow centers are estimated.",
    "notes": "Soften the outer shoulder line and check fingertip clearance in the dressed pose.",
    "image": "portraits/cast-sippy.webp",
    "count": 1,
    "metrics": "142 skeleton meshes · 361 source muscle surfaces",
    "match": 3
  },
  {
    "name": "Roma",
    "tab": "Heroes",
    "location": "Test floor",
    "role": "Explorer",
    "kind": "Human",
    "score": [
      5,
      5,
      5
    ],
    "look": "Braided headband, curls, hoop earrings and the diagonal strap separate cleanly against the mustard jacket.",
    "anatomy": "1.68 m rig with its own measured pelvis and leg pivots. The lower body uses female reference data. Several upper muscles are adapted.",
    "notes": "Inspect the hip-to-thigh seam beneath the trousers in deep flexion.",
    "image": "portraits/cast-roma.webp",
    "count": 1,
    "metrics": "143 skeleton meshes · 76 original lower-limb muscle surfaces plus adapted upper-body surfaces",
    "match": 4
  },
  {
    "name": "Hummin",
    "tab": "Heroes",
    "location": "Test floor",
    "role": "Robot explorer",
    "kind": "Robot",
    "score": [
      5,
      5,
      5
    ],
    "look": "The cyan face, pale segmented shell and woven scarf read even at thumbnail size. Brass fittings carry the detail closer in.",
    "anatomy": "1.85 m mechanical rig. Distinct wrist, elbow and knee housings explain where the limbs bend. Rated for articulation.",
    "notes": "Keep the scarf clear of the jaw and shoulder shells during turns.",
    "image": "portraits/cast-hummin.webp",
    "count": 1,
    "metrics": "135 parts in the High inspection model",
    "match": 5
  },
  {
    "name": "Sippy",
    "role": "Beverage guide",
    "location": "Villa Solara · Meet the guides",
    "tab": "Astra",
    "look": "Burgundy varsity jacket, headphones, pleated ivory cargos, stitched low-tops.",
    "anatomy": "1.78 m. Distinct chin, cheek and eyelid profiles. Left foot planted, right foot forward, with upper-body sway.",
    "image": "portraits/tours-sippy.webp",
    "count": 1,
    "notes": "Compare the defined jacket seams and cuffs with the vest and scan-based skeleton in Heroes.",
    "score": [
      5,
      5,
      4
    ],
    "kind": "Human",
    "match": 0
  },
  {
    "name": "Roma",
    "role": "Explorer",
    "location": "Villa Solara · Meet the guides",
    "tab": "Astra",
    "look": "Gold jacket, green cargo pants, satchel, pendant, hoop earrings and layered curls.",
    "anatomy": "1.695 m. Weight shifts onto one leg, toe turned out. Hair and hoops follow the head on a delay.",
    "image": "portraits/tours-roma.webp",
    "count": 1,
    "notes": "Compare the loose curl silhouette and asymmetric stance with the taller collar in Heroes.",
    "score": [
      5,
      5,
      4
    ],
    "kind": "Human",
    "match": 1
  },
  {
    "name": "Hummin",
    "role": "AI sommelier",
    "location": "Villa Solara · Meet the guides",
    "tab": "Astra",
    "look": "Enamel shell, luminous visor, woven ochre scarf, apron and field tools.",
    "anatomy": "1.32 m. Shoulder, elbow and wrist pivots on the raised arm. Segmented glove with an opposing thumb.",
    "image": "portraits/tours-hummin.webp",
    "count": 1,
    "notes": "The guide is 53 cm shorter than the walking chassis in Heroes. The waving hand has a particularly clear thumb silhouette.",
    "score": [
      5,
      5,
      4
    ],
    "kind": "Robot",
    "match": 2
  },
  {
    "name": "Harvester",
    "tab": "Village",
    "location": "Vineyard",
    "role": "Grape picker",
    "kind": "Human",
    "score": [
      3,
      3,
      4
    ],
    "look": "Wide straw brim and green shirt read from above. The hand carries a separate grape cluster in the scene.",
    "anatomy": "One arm holds the basket while the other reaches and deposits. The shoulder tops flare above the sleeves.",
    "notes": "Round the shoulder transition and curl the picking fingers around the stem.",
    "image": "portraits/cast-harvester.webp",
    "count": 1
  },
  {
    "name": "Porter",
    "tab": "Village",
    "location": "Quay",
    "role": "Case carrier",
    "kind": "Human",
    "score": [
      3,
      3,
      4
    ],
    "look": "The rust shirt and two-tone vest distinguish a broad build. The vest edges bleed into the shirt.",
    "anatomy": "Two grip targets hold the case. Pelvis and stance respond to the load.",
    "notes": "Give the vest a cleaner opening and show a deeper thumb wrap at the case.",
    "image": "portraits/cast-porter.webp",
    "count": 1
  },
  {
    "name": "Cantina host",
    "tab": "Village",
    "location": "Cantina",
    "role": "Taster",
    "kind": "Human",
    "score": [
      3,
      3,
      4
    ],
    "look": "The bun and swinging apron read well. The bib has a jagged edge against the pale shirt.",
    "anatomy": "Glass position follows the tasting action. Elbow bend and head turn make the sip clear.",
    "notes": "Sharpen the bib boundary and refine glass-stem contact.",
    "image": "portraits/cast-taster.webp",
    "count": 1
  },
  {
    "name": "Cellar worker",
    "tab": "Village",
    "location": "Cellar",
    "role": "Rake operator",
    "kind": "Human",
    "score": [
      3,
      3,
      4
    ],
    "look": "Slate cap, grey hair and a mauve shirt distinguish the worker at the vats.",
    "anatomy": "Both hands follow the rake. A broad chest narrows abruptly at the waist.",
    "notes": "Show more torso rotation on the rake stroke.",
    "image": "portraits/cast-cellar-worker.webp",
    "count": 1
  },
  {
    "name": "Stair walker",
    "tab": "Village",
    "location": "Hillside steps",
    "role": "Pedestrian",
    "kind": "Human",
    "score": [
      3,
      3,
      4
    ],
    "look": "Brick top and a swinging teal skirt create a distinct outline against the stairs.",
    "anatomy": "Separate foot targets and knee bends follow the stair treads. The arms are straight at rest.",
    "notes": "Add some relaxed elbow bend as weight transfers.",
    "image": "portraits/cast-stair-walker.webp",
    "count": 1
  },
  {
    "name": "Oarsman",
    "tab": "Village",
    "location": "Harbor",
    "role": "Rower",
    "kind": "Human",
    "score": [
      3,
      3,
      4
    ],
    "look": "Blue shirt, cap and dark trousers separate the seated figure from the boat.",
    "anatomy": "The hips sit on the thwart and hands track the oars. Forearms taper sharply at the elbow.",
    "notes": "Round the forearm transition and check wrist rotation through the stroke.",
    "image": "portraits/cast-oarsman.webp",
    "count": 1
  },
  {
    "name": "Cantina guest",
    "tab": "Village",
    "location": "Cantina",
    "role": "Guest",
    "kind": "Human",
    "score": [
      3,
      3,
      3
    ],
    "look": "Silver hair and red scarf stand out. The neck is narrow against the shirt.",
    "anatomy": "A raised hand, gaze and chest movement cue conversation. Fingers remain fairly straight.",
    "notes": "Vary the curl of the fingers in the talking pose.",
    "image": "portraits/cast-cantina-guest.webp",
    "count": 1
  },
  {
    "name": "Cantina neighbors",
    "tab": "Village",
    "location": "Cantina",
    "role": "Background trio",
    "kind": "Human",
    "score": [
      2,
      2,
      2
    ],
    "look": "Three scales of one low-detail vest model. Facial features disappear up close.",
    "anatomy": "Three staggered copies use a 24-frame pose loop baked from one talk rig.",
    "notes": "Keep them distant or add a second silhouette to break repetition.",
    "image": "portraits/cast-talk.webp",
    "count": 3
  },
  {
    "name": "Pier hand",
    "tab": "Village",
    "location": "Tidelight Coast",
    "role": "Dock worker",
    "kind": "Human",
    "score": [
      3,
      3,
      3
    ],
    "look": "Light sleeves contrast with the vest. A narrow band of hair sits high on the forehead.",
    "anatomy": "Standing conversation uses an open hand and mostly straight off arm. Shares a wardrobe with the cooper.",
    "notes": "Offset the shoulders and add a clearer resting shift at the hips.",
    "image": "portraits/cast-pier-hand.webp",
    "count": 1
  },
  {
    "name": "Terrace taster",
    "tab": "Village",
    "location": "Tidelight Coast",
    "role": "Taster",
    "kind": "Human",
    "score": [
      3,
      3,
      4
    ],
    "look": "Grey hair and red scarf repeat the cantina guest palette. The glass distinguishes the role.",
    "anatomy": "The tasting action combines a bent arm and head turn on the shared worker rig.",
    "notes": "Change the scarf or hairstyle to distinguish this taster from the guest.",
    "image": "portraits/cast-terrace-taster.webp",
    "count": 1
  },
  {
    "name": "Cooper",
    "tab": "Village",
    "location": "Sip Creek",
    "role": "Cask inspector",
    "kind": "Human",
    "score": [
      3,
      4,
      4
    ],
    "look": "Dark vest and pale sleeves frame the reaching arms. The two hands stand out against barrel wood.",
    "anatomy": "The knees lower the torso. Both palms follow the actual stave surface during inspection.",
    "notes": "Preserve this hand placement while softening the shoulder contour.",
    "image": "portraits/cast-cooper.webp",
    "count": 1
  },
  {
    "name": "Grape picker",
    "role": "Estate crew",
    "location": "Vineyard",
    "tab": "Astra",
    "look": "Straw hat, cream buttoned shirt, blue-grey trousers.",
    "anatomy": "The torso leans into the vines. Both elbow chains track the grapes. The shoulders remain visibly angular.",
    "image": "portraits/tours-astra01.webp",
    "count": 1,
    "notes": "Estate outfit. The studio render isolates the body, so scene props are omitted.",
    "score": [
      3,
      3,
      3
    ],
    "kind": "Human"
  },
  {
    "name": "Grape carrier",
    "role": "Estate crew",
    "location": "Vineyard",
    "tab": "Astra",
    "look": "Straw hat, ochre shirt and indigo apron.",
    "anatomy": "Elbows reach to both ends of a shallow lug. The load bobs with the stride, but the shoulders sit high.",
    "image": "portraits/tours-astra02.webp",
    "count": 1,
    "notes": "Tool or load removed in this portrait. Check the shoulder caps where the sleeves meet the torso.",
    "score": [
      3,
      3,
      3
    ],
    "kind": "Human"
  },
  {
    "name": "Press operator",
    "role": "Estate crew",
    "location": "Basket press",
    "tab": "Astra",
    "look": "Blue cap, beard, watch and dark apron.",
    "anatomy": "One hand tracks the moving lever and the other stays fixed. The elbow bends read clearly despite blocky sleeves.",
    "image": "portraits/tours-astra03.webp",
    "count": 1,
    "notes": "Tool or load removed in this portrait. Check the shoulder caps where the sleeves meet the torso.",
    "score": [
      3,
      3,
      4
    ],
    "kind": "Human"
  },
  {
    "name": "Path walker • near",
    "role": "Estate crew",
    "location": "Villa drive",
    "tab": "Astra",
    "look": "Grey beard, pale blue shirt and brown apron.",
    "anatomy": "Tangent turns on the curved path. Knees and heels rise out of phase, while arms swing from pronounced shoulder caps.",
    "image": "portraits/tours-astra04.webp",
    "count": 1,
    "notes": "Estate outfit. The studio render isolates the body, so scene props are omitted.",
    "score": [
      3,
      3,
      3
    ],
    "kind": "Human"
  },
  {
    "name": "Path walker • far",
    "role": "Estate crew",
    "location": "Villa drive",
    "tab": "Astra",
    "look": "Brimmed straw hat with a band, rolled cream sleeves.",
    "anatomy": "A second offset walking loop. Bent knees and swinging hands are readable, with little heel articulation.",
    "image": "portraits/tours-astra05.webp",
    "count": 1,
    "notes": "Estate outfit. The studio render isolates the body, so scene props are omitted.",
    "score": [
      3,
      3,
      3
    ],
    "kind": "Human"
  },
  {
    "name": "Terrace pourer",
    "role": "Estate crew",
    "location": "Terrace",
    "tab": "Astra",
    "look": "Tied-back hair, white blouse, wine-red apron, slim wristwatch.",
    "anatomy": "The bottle hand wraps around a tilted axis with four fingers and a thumb. The free hand braces against the table.",
    "image": "portraits/tours-astra06.webp",
    "count": 1,
    "notes": "Estate outfit. The studio render isolates the body, so scene props are omitted.",
    "score": [
      4,
      4,
      4
    ],
    "kind": "Human"
  },
  {
    "name": "Hall walker",
    "role": "Estate crew",
    "location": "Fermentation hall",
    "tab": "Astra",
    "look": "Ochre shirt, brimmed hat and apron. Matches the carrier.",
    "anatomy": "The hip-to-ankle chain solves the knee bend along an elliptical route. The hands swing freely without the crate.",
    "image": "portraits/tours-astra07.webp",
    "count": 1,
    "notes": "Estate outfit. The studio render isolates the body, so scene props are omitted.",
    "score": [
      3,
      3,
      3
    ],
    "kind": "Human"
  },
  {
    "name": "Paddle operator",
    "role": "Estate crew",
    "location": "Fermentation hall",
    "tab": "Astra",
    "look": "Hair bun, white shirt, burgundy apron and watch.",
    "anatomy": "Both wrists follow the paddle shaft. Each hand wraps four jointed fingers beneath it and opposes the thumb.",
    "image": "portraits/tours-astra08.webp",
    "count": 1,
    "notes": "Tool or load removed in this portrait. Check the shoulder caps where the sleeves meet the torso.",
    "score": [
      4,
      4,
      4
    ],
    "kind": "Human"
  },
  {
    "name": "Cellar walker",
    "role": "Estate crew",
    "location": "Barrel cellar",
    "tab": "Astra",
    "look": "Beard, cap and blue shirt. Same profile as the press operator.",
    "anatomy": "The walker uses the same gait as the hall counterpart, with pronounced elbow and knee segments.",
    "image": "portraits/tours-astra09.webp",
    "count": 1,
    "notes": "Estate outfit. The studio render isolates the body, so scene props are omitted.",
    "score": [
      3,
      3,
      3
    ],
    "kind": "Human"
  },
  {
    "name": "Barrel sampler",
    "role": "Estate crew",
    "location": "Barrel cellar",
    "tab": "Astra",
    "look": "Silver hair, beard, pale shirt and brown apron.",
    "anatomy": "A strong forward bend and two extended arms frame the tap. One hand rotates but fingers use the standard grip.",
    "image": "portraits/tours-astra10.webp",
    "count": 1,
    "notes": "Estate outfit. The studio render isolates the body, so scene props are omitted.",
    "score": [
      3,
      3,
      3
    ],
    "kind": "Human"
  },
  {
    "name": "Chef Leo",
    "role": "Riverside stall",
    "location": "Riverside stall",
    "look": "Pleated toque, spoon, copper mustache and red kerchief.",
    "anatomy": "Square face, strong nose, soft eyes. Spoon tracks one wrist. Tall hat follows nods.",
    "image": "portraits/uni-0.webp",
    "count": 1,
    "notes": "Outdoor profile · Stall chef.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "49,470 body triangles",
    "match": 168
  },
  {
    "name": "Zuri",
    "role": "Water Academy",
    "location": "Water bridge",
    "look": "Straw hat, blue shirt, two capped samples.",
    "anatomy": "Round face, lifted nose, almond eyes. Opposing wrist lifts hold the two vials.",
    "image": "portraits/uni-1.webp",
    "count": 1,
    "notes": "Outdoor profile · Water student.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "59,740 body triangles",
    "match": 169
  },
  {
    "name": "Nina",
    "role": "Dining terrace",
    "location": "Dining terrace",
    "look": "High curls, plum bow and long paddle.",
    "anatomy": "Diamond face, low nose, open eyes. Staggered grips follow one rigid paddle.",
    "image": "portraits/uni-2.webp",
    "count": 1,
    "notes": "Outdoor profile · Terrace server.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "68,878 body triangles",
    "match": 170
  },
  {
    "name": "Gus",
    "role": "Sunset guest",
    "location": "Dining terrace",
    "look": "Ginger beard, pink wrap and camel cardigan.",
    "anatomy": "Oblong face, straight nose, hooded eyes. Shared idle stance with a turning head.",
    "image": "portraits/uni-3.webp",
    "count": 1,
    "notes": "Outdoor profile · Dinner guest.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ],
    "metrics": "52,880 body triangles",
    "match": 171
  },
  {
    "name": "Rosa",
    "role": "Library researcher",
    "location": "Library",
    "look": "Sculpted waves, teal jacket and open booklet.",
    "anatomy": "Pear face, lifted nose, deep eyes. Fixed booklet grip and reading posture.",
    "image": "portraits/uni-4.webp",
    "count": 1,
    "notes": "Outdoor profile · Field notes.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ],
    "metrics": "51,056 body triangles",
    "match": 172
  },
  {
    "name": "Ben",
    "role": "Beer Academy",
    "location": "Brewhouse",
    "look": "Blue cap and windowpane check under a leather apron.",
    "anatomy": "Tapered face, strong nose, soft eyes. Shared idle stance with a turning head.",
    "image": "portraits/uni-5.webp",
    "count": 1,
    "notes": "Outdoor profile · Brewing student · Inspect eye visibility beneath the brim from above.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      3,
      4,
      3
    ],
    "metrics": "49,840 body triangles",
    "match": 173
  },
  {
    "name": "Pia",
    "role": "Juice Academy",
    "location": "Orchard",
    "look": "Twin braids, broad field hat and rose check.",
    "anatomy": "Angular face, short nose, level eyes. Shared idle stance with a turning head.",
    "image": "portraits/uni-6.webp",
    "count": 1,
    "notes": "Outdoor profile · Orchard student.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ],
    "metrics": "55,212 body triangles",
    "match": 174
  },
  {
    "name": "Samir",
    "role": "Health Academy",
    "location": "Lab",
    "look": "Twists, glasses and mint wrap over pinstripes.",
    "anatomy": "Broad face, low nose, almond eyes. Fixed booklet grip and reading posture.",
    "image": "portraits/uni-7.webp",
    "count": 1,
    "notes": "Outdoor profile · Health student.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      5,
      3
    ],
    "metrics": "59,280 body triangles",
    "match": 175
  },
  {
    "name": "Iris",
    "role": "Café staff",
    "location": "Café",
    "look": "Cropped bob, mint blouse and plum ribbon.",
    "anatomy": "Heart face, aquiline nose, arched eyes. Shared idle stance with a turning head.",
    "image": "portraits/uni-8.webp",
    "count": 1,
    "notes": "Outdoor profile · On break.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ],
    "metrics": "55,938 body triangles",
    "match": 176
  },
  {
    "name": "Mina",
    "role": "Cask student",
    "location": "Café",
    "look": "Plait, wine-red layers, pack and folded map.",
    "anatomy": "Oblong face, broad nose, lifted eyes. Fixed booklet grip and reading posture.",
    "image": "portraits/uni-9.webp",
    "count": 1,
    "notes": "Outdoor profile · Reading a map.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ],
    "metrics": "53,728 body triangles",
    "match": 177
  },
  {
    "name": "Liv",
    "role": "Field sketcher",
    "location": "Riverside",
    "look": "Ponytail, blue plaid and honey scarf.",
    "anatomy": "Round face, short nose, level eyes. Walking stride with booklet grip.",
    "image": "portraits/uni-10.webp",
    "count": 1,
    "notes": "Outdoor profile · Riverside walk.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ],
    "metrics": "52,154 body triangles",
    "match": 178
  },
  {
    "name": "Dev",
    "role": "Source student",
    "location": "Bridge",
    "look": "Blue cap and teal gingham with side pouch.",
    "anatomy": "Diamond face, straight nose, open eyes. Arm swing and foot placement on route.",
    "image": "portraits/uni-11.webp",
    "count": 1,
    "notes": "Outdoor profile · Bridge walk.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      3,
      3
    ],
    "metrics": "46,258 body triangles",
    "match": 179
  },
  {
    "name": "Fern",
    "role": "Coffee student",
    "location": "Café table",
    "look": "Short pixie, green print and yellow kerchief.",
    "anatomy": "Square face, rounded nose, almond eyes. Bent legs and a small table gesture.",
    "image": "portraits/uni-12.webp",
    "count": 1,
    "notes": "Outdoor profile · Coffee break.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "52,158 body triangles",
    "match": 180
  },
  {
    "name": "Jo",
    "role": "Tea student",
    "location": "Café table",
    "look": "Loose waves, round glasses and rust pinstripes.",
    "anatomy": "Oval face, lifted nose, soft eyes. Bent legs and a small table gesture.",
    "image": "portraits/uni-13.webp",
    "count": 1,
    "notes": "Outdoor profile · Tea break.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "56,106 body triangles",
    "match": 181
  },
  {
    "name": "Maia",
    "role": "Cellar apprentice",
    "location": "Cask lane",
    "look": "Ringlets framing a wine apron.",
    "anatomy": "Broad face, short nose, hooded eyes. Arm swing and foot placement on route.",
    "image": "portraits/uni-14.webp",
    "count": 1,
    "notes": "Outdoor profile · Cask walk.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ],
    "metrics": "68,360 body triangles",
    "match": 182
  },
  {
    "name": "Hugo",
    "role": "Orchard keeper",
    "location": "Orchard",
    "look": "Straw hat, goatee and green check.",
    "anatomy": "Pear face, strong nose, arched eyes. Arm swing and foot placement on route.",
    "image": "portraits/uni-15.webp",
    "count": 1,
    "notes": "Outdoor profile · Orchard walk.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ],
    "metrics": "50,322 body triangles",
    "match": 183
  },
  {
    "name": "Finn",
    "role": "Library assistant",
    "location": "Campus path",
    "look": "Flat cap, rust jacket and shoulder straps.",
    "anatomy": "Oblong face, low nose, level eyes. Walking stride with booklet grip.",
    "image": "portraits/uni-16.webp",
    "count": 1,
    "notes": "Outdoor profile · Campus walk.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ],
    "metrics": "46,956 body triangles",
    "match": 184
  },
  {
    "name": "Mei",
    "role": "Glasshouse gardener",
    "location": "Glasshouse",
    "look": "High bun, mint shirt and leaf-green apron.",
    "anatomy": "Tapered face, broad nose, open eyes. Arm swing and foot placement on route.",
    "image": "portraits/uni-17.webp",
    "count": 1,
    "notes": "Outdoor profile · Palm walk.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ],
    "metrics": "58,040 body triangles",
    "match": 185
  },
  {
    "name": "Ruth",
    "role": "Pond observer",
    "location": "Lily pond",
    "look": "Ringlets, round glasses and petrol scarf.",
    "anatomy": "Angular face, aquiline nose, deep eyes. Walking stride with booklet grip.",
    "image": "portraits/uni-18.webp",
    "count": 1,
    "notes": "Outdoor profile · Pond walk.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ],
    "metrics": "65,198 body triangles",
    "match": 186
  },
  {
    "name": "Kofi",
    "role": "Lab assistant",
    "location": "Lab",
    "look": "Round glasses and lightning crest on navy.",
    "anatomy": "Heart face, low nose, level eyes. Arm swing and foot placement on route.",
    "image": "portraits/uni-19.webp",
    "count": 1,
    "notes": "Outdoor profile · Lab walk.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ],
    "metrics": "52,008 body triangles",
    "match": 187
  },
  {
    "name": "Elio",
    "role": "Café host",
    "location": "Café",
    "look": "Straw hat, mustache and burgundy bow.",
    "anatomy": "Square face, strong nose, lifted eyes. Arm swing and foot placement on route.",
    "image": "portraits/uni-20.webp",
    "count": 1,
    "notes": "Outdoor profile · Café walk.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ],
    "metrics": "51,600 body triangles",
    "match": 188
  },
  {
    "name": "Tess",
    "role": "Market student",
    "location": "Market path",
    "look": "Top knot, gold jacket and pack.",
    "anatomy": "Pear face, short nose, soft eyes. Arm swing and foot placement on route.",
    "image": "portraits/uni-21.webp",
    "count": 1,
    "notes": "Outdoor profile · Market walk.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      3,
      3
    ],
    "metrics": "51,572 body triangles",
    "match": 189
  },
  {
    "name": "Ari",
    "role": "Source student",
    "location": "Orchard crossing",
    "look": "Waves, moss-green jacket and book.",
    "anatomy": "Oval face, rounded nose, deep eyes. Walking stride with booklet grip.",
    "image": "portraits/uni-22.webp",
    "count": 1,
    "notes": "Outdoor profile · Orchard crossing.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ],
    "metrics": "52,484 body triangles",
    "match": 190
  },
  {
    "name": "Lena",
    "role": "Terrace staff",
    "location": "Dining crossing",
    "look": "Auburn plait and burgundy apron.",
    "anatomy": "Oblong face, lifted nose, almond eyes. Arm swing and foot placement on route.",
    "image": "portraits/uni-23.webp",
    "count": 1,
    "notes": "Outdoor profile · Dining crossing.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ],
    "metrics": "58,394 body triangles",
    "match": 191
  },
  {
    "name": "Bea",
    "role": "Harvest student",
    "location": "Stall approach",
    "look": "Wide straw brim, honey check and black straps.",
    "anatomy": "Heart face, straight nose, deep eyes. Arm swing and foot placement on route.",
    "image": "portraits/uni-24.webp",
    "count": 1,
    "notes": "Outdoor profile · Harvest class.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ],
    "metrics": "55,064 body triangles",
    "match": 192
  },
  {
    "name": "Omar",
    "role": "Quay steward",
    "location": "Quay",
    "look": "Twists, short beard and ochre kerchief.",
    "anatomy": "Broad face, aquiline nose, level eyes. Arm swing and foot placement on route.",
    "image": "portraits/uni-25.webp",
    "count": 1,
    "notes": "Outdoor profile · Quay walk.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      3,
      3
    ],
    "metrics": "60,806 body triangles",
    "match": 193
  },
  {
    "name": "Sylvie",
    "role": "Campus archivist",
    "location": "Compass Court",
    "look": "Straw hat, round frames and mint print.",
    "anatomy": "Diamond face, rounded nose, hooded eyes. Arm swing and foot placement on route.",
    "image": "portraits/uni-26.webp",
    "count": 1,
    "notes": "Outdoor profile · Library walk.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ],
    "metrics": "55,098 body triangles",
    "match": 194
  },
  {
    "name": "Malik",
    "role": "Campus host",
    "location": "Compass Court",
    "look": "Center part, mustache and gold bow.",
    "anatomy": "Tapered face, straight nose, lifted eyes. Arm swing and foot placement on route.",
    "image": "portraits/uni-27.webp",
    "count": 1,
    "notes": "Outdoor profile · North quay.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ],
    "metrics": "52,690 body triangles",
    "match": 195
  },
  {
    "name": "Kit",
    "role": "Cask student",
    "location": "Southwest bridge",
    "look": "High quiff and dark teal jacket.",
    "anatomy": "Oval face, broad nose, arched eyes. Arm swing and foot placement on route.",
    "image": "portraits/uni-28.webp",
    "count": 1,
    "notes": "Outdoor profile · Southwest crossing.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ],
    "metrics": "48,648 body triangles",
    "match": 196
  },
  {
    "name": "Inês",
    "role": "Culture apprentice",
    "location": "Southeast bridge",
    "look": "Waves and pink ribbon over a plum apron.",
    "anatomy": "Round face, aquiline nose, deep eyes. Arm swing and foot placement on route.",
    "image": "portraits/uni-29.webp",
    "count": 1,
    "notes": "Outdoor profile · Southeast crossing.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ],
    "metrics": "58,696 body triangles",
    "match": 197
  },
  {
    "name": "Suki",
    "role": "First-year student",
    "location": "Compass Court",
    "look": "Newsboy cap, violet stripes and pack.",
    "anatomy": "Angular face, short nose, soft eyes. Arm swing and foot placement on route.",
    "image": "portraits/uni-30.webp",
    "count": 1,
    "notes": "Outdoor profile · Compass walk.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ],
    "metrics": "48,966 body triangles",
    "match": 198
  },
  {
    "name": "Mira",
    "role": "University guide",
    "location": "Welcome Road",
    "look": "Straw hat, dark curls, gold scarf and teal apron.",
    "anatomy": "Heart face, lifted nose, open eyes. Elbow-led wave, open palm and wrist roll.",
    "image": "portraits/uni-31.webp",
    "count": 1,
    "notes": "Outdoor profile · Welcome guide.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "57,216 body triangles",
    "match": 199
  },
  {
    "name": "Theo",
    "role": "Riverside guide",
    "location": "Riverside",
    "look": "Quiff, close beard, bow and striped waistcoat.",
    "anatomy": "Square face, aquiline nose, deep eyes. Elbow-led wave, open palm and wrist roll.",
    "image": "portraits/uni-32.webp",
    "count": 1,
    "notes": "Outdoor profile · Riverside guide.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "54,690 body triangles",
    "match": 200
  },
  {
    "name": "Inés",
    "role": "Guild guide",
    "location": "Compass Court",
    "look": "Silver bob, round glasses, ribbon and teal book.",
    "anatomy": "Broad face, rounded nose, almond eyes. Wrists meet opposing book edges.",
    "image": "portraits/uni-33.webp",
    "count": 1,
    "notes": "Outdoor profile · Compass guide.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "59,766 body triangles",
    "match": 201
  },
  {
    "name": "Flora",
    "role": "Vineyard picker",
    "location": "Wine route",
    "look": "Low straw brim and gold check.",
    "anatomy": "Oval face, straight nose, soft eyes. Torso tips forward as hands alternate.",
    "image": "portraits/uni-34.webp",
    "count": 1,
    "notes": "Outdoor profile · Harvest picker · Inspect eye visibility beneath the brim from above.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "49,680 body triangles",
    "match": 202
  },
  {
    "name": "Nico",
    "role": "Grape sorter",
    "location": "Wine route",
    "look": "Close fade, blue cap and burgundy apron.",
    "anatomy": "Diamond face, short nose, lifted eyes. Torso tips forward as hands alternate.",
    "image": "portraits/uni-35.webp",
    "count": 1,
    "notes": "Outdoor profile · Grape sorter · Inspect eye visibility beneath the brim from above.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "49,840 body triangles",
    "match": 203
  },
  {
    "name": "Dante",
    "role": "Crush pad operator",
    "location": "Wine route",
    "look": "Twists, beard, ochre check and wide crate.",
    "anatomy": "Pear face, strong nose, hooded eyes. Both hands target the crate handles.",
    "image": "portraits/uni-36.webp",
    "count": 1,
    "notes": "Outdoor profile · Crush pad operator.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "68,328 body triangles",
    "match": 204
  },
  {
    "name": "Alba",
    "role": "Wine fermentation lead",
    "location": "Wine route",
    "look": "Tied-up hair, wine apron and two-handed paddle.",
    "anatomy": "Angular face, low nose, arched eyes. Staggered grips follow one rigid paddle.",
    "image": "portraits/uni-37.webp",
    "count": 1,
    "notes": "Outdoor profile · Fermentation lead.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "60,128 body triangles",
    "match": 205
  },
  {
    "name": "Saul",
    "role": "Basket press operator",
    "location": "Wine route",
    "look": "Low cap, handlebar mustache and brown apron.",
    "anatomy": "Oblong face, rounded nose, level eyes. Shallow bend and staggered reaches.",
    "image": "portraits/uni-38.webp",
    "count": 1,
    "notes": "Outdoor profile · Basket press operator · Inspect eye visibility beneath the brim from above.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "52,248 body triangles",
    "match": 206
  },
  {
    "name": "Enzo",
    "role": "Wine cellar hand",
    "location": "Wine route",
    "look": "Grey hair, beard, round glasses and cream shirt.",
    "anatomy": "Round face, broad nose, deep eyes. Shallow bend and staggered reaches.",
    "image": "portraits/uni-39.webp",
    "count": 1,
    "notes": "Outdoor profile · Cellar hand.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "60,416 body triangles",
    "match": 207
  },
  {
    "name": "Noor",
    "role": "Wine analyst",
    "location": "Wine route",
    "look": "Puffed curls, round glasses and navy crest.",
    "anatomy": "Tapered face, strong nose, almond eyes. The wrists lift opposite glass stems.",
    "image": "portraits/uni-40.webp",
    "count": 1,
    "notes": "Outdoor profile · Cellar analyst.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "69,410 body triangles",
    "match": 208
  },
  {
    "name": "Vera",
    "role": "Bottling operator",
    "location": "Wine route",
    "look": "Blue cap and pink shirt under a burgundy apron.",
    "anatomy": "Square face, short nose, hooded eyes. Shallow bend and staggered reaches.",
    "image": "portraits/uni-41.webp",
    "count": 1,
    "notes": "Outdoor profile · Bottling operator · Inspect eye visibility beneath the brim from above.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "55,288 body triangles",
    "match": 209
  },
  {
    "name": "Mara",
    "role": "Dairy receiver",
    "location": "Source &amp; Cask",
    "look": "Braids, broad brim, green apron and loaded crate.",
    "anatomy": "Oblong face, straight nose, open eyes. Both hands target the crate handles.",
    "image": "portraits/uni-42.webp",
    "count": 1,
    "notes": "Outdoor profile · Mara.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "56,992 body triangles",
    "match": 210
  },
  {
    "name": "Arlo",
    "role": "Dairy technician",
    "location": "Source &amp; Cask",
    "look": "Cap, chin beard and blue apron.",
    "anatomy": "Diamond face, aquiline nose, soft eyes. The wrists lift opposite glass stems.",
    "image": "portraits/uni-43.webp",
    "count": 1,
    "notes": "Outdoor profile · Arlo.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "55,596 body triangles",
    "match": 211
  },
  {
    "name": "Sol",
    "role": "Orange sorter",
    "location": "Source &amp; Cask",
    "look": "Gold pattern and teal apron beneath a straw hat.",
    "anatomy": "Broad face, short nose, lifted eyes. Torso tips forward as hands alternate.",
    "image": "portraits/uni-44.webp",
    "count": 1,
    "notes": "Outdoor profile · Sol · Inspect eye visibility beneath the brim from above.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "54,496 body triangles",
    "match": 212
  },
  {
    "name": "Inez",
    "role": "Water technician",
    "location": "Source &amp; Cask",
    "look": "Short hair, glasses, teal apron and paired samples.",
    "anatomy": "Oval face, strong nose, deep eyes. The wrists lift opposite glass stems.",
    "image": "portraits/uni-45.webp",
    "count": 1,
    "notes": "Outdoor profile · Inez.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "59,520 body triangles",
    "match": 213
  },
  {
    "name": "Tomas",
    "role": "Maltster",
    "location": "Source &amp; Cask",
    "look": "Full beard, red check and crate.",
    "anatomy": "Angular face, rounded nose, hooded eyes. Both hands target the crate handles.",
    "image": "portraits/uni-46.webp",
    "count": 1,
    "notes": "Outdoor profile · Tomas.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "57,700 body triangles",
    "match": 214
  },
  {
    "name": "Aline",
    "role": "Mash operator",
    "location": "Source &amp; Cask",
    "look": "Blue cap, brown apron and tall paddle.",
    "anatomy": "Pear face, low nose, open eyes. Staggered grips follow one rigid paddle.",
    "image": "portraits/uni-47.webp",
    "count": 1,
    "notes": "Outdoor profile · Aline.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "57,414 body triangles",
    "match": 215
  },
  {
    "name": "Ellis",
    "role": "Ale brewer",
    "location": "Source &amp; Cask",
    "look": "Curtain fringe, glasses and red apron.",
    "anatomy": "Heart face, straight nose, almond eyes. The wrists lift opposite glass stems.",
    "image": "portraits/uni-48.webp",
    "count": 1,
    "notes": "Outdoor profile · Ellis.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "58,164 body triangles",
    "match": 216
  },
  {
    "name": "Luca",
    "role": "Cask keeper",
    "location": "Source &amp; Cask",
    "look": "Low cap, mustache and blue shirt.",
    "anatomy": "Square face, rounded nose, soft eyes. Shallow bend and staggered reaches.",
    "image": "portraits/uni-49.webp",
    "count": 1,
    "notes": "Outdoor profile · Luca · Inspect eye visibility beneath the brim from above.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "52,248 body triangles",
    "match": 217
  },
  {
    "name": "Esme",
    "role": "Whisky blender",
    "location": "Source &amp; Cask",
    "look": "High knot, purple bow and matching apron.",
    "anatomy": "Tapered face, lifted nose, level eyes. Wrist tilts the bottle over a glass.",
    "image": "portraits/uni-50.webp",
    "count": 1,
    "notes": "Outdoor profile · Esme.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "58,746 body triangles",
    "match": 218
  },
  {
    "name": "Luz",
    "role": "Coffee picker",
    "location": "Steep &amp; Energy",
    "look": "Dark curls, gold check and straw hat.",
    "anatomy": "Broad face, low nose, deep eyes. Torso tips forward as hands alternate.",
    "image": "portraits/uni-51.webp",
    "count": 1,
    "notes": "Outdoor profile · Coffee picker · Inspect eye visibility beneath the brim from above.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "57,056 body triangles",
    "match": 219
  },
  {
    "name": "Jules",
    "role": "Green coffee grader",
    "location": "Steep &amp; Energy",
    "look": "Cap, round frames and leaf-green apron.",
    "anatomy": "Oblong face, aquiline nose, hooded eyes. Torso tips forward as hands alternate.",
    "image": "portraits/uni-52.webp",
    "count": 1,
    "notes": "Outdoor profile · Green coffee grader · Inspect eye visibility beneath the brim from above.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "51,832 body triangles",
    "match": 220
  },
  {
    "name": "Asha",
    "role": "Tea picker",
    "location": "Steep &amp; Energy",
    "look": "Plait, straw hat and green apron.",
    "anatomy": "Angular face, broad nose, almond eyes. Torso tips forward as hands alternate.",
    "image": "portraits/uni-53.webp",
    "count": 1,
    "notes": "Outdoor profile · Tea picker · Inspect eye visibility beneath the brim from above.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "54,598 body triangles",
    "match": 221
  },
  {
    "name": "Ren",
    "role": "Tea brewer",
    "location": "Steep &amp; Energy",
    "look": "Grey hair, goatee and teal apron.",
    "anatomy": "Round face, straight nose, soft eyes. Staggered grips follow one rigid paddle.",
    "image": "portraits/uni-54.webp",
    "count": 1,
    "notes": "Outdoor profile · Tea brewer.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "57,232 body triangles",
    "match": 222
  },
  {
    "name": "Iona",
    "role": "Kombucha attendant",
    "location": "Steep &amp; Energy",
    "look": "Bob under a blue cap and paired glasses.",
    "anatomy": "Diamond face, rounded nose, lifted eyes. The wrists lift opposite glass stems.",
    "image": "portraits/uni-55.webp",
    "count": 1,
    "notes": "Outdoor profile · Cellar attendant.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "59,756 body triangles",
    "match": 223
  },
  {
    "name": "Robin",
    "role": "Produce grader",
    "location": "Steep &amp; Energy",
    "look": "Straw hat, check shirt and beard.",
    "anatomy": "Heart face, short nose, level eyes. Torso tips forward as hands alternate.",
    "image": "portraits/uni-56.webp",
    "count": 1,
    "notes": "Outdoor profile · Produce grader · Inspect eye visibility beneath the brim from above.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "54,816 body triangles",
    "match": 224
  },
  {
    "name": "Dara",
    "role": "Pulse grower",
    "location": "Steep &amp; Energy",
    "look": "Blue cap, pale shirt and lightning crest.",
    "anatomy": "Square face, broad nose, arched eyes. Torso tips forward as hands alternate.",
    "image": "portraits/uni-57.webp",
    "count": 1,
    "notes": "Outdoor profile · Pulse grower · Inspect eye visibility beneath the brim from above.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "54,976 body triangles",
    "match": 225
  },
  {
    "name": "Cam",
    "role": "Guarana grader",
    "location": "Steep &amp; Energy",
    "look": "Side part and round frames above a navy apron.",
    "anatomy": "Pear face, lifted nose, almond eyes. Torso tips forward as hands alternate.",
    "image": "portraits/uni-58.webp",
    "count": 1,
    "notes": "Outdoor profile · Seed grader.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "54,328 body triangles",
    "match": 226
  },
  {
    "name": "Jin",
    "role": "Juice operator",
    "location": "Steep &amp; Energy",
    "look": "Braids, cap and two contrasting samples.",
    "anatomy": "Broad face, strong nose, hooded eyes. The wrists lift opposite glass stems.",
    "image": "portraits/uni-59.webp",
    "count": 1,
    "notes": "Outdoor profile · Juice operator · Inspect eye visibility beneath the brim from above.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "56,424 body triangles",
    "match": 227
  },
  {
    "name": "Noa",
    "role": "Ingredient technician",
    "location": "Steep &amp; Energy",
    "look": "Quiff, stubble and dark frames.",
    "anatomy": "Oval face, low nose, soft eyes. Wrist tilts the bottle over a glass.",
    "image": "portraits/uni-60.webp",
    "count": 1,
    "notes": "Outdoor profile · Ingredient technician.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "55,282 body triangles",
    "match": 228
  },
  {
    "name": "Max",
    "role": "Case packer",
    "location": "Steep &amp; Energy",
    "look": "Blue cap, plait and teal book.",
    "anatomy": "Angular face, lifted nose, open eyes. Wrists meet opposing book edges.",
    "image": "portraits/uni-61.webp",
    "count": 1,
    "notes": "Outdoor profile · Dispatch packer.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "56,594 body triangles",
    "match": 229
  },
  {
    "name": "Lila",
    "role": "Cider apple grader",
    "location": "Trade &amp; service",
    "look": "Low cap, mustache and rose check.",
    "anatomy": "Diamond face, aquiline nose, almond eyes. Torso tips forward as hands alternate.",
    "image": "portraits/uni-62.webp",
    "count": 1,
    "notes": "Outdoor profile · Orchard grader · Inspect eye visibility beneath the brim from above.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "51,616 body triangles",
    "match": 230
  },
  {
    "name": "Joss",
    "role": "Cider taster",
    "location": "Trade &amp; service",
    "look": "Ponytail, plum bow and two tasting glasses.",
    "anatomy": "Round face, strong nose, arched eyes. The wrists lift opposite glass stems.",
    "image": "portraits/uni-63.webp",
    "count": 1,
    "notes": "Outdoor profile · Cider taster.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "59,116 body triangles",
    "match": 231
  },
  {
    "name": "Marisol",
    "role": "Agua fresca maker",
    "location": "Trade &amp; service",
    "look": "Silver twists, gold shirt and dark apron.",
    "anatomy": "Pear face, broad nose, level eyes. Staggered grips follow one rigid paddle.",
    "image": "portraits/uni-64.webp",
    "count": 1,
    "notes": "Outdoor profile · Agua fresca maker.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "63,924 body triangles",
    "match": 232
  },
  {
    "name": "Alex",
    "role": "Quality analyst",
    "location": "Trade &amp; service",
    "look": "Pixie cut, glasses and lavender shirt.",
    "anatomy": "Tapered face, straight nose, deep eyes. The wrists lift opposite glass stems.",
    "image": "portraits/uni-65.webp",
    "count": 1,
    "notes": "Outdoor profile · Quality analyst.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "59,200 body triangles",
    "match": 233
  },
  {
    "name": "Lee",
    "role": "Shipping clerk",
    "location": "Trade &amp; service",
    "look": "Fade, chin beard and two-hand crate.",
    "anatomy": "Oval face, short nose, open eyes. Both hands target the crate handles.",
    "image": "portraits/uni-66.webp",
    "count": 1,
    "notes": "Outdoor profile · Shipping clerk.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "55,844 body triangles",
    "match": 234
  },
  {
    "name": "Joan",
    "role": "Receiving supervisor",
    "location": "Trade &amp; service",
    "look": "Silver bob, glasses and teal field book.",
    "anatomy": "Angular face, straight nose, soft eyes. Wrists meet opposing book edges.",
    "image": "portraits/uni-67.webp",
    "count": 1,
    "notes": "Outdoor profile · Receiving supervisor.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "64,084 body triangles",
    "match": 235
  },
  {
    "name": "Viktor",
    "role": "Retail specialist",
    "location": "Trade &amp; service",
    "look": "Side part, mustache, narrow tie and patterned vest.",
    "anatomy": "Oblong face, strong nose, almond eyes. Wrists meet opposing book edges.",
    "image": "portraits/uni-68.webp",
    "count": 1,
    "notes": "Outdoor profile · Retail specialist.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "51,554 body triangles",
    "match": 236
  },
  {
    "name": "Remy",
    "role": "Beverage steward",
    "location": "Trade &amp; service",
    "look": "Dark bun, navy bow and tipped bottle.",
    "anatomy": "Round face, lifted nose, hooded eyes. Wrist tilts the bottle over a glass.",
    "image": "portraits/uni-69.webp",
    "count": 1,
    "notes": "Outdoor profile · Beverage steward · The downturned face loses definition in shadow.",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "58,746 body triangles",
    "match": 237
  },
  {
    "name": "Mina",
    "role": "Cashier",
    "location": "Bottle shop",
    "look": "Copper braids, teal apron and dark green bottle.",
    "anatomy": "Angular face, short nose, level eyes. Bottle scan with lateral wrist travel.",
    "image": "portraits/uni-70.webp",
    "count": 1,
    "notes": "Face profile shared with Pia (Orchard student).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "58,482 body triangles",
    "match": 238
  },
  {
    "name": "Leon",
    "role": "Customer",
    "location": "Bottle shop",
    "look": "Blue check and red carry basket.",
    "anatomy": "Oval face, broad nose, arched eyes. Low basket grip at the outside hip.",
    "image": "portraits/uni-71.webp",
    "count": 1,
    "notes": "Face profile shared with Kit (Southwest crossing).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "50,152 body triangles",
    "match": 239
  },
  {
    "name": "Ben",
    "role": "Cashier",
    "location": "Bottle shop",
    "look": "Dark glasses, teal apron and bottle.",
    "anatomy": "Diamond face, straight nose, open eyes. Scan motion links eye line to wrist.",
    "image": "portraits/uni-72.webp",
    "count": 1,
    "notes": "Face profile shared with Dev (Bridge walk).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "52,926 body triangles",
    "match": 240
  },
  {
    "name": "Tess",
    "role": "Customer",
    "location": "Bottle shop",
    "look": "Orange motif shirt and upright phone.",
    "anatomy": "Angular face, short nose, soft eyes. Phone stays upright through the reach.",
    "image": "portraits/uni-73.webp",
    "count": 1,
    "notes": "Face profile shared with Suki (Compass walk).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      3,
      3
    ],
    "metrics": "54,174 body triangles",
    "match": 241
  },
  {
    "name": "Rafi",
    "role": "Stocker",
    "location": "Bottle shop",
    "look": "Blue cap, braid and sky-blue work shirt.",
    "anatomy": "Oval face, straight nose, soft eyes. Shelf reach with vertical bottle grip.",
    "image": "portraits/uni-74.webp",
    "count": 1,
    "notes": "Face profile shared with Flora (Harvest picker).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "50,758 body triangles",
    "match": 242
  },
  {
    "name": "Kai",
    "role": "Runner",
    "location": "Bottle shop",
    "look": "Work cap, dark teal shirt and pouch.",
    "anatomy": "Square face, aquiline nose, deep eyes. Paired grips follow the dolly handle.",
    "image": "portraits/uni-75.webp",
    "count": 1,
    "notes": "Face profile shared with Theo (Riverside guide).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      3,
      3,
      4
    ],
    "metrics": "53,710 body triangles",
    "match": 243
  },
  {
    "name": "Ada",
    "role": "Stocker",
    "location": "Bottle shop",
    "look": "Silver hair, blue cap and light teal work shirt.",
    "anatomy": "Oblong face, aquiline nose, hooded eyes. Bottle moves from dolly to shelf.",
    "image": "portraits/uni-76.webp",
    "count": 1,
    "notes": "Face profile shared with Jules (Green coffee grader).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "54,258 body triangles",
    "match": 244
  },
  {
    "name": "Jo",
    "role": "Runner",
    "location": "Bottle shop",
    "look": "Curls peeking beneath work cap.",
    "anatomy": "Heart face, lifted nose, open eyes. Two hands guide the case dolly.",
    "image": "portraits/uni-77.webp",
    "count": 1,
    "notes": "Face profile shared with Mira (Welcome guide).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      3,
      3,
      4
    ],
    "metrics": "54,894 body triangles",
    "match": 245
  },
  {
    "name": "Noor",
    "role": "Customer",
    "location": "Bottle shop",
    "look": "Pink pattern and raised amber bottle.",
    "anatomy": "Oblong face, broad nose, lifted eyes. Hand rotates the bottle under the gaze.",
    "image": "portraits/uni-78.webp",
    "count": 1,
    "notes": "Face profile shared with Mina (Reading a map).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "54,174 body triangles",
    "match": 246
  },
  {
    "name": "Owen",
    "role": "Shopper",
    "location": "Bottle shop",
    "look": "Camel jacket and pack straps.",
    "anatomy": "Oblong face, low nose, level eyes. Walking arm swing and weighted stride.",
    "image": "portraits/uni-79.webp",
    "count": 1,
    "notes": "Face profile shared with Finn (Campus walk).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      3,
      3
    ],
    "metrics": "46,328 body triangles",
    "match": 247
  },
  {
    "name": "Rosa",
    "role": "Receiver",
    "location": "Receiving dock",
    "look": "Blond side sweep, glasses and teal apron.",
    "anatomy": "Tapered face, straight nose, deep eyes. Downward gaze and reaching arms.",
    "image": "portraits/uni-80.webp",
    "count": 1,
    "notes": "Face profile shared with Alex (Quality analyst).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "57,364 body triangles",
    "match": 248
  },
  {
    "name": "Drew",
    "role": "Vendor",
    "location": "Receiving dock",
    "look": "Blue cap, goatee and blue check.",
    "anatomy": "Oval face, short nose, open eyes. Alternating desk gestures with torso sway.",
    "image": "portraits/uni-81.webp",
    "count": 1,
    "notes": "Face profile shared with Lee (Shipping clerk).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "49,858 body triangles",
    "match": 249
  },
  {
    "name": "Eli",
    "role": "Vendor",
    "location": "Receiving dock",
    "look": "Beard and dark blue work shirt.",
    "anatomy": "Pear face, strong nose, hooded eyes. Two hands target the jack crossbar.",
    "image": "portraits/uni-82.webp",
    "count": 1,
    "notes": "Face profile shared with Dante (Crush pad operator).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      3,
      3,
      4
    ],
    "metrics": "53,230 body triangles",
    "match": 250
  },
  {
    "name": "Clémence",
    "role": "Captain",
    "location": "Dining room",
    "look": "Swept hair, teal apron and green book.",
    "anatomy": "Diamond face, short nose, lifted eyes. Wrists meet opposing book edges.",
    "image": "portraits/uni-83.webp",
    "count": 1,
    "notes": "Face profile shared with Nico (Grape sorter).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "55,352 body triangles",
    "match": 251
  },
  {
    "name": "Pia",
    "role": "Guest",
    "location": "Dining room",
    "look": "Short crop and coral shirt.",
    "anatomy": "Square face, rounded nose, almond eyes. Bent knee pose and table-height wrists.",
    "image": "portraits/uni-84.webp",
    "count": 1,
    "notes": "Face profile shared with Fern (Coffee break).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      3,
      3
    ],
    "metrics": "51,534 body triangles",
    "match": 252
  },
  {
    "name": "Luca",
    "role": "Guest",
    "location": "Dining room",
    "look": "Silver quiff and powder-blue shirt.",
    "anatomy": "Square face, aquiline nose, deep eyes. Bent knee pose and table-height wrists.",
    "image": "portraits/uni-85.webp",
    "count": 1,
    "notes": "Face profile shared with Theo (Riverside guide).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      3,
      3
    ],
    "metrics": "54,690 body triangles",
    "match": 253
  },
  {
    "name": "Émile",
    "role": "Sommelier",
    "location": "Dining room",
    "look": "Trim fringe, bow tie and wine apron.",
    "anatomy": "Oblong face, low nose, level eyes. Wrist tilts the bottle over a glass.",
    "image": "portraits/uni-86.webp",
    "count": 1,
    "notes": "Face profile shared with Finn (Campus walk).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ],
    "metrics": "51,610 body triangles",
    "match": 254
  },
  {
    "name": "Idris",
    "role": "Server",
    "location": "Dining room",
    "look": "Tight curls, beard and two-cup tray.",
    "anatomy": "Pear face, strong nose, hooded eyes. Walking gait with level two-hand tray.",
    "image": "portraits/uni-87.webp",
    "count": 1,
    "notes": "Face profile shared with Dante (Crush pad operator).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "67,760 body triangles",
    "match": 255
  },
  {
    "name": "Joana",
    "role": "Bartender",
    "location": "Terrace bar",
    "look": "High knot, bow and bright metal shaker.",
    "anatomy": "Angular face, low nose, arched eyes. Both hands follow the shaker axis.",
    "image": "portraits/uni-88.webp",
    "count": 1,
    "notes": "Face profile shared with Alba (Fermentation lead).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "59,308 body triangles",
    "match": 256
  },
  {
    "name": "Sofia",
    "role": "Chef",
    "location": "Kitchen",
    "look": "Pleated toque, glasses and fine tongs.",
    "anatomy": "Oblong face, straight nose, open eyes. Forward lean and narrow tweezer grip.",
    "image": "portraits/uni-89.webp",
    "count": 1,
    "notes": "Face profile shared with Mara (Mara).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "54,114 body triangles",
    "match": 257
  },
  {
    "name": "Bruno",
    "role": "Receiver",
    "location": "Receiving",
    "look": "Work cap, pale blue shirt and clipboard.",
    "anatomy": "Oblong face, aquiline nose, hooded eyes. Both wrists follow a tilted clipboard.",
    "image": "portraits/uni-90.webp",
    "count": 1,
    "notes": "Face profile shared with Jules (Green coffee grader).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "52,156 body triangles",
    "match": 258
  },
  {
    "name": "Armand",
    "role": "Cellar lead",
    "location": "Terrace cellar",
    "look": "Glasses, pointed beard and green bottle.",
    "anatomy": "Diamond face, aquiline nose, soft eyes. Raised bottle tilts with the wrist.",
    "image": "portraits/uni-91.webp",
    "count": 1,
    "notes": "Face profile shared with Arlo (Arlo).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "56,846 body triangles",
    "match": 259
  },
  {
    "name": "Lina",
    "role": "Juice maker",
    "location": "Terrace Market",
    "look": "High knot, orange apron and small cup.",
    "anatomy": "Tapered face, lifted nose, level eyes. Raised cup follows the right wrist.",
    "image": "portraits/uni-92.webp",
    "count": 1,
    "notes": "Face profile shared with Esme (Esme).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "58,550 body triangles",
    "match": 260
  },
  {
    "name": "Hugo",
    "role": "Dairy producer",
    "location": "Terrace Market",
    "look": "Center part, mustache and cream bottle.",
    "anatomy": "Tapered face, straight nose, lifted eyes. Raised bottle follows the right wrist.",
    "image": "portraits/uni-93.webp",
    "count": 1,
    "notes": "Face profile shared with Malik (North quay).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "57,190 body triangles",
    "match": 261
  },
  {
    "name": "Matteo",
    "role": "Roaster",
    "location": "Terrace Market",
    "look": "Short fringe, gingham and clay apron.",
    "anatomy": "Angular face, rounded nose, hooded eyes. Raised cup follows the right wrist.",
    "image": "portraits/uni-94.webp",
    "count": 1,
    "notes": "Face profile shared with Tomas (Tomas).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "57,030 body triangles",
    "match": 262
  },
  {
    "name": "Amélie",
    "role": "Tea maker",
    "location": "Terrace Market",
    "look": "Silver bob and plum apron.",
    "anatomy": "Broad face, rounded nose, almond eyes. Raised bottle follows the right wrist.",
    "image": "portraits/uni-95.webp",
    "count": 1,
    "notes": "Face profile shared with Inés (Compass guide).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "61,654 body triangles",
    "match": 263
  },
  {
    "name": "Anouk",
    "role": "Bottler",
    "location": "Terrace Market",
    "look": "Short sweep and green apron.",
    "anatomy": "Round face, lifted nose, hooded eyes. Raised cup follows the right wrist.",
    "image": "portraits/uni-96.webp",
    "count": 1,
    "notes": "Face profile shared with Remy (Beverage steward).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "58,550 body triangles",
    "match": 264
  },
  {
    "name": "Rui",
    "role": "Botanical blender",
    "location": "Terrace Market",
    "look": "Goatee, yellow apron and amber bottle.",
    "anatomy": "Oval face, short nose, open eyes. Raised bottle follows the right wrist.",
    "image": "portraits/uni-97.webp",
    "count": 1,
    "notes": "Face profile shared with Lee (Shipping clerk).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "55,014 body triangles",
    "match": 265
  },
  {
    "name": "Léonie",
    "role": "Host",
    "location": "Solenne",
    "look": "Copper braids and dark apron.",
    "anatomy": "Angular face, short nose, level eyes. Head tracking and an open arm gesture.",
    "image": "portraits/uni-98.webp",
    "count": 1,
    "notes": "Face profile shared with Pia (Orchard student).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "57,564 body triangles",
    "match": 266
  },
  {
    "name": "Mina",
    "role": "Guest",
    "location": "Solenne",
    "look": "Plait, glasses and coral shirt.",
    "anatomy": "Angular face, broad nose, almond eyes. Bent knee pose and table-height wrists.",
    "image": "portraits/uni-99.webp",
    "count": 1,
    "notes": "Face profile shared with Asha (Tea picker).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      3,
      3
    ],
    "metrics": "54,768 body triangles",
    "match": 267
  },
  {
    "name": "Kai",
    "role": "Guest",
    "location": "Solenne",
    "look": "Silver beard, glasses and green shirt.",
    "anatomy": "Round face, broad nose, deep eyes. Bent knee pose and table-height wrists.",
    "image": "portraits/uni-100.webp",
    "count": 1,
    "notes": "Face profile shared with Enzo (Cellar hand).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ],
    "metrics": "56,202 body triangles",
    "match": 268
  },
  {
    "name": "Rosa",
    "role": "Guest",
    "location": "Solenne",
    "look": "High curls and magenta shirt.",
    "anatomy": "Tapered face, strong nose, almond eyes. Bent knee pose and table-height wrists.",
    "image": "portraits/uni-101.webp",
    "count": 1,
    "notes": "Face profile shared with Noor (Cellar analyst).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      3,
      3
    ],
    "metrics": "61,744 body triangles",
    "match": 269
  },
  {
    "name": "Henri",
    "role": "Guest",
    "location": "Solenne",
    "look": "Quiff and blue shirt.",
    "anatomy": "Oblong face, straight nose, hooded eyes. Bent knee pose and table-height wrists.",
    "image": "portraits/uni-102.webp",
    "count": 1,
    "notes": "Face profile shared with Gus (Dinner guest).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      3,
      3,
      3
    ],
    "metrics": "54,210 body triangles",
    "match": 270
  },
  {
    "name": "Cyril",
    "role": "Sommelier",
    "location": "Solenne",
    "look": "Swept hair, bow tie and green bottle.",
    "anatomy": "Square face, aquiline nose, deep eyes. Raised bottle tilts with the wrist.",
    "image": "portraits/uni-103.webp",
    "count": 1,
    "notes": "Face profile shared with Theo (Riverside guide).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "59,190 body triangles",
    "match": 271
  },
  {
    "name": "Giselle",
    "role": "Server",
    "location": "Solenne",
    "look": "Dark updo, navy bow and tea tray.",
    "anatomy": "Diamond face, short nose, lifted eyes. Walking gait with level two-hand tray.",
    "image": "portraits/uni-104.webp",
    "count": 1,
    "notes": "Face profile shared with Nico (Grape sorter).",
    "tab": "Uni",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "55,352 body triangles",
    "match": 272
  },
  {
    "name": "Visitor 01",
    "role": "Reader",
    "location": "Evans Way Park",
    "tab": "ISG",
    "look": "Jade jacquard, crossbody bag, ivory court shoes and folded guide.",
    "anatomy": "Narrow torso profile. Bent left arm holds the guide. The head tips toward the page during pauses.",
    "image": "portraits/tours-isg01.webp",
    "count": 1,
    "notes": "Same reader design as Visitor 16. The guide gives both arms a clearer purpose.",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ]
  },
  {
    "name": "Visitor 02",
    "role": "Museum visitor",
    "location": "Evans Way Park",
    "tab": "ISG",
    "look": "Sand bomber jacket, knot, cloth cap.",
    "anatomy": "Narrow torso profile. The head scans to one side at stops. Elbow folds and articulated hands break up the straight posture.",
    "image": "portraits/tours-isg02.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ]
  },
  {
    "name": "Visitor 03",
    "role": "Museum visitor",
    "location": "Evans Way Park",
    "tab": "ISG",
    "look": "Sand knit cardigan, knot, leather backpack.",
    "anatomy": "Narrow torso profile. Swinging sleeves and separate hands on a shared gait. The head turns to study the room.",
    "image": "portraits/tours-isg03.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ]
  },
  {
    "name": "Visitor 04",
    "role": "Reader",
    "location": "Evans Way Park",
    "tab": "ISG",
    "look": "Indigo blazer, parted hair, beard, glasses, leather backpack, guide.",
    "anatomy": "Broad torso profile. Bent left arm holds the guide. The head tips toward the page during pauses.",
    "image": "portraits/tours-isg04.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ]
  },
  {
    "name": "Visitor 05",
    "role": "Museum visitor",
    "location": "Evans Way Park",
    "tab": "ISG",
    "look": "Brick belted trench, braid, leather backpack.",
    "anatomy": "Narrow torso profile. Swinging sleeves and separate hands on a shared gait. The head turns to study the room.",
    "image": "portraits/tours-isg05.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ]
  },
  {
    "name": "Visitor 06",
    "role": "Museum visitor",
    "location": "Monk’s Garden",
    "tab": "ISG",
    "look": "Brick zip jacket, parted hair, beard, cloth cap, leather backpack.",
    "anatomy": "Broad torso profile. The head scans to one side at stops. Elbow folds and articulated hands break up the straight posture.",
    "image": "portraits/tours-isg06.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ]
  },
  {
    "name": "Visitor 07",
    "role": "Reader",
    "location": "Jordan Garden",
    "tab": "ISG",
    "look": "Clay pea coat, parted hair, guide.",
    "anatomy": "Follows the curved granite path. The reading arm stays raised, with the gaze returning to the leaflet.",
    "image": "portraits/tours-isg07.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ]
  },
  {
    "name": "Visitor 08",
    "role": "Museum visitor",
    "location": "New Wing · Lobby",
    "tab": "ISG",
    "look": "Deep teal bomber jacket, waves, cloth cap.",
    "anatomy": "Narrow torso profile. The head scans to one side at stops. Elbow folds and articulated hands break up the straight posture.",
    "image": "portraits/tours-isg08.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ]
  },
  {
    "name": "Visitor 09",
    "role": "Museum visitor",
    "location": "New Wing · Lobby",
    "tab": "ISG",
    "look": "Deep teal knit cardigan, curls, stubble, leather backpack.",
    "anatomy": "Broad torso profile. Swinging sleeves and separate hands on a shared gait. The head turns to study the room.",
    "image": "portraits/tours-isg09.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ]
  },
  {
    "name": "Visitor 10",
    "role": "Reader",
    "location": "Main Stair",
    "tab": "ISG",
    "look": "Deep teal blazer, waves, glasses, guide.",
    "anatomy": "Narrow torso profile. Bent left arm holds the guide. The head tips toward the page during pauses.",
    "image": "portraits/tours-isg10.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ]
  },
  {
    "name": "Visitor 11",
    "role": "Museum visitor",
    "location": "Glass Walkway",
    "tab": "ISG",
    "look": "Deep teal belted trench, ponytail.",
    "anatomy": "Narrow torso profile. Swinging sleeves and separate hands on a shared gait. The head turns to study the room.",
    "image": "portraits/tours-isg11.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      3,
      3
    ]
  },
  {
    "name": "Visitor 12",
    "role": "Museum visitor",
    "location": "East Cloister",
    "tab": "ISG",
    "look": "Brick zip jacket, parted hair, cloth cap.",
    "anatomy": "Broad torso profile. The head scans to one side at stops. Elbow folds and articulated hands break up the straight posture.",
    "image": "portraits/tours-isg12.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ]
  },
  {
    "name": "Visitor 13",
    "role": "Reader",
    "location": "East Cloister",
    "tab": "ISG",
    "look": "Sand pea coat, waves, guide.",
    "anatomy": "Narrow torso profile. Bent left arm holds the guide. The head tips toward the page during pauses.",
    "image": "portraits/tours-isg13.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ]
  },
  {
    "name": "Visitor 14",
    "role": "Museum visitor",
    "location": "North Cloister",
    "tab": "ISG",
    "look": "Clay bomber jacket, parted hair, cloth cap, leather backpack.",
    "anatomy": "Narrow torso profile. The head scans to one side at stops. Elbow folds and articulated hands break up the straight posture.",
    "image": "portraits/tours-isg14.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ]
  },
  {
    "name": "Visitor 15",
    "role": "Museum visitor",
    "location": "West Cloister",
    "tab": "ISG",
    "look": "Ochre knit cardigan, cropped hair, leather backpack.",
    "anatomy": "Broad torso profile. Swinging sleeves and separate hands on a shared gait. The head turns to study the room.",
    "image": "portraits/tours-isg15.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ]
  },
  {
    "name": "Visitor 16",
    "role": "Reader",
    "location": "Macknight Room",
    "tab": "ISG",
    "look": "Jade jacquard, crossbody bag, ivory court shoes and folded guide.",
    "anatomy": "Narrow torso profile. Bent left arm holds the guide. The head tips toward the page during pauses.",
    "image": "portraits/tours-isg16.webp",
    "count": 1,
    "notes": "Same reader design as Visitor 01. The guide gives both arms a clearer purpose.",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ]
  },
  {
    "name": "Visitor 17",
    "role": "Museum visitor",
    "location": "Blue Room",
    "tab": "ISG",
    "look": "Deep teal belted trench, waves.",
    "anatomy": "Narrow torso profile. Swinging sleeves and separate hands on a shared gait. The head turns to study the room.",
    "image": "portraits/tours-isg17.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      3,
      3
    ]
  },
  {
    "name": "Visitor 18",
    "role": "Museum visitor",
    "location": "Spanish Cloister",
    "tab": "ISG",
    "look": "Pine zip jacket, parted hair, beard, cloth cap.",
    "anatomy": "Broad torso profile. The head scans to one side at stops. Elbow folds and articulated hands break up the straight posture.",
    "image": "portraits/tours-isg18.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ]
  },
  {
    "name": "Visitor 19",
    "role": "Reader",
    "location": "Chinese Loggia",
    "tab": "ISG",
    "look": "Clay pea coat, parted hair, leather backpack, guide.",
    "anatomy": "Narrow torso profile. Bent left arm holds the guide. The head tips toward the page during pauses.",
    "image": "portraits/tours-isg19.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ]
  },
  {
    "name": "Visitor 20",
    "role": "Museum visitor",
    "location": "Yellow Room",
    "tab": "ISG",
    "look": "Sand bomber jacket, parted hair, cloth cap, leather backpack.",
    "anatomy": "Broad torso profile. The head scans to one side at stops. Elbow folds and articulated hands break up the straight posture.",
    "image": "portraits/tours-isg20.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ]
  },
  {
    "name": "Visitor 21",
    "role": "Museum visitor",
    "location": "Second Floor Stairhall",
    "tab": "ISG",
    "look": "Sand knit cardigan, bun.",
    "anatomy": "Narrow torso profile. Swinging sleeves and separate hands on a shared gait. The head turns to study the room.",
    "image": "portraits/tours-isg21.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      3,
      3
    ]
  },
  {
    "name": "Visitor 22",
    "role": "Reader",
    "location": "Early Italian Room",
    "tab": "ISG",
    "look": "Clay blazer, curls, moustache, glasses, leather backpack, guide.",
    "anatomy": "Broad torso profile. Bent left arm holds the guide. The head tips toward the page during pauses.",
    "image": "portraits/tours-isg22.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ]
  },
  {
    "name": "Visitor 23",
    "role": "Museum visitor",
    "location": "Raphael Room",
    "tab": "ISG",
    "look": "Clay belted trench, bun.",
    "anatomy": "Narrow torso profile. Swinging sleeves and separate hands on a shared gait. The head turns to study the room.",
    "image": "portraits/tours-isg23.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      3,
      3
    ]
  },
  {
    "name": "Visitor 24",
    "role": "Museum visitor",
    "location": "Raphael Room",
    "tab": "ISG",
    "look": "Sand zip jacket, ponytail, cloth cap.",
    "anatomy": "Narrow torso profile. The head scans to one side at stops. Elbow folds and articulated hands break up the straight posture.",
    "image": "portraits/tours-isg24.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ]
  },
  {
    "name": "Visitor 25",
    "role": "Reader",
    "location": "Little Salon",
    "tab": "ISG",
    "look": "Clay pea coat, ringlets, guide.",
    "anatomy": "Narrow torso profile. Bent left arm holds the guide. The head tips toward the page during pauses.",
    "image": "portraits/tours-isg25.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ]
  },
  {
    "name": "Visitor 26",
    "role": "Museum visitor",
    "location": "Tapestry Room",
    "tab": "ISG",
    "look": "Ochre bomber jacket, parted hair, stubble, cloth cap.",
    "anatomy": "Broad torso profile. The head scans to one side at stops. Elbow folds and articulated hands break up the straight posture.",
    "image": "portraits/tours-isg26.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ]
  },
  {
    "name": "Visitor 27",
    "role": "Museum visitor",
    "location": "Tapestry Room",
    "tab": "ISG",
    "look": "Indigo knit cardigan, knot, leather backpack.",
    "anatomy": "Narrow torso profile. Swinging sleeves and separate hands on a shared gait. The head turns to study the room.",
    "image": "portraits/tours-isg27.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ]
  },
  {
    "name": "Visitor 28",
    "role": "Reader",
    "location": "Dutch Room",
    "tab": "ISG",
    "look": "Clay blazer, parted hair, glasses, guide.",
    "anatomy": "Broad torso profile. Bent left arm holds the guide. The head tips toward the page during pauses.",
    "image": "portraits/tours-isg28.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ]
  },
  {
    "name": "Visitor 29",
    "role": "Museum visitor",
    "location": "Dutch Room",
    "tab": "ISG",
    "look": "Indigo belted trench, waves.",
    "anatomy": "Narrow torso profile. Swinging sleeves and separate hands on a shared gait. The head turns to study the room.",
    "image": "portraits/tours-isg29.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      3,
      3
    ]
  },
  {
    "name": "Visitor 30",
    "role": "Museum visitor",
    "location": "Third Floor Stairhall",
    "tab": "ISG",
    "look": "Sand zip jacket, parted hair, cloth cap, leather backpack.",
    "anatomy": "Narrow torso profile. The head scans to one side at stops. Elbow folds and articulated hands break up the straight posture.",
    "image": "portraits/tours-isg30.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ]
  },
  {
    "name": "Visitor 31",
    "role": "Reader",
    "location": "Veronese Room",
    "tab": "ISG",
    "look": "Sand pea coat, curls, beard, guide.",
    "anatomy": "Broad torso profile. Bent left arm holds the guide. The head tips toward the page during pauses.",
    "image": "portraits/tours-isg31.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ]
  },
  {
    "name": "Visitor 32",
    "role": "Museum visitor",
    "location": "Titian Room",
    "tab": "ISG",
    "look": "Brick bomber jacket, parted hair, moustache, cloth cap, leather backpack.",
    "anatomy": "Broad torso profile. The head scans to one side at stops. Elbow folds and articulated hands break up the straight posture.",
    "image": "portraits/tours-isg32.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ]
  },
  {
    "name": "Visitor 33",
    "role": "Museum visitor",
    "location": "Long Gallery",
    "tab": "ISG",
    "look": "Pine knit cardigan, braid.",
    "anatomy": "Narrow torso profile. Swinging sleeves and separate hands on a shared gait. The head turns to study the room.",
    "image": "portraits/tours-isg33.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      3,
      3
    ]
  },
  {
    "name": "Visitor 34",
    "role": "Reader",
    "location": "Long Gallery",
    "tab": "ISG",
    "look": "Deep teal blazer, parted hair, stubble, glasses, guide.",
    "anatomy": "Broad torso profile. Bent left arm holds the guide. The head tips toward the page during pauses.",
    "image": "portraits/tours-isg34.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ]
  },
  {
    "name": "Visitor 35",
    "role": "Museum visitor",
    "location": "Gothic Room",
    "tab": "ISG",
    "look": "Brick belted trench, bun.",
    "anatomy": "Narrow torso profile. Swinging sleeves and separate hands on a shared gait. The head turns to study the room.",
    "image": "portraits/tours-isg35.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      3,
      3
    ]
  },
  {
    "name": "Visitor 36",
    "role": "Museum visitor",
    "location": "Hostetter Gallery",
    "tab": "ISG",
    "look": "Clay zip jacket, parted hair, cloth cap.",
    "anatomy": "Broad torso profile. The head scans to one side at stops. Elbow folds and articulated hands break up the straight posture.",
    "image": "portraits/tours-isg36.webp",
    "count": 1,
    "notes": "Individual face and wardrobe on the shared gallery rig.",
    "kind": "Human",
    "score": [
      4,
      4,
      3
    ]
  },
  {
    "name": "Chef Leo",
    "role": "Riverside stall",
    "location": "Riverside stall",
    "look": "Pleated toque, double-breasted chef’s coat, red kerchief and spoon.",
    "anatomy": "Square face, strong nose, soft eyes. The spoon follows the right wrist as the left palm opens in greeting.",
    "image": "portraits/pedia_uni-0.webp",
    "count": 1,
    "notes": "Shared face profile with Uni. The revised model softens the eyelids and cheek contour.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      5,
      5,
      4
    ],
    "metrics": "48,418 body triangles",
    "match": 27
  },
  {
    "name": "Zuri",
    "role": "Water Academy",
    "location": "Water bridge",
    "look": "Broad woven hat, pinstriped sleeves, teal bib and two capped samples.",
    "anatomy": "Round face, lifted nose, almond eyes. Each hand presents a sample in turn, with a slight trunk rotation.",
    "image": "portraits/pedia_uni-1.webp",
    "count": 1,
    "notes": "The hat brim can mask the eyes when viewed from above.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "59,494 body triangles",
    "match": 28
  },
  {
    "name": "Nina",
    "role": "Dining terrace",
    "location": "Dining terrace",
    "look": "High curls, plum bow and long paddle.",
    "anatomy": "Diamond face, low nose, open eyes. Staggered grips follow one rigid paddle.",
    "image": "portraits/pedia_uni-2.webp",
    "count": 1,
    "notes": "Check the second hand against the moving paddle.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "68,784 body triangles",
    "match": 29
  },
  {
    "name": "Gus",
    "role": "Sunset guest",
    "location": "Dining terrace",
    "look": "Ginger beard, pink wrap and camel cardigan.",
    "anatomy": "Oblong face, straight nose, hooded eyes. Shared idle stance with a turning head.",
    "image": "portraits/pedia_uni-3.webp",
    "count": 1,
    "notes": "Shared face profile with Uni. The revised model softens the eyelids and cheek contour.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "52,880 body triangles",
    "match": 30
  },
  {
    "name": "Rosa",
    "role": "Library researcher",
    "location": "Library",
    "look": "Sculpted waves, teal jacket and open booklet.",
    "anatomy": "Pear face, lifted nose, deep eyes. Fixed booklet grip and reading posture.",
    "image": "portraits/pedia_uni-4.webp",
    "count": 1,
    "notes": "Shared face profile with Uni. The revised model softens the eyelids and cheek contour.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "51,056 body triangles",
    "match": 31
  },
  {
    "name": "Ben",
    "role": "Beer Academy",
    "location": "Brewhouse",
    "look": "Blue cap and windowpane check under a leather apron.",
    "anatomy": "Tapered face, strong nose, soft eyes. Shared idle stance with a turning head.",
    "image": "portraits/pedia_uni-5.webp",
    "count": 1,
    "notes": "Shared face profile with Uni. The revised model softens the eyelids and cheek contour.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "49,350 body triangles",
    "match": 32
  },
  {
    "name": "Pia",
    "role": "Juice Academy",
    "location": "Orchard",
    "look": "Twin braids, broad field hat and rose check.",
    "anatomy": "Angular face, short nose, level eyes. Shared idle stance with a turning head.",
    "image": "portraits/pedia_uni-6.webp",
    "count": 1,
    "notes": "The hat brim can mask the eyes when viewed from above.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "54,966 body triangles",
    "match": 33
  },
  {
    "name": "Samir",
    "role": "Health Academy",
    "location": "Lab",
    "look": "Twists, glasses and mint wrap over pinstripes.",
    "anatomy": "Broad face, low nose, almond eyes. Fixed booklet grip and reading posture.",
    "image": "portraits/pedia_uni-7.webp",
    "count": 1,
    "notes": "Shared face profile with Uni. The revised model softens the eyelids and cheek contour.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "59,280 body triangles",
    "match": 34
  },
  {
    "name": "Iris",
    "role": "Café staff",
    "location": "Café",
    "look": "Cropped bob, mint blouse and plum ribbon.",
    "anatomy": "Heart face, aquiline nose, arched eyes. Shared idle stance with a turning head.",
    "image": "portraits/pedia_uni-8.webp",
    "count": 1,
    "notes": "Shared face profile with Uni. The revised model softens the eyelids and cheek contour.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "55,350 body triangles",
    "match": 35
  },
  {
    "name": "Mina",
    "role": "Cask student",
    "location": "Café",
    "look": "Plait, wine-red layers, pack and folded map.",
    "anatomy": "Oblong face, broad nose, lifted eyes. Fixed booklet grip and reading posture.",
    "image": "portraits/pedia_uni-9.webp",
    "count": 1,
    "notes": "Shared face profile with Uni. The revised model softens the eyelids and cheek contour.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "53,728 body triangles",
    "match": 36
  },
  {
    "name": "Liv",
    "role": "Field sketcher",
    "location": "Riverside",
    "look": "Ponytail, blue plaid and honey scarf.",
    "anatomy": "Round face, short nose, level eyes. The elbow holds the book close as the hips shift through the stride.",
    "image": "portraits/pedia_uni-10.webp",
    "count": 1,
    "notes": "Shared face profile with Uni. The revised model softens the eyelids and cheek contour.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "52,154 body triangles",
    "match": 37
  },
  {
    "name": "Dev",
    "role": "Source student",
    "location": "Bridge",
    "look": "Blue cap and teal gingham with side pouch.",
    "anatomy": "Diamond face, straight nose, open eyes. Shoulder swing and a shortened stride as the walker sidesteps.",
    "image": "portraits/pedia_uni-11.webp",
    "count": 1,
    "notes": "The low cap simplifies the silhouette and partially hides the brow.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "45,474 body triangles",
    "match": 38
  },
  {
    "name": "Fern",
    "role": "Coffee student",
    "location": "Café table",
    "look": "Short pixie, green print and yellow kerchief.",
    "anatomy": "Square face, rounded nose, almond eyes. Bent knees. The right wrist rises in a conversational beat, followed by a nod.",
    "image": "portraits/pedia_uni-12.webp",
    "count": 1,
    "notes": "Shared face profile with Uni. The revised model softens the eyelids and cheek contour.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "51,570 body triangles",
    "match": 39
  },
  {
    "name": "Jo",
    "role": "Tea student",
    "location": "Café table",
    "look": "Loose waves, round glasses and rust pinstripes.",
    "anatomy": "Oval face, lifted nose, soft eyes. A seated torso turns with the lifted hand while the other stays at table level.",
    "image": "portraits/pedia_uni-13.webp",
    "count": 1,
    "notes": "Shared face profile with Uni. The revised model softens the eyelids and cheek contour.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "55,518 body triangles",
    "match": 40
  },
  {
    "name": "Maia",
    "role": "Cellar apprentice",
    "location": "Cask lane",
    "look": "Ringlets framing a wine apron.",
    "anatomy": "Broad face, short nose, hooded eyes. Shoulder swing and a shortened stride as the walker sidesteps.",
    "image": "portraits/pedia_uni-14.webp",
    "count": 1,
    "notes": "Shared face profile with Uni. The revised model softens the eyelids and cheek contour.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "68,266 body triangles",
    "match": 41
  },
  {
    "name": "Hugo",
    "role": "Orchard keeper",
    "location": "Orchard",
    "look": "Straw hat, goatee and green check.",
    "anatomy": "Pear face, strong nose, arched eyes. Shoulder swing and a shortened stride as the walker sidesteps.",
    "image": "portraits/pedia_uni-15.webp",
    "count": 1,
    "notes": "The hat brim can mask the eyes when viewed from above.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "49,586 body triangles",
    "match": 42
  },
  {
    "name": "Finn",
    "role": "Library assistant",
    "location": "Campus path",
    "look": "Flat cap, rust jacket and shoulder straps.",
    "anatomy": "Oblong face, low nose, level eyes. The elbow holds the book close as the hips shift through the stride.",
    "image": "portraits/pedia_uni-16.webp",
    "count": 1,
    "notes": "Shared face profile with Uni. The revised model softens the eyelids and cheek contour.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "46,956 body triangles",
    "match": 43
  },
  {
    "name": "Mei",
    "role": "Glasshouse gardener",
    "location": "Glasshouse",
    "look": "High bun, mint shirt and leaf-green apron.",
    "anatomy": "Tapered face, broad nose, open eyes. Shoulder swing and a shortened stride as the walker sidesteps.",
    "image": "portraits/pedia_uni-17.webp",
    "count": 1,
    "notes": "Shared face profile with Uni. The revised model softens the eyelids and cheek contour.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "57,914 body triangles",
    "match": 44
  },
  {
    "name": "Ruth",
    "role": "Pond observer",
    "location": "Lily pond",
    "look": "Ringlets, round glasses and petrol scarf.",
    "anatomy": "Angular face, aquiline nose, deep eyes. The elbow holds the book close as the hips shift through the stride.",
    "image": "portraits/pedia_uni-18.webp",
    "count": 1,
    "notes": "Shared face profile with Uni. The revised model softens the eyelids and cheek contour.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "65,198 body triangles",
    "match": 45
  },
  {
    "name": "Kofi",
    "role": "Lab assistant",
    "location": "Lab",
    "look": "Round glasses and lightning crest on navy.",
    "anatomy": "Heart face, low nose, level eyes. Shoulder swing and a shortened stride as the walker sidesteps.",
    "image": "portraits/pedia_uni-19.webp",
    "count": 1,
    "notes": "Shared face profile with Uni. The revised model softens the eyelids and cheek contour.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "51,518 body triangles",
    "match": 46
  },
  {
    "name": "Elio",
    "role": "Café host",
    "location": "Café",
    "look": "Straw hat, mustache and burgundy bow.",
    "anatomy": "Square face, strong nose, lifted eyes. Shoulder swing and a shortened stride as the walker sidesteps.",
    "image": "portraits/pedia_uni-20.webp",
    "count": 1,
    "notes": "The hat brim can mask the eyes when viewed from above.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "51,158 body triangles",
    "match": 47
  },
  {
    "name": "Tess",
    "role": "Market student",
    "location": "Market path",
    "look": "Top knot, gold jacket and pack.",
    "anatomy": "Pear face, short nose, soft eyes. Shoulder swing and a shortened stride as the walker sidesteps.",
    "image": "portraits/pedia_uni-21.webp",
    "count": 1,
    "notes": "Shared face profile with Uni. The revised model softens the eyelids and cheek contour.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "51,572 body triangles",
    "match": 48
  },
  {
    "name": "Ari",
    "role": "Source student",
    "location": "Orchard crossing",
    "look": "Waves, moss-green jacket and book.",
    "anatomy": "Oval face, rounded nose, deep eyes. The elbow holds the book close as the hips shift through the stride.",
    "image": "portraits/pedia_uni-22.webp",
    "count": 1,
    "notes": "Shared face profile with Uni. The revised model softens the eyelids and cheek contour.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "52,484 body triangles",
    "match": 49
  },
  {
    "name": "Lena",
    "role": "Terrace staff",
    "location": "Dining crossing",
    "look": "Auburn plait and burgundy apron.",
    "anatomy": "Oblong face, lifted nose, almond eyes. Shoulder swing and a shortened stride as the walker sidesteps.",
    "image": "portraits/pedia_uni-23.webp",
    "count": 1,
    "notes": "Shared face profile with Uni. The revised model softens the eyelids and cheek contour.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "58,300 body triangles",
    "match": 50
  },
  {
    "name": "Bea",
    "role": "Harvest student",
    "location": "Stall approach",
    "look": "Wide straw brim, honey check and black straps.",
    "anatomy": "Heart face, straight nose, deep eyes. Shoulder swing and a shortened stride as the walker sidesteps.",
    "image": "portraits/pedia_uni-24.webp",
    "count": 1,
    "notes": "The hat brim can mask the eyes when viewed from above.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "54,986 body triangles",
    "match": 51
  },
  {
    "name": "Omar",
    "role": "Quay steward",
    "location": "Quay",
    "look": "Twists, short beard and ochre kerchief.",
    "anatomy": "Broad face, aquiline nose, level eyes. Shoulder swing and a shortened stride as the walker sidesteps.",
    "image": "portraits/pedia_uni-25.webp",
    "count": 1,
    "notes": "Shared face profile with Uni. The revised model softens the eyelids and cheek contour.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "60,022 body triangles",
    "match": 52
  },
  {
    "name": "Sylvie",
    "role": "Campus archivist",
    "location": "Compass Court",
    "look": "Straw hat, round frames and mint print.",
    "anatomy": "Diamond face, rounded nose, hooded eyes. Shoulder swing and a shortened stride as the walker sidesteps.",
    "image": "portraits/pedia_uni-26.webp",
    "count": 1,
    "notes": "The hat brim can mask the eyes when viewed from above.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "54,558 body triangles",
    "match": 53
  },
  {
    "name": "Malik",
    "role": "Campus host",
    "location": "Compass Court",
    "look": "Center part, mustache and gold bow.",
    "anatomy": "Tapered face, straight nose, lifted eyes. Shoulder swing and a shortened stride as the walker sidesteps.",
    "image": "portraits/pedia_uni-27.webp",
    "count": 1,
    "notes": "Shared face profile with Uni. The revised model softens the eyelids and cheek contour.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "51,906 body triangles",
    "match": 54
  },
  {
    "name": "Kit",
    "role": "Cask student",
    "location": "Southwest bridge",
    "look": "High quiff and dark teal jacket.",
    "anatomy": "Oval face, broad nose, arched eyes. Shoulder swing and a shortened stride as the walker sidesteps.",
    "image": "portraits/pedia_uni-28.webp",
    "count": 1,
    "notes": "Shared face profile with Uni. The revised model softens the eyelids and cheek contour.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "48,648 body triangles",
    "match": 55
  },
  {
    "name": "Inês",
    "role": "Culture apprentice",
    "location": "Southeast bridge",
    "look": "Waves and pink ribbon over a plum apron.",
    "anatomy": "Round face, aquiline nose, deep eyes. Shoulder swing and a shortened stride as the walker sidesteps.",
    "image": "portraits/pedia_uni-29.webp",
    "count": 1,
    "notes": "Shared face profile with Uni. The revised model softens the eyelids and cheek contour.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "58,570 body triangles",
    "match": 56
  },
  {
    "name": "Suki",
    "role": "First-year student",
    "location": "Compass Court",
    "look": "Newsboy cap, violet stripes and pack.",
    "anatomy": "Angular face, short nose, soft eyes. Shoulder swing and a shortened stride as the walker sidesteps.",
    "image": "portraits/pedia_uni-30.webp",
    "count": 1,
    "notes": "Shared face profile with Uni. The revised model softens the eyelids and cheek contour.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "48,966 body triangles",
    "match": 57
  },
  {
    "name": "Mira",
    "role": "University guide",
    "location": "Welcome Road",
    "look": "Layered curls, gold kerchief, straw hat and a pinstriped teal apron.",
    "anatomy": "Heart face, lifted nose, open eyes. The elbow leads a single arrival wave, followed by a pointing gesture with open fingers.",
    "image": "portraits/pedia_uni-31.webp",
    "count": 1,
    "notes": "Compare the ringlets and pinstriped bib with Mira on Uni.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      5,
      5,
      4
    ],
    "metrics": "56,970 body triangles",
    "match": 58
  },
  {
    "name": "Theo",
    "role": "Riverside guide",
    "location": "Riverside",
    "look": "Chestnut quiff, trimmed beard, wine bow and dark striped waistcoat.",
    "anatomy": "Square face, aquiline nose, deep eyes. A head dip and an open left palm invite the visitor forward.",
    "image": "portraits/pedia_uni-32.webp",
    "count": 1,
    "notes": "Theo presents his palm. The arrival wave belongs to Mira.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "53,602 body triangles",
    "match": 59
  },
  {
    "name": "Inés",
    "role": "Guild guide",
    "location": "Compass Court",
    "look": "Silver bob, round glasses, striped plum vest, teal ribbon and book.",
    "anatomy": "Broad face, rounded nose, almond eyes. The hands target opposite book edges and the eyes follow the visitor.",
    "image": "portraits/pedia_uni-33.webp",
    "count": 1,
    "notes": "Check finger clearance along the two book edges.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      5,
      5,
      4
    ],
    "metrics": "58,798 body triangles",
    "match": 60
  },
  {
    "name": "Flora",
    "role": "Vineyard picker",
    "location": "Wine route",
    "look": "Low straw brim and gold check.",
    "anatomy": "Oval face, straight nose, soft eyes. Torso tips forward as hands alternate.",
    "image": "portraits/pedia_uni-34.webp",
    "count": 1,
    "notes": "The hat brim can mask the eyes when viewed from above.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "49,238 body triangles",
    "match": 61
  },
  {
    "name": "Nico",
    "role": "Grape sorter",
    "location": "Wine route",
    "look": "Close fade, blue cap and burgundy apron.",
    "anatomy": "Diamond face, short nose, lifted eyes. Torso tips forward as hands alternate.",
    "image": "portraits/pedia_uni-35.webp",
    "count": 1,
    "notes": "The low cap simplifies the silhouette and partially hides the brow.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "49,350 body triangles",
    "match": 62
  },
  {
    "name": "Dante",
    "role": "Crush pad operator",
    "location": "Wine route",
    "look": "Tight curls, beard, pale plaid, dark bib and full crate.",
    "anatomy": "Pear face, strong nose, hooded eyes. Both hands target the crate handles.",
    "image": "portraits/pedia_uni-36.webp",
    "count": 1,
    "notes": "The crate is a better role cue than the shared work stance.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "68,006 body triangles",
    "match": 63
  },
  {
    "name": "Alba",
    "role": "Wine fermentation lead",
    "location": "Wine route",
    "look": "Tied-up hair, wine apron and two-handed paddle.",
    "anatomy": "Angular face, low nose, arched eyes. Staggered grips follow one rigid paddle.",
    "image": "portraits/pedia_uni-37.webp",
    "count": 1,
    "notes": "Check the second hand against the moving paddle.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "60,034 body triangles",
    "match": 64
  },
  {
    "name": "Saul",
    "role": "Basket press operator",
    "location": "Wine route",
    "look": "Low cap, handlebar mustache and brown apron.",
    "anatomy": "Oblong face, rounded nose, level eyes. Shallow bend and staggered reaches.",
    "image": "portraits/pedia_uni-38.webp",
    "count": 1,
    "notes": "The low cap simplifies the silhouette and partially hides the brow.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "51,926 body triangles",
    "match": 65
  },
  {
    "name": "Enzo",
    "role": "Wine cellar hand",
    "location": "Wine route",
    "look": "Grey hair, beard, round glasses and cream shirt.",
    "anatomy": "Round face, broad nose, deep eyes. Shallow bend and staggered reaches.",
    "image": "portraits/pedia_uni-39.webp",
    "count": 1,
    "notes": "Shared face profile with Uni. The revised model softens the eyelids and cheek contour.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "60,094 body triangles",
    "match": 66
  },
  {
    "name": "Noor",
    "role": "Wine analyst",
    "location": "Wine route",
    "look": "Puffed curls, round glasses and navy crest.",
    "anatomy": "Tapered face, strong nose, almond eyes. Gaze shifts before each wrist lifts its stemmed glass.",
    "image": "portraits/pedia_uni-40.webp",
    "count": 1,
    "notes": "Compare the gaze and raised wrist with the Uni version.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      5,
      5,
      4
    ],
    "metrics": "69,116 body triangles",
    "match": 67
  },
  {
    "name": "Vera",
    "role": "Bottling operator",
    "location": "Wine route",
    "look": "Blue cap and pink shirt under a burgundy apron.",
    "anatomy": "Square face, short nose, hooded eyes. Shallow bend and staggered reaches.",
    "image": "portraits/pedia_uni-41.webp",
    "count": 1,
    "notes": "The low cap simplifies the silhouette and partially hides the brow.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "55,162 body triangles",
    "match": 68
  },
  {
    "name": "Mara",
    "role": "Dairy receiver",
    "location": "Source &amp; Cask",
    "look": "Braids, broad brim, green apron and loaded crate.",
    "anatomy": "Oblong face, straight nose, open eyes. Both hands target the crate handles.",
    "image": "portraits/pedia_uni-42.webp",
    "count": 1,
    "notes": "The hat brim can mask the eyes when viewed from above.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "56,914 body triangles",
    "match": 69
  },
  {
    "name": "Arlo",
    "role": "Dairy technician",
    "location": "Source &amp; Cask",
    "look": "Cap, chin beard and blue apron.",
    "anatomy": "Diamond face, aquiline nose, soft eyes. Gaze shifts before each wrist lifts its stemmed glass.",
    "image": "portraits/pedia_uni-43.webp",
    "count": 1,
    "notes": "Compare the gaze and raised wrist with the Uni version.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "55,106 body triangles",
    "match": 70
  },
  {
    "name": "Sol",
    "role": "Orange sorter",
    "location": "Source &amp; Cask",
    "look": "Gold pattern and teal apron beneath a straw hat.",
    "anatomy": "Broad face, short nose, lifted eyes. Torso tips forward as hands alternate.",
    "image": "portraits/pedia_uni-44.webp",
    "count": 1,
    "notes": "The hat brim can mask the eyes when viewed from above.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "54,250 body triangles",
    "match": 71
  },
  {
    "name": "Inez",
    "role": "Water technician",
    "location": "Source &amp; Cask",
    "look": "Short hair, glasses, teal apron and paired samples.",
    "anatomy": "Oval face, strong nose, deep eyes. Gaze shifts before each wrist lifts its stemmed glass.",
    "image": "portraits/pedia_uni-45.webp",
    "count": 1,
    "notes": "Compare the gaze and raised wrist with the Uni version.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "59,226 body triangles",
    "match": 72
  },
  {
    "name": "Tomas",
    "role": "Maltster",
    "location": "Source &amp; Cask",
    "look": "Full beard, red check and crate.",
    "anatomy": "Angular face, rounded nose, hooded eyes. Both hands target the crate handles.",
    "image": "portraits/pedia_uni-46.webp",
    "count": 1,
    "notes": "The hat brim can mask the eyes when viewed from above.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "57,426 body triangles",
    "match": 73
  },
  {
    "name": "Aline",
    "role": "Mash operator",
    "location": "Source &amp; Cask",
    "look": "Blue cap, brown apron and tall paddle.",
    "anatomy": "Pear face, low nose, open eyes. Staggered grips follow one rigid paddle.",
    "image": "portraits/pedia_uni-47.webp",
    "count": 1,
    "notes": "The low cap simplifies the silhouette and partially hides the brow.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "57,320 body triangles",
    "match": 74
  },
  {
    "name": "Ellis",
    "role": "Ale brewer",
    "location": "Source &amp; Cask",
    "look": "Curtain fringe, glasses and red apron.",
    "anatomy": "Heart face, straight nose, almond eyes. Gaze shifts before each wrist lifts its stemmed glass.",
    "image": "portraits/pedia_uni-48.webp",
    "count": 1,
    "notes": "Compare the gaze and raised wrist with the Uni version.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "57,674 body triangles",
    "match": 75
  },
  {
    "name": "Luca",
    "role": "Cask keeper",
    "location": "Source &amp; Cask",
    "look": "Low cap, mustache and blue shirt.",
    "anatomy": "Square face, rounded nose, soft eyes. Shallow bend and staggered reaches.",
    "image": "portraits/pedia_uni-49.webp",
    "count": 1,
    "notes": "The low cap simplifies the silhouette and partially hides the brow.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "51,926 body triangles",
    "match": 76
  },
  {
    "name": "Esme",
    "role": "Whisky blender",
    "location": "Source &amp; Cask",
    "look": "High knot, purple bow and matching apron.",
    "anatomy": "Tapered face, lifted nose, level eyes. Wrist tilts the bottle over a glass.",
    "image": "portraits/pedia_uni-50.webp",
    "count": 1,
    "notes": "Keep the pouring wrist and glass separated in profile.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "58,652 body triangles",
    "match": 77
  },
  {
    "name": "Luz",
    "role": "Coffee picker",
    "location": "Steep &amp; Energy",
    "look": "Dark curls, gold check and straw hat.",
    "anatomy": "Broad face, low nose, deep eyes. Torso tips forward as hands alternate.",
    "image": "portraits/pedia_uni-51.webp",
    "count": 1,
    "notes": "The hat brim can mask the eyes when viewed from above.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "56,810 body triangles",
    "match": 78
  },
  {
    "name": "Jules",
    "role": "Green coffee grader",
    "location": "Steep &amp; Energy",
    "look": "Cap, round frames and leaf-green apron.",
    "anatomy": "Oblong face, aquiline nose, hooded eyes. Torso tips forward as hands alternate.",
    "image": "portraits/pedia_uni-52.webp",
    "count": 1,
    "notes": "The low cap simplifies the silhouette and partially hides the brow.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "51,342 body triangles",
    "match": 79
  },
  {
    "name": "Asha",
    "role": "Tea picker",
    "location": "Steep &amp; Energy",
    "look": "Plait, straw hat and green apron.",
    "anatomy": "Angular face, broad nose, almond eyes. Torso tips forward as hands alternate.",
    "image": "portraits/pedia_uni-53.webp",
    "count": 1,
    "notes": "The hat brim can mask the eyes when viewed from above.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "54,352 body triangles",
    "match": 80
  },
  {
    "name": "Ren",
    "role": "Tea brewer",
    "location": "Steep &amp; Energy",
    "look": "Grey hair, goatee and teal apron.",
    "anatomy": "Round face, straight nose, soft eyes. Staggered grips follow one rigid paddle.",
    "image": "portraits/pedia_uni-54.webp",
    "count": 1,
    "notes": "Check the second hand against the moving paddle.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "56,942 body triangles",
    "match": 81
  },
  {
    "name": "Iona",
    "role": "Kombucha attendant",
    "location": "Steep &amp; Energy",
    "look": "Bob under a blue cap and paired glasses.",
    "anatomy": "Diamond face, rounded nose, lifted eyes. Gaze shifts before each wrist lifts its stemmed glass.",
    "image": "portraits/pedia_uni-55.webp",
    "count": 1,
    "notes": "Compare the gaze and raised wrist with the Uni version.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "59,462 body triangles",
    "match": 82
  },
  {
    "name": "Robin",
    "role": "Produce grader",
    "location": "Steep &amp; Energy",
    "look": "Straw hat, check shirt and beard.",
    "anatomy": "Heart face, short nose, level eyes. Torso tips forward as hands alternate.",
    "image": "portraits/pedia_uni-56.webp",
    "count": 1,
    "notes": "The hat brim can mask the eyes when viewed from above.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "54,374 body triangles",
    "match": 83
  },
  {
    "name": "Dara",
    "role": "Pulse grower",
    "location": "Steep &amp; Energy",
    "look": "Blue cap, pale shirt and lightning crest.",
    "anatomy": "Square face, broad nose, arched eyes. Torso tips forward as hands alternate.",
    "image": "portraits/pedia_uni-57.webp",
    "count": 1,
    "notes": "The low cap simplifies the silhouette and partially hides the brow.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "54,682 body triangles",
    "match": 84
  },
  {
    "name": "Cam",
    "role": "Guarana grader",
    "location": "Steep &amp; Energy",
    "look": "Side part and round frames above a navy apron.",
    "anatomy": "Pear face, lifted nose, almond eyes. Torso tips forward as hands alternate.",
    "image": "portraits/pedia_uni-58.webp",
    "count": 1,
    "notes": "Check the tipped head against the work surface.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "53,838 body triangles",
    "match": 85
  },
  {
    "name": "Jin",
    "role": "Juice operator",
    "location": "Steep &amp; Energy",
    "look": "Braids, cap and two contrasting samples.",
    "anatomy": "Broad face, strong nose, hooded eyes. Gaze shifts before each wrist lifts its stemmed glass.",
    "image": "portraits/pedia_uni-59.webp",
    "count": 1,
    "notes": "The low cap simplifies the silhouette and partially hides the brow.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "56,130 body triangles",
    "match": 86
  },
  {
    "name": "Noa",
    "role": "Ingredient technician",
    "location": "Steep &amp; Energy",
    "look": "Quiff, stubble and dark frames.",
    "anatomy": "Oval face, low nose, soft eyes. Wrist tilts the bottle over a glass.",
    "image": "portraits/pedia_uni-60.webp",
    "count": 1,
    "notes": "Keep the pouring wrist and glass separated in profile.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "54,992 body triangles",
    "match": 87
  },
  {
    "name": "Max",
    "role": "Case packer",
    "location": "Steep &amp; Energy",
    "look": "Blue cap, plait and teal book.",
    "anatomy": "Angular face, lifted nose, open eyes. Wrists meet opposing book edges.",
    "image": "portraits/pedia_uni-61.webp",
    "count": 1,
    "notes": "The low cap simplifies the silhouette and partially hides the brow.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "56,300 body triangles",
    "match": 88
  },
  {
    "name": "Lila",
    "role": "Cider apple grader",
    "location": "Trade &amp; service",
    "look": "Low cap, mustache and rose check.",
    "anatomy": "Diamond face, aquiline nose, almond eyes. Torso tips forward as hands alternate.",
    "image": "portraits/pedia_uni-62.webp",
    "count": 1,
    "notes": "The low cap simplifies the silhouette and partially hides the brow.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "51,126 body triangles",
    "match": 89
  },
  {
    "name": "Joss",
    "role": "Cider taster",
    "location": "Trade &amp; service",
    "look": "Ponytail, plum bow and two tasting glasses.",
    "anatomy": "Round face, strong nose, arched eyes. Gaze shifts before each wrist lifts its stemmed glass.",
    "image": "portraits/pedia_uni-63.webp",
    "count": 1,
    "notes": "Compare the gaze and raised wrist with the Uni version.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "58,822 body triangles",
    "match": 90
  },
  {
    "name": "Marisol",
    "role": "Agua fresca maker",
    "location": "Trade &amp; service",
    "look": "Silver twists, gold shirt and dark apron.",
    "anatomy": "Pear face, broad nose, level eyes. Staggered grips follow one rigid paddle.",
    "image": "portraits/pedia_uni-64.webp",
    "count": 1,
    "notes": "Check the second hand against the moving paddle.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "63,634 body triangles",
    "match": 91
  },
  {
    "name": "Alex",
    "role": "Quality analyst",
    "location": "Trade &amp; service",
    "look": "Pixie cut, glasses and lavender shirt.",
    "anatomy": "Tapered face, straight nose, deep eyes. Gaze shifts before each wrist lifts its stemmed glass.",
    "image": "portraits/pedia_uni-65.webp",
    "count": 1,
    "notes": "Compare the gaze and raised wrist with the Uni version.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "58,906 body triangles",
    "match": 92
  },
  {
    "name": "Lee",
    "role": "Shipping clerk",
    "location": "Trade &amp; service",
    "look": "Fade, chin beard and two-hand crate.",
    "anatomy": "Oval face, short nose, open eyes. Both hands target the crate handles.",
    "image": "portraits/pedia_uni-66.webp",
    "count": 1,
    "notes": "The low cap simplifies the silhouette and partially hides the brow.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "55,522 body triangles",
    "match": 93
  },
  {
    "name": "Joan",
    "role": "Receiving supervisor",
    "location": "Trade &amp; service",
    "look": "Silver bob, glasses and teal field book.",
    "anatomy": "Angular face, straight nose, soft eyes. Wrists meet opposing book edges.",
    "image": "portraits/pedia_uni-67.webp",
    "count": 1,
    "notes": "Check finger clearance along the two book edges.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "63,790 body triangles",
    "match": 94
  },
  {
    "name": "Viktor",
    "role": "Retail specialist",
    "location": "Trade &amp; service",
    "look": "Side part, mustache, long tie and a fitted plum waistcoat with vine motif.",
    "anatomy": "Oblong face, strong nose, almond eyes. Opposed book grip. The vest’s expanded back gives the shoulders more room.",
    "image": "portraits/pedia_uni-68.webp",
    "count": 1,
    "notes": "The fitted waistcoat and silk tie distinguish this role from the apron crew.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      5,
      5,
      4
    ],
    "metrics": "49,910 body triangles",
    "match": 95
  },
  {
    "name": "Remy",
    "role": "Beverage steward",
    "location": "Trade &amp; service",
    "look": "Dark bun, navy bow and tipped bottle.",
    "anatomy": "Round face, lifted nose, hooded eyes. Wrist tilts the bottle over a glass.",
    "image": "portraits/pedia_uni-69.webp",
    "count": 1,
    "notes": "Keep the pouring wrist and glass separated in profile.",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "58,652 body triangles",
    "match": 96
  },
  {
    "name": "Mina",
    "role": "Cashier",
    "location": "Bottle shop",
    "look": "Copper braids, teal apron and dark green bottle.",
    "anatomy": "Angular face, short nose, level eyes. Bottle scan with lateral wrist travel.",
    "image": "portraits/pedia_uni-70.webp",
    "count": 1,
    "notes": "Face reused from Pia (Orchard student).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "58,188 body triangles",
    "match": 97
  },
  {
    "name": "Leon",
    "role": "Customer",
    "location": "Bottle shop",
    "look": "Blue check and red carry basket.",
    "anatomy": "Oval face, broad nose, arched eyes. Low basket grip at the outside hip.",
    "image": "portraits/pedia_uni-71.webp",
    "count": 1,
    "notes": "Face reused from Kit (Southwest crossing).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "49,368 body triangles",
    "match": 98
  },
  {
    "name": "Ben",
    "role": "Cashier",
    "location": "Bottle shop",
    "look": "Dark glasses, teal apron and bottle.",
    "anatomy": "Diamond face, straight nose, open eyes. Scan motion links eye line to wrist.",
    "image": "portraits/pedia_uni-72.webp",
    "count": 1,
    "notes": "Face reused from Dev (Bridge walk).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "52,436 body triangles",
    "match": 99
  },
  {
    "name": "Tess",
    "role": "Customer",
    "location": "Bottle shop",
    "look": "Orange motif shirt and upright phone.",
    "anatomy": "Angular face, short nose, soft eyes. Phone stays upright through the reach.",
    "image": "portraits/pedia_uni-73.webp",
    "count": 1,
    "notes": "Face reused from Suki (Compass walk).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "53,586 body triangles",
    "match": 100
  },
  {
    "name": "Rafi",
    "role": "Stocker",
    "location": "Bottle shop",
    "look": "Blue cap, braid and sea-green herringbone under a teal apron.",
    "anatomy": "Oval face, straight nose, soft eyes. Shelf reach with vertical bottle grip.",
    "image": "portraits/pedia_uni-74.webp",
    "count": 1,
    "notes": "Face reused from Flora (Harvest picker).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      3,
      5,
      4
    ],
    "metrics": "50,268 body triangles",
    "match": 101
  },
  {
    "name": "Kai",
    "role": "Runner",
    "location": "Bottle shop",
    "look": "Work cap, dark teal shirt and pouch.",
    "anatomy": "Square face, aquiline nose, deep eyes. Paired grips follow the dolly handle.",
    "image": "portraits/pedia_uni-75.webp",
    "count": 1,
    "notes": "Face reused from Theo (Riverside guide).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "52,622 body triangles",
    "match": 102
  },
  {
    "name": "Ada",
    "role": "Stocker",
    "location": "Bottle shop",
    "look": "Silver hair and a low cap over pale herringbone workwear.",
    "anatomy": "Oblong face, aquiline nose, hooded eyes. Bottle moves from dolly to shelf.",
    "image": "portraits/pedia_uni-76.webp",
    "count": 1,
    "notes": "Face reused from Jules (Green coffee grader).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "53,964 body triangles",
    "match": 103
  },
  {
    "name": "Jo",
    "role": "Runner",
    "location": "Bottle shop",
    "look": "Curls peeking beneath work cap.",
    "anatomy": "Heart face, lifted nose, open eyes. Two hands guide the case dolly.",
    "image": "portraits/pedia_uni-77.webp",
    "count": 1,
    "notes": "Face reused from Mira (Welcome guide).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "53,926 body triangles",
    "match": 104
  },
  {
    "name": "Noor",
    "role": "Customer",
    "location": "Bottle shop",
    "look": "Pink pattern and raised amber bottle.",
    "anatomy": "Oblong face, broad nose, lifted eyes. Hand rotates the bottle under the gaze.",
    "image": "portraits/pedia_uni-78.webp",
    "count": 1,
    "notes": "Face reused from Mina (Reading a map).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "53,586 body triangles",
    "match": 105
  },
  {
    "name": "Owen",
    "role": "Shopper",
    "location": "Bottle shop",
    "look": "Camel jacket and pack straps.",
    "anatomy": "Oblong face, low nose, level eyes. Walking arm swing and weighted stride.",
    "image": "portraits/pedia_uni-79.webp",
    "count": 1,
    "notes": "Face reused from Finn (Campus walk).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "46,328 body triangles",
    "match": 106
  },
  {
    "name": "Rosa",
    "role": "Receiver",
    "location": "Receiving dock",
    "look": "Blond side sweep, glasses and teal apron over cream herringbone.",
    "anatomy": "Tapered face, straight nose, deep eyes. Downward gaze and reaching arms.",
    "image": "portraits/pedia_uni-80.webp",
    "count": 1,
    "notes": "Face reused from Alex (Quality analyst).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      3,
      5,
      4
    ],
    "metrics": "57,070 body triangles",
    "match": 107
  },
  {
    "name": "Drew",
    "role": "Vendor",
    "location": "Receiving dock",
    "look": "Blue cap, goatee and blue check.",
    "anatomy": "Oval face, short nose, open eyes. Alternating desk gestures with torso sway.",
    "image": "portraits/pedia_uni-81.webp",
    "count": 1,
    "notes": "Face reused from Lee (Shipping clerk).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "49,074 body triangles",
    "match": 108
  },
  {
    "name": "Eli",
    "role": "Vendor",
    "location": "Receiving dock",
    "look": "Beard and dark blue work shirt.",
    "anatomy": "Pear face, strong nose, hooded eyes. Two hands target the jack crossbar.",
    "image": "portraits/pedia_uni-82.webp",
    "count": 1,
    "notes": "Face reused from Dante (Crush pad operator).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "52,142 body triangles",
    "match": 109
  },
  {
    "name": "Clémence",
    "role": "Captain",
    "location": "Dining room",
    "look": "Swept hair, teal apron and green book.",
    "anatomy": "Diamond face, short nose, lifted eyes. Wrists meet opposing book edges.",
    "image": "portraits/pedia_uni-83.webp",
    "count": 1,
    "notes": "Face reused from Nico (Grape sorter).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "55,058 body triangles",
    "match": 110
  },
  {
    "name": "Pia",
    "role": "Guest",
    "location": "Dining room",
    "look": "Short crop and coral shirt.",
    "anatomy": "Square face, rounded nose, almond eyes. Bent knee pose and table-height wrists.",
    "image": "portraits/pedia_uni-84.webp",
    "count": 1,
    "notes": "Face reused from Fern (Coffee break).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "50,946 body triangles",
    "match": 111
  },
  {
    "name": "Luca",
    "role": "Guest",
    "location": "Dining room",
    "look": "Silver quiff and powder-blue shirt.",
    "anatomy": "Square face, aquiline nose, deep eyes. Bent knee pose and table-height wrists.",
    "image": "portraits/pedia_uni-85.webp",
    "count": 1,
    "notes": "Face reused from Theo (Riverside guide).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "53,906 body triangles",
    "match": 112
  },
  {
    "name": "Émile",
    "role": "Sommelier",
    "location": "Dining room",
    "look": "Trim fringe, bow tie and wine apron.",
    "anatomy": "Oblong face, low nose, level eyes. Wrist tilts the bottle over a glass.",
    "image": "portraits/pedia_uni-86.webp",
    "count": 1,
    "notes": "Face reused from Finn (Campus walk).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "51,320 body triangles",
    "match": 113
  },
  {
    "name": "Idris",
    "role": "Server",
    "location": "Dining room",
    "look": "Tight curls, beard and two-cup tray.",
    "anatomy": "Pear face, strong nose, hooded eyes. Walking gait with level two-hand tray.",
    "image": "portraits/pedia_uni-87.webp",
    "count": 1,
    "notes": "Face reused from Dante (Crush pad operator).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "67,270 body triangles",
    "match": 114
  },
  {
    "name": "Joana",
    "role": "Bartender",
    "location": "Terrace bar",
    "look": "High knot, bow and bright metal shaker.",
    "anatomy": "Angular face, low nose, arched eyes. Both hands follow the shaker axis.",
    "image": "portraits/pedia_uni-88.webp",
    "count": 1,
    "notes": "Face reused from Alba (Fermentation lead).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      5,
      5,
      4
    ],
    "metrics": "59,014 body triangles",
    "match": 115
  },
  {
    "name": "Sofia",
    "role": "Chef",
    "location": "Kitchen",
    "look": "Pleated toque, round glasses, green kerchief and fine tongs.",
    "anatomy": "Oblong face, straight nose, open eyes. Forward lean and narrow tweezer grip.",
    "image": "portraits/pedia_uni-89.webp",
    "count": 1,
    "notes": "Face reused from Mara (Mara).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      5,
      5,
      4
    ],
    "metrics": "53,820 body triangles",
    "match": 116
  },
  {
    "name": "Bruno",
    "role": "Receiver",
    "location": "Receiving",
    "look": "Work cap, pale blue shirt and clipboard.",
    "anatomy": "Oblong face, aquiline nose, hooded eyes. Both wrists follow a tilted clipboard.",
    "image": "portraits/pedia_uni-90.webp",
    "count": 1,
    "notes": "Face reused from Jules (Green coffee grader).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "51,666 body triangles",
    "match": 117
  },
  {
    "name": "Armand",
    "role": "Cellar lead",
    "location": "Terrace cellar",
    "look": "Glasses, pointed beard and green bottle.",
    "anatomy": "Diamond face, aquiline nose, soft eyes. Raised bottle tilts with the wrist.",
    "image": "portraits/pedia_uni-91.webp",
    "count": 1,
    "notes": "Face reused from Arlo (Arlo).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "56,356 body triangles",
    "match": 118
  },
  {
    "name": "Lina",
    "role": "Juice maker",
    "location": "Terrace Market",
    "look": "High knot, orange apron and small cup.",
    "anatomy": "Tapered face, lifted nose, level eyes. Raised cup follows the right wrist.",
    "image": "portraits/pedia_uni-92.webp",
    "count": 1,
    "notes": "Face reused from Esme (Esme).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "58,256 body triangles",
    "match": 119
  },
  {
    "name": "Hugo",
    "role": "Dairy producer",
    "location": "Terrace Market",
    "look": "Center part, mustache and cream bottle.",
    "anatomy": "Tapered face, straight nose, lifted eyes. Raised bottle follows the right wrist.",
    "image": "portraits/pedia_uni-93.webp",
    "count": 1,
    "notes": "Face reused from Malik (North quay).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "56,700 body triangles",
    "match": 120
  },
  {
    "name": "Matteo",
    "role": "Roaster",
    "location": "Terrace Market",
    "look": "Short fringe, gingham and clay apron.",
    "anatomy": "Angular face, rounded nose, hooded eyes. Raised cup follows the right wrist.",
    "image": "portraits/pedia_uni-94.webp",
    "count": 1,
    "notes": "Face reused from Tomas (Tomas).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "56,540 body triangles",
    "match": 121
  },
  {
    "name": "Amélie",
    "role": "Tea maker",
    "location": "Terrace Market",
    "look": "Silver bob and plum apron.",
    "anatomy": "Broad face, rounded nose, almond eyes. Raised bottle follows the right wrist.",
    "image": "portraits/pedia_uni-95.webp",
    "count": 1,
    "notes": "Face reused from Inés (Compass guide).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "61,360 body triangles",
    "match": 122
  },
  {
    "name": "Anouk",
    "role": "Bottler",
    "location": "Terrace Market",
    "look": "Short sweep and green apron.",
    "anatomy": "Round face, lifted nose, hooded eyes. Raised cup follows the right wrist.",
    "image": "portraits/pedia_uni-96.webp",
    "count": 1,
    "notes": "Face reused from Remy (Beverage steward).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "58,256 body triangles",
    "match": 123
  },
  {
    "name": "Rui",
    "role": "Botanical blender",
    "location": "Terrace Market",
    "look": "Goatee, yellow apron and amber bottle.",
    "anatomy": "Oval face, short nose, open eyes. Raised bottle follows the right wrist.",
    "image": "portraits/pedia_uni-97.webp",
    "count": 1,
    "notes": "Face reused from Lee (Shipping clerk).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "54,524 body triangles",
    "match": 124
  },
  {
    "name": "Léonie",
    "role": "Host",
    "location": "Solenne",
    "look": "Copper braids and dark apron.",
    "anatomy": "Angular face, short nose, level eyes. Head tracking and an open arm gesture.",
    "image": "portraits/pedia_uni-98.webp",
    "count": 1,
    "notes": "Face reused from Pia (Orchard student).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "57,270 body triangles",
    "match": 125
  },
  {
    "name": "Mina",
    "role": "Guest",
    "location": "Solenne",
    "look": "Plait, round glasses and a coral pinstripe shirt.",
    "anatomy": "Angular face, broad nose, almond eyes. Bent knee pose and table-height wrists.",
    "image": "portraits/pedia_uni-99.webp",
    "count": 1,
    "notes": "Face reused from Asha (Tea picker).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "54,180 body triangles",
    "match": 126
  },
  {
    "name": "Kai",
    "role": "Guest",
    "location": "Solenne",
    "look": "Silver beard, wire frames and green pinstripes.",
    "anatomy": "Round face, broad nose, deep eyes. Bent knee pose and table-height wrists.",
    "image": "portraits/pedia_uni-100.webp",
    "count": 1,
    "notes": "Face reused from Enzo (Cellar hand).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "55,418 body triangles",
    "match": 127
  },
  {
    "name": "Rosa",
    "role": "Guest",
    "location": "Solenne",
    "look": "High curls and magenta shirt.",
    "anatomy": "Tapered face, strong nose, almond eyes. Bent knee pose and table-height wrists.",
    "image": "portraits/pedia_uni-101.webp",
    "count": 1,
    "notes": "Face reused from Noor (Cellar analyst).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "61,156 body triangles",
    "match": 128
  },
  {
    "name": "Henri",
    "role": "Guest",
    "location": "Solenne",
    "look": "Quiff and blue shirt.",
    "anatomy": "Oblong face, straight nose, hooded eyes. Bent knee pose and table-height wrists.",
    "image": "portraits/pedia_uni-102.webp",
    "count": 1,
    "notes": "Face reused from Gus (Dinner guest).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "53,426 body triangles",
    "match": 129
  },
  {
    "name": "Cyril",
    "role": "Sommelier",
    "location": "Solenne",
    "look": "Swept hair, bow tie and green bottle.",
    "anatomy": "Square face, aquiline nose, deep eyes. Raised bottle tilts with the wrist.",
    "image": "portraits/pedia_uni-103.webp",
    "count": 1,
    "notes": "Face reused from Theo (Riverside guide).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "58,700 body triangles",
    "match": 130
  },
  {
    "name": "Giselle",
    "role": "Server",
    "location": "Solenne",
    "look": "Dark updo, navy bow and tea tray.",
    "anatomy": "Diamond face, short nose, lifted eyes. Walking gait with level two-hand tray.",
    "image": "portraits/pedia_uni-104.webp",
    "count": 1,
    "notes": "Face reused from Nico (Grape sorter).",
    "tab": "Sip Academy",
    "kind": "Human",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "55,058 body triangles",
    "match": 131
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Grower · intake",
    "role": "Grower",
    "location": "Winery · Intake",
    "look": "Wide straw hat, rust shirt and brown work boots, round glasses.",
    "anatomy": "Both elbows bend toward a single cup. A tipped head hides much of the gaze beneath the hat.",
    "notes": "Adjust the brim or glance angle so the eyes remain readable during inspection.",
    "count": 1,
    "image": "portraits/shots-0.webp",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "7,134 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Tasting host",
    "role": "Tasting host",
    "location": "Winery · Cellar service",
    "look": "Cream shirt, wine apron and brass-trimmed pocket, round glasses · claret bottle and stemmed glass.",
    "anatomy": "One hand grips the stem while the other rotates the bottle. Elbows rise unevenly with the pour.",
    "notes": "Check face visibility over the raised vessel from the visitor side.",
    "count": 1,
    "image": "portraits/shots-1.webp",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "7,222 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Cellar worker · processing",
    "role": "Cellar worker",
    "location": "Winery · Process",
    "look": "Cream shirt, wine apron and brass-trimmed pocket.",
    "anatomy": "The upper hand curls around the handle while the other palm turns upward to support the cup.",
    "notes": "The sample pose repeats across roles. A task-specific hand pose would differentiate this shift.",
    "count": 1,
    "image": "portraits/shots-2.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "7,312 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Grower · receiving",
    "role": "Grower",
    "location": "Winery · Receiving",
    "look": "Wide straw hat, rust shirt and brown work boots, short beard · crate with mixed produce.",
    "anatomy": "Bent elbows hold the crate level. Both wrist targets stay fixed to its sides through the stride.",
    "notes": "Add a stronger shift at the hips to convey the weight of the crate.",
    "count": 1,
    "image": "portraits/shots-3.webp",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "7,210 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Packing operator",
    "role": "Line operator",
    "location": "Winery · Packing",
    "look": "Navy work cap, bright braces, ID badge and protective gloves · crate with three bottles.",
    "anatomy": "Bent elbows hold the crate level. Both wrist targets stay fixed to its sides through the stride.",
    "notes": "Add a stronger shift at the hips to convey the weight of the crate.",
    "count": 1,
    "image": "portraits/shots-4.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,574 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Cellar worker · prep",
    "role": "Cellar worker",
    "location": "Winery · Preparation",
    "look": "Cream shirt, wine apron and brass-trimmed pocket.",
    "anatomy": "The upper hand curls around the handle while the other palm turns upward to support the cup.",
    "notes": "The sample pose repeats across roles. A task-specific hand pose would differentiate this shift.",
    "count": 1,
    "image": "portraits/shots-5.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "7,078 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Cooper",
    "role": "Cooper",
    "location": "Winery · Cooper",
    "look": "Cream shirt, wine apron and brass-trimmed pocket, round glasses.",
    "anatomy": "The upper hand curls around the handle while the other palm turns upward to support the cup.",
    "notes": "The cooper shares a cellar outfit and inspection cup. A barrel tool would clarify this role.",
    "count": 1,
    "image": "portraits/shots-6.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "7,456 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Tasting guest",
    "role": "Visitor",
    "location": "Winery · Tasting",
    "look": "Rust button-down, round glasses, beard and a cross-body strap.",
    "anatomy": "Relaxed shoulder rotation and a slight hip shift. The hands hang nearly straight in the pause.",
    "notes": "Give the waiting guest a hand gesture to distinguish the idle pose from the other rooms.",
    "count": 1,
    "image": "portraits/shots-7.webp",
    "score": [
      4,
      3,
      4
    ],
    "metrics": "7,030 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Quality technician",
    "role": "Lab technician",
    "location": "Winery · Quality",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with ochre trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-8.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,964 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Grower · intake",
    "role": "Grower",
    "location": "Brewery · Intake",
    "look": "Wide straw hat, rust shirt and brown work boots, round glasses.",
    "anatomy": "Both elbows bend toward a single cup. A tipped head hides much of the gaze beneath the hat.",
    "notes": "Adjust the brim or glance angle so the eyes remain readable during inspection.",
    "count": 1,
    "image": "portraits/shots-9.webp",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "7,134 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Draught server",
    "role": "Draught server",
    "location": "Brewery · Counter",
    "look": "Navy peaked cap, blue work shirt and a tool pocket on the brown apron · brass tap and pint glass.",
    "anatomy": "One arm reaches for the lever while the other angles the pint beneath the tap.",
    "notes": "Check hand clearance where the tap hardware overlaps the forearm.",
    "count": 1,
    "image": "portraits/shots-10.webp",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "7,126 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Brewer · processing",
    "role": "Brewer",
    "location": "Brewery · Process",
    "look": "Navy peaked cap, blue work shirt and a tool pocket on the brown apron.",
    "anatomy": "The upper hand curls around the handle while the other palm turns upward to support the cup.",
    "notes": "The sample pose repeats across roles. A task-specific hand pose would differentiate this shift.",
    "count": 1,
    "image": "portraits/shots-11.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "7,156 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Grower · receiving",
    "role": "Grower",
    "location": "Brewery · Receiving",
    "look": "Wide straw hat, rust shirt and brown work boots, short beard · crate with two sacks.",
    "anatomy": "Bent elbows hold the crate level. Both wrist targets stay fixed to its sides through the stride.",
    "notes": "Add a stronger shift at the hips to convey the weight of the crate.",
    "count": 1,
    "image": "portraits/shots-12.webp",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "7,210 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Packing operator",
    "role": "Line operator",
    "location": "Brewery · Packing",
    "look": "Navy work cap, bright braces, ID badge and protective gloves · crate with three bottles.",
    "anatomy": "Bent elbows hold the crate level. Both wrist targets stay fixed to its sides through the stride.",
    "notes": "Add a stronger shift at the hips to convey the weight of the crate.",
    "count": 1,
    "image": "portraits/shots-13.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,574 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Brewer · prep",
    "role": "Brewer",
    "location": "Brewery · Preparation",
    "look": "Navy peaked cap, blue work shirt and a tool pocket on the brown apron.",
    "anatomy": "The upper hand curls around the handle while the other palm turns upward to support the cup.",
    "notes": "The sample pose repeats across roles. A task-specific hand pose would differentiate this shift.",
    "count": 1,
    "image": "portraits/shots-14.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "7,126 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Tasting guest",
    "role": "Visitor",
    "location": "Brewery · Tasting",
    "look": "Red oxford shirt and a diagonal bag strap.",
    "anatomy": "Relaxed shoulder rotation and a slight hip shift. The hands hang nearly straight in the pause.",
    "notes": "Give the waiting guest a hand gesture to distinguish the idle pose from the other rooms.",
    "count": 1,
    "image": "portraits/shots-15.webp",
    "score": [
      4,
      3,
      4
    ],
    "metrics": "6,900 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Quality technician",
    "role": "Lab technician",
    "location": "Brewery · Quality",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with ochre trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-16.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,964 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Grower · intake",
    "role": "Grower",
    "location": "Distillery · Intake",
    "look": "Wide straw hat, rust shirt and brown work boots, round glasses.",
    "anatomy": "Both elbows bend toward a single cup. A tipped head hides much of the gaze beneath the hat.",
    "notes": "Adjust the brim or glance angle so the eyes remain readable during inspection.",
    "count": 1,
    "image": "portraits/shots-17.webp",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "7,134 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Tasting host",
    "role": "Tasting host",
    "location": "Distillery · Flight",
    "look": "Dark cap, full beard, forest-green shirt and chestnut apron · decanter and tulip glass.",
    "anatomy": "The stem grip stays low and the raised wrist tracks the decanter through its turn.",
    "notes": "Check face visibility over the raised vessel from the visitor side.",
    "count": 1,
    "image": "portraits/shots-18.webp",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "7,202 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Distiller · processing",
    "role": "Distiller",
    "location": "Distillery · Process",
    "look": "Dark cap, full beard, forest-green shirt and chestnut apron.",
    "anatomy": "The upper hand curls around the handle while the other palm turns upward to support the cup.",
    "notes": "The beard follows a hard jaw outline. Soften the transition beneath the chin.",
    "count": 1,
    "image": "portraits/shots-19.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "7,232 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Grower · receiving",
    "role": "Grower",
    "location": "Distillery · Receiving",
    "look": "Wide straw hat, rust shirt and brown work boots, short beard · crate with two sacks.",
    "anatomy": "Bent elbows hold the crate level. Both wrist targets stay fixed to its sides through the stride.",
    "notes": "Add a stronger shift at the hips to convey the weight of the crate.",
    "count": 1,
    "image": "portraits/shots-20.webp",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "7,210 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Packing operator",
    "role": "Line operator",
    "location": "Distillery · Packing",
    "look": "Navy work cap, bright braces, ID badge and protective gloves · crate with three bottles.",
    "anatomy": "Bent elbows hold the crate level. Both wrist targets stay fixed to its sides through the stride.",
    "notes": "Add a stronger shift at the hips to convey the weight of the crate.",
    "count": 1,
    "image": "portraits/shots-21.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,574 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Distiller · prep",
    "role": "Distiller",
    "location": "Distillery · Preparation",
    "look": "Dark cap, full beard, forest-green shirt and chestnut apron.",
    "anatomy": "The upper hand curls around the handle while the other palm turns upward to support the cup.",
    "notes": "The beard follows a hard jaw outline. Soften the transition beneath the chin.",
    "count": 1,
    "image": "portraits/shots-22.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "7,202 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Quality technician",
    "role": "Lab technician",
    "location": "Distillery · Quality",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with copper trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-23.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,994 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Grower · intake",
    "role": "Grower",
    "location": "Coffee · Intake",
    "look": "Wide straw hat, rust shirt and brown work boots, round glasses.",
    "anatomy": "Both elbows bend toward a single cup. A tipped head hides much of the gaze beneath the hat.",
    "notes": "Adjust the brim or glance angle so the eyes remain readable during inspection.",
    "count": 1,
    "image": "portraits/shots-24.webp",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "7,134 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Espresso barista",
    "role": "Barista",
    "location": "Coffee · Espresso",
    "look": "Cream shirt and teal apron with a stitched pen pocket.",
    "anatomy": "The hands tilt pitcher and cup independently. Gaze follows the milk stream.",
    "notes": "Use this pour as the reference for close hand contact and transitions between tools.",
    "count": 1,
    "image": "portraits/shots-25.webp",
    "score": [
      5,
      5,
      5
    ],
    "metrics": "7,158 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Barista · processing",
    "role": "Barista",
    "location": "Coffee · Process",
    "look": "Cream shirt and teal apron with a stitched pen pocket, round glasses.",
    "anatomy": "The upper hand curls around the handle while the other palm turns upward to support the cup.",
    "notes": "The sample pose repeats across roles. A task-specific hand pose would differentiate this shift.",
    "count": 1,
    "image": "portraits/shots-26.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "7,536 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Grower · receiving",
    "role": "Grower",
    "location": "Coffee · Receiving",
    "look": "Wide straw hat, rust shirt and brown work boots, short beard · crate with mixed produce.",
    "anatomy": "Bent elbows hold the crate level. Both wrist targets stay fixed to its sides through the stride.",
    "notes": "Add a stronger shift at the hips to convey the weight of the crate.",
    "count": 1,
    "image": "portraits/shots-27.webp",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "7,210 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Coffee barista",
    "role": "Barista",
    "location": "Coffee · Bar service",
    "look": "Cream shirt and teal apron with a stitched pen pocket.",
    "anatomy": "One arm lifts a metal pitcher as the opposite hand holds the cup level.",
    "notes": "Compare the simpler wrist turn with the espresso station’s two-vessel choreography.",
    "count": 1,
    "image": "portraits/shots-28.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "7,362 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Barista · prep",
    "role": "Barista",
    "location": "Coffee · Preparation",
    "look": "Cream shirt and teal apron with a stitched pen pocket.",
    "anatomy": "The upper hand curls around the handle while the other palm turns upward to support the cup.",
    "notes": "The sample pose repeats across roles. A task-specific hand pose would differentiate this shift.",
    "count": 1,
    "image": "portraits/shots-29.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "7,158 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Packing operator",
    "role": "Line operator",
    "location": "Coffee · Packing",
    "look": "Navy work cap, bright braces, ID badge and protective gloves · crate with three bottles.",
    "anatomy": "Bent elbows hold the crate level. Both wrist targets stay fixed to its sides through the stride.",
    "notes": "Add a stronger shift at the hips to convey the weight of the crate.",
    "count": 1,
    "image": "portraits/shots-30.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,604 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Café customer",
    "role": "Visitor",
    "location": "Coffee · Order",
    "look": "Rust button-down, round glasses, beard and a cross-body strap.",
    "anatomy": "Relaxed shoulder rotation and a slight hip shift. The hands hang nearly straight in the pause.",
    "notes": "Give the waiting guest a hand gesture to distinguish the idle pose from the other rooms.",
    "count": 1,
    "image": "portraits/shots-31.webp",
    "score": [
      4,
      3,
      4
    ],
    "metrics": "7,030 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Quality technician",
    "role": "Lab technician",
    "location": "Coffee · Quality",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with copper trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-32.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,964 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Reader A",
    "role": "Visitor",
    "location": "Coffee · Reader A",
    "look": "Navy cardigan, white insert, watch and tan trousers.",
    "anatomy": "Spine inclines toward the pages. Hands track the print as the feet remain planted.",
    "notes": "Review thigh clearance against the chair and table. Furniture is excluded from this view.",
    "count": 1,
    "image": "portraits/shots-33.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,686 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Conversation guest A",
    "role": "Visitor",
    "location": "Coffee · Conversation guest A",
    "look": "Rust scarf, muted green pullover and rolled hems.",
    "anatomy": "The near speaker lifts one hand from the table while the other anchors the pose.",
    "notes": "Review thigh clearance against the chair and table. Furniture is excluded from this view.",
    "count": 1,
    "image": "portraits/shots-34.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,708 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Conversation guest B",
    "role": "Visitor",
    "location": "Coffee · Conversation guest B",
    "look": "Cream linen shirt, dark beard and watch.",
    "anatomy": "The opposite guest alternates a lifted hand and a small listening nod.",
    "notes": "Review thigh clearance against the chair and table. Furniture is excluded from this view.",
    "count": 1,
    "image": "portraits/shots-35.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "7,070 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Reader B",
    "role": "Visitor",
    "location": "Coffee · Reader B",
    "look": "Glasses, wine shirt, silver hair and a cross-body strap.",
    "anatomy": "Bent knees and bowed head establish a reading pose. One wrist follows the line of text.",
    "notes": "Review thigh clearance against the chair and table. Furniture is excluded from this view.",
    "count": 1,
    "image": "portraits/shots-36.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "7,014 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Grower · intake",
    "role": "Grower",
    "location": "Tea · Intake",
    "look": "Wide straw hat, rust shirt and brown work boots, round glasses.",
    "anatomy": "Both elbows bend toward a single cup. A tipped head hides much of the gaze beneath the hat.",
    "notes": "Adjust the brim or glance angle so the eyes remain readable during inspection.",
    "count": 1,
    "image": "portraits/shots-37.webp",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "7,134 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Gongfu tea host",
    "role": "Tea host",
    "location": "Tea · Gongfu",
    "look": "Indigo wrap, ivory edging, waist sash and a small leaf motif.",
    "anatomy": "Separate index fingers and thumbs refine the lid grip. The host leans over the tea tray.",
    "notes": "The only 33-bone staff variant. The tea table and its vessels are separate scene objects.",
    "count": 1,
    "image": "portraits/shots-38.webp",
    "score": [
      5,
      5,
      5
    ],
    "metrics": "7,132 body triangles · 33 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Tea specialist · processing",
    "role": "Tea specialist",
    "location": "Tea · Process",
    "look": "Indigo wrap, ivory edging, waist sash and a small leaf motif.",
    "anatomy": "The upper hand curls around the handle while the other palm turns upward to support the cup.",
    "notes": "Keep the wrap hem clear of the knee on longer steps.",
    "count": 1,
    "image": "portraits/shots-39.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "7,114 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Grower · receiving",
    "role": "Grower",
    "location": "Tea · Receiving",
    "look": "Wide straw hat, rust shirt and brown work boots, short beard · crate with fresh leaves.",
    "anatomy": "Bent elbows hold the crate level. Both wrist targets stay fixed to its sides through the stride.",
    "notes": "Add a stronger shift at the hips to convey the weight of the crate.",
    "count": 1,
    "image": "portraits/shots-40.webp",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "7,210 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Tea guest",
    "role": "Visitor",
    "location": "Tea · Tea guest",
    "look": "Silver knot, red scarf and muted green top.",
    "anatomy": "A forward bow lowers the hips and carries both hands in front of the waist.",
    "notes": "Check the neck and scarf silhouette at the deepest point of the bow.",
    "count": 1,
    "image": "portraits/shots-41.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,678 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Tea specialist · prep",
    "role": "Tea specialist",
    "location": "Tea · Preparation",
    "look": "Indigo wrap, ivory edging, waist sash and a small leaf motif.",
    "anatomy": "The upper hand curls around the handle while the other palm turns upward to support the cup.",
    "notes": "Keep the wrap hem clear of the knee on longer steps.",
    "count": 1,
    "image": "portraits/shots-42.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "7,084 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Packing operator",
    "role": "Line operator",
    "location": "Tea · Packing",
    "look": "Navy work cap, bright braces, ID badge and protective gloves · crate with three bottles.",
    "anatomy": "Bent elbows hold the crate level. Both wrist targets stay fixed to its sides through the stride.",
    "notes": "Add a stronger shift at the hips to convey the weight of the crate.",
    "count": 1,
    "image": "portraits/shots-43.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,604 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Quality technician",
    "role": "Lab technician",
    "location": "Tea · Quality",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with cream trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-44.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,964 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Lab technician · intake",
    "role": "Lab technician",
    "location": "Kombucha · Intake",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with orange trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-45.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,964 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Tasting host",
    "role": "Tasting host",
    "location": "Kombucha · Counter",
    "look": "Cream shirt and rust apron with a stitched pen pocket · three tasting taps.",
    "anatomy": "The arms alternate short reaches as a flight passes the three taps.",
    "notes": "Check hand clearance where the tap hardware overlaps the forearm.",
    "count": 1,
    "image": "portraits/shots-46.webp",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "7,392 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Lab technician · processing",
    "role": "Lab technician",
    "location": "Kombucha · Process",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with orange trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-47.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,964 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Lab technician · receiving",
    "role": "Lab technician",
    "location": "Kombucha · Receiving",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with orange trim · tray with three bottles.",
    "anatomy": "Bent elbows hold the tray level. Both wrist targets stay fixed to its sides through the stride.",
    "notes": "Add a stronger shift at the hips to convey the weight of the tray.",
    "count": 1,
    "image": "portraits/shots-48.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,964 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Packing operator",
    "role": "Line operator",
    "location": "Kombucha · Packing",
    "look": "Navy work cap, bright braces, ID badge and protective gloves · crate with three bottles.",
    "anatomy": "Bent elbows hold the crate level. Both wrist targets stay fixed to its sides through the stride.",
    "notes": "Add a stronger shift at the hips to convey the weight of the crate.",
    "count": 1,
    "image": "portraits/shots-49.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,574 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Lab technician · prep",
    "role": "Lab technician",
    "location": "Kombucha · Preparation",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with orange trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-50.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,994 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Tasting guest",
    "role": "Visitor",
    "location": "Kombucha · Tasting",
    "look": "Navy cardigan, tan trousers, beard and wristwatch.",
    "anatomy": "Relaxed shoulder rotation and a slight hip shift. The hands hang nearly straight in the pause.",
    "notes": "Give the waiting guest a hand gesture to distinguish the idle pose from the other rooms.",
    "count": 1,
    "image": "portraits/shots-51.webp",
    "score": [
      4,
      3,
      4
    ],
    "metrics": "6,906 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Quality technician",
    "role": "Lab technician",
    "location": "Kombucha · Quality",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with orange trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-52.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,964 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Lab technician · intake",
    "role": "Lab technician",
    "location": "Water · Intake",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with turquoise trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-53.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,964 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Tasting host",
    "role": "Tasting host",
    "location": "Water · Counter",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with turquoise trim · mineral water bottle and tall glass.",
    "anatomy": "The higher counter puts the gloved wrists close to eye level. Both elbows reach forward.",
    "notes": "Check face visibility over the raised vessel from the visitor side.",
    "count": 1,
    "image": "portraits/shots-54.webp",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "6,994 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Lab technician · processing",
    "role": "Lab technician",
    "location": "Water · Process",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with turquoise trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-55.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,964 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Lab technician · receiving",
    "role": "Lab technician",
    "location": "Water · Receiving",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with turquoise trim · tray with three bottles.",
    "anatomy": "Bent elbows hold the tray level. Both wrist targets stay fixed to its sides through the stride.",
    "notes": "Add a stronger shift at the hips to convey the weight of the tray.",
    "count": 1,
    "image": "portraits/shots-56.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,964 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Packing operator",
    "role": "Line operator",
    "location": "Water · Packing",
    "look": "Navy work cap, bright braces, ID badge and protective gloves · crate with three bottles.",
    "anatomy": "Bent elbows hold the crate level. Both wrist targets stay fixed to its sides through the stride.",
    "notes": "Add a stronger shift at the hips to convey the weight of the crate.",
    "count": 1,
    "image": "portraits/shots-57.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,574 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Lab technician · prep",
    "role": "Lab technician",
    "location": "Water · Preparation",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with turquoise trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-58.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,994 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Tasting guest",
    "role": "Visitor",
    "location": "Water · Tasting",
    "look": "Navy cardigan, tan trousers, beard and wristwatch.",
    "anatomy": "Relaxed shoulder rotation and a slight hip shift. The hands hang nearly straight in the pause.",
    "notes": "Give the waiting guest a hand gesture to distinguish the idle pose from the other rooms.",
    "count": 1,
    "image": "portraits/shots-59.webp",
    "score": [
      4,
      3,
      4
    ],
    "metrics": "6,906 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Quality technician",
    "role": "Lab technician",
    "location": "Water · Quality",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with turquoise trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-60.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,964 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Grower · intake",
    "role": "Grower",
    "location": "Juice · Intake",
    "look": "Wide straw hat, rust shirt and brown work boots, round glasses.",
    "anatomy": "Both elbows bend toward a single cup. A tipped head hides much of the gaze beneath the hat.",
    "notes": "Adjust the brim or glance angle so the eyes remain readable during inspection.",
    "count": 1,
    "image": "portraits/shots-61.webp",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "7,134 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Tasting host",
    "role": "Tasting host",
    "location": "Juice · Counter",
    "look": "Cream shirt and green apron with a stitched pen pocket · juice carafe and tumbler.",
    "anatomy": "One hand tips the carafe, the other steadies the tumbler. The forearm passes near the face.",
    "notes": "Check face visibility over the raised vessel from the visitor side.",
    "count": 1,
    "image": "portraits/shots-62.webp",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "7,158 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Line operator · processing",
    "role": "Line operator",
    "location": "Juice · Process",
    "look": "Navy work cap, bright braces, ID badge and protective gloves.",
    "anatomy": "Gloves enclose the handle and support the cup from below. The upper arms stay close to the torso.",
    "notes": "A station-specific tool would distinguish processing from preparation.",
    "count": 1,
    "image": "portraits/shots-63.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,604 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Grower · receiving",
    "role": "Grower",
    "location": "Juice · Receiving",
    "look": "Wide straw hat, rust shirt and brown work boots, short beard · crate with mixed produce.",
    "anatomy": "Bent elbows hold the crate level. Both wrist targets stay fixed to its sides through the stride.",
    "notes": "Add a stronger shift at the hips to convey the weight of the crate.",
    "count": 1,
    "image": "portraits/shots-64.webp",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "7,210 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Packing operator",
    "role": "Line operator",
    "location": "Juice · Packing",
    "look": "Navy work cap, bright braces, ID badge and protective gloves · crate with three bottles.",
    "anatomy": "Bent elbows hold the crate level. Both wrist targets stay fixed to its sides through the stride.",
    "notes": "Add a stronger shift at the hips to convey the weight of the crate.",
    "count": 1,
    "image": "portraits/shots-65.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,574 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Line operator · prep",
    "role": "Line operator",
    "location": "Juice · Preparation",
    "look": "Navy work cap, bright braces, ID badge and protective gloves.",
    "anatomy": "Gloves enclose the handle and support the cup from below. The upper arms stay close to the torso.",
    "notes": "A station-specific tool would distinguish processing from preparation.",
    "count": 1,
    "image": "portraits/shots-66.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,574 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Tasting guest",
    "role": "Visitor",
    "location": "Juice · Tasting",
    "look": "Red oxford shirt and a diagonal bag strap.",
    "anatomy": "Relaxed shoulder rotation and a slight hip shift. The hands hang nearly straight in the pause.",
    "notes": "Give the waiting guest a hand gesture to distinguish the idle pose from the other rooms.",
    "count": 1,
    "image": "portraits/shots-67.webp",
    "score": [
      4,
      3,
      4
    ],
    "metrics": "6,900 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Quality technician",
    "role": "Lab technician",
    "location": "Juice · Quality",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with rust trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-68.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,964 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Dairy specialist · intake",
    "role": "Dairy specialist",
    "location": "Milk · Intake",
    "look": "Soft cap, pale sleeves, gloves, bib blue apron and white boots.",
    "anatomy": "The upper hand curls around the handle while the other palm turns upward to support the cup.",
    "notes": "The sample pose repeats across roles. A task-specific hand pose would differentiate this shift.",
    "count": 1,
    "image": "portraits/shots-69.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,770 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Tasting host",
    "role": "Tasting host",
    "location": "Milk · Counter",
    "look": "Soft cap, pale sleeves, gloves, bib blue apron and white boots · milk bottle and highball.",
    "anatomy": "Both gloved hands enclose separate vessels. The elbows splay as the bottle rises.",
    "notes": "Check face visibility over the raised vessel from the visitor side.",
    "count": 1,
    "image": "portraits/shots-70.webp",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "6,770 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Dairy specialist · processing",
    "role": "Dairy specialist",
    "location": "Milk · Process",
    "look": "Soft cap, pale sleeves, gloves, bib blue apron and white boots.",
    "anatomy": "The upper hand curls around the handle while the other palm turns upward to support the cup.",
    "notes": "The sample pose repeats across roles. A task-specific hand pose would differentiate this shift.",
    "count": 1,
    "image": "portraits/shots-71.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,770 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Dairy specialist · receiving",
    "role": "Dairy specialist",
    "location": "Milk · Receiving",
    "look": "Soft cap, pale sleeves, gloves, bib blue apron and white boots · tray with three bottles.",
    "anatomy": "Bent elbows hold the tray level. Both wrist targets stay fixed to its sides through the stride.",
    "notes": "Add a stronger shift at the hips to convey the weight of the tray.",
    "count": 1,
    "image": "portraits/shots-72.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,800 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Packing operator",
    "role": "Line operator",
    "location": "Milk · Packing",
    "look": "Navy work cap, bright braces, ID badge and protective gloves · crate with three bottles.",
    "anatomy": "Bent elbows hold the crate level. Both wrist targets stay fixed to its sides through the stride.",
    "notes": "Add a stronger shift at the hips to convey the weight of the crate.",
    "count": 1,
    "image": "portraits/shots-73.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,574 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Dairy specialist · prep",
    "role": "Dairy specialist",
    "location": "Milk · Preparation",
    "look": "Soft cap, pale sleeves, gloves, bib blue apron and white boots.",
    "anatomy": "The upper hand curls around the handle while the other palm turns upward to support the cup.",
    "notes": "The sample pose repeats across roles. A task-specific hand pose would differentiate this shift.",
    "count": 1,
    "image": "portraits/shots-74.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,770 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Tasting guest",
    "role": "Visitor",
    "location": "Milk · Tasting",
    "look": "Pale linen shirt, dark trousers and a wristwatch.",
    "anatomy": "Relaxed shoulder rotation and a slight hip shift. The hands hang nearly straight in the pause.",
    "notes": "Give the waiting guest a hand gesture to distinguish the idle pose from the other rooms.",
    "count": 1,
    "image": "portraits/shots-75.webp",
    "score": [
      4,
      3,
      4
    ],
    "metrics": "6,850 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Quality technician",
    "role": "Lab technician",
    "location": "Milk · Quality",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with blue trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-76.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,994 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Grower · intake",
    "role": "Grower",
    "location": "Health · Intake",
    "look": "Wide straw hat, rust shirt and brown work boots, round glasses.",
    "anatomy": "Both elbows bend toward a single cup. A tipped head hides much of the gaze beneath the hat.",
    "notes": "Adjust the brim or glance angle so the eyes remain readable during inspection.",
    "count": 1,
    "image": "portraits/shots-77.webp",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "7,134 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Tasting host",
    "role": "Tasting host",
    "location": "Health · Counter",
    "look": "Indigo wrap, ivory edging, waist sash and a small leaf motif · green pot and bowl.",
    "anatomy": "A pronounced wrist roll tips the pot toward a low bowl, with a forward lean.",
    "notes": "Check face visibility over the raised vessel from the visitor side.",
    "count": 1,
    "image": "portraits/shots-78.webp",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "7,084 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Lab technician · processing",
    "role": "Lab technician",
    "location": "Health · Process",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with green trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-79.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,994 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Grower · receiving",
    "role": "Grower",
    "location": "Health · Receiving",
    "look": "Wide straw hat, rust shirt and brown work boots, short beard · crate with fresh leaves.",
    "anatomy": "Bent elbows hold the crate level. Both wrist targets stay fixed to its sides through the stride.",
    "notes": "Add a stronger shift at the hips to convey the weight of the crate.",
    "count": 1,
    "image": "portraits/shots-80.webp",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "7,210 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Packing operator",
    "role": "Line operator",
    "location": "Health · Packing",
    "look": "Navy work cap, bright braces, ID badge and protective gloves · crate with three bottles.",
    "anatomy": "Bent elbows hold the crate level. Both wrist targets stay fixed to its sides through the stride.",
    "notes": "Add a stronger shift at the hips to convey the weight of the crate.",
    "count": 1,
    "image": "portraits/shots-81.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,574 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Lab technician · prep",
    "role": "Lab technician",
    "location": "Health · Preparation",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with green trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-82.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,964 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Tasting guest",
    "role": "Visitor",
    "location": "Health · Tasting",
    "look": "Red oxford shirt and a diagonal bag strap.",
    "anatomy": "Relaxed shoulder rotation and a slight hip shift. The hands hang nearly straight in the pause.",
    "notes": "Give the waiting guest a hand gesture to distinguish the idle pose from the other rooms.",
    "count": 1,
    "image": "portraits/shots-83.webp",
    "score": [
      4,
      3,
      4
    ],
    "metrics": "6,900 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Quality technician",
    "role": "Lab technician",
    "location": "Health · Quality",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with green trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-84.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,964 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Grower · intake",
    "role": "Grower",
    "location": "Protein · Intake",
    "look": "Wide straw hat, rust shirt and brown work boots, round glasses.",
    "anatomy": "Both elbows bend toward a single cup. A tipped head hides much of the gaze beneath the hat.",
    "notes": "Adjust the brim or glance angle so the eyes remain readable during inspection.",
    "count": 1,
    "image": "portraits/shots-85.webp",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "7,134 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Tasting host",
    "role": "Tasting host",
    "location": "Protein · Counter",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with slate trim · shaker and glass.",
    "anatomy": "The gloved grip switches from a shaker motion to a raised pouring wrist.",
    "notes": "Check face visibility over the raised vessel from the visitor side.",
    "count": 1,
    "image": "portraits/shots-86.webp",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "6,964 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Lab technician · processing",
    "role": "Lab technician",
    "location": "Protein · Process",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with slate trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-87.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,994 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Grower · receiving",
    "role": "Grower",
    "location": "Protein · Receiving",
    "look": "Wide straw hat, rust shirt and brown work boots, short beard · crate with two sacks.",
    "anatomy": "Bent elbows hold the crate level. Both wrist targets stay fixed to its sides through the stride.",
    "notes": "Add a stronger shift at the hips to convey the weight of the crate.",
    "count": 1,
    "image": "portraits/shots-88.webp",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "7,210 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Packing operator",
    "role": "Line operator",
    "location": "Protein · Packing",
    "look": "Navy work cap, bright braces, ID badge and protective gloves · crate with three bottles.",
    "anatomy": "Bent elbows hold the crate level. Both wrist targets stay fixed to its sides through the stride.",
    "notes": "Add a stronger shift at the hips to convey the weight of the crate.",
    "count": 1,
    "image": "portraits/shots-89.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,574 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Lab technician · prep",
    "role": "Lab technician",
    "location": "Protein · Preparation",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with slate trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-90.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,964 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Tasting guest",
    "role": "Visitor",
    "location": "Protein · Tasting",
    "look": "Red oxford shirt and a diagonal bag strap.",
    "anatomy": "Relaxed shoulder rotation and a slight hip shift. The hands hang nearly straight in the pause.",
    "notes": "Give the waiting guest a hand gesture to distinguish the idle pose from the other rooms.",
    "count": 1,
    "image": "portraits/shots-91.webp",
    "score": [
      4,
      3,
      4
    ],
    "metrics": "6,900 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Quality technician",
    "role": "Lab technician",
    "location": "Protein · Quality",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with slate trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-92.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,964 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Lab technician · intake",
    "role": "Lab technician",
    "location": "Energy · Intake",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with tan trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-93.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,964 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Tasting host",
    "role": "Tasting host",
    "location": "Energy · Counter",
    "look": "Cream shirt and slate apron with a stitched pen pocket · slim can and tall glass.",
    "anatomy": "A small grip radius suits the slim can. The forearm crosses the face near full tilt.",
    "notes": "Check face visibility over the raised vessel from the visitor side.",
    "count": 1,
    "image": "portraits/shots-94.webp",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "7,392 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Lab technician · processing",
    "role": "Lab technician",
    "location": "Energy · Process",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with tan trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-95.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,964 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Lab technician · receiving",
    "role": "Lab technician",
    "location": "Energy · Receiving",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with tan trim · tray with three cans.",
    "anatomy": "Bent elbows hold the tray level. Both wrist targets stay fixed to its sides through the stride.",
    "notes": "Add a stronger shift at the hips to convey the weight of the tray.",
    "count": 1,
    "image": "portraits/shots-96.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,964 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Packing operator",
    "role": "Line operator",
    "location": "Energy · Packing",
    "look": "Navy work cap, bright braces, ID badge and protective gloves · crate with three cans.",
    "anatomy": "Bent elbows hold the crate level. Both wrist targets stay fixed to its sides through the stride.",
    "notes": "Add a stronger shift at the hips to convey the weight of the crate.",
    "count": 1,
    "image": "portraits/shots-97.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,574 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Lab technician · prep",
    "role": "Lab technician",
    "location": "Energy · Preparation",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with tan trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-98.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,994 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Tasting guest",
    "role": "Visitor",
    "location": "Energy · Tasting",
    "look": "Navy cardigan, tan trousers, beard and wristwatch.",
    "anatomy": "Relaxed shoulder rotation and a slight hip shift. The hands hang nearly straight in the pause.",
    "notes": "Give the waiting guest a hand gesture to distinguish the idle pose from the other rooms.",
    "count": 1,
    "image": "portraits/shots-99.webp",
    "score": [
      4,
      3,
      4
    ],
    "metrics": "6,906 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Quality technician",
    "role": "Lab technician",
    "location": "Energy · Quality",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with tan trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-100.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,964 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Lab technician · intake",
    "role": "Lab technician",
    "location": "Carbonated · Intake",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with teal trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-101.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,964 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Tasting host",
    "role": "Tasting host",
    "location": "Carbonated · Counter",
    "look": "Cream shirt and blue-green apron with a stitched pen pocket · silver tap and highball.",
    "anatomy": "Extended arms separate the lever grip from the hand under the faucet.",
    "notes": "Check hand clearance where the tap hardware overlaps the forearm.",
    "count": 1,
    "image": "portraits/shots-102.webp",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "7,392 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Lab technician · processing",
    "role": "Lab technician",
    "location": "Carbonated · Process",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with teal trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-103.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,964 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Lab technician · receiving",
    "role": "Lab technician",
    "location": "Carbonated · Receiving",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with teal trim · tray with three cans.",
    "anatomy": "Bent elbows hold the tray level. Both wrist targets stay fixed to its sides through the stride.",
    "notes": "Add a stronger shift at the hips to convey the weight of the tray.",
    "count": 1,
    "image": "portraits/shots-104.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,964 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Packing operator",
    "role": "Line operator",
    "location": "Carbonated · Packing",
    "look": "Navy work cap, bright braces, ID badge and protective gloves · crate with three cans.",
    "anatomy": "Bent elbows hold the crate level. Both wrist targets stay fixed to its sides through the stride.",
    "notes": "Add a stronger shift at the hips to convey the weight of the crate.",
    "count": 1,
    "image": "portraits/shots-105.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,574 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Lab technician · prep",
    "role": "Lab technician",
    "location": "Carbonated · Preparation",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with teal trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-106.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,994 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Tasting guest",
    "role": "Visitor",
    "location": "Carbonated · Tasting",
    "look": "Navy cardigan, tan trousers, beard and wristwatch.",
    "anatomy": "Relaxed shoulder rotation and a slight hip shift. The hands hang nearly straight in the pause.",
    "notes": "Give the waiting guest a hand gesture to distinguish the idle pose from the other rooms.",
    "count": 1,
    "image": "portraits/shots-107.webp",
    "score": [
      4,
      3,
      4
    ],
    "metrics": "6,906 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Quality technician",
    "role": "Lab technician",
    "location": "Carbonated · Quality",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with teal trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-108.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,964 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Dairy specialist · intake",
    "role": "Dairy specialist",
    "location": "Fermented dairy · Intake",
    "look": "Soft cap, pale sleeves, gloves, bib olive apron and white boots.",
    "anatomy": "The upper hand curls around the handle while the other palm turns upward to support the cup.",
    "notes": "The sample pose repeats across roles. A task-specific hand pose would differentiate this shift.",
    "count": 1,
    "image": "portraits/shots-109.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,770 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Tasting host",
    "role": "Tasting host",
    "location": "Fermented dairy · Counter",
    "look": "Soft cap, pale sleeves, gloves, bib olive apron and white boots · stoneware bottle and bowl.",
    "anatomy": "The receiving hand holds the bowl low as the opposite elbow rises over it.",
    "notes": "Check face visibility over the raised vessel from the visitor side.",
    "count": 1,
    "image": "portraits/shots-110.webp",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "6,770 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Lab technician · processing",
    "role": "Lab technician",
    "location": "Fermented dairy · Process",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with green trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-111.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,964 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Dairy specialist · receiving",
    "role": "Dairy specialist",
    "location": "Fermented dairy · Receiving",
    "look": "Soft cap, pale sleeves, gloves, bib olive apron and white boots · tray with three bottles.",
    "anatomy": "Bent elbows hold the tray level. Both wrist targets stay fixed to its sides through the stride.",
    "notes": "Add a stronger shift at the hips to convey the weight of the tray.",
    "count": 1,
    "image": "portraits/shots-112.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,800 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Packing operator",
    "role": "Line operator",
    "location": "Fermented dairy · Packing",
    "look": "Navy work cap, bright braces, ID badge and protective gloves · crate with three bottles.",
    "anatomy": "Bent elbows hold the crate level. Both wrist targets stay fixed to its sides through the stride.",
    "notes": "Add a stronger shift at the hips to convey the weight of the crate.",
    "count": 1,
    "image": "portraits/shots-113.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,574 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Lab technician · prep",
    "role": "Lab technician",
    "location": "Fermented dairy · Preparation",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with green trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-114.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,964 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Tasting guest",
    "role": "Visitor",
    "location": "Fermented dairy · Tasting",
    "look": "Pale linen shirt, dark trousers and a wristwatch.",
    "anatomy": "Relaxed shoulder rotation and a slight hip shift. The hands hang nearly straight in the pause.",
    "notes": "Give the waiting guest a hand gesture to distinguish the idle pose from the other rooms.",
    "count": 1,
    "image": "portraits/shots-115.webp",
    "score": [
      4,
      3,
      4
    ],
    "metrics": "6,850 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Quality technician",
    "role": "Lab technician",
    "location": "Fermented dairy · Quality",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with green trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-116.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,994 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Grower · intake",
    "role": "Grower",
    "location": "Regional drinks · Intake",
    "look": "Wide straw hat, rust shirt and brown work boots, round glasses.",
    "anatomy": "Both elbows bend toward a single cup. A tipped head hides much of the gaze beneath the hat.",
    "notes": "Adjust the brim or glance angle so the eyes remain readable during inspection.",
    "count": 1,
    "image": "portraits/shots-117.webp",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "7,134 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Tasting host",
    "role": "Tasting host",
    "location": "Regional drinks · Counter",
    "look": "Cream shirt and brown apron with a stitched pen pocket · horchata jug and tall glass.",
    "anatomy": "Fingers curl around the jug handle. The raised jug partly hides the face from the front.",
    "notes": "Check face visibility over the raised vessel from the visitor side.",
    "count": 1,
    "image": "portraits/shots-118.webp",
    "score": [
      4,
      5,
      4
    ],
    "metrics": "7,158 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Line operator · processing",
    "role": "Line operator",
    "location": "Regional drinks · Process",
    "look": "Navy work cap, bright braces, ID badge and protective gloves.",
    "anatomy": "Gloves enclose the handle and support the cup from below. The upper arms stay close to the torso.",
    "notes": "A station-specific tool would distinguish processing from preparation.",
    "count": 1,
    "image": "portraits/shots-119.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,604 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Grower · receiving",
    "role": "Grower",
    "location": "Regional drinks · Receiving",
    "look": "Wide straw hat, rust shirt and brown work boots, short beard · crate with mixed produce.",
    "anatomy": "Bent elbows hold the crate level. Both wrist targets stay fixed to its sides through the stride.",
    "notes": "Add a stronger shift at the hips to convey the weight of the crate.",
    "count": 1,
    "image": "portraits/shots-120.webp",
    "score": [
      3,
      4,
      4
    ],
    "metrics": "7,210 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Packing operator",
    "role": "Line operator",
    "location": "Regional drinks · Packing",
    "look": "Navy work cap, bright braces, ID badge and protective gloves · crate with three bottles.",
    "anatomy": "Bent elbows hold the crate level. Both wrist targets stay fixed to its sides through the stride.",
    "notes": "Add a stronger shift at the hips to convey the weight of the crate.",
    "count": 1,
    "image": "portraits/shots-121.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,574 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Line operator · prep",
    "role": "Line operator",
    "location": "Regional drinks · Preparation",
    "look": "Navy work cap, bright braces, ID badge and protective gloves.",
    "anatomy": "Gloves enclose the handle and support the cup from below. The upper arms stay close to the torso.",
    "notes": "A station-specific tool would distinguish processing from preparation.",
    "count": 1,
    "image": "portraits/shots-122.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,574 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Tasting guest",
    "role": "Visitor",
    "location": "Regional drinks · Tasting",
    "look": "Red oxford shirt and a diagonal bag strap.",
    "anatomy": "Relaxed shoulder rotation and a slight hip shift. The hands hang nearly straight in the pause.",
    "notes": "Give the waiting guest a hand gesture to distinguish the idle pose from the other rooms.",
    "count": 1,
    "image": "portraits/shots-123.webp",
    "score": [
      4,
      3,
      4
    ],
    "metrics": "6,900 body triangles · 31 bones"
  },
  {
    "tab": "Sip Equip",
    "kind": "Human",
    "name": "Quality technician",
    "role": "Lab technician",
    "location": "Regional drinks · Quality",
    "look": "White coat, soft cap, gloves, glasses and a clipped ID badge, with ochre trim.",
    "anatomy": "Gloved fingers wrap the graduated sample cup while the other palm supports its base.",
    "notes": "The small trim changes leave most technicians looking alike. Vary the cap or glasses.",
    "count": 1,
    "image": "portraits/shots-124.webp",
    "score": [
      4,
      4,
      4
    ],
    "metrics": "6,964 body triangles · 31 bones"
  },
  {
    "name": "Swallow",
    "tab": "Village",
    "location": "Rooftops",
    "role": "Ambient wildlife",
    "kind": "Wildlife",
    "score": [
      4,
      4,
      4
    ],
    "look": "Dark forked tail and narrow flight feathers make a distinct silhouette.",
    "anatomy": "Two wing sections fold independently. Feet share the same simple toe layout as the larger birds.",
    "notes": "Separate the hind toe on perched poses.",
    "image": "portraits/cast-swallow.webp",
    "count": 6
  },
  {
    "name": "Gull",
    "tab": "Village",
    "location": "Tidelight Coast",
    "role": "Ambient wildlife",
    "kind": "Wildlife",
    "score": [
      4,
      4,
      4
    ],
    "look": "Pale head, grey mantle and gold bill read clearly against the sea.",
    "anatomy": "Wrist folds and layered feathers give the wing depth. Toes lack a clear web.",
    "notes": "Add the webbed foot silhouette when perched.",
    "image": "portraits/cast-gull.webp",
    "count": 5
  },
  {
    "name": "Kingfisher",
    "tab": "Village",
    "location": "Sip Creek",
    "role": "Ambient wildlife",
    "kind": "Wildlife",
    "score": [
      4,
      4,
      4
    ],
    "look": "The long bill, orange breast and teal back make the species easy to identify.",
    "anatomy": "A shortened wing and elongated bill distinguish it from the shared songbird body.",
    "notes": "Deepen the head profile relative to the short neck.",
    "image": "portraits/cast-kingfisher.webp",
    "count": 1
  },
  {
    "name": "Finch",
    "tab": "Village",
    "location": "Sip Creek",
    "role": "Ambient wildlife",
    "kind": "Wildlife",
    "score": [
      3,
      4,
      3
    ],
    "look": "Brown barred shoulders and warm chest blend into the branches.",
    "anatomy": "A short bill and scaled wings adapt the same flock rig. Feet stay quite simple.",
    "notes": "Thicken the conical bill and strengthen the eye stripe.",
    "image": "portraits/cast-songbird.webp",
    "count": 4
  },
  {
    "name": "Trout",
    "tab": "Village",
    "location": "Tidelight Coast ×8 · Sip Creek ×9",
    "role": "Ambient wildlife",
    "kind": "Wildlife",
    "score": [
      4,
      3,
      3
    ],
    "look": "Olive back, pink lateral stripe and split tail make a readable profile.",
    "anatomy": "A traveling bend drives the tail. Fins follow the mesh rather than steering separately.",
    "notes": "Add independent pectoral motion on turns.",
    "image": "portraits/cast-trout.webp",
    "count": 17
  },
  {
    "name": "Butterfly",
    "tab": "Village",
    "location": "Vineyard ×8 · Tidelight ×5 · Creek ×7",
    "role": "Ambient wildlife",
    "kind": "Wildlife",
    "score": [
      3,
      3,
      2
    ],
    "look": "Amber vein markings read well even on a tiny span.",
    "anatomy": "Paired wing motion dominates. Head and thorax are simple and there is no clear walking apparatus.",
    "notes": "Add antennae for close views.",
    "image": "portraits/cast-butterfly.webp",
    "count": 20
  },
  {
    "name": "Dragonfly",
    "tab": "Village",
    "location": "Sip Creek",
    "role": "Ambient wildlife",
    "kind": "Wildlife",
    "score": [
      3,
      3,
      3
    ],
    "look": "A long banded abdomen and turquoise translucent wings stand out above the stream.",
    "anatomy": "Four wing shapes and large eyes identify the insect. Wing pairs share one beat.",
    "notes": "Offset the forewing and hindwing beats.",
    "image": "portraits/cast-dragonfly.webp",
    "count": 9
  },
  {
    "name": "Firefly",
    "tab": "Village",
    "location": "Sip Creek",
    "role": "Ambient wildlife",
    "kind": "Wildlife",
    "score": [
      3,
      2,
      2
    ],
    "look": "A bright abdominal tip carries the silhouette at dusk.",
    "anatomy": "Segmented body and small raised wings, with little leg detail.",
    "notes": "Keep the glow subtle enough to see the body.",
    "image": "portraits/cast-firefly.webp",
    "count": 32
  },
  {
    "name": "Lagotto",
    "role": "Wildlife",
    "location": "Vineyard",
    "tab": "Astra",
    "look": "Chestnut and ivory patches, tufts, collar and pendant.",
    "anatomy": "Tapered rib cage, tucked flank, wrist and paw articulation. A four-beat walk shifts into a lowered sniff.",
    "image": "portraits/tours-astra11.webp",
    "count": 1,
    "notes": "Isolated model study. Compare the silhouette with the other designs in this type.",
    "score": [
      4,
      4,
      4
    ],
    "kind": "Wildlife"
  },
  {
    "name": "Barn swallow",
    "role": "Wildlife",
    "location": "Above the estate",
    "tab": "Astra",
    "look": "Forked tail, dark back, pale belly and warm throat.",
    "anatomy": "Banking torso with a delayed wrist beat and gliding intervals. Wings are flat panels with no separate feathers.",
    "image": "portraits/tours-astra12.webp",
    "count": 7,
    "notes": "Up to seven in High or Ultra, four in Light.",
    "score": [
      2,
      2,
      2
    ],
    "kind": "Wildlife"
  },
  {
    "name": "Old World swallowtail",
    "role": "Wildlife",
    "location": "Vines, drive and flower beds",
    "tab": "Astra",
    "look": "Lemon wing insets, dark borders and a small orange accent.",
    "anatomy": "Separate forewing and hindwing triangles on a narrow body. Both sides beat in sync. No legs or antennae.",
    "image": "portraits/tours-astra13.webp",
    "count": 7,
    "notes": "Seven locations. Only drawn within 8 m.",
    "score": [
      2,
      2,
      2
    ],
    "kind": "Wildlife"
  },
  {
    "name": "Dairy sheep",
    "role": "Livestock",
    "location": "Dairy pasture",
    "look": "Fleece clusters, dark muzzle and bell.",
    "anatomy": "Neck and ears move over a planted four-leg stance.",
    "image": "portraits/uni-w0.webp",
    "count": 1,
    "notes": "One representative per animal design.",
    "tab": "Uni",
    "kind": "Wildlife",
    "score": [
      4,
      3,
      3
    ],
    "match": 431
  },
  {
    "name": "Lamb",
    "role": "Livestock",
    "location": "Dairy pasture",
    "look": "Small cream fleece, pale topknot and dark legs.",
    "anatomy": "Scaled sheep frame with an independently moving head.",
    "image": "portraits/uni-w1.webp",
    "count": 1,
    "notes": "One representative per animal design.",
    "tab": "Uni",
    "kind": "Wildlife",
    "score": [
      4,
      3,
      3
    ],
    "match": 432
  },
  {
    "name": "Dairy goat",
    "role": "Livestock",
    "location": "Dairy pasture",
    "look": "Swept horns, beard, dorsal stripe and amber eye.",
    "anatomy": "Angled neck grazes, ears pivot and tail flicks.",
    "image": "portraits/uni-w2.webp",
    "count": 1,
    "notes": "One representative per animal design.",
    "tab": "Uni",
    "kind": "Wildlife",
    "score": [
      3,
      3,
      3
    ],
    "match": 433
  },
  {
    "name": "Goat kid",
    "role": "Livestock",
    "location": "Dairy pasture",
    "look": "Pale flanks, white socks and short horn silhouette.",
    "anatomy": "Scaled caprine body with a separate feeding pose.",
    "image": "portraits/uni-w3.webp",
    "count": 1,
    "notes": "One representative per animal design.",
    "tab": "Uni",
    "kind": "Wildlife",
    "score": [
      3,
      3,
      3
    ],
    "match": 434
  },
  {
    "name": "Holstein cow",
    "role": "Livestock",
    "location": "Dairy pasture",
    "look": "Black patches, pink udder and working bell.",
    "anatomy": "Hoof targets drive knee and hock bends on slopes.",
    "image": "portraits/uni-w4.webp",
    "count": 3,
    "notes": "One representative per animal design.",
    "tab": "Uni",
    "kind": "Wildlife",
    "score": [
      4,
      3,
      3
    ],
    "match": 435
  },
  {
    "name": "Holstein calf",
    "role": "Livestock",
    "location": "Dairy pasture",
    "look": "Bicolored coat, short horn buds and pink nose.",
    "anatomy": "Smaller frame with terrain-aware leg joints.",
    "image": "portraits/uni-w5.webp",
    "count": 1,
    "notes": "One representative per animal design.",
    "tab": "Uni",
    "kind": "Wildlife",
    "score": [
      4,
      3,
      3
    ],
    "match": 436
  },
  {
    "name": "Highland cow",
    "role": "Livestock",
    "location": "Dairy pasture",
    "look": "Layered copper locks, ivory horns and long fringe.",
    "anatomy": "Terrain-aware hocks and a separate swinging forelock.",
    "image": "portraits/uni-w6.webp",
    "count": 1,
    "notes": "One representative per animal design.",
    "tab": "Uni",
    "kind": "Wildlife",
    "score": [
      4,
      4,
      3
    ],
    "match": 437
  },
  {
    "name": "Highland calf",
    "role": "Livestock",
    "location": "Dairy pasture",
    "look": "Golden locks, brow fringe and small horn buds.",
    "anatomy": "Shorter frame with articulated fringe and stance.",
    "image": "portraits/uni-w7.webp",
    "count": 1,
    "notes": "One representative per animal design.",
    "tab": "Uni",
    "kind": "Wildlife",
    "score": [
      4,
      4,
      3
    ],
    "match": 438
  },
  {
    "name": "Mute swan",
    "role": "Waterfowl",
    "location": "River",
    "look": "Cream primaries, orange bill and black knob.",
    "anatomy": "Curved neck joins a turning head. Wings stay folded.",
    "image": "portraits/uni-w8.webp",
    "count": 2,
    "notes": "One representative per animal design.",
    "tab": "Uni",
    "kind": "Wildlife",
    "score": [
      4,
      4,
      4
    ],
    "match": 439
  },
  {
    "name": "Female mallard",
    "role": "Waterfowl",
    "location": "River",
    "look": "Dark eye stripe, brown wing layers and blue patch.",
    "anatomy": "Head pivots above a compact floating body.",
    "image": "portraits/uni-w9.webp",
    "count": 1,
    "notes": "One representative per animal design.",
    "tab": "Uni",
    "kind": "Wildlife",
    "score": [
      4,
      3,
      3
    ],
    "match": 440
  },
  {
    "name": "Male mallard",
    "role": "Waterfowl",
    "location": "River",
    "look": "Green crown, white collar and chestnut breast.",
    "anatomy": "Hinged head and layered fixed wing feathers.",
    "image": "portraits/uni-w10.webp",
    "count": 1,
    "notes": "One representative per animal design.",
    "tab": "Uni",
    "kind": "Wildlife",
    "score": [
      4,
      3,
      3
    ],
    "match": 441
  },
  {
    "name": "Mallard duckling",
    "role": "Waterfowl",
    "location": "River",
    "look": "Yellow down, dark eye stripe and orange bill.",
    "anatomy": "Oversized head and simple wings without primaries.",
    "image": "portraits/uni-w11.webp",
    "count": 4,
    "notes": "One representative per animal design.",
    "tab": "Uni",
    "kind": "Wildlife",
    "score": [
      3,
      3,
      3
    ],
    "match": 442
  },
  {
    "name": "Canada goose",
    "role": "Waterfowl",
    "location": "River",
    "look": "Long black neck, white chinstrap and tan wing layers.",
    "anatomy": "Sculpted neck remains fixed while the head turns.",
    "image": "portraits/uni-w12.webp",
    "count": 2,
    "notes": "One representative per animal design.",
    "tab": "Uni",
    "kind": "Wildlife",
    "score": [
      4,
      3,
      3
    ],
    "match": 443
  },
  {
    "name": "Valley swallow",
    "role": "Flight",
    "location": "Valley",
    "look": "Dark triangular wing panels and forked tail.",
    "anatomy": "Wing tips fold on upstroke. No modeled feet.",
    "image": "portraits/uni-w13.webp",
    "count": 9,
    "notes": "One representative per animal design.",
    "tab": "Uni",
    "kind": "Wildlife",
    "score": [
      2,
      2,
      2
    ],
    "match": 444
  },
  {
    "name": "Lily pond koi",
    "role": "Fish",
    "location": "Lily pond",
    "look": "Eight-section body and triangular fins.",
    "anatomy": "The tail bends in a wave. No modeled face or gills.",
    "image": "portraits/uni-w14.webp",
    "count": 4,
    "notes": "One representative per animal design.",
    "tab": "Uni",
    "kind": "Wildlife",
    "score": [
      2,
      2,
      2
    ],
    "match": 445
  },
  {
    "name": "River koi",
    "role": "Fish",
    "location": "River",
    "look": "Irregular orange, white and black patches.",
    "anatomy": "Barbels, gill covers, scalloped fins and flexing tail.",
    "image": "portraits/uni-w15.webp",
    "count": 8,
    "notes": "One representative per animal design.",
    "tab": "Uni",
    "kind": "Wildlife",
    "score": [
      4,
      4,
      3
    ],
    "match": 446
  },
  {
    "name": "Atlantic salmon",
    "role": "Fish",
    "location": "River",
    "look": "Silver lateral band, speckles and green back.",
    "anatomy": "Long trunk, small adipose fin and independent fin flex.",
    "image": "portraits/uni-w16.webp",
    "count": 8,
    "notes": "One representative per animal design.",
    "tab": "Uni",
    "kind": "Wildlife",
    "score": [
      4,
      4,
      3
    ],
    "match": 447
  },
  {
    "name": "Manta ray",
    "role": "River visitor",
    "location": "River",
    "look": "White shoulder flashes and long whip tail.",
    "anatomy": "Broad fins ripple from a tapered body with cephalic fins.",
    "image": "portraits/uni-w17.webp",
    "count": 2,
    "notes": "One representative per animal design.",
    "tab": "Uni",
    "kind": "Wildlife",
    "score": [
      4,
      3,
      3
    ],
    "match": 448
  },
  {
    "name": "Harbor seal",
    "role": "River visitor",
    "location": "River",
    "look": "Back dapples, paired flippers and whiskers.",
    "anatomy": "Separate muzzle and head with a side-to-side rear stroke.",
    "image": "portraits/uni-w18.webp",
    "count": 3,
    "notes": "One representative per animal design.",
    "tab": "Uni",
    "kind": "Wildlife",
    "score": [
      4,
      3,
      3
    ],
    "match": 449
  },
  {
    "name": "Monarch",
    "role": "Pollinator",
    "location": "Glasshouse",
    "look": "Orange wing cells and dotted black margins.",
    "anatomy": "Flat painted wings on a segmented body with six near-view legs.",
    "image": "portraits/uni-w19.webp",
    "count": 9,
    "notes": "One representative per animal design.",
    "tab": "Uni",
    "kind": "Wildlife",
    "score": [
      4,
      4,
      4
    ],
    "match": 450
  },
  {
    "name": "Swallowtail",
    "role": "Pollinator",
    "location": "Glasshouse",
    "look": "Yellow cells, dark veins and scalloped tips.",
    "anatomy": "Paired planes beat above a narrow abdomen and bent legs.",
    "image": "portraits/uni-w20.webp",
    "count": 8,
    "notes": "One representative per animal design.",
    "tab": "Uni",
    "kind": "Wildlife",
    "score": [
      4,
      4,
      4
    ],
    "match": 451
  },
  {
    "name": "Bee",
    "role": "Pollinator",
    "location": "Glasshouse",
    "look": "Striped abdomen, translucent wings and pollen loads.",
    "anatomy": "Compact segmented body, antennae and six near-view legs.",
    "image": "portraits/uni-w21.webp",
    "count": 7,
    "notes": "One representative per animal design.",
    "tab": "Uni",
    "kind": "Wildlife",
    "score": [
      4,
      4,
      4
    ],
    "match": 452
  },
  {
    "name": "Dairy sheep",
    "role": "Livestock",
    "location": "Dairy pasture",
    "look": "Fleece clusters, dark muzzle and bell.",
    "anatomy": "Neck and ears move over a planted four-leg stance.",
    "image": "portraits/uni-w0.webp",
    "count": 1,
    "notes": "Same model and animation as Sip-Stack Uni. The shared source file is identical.",
    "tab": "Sip Academy",
    "kind": "Wildlife",
    "score": [
      4,
      3,
      3
    ],
    "match": 409
  },
  {
    "name": "Lamb",
    "role": "Livestock",
    "location": "Dairy pasture",
    "look": "Small cream fleece, pale topknot and dark legs.",
    "anatomy": "Scaled sheep frame with an independently moving head.",
    "image": "portraits/uni-w1.webp",
    "count": 1,
    "notes": "Same model and animation as Sip-Stack Uni. The shared source file is identical.",
    "tab": "Sip Academy",
    "kind": "Wildlife",
    "score": [
      4,
      3,
      3
    ],
    "match": 410
  },
  {
    "name": "Dairy goat",
    "role": "Livestock",
    "location": "Dairy pasture",
    "look": "Swept horns, beard, dorsal stripe and amber eye.",
    "anatomy": "Angled neck grazes, ears pivot and tail flicks.",
    "image": "portraits/uni-w2.webp",
    "count": 1,
    "notes": "Same model and animation as Sip-Stack Uni. The shared source file is identical.",
    "tab": "Sip Academy",
    "kind": "Wildlife",
    "score": [
      3,
      3,
      3
    ],
    "match": 411
  },
  {
    "name": "Goat kid",
    "role": "Livestock",
    "location": "Dairy pasture",
    "look": "Pale flanks, white socks and short horn silhouette.",
    "anatomy": "Scaled caprine body with a separate feeding pose.",
    "image": "portraits/uni-w3.webp",
    "count": 1,
    "notes": "Same model and animation as Sip-Stack Uni. The shared source file is identical.",
    "tab": "Sip Academy",
    "kind": "Wildlife",
    "score": [
      3,
      3,
      3
    ],
    "match": 412
  },
  {
    "name": "Holstein cow",
    "role": "Livestock",
    "location": "Dairy pasture",
    "look": "Black patches, pink udder and working bell.",
    "anatomy": "Hoof targets drive knee and hock bends on slopes.",
    "image": "portraits/uni-w4.webp",
    "count": 3,
    "notes": "Same model and animation as Sip-Stack Uni. The shared source file is identical.",
    "tab": "Sip Academy",
    "kind": "Wildlife",
    "score": [
      4,
      3,
      3
    ],
    "match": 413
  },
  {
    "name": "Holstein calf",
    "role": "Livestock",
    "location": "Dairy pasture",
    "look": "Bicolored coat, short horn buds and pink nose.",
    "anatomy": "Smaller frame with terrain-aware leg joints.",
    "image": "portraits/uni-w5.webp",
    "count": 1,
    "notes": "Same model and animation as Sip-Stack Uni. The shared source file is identical.",
    "tab": "Sip Academy",
    "kind": "Wildlife",
    "score": [
      4,
      3,
      3
    ],
    "match": 414
  },
  {
    "name": "Highland cow",
    "role": "Livestock",
    "location": "Dairy pasture",
    "look": "Layered copper locks, ivory horns and long fringe.",
    "anatomy": "Terrain-aware hocks and a separate swinging forelock.",
    "image": "portraits/uni-w6.webp",
    "count": 1,
    "notes": "Same model and animation as Sip-Stack Uni. The shared source file is identical.",
    "tab": "Sip Academy",
    "kind": "Wildlife",
    "score": [
      4,
      4,
      3
    ],
    "match": 415
  },
  {
    "name": "Highland calf",
    "role": "Livestock",
    "location": "Dairy pasture",
    "look": "Golden locks, brow fringe and small horn buds.",
    "anatomy": "Shorter frame with articulated fringe and stance.",
    "image": "portraits/uni-w7.webp",
    "count": 1,
    "notes": "Same model and animation as Sip-Stack Uni. The shared source file is identical.",
    "tab": "Sip Academy",
    "kind": "Wildlife",
    "score": [
      4,
      4,
      3
    ],
    "match": 416
  },
  {
    "name": "Mute swan",
    "role": "Waterfowl",
    "location": "River",
    "look": "Cream primaries, orange bill and black knob.",
    "anatomy": "Curved neck joins a turning head. Wings stay folded.",
    "image": "portraits/uni-w8.webp",
    "count": 2,
    "notes": "Same model and animation as Sip-Stack Uni. The shared source file is identical.",
    "tab": "Sip Academy",
    "kind": "Wildlife",
    "score": [
      4,
      4,
      4
    ],
    "match": 417
  },
  {
    "name": "Female mallard",
    "role": "Waterfowl",
    "location": "River",
    "look": "Dark eye stripe, brown wing layers and blue patch.",
    "anatomy": "Head pivots above a compact floating body.",
    "image": "portraits/uni-w9.webp",
    "count": 1,
    "notes": "Same model and animation as Sip-Stack Uni. The shared source file is identical.",
    "tab": "Sip Academy",
    "kind": "Wildlife",
    "score": [
      4,
      3,
      3
    ],
    "match": 418
  },
  {
    "name": "Male mallard",
    "role": "Waterfowl",
    "location": "River",
    "look": "Green crown, white collar and chestnut breast.",
    "anatomy": "Hinged head and layered fixed wing feathers.",
    "image": "portraits/uni-w10.webp",
    "count": 1,
    "notes": "Same model and animation as Sip-Stack Uni. The shared source file is identical.",
    "tab": "Sip Academy",
    "kind": "Wildlife",
    "score": [
      4,
      3,
      3
    ],
    "match": 419
  },
  {
    "name": "Mallard duckling",
    "role": "Waterfowl",
    "location": "River",
    "look": "Yellow down, dark eye stripe and orange bill.",
    "anatomy": "Oversized head and simple wings without primaries.",
    "image": "portraits/uni-w11.webp",
    "count": 4,
    "notes": "Same model and animation as Sip-Stack Uni. The shared source file is identical.",
    "tab": "Sip Academy",
    "kind": "Wildlife",
    "score": [
      3,
      3,
      3
    ],
    "match": 420
  },
  {
    "name": "Canada goose",
    "role": "Waterfowl",
    "location": "River",
    "look": "Long black neck, white chinstrap and tan wing layers.",
    "anatomy": "Sculpted neck remains fixed while the head turns.",
    "image": "portraits/uni-w12.webp",
    "count": 2,
    "notes": "Same model and animation as Sip-Stack Uni. The shared source file is identical.",
    "tab": "Sip Academy",
    "kind": "Wildlife",
    "score": [
      4,
      3,
      3
    ],
    "match": 421
  },
  {
    "name": "Valley swallow",
    "role": "Flight",
    "location": "Valley",
    "look": "Dark triangular wing panels and forked tail.",
    "anatomy": "Wing tips fold on upstroke. No modeled feet.",
    "image": "portraits/uni-w13.webp",
    "count": 9,
    "notes": "Same model and animation as Sip-Stack Uni. The shared source file is identical.",
    "tab": "Sip Academy",
    "kind": "Wildlife",
    "score": [
      2,
      2,
      2
    ],
    "match": 422
  },
  {
    "name": "Lily pond koi",
    "role": "Fish",
    "location": "Lily pond",
    "look": "Eight-section body and triangular fins.",
    "anatomy": "The tail bends in a wave. No modeled face or gills.",
    "image": "portraits/uni-w14.webp",
    "count": 4,
    "notes": "Same model and animation as Sip-Stack Uni. The shared source file is identical.",
    "tab": "Sip Academy",
    "kind": "Wildlife",
    "score": [
      2,
      2,
      2
    ],
    "match": 423
  },
  {
    "name": "River koi",
    "role": "Fish",
    "location": "River",
    "look": "Irregular orange, white and black patches.",
    "anatomy": "Barbels, gill covers, scalloped fins and flexing tail.",
    "image": "portraits/uni-w15.webp",
    "count": 8,
    "notes": "Same model and animation as Sip-Stack Uni. The shared source file is identical.",
    "tab": "Sip Academy",
    "kind": "Wildlife",
    "score": [
      4,
      4,
      3
    ],
    "match": 424
  },
  {
    "name": "Atlantic salmon",
    "role": "Fish",
    "location": "River",
    "look": "Silver lateral band, speckles and green back.",
    "anatomy": "Long trunk, small adipose fin and independent fin flex.",
    "image": "portraits/uni-w16.webp",
    "count": 8,
    "notes": "Same model and animation as Sip-Stack Uni. The shared source file is identical.",
    "tab": "Sip Academy",
    "kind": "Wildlife",
    "score": [
      4,
      4,
      3
    ],
    "match": 425
  },
  {
    "name": "Manta ray",
    "role": "River visitor",
    "location": "River",
    "look": "White shoulder flashes and long whip tail.",
    "anatomy": "Broad fins ripple from a tapered body with cephalic fins.",
    "image": "portraits/uni-w17.webp",
    "count": 2,
    "notes": "Same model and animation as Sip-Stack Uni. The shared source file is identical.",
    "tab": "Sip Academy",
    "kind": "Wildlife",
    "score": [
      4,
      3,
      3
    ],
    "match": 426
  },
  {
    "name": "Harbor seal",
    "role": "River visitor",
    "location": "River",
    "look": "Back dapples, paired flippers and whiskers.",
    "anatomy": "Separate muzzle and head with a side-to-side rear stroke.",
    "image": "portraits/uni-w18.webp",
    "count": 3,
    "notes": "Same model and animation as Sip-Stack Uni. The shared source file is identical.",
    "tab": "Sip Academy",
    "kind": "Wildlife",
    "score": [
      4,
      3,
      3
    ],
    "match": 427
  },
  {
    "name": "Monarch",
    "role": "Pollinator",
    "location": "Glasshouse",
    "look": "Orange wing cells and dotted black margins.",
    "anatomy": "Flat painted wings on a segmented body with six near-view legs.",
    "image": "portraits/uni-w19.webp",
    "count": 9,
    "notes": "Same model and animation as Sip-Stack Uni. The shared source file is identical.",
    "tab": "Sip Academy",
    "kind": "Wildlife",
    "score": [
      4,
      4,
      4
    ],
    "match": 428
  },
  {
    "name": "Swallowtail",
    "role": "Pollinator",
    "location": "Glasshouse",
    "look": "Yellow cells, dark veins and scalloped tips.",
    "anatomy": "Paired planes beat above a narrow abdomen and bent legs.",
    "image": "portraits/uni-w20.webp",
    "count": 8,
    "notes": "Same model and animation as Sip-Stack Uni. The shared source file is identical.",
    "tab": "Sip Academy",
    "kind": "Wildlife",
    "score": [
      4,
      4,
      4
    ],
    "match": 429
  },
  {
    "name": "Bee",
    "role": "Pollinator",
    "location": "Glasshouse",
    "look": "Striped abdomen, translucent wings and pollen loads.",
    "anatomy": "Compact segmented body, antennae and six near-view legs.",
    "image": "portraits/uni-w21.webp",
    "count": 7,
    "notes": "Same model and animation as Sip-Stack Uni. The shared source file is identical.",
    "tab": "Sip Academy",
    "kind": "Wildlife",
    "score": [
      4,
      4,
      4
    ],
    "match": 430
  },
  {
    "tab": "Sip Equip",
    "kind": "Wildlife",
    "name": "River gull",
    "role": "Ambient wildlife",
    "location": "Water and distillery",
    "look": "Pale body, grey wings and dark tips.",
    "anatomy": "Wing joints separate the primary feathers from the inner wing. The eye is barely legible.",
    "notes": "Keep this silhouette overhead.",
    "count": 10,
    "image": "portraits/fauna-0.webp",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "tab": "Sip Equip",
    "kind": "Wildlife",
    "name": "Barn swallow",
    "role": "Ambient wildlife",
    "location": "Thirteen field routes",
    "look": "Dark wings, warm throat and deeply forked tail.",
    "anatomy": "Two moving wing sections and paired tail streamers describe banking.",
    "notes": "Preserve the forked tail at distance.",
    "count": 65,
    "image": "portraits/fauna-1.webp",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "tab": "Sip Equip",
    "kind": "Wildlife",
    "name": "Butterfly",
    "role": "Ambient wildlife",
    "location": "Flower margins · all 15 venues",
    "look": "Black bands, bright patches and pale edge markings vary by garden.",
    "anatomy": "Separate forewing and hindwing hinges, six narrow legs and antennae.",
    "notes": "Legs are flat at close range.",
    "count": 30,
    "image": "portraits/fauna-2.webp",
    "score": [
      4,
      4,
      3
    ]
  },
  {
    "tab": "Sip Equip",
    "kind": "Wildlife",
    "name": "Garden songbird · golden",
    "role": "Ambient wildlife",
    "location": "Kombucha and juice",
    "look": "Golden bib, olive back and tapered bill.",
    "anatomy": "The head tilts independently as the torso pecks. Fine angular feet move as a pair.",
    "notes": "Separate toes and vary foot lift on landing.",
    "count": 2,
    "image": "portraits/fauna-3.webp",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "tab": "Sip Equip",
    "kind": "Wildlife",
    "name": "Garden songbird · rust",
    "role": "Ambient wildlife",
    "location": "Coffee, water, energy and carbonated",
    "look": "Rust bib and dark brown wings with pale tips.",
    "anatomy": "Shared hopping body with a pecking joint, a head pivot and a tail fan.",
    "notes": "Refine the angular feet in close views.",
    "count": 4,
    "image": "portraits/fauna-4.webp",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "tab": "Sip Equip",
    "kind": "Wildlife",
    "name": "Vineyard cat",
    "role": "Ambient wildlife",
    "location": "Winery",
    "look": "Ginger stripes, pale paws, whiskers and short coat grain.",
    "anatomy": "Paws, hocks, shoulders, ears and a six-part tail articulate separately.",
    "notes": "Blend the harder joins where the forelegs meet the chest.",
    "count": 1,
    "image": "portraits/fauna-5.webp",
    "score": [
      4,
      5,
      4
    ]
  },
  {
    "tab": "Sip Equip",
    "kind": "Wildlife",
    "name": "Holstein cow",
    "role": "Ambient wildlife",
    "location": "Milk and fermented dairy",
    "look": "Piebald coat, ear tag, contrasting muzzle and dark hooves.",
    "anatomy": "Front knees and rear hocks bend separately. Jaw, neck, ears and tail also move.",
    "notes": "Review the long foreleg contour during grazing.",
    "count": 8,
    "image": "portraits/fauna-6.webp",
    "score": [
      4,
      5,
      4
    ]
  },
  {
    "tab": "Sip Equip",
    "kind": "Wildlife",
    "name": "Field rabbit · tawny",
    "role": "Ambient wildlife",
    "location": "Brewery, distillery, health and regional",
    "look": "Warm coat, cream breast, pale tail and long ears.",
    "anatomy": "Ear pivots, separate haunches and compact forelegs mark the bounding pose.",
    "notes": "Soften the junction of the back foot and haunch.",
    "count": 4,
    "image": "portraits/fauna-7.webp",
    "score": [
      4,
      4,
      4
    ]
  },
  {
    "tab": "Sip Equip",
    "kind": "Wildlife",
    "name": "Field rabbit · grey",
    "role": "Ambient wildlife",
    "location": "Tea and protein",
    "look": "Grey-brown guard hairs, pale paws and nose whiskers.",
    "anatomy": "The rabbit rig uses a separate nose and ear joints. The front feet are fixed to the forelegs.",
    "notes": "Add a small wrist angle at touchdown.",
    "count": 2,
    "image": "portraits/fauna-8.webp",
    "score": [
      4,
      4,
      4
    ]
  },
  {
    "tab": "Sip Equip",
    "kind": "Wildlife",
    "name": "Mallard drake",
    "role": "Ambient wildlife",
    "location": "Distillery millpond",
    "look": "Green crown, white neck ring and blue wing patch.",
    "anatomy": "The head and neck turn over a buoyant body. The feet are outside the modeled silhouette.",
    "notes": "Keep the duck near the waterline.",
    "count": 1,
    "image": "portraits/fauna-9.webp",
    "score": [
      4,
      4,
      3
    ]
  },
  {
    "tab": "Sip Equip",
    "kind": "Wildlife",
    "name": "Mallard hen",
    "role": "Ambient wildlife",
    "location": "Distillery millpond",
    "look": "Mottled flank, dark eye stripe and blue wing patch.",
    "anatomy": "Smaller than the drake, with the same body, neck, head and tail pivots.",
    "notes": "Add definition at the bill and cheek seam.",
    "count": 1,
    "image": "portraits/fauna-10.webp",
    "score": [
      4,
      4,
      3
    ]
  },
  {
    "name": "Stone robe figure",
    "role": "Architectural sculpture",
    "location": "14 pier niches and 10 façade niches",
    "tab": "Cathedral",
    "look": "Pale, faceted mantle with projecting folds.",
    "anatomy": "Eight-sided head and nine-sided robe. Two bent arms, no facial landmarks, articulated hands or visible legs.",
    "image": "portraits/tours-stone.webp",
    "count": 24,
    "notes": "One static silhouette shared by the stone and gold variants.",
    "kind": "Sculpture",
    "score": [
      3,
      2,
      1
    ]
  },
  {
    "name": "Gold robe figure",
    "role": "Architectural sculpture",
    "location": "Crown of the crossing lantern",
    "tab": "Cathedral",
    "look": "Gold finish with an emissive surface.",
    "anatomy": "Eight-sided head and nine-sided robe. Two bent arms, no facial landmarks, articulated hands or visible legs.",
    "image": "portraits/tours-gold.webp",
    "count": 1,
    "notes": "One static silhouette shared by the stone and gold variants.",
    "kind": "Sculpture",
    "score": [
      3,
      2,
      1
    ]
  },
  {
    "name": "Farnese Sarcophagus",
    "role": "Narrative frieze",
    "location": "East Cloister · 6.h.13386",
    "tab": "ISG · Exhibits",
    "look": "Rhythmic row of carved figures.",
    "anatomy": "Small overlapping limbs, distinct head positions. Figures are compressed against the box.",
    "image": "portraits/tours-obj000.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      4,
      3
    ]
  },
  {
    "name": "Retable with Scenes of the Passion",
    "role": "Retable",
    "location": "East Cloister · 6.h.11431",
    "tab": "ISG · Exhibits",
    "look": "The central cross anchors several small arched groups.",
    "anatomy": "Gestures and head angles do most of the storytelling at this scale.",
    "image": "portraits/tours-obj001.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      4,
      4,
      3
    ]
  },
  {
    "name": "Maria de Acosta Sargent",
    "role": "Portrait bust",
    "location": "Macknight Room · 10.1.17",
    "tab": "ISG · Exhibits",
    "look": "Dark patinated finish with a clean part in the hair and a high neck.",
    "anatomy": "Lifted cheeks, inset eyes, projecting nose and sharply defined collarbones.",
    "image": "portraits/tours-obj005.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      4,
      4,
      4
    ]
  },
  {
    "name": "Pair of Cupids with holy water containers",
    "role": "Paired cupids",
    "location": "Macknight Room · 10.1.18",
    "tab": "ISG · Exhibits",
    "look": "Reflective winged pair holding vessels.",
    "anatomy": "Large heads and plump segmented limbs. The two figures share a stance.",
    "image": "portraits/tours-obj006.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Saint Anthony",
    "role": "Wood relief",
    "location": "Macknight Room · 10.1.12",
    "tab": "ISG · Exhibits",
    "look": "Robe hem and framing grain run in different directions.",
    "anatomy": "Hands come together across the torso. Feet and fingers are economical.",
    "image": "portraits/tours-obj007.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Reaching Jaguar",
    "role": "Feline",
    "location": "Vatichino · 22.h.13483",
    "tab": "ISG · Exhibits",
    "look": "Dark polished metal. The tail sweeps above the long, low back.",
    "anatomy": "A stretched foreleg gives direction. The body reads as a tube with little shoulder relief.",
    "image": "portraits/tours-obj014.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      2,
      2
    ]
  },
  {
    "name": "Peacocks of Immortality",
    "role": "Bird relief",
    "location": "Blue Room · 0.0.15",
    "tab": "ISG · Exhibits",
    "look": "Paired birds with striped wings and beaded border.",
    "anatomy": "Clear crest, beak and legs. The wing is a surface pattern.",
    "image": "portraits/tours-obj015.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      4,
      4,
      3
    ]
  },
  {
    "name": "Gong in the form of a fish",
    "role": "Fish instrument",
    "location": "Blue Room · 0.0.24",
    "tab": "ISG · Exhibits",
    "look": "Scales, a round eye and pointed tail define the shape.",
    "anatomy": "Rigid fish outline without articulated fins.",
    "image": "portraits/tours-obj016.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      2
    ]
  },
  {
    "name": "The Scapegoat",
    "role": "Goat relief",
    "location": "Blue Room · 0.2.8",
    "tab": "ISG · Exhibits",
    "look": "Raised bronze silhouette in a round frame.",
    "anatomy": "Thin legs, curved horns and arched neck separate clearly.",
    "image": "portraits/tours-obj018.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      4,
      3,
      3
    ]
  },
  {
    "name": "Buddha Calling the earth to Witness",
    "role": "Seated figure",
    "location": "Yellow Room · 25.1.9",
    "tab": "ISG · Exhibits",
    "look": "A high crest and stepped lotus base frame the seated silhouette.",
    "anatomy": "A modeled face and crossed legs contrast with tube-like arms.",
    "image": "portraits/tours-obj019.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Guanyin",
    "role": "Seated figure",
    "location": "Chinese Loggia · 2.h.11363",
    "tab": "ISG · Exhibits",
    "look": "A high crest and stepped lotus base frame the seated silhouette.",
    "anatomy": "A modeled face and crossed legs contrast with tube-like arms.",
    "image": "portraits/tours-obj042.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Columns with animal bases",
    "role": "Paired column bases",
    "location": "Spanish Cloister · 17.0.15",
    "tab": "ISG · Exhibits",
    "look": "Twin animal supports carry tall stone shafts.",
    "anatomy": "Compact heads and front paws with a short, low body under the load.",
    "image": "portraits/tours-obj021.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Lions Supporting Columns",
    "role": "Paired column bases",
    "location": "Dutch Room · 4.0.12",
    "tab": "ISG · Exhibits",
    "look": "Twin animal supports carry tall stone shafts.",
    "anatomy": "Compact heads and front paws with a short, low body under the load.",
    "image": "portraits/tours-obj073.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Two Elders of the Apocalypse",
    "role": "Narrative relief",
    "location": "Spanish Cloister · 17.h.11360",
    "tab": "ISG · Exhibits",
    "look": "Pale stone figures beneath an arch.",
    "anatomy": "Compressed relief. Body language comes from drape folds and small differences in tilt.",
    "image": "portraits/tours-obj027.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Christ Entering Jerusalem",
    "role": "Narrative relief",
    "location": "Spanish Cloister · 17.h.11359",
    "tab": "ISG · Exhibits",
    "look": "Pale stone figures beneath an arch.",
    "anatomy": "Compressed relief. Body language comes from drape folds and small differences in tilt.",
    "image": "portraits/tours-obj028.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Tomb Figure of a Knight",
    "role": "Tomb effigy",
    "location": "Spanish Chapel · 16.0.8",
    "tab": "ISG · Exhibits",
    "look": "A horizontal figure rests on a raised plinth.",
    "anatomy": "A robe covers the trunk and legs, leaving the head and folded arms as landmarks.",
    "image": "portraits/tours-obj029.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      2
    ]
  },
  {
    "name": "Standing Bishop",
    "role": "Clerical sculpture",
    "location": "Spanish Chapel · 16.0.6",
    "tab": "ISG · Exhibits",
    "look": "Red drapery, pointed mitre and curved crozier.",
    "anatomy": "Slight tilt of head and bent arm read clearly. Hand contact is simplified.",
    "image": "portraits/tours-obj031.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      4,
      4,
      3
    ]
  },
  {
    "name": "Votive Stele",
    "role": "Stele",
    "location": "Chinese Loggia · 2.0.1",
    "tab": "ISG · Exhibits",
    "look": "Multi-figure group under a curved stone canopy.",
    "anatomy": "Seated central body flanked by smaller upright bodies with shared limb shapes.",
    "image": "portraits/tours-obj032.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Patrician Family at Prayer",
    "role": "Prayer group",
    "location": "Chinese Loggia · 2.0.6",
    "tab": "ISG · Exhibits",
    "look": "High-contrast hands meet beside the face or chest.",
    "anatomy": "Kneeling lower body is defined mainly through the drapery. The heads incline.",
    "image": "portraits/tours-obj035.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      4,
      4,
      3
    ]
  },
  {
    "name": "Virgin Adoring the Child",
    "role": "Prayer group",
    "location": "Long Gallery · 9.0.13",
    "tab": "ISG · Exhibits",
    "look": "High-contrast hands meet beside the face or chest.",
    "anatomy": "Kneeling lower body is defined mainly through the drapery. The heads incline.",
    "image": "portraits/tours-obj088.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      4,
      4,
      3
    ]
  },
  {
    "name": "Kneeling Virgin",
    "role": "Prayer group",
    "location": "Chapel · 1.0.13",
    "tab": "ISG · Exhibits",
    "look": "High-contrast hands meet beside the face or chest.",
    "anatomy": "Kneeling lower body is defined mainly through the drapery. The heads incline.",
    "image": "portraits/tours-obj128.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      4,
      4,
      3
    ]
  },
  {
    "name": "Torso and Upper Legs of a Silvanus (god of the countryside)",
    "role": "Torso fragment",
    "location": "Chinese Loggia · 2.0.10",
    "tab": "ISG · Exhibits",
    "look": "Smooth statue fragment on a stem.",
    "anatomy": "Paired shoulder, chest and thigh volumes remain distinct round forms with limited transitions.",
    "image": "portraits/tours-obj038.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      2,
      2,
      2
    ]
  },
  {
    "name": "Torso and RIght Leg of Dionysos or Apollo",
    "role": "Torso fragment",
    "location": "Chinese Loggia · 2.0.11",
    "tab": "ISG · Exhibits",
    "look": "Smooth statue fragment on a stem.",
    "anatomy": "Paired shoulder, chest and thigh volumes remain distinct round forms with limited transitions.",
    "image": "portraits/tours-obj039.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      2,
      2,
      2
    ]
  },
  {
    "name": "Torso of Dionysos",
    "role": "Torso fragment",
    "location": "Chinese Loggia · 2.0.12",
    "tab": "ISG · Exhibits",
    "look": "Smooth statue fragment on a stem.",
    "anatomy": "Paired shoulder, chest and thigh volumes remain distinct round forms with limited transitions.",
    "image": "portraits/tours-obj040.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      2,
      2,
      2
    ]
  },
  {
    "name": "Torso of a Man",
    "role": "Torso fragment",
    "location": "Chinese Loggia · 2.0.13",
    "tab": "ISG · Exhibits",
    "look": "Smooth statue fragment on a stem.",
    "anatomy": "Paired shoulder, chest and thigh volumes remain distinct round forms with limited transitions.",
    "image": "portraits/tours-obj041.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      2,
      2,
      2
    ]
  },
  {
    "name": "Torso",
    "role": "Torso fragment",
    "location": "Long Gallery · 9.4.27",
    "tab": "ISG · Exhibits",
    "look": "Smooth statue fragment on a stem.",
    "anatomy": "Paired shoulder, chest and thigh volumes remain distinct round forms with limited transitions.",
    "image": "portraits/tours-obj117.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      2,
      2,
      2
    ]
  },
  {
    "name": "Pair of Dragon Brackets",
    "role": "Paired dragon brackets",
    "location": "Early Italian Room · 5.0.6",
    "tab": "ISG · Exhibits",
    "look": "Symmetrical black metal profiles with openwork webs.",
    "anatomy": "Elongated necks and jaws. The framework replaces most body volume.",
    "image": "portraits/tours-obj043.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      2
    ]
  },
  {
    "name": "Roof Tile: Dove",
    "role": "Bird tile",
    "location": "Early Italian Room · 5.2.1",
    "tab": "ISG · Exhibits",
    "look": "White bird against a dark half circle.",
    "anatomy": "Rounded head, tail feathers, small feet and a compact folded wing.",
    "image": "portraits/tours-obj044.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Mat Weights: Bears",
    "role": "Pair of bear weights",
    "location": "Early Italian Room · 5.h.15370",
    "tab": "ISG · Exhibits",
    "look": "Seated pair, bronze finish and small raised ears.",
    "anatomy": "Rounded torso, stubby paws and a short protruding snout.",
    "image": "portraits/tours-obj046.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      2,
      2
    ]
  },
  {
    "name": "Foot",
    "role": "Anatomical fragment",
    "location": "Raphael Room · 12.2.11",
    "tab": "ISG · Exhibits",
    "look": "Pale isolated foot with separate toe tips.",
    "anatomy": "Large heel and block ankle. Limited arch and tendon modeling.",
    "image": "portraits/tours-obj049.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      2,
      2,
      2
    ]
  },
  {
    "name": "Cassone Front: Leopards",
    "role": "Animal relief",
    "location": "Raphael Room · 12.3.6",
    "tab": "ISG · Exhibits",
    "look": "Mirrored spotted cats on a long panel.",
    "anatomy": "Low relief. Bent paws and curling tails carry their movement.",
    "image": "portraits/tours-obj052.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      4,
      3,
      3
    ]
  },
  {
    "name": "Vishnu",
    "role": "Standing deity",
    "location": "Short Gallery · 15.h.12155",
    "tab": "ISG · Exhibits",
    "look": "Tall headpiece, dark surface and distinct arms.",
    "anatomy": "Bent arms use straight tube sections with spherical joints.",
    "image": "portraits/tours-obj053.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      2,
      2,
      2
    ]
  },
  {
    "name": "Corbel carved in human and animal grotesque forms (six)",
    "role": "Carved corbel",
    "location": "Tapestry Room · 18.2.3",
    "tab": "ISG · Exhibits",
    "look": "A small face emerges at the base of a tall block.",
    "anatomy": "Shallow brow and mouth. The head is the only clearly readable anatomy.",
    "image": "portraits/tours-obj067.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      2,
      2,
      2
    ]
  },
  {
    "name": "Head of Christ",
    "role": "Head or herm",
    "location": "Tapestry Room · 18.3.10",
    "tab": "ISG · Exhibits",
    "look": "Modeled facial planes on a narrow mounted support.",
    "anatomy": "Repeated head profile. Brow, nose, eyes and hair read more clearly than the mouth.",
    "image": "portraits/tours-obj071.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Head",
    "role": "Head or herm",
    "location": "Long Gallery · 9.2.3",
    "tab": "ISG · Exhibits",
    "look": "Modeled facial planes on a narrow mounted support.",
    "anatomy": "Repeated head profile. Brow, nose, eyes and hair read more clearly than the mouth.",
    "image": "portraits/tours-obj090.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Head",
    "role": "Head or herm",
    "location": "Long Gallery · 9.1.23",
    "tab": "ISG · Exhibits",
    "look": "Modeled facial planes on a narrow mounted support.",
    "anatomy": "Repeated head profile. Brow, nose, eyes and hair read more clearly than the mouth.",
    "image": "portraits/tours-obj096.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Herm, probably Dionysus",
    "role": "Head or herm",
    "location": "Long Gallery · 9.1.20",
    "tab": "ISG · Exhibits",
    "look": "Modeled facial planes on a narrow mounted support.",
    "anatomy": "Repeated head profile. Brow, nose, eyes and hair read more clearly than the mouth.",
    "image": "portraits/tours-obj099.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Crowned Head",
    "role": "Head or herm",
    "location": "Long Gallery · 9.4.2",
    "tab": "ISG · Exhibits",
    "look": "Modeled facial planes on a narrow mounted support.",
    "anatomy": "Repeated head profile. Brow, nose, eyes and hair read more clearly than the mouth.",
    "image": "portraits/tours-obj109.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Crowned Head",
    "role": "Head or herm",
    "location": "Long Gallery · 9.3.23",
    "tab": "ISG · Exhibits",
    "look": "Modeled facial planes on a narrow mounted support.",
    "anatomy": "Repeated head profile. Brow, nose, eyes and hair read more clearly than the mouth.",
    "image": "portraits/tours-obj113.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Herm of Greek Scholar",
    "role": "Head or herm",
    "location": "Long Gallery · 9.4.20",
    "tab": "ISG · Exhibits",
    "look": "Modeled facial planes on a narrow mounted support.",
    "anatomy": "Repeated head profile. Brow, nose, eyes and hair read more clearly than the mouth.",
    "image": "portraits/tours-obj114.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Saint Martin and the Beggar",
    "role": "Carved pair",
    "location": "Dutch Room · 4.0.3",
    "tab": "ISG · Exhibits",
    "look": "Two heights linked by a red mantle.",
    "anatomy": "The cloth implies interaction. Heads and hands are strongly simplified.",
    "image": "portraits/tours-obj072.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "The Nativity",
    "role": "Figural panel",
    "location": "Dutch Room · 4.1.7",
    "tab": "ISG · Exhibits",
    "look": "Raised figures contrast against painted backing.",
    "anatomy": "The head angle and arm gesture lead. Drapery encloses the lower body.",
    "image": "portraits/tours-obj074.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "The Resurrection",
    "role": "Figural panel",
    "location": "Dutch Room · 4.1.13",
    "tab": "ISG · Exhibits",
    "look": "Raised figures contrast against painted backing.",
    "anatomy": "The head angle and arm gesture lead. Drapery encloses the lower body.",
    "image": "portraits/tours-obj075.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Tomb Figurine: Pig",
    "role": "Animal figurine",
    "location": "Dutch Room · 4.3.4",
    "tab": "ISG · Exhibits",
    "look": "Short-legged stone quadruped with a projecting snout.",
    "anatomy": "Shared rounded trunk, simplified feet and small head. Tail length distinguishes the pair.",
    "image": "portraits/tours-obj077.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      2,
      2
    ]
  },
  {
    "name": "Tomb Figurine: Dog",
    "role": "Animal figurine",
    "location": "Dutch Room · 4.3.5",
    "tab": "ISG · Exhibits",
    "look": "Short-legged stone quadruped with a projecting snout.",
    "anatomy": "Shared rounded trunk, simplified feet and small head. Tail length distinguishes the pair.",
    "image": "portraits/tours-obj078.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      2,
      2
    ]
  },
  {
    "name": "Venetian Senator",
    "role": "Bust",
    "location": "Titian Room · 21.0.13",
    "tab": "ISG · Exhibits",
    "look": "Shoulder-length portrait on a narrow pedestal.",
    "anatomy": "Repeated facial structure above an abrupt neck and flared clothing base.",
    "image": "portraits/tours-obj082.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Petrus Bon",
    "role": "Bust",
    "location": "Long Gallery · 9.0.9",
    "tab": "ISG · Exhibits",
    "look": "Shoulder-length portrait on a narrow pedestal.",
    "anatomy": "Repeated facial structure above an abrupt neck and flared clothing base.",
    "image": "portraits/tours-obj087.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Cardinal Raffaele Sansoni Riario",
    "role": "Bust",
    "location": "Long Gallery · 9.0.4",
    "tab": "ISG · Exhibits",
    "look": "Shoulder-length portrait on a narrow pedestal.",
    "anatomy": "Repeated facial structure above an abrupt neck and flared clothing base.",
    "image": "portraits/tours-obj092.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Bust of a Young Girl",
    "role": "Bust",
    "location": "Long Gallery · 9.1.11",
    "tab": "ISG · Exhibits",
    "look": "Shoulder-length portrait on a narrow pedestal.",
    "anatomy": "Repeated facial structure above an abrupt neck and flared clothing base.",
    "image": "portraits/tours-obj093.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Bust of a Man",
    "role": "Bust",
    "location": "Long Gallery · 9.2.11",
    "tab": "ISG · Exhibits",
    "look": "Shoulder-length portrait on a narrow pedestal.",
    "anatomy": "Repeated facial structure above an abrupt neck and flared clothing base.",
    "image": "portraits/tours-obj098.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Bust of a Woman",
    "role": "Bust",
    "location": "Gothic Room · 7.2.19",
    "tab": "ISG · Exhibits",
    "look": "Shoulder-length portrait on a narrow pedestal.",
    "anatomy": "Repeated facial structure above an abrupt neck and flared clothing base.",
    "image": "portraits/tours-obj146.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Cupid Blowing a Horn",
    "role": "Cupid",
    "location": "Titian Room · 21.1.6",
    "tab": "ISG · Exhibits",
    "look": "Flared wings, pleated skirt and a long horn.",
    "anatomy": "Rounded infant limbs bend toward the horn. The cheeks and short legs support the silhouette.",
    "image": "portraits/tours-obj083.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      4,
      4,
      3
    ]
  },
  {
    "name": "Rape of Europa",
    "role": "Figure and bull",
    "location": "Titian Room · 21.1.10",
    "tab": "ISG · Exhibits",
    "look": "Dark rider on a long-bodied horned mount.",
    "anatomy": "The four legs of the bull are straight cylinders. Rider contact is schematic.",
    "image": "portraits/tours-obj084.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      2,
      2,
      2
    ]
  },
  {
    "name": "Bindo Altoviti",
    "role": "Portrait bust",
    "location": "Titian Room · 21.1.17",
    "tab": "ISG · Exhibits",
    "look": "Dark modeled beard and hair with distinct grooves, heavy collar.",
    "anatomy": "Detailed cheek, eye socket and nose profiles. Beard hides the lower jaw.",
    "image": "portraits/tours-obj085.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      4,
      4,
      4
    ]
  },
  {
    "name": "Two figures: The Virgin and Angel Gabriel",
    "role": "Paired figures",
    "location": "Long Gallery · 9.2.13",
    "tab": "ISG · Exhibits",
    "look": "Winged messenger faces a veiled companion.",
    "anatomy": "A bent elbow and slight head tilt differentiate the bodies.",
    "image": "portraits/tours-obj097.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      4,
      4,
      3
    ]
  },
  {
    "name": "Virgin and Child with a King and Bishop",
    "role": "Altarpiece group",
    "location": "Long Gallery · 9.2.17",
    "tab": "ISG · Exhibits",
    "look": "Grouped draped figures form an architectural composition.",
    "anatomy": "Scaled versions of a shared body profile. The poses vary more than the faces.",
    "image": "portraits/tours-obj100.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      4,
      3
    ]
  },
  {
    "name": "Saints (three)",
    "role": "Altarpiece group",
    "location": "Chapel · 1.0.25",
    "tab": "ISG · Exhibits",
    "look": "Grouped draped figures form an architectural composition.",
    "anatomy": "Scaled versions of a shared body profile. The poses vary more than the faces.",
    "image": "portraits/tours-obj122.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      4,
      3
    ]
  },
  {
    "name": "Nativity",
    "role": "Altarpiece group",
    "location": "Chapel · 1.0.6",
    "tab": "ISG · Exhibits",
    "look": "Grouped draped figures form an architectural composition.",
    "anatomy": "Scaled versions of a shared body profile. The poses vary more than the faces.",
    "image": "portraits/tours-obj124.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      4,
      3
    ]
  },
  {
    "name": "Altar of the Holy Kinship",
    "role": "Altarpiece group",
    "location": "Gothic Room · 7.0.9",
    "tab": "ISG · Exhibits",
    "look": "Grouped draped figures form an architectural composition.",
    "anatomy": "Scaled versions of a shared body profile. The poses vary more than the faces.",
    "image": "portraits/tours-obj132.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      4,
      3
    ]
  },
  {
    "name": "The Trinity with Saint Catherine and a Bishop Saint",
    "role": "Altarpiece group",
    "location": "Gothic Room · 7.0.12",
    "tab": "ISG · Exhibits",
    "look": "Grouped draped figures form an architectural composition.",
    "anatomy": "Scaled versions of a shared body profile. The poses vary more than the faces.",
    "image": "portraits/tours-obj133.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      4,
      3
    ]
  },
  {
    "name": "Altar of Saint Maurice and the Theban Legion",
    "role": "Altarpiece group",
    "location": "Gothic Room · 7.1.7",
    "tab": "ISG · Exhibits",
    "look": "Grouped draped figures form an architectural composition.",
    "anatomy": "Scaled versions of a shared body profile. The poses vary more than the faces.",
    "image": "portraits/tours-obj136.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      4,
      3
    ]
  },
  {
    "name": "Two Canopy Supports: A Bearded Friar (left); Virgin and Child with Saint Anne (right)",
    "role": "Altarpiece group",
    "location": "Gothic Room · 7.3.10",
    "tab": "ISG · Exhibits",
    "look": "Grouped draped figures form an architectural composition.",
    "anatomy": "Scaled versions of a shared body profile. The poses vary more than the faces.",
    "image": "portraits/tours-obj148.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      4,
      3
    ]
  },
  {
    "name": "Standing Bishop on an Arcade",
    "role": "Bench relief",
    "location": "Long Gallery · 9.2.6",
    "tab": "ISG · Exhibits",
    "look": "Small figures enclosed by a narrow arch.",
    "anatomy": "Most mass sits in the facial relief and central folds. Hands are simplified.",
    "image": "portraits/tours-obj104.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Virgin and Child",
    "role": "Bench relief",
    "location": "Long Gallery · 9.2.7",
    "tab": "ISG · Exhibits",
    "look": "Small figures enclosed by a narrow arch.",
    "anatomy": "Most mass sits in the facial relief and central folds. Hands are simplified.",
    "image": "portraits/tours-obj105.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Man of Sorrows",
    "role": "Bench relief",
    "location": "Long Gallery · 9.2.8",
    "tab": "ISG · Exhibits",
    "look": "Small figures enclosed by a narrow arch.",
    "anatomy": "Most mass sits in the facial relief and central folds. Hands are simplified.",
    "image": "portraits/tours-obj106.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Saint Lawrence",
    "role": "Bench relief",
    "location": "Long Gallery · 9.2.9",
    "tab": "ISG · Exhibits",
    "look": "Small figures enclosed by a narrow arch.",
    "anatomy": "Most mass sits in the facial relief and central folds. Hands are simplified.",
    "image": "portraits/tours-obj107.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Standing Bishop on an Arcade",
    "role": "Bench relief",
    "location": "Long Gallery · 9.1.25",
    "tab": "ISG · Exhibits",
    "look": "Small figures enclosed by a narrow arch.",
    "anatomy": "Most mass sits in the facial relief and central folds. Hands are simplified.",
    "image": "portraits/tours-obj108.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Lamentation of Christ",
    "role": "Lamentation group",
    "location": "Long Gallery · 9.4.25",
    "tab": "ISG · Exhibits",
    "look": "Standing figures surround a horizontal body.",
    "anatomy": "Body direction and drapery describe weight. The hands are small at this scale.",
    "image": "portraits/tours-obj116.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      4,
      4,
      3
    ]
  },
  {
    "name": "Lamentation",
    "role": "Lamentation group",
    "location": "Chapel · 1.0.12",
    "tab": "ISG · Exhibits",
    "look": "Standing figures surround a horizontal body.",
    "anatomy": "Body direction and drapery describe weight. The hands are small at this scale.",
    "image": "portraits/tours-obj126.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      4,
      4,
      3
    ]
  },
  {
    "name": "Plaques from a Processional Cross",
    "role": "Shrine or plaque",
    "location": "Gothic Room · 7.0.11",
    "tab": "ISG · Exhibits",
    "look": "Religious figures framed in a decorative surround.",
    "anatomy": "Small raised faces and hands are legible at close range.",
    "image": "portraits/tours-obj131.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Gabled Shrine with the Virgin and Child",
    "role": "Shrine or plaque",
    "location": "Gothic Room · 7.2.15",
    "tab": "ISG · Exhibits",
    "look": "Religious figures framed in a decorative surround.",
    "anatomy": "Small raised faces and hands are legible at close range.",
    "image": "portraits/tours-obj143.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Food Molds: Cat’s Head and Gourd",
    "role": "Cat-head mold",
    "location": "Gothic Room · 7.0.16",
    "tab": "ISG · Exhibits",
    "look": "Copper face with pointed ears, round eyes and muzzle.",
    "anatomy": "Broad facial relief, limited to the head.",
    "image": "portraits/tours-obj134.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      2
    ]
  },
  {
    "name": "Magus (one of the Three Wise Men from the Bible)",
    "role": "Magus",
    "location": "Gothic Room · 7.1.11",
    "tab": "ISG · Exhibits",
    "look": "Crown, red robe, beard and decorated gift.",
    "anatomy": "Both hands point toward the gift. Body definition comes from the folds.",
    "image": "portraits/tours-obj137.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      4,
      4,
      3
    ]
  },
  {
    "name": "Mounted Saint (possibly Saint Hubert or Saint Eustace)",
    "role": "Mounted saint",
    "location": "Gothic Room · 7.1.14",
    "tab": "ISG · Exhibits",
    "look": "Cloak and broad hat above reins and a lifted foreleg.",
    "anatomy": "Bent knee over the saddle. Horse joints and head proportions are simplified but directional.",
    "image": "portraits/tours-obj138.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      4,
      4,
      3
    ]
  },
  {
    "name": "The Angel Gabriel",
    "role": "Angel",
    "location": "Gothic Room · 7.1.16",
    "tab": "ISG · Exhibits",
    "look": "Gold winged figure poised on a sphere.",
    "anatomy": "Raised hands and lifted foot make an open silhouette. Joint transitions are simple.",
    "image": "portraits/tours-obj139.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      4,
      3,
      3
    ]
  },
  {
    "name": "Stylobate Lion",
    "role": "Stylobate lion",
    "location": "East Cloister · 6.h.11436",
    "tab": "ISG · Exhibits",
    "look": "Deeply tooled pale stone, layered mane, open jaws and worn paws.",
    "anatomy": "Heavy chest, folded haunches and elongated muzzle. Deliberate distortion as an architectural support.",
    "image": "portraits/tours-obj149.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      5,
      5,
      4
    ]
  },
  {
    "name": "A Goddess (Persephone)",
    "role": "Court sculpture",
    "location": "Courtyard · 3.h.11258",
    "tab": "ISG · Exhibits",
    "look": "Pale stone with a long axis of garment folds.",
    "anatomy": "One bent arm cuts across the chest, the lower body resolves into a tapered robe.",
    "image": "portraits/tours-obj151.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Dancing Maenad Relief",
    "role": "Court sculpture",
    "location": "Courtyard · 3.h.11234",
    "tab": "ISG · Exhibits",
    "look": "Pale stone with a long axis of garment folds.",
    "anatomy": "One bent arm cuts across the chest, the lower body resolves into a tapered robe.",
    "image": "portraits/tours-obj152.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Virgin and Child",
    "role": "Mother and child motif",
    "location": "Chinese Loggia · 2.0.7",
    "tab": "ISG · Exhibits",
    "look": "A smaller child sits high against the shoulder of the larger robed figure.",
    "anatomy": "Shared elongated robe and head profile. Limited variation in the arm cradle.",
    "image": "portraits/tours-obj036.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Virgin and Child",
    "role": "Mother and child motif",
    "location": "Long Gallery · 9.1.2",
    "tab": "ISG · Exhibits",
    "look": "A smaller child sits high against the shoulder of the larger robed figure.",
    "anatomy": "Shared elongated robe and head profile. Limited variation in the arm cradle.",
    "image": "portraits/tours-obj089.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Virgin and Child",
    "role": "Mother and child motif",
    "location": "Long Gallery · 9.1.9",
    "tab": "ISG · Exhibits",
    "look": "A smaller child sits high against the shoulder of the larger robed figure.",
    "anatomy": "Shared elongated robe and head profile. Limited variation in the arm cradle.",
    "image": "portraits/tours-obj094.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Virgin and Child",
    "role": "Mother and child motif",
    "location": "Long Gallery · 9.0.21",
    "tab": "ISG · Exhibits",
    "look": "A smaller child sits high against the shoulder of the larger robed figure.",
    "anatomy": "Shared elongated robe and head profile. Limited variation in the arm cradle.",
    "image": "portraits/tours-obj110.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Virgin and Child",
    "role": "Mother and child motif",
    "location": "Long Gallery · 9.3.17",
    "tab": "ISG · Exhibits",
    "look": "A smaller child sits high against the shoulder of the larger robed figure.",
    "anatomy": "Shared elongated robe and head profile. Limited variation in the arm cradle.",
    "image": "portraits/tours-obj112.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Virgin and Child",
    "role": "Mother and child motif",
    "location": "Gothic Room · 7.0.7",
    "tab": "ISG · Exhibits",
    "look": "A smaller child sits high against the shoulder of the larger robed figure.",
    "anatomy": "Shared elongated robe and head profile. Limited variation in the arm cradle.",
    "image": "portraits/tours-obj130.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Virgin and Child",
    "role": "Mother and child motif",
    "location": "Gothic Room · 7.2.9",
    "tab": "ISG · Exhibits",
    "look": "A smaller child sits high against the shoulder of the larger robed figure.",
    "anatomy": "Shared elongated robe and head profile. Limited variation in the arm cradle.",
    "image": "portraits/tours-obj142.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Virgin and Child",
    "role": "Mother and child motif",
    "location": "Gothic Room · 7.2.13",
    "tab": "ISG · Exhibits",
    "look": "A smaller child sits high against the shoulder of the larger robed figure.",
    "anatomy": "Shared elongated robe and head profile. Limited variation in the arm cradle.",
    "image": "portraits/tours-obj144.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Saint Michael",
    "role": "Winged figure",
    "location": "Long Gallery · 9.2.23",
    "tab": "ISG · Exhibits",
    "look": "Dark carved folds and high fan-like wings.",
    "anatomy": "The same upright torso and folded arms recur. The wings are rigid tapered blades.",
    "image": "portraits/tours-obj102.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Saint Michael",
    "role": "Winged figure",
    "location": "Chapel · 1.0.1",
    "tab": "ISG · Exhibits",
    "look": "Dark carved folds and high fan-like wings.",
    "anatomy": "The same upright torso and folded arms recur. The wings are rigid tapered blades.",
    "image": "portraits/tours-obj123.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Angel",
    "role": "Winged figure",
    "location": "Chapel · 1.0.5",
    "tab": "ISG · Exhibits",
    "look": "Dark carved folds and high fan-like wings.",
    "anatomy": "The same upright torso and folded arms recur. The wings are rigid tapered blades.",
    "image": "portraits/tours-obj127.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      3,
      3,
      3
    ]
  },
  {
    "name": "Saint Sebastian",
    "role": "Standing figure",
    "location": "Raphael Room · 12.2.12",
    "tab": "ISG · Exhibits",
    "look": "Shared upright sculpture pattern with repeated robe folds and small projecting feet.",
    "anatomy": "A compact face and simple elbow bends. The generic pose weakens individual identity.",
    "image": "portraits/tours-obj050.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      2,
      3,
      2
    ]
  },
  {
    "name": "Wood Carving",
    "role": "Standing figure",
    "location": "Short Gallery · 15.1.4",
    "tab": "ISG · Exhibits",
    "look": "Shared upright sculpture pattern with repeated robe folds and small projecting feet.",
    "anatomy": "A compact face and simple elbow bends. The generic pose weakens individual identity.",
    "image": "portraits/tours-obj054.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      2,
      3,
      2
    ]
  },
  {
    "name": "Dummy Board",
    "role": "Standing figure",
    "location": "Little Salon · 8.0.16",
    "tab": "ISG · Exhibits",
    "look": "Shared upright sculpture pattern with repeated robe folds and small projecting feet.",
    "anatomy": "A compact face and simple elbow bends. The generic pose weakens individual identity.",
    "image": "portraits/tours-obj061.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      2,
      3,
      2
    ]
  },
  {
    "name": "Clerical Figure",
    "role": "Standing figure",
    "location": "Tapestry Room · 18.2.2",
    "tab": "ISG · Exhibits",
    "look": "Shared upright sculpture pattern with repeated robe folds and small projecting feet.",
    "anatomy": "A compact face and simple elbow bends. The generic pose weakens individual identity.",
    "image": "portraits/tours-obj068.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      2,
      3,
      2
    ]
  },
  {
    "name": "John the Baptist",
    "role": "Standing figure",
    "location": "Dutch Room · 4.3.1",
    "tab": "ISG · Exhibits",
    "look": "Shared upright sculpture pattern with repeated robe folds and small projecting feet.",
    "anatomy": "A compact face and simple elbow bends. The generic pose weakens individual identity.",
    "image": "portraits/tours-obj076.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      2,
      3,
      2
    ]
  },
  {
    "name": "Christ from a Deposition Group",
    "role": "Standing figure",
    "location": "Third Floor Stairhall · 20.h.12002",
    "tab": "ISG · Exhibits",
    "look": "Shared upright sculpture pattern with repeated robe folds and small projecting feet.",
    "anatomy": "A compact face and simple elbow bends. The generic pose weakens individual identity.",
    "image": "portraits/tours-obj079.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      2,
      3,
      2
    ]
  },
  {
    "name": "Woman in Profile",
    "role": "Standing figure",
    "location": "Long Gallery · 9.0.10",
    "tab": "ISG · Exhibits",
    "look": "Shared upright sculpture pattern with repeated robe folds and small projecting feet.",
    "anatomy": "A compact face and simple elbow bends. The generic pose weakens individual identity.",
    "image": "portraits/tours-obj086.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      2,
      3,
      2
    ]
  },
  {
    "name": "Tabernacle",
    "role": "Standing figure",
    "location": "Long Gallery · 9.0.2",
    "tab": "ISG · Exhibits",
    "look": "Shared upright sculpture pattern with repeated robe folds and small projecting feet.",
    "anatomy": "A compact face and simple elbow bends. The generic pose weakens individual identity.",
    "image": "portraits/tours-obj091.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      2,
      3,
      2
    ]
  },
  {
    "name": "Saints",
    "role": "Standing figure",
    "location": "Long Gallery · 9.2.22",
    "tab": "ISG · Exhibits",
    "look": "Shared upright sculpture pattern with repeated robe folds and small projecting feet.",
    "anatomy": "A compact face and simple elbow bends. The generic pose weakens individual identity.",
    "image": "portraits/tours-obj101.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      2,
      3,
      2
    ]
  },
  {
    "name": "Saint Jerome",
    "role": "Standing figure",
    "location": "Long Gallery · 9.2.24",
    "tab": "ISG · Exhibits",
    "look": "Shared upright sculpture pattern with repeated robe folds and small projecting feet.",
    "anatomy": "A compact face and simple elbow bends. The generic pose weakens individual identity.",
    "image": "portraits/tours-obj103.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      2,
      3,
      2
    ]
  },
  {
    "name": "St. Margaret",
    "role": "Standing figure",
    "location": "Long Gallery · 9.3.1",
    "tab": "ISG · Exhibits",
    "look": "Shared upright sculpture pattern with repeated robe folds and small projecting feet.",
    "anatomy": "A compact face and simple elbow bends. The generic pose weakens individual identity.",
    "image": "portraits/tours-obj111.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      2,
      3,
      2
    ]
  },
  {
    "name": "Saints",
    "role": "Standing figure",
    "location": "Chapel · 1.0.19",
    "tab": "ISG · Exhibits",
    "look": "Shared upright sculpture pattern with repeated robe folds and small projecting feet.",
    "anatomy": "A compact face and simple elbow bends. The generic pose weakens individual identity.",
    "image": "portraits/tours-obj119.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      2,
      3,
      2
    ]
  },
  {
    "name": "Female Saint",
    "role": "Standing figure",
    "location": "Chapel · 1.0.21",
    "tab": "ISG · Exhibits",
    "look": "Shared upright sculpture pattern with repeated robe folds and small projecting feet.",
    "anatomy": "A compact face and simple elbow bends. The generic pose weakens individual identity.",
    "image": "portraits/tours-obj120.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      2,
      3,
      2
    ]
  },
  {
    "name": "Saint John",
    "role": "Standing figure",
    "location": "Chapel · 1.0.20",
    "tab": "ISG · Exhibits",
    "look": "Shared upright sculpture pattern with repeated robe folds and small projecting feet.",
    "anatomy": "A compact face and simple elbow bends. The generic pose weakens individual identity.",
    "image": "portraits/tours-obj121.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      2,
      3,
      2
    ]
  },
  {
    "name": "Saint Jerome",
    "role": "Standing figure",
    "location": "Chapel · 1.0.2",
    "tab": "ISG · Exhibits",
    "look": "Shared upright sculpture pattern with repeated robe folds and small projecting feet.",
    "anatomy": "A compact face and simple elbow bends. The generic pose weakens individual identity.",
    "image": "portraits/tours-obj125.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      2,
      3,
      2
    ]
  },
  {
    "name": "Saint Bernardino",
    "role": "Standing figure",
    "location": "Gothic Room · 7.0.5",
    "tab": "ISG · Exhibits",
    "look": "Shared upright sculpture pattern with repeated robe folds and small projecting feet.",
    "anatomy": "A compact face and simple elbow bends. The generic pose weakens individual identity.",
    "image": "portraits/tours-obj129.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      2,
      3,
      2
    ]
  },
  {
    "name": "Dominican Nun",
    "role": "Standing figure",
    "location": "Gothic Room · 7.2.2",
    "tab": "ISG · Exhibits",
    "look": "Shared upright sculpture pattern with repeated robe folds and small projecting feet.",
    "anatomy": "A compact face and simple elbow bends. The generic pose weakens individual identity.",
    "image": "portraits/tours-obj140.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      2,
      3,
      2
    ]
  },
  {
    "name": "Saint Agnes",
    "role": "Standing figure",
    "location": "Gothic Room · 7.2.3",
    "tab": "ISG · Exhibits",
    "look": "Shared upright sculpture pattern with repeated robe folds and small projecting feet.",
    "anatomy": "A compact face and simple elbow bends. The generic pose weakens individual identity.",
    "image": "portraits/tours-obj141.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      2,
      3,
      2
    ]
  },
  {
    "name": "St. Agnes",
    "role": "Standing figure",
    "location": "Gothic Room · 7.2.20",
    "tab": "ISG · Exhibits",
    "look": "Shared upright sculpture pattern with repeated robe folds and small projecting feet.",
    "anatomy": "A compact face and simple elbow bends. The generic pose weakens individual identity.",
    "image": "portraits/tours-obj145.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      2,
      3,
      2
    ]
  },
  {
    "name": "Saint Elizabeth of Hungary",
    "role": "Standing figure",
    "location": "Gothic Room · 7.3.9",
    "tab": "ISG · Exhibits",
    "look": "Shared upright sculpture pattern with repeated robe folds and small projecting feet.",
    "anatomy": "A compact face and simple elbow bends. The generic pose weakens individual identity.",
    "image": "portraits/tours-obj147.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      2,
      3,
      2
    ]
  },
  {
    "name": "Diana and hound",
    "role": "Bronze figure group",
    "location": "Macknight Room · Sculptural study on the console and in the inspection view.",
    "tab": "ISG · Exhibits",
    "look": "Raised bow, streaming mantle and running hound, with carved hair and fine fingers.",
    "anatomy": "Twisting torso, offset knees and an extended bow arm. The hound mirrors the diagonal leap.",
    "image": "portraits/tours-diana.webp",
    "count": 1,
    "notes": "Collection object. Scores describe the digital representation at the inspection scale.",
    "kind": "Sculpture",
    "score": [
      5,
      5,
      5
    ]
  }
];
