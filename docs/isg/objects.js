// Public room highlights. IDs follow each room’s Explore Object Details link.
// The museum’s presentation IDs are distinct from its collection record IDs.
const HIGHLIGHTS={
 "0.0.24":[11059,"Wooden Slit-Drum (Mokugyo)","Ryozan · mid 18th century · Gesso on oak"],
 "0.3.23":[10983,"Return from the Lido","Ralph Wormeley Curtis · 1884 · Oil on canvas"],
 "0.0.19":[10979,"Madame Gautreau Drinking a Toast","John Singer Sargent · 1882-1883 · Oil on panel"],
 "0.0.3":[10873,"Incensing the Veil","John Singer Sargent · 1880 · Watercolor on paper"],
 "0.3.1":[10814,"Chrysanthemums","Dennis Miller Bunker · 1888 · Oil on canvas"],
 "0.0.17":[11058,"Study for Isabella Stewart Gardner in Venice","Anders Zorn · 1894 · Pencil and red chalk on paper"],
 "0.2.13":[10980,"A She-Goat","Rosa Bonheur · 19th century · Oil on canvas"],
 "0.0.13":[10974,"The Omnibus","Anders Zorn · 1892 · Oil on canvas"],
 "0.2.3":[10734,"Madame Auguste Manet","Édouard Manet · about 1866 · Oil on canvas"],
 "1.0.22":[12764,"Scenes from the Lives of Saints Nicasius and Eutropia","French, Soissons · about 1205 · Pot metal glass"],
 "1.0.26":[19735,"Fifteen Choir Stalls (stalli di coro)","Italian, Northern Italy · 16th century · Walnut and chestnut"],
 "2.0.12":[11398,"Torso of Dionysus","Roman · 2nd century · Marble"],
 "2.0.1":[11370,"Votive Stele","Chinese · 543 · Limestone"],
 "2.h.11363":[11363,"Guanyin","Chinese · late 11th century - early 12th century · Painted Paulownia wood with remains of gilding"],
 "3.h.11270":[11270,"Mosaic Floor: Medusa","Roman · 117-138 · Stone and glass"],
 "3.h.11261":[11261,"Garland Sarcophagus","Greek · about 250 · Possibly Phrygian marble"],
 "3.h.11258":[11258,"A Goddess (Persephone)","Greek · about 20 BCE - 50 CE · Greek Island marble"],
 "3.h.11234":[11234,"Dancing Maenad Relief","Roman · about 50 BCE · Marble"],
 "3.h.29198000":[29198000,"Christmas palm","Southeast Asian · tender perennial · Palm tree"],
 "3.h.29195000":[29195000,"Baby's tears","European · tender perennial · Creeping herb"],
 "3.h.29197000":[29197000,"Lacy tree fern","Australian · tender perennial · Fern"],
 "3.h.29196000":[29196000,"English ivy","European · perennial · Evergreen vine"],
 "3.h.29226000":[29226000,"Jade","African · tender perennial · Flowering succulent"],
 "3.h.29227000":[29227000,"Zygo orchid","South American · tender perennial · Orchid"],
 "3.h.29228000":[29228000,"Amaryllis","American · tender perennial · Flowering bulb"],
 "3.h.29223000":[29223000,"Mum","East Asian · perennial · Flowering plant"],
 "3.h.29200000":[29200000,"Lady's slipper orchid","Asian · tender perennial · Orchid"],
 "4.h.13077":[13077,"Soap Box","Christian Eriksson · 1897 · Silver (gilded interior)"],
 "4.2.3":[12902,"Greybeard Jug","German, Frechen · early 17th century · Salt-glazed stoneware"],
 "4.1.17":[11928,"Mary I, Queen of England","Antonis Mor and Workshop · 1554 · Oil on oak panel"],
 "4.0.8":[10935,"Woman with a Rose","Anthony van Dyck · about 1635-1639 · Oil on canvas"],
 "4.2.15":[10975,"A Doctor of Law","Francisco de Zurbarán · about 1635 · Oil on canvas"],
 "4.2.10":[10958,"Thomas Howard, Earl of Arundel","Peter Paul Rubens · about 1629-1630 · Oil on canvas"],
 "4.0.4":[10955,"Self-Portrait, Age 23","Rembrandt van Rijn · 1629 · Oil on oak panel"],
 "5.1.3":[13178,"Chair (Sedia) Painted with Figures","Italian, Rome · 1725-1749 · Painted walnut"],
 "5.2.3":[11725,"The Circumcision","Cosmè Tura · about 1470-1479 · Oil on panel"],
 "5.1.11":[11720,"Hercules","Piero della Francesca · about 1470 · Tempera on plaster"],
 "5.h.11701":[11701,"Sofa Table","Elsie de Wolfe · early 20th century · Beech"],
 "5.3.17":[11697,"The Dormition and Assumption of the Virgin","Fra Angelico · 1424-1434 · Tempera with oil glazes and gold on panel"],
 "5.3.7":[10939,"Christ Disputing in the Temple","Giovanni di Paolo · about 1450-1459 · Tempera on canvas on a modern panel"],
 "5.1.4":[10789,"Virgin and Child with Saints","Simone Martini · about 1320 · Gold and tempera on panel"],
 "5.2.5":[10783,"The Virgin and Child with Infant Saint John the Baptist and Six Female Saints","Andrea Mantegna · about 1497-1500 · Tempera on panel transferred to canvas on masonite"],
 "5.1.7":[10755,"Seated Scribe","Gentile Bellini · 1479-1481 · Pen in brown ink with watercolor and gold on paper"],
 "5.0.10":[10932,"Saint Elizabeth of Hungary","Ambrogio Lorenzetti · 1319-1347 · Gold and tempera on panel"],
 "5.h.15370":[15370,"Mat Weights: Bears","Chinese · about 206 BCE - 9 CE · Bronze with traces of gilding"],
 "6.h.11436":[11436,"Stylobate Lion","Italian, Central or Southern Italy · about 1200 · Carrara marble"],
 "6.h.11431":[11431,"Retable with Scenes of the Passion","Joinville-Vignory Workshop · about 1425 · Limestone"],
 "6.h.10781":[10781,"The Virgin and Child Enthroned","Giovanni di Francia · 1472 · Tempera on lime plaster (transfered to linen)"],
 "6.h.13386":[13386,"Farnese Sarcophagus","Roman · about 225 · Marble"],
 "6.h.13434":[13434,"Fragment of a Cenotaph","Persian, Herat · about 1475 · Likely schist"],
 "7.3.6":[12899,"Virgin and Child over Saints","Simone Martini · about 1325 · Tempera and tooled gold on panel"],
 "7.3.7":[12894,"The Presentation of the Christ Child in the Temple","Giotto · about 1320 · Tempera on panel"],
 "7.h.12888":[12888,"Antiphonary","Giovan Battista Rosa · about 1600-1615 · Color, gilding, and ink on parchment"],
 "7.1.16":[12837,"Angel Gabriel","Italian, Venice · 19th century · Gilded copper alloy (with traces of green paint on the lilly)"],
 "7.1.2":[12804,"Tambour","French, Northern France · late 15th century - early 16th century · Carved wood"],
 "7.0.3":[10931,"Adam and Eve","Lucas Cranach the Elder · 16th century · Oil on panel"],
 "7.3.1":[10867,"Isabella Stewart Gardner","John Singer Sargent · 1888 · Oil on canvas"],
 "7.h.14831":[14831,"Bull-Headed Mace","Persian · 1785-1786 · Cast iron inlaid with gold and silver"],
 "8.0.13":[13014,"Mirror (Specchiera)","Italian, Venice · 1760-1780 · Painted and gilded wood with mirrored glass"],
 "8.h.12995":[12995,"Armchair (Poltrona a pozzetto)","Italian, Venice · about 1780 · Painted and varnished walnut"],
 "8.0.24":[12993,"Chateau and Garden Tapestry","Raphael de la Planche · 1625-1650 · Wool warp (9 yarns per cm); wool and silk wefts"],
 "8.h.13419":[13419,"Case (Inrō)","Japanese · late 19th century · Lacquered wood with gold, silver, and red hiramaki-e and takamaki-e with cutout gold foil on gold ground and coral, mother-of-pearl, and lead foil inlay; ivory netsuke and polished stone ojime"],
 "8.h.10725":[10725,"The Chariot of Venus","François Boucher · about 1750 · Oil on canvas"],
 "9.0.8":[12419,"Virgin and Child with an Angel","Sandro Botticelli · 1470-1474 · Tempera on panel"],
 "9.4.26":[12403,"Furnishing or Garment Fabric","Italian · 1475-1525 · Silk, cut voided velvet, shot and brocaded with gilt yarn"],
 "9.4.25":[12401,"Lamentation over the Dead Christ","Giovanni della Robbia · about 1515 · Glazed and polychromed terracotta"],
 "9.4.22":[12396,"A Young Lady of Fashion","Paolo Uccello · early 1460s · Oil on panel"],
 "9.0.6":[12421,"Fragment of an Oil Lamp","Syrian · mid 14th century · Enamel and gilding on glass"],
 "9.2.14":[10806,"Virgin and Child Enthroned with Saints","Giuliano da Rimini · 1307 · Tempera and gold on panel"],
 "10.h.11506":[11506,"Box","Indian, Lucknow · late 19th century · Silver, partly gilded"],
 "10.3.18":[11491,"Diana","Paul Manship · 1921 · Bronze"],
 "10.0.18":[10905,"Newport Canal, Shropshire","Sarah Wyman Whitman · about 1878 · Pastel on paper"],
 "10.1.7":[10850,"Towering Castles, Grand Canyon","Dodge MacKnight · 1914 · Watercolor on paper"],
 "10.1.17":[13482,"Maria de Acosta Sargent","Anna Coleman Ladd · 1915 · Bronze"],
 "11.h.14908":[14908,"Sacristy Bench (Panche da sacrestia)","Italian, Central Italy · early 17th century · Walnut"],
 "12.h.11789":[11789,"Guitar (Chitarra Battente)","Jacopo Mosca Cavelli · 1720-1729 · Wood inlaid with bone"],
 "12.1.4":[11776,"Tommaso Inghirami","Raphael · about 1510 · Oil on panel"],
 "12.1.1":[11774,"Lamentation Over the Dead Christ","Raphael · about 1503-1505 · Oil on poplar panel"],
 "12.3.10":[11745,"Virgin and Child","Francesco Pesellino · about 1453 - 1457 · Tempera on panel"],
 "12.1.14":[10986,"The Story of Lucretia","Sandro Botticelli · about 1500 · Tempera and oil on panel"],
 "12.2.4":[10961,"A Hero of Antiquity","Neroccio di Bartolommeo de'Landi · about 1500 · Tempera on panel"],
 "12.3.2":[10799,"The Annunciation","Piermatteo d'Amelia · about 1487 · Tempera on panel"],
 "12.1.9":[10801,"Saint George Slaying the Dragon","Carlo Crivelli · 1470 · Gold, silver and tempera on panel"],
 "13.h.11835":[11835,"Wall Hanging: Triumphal Arch","Indian, Bengal · mid 17th century · Silk chain-stitch embroidered on blue silk with cotton backing"],
 "13.h.11833":[11833,"Vinegar Tasters","Japanese · 1600-1699 · Two-panel screen (Byōbu): ink, mineral pigment, and gold on paper"],
 "14.h.10754":[10754,"Musicians","Giorgio Vasari · about 1545 · Fresco"],
 "14.h.11655":[11655,"The Battle of the River Uji","Kano Motonobu · 1667-1699 · Eight-panel screen (Byōbu): ink, mineral pigment, and gold on paper"],
 "15.h.12418":[12418,"Female Nude Seated on the Ground","Henri Matisse · 1908-1909 · Graphite on wove paper"],
 "15.h.12252":[12252,"Hand Prayer Wheel","Tibetan · 19th century · Silver, turquoise, wood, shell, cloth, paper, and copper"],
 "15.h.12155":[12155,"Vishnu","Cambodian, Angkor Wat · about 1200 · Bronze"],
 "15.1.12":[11918,"Decorating a Shrine","Francesca Alexander · 1865 · Oil on canvas"],
 "15.0.16":[10973,"Isabella Stewart Gardner in Venice","Anders Zorn · 1894 · Oil on canvas"],
 "15.0.13":[10946,"John Lowell Gardner, Jr.","Antonio Mancini · 1895 · Oil on canvas"],
 "15.h.10777":[10777,"Procession of Pope Sylvester I","Raphael · about 1516-1517 · Colored chalks on laid paper"],
 "15.h.10775":[10775,"Pietà","Michelangelo Buonarroti · 1540 · Black chalk on paper"],
 "15.h.10773":[10773,"The Meeting of Christ and John the Baptist","Filippino Lippi · about 1495 · Pen and brown ink over black chalk on antique laid paper"],
 "16.0.8":[11321,"Tomb Figure of a Knight","Spanish, Salamanca · about 1498-1500 · Alabaster"],
 "16.h.11315":[11315,"The Self-Mortification of Saint Benedict","Albrecht Dürer · about 1496 · White glass with silver stain, vitreous paint, and back-painting"],
 "17.0.13":[11346,"Tile","Iranian, Kashan · about 1215 · Ceramic with cobalt and luster glazes"],
 "17.0.14":[11345,"Tile","Turkish, Iznik · about 1575 · Glazed ceramic"],
 "17.h.11327":[11327,"Tiles from the Church of San Agustin, Atlixco, Puebla","Mexican, Atlixco · 17th century · Glazed terracotta"],
 "17.0.1":[13259,"El Jaleo","John Singer Sargent · 1882 · Oil on canvas"],
 "17.h.11360":[11360,"Two Elders of the Apocalypse","French, Pathenay · mid 12th century · Limestone"],
 "17.h.11359":[11359,"Christ Entering Jerusalem","French, Parthenay · mid 12th century · Limestone"],
 "18.1.8":[12960,"Saint Engracia","Bartolomé Bermejo · about 1474 · Oil on pine panel"],
 "18.1.1":[12928,"A Messenger from Harpagos Brings Cyrus a Letter Concealed in a Hare","Jan Moy · about 1535-1550 · Wool warp (6 yarns per cm); wool and silk wefts"],
 "18.0.8":[12926,"Abraham Receives Rebecca","Jan van Tiegen · 1550-1600 · Wool warp (6 yarns per cm); wool and silk wefts"],
 "18.h.13425":[13425,"Verbena Recta and Verbena Supina","Dioscorides · 1224 · Ink and watercolor on paper"],
 "18.h.13426":[13426,"The Candle-Clock","Badi' al-Zaman ibn al-Razzaz al-Jazari · 1354 · Gold and colors on paper"],
 "18.3.11":[14326,"Leaves from a Missal","Master of the Missal of Cardinal Bernardino de Carvajal · 1523-1527 · Ink, colors and gold on vellum"],
 "18.2.24":[10937,"Saint Michael Archangel","Pedro García de Benabarre · about 1470 · Tempera and gold on panel"],
 "18.0.9":[15838,"Set of Twelve Armchairs (Poltrone)","Italian, Northern Italy · mid 18th century · Walnut with poplar and pine"],
 "19.h.11863":[11863,"Hibiscus and Ducks","Chinese · about 1500 · Ink and color pigment on silk; mounted as a hanging scroll"],
 "19.h.11862":[11862,"Wild Geese","Yu Da of Shixi · 1459 (or 1519) · Ink and color on silk; mounted on a Japanese hanging scroll"],
 "20.h.12002":[12002,"Christ from a Deposition Group","Spanish, Catalonia · about 1150 · Polychromed and gilded walnut"],
 "21.3.17":[12391,"Carpet","Persian, Herat · 17th century · Wool pile on cotton foundation, 121 knots per square inch"],
 "21.1.1":[10978,"The Rape of Europa","Titian · 1559-1562 · Oil on canvas"],
 "21.1.2":[13361,"Garment Fabric","Charles Frederick Worth · about 1885-1891 · Silk: compound satin with supplementary wefts of silver"],
 "21.3.15":[16179,"Set of Seven Armchairs (Poltrone)","Antonio Landucci · about 1773 · Gilded and painted walnut"],
 "21.1.17":[12375,"Bindo Altoviti","Benvenuto Cellini · 1549 · Tin-bronze"],
 "21.1.14":[12372,"King Philip IV of Spain","Diego Velázquez · 1628-1629 · Oil on canvas"],
 "21.0.11":[12255,"Christ Carrying the Cross","Giovanni Bellini · about 1505-1510 · Oil and tempera on poplar panel"],
 "21.3.14":[12221,"Juana of Austria and a Young Girl","Sofonisba Anguissola · 1561-1562 · Oil on canvas"],
 "22.h.10910":[10910,"Pergola, Green Hill","Andreas Martin Andersen · about 1900 · Oil on canvas"],
 "22.h.35655":[35655,"Sword and Scabbard","Kinai Nanadai · early 19th century · Steel blade with shark skin handle, silk cord, and lacquer scabbard"],
 "22.h.17445":[17445,"Japanese Military Flag","Japanese · 20th century · Printed plain weave wool with machine stitching"],
 "22.h.13483":[13483,"Reaching Jaguar","Anna Hyatt Huntington · before 1918 · Cast bronze"],
 "22.h.19744":[19744,"Dagger and Sheath","Sudanese · 19th century · Steel dagger with crocodile skin and leather sheath"],
 "23.h.12188":[12188,"Leather Wall Panels","Italian, Netherlands, Italy, and France · 17th century - 18th century · Tooled and painted leather with silver gilding"],
 "23.ceiling":[12185,"The Coronation of Hebe","Paolo Veronese · 1580-1589 · Oil on canvas"],
 "23.1.18":[12144,"Morning Toilet","Anders Zorn · 1888 · Oil on canvas"],
 "23.0.14":[12093,"Seat from a Gig (Sedia per Calesse)","Italian, Venice · early 18th century · Painted and gilded walnut"],
 "23.3.13":[10940,"The Story of David and Bathsheba","Herri met de Bles · about 1535-1540 · Oil on panel"],
 "24.h.14857":[14857,"Set of Six Doors","Chinese · mid 19th century · Lacquer and gold on wood"],
 "24.h.14877":[14877,"Flower and Fruit Picker","Adrien Dubois de Laval · about 1910 · Maple and bamboo"],
 "25.h.11005":[11005,"Phoenix Mouth Organ (Ho Sho)","Japanese · before 1850 · Lacquered bamboo and wood, with gold decoration, silver"],
 "25.1.9":[11017,"Buddha Calling the Earth to Witness","Chinese · 1700-1915 · Painted and gilded copper"],
 "25.0.3":[10899,"Harmony in Blue and Silver: Trouville","James McNeill Whistler · 1865 · Oil on canvas"],
 "25.1.17":[10870,"Charles Martin Loeffler","John Singer Sargent · 1903 · Oil on canvas"],
 "25.1.15":[10819,"Lady in Yellow","Thomas Wilmer Dewing · 1888 · Oil on panel"],
 "25.1.2":[10736,"The Terrace, Saint-Tropez","Henri Matisse · 1904 · Oil on canvas"],
 "25.0.2":[10729,"Joséphine Gaujelin","Edgar Degas · 1867 · Oil on canvas"],
 "25.h.13304":[13304,"Vase","Chinese, Jingdezhen · 19th century · Glazed stoneware"]
};
for(const [k,[id]] of Object.entries(HIGHLIGHTS))OBJECT_PAGES[k]=String(id);
const LION_KEY='6.h.11436';
const ISG_EXTRAS={
 "2": [
  "2.h.11363"
 ],
 "3": [
  "3.h.11270",
  "3.h.11261",
  "3.h.11258",
  "3.h.11234",
  "3.h.29198000",
  "3.h.29195000",
  "3.h.29197000",
  "3.h.29196000",
  "3.h.29226000",
  "3.h.29227000",
  "3.h.29228000",
  "3.h.29223000",
  "3.h.29200000"
 ],
 "4": [
  "4.h.13077"
 ],
 "5": [
  "5.h.11701",
  "5.h.15370"
 ],
 "6": [
  "6.h.11436",
  "6.h.11431",
  "6.h.10781",
  "6.h.13386",
  "6.h.13434"
 ],
 "7": [
  "7.h.12888",
  "7.h.14831"
 ],
 "8": [
  "8.h.12995",
  "8.h.13419",
  "8.h.10725"
 ],
 "10": [
  "10.h.11506"
 ],
 "11": [
  "11.h.14908"
 ],
 "12": [
  "12.h.11789"
 ],
 "13": [
  "13.h.11835",
  "13.h.11833"
 ],
 "14": [
  "14.h.10754",
  "14.h.11655"
 ],
 "15": [
  "15.h.12418",
  "15.h.12252",
  "15.h.12155",
  "15.h.10777",
  "15.h.10775",
  "15.h.10773"
 ],
 "16": [
  "16.h.11315"
 ],
 "17": [
  "17.h.11327",
  "17.h.11360",
  "17.h.11359"
 ],
 "18": [
  "18.h.13425",
  "18.h.13426"
 ],
 "19": [
  "19.h.11863",
  "19.h.11862"
 ],
 "20": [
  "20.h.12002"
 ],
 "22": [
  "22.h.10910",
  "22.h.35655",
  "22.h.17445",
  "22.h.13483",
  "22.h.19744"
 ],
 "23": [
  "23.h.12188"
 ],
 "24": [
  "24.h.14857",
  "24.h.14877"
 ],
 "25": [
  "25.h.11005",
  "25.h.13304"
 ]
};


// Companion plates also seen in the virtual exhibitions. The museum has
// updated the English title of the two ducks on silk (P29w6).
Object.assign(PICTURES,{"6.h.10781":"Giovanni di Francia - The Virgin and Child Enthroned - P12w20 - Isabella Stewart Gardner Museum.jpg","8.h.10725":"François Boucher - The Chariot of Venus - Isabella Stewart Gardner museum.jpg","14.h.10754":"Giorgio Vasari - Musicians - P22e1 - Isabella Stewart Gardner Museum.jpg","15.h.10777":"Sedia-rafael.jpg","19.h.11863":"Chinese - Peonies and Ducks - P29w6 - Isabella Stewart Gardner Museum.jpg","22.h.10910":"Andreas Martin Andersen - Pergola, Green Hill - P33w15 - Isabella Stewart Gardner Museum.jpg"});
PLATES['19.h.11863']=PLATES['57.0.2'];PLATES['22.h.10910']=PLATES['54.0.2'];
const GUIDE_PHOTOS={
 "6.h.11436": "images/art/23/06/120788.jpg?h=022e453c",
 "6.h.11431": "images/art/23/06/011881.jpg?h=07298254",
 "6.h.10781": "images/art/23/06/115650.jpg?h=c53dafa0",
 "6.h.13386": "images/art/23/06/015750.jpg?h=4d7857f8",
 "6.h.13434": "images/art/23/06/011850.jpg?h=ec1d357a",
 "3.h.11270": "images/art/23/06/012275.jpg?h=415dab29",
 "3.h.11261": "images/art/23/06/120661.jpg?h=56d0ca2e",
 "3.h.11258": "images/art/23/06/120866.jpg?h=84c580c0",
 "3.h.11234": "images/art/25/08/140922_0.jpg?h=f388c836",
 "3.h.29198000": "images/art/25/01/LateSummerJewels_2024_Wade_057_0.jpg?h=d73728dc",
 "3.h.29195000": "images/art/25/01/SummerBlues_2024_Wade_445_0.jpg?h=56d0ca2e",
 "3.h.29197000": "images/art/25/01/Nasturtiums_2024_Wade_354_0.jpg?h=d73728dc",
 "3.h.29196000": "images/art/25/08/EnglishIvy_20250718_01_0.jpg?h=d73728dc",
 "3.h.29226000": "images/art/25/11/AHolidayGarden_2024_01470_0.jpg?h=d73728dc",
 "3.h.29227000": "images/art/25/11/Midwinter_2025_07514_0.jpg?h=d73728dc",
 "3.h.29228000": "images/art/25/11/AHolidayGarden_2024_01360_0.jpg?h=3e1dca1e",
 "3.h.29223000": "images/art/25/10/Chrysanthemums_2024_09689_0.jpg?h=d73728dc",
 "3.h.29200000": "images/art/25/10/Midwinter_2025_07459_0.jpg?h=56d0ca2e",
 "10.h.11506": "images/art/23/06/103674.jpg?h=519c4fe9",
 "10.3.18": "images/art/23/06/111649.jpg?h=d73728dc",
 "10.0.18": "images/art/23/06/104807.jpg?h=1e891b43",
 "10.1.7": "images/art/23/06/106181.jpg?h=b606d68e",
 "10.1.17": "images/art/23/06/111626.jpg?h=7751f3e6",
 "0.0.24": "images/art/23/06/115738.jpg?h=0bee9aa1",
 "0.3.23": "images/art/23/06/007698.jpg?h=93c0e6f8",
 "0.0.19": "images/art/23/06/009419.jpg?h=74c6825a",
 "0.0.3": "images/art/23/06/008997.jpg?h=00716b5b",
 "0.3.1": "images/art/23/06/009389.jpg?h=b3f25743",
 "0.0.17": "images/art/24/10/140047_0.jpg?h=21a60c32",
 "0.2.13": "images/art/23/06/008963.jpg?h=c8960964",
 "0.0.13": "images/art/23/06/007642.jpg?h=28e15494",
 "0.2.3": "images/art/23/06/135732.jpg?h=1dda0c90",
 "1.0.22": "images/art/23/06/010423_9.jpg?h=74c6825a",
 "1.0.26": "images/art/23/06/122427.jpg?h=5a621e4e",
 "2.0.12": "images/art/23/06/012840.jpg?h=8738eb95",
 "2.0.1": "images/art/23/06/011875.jpg?h=593e39aa",
 "2.h.11363": "images/art/23/06/127710.jpg?h=f916c56e",
 "4.h.13077": "images/art/23/06/009747.jpg?h=0e20087c",
 "4.2.3": "images/art/23/06/104334.jpg?h=7751f3e6",
 "4.1.17": "images/art/23/06/012188.jpg?h=4c853aeb",
 "4.0.8": "images/art/23/06/007561.jpg?h=6ef80cfa",
 "4.2.15": "images/art/23/06/007569.jpg?h=0346e17c",
 "4.2.10": "images/art/23/06/007770.jpg?h=590bef70",
 "4.0.4": "images/art/23/06/007557.jpg?h=f5140dbb",
 "5.1.3": "images/art/23/06/120741.jpg?h=cb69c7db",
 "5.2.3": "images/art/23/06/107696.jpg?h=aaa04809",
 "5.1.11": "images/art/23/06/015111.jpg?h=34ca8151",
 "5.h.11701": "images/art/23/06/120716.jpg?h=9e2eef91",
 "5.3.17": "images/art/23/06/015226.jpg?h=f5bbf55c",
 "5.3.7": "images/art/23/06/007741.jpg?h=86326cf8",
 "5.1.4": "images/art/23/06/007471.jpg?h=c632743c",
 "5.2.5": "images/art/23/06/007732.jpg?h=aa663691",
 "5.1.7": "images/art/23/06/007486.jpg?h=05bac7a8",
 "5.0.10": "images/art/23/06/104151.jpg?h=a18fc8e6",
 "5.h.15370": "images/art/23/06/014151.jpg?h=2e5cdddf",
 "7.3.6": "images/art/23/06/011494.jpg?h=b14d3371",
 "7.3.7": "images/art/23/06/012209.jpg?h=a06e4137",
 "7.h.12888": "images/art/23/06/010500.jpg?h=def8f538",
 "7.1.16": "images/art/23/06/130270.jpg?h=28cd79d1",
 "7.1.2": "images/art/23/06/122803.jpg?h=f7b26922",
 "7.0.3": "images/art/23/06/135659.jpg?h=68fe2dd8",
 "7.3.1": "images/art/23/06/007575.jpg?h=04682e7b",
 "7.h.14831": "images/art/23/06/111167.jpg?h=93d38874",
 "8.0.13": "images/art/23/06/117876.jpg?h=d73728dc",
 "8.h.12995": "images/art/23/06/117834.jpg?h=5a621e4e",
 "8.0.24": "images/art/23/06/015604.jpg?h=45c9dfed",
 "8.h.13419": "images/art/23/06/113052.jpg?h=85dd07f3",
 "8.h.10725": "images/art/23/06/010044.jpg?h=0f1c7939",
 "9.0.8": "images/art/24/06/136714_0.jpg?h=49bcc606",
 "9.4.26": "images/art/23/06/106499.jpg?h=6464a913",
 "9.4.25": "images/art/23/06/126795.jpg?h=b420f3f8",
 "9.4.22": "images/art/23/06/127026.jpg?h=c95f71e2",
 "9.0.6": "images/art/25/05/140605_0.jpg?h=56d0ca2e",
 "9.2.14": "images/art/23/06/012265.jpg?h=a708c3d5",
 "11.h.14908": "images/art/23/06/118079.jpg?h=6328b48a",
 "12.h.11789": "images/art/23/06/134575.jpg?h=b9cd3fa2",
 "12.1.4": "images/art/23/06/007749.jpg?h=5a1d662a",
 "12.1.1": "images/art/23/06/007502.jpg?h=57e3d33b",
 "12.3.10": "images/art/23/06/015104.jpg?h=96c5e86b",
 "12.1.14": "images/art/23/06/007516.jpg?h=13250db1",
 "12.2.4": "images/art/23/06/012039.jpg?h=a9c19c3b",
 "12.3.2": "images/art/23/06/012040.jpg?h=ec965d14",
 "12.1.9": "images/art/23/06/007510.jpg?h=58f614b9",
 "13.h.11835": "images/art/23/06/136085.jpg?h=fc39b1e7",
 "13.h.11833": "images/art/24/06/137857_0.jpg?h=b5e0a458",
 "14.h.10754": "images/art/23/06/016206.jpg?h=b212ed59",
 "14.h.11655": "images/art/26/08/135223_0.jpg?h=a0221615",
 "15.h.12418": "images/art/23/06/126419.jpg?h=b1c0ab0d",
 "15.h.12252": "images/art/23/06/011743.jpg?h=148718e5",
 "15.h.12155": "images/art/23/06/013955.jpg?h=96d1804c",
 "15.1.12": "images/art/23/06/015557.jpg?h=4ac34487",
 "15.0.16": "images/art/23/06/007526.jpg?h=3be55cdc",
 "15.0.13": "images/art/23/06/007521.jpg?h=74591870",
 "15.h.10777": "images/art/23/06/007627.jpg?h=5d94663d",
 "15.h.10775": "images/art/23/06/009151.jpg?h=65328de9",
 "15.h.10773": "images/art/23/06/128483.jpg?h=16f197f3",
 "16.0.8": "images/art/23/06/112990.jpg?h=4e918e05",
 "16.h.11315": "images/art/23/06/C6e13_c2_001.jpg?h=76cfca40",
 "17.0.13": "images/art/23/06/117085.jpg?h=8ff814de",
 "17.0.14": "images/art/23/06/126447.jpg?h=286a28f3",
 "17.h.11327": "images/art/23/06/108255.jpg?h=11b4ed1c",
 "17.0.1": "images/art/23/06/009544.jpg?h=7e74fac4",
 "17.h.11360": "images/art/23/06/011869.jpg?h=95db2d38",
 "17.h.11359": "images/art/23/06/011867.jpg?h=efb66b7d",
 "18.1.8": "images/art/23/06/010061.jpg?h=b6d25176",
 "18.1.1": "images/art/23/06/012849.jpg?h=79483ece",
 "18.0.8": "images/art/23/06/007784.jpg?h=f79df368",
 "18.h.13425": "images/art/23/06/P19w53_c9_001.jpg?h=4ac34487",
 "18.h.13426": "images/art/23/06/015559.jpg?h=3e1dca1e",
 "18.3.11": "images/art/23/06/120797.jpg?h=acaf9e46",
 "18.2.24": "images/art/23/06/012212.jpg?h=fd41dfff",
 "18.0.9": "images/art/23/06/117893.jpg?h=cb69c7db",
 "19.h.11863": "images/art/25/04/140516_0.jpg?h=044edd40",
 "19.h.11862": "images/art/25/04/140511_0.jpg?h=2df4f2c9",
 "20.h.12002": "images/art/26/06/143070_0.jpg?h=d73728dc",
 "21.3.17": "images/art/23/06/126027.jpg?h=acce2406",
 "21.1.1": "images/art/23/06/113147.jpg?h=6fdff2bc",
 "21.1.2": "images/art/23/06/128397.jpg?h=4d02de77",
 "21.3.15": "images/art/23/06/117991.jpg?h=5a621e4e",
 "21.1.17": "images/art/23/06/120678.jpg?h=398e14a1",
 "21.1.14": "images/art/23/06/127678.jpg?h=97bb8786",
 "21.0.11": "images/art/23/06/115695.jpg?h=df38a2f6",
 "21.3.14": "images/art/23/06/115698.jpg?h=beaf8365",
 "22.h.10910": "images/art/23/06/068228.jpg?h=7cdea8da",
 "22.h.35655": "images/art/23/06/113170.jpg?h=8525e3fe",
 "22.h.17445": "images/art/23/06/106266.jpg?h=783e087a",
 "22.h.13483": "images/art/23/06/111688.jpg?h=5cd01989",
 "22.h.19744": "images/art/23/06/018394.jpg?h=695f6e6a",
 "23.h.12188": "images/art/23/06/135133.jpg?h=05ee7ac3",
 "23.ceiling": "images/art/23/06/012197.jpg?h=07130208",
 "23.1.18": "images/art/23/06/127020.jpg?h=dfd6120b",
 "23.0.14": "images/art/23/06/117958.jpg?h=5a621e4e",
 "23.3.13": "images/art/23/06/015102.jpg?h=f79df368",
 "24.h.14857": "images/art/23/06/013260.jpg?h=6c28b340",
 "24.h.14877": "images/art/23/06/014508.jpg?h=342e9b85",
 "25.h.11005": "images/art/23/06/U1n2_001.jpg?h=9bd6a1f6",
 "25.1.9": "images/art/24/06/137858_0.jpg?h=5a621e4e",
 "25.0.3": "images/art/23/06/009356.jpg?h=aecdb15b",
 "25.1.17": "images/art/23/06/009806.jpg?h=3e1dca1e",
 "25.1.15": "images/art/23/06/009379.jpg?h=e54bf336",
 "25.1.2": "images/art/23/06/009402.jpg?h=c909f43f",
 "25.0.2": "images/art/23/06/009348.jpg?h=508646dc",
 "25.h.13304": "images/art/24/06/138499_0.jpg?h=d73728dc"
};


// The workshop uses object types and media in the wall keys. Dimensions and
// decorative details are approximations. Named studies have their own builders.
function collectionWorkshop({T,mat,local,put,box,sphere,cyl,rod,arc,line,edge,donut,shape,plinth,shadow,cone,ring,ball,disc,plane,stone,linen,timber,ivory,white,oak,wood,iron,brass,bronze,green,gilt,umber,sand,dark,red,royal,drape,amber,glass,lamp}){
 const {sin,cos,PI,min,max,abs,pow}=Math,tau=2*PI,each=[-1,1],V=(...p)=>new T.Vector3(...p);
 const marble=mat(0xd4cdc0,{map:stone,bumpMap:stone,bumpScale:.0027,roughness:.69}),
  silver=mat(0xd5d3c4,{metalness:.53,roughness:.26}),celadon=mat(0x6c9587,{roughness:.21}),
  cream=mat(0xf2e7d4,{roughness:.195}),blue=mat(0x28406b,{roughness:.27}),
  clay=mat(0xad5b3e,{roughness:.84}),black=mat(0x211e1b,{roughness:.55}),jade=mat(0x397469,{roughness:.27}),
  satin=[0x792131,0x2d4b52,0x896039,0xab6139,0x687849].map(c=>mat(c,{map:linen,roughness:.85})),
  bead=new T.TorusGeometry(1,.036,6,40),round=new T.SphereGeometry(1,26,18),roundPost=new T.CylinderGeometry(1,1,1,36);
 const bob=(x,y,z,sx,sy,sz,m,rz=0,rx=0,ry=0)=>put(round,m,x,y,z,sx,sy,sz,rx,ry,rz);
 const band=(x,y,z,r,m,f=1)=>put(bead,m,x,y,z,r,r*f,r,PI/2);
 const medallion=(x,y,z,r,m)=>put(bead,m,x,y,z,r,r,r);
 const spindle=(x,y,z,r,h,m)=>put(roundPost,m,x,y,z,r,h,r);
 const latheCache=new Map();
 function turned(points,x,y,z,r,h,m,rx=0,rz=0){
  const key=JSON.stringify(points);
  if(!latheCache.has(key))latheCache.set(key,new T.LatheGeometry(points.map(([a,b])=>new T.Vector2(a,b)),36));
  put(latheCache.get(key),m,x,y,z,r,h,r,rx,0,rz)
 }
 const material=(notes,base)=>/silver|sheffield|pewter/i.test(notes)?silver:/gilded bronze|gilt bronze|ormolu|gold/i.test(notes)?gilt:/bronze|copper/i.test(notes)?bronze:/brass|latten/i.test(notes)?brass:/iron/i.test(notes)?iron:/terre?\s*cotta|red clay/i.test(notes)?clay:/marble|stone|limestone|alabaster/i.test(notes)?marble:/celadon|jade/i.test(notes)?celadon:/porcelain|maiolica|faience/i.test(notes)?cream:/green glass/i.test(notes)?jade:/glass|crystal/i.test(notes)?silver:/walnut|oak|wood/i.test(notes)?oak:base;
 // Sweep an elliptical section through a smooth set of control points. The
 // frame is parallel transported to keep ridges continuous around the bend.
 function sweep(knots,m,axis=[0,0,1],steps=4,n=12,carve=null){
  const pts=[],uv=[],idx=[],colors=[];
  const spline=new T.CatmullRomCurve3(knots.map(p=>V(...p.slice(0,3))),false,'catmullrom',.38);
  const radius=new T.CatmullRomCurve3(knots.map(p=>V(p[3],p[4]??p[3],0)),false,'catmullrom',.38);
  let v=V(...axis);const count=steps*(knots.length-1);
  for(let i=0;i<=count;i++){
   const t=i/count,c=spline.getPoint(t),d=spline.getTangent(t),r=radius.getPoint(t);
   let u=v.clone().cross(d);
   if(u.lengthSq()<.0001)u=V(0,1,0).cross(d);
   u.normalize();v=d.clone().cross(u).normalize();
   for(let j=0;j<=n;j++){
    const a=tau*j/n,p=c.clone().addScaledVector(u,cos(a)*max(.0001,r.x)).addScaledVector(v,sin(a)*max(.0001,r.y));
    if(carve)carve(p,t,a,colors);
    pts.push(...p.toArray());uv.push(t,j/n);
    const k=i*(n+1)+j;
    if(i<count&&j<n)idx.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  if(colors.length)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const normal=g.attributes.normal;
  for(let i=0;i<=count;i++){
   const a=i*(n+1),v=V().fromBufferAttribute(normal,a).add(V().fromBufferAttribute(normal,a+n)).normalize();
   normal.setXYZ(a,v.x,v.y,v.z);normal.setXYZ(a+n,v.x,v.y,v.z)
  }
  put(g,m,0,0,0,1,1,1)
 }
 const foot=[[0,0],[.82,0],[1,.015],[1,.058],[.78,.065],[.72,.09],[.64,.1],[.38,.18],[.32,.32],[.48,.36],[.5,.415],[.36,.45],[.24,.53],[.34,.59],[.25,.63],[.22,.86],[.46,.9],[.51,.93],[.41,.976],[.57,1],[0,1]];

 // Stylobate Lion, c.1200, 11436. The room photograph shows the right-facing
 // profile. The reverse, captive and hidden surfaces are interpretive.
 const cut=mat(0x625443,{roughness:.94}),pit=mat(0x342e27,{roughness:.99}),
  worn=mat(0xb1a493,{map:stone,bumpMap:stone,bumpScale:.0034,roughness:.92}),
  ridges=mat(0xdfd6c7,{map:stone,bumpMap:stone,bumpScale:.0032,roughness:.85}),
  lionStone=mat(0xf4ede0,{map:stone,bumpMap:stone,bumpScale:.004,vertexColors:true,roughness:.85});
 function lion(){
  // Keep the edges irregular. Drilled channels carry a darker occlusion tint.
  function weather(p,t,a,colors){
   const w=sin(66*p.x+17*p.z+5*sin(31*p.y))*sin(41*p.z+59*p.y);
   const k=.86+.034*w+.041*sin(27*p.x+15*p.z)+.04*sin(133*p.z+202*p.y);
   p.x+=.0017*w;p.y+=.0024*w;p.z+=.0012*w;
   const s=k*min(1,.414+p.y*1.13);colors.push(s,s*.961,s*.927)
  }
  const form=(pts,div=6,n=32)=>sweep(pts,lionStone,[0,0,1],div,n,weather);
  const roll=(pts,m=ridges,r=.012)=>sweep(pts.map((p,i)=>[...p,i===0||i===pts.length-1?r*.09:r]),m,[0,0,1],4,8);
  box(0,.037,0,1.745,.074,.657,worn);
  box(0,.081,0,1.705,.035,.617,marble);
  // Captive between the paws. Narrow drapery folds and a raised forearm.
  form([[-.613,.221,0,.01],[-.485,.194,0,.086,.093],[-.248,.19,0,.073,.123],[.031,.225,0,.128,.144],[.233,.224,0,.101,.125],[.369,.196,0,.11,.148],[.552,.191,0,.008]],4,22);
  for(const s of each){
   bob(.533,.197,s*.075,.109,.097,.067,marble,-.3);
   bob(.573,.21,s*.126,.051,.038,.042,ridges);
   bob(.614,.212,s*.115,.025,.023,.015,worn);
   for(let i=-2;i<=2;i++)sphere(.483+i*.019,.247,s*.126,.018,.031,.032,worn,.33*i);
   roll([[.117,.178,s*.138],[.211,.204,s*.183],[.293,.175,s*.197],[.454,.151,s*.172],[.499,.184,s*.157]],worn,.035);
   for(let i=0;i<6;i++)roll([[-.255+i*.054,.14,s*.118],[-.226+i*.054,.215,s*.142],[-.202+i*.054,.292,s*.131]],worn,.009)
  }
  // Broad load-bearing back and haunches.
  form([[-.85,.451,0,.002],[-.806,.48,0,.156,.182],[-.658,.509,0,.232,.25],[-.435,.533,0,.217,.242],[-.172,.53,0,.208,.236],[.121,.49,0,.266,.246],[.331,.482,0,.281,.229],[.51,.479,0,.162,.114],[.56,.52,0,.012]],10,52);
  for(const s of each){
   form([[-.75,.603,s*.163,.009],[-.694,.471,s*.189,.123,.083],[-.731,.268,s*.206,.082,.061],[-.756,.171,s*.201,.069,.071],[-.642,.141,s*.202,.057,.085],[-.522,.145,s*.207,.005]],6,24);
   form([[.106,.56,s*.14,.008],[.158,.392,s*.184,.115,.091],[.204,.218,s*.215,.102,.069],[.376,.192,s*.222,.083,.065],[.543,.162,s*.229,.062,.068],[.647,.193,s*.213,.084,.084],[.77,.15,s*.211,.004]],6,24);
   for(let i=0;i<4;i++){
    const z=s*(.145+i*.044);
    bob(.705,.161,z,.083,.054,.027,ridges,.171);
    bob(-.585,.138,z,.064,.038,.026,marble);
    sphere(.762,.148,z,.026,.024,.017,worn)
   }
   // Tail laid against the haunch, with splits in the stone running below it.
   roll([[-.82,.574,s*.06],[-.715,.686,s*.149],[-.573,.701,s*.195],[-.505,.642,s*.224],[-.494,.49,s*.248],[-.509,.361,s*.193],[-.489,.281,s*.123]],marble,.034);
   for(let i=0;i<8;i++){
    const x=-.486+.065*i,z=s*.236,t=.54+.081*cos(i*4.53);
    line([[x-.051,t+.07,z*.93],[x-.027,t+.028,z],[x,t+.021,z],[x+.052,t-.059,z*.98]],.0027,worn)
   }
  }
  // Four stepped collars below the column. The shaft continues in the room.
  for(const [y,r,h,m] of [[.733,.293,.084,worn],[.792,.277,.043,ridges],[.824,.245,.031,marble],[.856,.219,.06,worn],[.894,.228,.024,ridges],[.939,.194,.069,marble]])
   spindle(-.203,y,0,r,h,m);
  form([[.113,.492,0,.028],[.253,.545,0,.249,.258],[.401,.618,0,.287,.277],[.502,.693,0,.209,.235],[.585,.751,0,.103,.14],[.61,.78,0,.02]],7,36);
  form([[.332,.744,0,.02],[.406,.747,0,.178,.21],[.542,.75,0,.215,.245],[.661,.731,0,.202,.207],[.777,.685,0,.131,.165],[.896,.661,0,.086,.127],[.945,.637,0,.001]],8,40);
  // Cavernous mouth, split lower jaw and carved muzzle.
  bob(.79,.547,0,.162,.064,.132,pit,-.14);
  form([[.47,.532,0,.003],[.561,.498,0,.097,.136],[.695,.446,0,.055,.159],[.819,.45,0,.048,.13],[.906,.487,0,.004]],6,30);
  bob(.815,.48,0,.078,.025,.087,worn,.146);
  bob(.879,.682,0,.081,.06,.093,marble,-.291);
  for(const s of each){
   bob(.818,.643,s*.088,.117,.079,.086,marble,-.118);
   bob(.906,.671,s*.069,.024,.017,.029,cut,.568);
   bob(.718,.555,s*.131,.04,.025,.024,worn,-.482);
   bob(.841,.499,s*.086,.021,.026,.024,worn);
   for(let i=0;i<5;i++)sphere(.69+i*.039,.452+.01*cos(i*1.2),s*(.158-i*.006),.009,.011,.009,cut);
   for(let i=0;i<3;i++)for(let j=0;j<3;j++)sphere(.763+i*.037,.617+.018*j,s*(.151+.012*sin(i)+j*.003),.005,.005,.006,cut);
   // Orbital ridges curled around arched, incised lids.
   bob(.643,.777,s*.206,.078,.057,.028,worn,-.24);
   bob(.647,.775,s*.225,.048,.029,.021,cut,-.258);
   bob(.648,.774,s*.231,.032,.023,.024,marble);
   bob(.659,.769,s*.25,.013,.014,.008,pit);
   roll([[.549,.756,s*.219],[.598,.821,s*.228],[.649,.833,s*.221],[.701,.806,s*.194],[.755,.736,s*.17],[.844,.715,s*.128]],ridges,.025);
   roll([[.542,.744,s*.221],[.596,.751,s*.233],[.641,.743,s*.229],[.69,.725,s*.212],[.739,.686,s*.176]],ridges,.013);
   roll([[.579,.765,s*.228],[.621,.803,s*.24],[.651,.803,s*.241],[.687,.77,s*.223],[.704,.76,s*.213]],marble,.009);
   bob(.422,.851,s*.214,.085,.094,.032,marble,.487);
   bob(.424,.846,s*.239,.053,.053,.018,cut,.487);
   bob(.417,.838,s*.251,.035,.033,.013,worn,.487);
   // Stepped curls across the neck. Each ridge has its own drilled channel.
   for(let j=0;j<3;j++)for(let i=0;i<9;i++){
    const t=i/8,x=.024+.313*t+.102*j,y=.621+.21*t-.115*j;
    const z=s*(.233+.043*sin(PI*t)-.018*j);
    const pts=[[x+.055,y+.128,z*.66],[x+.001,y+.046,z*.98],[x,y-.011,z],[x+.057,y-.103,z*.983],[x+.121,y-.149,z*.86]];
    roll(pts,worn,.034);
    const groove=pts.map(([u,v,q])=>[u+.007,v-.008,q+s*.028]);
    roll(groove,cut,.006);
    roll(pts.map(([u,v,q])=>[u-.011,v+.006,q+s*.024]),ridges,.012);
    for(let d of [1,3])bob(...groove[d],.008,.011,.009,cut,-.477)
   }
   for(let i=0;i<4;i++)roll([[.477,.707-i*.033,s*.242],[.516,.628-i*.033,s*.25],[.588,.608-i*.031,s*.211],[.668,.6-i*.031,s*.15]],marble,.012)
  }
 }


 function vessels(t,notes,w,m,seed){
  const floor=/^floor|torchère/i.test(t),stand=floor?0:.825;
  if(!floor)plinth(0,0,.82,min(.288,w*.43),oak);
  const finish=/gilt|gold|brass|lacquer/i.test(notes)?gilt:/silver/i.test(notes)?silver:/iron|pewter|bronze/i.test(notes)?bronze:blue;
  const r=min(.23,.39*w);
  local(0,stand,0,0,()=>{
   if(/box|casket/i.test(t)){
    const a=w*.78,b=.282;
    box(0,.114,0,a,.218,b,m);
    box(0,.23,0,a+.014,.028,b+.014,m);
    box(0,.251,0,a*.94,.024,b*.947,m);
    edge(0,.113,b*.5,a*.931,.177,.013,.012,brass);
    for(const s of each){
     box(a*.36*s,.144,.001,.017,.248,b+.023,brass);
     for(let j=0;j<4;j++)sphere(a*.36*s,.051+.056*j,.159,.006,.006,.004,gilt)
    }
    box(0,.164,.154,.061,.079,.01,brass);
    sphere(0,.18,.162,.009,.014,.003,black);box(0,.159,.163,.009,.027,.006,black);
    arc(0,.262,0,.054,.039,0,PI,brass,.007);return
   }
   if(/lantern|lamp|chandelier/i.test(t)){
    const gourd=/gourd/i.test(t),arms=/chandelier|temple/i.test(t);
    turned(gourd?[[0,0],[.55,0],[.8,.085],[1,.22],[.98,.36],[.84,.44],[.51,.59],[.64,.7],[.64,.79],[.46,.89],[.22,.94],[.23,1],[0,1]]:[[0,0],[.41,.07],[.78,.15],[.88,.29],[.79,.67],[.96,.74],[.49,.85],[.16,.89],[.18,1],[0,1]],0,0,0,r*.82,.508,arms?bronze:lamp);
    for(let i=0;i<8;i++)local(0,0,0,tau*i/8,()=>{
     if(arms){
      line([[0,.108,0],[r*.71,.07,0],[r,.182,0],[r*1.12,.173,0],[r*1.12,.235,0]],.011,m);
      cyl(r*1.12,.245,0,.039,.018,brass);spindle(r*1.12,.318,0,.014,.139,white)
     }else{
      const points=gourd?[[.55,0],[.8,.085],[1,.22],[.98,.36],[.84,.44],[.51,.59],[.64,.7],[.64,.79],[.46,.89],[.22,.94]]:[[.41,.07],[.8,.15],[.9,.29],[.81,.67],[.99,.74],[.49,.85],[.16,.92]];
      line(points.map(([x,y])=>[r*x*.826,.508*y,0]),.007,m)
     }
    });
    if(gourd){
     rod([-.086,.098,.147],[.011,.204,.153],.011,bronze);
     rod([.011,.204,.153],[.046,.323,.137],.007,bronze);
     sphere(.046,.325,.137,.022,.013,.008,bronze);
     for(const s of each)line([[.029,.257,.142],[.032+s*.068,.304,.145],[.025+s*.043,.249,.154]],.004,iron)
    }
    spindle(0,.014,0,.084,.031,m);spindle(0,.497,0,.058,.026,m);arc(0,.508,0,.074,.102,0,PI,m,.008);return
   }
   if(/candl|candel|torchère/i.test(t)){
    const branches=/candel/i.test(t),count=/pair|two|candlesticks/i.test(t)?2:1;
    for(let i=0;i<count;i++)local((i-(count-1)*.5)*w*.4,0,0,0,()=>{
     const a=floor?1.057:.42;
     turned(foot,0,0,0,.134,a,m);
     for(let j=0;j<(branches?5:1);j++)local(0,a,0,tau*j/4,()=>{
      const x=j?.192:0,y=j?-.09:0;
      if(j)line([[0,-.14,0],[.08,-.21,0],[.135,-.223,0],[.171,-.2,0],[x,-.157,0],[x,y,0]],.012,m);
      spindle(x,y,0,.06,.015,m);band(x,y+.009,0,.059,gilt);
      spindle(x,y+.034,0,.027,.061,m);spindle(x,y+.141,0,.018,.17,white);
      cyl(x,y+.235,0,.003,.018,dark)
     })
    },count===2?.718:1);
    return
   }
   if(/plate|dish|tray|basin|stoup/i.test(t)){
    const count=/three/i.test(t)?3:/two/i.test(t)?2:1;
    for(let i=0;i<count;i++)local((i-(count-1)*.5)*w/count,0,0,0,()=>{
     local(0,r,0,0,()=>{
      turned([[0,0],[.59,0],[.64,.04],[.62,.105],[.77,.34],[1,.48],[1,.56],[.77,.413],[.59,.18],[0,.18]],0,0,0,r,r*.53,m);
      for(const [a,y] of [[.55,.186],[.698,.353],[.96,.549]])band(0,y*r*.53,0,a*r,finish);
      for(let j=0;j<24;j++)local(0,0,0,tau*j/24,()=>{
       sphere(.826*r,.235*r,0,r*.081,.012*r,.038*r,j%3?finish:brass,0,0,.49)
      });
      if(/grape/i.test(t)){
       for(let i=0;i<4;i++)for(let j=0;j<4-i;j++)sphere((j-(3-i)*.5)*.132*r,.106*r,(i-1)*.125*r,r*.064,.006,r*.066,finish)
      }
     },1,1.39);
     for(let a of each)rod([a*r*.33,0,r*.22],[a*r*.37,r*.41,-r*.11],.009,brass)
    },1/count);return
   }
   if(/egg|float/i.test(t)){
    turned(foot,0,0,0,.103,.186,brass);
    bob(0,.306,0,.128,.15,.128,/float/i.test(t)?jade:cream);
    for(let i=0;i<8;i++)put(bead,brass,0,.306,0,.128,.151,.128,0,PI*i/8);
    band(0,.31,0,.131,brass);return
   }
   const narrow=/flask|decanter|bottle/i.test(t),open=/bowl|burner|pot|basket|brazier/i.test(t),cup=/chalice|cup/i.test(t),lidded=/cinerary|cinerarium|burner/i.test(t),jar=/jar|pine cone|cinerary/i.test(t);
   const h=open?.262:cup?.394:narrow?.55:jar?.538:.49;
   const shell=narrow?[[0,0],[.55,0],[.59,.06],[.58,.13],[.82,.33],[.78,.432],[.35,.56],[.216,.65],[.196,.924],[.31,.98]]:open?[[0,0],[.364,0],[.44,.09],[.4,.18],[.66,.293],[.84,.48],[.947,.69],[1,.98]]:cup?[[0,0],[.68,.015],[.59,.068],[.25,.12],[.114,.255],[.229,.315],[.108,.408],[.14,.496],[.49,.595],[.62,.727],[.66,.98]]:jar?[[0,0],[.52,0],[.618,.052],[.648,.142],[.862,.36],[.964,.584],[.968,.71],[.842,.835],[.584,.922],[.614,.98]]:[[0,0],[.568,0],[.617,.061],[.462,.131],[.495,.22],[.764,.321],[.92,.481],[.928,.585],[.818,.664],[.494,.736],[.397,.817],[.429,.898],[.674,.98]];
   const lip=shell.at(-1)[0],glaze=/green/i.test(t)?jade:/lacquer/i.test(notes)?black:m;
   turned([...shell,[lip,1],[lip-.047,1],[lip-.06,.937],[lip*.68,.741],[0,.712]],0,0,0,r,h,glaze);
   band(0,h*.992,0,r*lip,finish);band(0,.028,0,r*shell[2][0],finish);
   if(!cup&&!open&&!narrow){
    for(const [a,y] of (jar?[[.95,.54],[.97,.589],[.94,.744]]:[[.922,.482],[.935,.558],[.825,.663]]))band(0,y*h,0,r*a,finish);
    const n=10+2*(seed%4);
    for(let i=0;i<n;i++)local(0,0,0,i*tau/n,()=>{
     const a=jar?.895:.812;
     sphere(a*r,h*(jar?.415:.367),0,r*.052,.062,r*.081,finish,-.38);
     sphere((jar?.963:.934)*r,h*(jar?.668:.522),0,.013,.013,.014,gilt)
    })
   }
   if(lidded){
    turned([[0,0],[1,.01],[1,.17],[.841,.21],[.697,.577],[.231,.71],[.25,1],[0,1]],0,h,0,lip*r*1.05,.094,glaze);
    bob(0,h+.1,0,.031,.029,.031,finish)
   }
   if(/basket/i.test(t))arc(0,h,0,r,.219,0,PI,brass,.015);
   if(/pitcher|ewer|jug|tankard|handles|griffin/i.test(t)){
    for(let s of (/handles|griffin/i.test(t)?each:[-1])){
     arc(s*.61*r,h*.688,0,r*.565,h*.234,s<0?PI/2:-PI/2,s<0?1.5*PI:PI/2,glaze,.021,12);
     if(/fish|elephant|griffin/i.test(t)){
      bob(s*r*.746,h*.915,0,.054,.041,.04,glaze,s*.4);
      for(const v of each)sphere(s*r*.779,h*.929,.036*v,.009,.009,.005,gilt);
      for(const v of each)sphere(s*r*.99,h*.526,.018*v,.016,.069,.03,glaze,s*.693,v*.408)
     }
    }
    if(/pitcher|ewer|jug/i.test(t))sweep([[.08,.324,0,.045],[.15,.382,0,.046],[.186,.47,0,.023],[.226,.49,0,.026],[.232,.489,0,0]],glaze)
   }
  })
 }







 function draw(k,e,type,w,h){
  const t=e[1],notes=e[3]||'',seed=[...k].reduce((u,c)=>(Math.imul(u,31)+c.charCodeAt(0))>>>0,2);
  const m=material(notes,/porcelain|plate|jug|pot|bowl|dish|vase/i.test(t)?cream:/lamp|candl|torchère/i.test(t)?brass:ivory);
  if(type==='vessel'){vessels(t,notes,w,m,seed);return true}
  return false
 }
 return {draw,lion,marble}
}
