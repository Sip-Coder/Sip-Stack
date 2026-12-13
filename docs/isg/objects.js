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

const LOOK_CLOSER={
 "6.h.11436": "Look for the holes left by a drill along the muzzle and between the locks of the mane.",
 "6.h.11431": "Start at the central Crucifixion. Compare the carved strands of hair with the crisp folds of clothing.",
 "6.h.10781": "Mary raises both hands in prayer as the child reclines before her.",
 "6.h.13386": "Follow the dancers along the marble frieze. Where does one gesture lead into another?",
 "6.h.13434": "Can you pick out the peonies and lotus flowers among the curling vines?",
 "3.h.11270": "Follow a twisting band of glass and stone around the head of Medusa.",
 "3.h.11261": "Trace the sag of a garland on this child’s sarcophagus. What makes the marble seem to hang so loosely?",
 "3.h.11258": "How might the position of the goddess’s missing left arm change the balance of her pose?",
 "3.h.11234": "Find the dancer above the fountain and imagine seven more circling the same round base.",
 "3.h.29198000": "The two palms grow directly in the courtyard soil. Follow a frond out to its tapered tip.",
 "3.h.29195000": "Find the tiny leaves creeping over the edge of the central mosaic.",
 "3.h.29197000": "Four tree ferns mark the corners of the mosaic. Which shapes give a frond the appearance of lace?",
 "3.h.29196000": "Gardner planted ivy here in 1903. Follow the climbing stems up a column.",
 "3.h.29226000": "Look for thick, rounded leaves. In late fall, tiny star-shaped flowers appear on the mature plants.",
 "3.h.29227000": "Look for purple speckles against green on the petals.",
 "3.h.29228000": "Notice how the crimson petals overlap. These flowers rise from nests of evergreens in the holiday display.",
 "3.h.29223000": "Follow the petals out from the center of a bloom. The museum grows a buttery yellow variety called Gloria.",
 "3.h.29200000": "Which part of the orchid gives the flower the shape of a slipper?",
 "10.h.11506": "Follow the lobed edge of the silver box. A metalsmith pushed the ornament out from the back.",
 "10.3.18": "Diana and her hound race left. How does the movement change when both heads turn right?",
 "10.0.18": "How does the line of the canal lead your eye into the distance?",
 "10.1.7": "Where does the watercolor let the paper show through to suggest sunlight?",
 "10.1.17": "Turn the bronze portrait. Which features of Maria’s face catch the light first?",
 "0.0.24": "Find the slit in the wooden drum. How does it fit into the shape of the fish?",
 "0.3.23": "How does Curtis convey the movement of the boat on its way back from the Lido?",
 "0.0.19": "Watch the angle of the glass in Madame Gautreau’s hand as she raises a toast.",
 "0.0.3": "Trace the edge of the veil. Where does it disappear into the light?",
 "0.3.1": "Pick one chrysanthemum and count the different brush marks in the bloom.",
 "0.0.17": "Where do pencil and red chalk meet in Zorn’s sketch of Gardner?",
 "0.2.13": "Trace the outline of the goat. Which part of the silhouette conveys its stance?",
 "0.0.13": "Look at the space between the passengers. How closely do their glances connect?",
 "0.2.3": "Trace the dark shape of the widow’s dress around the face of Manet’s mother.",
 "1.0.22": "Imagine the scale of this stained glass in its first setting, Soissons Cathedral in France.",
 "1.0.26": "Look for the rhythm of fifteen carved seats framing the French cathedral glass.",
 "2.0.12": "Follow the line from the hip out to the supporting vine stump.",
 "2.0.1": "Look beneath the figures for the lotus petals. The Buddha stands between attendants.",
 "2.h.11363": "The name Guanyin evokes listening to others’ cries. Look for traces of gilding on the wood.",
 "4.h.13077": "Look for the change from silver to gold where the inside of the box is visible.",
 "4.2.3": "Look for a bearded mask on the jug. A salt glaze made the stoneware watertight.",
 "4.1.17": "Trace the painted edges of the sitter’s clothing around her face. Mary was Henry VIII’s daughter.",
 "4.0.8": "Follow the line of her crossed arms to the loose grip on the rose.",
 "4.2.15": "Look at the way Zurbarán uses light to separate the figure from his clothes.",
 "4.2.10": "Where does Rubens place the sharpest edges in this portrait of the English earl?",
 "4.0.4": "Compare the soft edges of Rembrandt’s hair with the shadows around his eyes.",
 "5.1.3": "Look for tiny painted figures on the narrow wooden slats.",
 "5.2.3": "Tura overlaps the figures so tightly that the space between them almost disappears.",
 "5.1.11": "Piero della Francesca painted this fresco for his own house in Borgo Sansepolcro.",
 "5.h.11701": "Gardner paired Elsie de Wolfe’s modern beech table with paintings several centuries older.",
 "5.3.17": "Follow Fra Angelico’s figures from the gathering below to the event in the sky.",
 "5.3.7": "Look for the young Christ among the adults and trace where their gestures point.",
 "5.1.4": "Look at how Simone Martini unites separate figures through their gazes and the surrounding gold.",
 "5.2.5": "Count the six women gathered around the Virgin, then find the infant John the Baptist.",
 "5.1.7": "Notice how the seated man bends into his work. Bellini travelled to the Ottoman court in 1479.",
 "5.0.10": "Elizabeth was a king’s daughter who chose a life of service to the poor.",
 "5.h.15370": "Check the tucked hind legs of the seated bears. Their weight once kept mats in place.",
 "7.3.6": "Look for the change in scale between the saints and the figures above them.",
 "7.3.7": "Look to the right for the prophetess Anna and follow her gaze toward the child.",
 "7.h.12888": "Imagine singing from these pages. This book contains music for the hours of daily prayer.",
 "7.1.16": "Find the orb supporting Gabriel. Traces of green paint survive on the lily.",
 "7.1.2": "The woodland scenes may once have enclosed a stair. Look for the joins between panels.",
 "7.0.3": "This was among Gardner’s early purchases of European old master paintings. How do the figures share the space?",
 "7.3.1": "Follow the line of Sargent’s dark silhouette against the pattern that frames Gardner’s head.",
 "7.h.14831": "Look for the glint of gold and silver inlaid against dark iron.",
 "8.0.13": "Imagine this mirror as part of the wall. Gardner acquired the Venetian palace paneling in 1897.",
 "8.h.12995": "Compare the changing sheen of the blue satin with the curves of painted walnut.",
 "8.0.24": "Look for the hidden garden trick. A figure on the left triggers jets of water on the right.",
 "8.h.13419": "This small lacquer case hung at the waist. Notice the bead and carved toggle.",
 "8.h.10725": "Follow Boucher’s sweep of clouds up through the flying figures.",
 "9.0.8": "Compare the angel’s gaze with the directions the mother and child face.",
 "9.4.26": "Sargent looked to this velvet for a portrait background. Notice the play of light on the gilt threads.",
 "9.4.25": "The workshop fired 36 pieces separately and assembled the relief on site. Look at the shifts in colour across the glaze.",
 "9.4.22": "Which catches your eye first, the sitter’s expression or the ornaments on her clothing?",
 "9.0.6": "Look for the inscription from the Qur’an across the enamelled glass.",
 "9.2.14": "The artist made this altarpiece for a community of nuns. Which saints surround the throne?",
 "11.h.14908": "Imagine the room where clergy prepared for services. See how high the walnut back rises above the seat.",
 "12.h.11789": "Compare the pale bone inlay with the darker wood around the sound hole of this strumming guitar.",
 "12.1.4": "Follow Inghirami’s upward glance. How much of the room is left outside the frame?",
 "12.1.1": "See how Raphael fits several grieving figures into a small poplar panel.",
 "12.3.10": "Follow the curve of the child’s body into the supporting hands.",
 "12.1.14": "Find Lucretia more than once in Botticelli’s painting. How do the buildings separate the episodes?",
 "12.2.4": "Imagine this panel beside other heroes in a room. Which lines give this figure a monumental presence?",
 "12.3.2": "Trace the intervening space between Gabriel and Mary.",
 "12.1.9": "Look for changes from colored paint to gold and silver as you follow the figure of Saint George.",
 "13.h.11835": "Follow a line of silk chain stitch around the embroidered arch. The makers worked in Bengal.",
 "13.h.11833": "Confucian, Buddhist and Daoist sages meet at one barrel. Look for the shared puckering of their cheeks in the museum photograph.",
 "14.h.10754": "Imagine standing in the salon below these musicians. Which figures seem to notice you?",
 "14.h.11655": "At left, Kajiwara looks down to check his saddle. Follow Sasaki into the water as he takes the lead. Gardner bought the screen in Boston in 1902.",
 "15.h.12418": "Watch how the pressure of Matisse’s pencil changes along the contour of the seated figure.",
 "15.h.12252": "Notice how a cylinder balances on a narrow handle. A written prayer fits inside.",
 "15.h.12155": "Count the four arms. Two rise toward the shoulders, giving the small bronze a broad silhouette.",
 "15.1.12": "Where does the arrangement of flowers draw your eye within Alexander’s scene?",
 "15.0.16": "Compare Zorn’s long strokes in Gardner’s dress with the quick touches in her face.",
 "15.0.13": "Look at the edges of Jack Gardner’s coat. Where does Mancini break up the outline?",
 "15.h.10777": "Find the raised chair that carries the pope. How does Raphael suggest the crowd beneath it?",
 "15.h.10775": "Which passages did Michelangelo build up with repeated layers of black chalk?",
 "15.h.10773": "Two figures embrace in the wilderness. Can you trace Lippi’s preliminary chalk marks beneath the brown ink?",
 "16.0.8": "Imagine looking down at this alabaster figure on a tomb. Where does light catch the folds?",
 "16.h.11315": "Compare the dark painted lines with the translucent areas of silver stain.",
 "17.0.13": "Find the three horizontal bands. Where does the cobalt glaze interrupt the luster?",
 "17.0.14": "Compare the curves of the İznik ornament with the straighter bands of the neighboring Kashan tile.",
 "17.h.11327": "Imagine these glazed tiles repeated across the walls of a church in Puebla.",
 "17.0.1": "Compare the dancer’s bright skirt with the enormous shadow on the wall behind her.",
 "17.h.11360": "Notice how the two elders share a single piece of limestone.",
 "17.h.11359": "Follow the procession toward Jerusalem. Which carved features are still easy to read?",
 "18.1.8": "Look for the sharp contrast between the ermine trim and Saint Engracia’s gold brocade.",
 "18.1.1": "Search the woven scene for the hare that concealed a message for Cyrus.",
 "18.0.8": "Start at the right edge and follow Abraham’s outstretched hand toward Rebecca.",
 "18.h.13425": "The two plants appear in a 1224 Arabic copy of a Greek treatise on medicine. Compare their stems and leaves in the gallery photo.",
 "18.h.13426": "Trace the yellow candle, red sling and falcon. Each time a ball reaches the bird, another hour has passed.",
 "18.3.11": "Look where gold decoration draws your eye away from the lines of text.",
 "18.2.24": "Look for the tiny studs on Michael’s armor and compare them with the ornament behind his throne.",
 "18.0.9": "Follow the curved walnut frame from the armrest to the foot of a chair.",
 "19.h.11863": "Find the two ducks beneath the hibiscus. Which brush marks suggest the movement of water?",
 "19.h.11862": "Moonlight falls on a riverbank. Compare the brush marks on the birds with the calligraphy naming Yu Da. The scroll has a Japanese mounting.",
 "20.h.12002": "Look for the surviving color in the beard of this carved walnut figure.",
 "21.3.17": "Follow one strand of ornament across the wool pile. Where does the design repeat?",
 "21.1.1": "Find Europa’s hand clasping the bull’s horn. Where does the red fabric lead your eye?",
 "21.1.2": "Gardner hung this dress fabric near Europa. Look for the glint of silver threads against the satin.",
 "21.3.15": "Follow the gold along a carved edge. How does it change the outline of the painted chair?",
 "21.1.17": "Compare the ridges of Altoviti’s beard with the broad, smooth planes of his forehead.",
 "21.1.14": "Where does Velázquez allow the king’s dark clothing to merge with the background?",
 "21.0.11": "Notice how closely Bellini brings the face of Christ to the edge of the panel.",
 "21.3.14": "Compare the two figures’ hands. Where does Anguissola bring them closest together?",
 "22.h.10910": "Follow the lines of the pergola into the Gardners’ summer garden at Green Hill.",
 "22.h.35655": "Compare the sheen of lacquer with the texture of the silk cord in the museum image.",
 "22.h.17445": "Which parts of the printed pattern extend all the way to the flag’s edge?",
 "22.h.13483": "Trace the line from the jaguar’s balancing tail to its extended paw.",
 "22.h.19744": "In the museum photograph, compare the surface patterns of the different leathers.",
 "23.h.12188": "Look for silver under the paint. How does the tooling break up the reflection?",
 "23.ceiling": "Imagine viewing the scene from directly below. Which figure seems closest to you?",
 "23.1.18": "Compare the short strokes of light in the water with those along the figure.",
 "23.0.14": "Picture this painted seat in a small two-wheeled carriage. What makes the silhouette feel light?",
 "23.3.13": "Find a second episode in the landscape. How does the painter guide you from one to another?",
 "24.h.14857": "Follow a line of gold across the six lacquered doors. Where do the panels divide the pattern?",
 "24.h.14877": "Compare the width of the handle with the gathering end of this garden tool.",
 "25.h.11005": "Follow the rise and fall of the bamboo pipes. What might have suggested a phoenix to the maker?",
 "25.1.9": "Compare the scale of the head with the body. They may originally have belonged to separate figures.",
 "25.0.3": "How few changes in blue and silver does Whistler need to separate the sea from the sky?",
 "25.1.17": "Which brushstrokes make this portrait of the composer feel spontaneous?",
 "25.1.15": "Compare the precise edges of the face and arms with the softer yellow of the dress.",
 "25.1.2": "Find the artist’s wife against the boathouse. Her kimono almost disappears among the colors.",
 "25.0.2": "Study the angle of Gaujelin’s shoulders and the direction of her gaze.",
 "25.h.13304": "Watch the reflection move across the dark glaze known as mirror black."
};


// The workshop uses object types and media in the wall keys. Dimensions and
// decorative details are approximations. Named studies have their own builders.
const CARVINGS={
 "4.0.12":[1.087,1.823,"column"],
 "17.0.15":[1.087,1.823,"column"],
 "7.1.14":[1.702,1.55,"horse"],
 "7.1.11":[0.642,1.514,"magus"],
 "9.2.13":[1.21,1.175,"angel"],
 "9.4.25":[1.702,1.226,"grief"],
 "1.0.12":[1.702,1.19,"grief"],
 "1.0.6":[1.702,1.45,"nativity"],
 "7.0.9":[1.702,1.52,"group"],
 "7.0.12":[1.702,1.52,"group"],
 "7.1.7":[1.702,1.52,"group"],
 "9.2.17":[1.702,1.52,"group"],
 "7.3.10":[1.702,1.24,"throne"],
 "4.0.3":[1.702,1.416,"martin"],
 "1.0.25":[1.702,1.288,"trio"],
 "16.0.11":[2.1,1.566,"chapel"],
 "16.0.6":[0.827,1.862,"chapel"],
 "7.2.15":[1.138,1.99,"chapel"],
 "7.0.11":[0.867,1.522,"chapel"],
 "0.0.15":[1.146,1.142,"cast"],
 "0.2.8":[1.146,1.142,"cast"],
 "7.0.16":[1.108,0.65,"moulds"],
 "1.0.13":[0.892,1.273,"prayer"],
 "2.0.6":[1.753,1.259,"prayer"],
 "9.0.13":[1.074,1.235,"prayer"],
 "10.1.18":[1.762,1.23,"putti"],
 "21.1.6":[0.923,1.232,"putti"]
};
// From the Macknight Room installation view, read against the numbered south wall.
// The fields are frame width / height, opening width / height and sheet width / height.
// They describe the visible proportions, not the original dimensions.
const ROOM_PAPERS={
 '10.2.9':[.994,.494,.83],
 '10.2.16':[.789,.496,.753],
 '10.2.23':[.687,.566,.622]
};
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
 // Join carved details by material to keep the animated walk light.
 let assembly=null;
 function finishAssembly(){
  for(const [m,components] of assembly){
   const positions=[],normals=[],colors=[],uv=[],index=[];
   for(const g of components){
    const k=positions.length/3;
    for(const i of g.index.array)index.push(k+i);
    for(const [attr,data] of [['position',positions],['normal',normals],['uv',uv],['color',colors]]){
     if(g.attributes[attr])for(const v of g.attributes[attr].array)data.push(v)
    }
    g.dispose()
   }
   const geo=new T.BufferGeometry();geo.setIndex(index);
   for(const [key,data] of [['position',positions],['normal',normals],['uv',uv],['color',colors]]){
    if(data.length)geo.setAttribute(key,new T.Float32BufferAttribute(data,key==='uv'?2:3))
   }
   put(geo,m,0,0,0,1,1,1)
  }
  assembly=null
 }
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
  if(assembly){if(!assembly.has(m))assembly.set(m,[]);assembly.get(m).push(g)}else put(g,m,0,0,0,1,1,1)
 }
 const foot=[[0,0],[.82,0],[1,.015],[1,.058],[.78,.065],[.72,.09],[.64,.1],[.38,.18],[.32,.32],[.48,.36],[.5,.415],[.36,.45],[.24,.53],[.34,.59],[.25,.63],[.22,.86],[.46,.9],[.51,.93],[.41,.976],[.57,1],[0,1]];

 // Stylobate Lion, c.1200, 11436. The room photograph shows the right-facing
 // profile. The reverse, captive and hidden surfaces are interpretive.
 const cut=mat(0x665e53,{roughness:.94}),pit=mat(0x342e27,{roughness:.99}),
  worn=mat(0xaba599,{map:stone,bumpMap:stone,bumpScale:.0034,roughness:.92}),
  ridges=mat(0xc8c5bc,{map:stone,bumpMap:stone,bumpScale:.0032,roughness:.85}),
  lionStone=mat(0xd6d4d2,{map:stone,bumpMap:stone,bumpScale:.004,vertexColors:true,roughness:.85});
 function lion(){
  assembly=new Map();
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
  bob(.745,.536,0,.127,.054,.111,pit,-.126);
  form([[.47,.532,0,.003],[.561,.498,0,.097,.136],[.695,.447,0,.064,.159],[.819,.462,0,.058,.13],[.906,.487,0,.004]],6,30);
  bob(.814,.49,0,.073,.025,.087,worn,.146);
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
    const t=i/8,x=.054+.289*t+.092*j+.006*cos(i*3+j),y=.63+.175*t-.128*j+.008*sin(i*3-.5);
    const z=s*(.233+.043*sin(PI*t)-.018*j);
    const pts=[[x+.055,y+.082,z*.55],[x+.001,y+.046,z*.98],[x,y-.011,z],[x+.057,y-.103,z*.983],[x+.121,y-.159,z*.735]];
    roll(pts,worn,.032);
    const groove=pts.map(([u,v,q])=>[u+.007,v-.008,q+s*.029]);
    roll(groove,cut,.006);
    roll(pts.map(([u,v,q])=>[u-.011,v+.006,q+s*.024]),ridges,.009);
    for(let d of [1,3])bob(...groove[d],.008,.011,.009,cut,-.477)
   }
   for(let i=0;i<4;i++)roll([[.477,.707-i*.033,s*.242],[.516,.628-i*.033,s*.25],[.588,.608-i*.031,s*.211],[.668,.6-i*.031,s*.15]],marble,.012)
  }
  finishAssembly()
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


 // Individual cane strips with paired warp and weft, two diagonal passes,
 // and open gaps. All ribbons for one surface use one indexed buffer.
 const lattice=mat(0xffffff,{side:T.DoubleSide,vertexColors:true,roughness:.72});
 function caning(w,h,pose,green){
  const positions=[],colors=[],indices=[],pitch=.024;
  const tint=new T.Color(green?0x8f9871:0xbc8e54);
  function strip(x0,y0,x1,y1,half,layer,phase){
   const dx=x1-x0,dy=y1-y0,len=Math.hypot(dx,dy);
   if(len<.004)return;
   const sx=half*dy/len,sy=-half*dx/len,steps=Math.ceil(len/(pitch*.48));
   const start=positions.length/3;
   for(let i=0;i<=steps;i++){
    const t=i/steps,x=x0+dx*t,y=y0+dy*t;
    const relief=cos((x+y)*PI/pitch+phase);
    for(const side of each){
     const u=min(1,max(0,(x+side*sx)/w)),v=min(1,max(0,(y+side*sy)/h));
     positions.push(...pose(u,v,layer+.00083*relief));
     const shade=.85+side*.098+.061*relief+.052*cos(80*(x0-y0));
     colors.push(tint.r*shade,tint.g*shade,tint.b*shade)
    }
    if(!i)continue;
    const k=start+i*2;
    indices.push(k-2,k-1,k,k-1,k+1,k)
   }
  }
  for(const d of each){
   for(let x=pitch*.5;x<w;x+=pitch)strip(x+.0023*d,0,x+.0023*d,h,.00158,0,0);
   for(let y=pitch*.5;y<h;y+=pitch)strip(0,y+.0023*d,w,y+.0023*d,.00158,0,PI);
   for(let k=-Math.ceil(h/pitch);k<=Math.ceil(w/pitch);k++){
    const u=k*pitch,a=max(0,u),b=min(w,h+u);
    if(b>a)strip(a,d>0?a-u:h-a+u,b,d>0?b-u:h-b+u,.00225,.0017*d,d*PI*.5)
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  put(geo,lattice,0,0,0,1,1,1)
 }
 function chairWork(k,t,notes,w){
  const rush=/rush/i.test(t+' '+notes),chip=/Chippendale/i.test(notes),cane=/cane|caning/i.test(notes);
  if(!cane&&!rush&&!chip)return false;
  const bed=/day bed/i.test(t),long=/settee/i.test(t),arms=long||/armchair/i.test(t);
  const painted=/painted/i.test(notes),green=painted&&cane,italian=/Italian/i.test(notes);
  const frame=chip?mahogany:green?sageWood:rush?(painted?brickWood:pine):oak;
  const trim=painted?antique:chip?mahogany:wood;
  const a=w*.446,z=.214,h=rush?1.066:long?1.023:chip?1.094:1.062,y=.441;
  const splat=(pts,m=frame)=>sweep(pts,m,[0,0,1],4,10);
  shadow(0,0,w*1.19,.77);
  assembly=new Map();
  for(let u of each)for(let v of each){
   const x=u*a,Z=v*z;
   if(rush||bed)turned(foot,x,0,Z,.036,y,frame);
   else{
    const r=chip&&v>0?1.51:1;
    splat([[x+u*.027,.014,Z+v*.031,.016],[x+u*.018,.065,Z+v*.02,.021],
     [x-u*.01,.21,Z-v*.012,.015],[x+u*.009,.322,Z+v*.015,.024*r],
     [x+u*.018,.377,Z+v*.029,.032*r],[x,.426,Z,.028]]);
    bob(x+u*.027,.029,Z+v*.031,.029*r,.025,.03*r,trim);
    if(chip&&v>0)for(let j=-1;j<=1;j++)splat([[x+.017*u,.11,Z+.008,.007],[x+.026*u+j*.026,.058,Z+.055,.008],[x+.03*u+j*.023,.021,Z+.067,.004]]);
    if(green)rod([x+.02*u,.369,Z+.058*v],[x+.02*u,.42,Z+.032*v],.005,antique)
   }
  }
  for(const s of each){
   box(s*a,y-.023,0,.059,.06,z*2+.046,frame);
   box(0,y-.023,z*s,a*2,.06,.049,frame);
   if(rush||bed){
    rod([s*a,.176,-z],[s*a,.176,z],.014,frame);
    rod([-a,.203,z*s],[a,.203,z*s],.014,frame)
   }
   if(green||long){
    rod([-a,y-.009,z*s+s*.026],[a,y-.009,z*s+s*.026],.0038,trim);
    if(long)splat([[s*a,.403,.219,.012],[s*a*.75,.379,.22,.019],[s*a*.33,.395,.22,.022],[0,.388,.22,.018]])
   }
  }
  if(cane){
   caning(a*2-.023,2*z-.018,(u,v,b)=>[(u-.5)*(a*2-.023),y+.007+b-.018*sin(PI*u)*sin(PI*v),(v-.5)*(2*z-.018)],green);
   for(const s of each){
    rod([-a,y+.007,s*(z-.014)],[a,y+.007,s*(z-.014)],.007,trim);
    rod([s*(a-.016),y+.007,-z],[s*(a-.016),y+.007,z],.007,trim)
   }
  }else if(rush){
   // Four wedges of twisted rush converge along the diagonals.
   const n=26;
   for(let i=0;i<n;i++){
    const t=1-i/n,X=a*t,Z=z*t,Y=y+.008+.014*t*t;
    for(const s of each){
     const p=i%3===0?flax:straw;
     rod([-X,Y,Z*s],[X,Y,Z*s],.0053,p);
     rod([X*s,Y,-Z],[X*s,Y,Z],.0059,p)
    }
   }
   for(let u of each)for(let v of each)rod([0,y+.009,0],[u*a,y+.025,v*z],.007,flax)
  }else{
   box(0,y+.017,0,2*a+.007,.042,.437,frame);
   bob(0,y+.056,.005,a+.022,.052,.237,satin[3]);
   for(let i=-10;i<=10;i++)sphere(i*.09*a,y-.014,.241,.005,.005,.004,antique)
  }
  if(bed){
   for(let x of each){
    rod([x*a,y,-z],[x*a,.709,-z],.024,frame);rod([x*a,y,z],[x*a,.709,z],.024,frame);
    rod([x*a,.691,-z],[x*a,.691,z],.021,wood);
    bob(x*(a-.117),.53,0,.115,.097,.221,satin[2])
   }
   finishAssembly();return true
  }
  const backZ=height=>-.211-(height-y)*.124;
  for(let s of each){
   const x=s*a;
   splat([[x,y,-z,.029],[x,.604,-.233,.023],[x*.976,h-.137,backZ(h-.137),.022],[x,h,backZ(h),.026]]);
   if(arms){
    sweep([[x,.452,.149,.027],[x+s*.028,.58,.198,.016],[x,.684,.212,.026],[x,.699,.101,.023],[x,.714,-.099,.02],[x*.974,.756,-.245,.02]],frame,[1,0,0],6,12);
    bob(x,.683,.208,.029,.034,.039,frame);
    if(green||chip)bob(x,.684,.245,.015,.021,.007,trim)
   }
  }
  box(0,.566,backZ(.566),a*2,.037,.041,frame);
  if(chip){
   // A pierced mahogany splat and two curved ears at the crest rail.
   for(const s of each){
    splat([[s*.035,.568,-.227,.035],[s*.124,.646,-.234,.026],[s*.068,.784,-.252,.012],[s*.132,.923,-.268,.021],[s*.07,1.013,-.284,.013],[s*.031,1.064,-.288,.027]]);
    splat([[s*.091,.632,-.232,.018],[s*.074,.68,-.24,.01],[0,.75,-.251,.013],[s*.018,.86,-.261,.012],[s*.08,.94,-.271,.011],[s*.09,1.061,-.286,.023]]);
    splat([[s*a*1.096,h+.011,-.29,.008],[s*a,h,-.29,.033],[s*a*.58,h-.025,-.288,.022],[0,h+.002,-.29,.032]])
   }
   bob(0,.736,-.248,.038,.047,.016,frame)
  }else if(rush){
   for(let i=0;i<4;i++){
    const Y=.647+i*.125;
    splat([[-a,Y,backZ(Y),.025,.013],[0,Y+.038,backZ(Y+.038),.035,.012],[a,Y,backZ(Y),.025,.013]]);
    if(painted)for(let j=-1;j<=1;j++)bob(j*a*.52,Y+.033,backZ(Y)+.012,.011,.008,.004,trim)
   }
  }else{
   const crest=u=>h-.028+(.052+.02*italian)*sin(PI*u)**2-.027*sin(2*PI*u)**2;
   caning(a*2-.026,h-.581,(u,v,b)=>{
    const Y=.566+v*(crest(u)-.566);
    return [(u-.5)*(a*2-.026)*(1-.021*sin(PI*v)),Y,backZ(Y)+b-.023*sin(PI*u)*sin(PI*v)]
   },green);
   for(let j=0;j<2;j++){
    const rail=[];
    for(let i=0;i<=16;i++){
     const t=i/16,Y=crest(t);
     rail.push([(2*t-1)*a,Y+(j?.012:0),backZ(Y)+(j?.023:0),j?.005:.028,j?.005:.023])
    }
    splat(rail,j?trim:frame)
   }
   for(const s of each){
    bob(s*a,h-.01,backZ(h),.031,.041,.031,frame);
    if(green)bob(s*a,h-.007,backZ(h)+.026,.012,.022,.007,trim)
   }
   if(green||italian){
    for(let i=-2;i<=2;i++)bob(i*.022,crest(.5)+.013-.007*abs(i),backZ(h)+.028,.009,.021,.007,trim,-i*.35)
   }
  }
  finishAssembly();return true
 }
 const sageWood=mat(0x657957,{roughness:.59}),brickWood=mat(0x77422c),antique=mat(0xb19154,{metalness:.34,roughness:.53}),
  straw=mat(0xb7965e),flax=mat(0xd6b578),pine=mat(0xaf773f),mahogany=mat(0x50281e,{roughness:.37});
 function seating(t,notes,w,k,seed){
  if(chairWork(k,t,notes,w))return;
  const fancy=/venice|gild|painted|rococo/i.test(notes),darkwood=/oak|walnut|wood|leather/i.test(notes);
  const woodwork=/gild/i.test(notes)?brass:fancy?(seed%2?celadon:ivory):darkwood?oak:wood;
  const cushion=k.startsWith('4.')?satin[3]:k.startsWith('8.')?satin[1]:/leather/i.test(notes)?umber:satin[seed%5];
  const stall=/stalls?|high.back|sacrist/i.test(t),bench=/stool|bench|day ?bed/i.test(t),fold=/dante|savonarola/i.test(t);
  const arms=/armchair|sofa|settee|throne|well chair|day ?bed/i.test(t)||fold||stall;
  const a=w*.411,b=.206;
  shadow(0,0,w*1.47,.93);
  if(fold){
   for(let s of each){
    box(s*a,.055,0,.115,.079,.56,oak);
    box(s*(a+.02),.754,0,.076,.068,.561,wood);
    for(let i=0;i<6;i++){
     const z=(i-2.5)*.086+s*.013;
     line([[s*a,.071,z],[s*a*.63,.214,z],[-s*a*.77,.531,z],[-s*(a+.025),.748,z]],.019,oak);
     sphere(s*a*.725,.197,z,.025,.024,.025,brass)
    }
    cyl(0,.329,s*.279,.04,.028,brass,PI/2)
   }
   box(0,.476,0,a*1.592,.055,.492,umber);box(0,.835,-.231,w*.89,.154,.061,wood);
   edge(0,.835,-.196,w*.743,.091,.014,.02,brass);return
  }
  const y=/footstool/i.test(t)?.246:.441;
  for(let s of each)for(let v of each){
   const x=a*s,z=b*v;
   if(stall)box(x,y*.52,z,.069,y,.066,woodwork);
   else if(fancy){
    line([[x+s*.047,.03,z+.027*v],[x-.007*s,y*.31,z+.008*v],[x+.031*s,y*.766,z+.026*v],[x,y,z]],.029,woodwork);
    sphere(x+.046*s,.036,z+.024*v,.038,.024,.041,brass);
    sphere(x+.032*s,y*.79,z+.025*v,.041,.065,.044,woodwork)
   }else{
    cyl(x,y*.5,z,.028,y,woodwork);
    for(const q of [.089,.312,.811])sphere(x,q*y,z,.041,.039,.041,woodwork);
    if(v>0)box(x,y*.274,0,.034,.042,b*2,woodwork)
   }
  }
  box(0,y-.033,0,w*.979,.096,.534,woodwork);
  box(0,y-.036,.273,w*.94,.009,.012,brass);
  if(stall){
   box(0,.935,-.28,w,1.072,.075,oak);
   for(const s of each){box(s*a,.882,0,.061,.889,.432,oak);box(s*a,1.17,.215,.08,.304,.076,wood)}
   const n=max(1,Math.floor(w/.47)),p=w/n;
   for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*p;
    edge(x,1.006,-.228,p*.736,.721,.035,.038,wood);
    arc(x,1.184,-.19,p*.259,.101,0,PI,wood,.019,9);
    box(x,.924,-.211,p*.497,.464,.047,wood);
    sphere(x,1.046,-.175,.046,.059,.013,brass)
   }
   box(0,1.456,-.244,w,.073,.147,wood);box(0,1.511,-.226,w*1.017,.041,.21,oak);return
  }
  if(!/rush|peasant|bench|church/i.test(t)){
   box(0,y+.061,0,w*.917,.094,.482,cushion);
   for(const s of each)sphere(0,y+.069,.217*s,w*.47,.054,.055,cushion);
   for(let i=-3;i<=3;i++)sphere(i*w*.121,y+.055,.266,.009,.009,.009,brass)
  }else if(/rush|peasant/i.test(t))for(let i=-8;i<=8;i++)box(i*w*.05,y+.036,0,.019,.029,.49,sand);
  if(bench&&!arms)return;
  const h=/well|low arm|sofa|day ?bed/i.test(t)?.85:/empire/i.test(t)?1.054:1.183;
  for(let s of each){
   const x=s*a;
   if(!bench){
    rod([x,y,-.209],[x,h,-.289],.023,woodwork);
    sphere(x,h,-.288,.034,.048,.034,fancy?gilt:woodwork)
   }
   if(arms){
    const u=/well/i.test(t)?.813:.724;
    rod([x,.505,.147],[x+s*.029,u,.212],.022,woodwork);
    rod([x+s*.029,u,.212],[x,u+.035,-.242],.03,woodwork);
    sphere(x+s*.029,u,.204,.047,.044,.053,fancy?brass:woodwork);
    if(/sofa|day ?bed|well/i.test(t))sphere(x,.635,0,.071,.157,.25,cushion)
   }
  }
  if(bench)return;
  box(0,h-.014,-.28,a*2,.072,.06,woodwork);
  box(0,.622,-.224,a*2,.047,.047,woodwork);
  if(/lyre/i.test(t)){
   for(const s of each){
    line([[0,.633,-.224],[s*a*.522,.72,-.241],[s*a*.62,.818,-.247],[s*a*.401,1.043,-.268],[s*a*.479,1.113,-.277]],.019,woodwork);
    sphere(s*a*.478,1.088,-.25,.037,.051,.024,brass)
   }
   box(0,1.045,-.24,a*.943,.027,.054,brass);
   for(let i=-2;i<=2;i++)rod([i*.031,.711,-.218],[i*.031,1.044,-.24],.004,brass)
  }else if(/rush|painted with|church|empire|peasant/i.test(t)){
   for(let j=1;j<=3;j++)box(0,.626+(h-.633)*j/4,-.233-j*.014,a*2,.061,.027,woodwork);
   if(/painted/i.test(t))for(let i=-1;i<=1;i++)sphere(i*a*.481,.894,-.243,.019,.025,.007,brass)
  }else{
   const high=h-.654;
   box(0,.625+high*.5,-.251,a*1.872,high,.064,cushion,0,0,-.107);
   for(let s of each)for(let j=0;j<5;j++)sphere(a*.86*s,.649+high*j*.218,-.194-j*.013,.008,.008,.008,brass);
   if(fancy){arc(0,h-.013,-.277,a,.083,0,PI,woodwork,.026,10);sphere(0,h+.067,-.255,.048,.033,.021,gilt)}
  }
 }
 // Hinged top tables in the Macknight Room. Profiles and ornament are
 // illustrative. The folded oval and tripod follow the room photograph.
 function hinged(t,w,k,notes){
  const lacquer=/lacquer/i.test(notes),variant=k==='10.1.11';
  const base=lacquer?black:sageWood,pearl=mat(lacquer?0xe1e6db:0xd2b36f,{metalness:.28,roughness:.32});
  const rim=lacquer?brass:antique;
  const petals=mat(lacquer?0xb5cfc7:0xb96374),pale=mat(lacquer?0xe3d5b1:0xf3c6aa);
  local(0,0,0,0,()=>{
   turned(foot,0,.039,0,.071,.607,base);
   for(const y of [.124,.258,.418])spindle(0,y,0,.048,.012,rim);
   for(let i=0;i<3;i++)local(0,.012,0,i*tau/3+.24,()=>{
    sweep([[0,.197,0,.044],[.135,.143,0,.024],[.218,.137,0,.031],[.279,.034,0,.022],[.256,.012,0,.009]],base);
    bob(.274,.026,0,.031,.019,.031,rim)
   });
   const tilt=lacquer?(variant?-.42:-.59):-.251;
   box(0,.56,0,.133,.122,.075,base);
   cyl(0,.582,.061,.024,.189,rim,0,PI/2);
   local(0,.609,.103,0,()=>{
    const pts=[];
    for(let i=0;i<=160;i++){
     const a=tau*i/160,r=lacquer?1+.01*cos(8*a):1+.033*cos(10*a);
     pts.push([.349*r*cos(a),(lacquer?.341:.43)*r*sin(a)])
    }
    shape(pts,base,0,0,-.026,.051);
    shape(pts.map(([x,y])=>[x*.928,y*.928]),lacquer?black:cream,0,0,.0256);
    for(const q of [.929,.956,1])line(pts.filter((_,i)=>i%2===0).map(([x,y])=>[x*q,y*q,.026]),q===.956?.006:.003,rim);
    // A spray of blossoms, branching stems, and inset leaves.
    for(let j=-2;j<=2;j++){
     const a=.098*j,b=.145+.041*cos(j*3+Number(variant));
     const branch=[];
     for(let i=0;i<=12;i++){
      const z=i/12,x=a*z+.019*sin(PI*z*2+j),y=-.176+(b+.176)*z;
      branch.push([x,y,.029]);
      if(i>0&&i%3===0){
       const d=i%2?-1:1;
       bob(x+d*.023,y,.031,.029,.01,.002,lacquer?pearl:sageWood,d*.473)
      }
     }
     line(branch,.0028,lacquer?rim:green);
     const [x,y]=branch.at(-1);
     foliate(x,y,.033,.037+(.5+.5*cos(j*PI))*.014,j%2?petals:pale,7);
     foliate(x+.028,y-.058,.032,.023,j%2?pale:petals,6)
    }
    for(let i=0;i<32;i++){
     const a=tau*i/32,x=.281*cos(a),y=(lacquer?.273:.344)*sin(a);
     bob(x,y,.028,.011,.004,.002,pearl,a+PI*.5)
    }
    box(0,0,-.032,.331,.038,.017,base);
    for(const s of each)box(s*.082,0,-.044,.036,.085,.025,brass)
   },1,tilt)
  },min(w/.753,1));
  shadow(0,0,w*.888,.534)
 }
 // Bombe commode. The drawer surfaces, key plates, pulls and painted
 // tendrils follow the bowed front, with a patterned textile on top.
 function venetianChest(w){
  const yellow=mat(0xd3a152,{roughness:.41}),shadowPaint=mat(0x846337),scroll=mat(0x4c5439);
  const c=document.createElement('canvas');c.width=640;c.height=400;
  const g=c.getContext('2d');
  g.fillStyle='#38353a';g.fillRect(0,0,640,400);
  for(let i=0;i<7;i++)for(let j=0;j<5;j++){
   const x=i*102+25*sin(j*PI*.5),y=j*85+19;
   g.strokeStyle='#82744c';g.lineWidth=4;g.beginPath();g.moveTo(x,y);
   g.bezierCurveTo(x-40,y+36,x+31,y+49,x,y+91);g.stroke();
   for(let p=0;p<7;p++){
    const ang=tau*p/7;
    g.fillStyle=['#ca9684','#bda568','#e5d5af'][(i+j)%3];g.beginPath();
    g.ellipse(x+11*cos(ang),y+11*sin(ang),11,7,ang,0,tau);g.fill()
   }
   g.fillStyle='#a66929';g.beginPath();g.arc(x,y,6,0,tau);g.fill();
   g.fillStyle='#929060';g.beginPath();g.ellipse(x-19,y+43,16,6,-.2,0,tau);g.fill()
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  const silky=mat(0xffffff,{map:tex,roughness:.97,side:T.DoubleSide});
  const profile=(x,y)=>.231+.044*cos(PI*x*2.18)+.034*cos((y-.402)*5.738);
  local(0,0,0,0,()=>{
   for(const s of each)for(const q of each){
    const X=s*.443,Z=q*.202;
    sweep([[X,.013,Z,.016],[X+s*.022,.071,Z,.018],[X-s*.018,.149,Z,.029],[X,.228,Z,.044],[X+s*.014,.38,Z,.031],[X+s*.026,.563,Z,.047]],yellow);
    bob(X,.013,Z,.026,.013,.029,antique)
   }
   box(0,.396,-.009,.928,.398,.392,shadowPaint);
   box(0,.603,0,.978,.043,.49,shadowPaint);
   box(0,.63,.012,.995,.027,.546,yellow);
   assembly=new Map();
   for(const y of [.302,.491]){
    const geo=new T.PlaneGeometry(.882,.181,54,14),pos=geo.attributes.position;
    for(let i=0;i<pos.count;i++)pos.setZ(i,profile(pos.getX(i),y+pos.getY(i)));
    geo.computeVertexNormals();put(geo,yellow,0,y,0,1,1,1);
    for(const d of each){
     const rail=[],vine=[];
     for(let i=0;i<=36;i++){
      const u=i/36,x=.421*(u*2-1),v=y+d*(.071-.014*cos(tau*u*3));
      rail.push([x,v,profile(x,v)+.003,.006]);
      const X=.405*d*u,Y=y+.037*sin(u*tau*1.33);
      vine.push([X,Y,profile(X,Y)+.003,.003]);
      if(i%5===3)bob(X,Y+.009*(i%2?1:-1),profile(X,Y)+.007,.018,.006,.002,scroll,.5*d*(i%2?1:-1))
     }
     sweep(rail,scroll,[0,0,1],1,6);sweep(vine,scroll,[0,0,1],1,6);
     rod([d*.421,y-.056,profile(.421,y)],[d*.421,y+.056,profile(.421,y)],.006,scroll);
     const x=.266*d,z=profile(x,y)+.01;
     bob(x,y,z,.058,.023,.007,bronze);
     arc(x,y,z+.023,.037,.027,PI,2*PI,antique,.005,12);
     for(const u of each)bob(x+u*.035,y,z+.014,.009,.009,.016,antique)
    }
    const Z=profile(0,y)+.009;
    bob(0,y,Z,.02,.026,.006,bronze);box(0,y-.004,Z+.006,.005,.014,.003,black);
    sphere(0,y+.005,Z+.007,.005,.005,.003,black)
   }
   for(const d of each){
    sweep([[d*.454,.249,.214,.034],[d*.489,.403,.237,.019],[d*.474,.541,.224,.029],[d*.458,.597,.237,.041]],yellow);
    foliate(d*.458,.585,.271,.027,scroll)
   }
   finishAssembly();
   const cloth=new T.PlaneGeometry(1.136,.637,64,29),p=cloth.attributes.position;
   for(let i=0;i<p.count;i++){
    let x=p.getX(i),z=-p.getY(i)+.037;
    const fold=max(0,abs(x)-.487),drop=max(0,z-.246);
    p.setXYZ(i,x-Math.sign(x)*fold*.58,.652-.9*fold-drop*(.742+.195*cos(15*x)),z+fold*.26*cos(39*z)-.572*drop)
   }
   cloth.computeVertexNormals();put(cloth,silky,0,0,0,1,1,1);
   // Bottles of Egyptian sand, glazed tile, rose jar, dog and a hexagonal box.
   for(const [x,h,r,fill] of [[-.296,.146,.034,sand],[-.204,.1,.048,amber]]){
    const form=[[0,0],[.71,0],[1,.13],[1,.49],[.36,.67],[.29,.9],[.48,.91],[.48,1],[.28,1],[.28,.94]];
    turned(form,x,.653,.035,r,h,glass);
    turned([[0,0],[.73,0],[1,.167],[1,.784],[.974,1],[0,1]],x,.658,.035,r*.906,h*.401,fill);
    spindle(x,.651+h,.035,r*.292,.029,wood);bob(x,.661+h,.035,r*.42,.013,r*.42,cream)
   }
   local(-.015,.729,-.086,.137,()=>{
    box(0,0,0,.161,.155,.013,clay);edge(0,0,.008,.148,.142,.009,.005,green);foliate(0,0,.009,.055,amber,7)
   },1,-.173);
   turned([[0,0],[.644,0],[.77,.066],[.703,.16],[1,.46],[.945,.78],[.714,.907],[.59,1],[0,1]],.274,.651,0,.068,.091,jade);
   bob(.274,.744,0,.054,.009,.054,jade);sphere(.274,.757,0,.012,.01,.012,jade);
   for(let n=0;n<7;n++){
    const a=tau*n/7;
    bob(.274+.067*cos(a),.701,.067*sin(a),.006,.008,.006,celadon)
   }
   const six=new T.CylinderGeometry(1,1,1,6);
   put(six,silver,.027,.691,.11,.067,.078,.067);put(six,antique,.027,.733,.11,.07,.009,.07);
   put(six,cream,.027,.742,.11,.069,.01,.069);sphere(.027,.752,.11,.012,.007,.012,gilt);
   local(.157,.653,.069,-.33,()=>{
    bob(0,.044,0,.033,.038,.047,jade);bob(0,.021,-.023,.033,.021,.023,jade);
    bob(0,.089,.033,.027,.028,.026,jade);
    bob(0,.083,.058,.016,.011,.021,jade);bob(0,.086,.078,.006,.004,.004,black);
    for(const s of each){
     bob(.019*s,.111,.033,.009,.017,.009,jade,s*-.35);
     sphere(.013*s,.095,.055,.003,.003,.003,black);
     spindle(s*.013,.028,.033,.009,.055,jade);
     bob(s*.013,.005,.04,.01,.005,.015,jade)
    }
    line([[0,.038,-.032],[.009,.059,-.053],[.036,.069,-.04],[.031,.061,-.027]],.006,jade)
   })
  },min(1.2,w/1.116));
  shadow(0,0,w*1.1,.551)
 }
 // Four reliefs grouped over the sacristy bench, Long Gallery, east wall.
 // Scale and pose are estimates from the listed subjects and materials.
 function benchRelief(k,w,h){
  const i=Number(k.split('.')[2]),bishop=i===6,madonna=i===7,sorrow=i===8;
  const m=bishop?marble:madonna?cream:sorrow?clay:stoneGrey;
  const trim=madonna?antique:sorrow?brickWood:worn;
  local(0,0,0,0,()=>{
   const a=.362;
   box(0,-.127,0,.82,1.35,.097,m);
   if(madonna||sorrow){
    edge(0,-.127,.056,.781,1.309,.037,.023,trim);
    put(round,m,0,.506,0,.406,.314,.053);
    arc(0,.514,.044,.387,.287,0,PI,trim,.019,32)
   }else{
    for(const s of each){
     turned(foot,s*a,-.74,.082,.061,1.229,m);
     box(s*a,.526,.081,.113,.072,.098,trim)
    }
    for(let j=0;j<3;j++)arc((j-1)*.238,.561,.058,.119,j===1?.241:.158,0,PI,m,.039,18);
    if(bishop)for(let j=-1;j<=1;j++){
     arc(j*.239,-.737,.102,.12,.161,0,PI,trim,.024,12);
     box(j*.239,-.746,.084,.158,.081,.028,trim)
    }
   }
   if(sorrow){
    box(0,.098,.068,.093,1.091,.033,trim);box(0,.349,.069,.718,.077,.034,trim);
    local(0,.378,.191,-.226,()=>portrait(m,true),1.086,.21,-.237);
    bob(0,-.04,.103,.242,.343,.119,m);
    for(const s of each){
     limb([s*.193,.157,.142],[s*.265,-.147,.16],[-s*.162,-.067,.294+s*.046],m,.06);
     bob(-s*.164,-.065,.29+s*.048,.054,.034,.023,m,s*.19)
    }
    for(let j=-2;j<=2;j++)box(0,-.437+j*.066,.147,.72,.075,.184,j%2?m:trim);
   }else{
    local(0,bishop?-.579:-.713,.116,madonna?-.244:.108,()=>figure(m,{bishop,beard:bishop,veil:madonna,child:madonna,halo:!bishop},madonna?-.24:.021),bishop?.706:.799);
    if(bishop){
     shape([[-.079,.403],[-.106,.536],[0,.702],[.106,.536],[.079,.403]],m,0,0,.162,.04);
     box(0,.537,.209,.014,.227,.015,trim);box(0,.442,.209,.156,.016,.015,trim);
     cyl(-.225,-.006,.262,.011,1.122,trim);
     arc(-.162,.552,.262,.063,.066,-.92,PI,trim,.012,20)
    }else if(madonna){
     for(const s of each)sweep([[0,.201,.25,.019],[s*.142,.011,.223,.058],[s*.193,-.36,.247,.07],[s*.207,-.68,.18,.021]],blue);
     for(let j=0;j<13;j++)sphere(.237*cos(PI*j/12),.323+.243*sin(PI*j/12),.148,.014,.014,.013,antique)
    }else{
     for(const s of each)box(s*.065,.041,.249,.012,.329,.012,trim);
     box(0,.111,.253,.155,.018,.022,trim);
     box(-.163,.033,.291,.138,.197,.048,stoneGrey,-.269,-.138);
     for(const s of each)box(.167+s*.079,-.271,.282,.014,.352,.012,trim);
     for(let j=0;j<6;j++)box(.167,-.431+.059*j,.282,.164,.014,.012,trim)
    }
   }
  },min(w/.84,h/1.671))
 }
 // The museum sometimes lists a single case number with many subordinate
 // entries. Keep this arrangement interpretive and the checklist independent.
 const stoneGrey=mat(0xb8af99,{map:stone,roughness:.93});
 const parchment=mat(0xf4dfb9,{roughness:.81}),oxblood=mat(0x6c2821,{roughness:.61});
 const binding=[oxblood,green,blue,brickWood,black],thread=mat(0xd7ccaa,{roughness:.84});
 function volume(x,z,index,open=false){
  const leather=binding[index%5];
  local(x,.004,z,.093*sin(index*3.83),()=>{
   const w=.168,h=.222;
   const page=(a,sign)=>{
    box(a,.004,0,w+.006,.008,h+.008,leather);
    box(a,.023,0,w,.032,h,parchment);
    for(let i=0;i<2;i++)box(a,.016+i*.011,.111,w-.013,.001,.001,sand);
    if(!open){
     box(a,.043,0,w+.006,.008,h+.008,leather);
     for(const d of each){
      box(a+.066*d,.048,0,.003,.002,.198,gilt);box(a,.048,.098*d,.135,.002,.003,gilt)
     }
     bob(a,.049,0,.03,.002,.036,antique);
     for(let j=-2;j<=2;j++)box(a-w*.5,.026,j*.046,.017,.044,.006,antique)
    }else{
     // Sloped sections of an open book, with a gutter, red rubric and initials.
     local(a,.041,0,0,()=>{
      box(0,.003,0,w,.005,h,cream);
      box(-.05,.006,-.071,.026,.002,.033,red);
      box(.012,.006,-.085,.082,.002,.002,red);
      for(let i=0;i<15;i++){
       const len=(i<3?.082:.127)-.013*(.5+.5*sin(i*3+index));
       box(i<3?.017:0,.006,-.068+i*.011,len,.0015,.0015,i===8?red:umber)
      }
     },1,0,sign*.053)
    }
   };
   if(open)for(const d of each)page(.085*d,d);else page(0,1);
   cyl(open?0:-.084,.025,0,.021,h+.008,leather,PI/2);
   if(open)box(.011,.051,.075,.007,.003,.124,red,-.079)
  })
 }
 function letters(x,z,a,m,wax=true){
  local(x,.002,z,a,()=>{
   for(let i=0;i<3;i++)box(.003*i,.003*i+.002,0,.157,.003,.208,parchment,-.066*i);
   box(0,.011,0,.157,.003,.208,cream);
   for(let n=0;n<13;n++){
    const y=-.078+n*.012;
    if(n===2||n===10)continue;
    const x0=n<2?.008:-.058,len=n<2?.04:n>10?.072:.102;
    for(let j=0;j<4;j++){
     const u=x0+j*len/4;
     box(u+.012,.013,y+.001*sin(j),len*(.152+.064*cos(2*j+4*n)),.001,.0019,m,-.048)
    }
   }
   if(wax){spindle(.054,.015,.076,.014,.005,red);band(.054,.018,.076,.01,gilt)}
  })
 }
 function porcelain(x,z,h,r,m){
  local(x,0,z,0,()=>{
   turned([[0,0],[.64,0],[.64,.041],[.49,.07],[.78,.16],[1,.452],[.88,.636],[.413,.702],[.356,.797],[.391,.955],[.571,.984],[.56,1],[.451,1],[.309,.941],[.26,.84],[0,.82]],0,0,0,r,h,m);
   for(const [y,s] of [[.034,.65],[.157,.798],[.642,.866],[.961,.48]])band(0,h*y,0,r*s,blue);
   for(let i=0;i<8;i++)local(0,0,0,tau*i/8,()=>{
    for(const s of each)bob(r*.124*s,h*.429,r*.989,r*.105,.069*h,r*.029,blue,s*.51);
    sphere(0,h*.523,r*.982,r*.088,r*.088,r*.055,antique)
   })
  })
 }
 function duet(x,y,z,mandolin){
  // The two soundboxes have different outlines. Both sets of strings
  // pass over the bridge and continue up the neck to the pegs.
  const maple=mat(0xb97838,{map:timber,roughness:.56}),str=mandolin?4:7;
  const pts=[],levels=mandolin?[[0,.007],[.022,.094],[.12,.14],[.223,.118],[.318,.063],[.393,.031]]:[[0,.039],[.022,.117],[.088,.148],[.145,.142],[.19,.098],[.226,.087],[.265,.101],[.337,.118],[.384,.083],[.396,.038]];
  const outline=new T.CatmullRomCurve3(levels.map(([u,v])=>V(v,u,0)),false,'catmullrom',.34).getPoints(38);
  local(x,y,z,0,()=>{
   for(const s of each)for(const p of (s>0?outline:[...outline].reverse()))pts.push([p.x*s,p.y]);
   shape(pts,maple,0,0,-.025,.049);
   line([...pts,pts[0]].map(([x,y])=>[x,y,.026]),.003,umber);
   box(0,.517,0,.045,.302,.023,oak);
   box(0,.423,.028,.041,.321,.013,black);
   box(0,.656,0,.031,.126,.027,oak);
   bob(0,.728,.004,.022,.031,.019,maple);
   if(mandolin){
    bob(0,.192,.026,.053,.04,.003,black);
    put(bead,cream,0,.192,.03,.055,.042,.005)
   }else for(const s of each){
    sweep([[s*.057,.141,.026,.005],[s*.066,.163,.026,.006],[s*.049,.216,.026,.004],[s*.052,.251,.026,.003]],black)
   }
   box(0,.066,.033,.054,.09,.012,black);
   box(0,.143,.038,.083,.023,.022,parchment);
   for(let i=0;i<str;i++){
    const a=(i-(str-1)/2)/str;
    line([[.041*a,.043,.041],[.041*a,.141,.052],[.029*a,.607,.041],[i%2?.018:-.018,.605+i*.018,.011]],.0012,silver);
    cyl(i%2?.032:-.032,.605+i*.018,.004,.005,.042,black,0,PI/2);
    bob(i%2?.051:-.051,.605+i*.018,.003,.011,.007,.009,black)
   }
  },mandolin?.536:.817,-.072,mandolin?-.186:.037)
 }
 function ancientCase(){
  // Alabaster, bronze, glass and fritware occupy the upper shelf.
  local(0,.324,0,0,()=>{
   const pale=mat(0xe0c492,{map:stone,roughness:.41});
   turned([[0,0],[.63,0],[.95,.579],[1,.91],[.91,.99],[0,1]],-.316,0,0,.064,.153,pale);
   band(-.316,.147,0,.062,antique);
   local(-.316,.202,.012,0,()=>portrait(pale,false,true),.328);
   local(-.132,.012,0,0,()=>figure(bronze,{diadem:true},-.088),.161);
   spindle(-.132,.006,0,.059,.012,bronze);
   porcelain(.035,-.009,.228,.068,celadon);
   local(.246,.126,-.017,0,()=>{
    bob(0,0,0,.126,.126,.024,cream);
    medallion(0,0,.013,.114,blue);medallion(0,0,.021,.081,jade);
    for(let j=0;j<20;j++)bob(.098*cos(tau*j/20),.098*sin(tau*j/20),.019,.007,.007,.003,blue);
    for(const s of each){
     const x=s*.033;
     local(x,-.063,.022,-s*.27,()=>figure(s<0?jade:blue,{veil:s>0,diadem:s<0},-.06*s),.076);
     for(let j=0;j<3;j++)bob(.066*s,-.013+j*.014,.025,.005,.01,.002,j%2?jade:clay,.63*s)
    }
    line([[0,-.028,.027],[0,0,.027],[.003,.043,.027]],.002,antique);
    foliate(0,.043,.029,.012,clay,7)
   },1,-.274)
  });
  // Pewter ewer, two scepters and seal, bear weights and censers below.
  porcelain(-.307,.01,.171,.057,silver);
  line([[-.328,.059,.009],[-.392,.077,.009],[-.388,.129,.009],[-.329,.129,.009]],.007,silver);
  rod([-.285,.071,0],[-.227,.134,.006],.012,silver);
  for(const s of each){
   const z=.102+s*.026,m=s>0?jade:antique;
   sweep([[-.357,.012,z,.012],[-.226,.018,z,.007],[-.123,.014,z,.009],[-.076,.025,z,.017]],m);
   bob(-.074,.028,z,.026,.008,.019,s>0?jade:blue);
   const x=-.079+.057*s;
   bob(x,.031,-.003,.031,.03,.031,bronze);bob(x,.054,.005,.018,.019,.021,bronze);
   for(const d of each)bob(x+.013*d,.069,.007,.006,.006,.007,bronze);
   const X=.139+.051*s;
   if(s<0)box(X,.067,-.054,.084,.072,.081,bronze);else bob(X,.064,-.054,.045,.041,.045,bronze);
   for(const q of each){
    rod([X+.034*q,0,-.021],[X+.023*q,.055,-.033],.006,bronze);
    rod([X+.031*q,0,-.091],[X+.023*q,.055,-.077],.006,bronze);
    medallion(X+.041*q,.084,-.046,.019,brass)
   }
  }
  box(.062,.021,.076,.051,.041,.049,jade);sphere(.062,.053,.076,.019,.016,.019,jade);
  bob(.308,.077,.012,.074,.053,.047,stoneGrey);bob(.255,.109,.021,.038,.039,.039,stoneGrey);
  for(const s of each){
   for(const d of each)spindle(.309+.046*s,.032,.016+.022*d,.013,.065,stoneGrey);
   bob(.262,.108,.016+.031*s,.029,.036,.014,worn)
  }
  sweep([[.236,.106,.037,.014],[.218,.076,.058,.012],[.223,.034,.078,.008],[.25,.051,.092,.004]],stoneGrey);
  spindle(.311,.137,.014,.034,.028,worn)
 }
 function glazedCabinet(k,t,notes,w,seed){
  const tall=/Tall Case/i.test(t),duo=k==='25.0.9',antiquities=k==='5.3.5',piece=k==='23.0.6';
  const gift=/gifts|travel souvenirs/i.test(GUIDE_GROUPS[k]?.[1]||'');
  const high=tall||duo||antiquities||piece;
  const depth=high?.181:.204,H=tall?1.652:high?1.238:1.139,level=tall?.309:high?.533:.811;
  const casing=/gilded/i.test(notes)?antique:/painted/i.test(notes)?sageWood:oak;
  const textile=k==='23.0.1'||k==='23.3.19',lining=satin[seed%5];
  local(0,0,0,0,()=>{
   const y=level-.063;
   const onShelf=(fn,...args)=>local(0,level,0,0,()=>fn(...args));
   for(const d of each)for(const s of each){
    turned(foot,d*.394,.012,depth*.791*s,.051,y,casing);
    spindle(.394*d,y*.76,.791*depth*s,.023,.018,brass)
   }
   for(const s of each)box(0,.156,s*depth*.791,.803,.017,.023,casing);
   box(0,.156,0,.022,.024,depth*1.618,casing);
   bob(0,.173,0,.039,.039,.039,antique);
   box(0,level-.047,0,.908,.071,depth*2.18,casing);
   box(0,level-.021,0,.914,.014,depth*2.2,antique);
   box(0,level-.007,0,.842,.014,depth*2,lining);
   for(const s of each){
    for(const d of each){
     spindle(.419*d,(H+level)*.5,s*depth,.012,H-level+.027,antique);
     bob(.419*d,H+.016,s*depth,.016,.021,.016,casing)
    }
    box(0,H,s*depth,.874,.026,.028,casing);
    box(s*.419,H,0,.026,.026,depth*2,casing);
    box(.414*s,(H+level)/2,0,.002,H-level,depth*2,glass)
   }
   box(0,(H+level)*.5,depth,.824,H-level,.002,glass);
   box(0,(H+level)*.5,-depth,.826,H-level,.005,high?lining:glass);
   box(0,H,0,.831,.003,depth*2,glass);
   if(k==='10.1.13'){
    for(const d of each)local(d*.182,level,.016,-.134*d,()=>{
     box(0,.065,0,.274,.13,.208,black);box(0,.139,0,.281,.021,.21,black);
     edge(0,.067,.106,.253,.119,.007,.005,brass);
     for(let s of each){
      box(.084*s,.14,0,.009,.027,.218,antique);
      box(.084*s,.077,.107,.008,.14,.005,antique)
     }
     foliate(0,.071,.112,.031,brass)
    })
   }else if(antiquities){
    box(0,level+.316,0,.833,.015,.337,casing);box(0,level+.321,.168,.834,.006,.009,antique);
    local(0,level,0,0,ancientCase)
   }else if(duo||tall){
    const broc=brocade(k,'Silk',tall?GUIDE_GROUPS[k][1]:'brocade',seed);
    if(tall){
     for(let j=0;j<2;j++){
      const x=(j-.5)*.359;
      cyl(x,H-.124,0,.012,.38,brass,0,PI/2);rod([x,H-.124,-depth],[x,H-.124,0],.009,brass);
      drapeMesh(broc,(u,v)=>[x+(u-.5)*(.298+.038*cos(v*3)),level+.119+j*.156+v*(H-level-.245-j*.156),.022*cos(29*u+j)+.009*cos(v*8)],32,18);
      for(let i=-2;i<=2;i++)box(x+.056*i,H-.149,0,.015,.087,.032,antique);
      for(let i=0;i<21;i++)cyl(x+.015*(i-10),level+.096+j*.156,.022*cos(29*i/20+j)+.009,.003,.045,thread)
     }
    }else{
     drapeMesh(broc,(u,v)=>[(u-.5)*(.622+.074*cos(PI*v)),level+.018+v*.614,-.142+.014*cos(35*u)]);
     duet(-.126,level+.016,0,false);duet(.168,level+.016,.029,true)
    }
   }else if(piece){
    turned(foot,0,level,0,.098,.113,antique);
    local(0,level+.107,0,0,()=>figure(black,{veil:true,child:true,halo:true},-.13),.347)
   }else if(textile){
    // Openwork linen along a folded length of contrasting velvet.
    const accent=k==='23.0.1'?thread:cream;
    local(0,level+.033,.016,0,()=>{
     box(0,0,0,.748,.033,.279,lining);
     for(let j=-4;j<=4;j++){
      const x=j*.077;
      for(let i=0;i<8;i++){
       const a=i*PI/4;
       put(bead,accent,x+.019*cos(a),.021,-.051+.019*sin(a),.017,.01,.009,PI*.5,0,a)
      }
      put(bead,accent,x,.022,-.051,.035,.035,.017,PI/2);
      put(bead,accent,x,.022,.089,.039,.029,.031,PI/2);
      bob(x,.022,.09,.009,.002,.009,antique)
     }
     for(let d of each){
      for(let j=-17;j<=17;j++)rod([j*.018,.022,-.017],[j*.018+d*.041,.022,.062],.0016,thread);
      for(let v of [.06,-.094,-.016])box(0,.023,v+.002*d,.703,.003,.002,accent)
     }
    },1,-.146)
   }else if(k==='0.1.16'||k==='0.2.2'||/ceramics/i.test(GUIDE_GROUPS[k]?.[1]||'')){
    onShelf(porcelain,0,0,.276,.114,cream);
    if(k.startsWith('8.'))for(const d of each)onShelf(porcelain,d*.244,.03,.154,.072,d===1?celadon:cream)
   }else if(k==='0.2.6'){
    spindle(0,level+.086,0,.018,.172,antique);
    arc(.068,level+.169,0,.068,.078,-1.574,PI,gilt,.012,31);
    arc(.068,level+.119,0,.034,.028,-1.57,-4.63,antique,.01,23);
    foliate(.067,level+.147,.003,.018,cream);
    for(let y of [.042,.061,.128,.147])spindle(0,level+y,0,.023,.012,brass)
   }else if(k==='9.4.17'||gift){
    for(const d of each)onShelf(porcelain,d*.218,0,d>0?.168:.14,.071,gift?celadon:silver);
    box(0,level+.042,.079,.156,.084,.119,gift?brickWood:bronze);
    box(0,level+.088,.079,.163,.016,.127,antique);
    bob(0,level+.097,.079,.016,.009,.016,gilt);foliate(0,level+.046,.14,.022,brass)
   }else if(k==='9.4.8'||k==='9.3.28'){
    for(let j=-1;j<=1;j++)local(.194*j,level+.124,.015,-.21*j,()=>{
     box(0,0,0,.159,.215,.015,blue);edge(0,0,.011,.158,.214,.009,.009,antique);
     arc(0,.048,.021,.066,.048,0,PI,antique,.0025);
     local(0,-.09,.026,-j*.47,()=>figure(j===0?cream:j>0?celadon:thread,{halo:true,veil:j<0,beard:j>0,child:j<0},-j*.146),.111);
     for(const s of each){
      box(s*.067,-.019,.021,.004,.144,.003,antique);
      for(let l=0;l<8;l++)bob(.059*s,-.083+.016*l,.022,.004,.006,.002,cream,.46*s)
     }
    },1,-.19)
   }else{
    const dante=k==='9.2.15',napoleon=k==='15.1.11',books=/book|Dante|Authors|Crawford/i.test(t+notes);
    onShelf(volume,books?-.162:-.233,.026,seed+(books?0:2),books&&!napoleon);
    if(napoleon||!books)onShelf(letters,.005,-.032,.172,umber);
    if(dante||/horn book/i.test(t))onShelf(volume,.194,-.006,seed+3);
    else onShelf(letters,.229,.033,-.102,seed%2?umber:blue);
    if(/musicians/i.test(t)){
     local(.137,level+.099,-.111,0,()=>{
      box(0,0,0,.209,.168,.009,parchment);
      for(const d of each)for(let i=0;i<5;i++)box(0,.042*d+.007*(i-2),.006,.169,.001,.002,umber);
      for(let j=-5;j<=5;j++){
       const h=.039*(j%2?1:-1)+.012*cos(j*3);
       bob(j*.014,h,.008,.006,.004,.002,black,.34);box(j*.014+.004,h+.01,.008,.001,.019,.002,black)
      }
     },1,-.27)
    }
    if(napoleon){
     local(.129,level+.127,-.103,-.112,()=>{
      box(0,0,0,.122,.171,.015,parchment);edge(0,0,.009,.119,.167,.005,.005,wood);
      bob(.003,.006,.011,.046,.065,.002,sand);bob(0,.025,.013,.022,.029,.002,umber);bob(0,-.019,.013,.036,.019,.002,umber)
     },1,-.166)
    }
   }
  },min(1.26,w/.914));
  shadow(0,0,w,.479)
 }
 // Small groups identified in the room guides. These are representative
 // arrangements. Refer to the guide list for other objects and positions.
 function stillLife(k,t,w){
  const side=/side|stand/i.test(t),desk=/desk/i.test(t);
  const y=desk?.864:/oval/i.test(t)?.876:.849;
  function light(x,z,size=1,m=silver,branches=true){
   local(x,0,z,0,()=>{
    turned(foot,0,0,0,.073,.212,m);
    const cup=(x,y)=>{
     spindle(x,y,0,.043,.006,m);
     turned([[0,0],[.54,0],[.73,.19],[.76,.85],[1,.94],[1,1],[0,1]],x,y+.002,0,.027,.037,m);
     spindle(x,y+.113,0,.012,.148,cream);
     spindle(x,y+.19,0,.0017,.01,umber)
    };
    cup(0,.212);
    if(branches)for(const s of each){
     sweep([[0,.13,0,.009],[s*.054,.112,0,.006],[s*.103,.131,0,.009],[s*.099,.176,0,.008]],m);
     cup(.099*s,.176);bob(.067*s,.092,0,.008,.023,.008,glass)
    }
   },size)
  }
  function dish(x,z,size,m,raised=false){
   local(x,0,z,0,()=>{
    turned([[0,0],[.39,0],[.4,.012],[.47,.014],[.79,.047],[1,.055],[1,.062],[.776,.056],[.49,.023],[0,.023]],0,0,0,1,1,m);
    band(0,.057,0,.984,antique);
    if(raised){
     turned([[0,0],[.21,0],[.233,.049],[.42,.129],[.606,.366],[.583,.368],[.381,.151],[.212,.064],[0,.062]],0,.023,0,1,1,m);
     band(0,.388,0,.591,gilt)
    }
   },size)
  }
  function coffer(x,z,size,m){
   local(x,0,z,0,()=>{
    box(0,.032,0,.143,.061,.093,m);box(0,.068,0,.151,.008,.098,brass);
    box(0,.076,0,.149,.009,.097,m);bob(0,.056,.048,.008,.012,.003,antique);
    for(let d of each)edge(.04*d,.034,.047,.051,.041,.002,.003,antique);
    for(let n=0;n<7;n++)bob(.015*(n-3),.081,0,.008,.002,.016,cream,n%2?.53:-.53)
   },size)
  }
  function readingGlass(x,z){
   local(x,.009,z,.527,()=>{
    band(0,0,0,.052,silver);bob(0,0,0,.051,.004,.051,glass);
    rod([.052,0,0],[.177,0,0],.009,oak);bob(.174,0,0,.012,.011,.011,gilt)
   })
  }
  const maxWidth=side?1:desk?1.092:1.47;
  local(0,y,0,0,()=>{
   if(k==='5.1.13'){
    box(0,.019,0,.932,.037,.341,drape);
    box(0,.142,0,.909,.212,.326,glass);
    for(const s of each){
     box(0,.247,.163*s,.925,.009,.009,antique);
     box(s*.455,.247,0,.009,.009,.327,antique);
     for(const q of each)spindle(.456*s,.14,.164*q,.005,.214,brass)
    }
    const colours=[amber,mat(0x664578),celadon,clay,glass,blue];
    for(let j=0;j<6;j++){
     put(bead,thread,-.132,.049+.002*j,0,.225+.014*j,.027+.02*j,.037,PI*.5);
     for(let i=0;i<35;i++){
     const a=tau*i/35+j*.64;
     sphere(-.132+(.225+.014*j)*cos(a),.049+.002*j,(.027+.02*j)*sin(a),.009,.009,.009,colours[j])
     }
    }
    spindle(.299,.059,0,.061,.049,antique);bob(.299,.151,0,.057,.08,.058,glass)
   }else if(k==='10.0.8'){
    box(0,.012,0,.967,.021,.426,sageWood);
    for(const d of each){box(d*.473,.039,0,.023,.044,.44,brass);box(0,.039,.209*d,.938,.044,.014,brass)}
    for(let j=-1;j<=1;j++)turned([[0,0],[.48,0],[.36,.17],[.44,.32],[.694,.528],[1,1],[.883,1],[.392,.47],[0,.41]],j*.16,.025,.074,.062,.113,silver);
    for(let s of each)local(s*.314,.027,-.09,0,()=>coffer(0,0,1.051,silver));
    local(0,.027,-.1,0,()=>porcelain(0,0,.186,.063,brass))
   }else if(k==='12.0.10'){
    local(-.441,.017,0,.401,()=>figure(marble,{beard:true},.285),.29);spindle(-.441,.009,0,.106,.018,marble);
    turned([[0,0],[.82,0],[1,1],[.909,1],[.79,.082],[0,.057]],-.169,0,.074,.072,.161,glass);
    for(let i=0;i<4;i++)spindle(-.212+.027*i,.143,.073,.006,.213+.036*cos(i),cream);
    band(-.169,.152,.074,.071,antique);
    put(bead,bronze,.068,.012,.108,.109,.068,.069,PI/2);box(.066,.012,.106,.121,.009,.009,bronze);
    turned([[0,0],[.71,0],[.75,.131],[.664,.26],[.878,.878],[1,.915],[1,1],[.836,1],[.482,.29],[0,.251]],.392,0,-.03,.109,.153,bronze);
    rod([.37,.064,-.03],[.493,.273,-.03],.022,bronze);bob(.499,.278,-.03,.022,.028,.023,bronze)
   }else if(k==='18.2.19'){
    for(const d of each)light(.562*d,-.101,.922);
    dish(-.279,.087,.142,cream,true);dish(.014,.064,.113,bronze,true);
    dish(.273,.091,.126,black,true);dish(.197,-.153,.101,blue);
    turned(foot,-.139,0,-.132,.051,.119,glass);bob(-.139,.151,-.132,.05,.061,.05,glass)
   }else if(k==='18.1.12'){
    coffer(-.521,-.103,1.23,oak);volume(-.329,.108,1);coffer(-.18,-.099,1.04,wood);
    volume(.116,-.077,2,true);volume(.321,.129,3);
    sweep([[-.126,.013,.123,.004],[-.023,.019,.162,.014],[.034,.016,.074,.015],[.143,.017,.106,.012],[.179,.043,.161,.009]],stoneGrey);
    bob(.183,.045,.161,.019,.011,.016,stoneGrey,.136);
    for(let i=0;i<2;i++){
     const x=.367+i*.117;
     spindle(x,.038,-.117,.05,.076,i?jade:black);
     band(x,.061,-.117,.05,gilt)
    }
    light(.599,.052,.863,brass,false)
   }else if(k==='18.1.10'){
    light(-.572,-.093,.961,silver,false);coffer(-.366,-.076,.974,black);
    readingGlass(-.426,.09);coffer(-.165,.055,.898,silver);volume(.003,-.103,0);
    dish(.082,.134,.107,silver);
    for(const s of each){
     const x=.229+s*.017;rod([x,.041,.033],[x+.047*s,.276,.033],.0027,cream);
     bob(x+.033*s,.221,.033,.014,.07,.004,thread,-s*.246)
    }
    spindle(.225,.051,.033,.039,.103,brickWood);band(.225,.103,.033,.039,antique);
    coffer(.359,-.101,.891,silver);volume(.448,.094,3);volume(.614,.094,0)
   }else if(k==='0.1.9'){
    dish(-.329,-.072,.139,silver);
    for(let j=-2;j<=2;j++){
     const x=-.329+.032*j;
     put(bead,bronze,x,.011,-.121,.014,.014,.058,PI*.5);box(x,.011,-.079,.005,.006,.064,bronze);box(x+.005,.011,-.047,.011,.004,.009,bronze)
    }
    coffer(-.107,.067,.79,cream);coffer(.044,-.113,.74,brass);
    bob(.179,.044,.047,.071,.048,.046,bronze);bob(.136,.109,.05,.026,.03,.023,bronze);
    rod([.14,.109,.05],[.195,.051,.044],.021,bronze);bob(.109,.112,.053,.032,.007,.014,bronze);
    volume(.363,-.007,0)
   }else if(k==='10.0.13'){
    porcelain(-.426,-.042,.187,.071,celadon);
    turned([[0,0],[1,0],[.7,1],[0,1]],-.426,.18,-.042,.124,.131,parchment);
    for(let i=0;i<4;i++)local(-.23,i*.039,-.071,0,()=>coffer(0,0,.718,black));
    dish(-.149,.108,.071,brass,true);light(.021,-.103,.74,silver,false);
    coffer(.078,.056,.781,cream);readingGlass(.193,.103);
    porcelain(.201,-.077,.153,.057,jade);coffer(.372,-.092,.956,black);coffer(.401,.016,.67,silver);
    for(const d of each){
     box(.452*d,.133,-.262,.18,.263,.109,sageWood);edge(.452*d,.135,-.202,.154,.224,.007,.014,antique);
     sphere(.424*d,.126,-.189,.011,.011,.011,gilt)
    }
   }else if(k==='23.0.13'||k==='23.1.4'){
    light(-.421,-.081,.794,glass,false);
    bob(-.259,.124,-.106,.089,.12,.01,silver);put(bead,antique,-.259,.124,-.104,.089,.12,.116);
    coffer(-.216,.078,.823,black);coffer(-.033,.089,.996,silver);
    porcelain(.027,-.101,.184,.071,cream);porcelain(.331,-.068,.126,.044,silver);
    for(let j=0;j<7;j++){
     const x=.028+.108*sin(93*j),h=.257+.062*cos(j*3.34);
     rod([.028,.155,-.104],[x,h,-.102],.0024,green);
     foliate(x,h,-.1,.024,j%2?red:amber,7)
    }
    for(const s of each)turned([[0,0],[1,0],[.619,.292],[.511,.616],[.309,.709],[.107,1],[0,1]],.187+s*.042,0,.066,.039,.097,bronze);
    coffer(.383,.114,.765,cream)
   }else if(k==='8.0.29'||k==='8.1.9'){
    porcelain(-.29,-.093,.249,.119,cream);dish(.079,-.066,.206,mat(0x623e7b));
    coffer(.536,.119,.965,brass);coffer(.381,-.03,.94,wood)
   }else if(k==='18.0.11'){
    turned(foot,0,0,0,.104,.213,silver);bob(0,.221,0,.116,.051,.107,silver);
    sweep([[.08,.219,0,.036],[.176,.251,0,.023],[.226,.261,0,.014]],silver);
    arc(-.103,.269,0,.048,.046,0,1.58*PI,silver,.009);
    bob(0,.279,0,.068,.023,.068,silver);spindle(0,.308,0,.014,.031,brass)
   }else{
    const single=/night/i.test(t);
    light(single?0:-.232,-.032,1.16);
    if(!single) {
     if(k==='12.1.7'){
      box(.241,.078,0,.271,.156,.18,clay);box(.241,.172,0,.287,.036,.207,clay);
      edge(.241,.08,.094,.235,.119,.009,.007,brickWood);foliate(.241,.08,.105,.039,clay)
     }else dish(.225,.022,.166,k.startsWith('4.')?bronze:silver)
    }
   }
  },min(1,w/maxWidth))
 }

 function writingDesk(k,w){
  const venice=k==='10.0.13',blueRoom=k==='0.1.9',woodwork=venice?sageWood:blueRoom?oak:brickWood;
  const apron=venice?antique:umber;
  box(0,.834,0,w,.057,.656,woodwork);
  box(0,.798,0,.991*w,.014,.646,apron);
  box(0,.716,0,w*.92,.162,.552,woodwork);
  for(const s of each){
   const x=s*w*.225;
   box(x,.716,.282,w*.44,.133,.019,woodwork);
   edge(x,.716,.296,w*.396,.103,.008,.009,antique);
   bob(x,.726,.307,.023,.014,.011,brass);medallion(x,.705,.314,.023,brass);
   for(const d of each){
    const X=.423*w*s,Z=d*.229;
    sweep([[X,.011,Z,.025],[X-s*.013,.116,Z,.016],[X-s*.051,.261,Z,.021],[X+s*.015,.559,Z,.037],[X,.657,Z,.046]],woodwork);
    bob(X,.016,Z,.031,.015,.031,apron)
   }
  }
  if(blueRoom){
   for(const s of each){
    box(0,.863,s*.293,.948*w,.001,.011,antique);
    box(s*w*.475,.863,0,.011,.001,.594,antique);
    for(let i=-8;i<=8;i++){
     const x=i*.049;
     bob(x,.8633,s*.261,.028,.001,.009,i%2?mapleInlay:apron,0,0,.489*s*(i%2?1:-1))
    }
   }
  }
 }
 const mapleInlay=mat(0xb48654,{roughness:.56});
 function tables(t,notes,w){
  const oct=/octagonal/i.test(t),oval=/oval|round|semi.circular|tilt.top|tip.top|tripod/i.test(t),n=oct?8:40;
  const base=material(notes,oak),top=/marble|stone/i.test(notes)?marble:wood;
  if(oval||oct){
   put(oct?octagon:roundPost,top,0,.84,0,w*.5,.071,min(.383,w*.5));
   put(oct?octagon:roundPost,brass,0,.795,0,w*.476,.021,min(.371,w*.474));
   turned(foot,0,.081,0,.161,.71,oak);
   for(let i=0;i<3;i++)local(0,0,0,i*tau/3,()=>{
    line([[0,.264,0],[.108,.205,0],[.279,.152,0],[.343,.031,0]],.04,oak);
    sphere(.342,.04,0,.063,.039,.049,brass)
   });
  }else{
   const d=/console|side|stand/i.test(t)?.443:.688;
   box(0,.819,0,w,.059,d,top);box(0,.778,0,w*.974,.029,d*.951,brass);
   box(0,.707,0,w*.871,.127,d*.822,oak);
   edge(0,.702,d*.421,w*.796,.073,.012,.021,brass);
   for(let s of each){
    sphere(s*w*.207,.711,d*.443,.024,.024,.021,gilt);
    if(/refectory|writing/i.test(t))box(s*w*.39,.189,0,.049,.074,d*.88,base);
    for(let v of each){
     const x=s*w*.395,z=d*.366*v;
     if(/console|carved|de wolfe/i.test(t+notes)){
      line([[x,.704,z],[x+s*.076,.611,z+.041*v],[x+.048*s,.39,z+.02*v],[x-.011*s,.133,z],[x+.028*s,.038,z]],.031,base);
      sphere(x+s*.074,.599,z+.041*v,.045,.083,.047,brass);
      sphere(x+.027*s,.04,z,.057,.041,.046,base)
     }else turned(foot,x,0,z,.091,.698,base);
    }
   }
   if(/refectory/i.test(t))box(0,.189,0,w*.8,.073,.078,base)
  }
  shadow(0,0,w*1.322,.918)
 }
 const octagon=new T.CylinderGeometry(1,1,1,8);
 function keys(t,w){
  const spinet=/spinet/i.test(t);
  const count=spinet?31:19,u=w*.886/count;
  for(const s of each)for(const v of each)turned(foot,s*w*.415,0,.202*v,.069,.74,oak);
  if(spinet){
   // The narrow treble end of the case tapers behind the keyboard.
   const soundboard=mat(0xa87545,{roughness:.53}),rail=mat(0x452615,{roughness:.44});
   const body=[[-.5*w,-.284],[.5*w,-.284],[.5*w,.009],[.267*w,.182],[-.346*w,.41],[-.5*w,.41]];
   local(0,.797,0,0,()=>shape(body,rail,0,0,0,.16),1,-PI/2);
   local(0,.957,0,0,()=>shape(body,soundboard,0,0,0,.014),1,-PI/2);
   box(0,.764,0,w,.091,.567,rail);
   for(let i=1;i<5;i++){
    const [x,z]=body[i], [X,Z]=body[(i+1)%body.length];
    rod([x,.98,-z],[X,.98,-Z],.012,rail);
    rod([x,.992,-z],[X,.992,-Z],.002,brass)
   }
   // Vary string length with the bent side. The rose lies in the soundboard.
   const back=x=>x<-.346?.375:x<.267?.375-(x+.346)*.372:.147-(x-.267)*.742;
   for(let i=0;i<count;i++){
    const x=(i+.5-count*.5)*u,b=back(x/w);
    spindle(x,.981,-b,.004,.024,brass);
    rod([x,.989,.018],[x,.99,-b],.00092,brass);
    if(i){
     const edge=back((x-u)/w);
     rod([x-u,.98,-edge+.015],[x,.98,-b+.015],.007,rail)
    }
   }
   box(0,.992,.018,w,.036,.022,rail);
   box(0,1.008,.029,w,.003,.004,brass);
   for(const s of each)box(w*.471*s,.988,.161,w*.058,.047,.27,rail);
   local(-w*.226,.973,-.154,0,()=>{
    put(disc,umber,0,0,0,.067,.067,1);
    for(let i=0;i<9;i++)medallion(.029*cos(i*tau/9),.029*sin(i*tau/9),.001,.026,brass);
    medallion(0,0,.001,.062,brass)
   },1,-PI/2);
  }else{
   box(0,.82,0,w,.133,.522,wood);box(0,.913,0,w*.917,.065,.345,oak);
   for(let i of each)bob(i*w*.345,.975,0,.14,.089,.137,wood);
   rod([-w*.423,1.026,0],[w*.422,1.026,0],.003,silver);
   for(const s of each)box(s*w*.415,.975,0,.021,.119,.113,brass)
  }
  box(0,.934,.209,w,.04,.218,oak);box(0,.849,.301,w,.144,.045,oak);
  for(let i=0;i<count;i++){
   const x=(i+.5-count*.5)*u;
   box(x,.981,.19,u*.942,.043,.18,spinet?black:ivory);
   if([0,1,3,4,5].includes(i%7)&&i<count-1)box(x+u*.5,1.013,.161,u*.56,.034,.103,spinet?ivory:black)
  }
  box(0,.898,.327,w*.954,.012,.008,brass);shadow(0,0,w*1.133,.956)
 }
 function cabinets(t,w,notes,seed){
  const small=/cassone|chest(?! of drawers)|strongbox/i.test(t),desk=/bureau|desk|commode/i.test(t),inlay=/inla|gild|boulle|lacquer/i.test(notes);
  const h=small?.583:desk?.863:1.326,z=.243,finish=/lacquer/i.test(notes)?black:oak;
  box(0,h*.529,0,w*.946,h*.854,z*2,finish);
  box(0,h-.042,0,w,.084,z*2.23,/marble/i.test(notes)?marble:wood);
  box(0,h-.091,0,w*.985,.024,z*2.16,inlay?brass:umber);
  const cols=small?1:desk?2:2+seed%2,rows=desk?3:1,sw=.876*w/cols,sh=h*.692/rows;
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   const x=sw*(i-(cols-1)*.5),y=h*.492+sh*(j-(rows-1)*.5);
   box(x,y,z,sw*.96,sh*.96,.035,wood);
   edge(x,y,z+.025,sw*.867,sh*.812,.014,.018,inlay?brass:umber);
   if(!desk){
    box(x,y,z+.025,sw*.696,sh*.676,.022,finish);
    for(const s of each)for(const q of each)sphere(x+sw*.293*s,y+sh*.268*q,z+.047,.033,.016,.013,brass,q*s*.72)
   }
   sphere(x,y+.012,z+.054,.018,.019,.017,gilt);donut(x,y-.013,z+.06,.027,brass)
  }
  for(const s of each)for(const v of each)sphere(s*w*.389,.076,v*.169,.066,.089,.064,finish);
  shadow(0,0,w*1.22,.914)
 }

 // Small objects from the Macknight, Dutch, Little Salon and Yellow rooms.
 // These studies use the media and decorative features in the room entries.
 function cabinetStudy(k,w){
  plinth(0,0,.82,min(.288,w*.43),oak);
  local(0,.823,0,0,()=>{
   if(k==='4.2.3'){
    const salt=mat(0x714a35,{roughness:.32,bumpMap:stone,bumpScale:.0026}),light=mat(0x926343,{roughness:.36}),cut=mat(0x462c1f);
    turned([[0,0],[.61,0],[.688,.035],[.632,.087],[.845,.182],[1,.359],[.964,.473],[.865,.576],[.515,.716],[.319,.78],[.296,.912],[.352,.931],[.359,.98],[.32,1],[.241,.98],[.223,.823],[0,.8]],0,0,0,.17,.493,salt);
    for(const [y,r] of [[.02,.114],[.448,.054],[.459,.061],[.472,.062]])band(0,y,0,r,light);
    sweep([[0,.437,-.042,.019],[0,.426,-.119,.026],[0,.356,-.168,.026],[0,.302,-.161,.021],[0,.25,-.135,.009]],salt,[1,0,0],7,18);
    // Pressed mask on the neck and applied roundel on the belly.
    bob(0,.372,.059,.066,.073,.034,light);
    for(let s of each){
     bob(.025*s,.39,.089,.017,.009,.005,cut);sphere(.025*s,.391,.093,.009,.006,.003,light);
     sphere(.025*s,.406,.087,.029,.007,.008,salt,.176*s);
     bob(.024*s,.35,.094,.03,.009,.011,salt,-.376*s);
     for(let i=0;i<4;i++){
      const x=(.007+i*.014)*s;
      sweep([[x,.351,.088,.01],[x*1.237,.319,.125,.009],[x*.539,.272+i*.009,.153,.004]],light,[1,0,0])
     }
    }
    sphere(0,.373,.093,.011,.023,.011,salt);
    sphere(0,.361,.098,.015,.009,.01,light);
    for(let j=0;j<2;j++)medallion(0,.18,.16,.065+j*.009,light);
    for(let i=0;i<9;i++)sphere(.033*sin(i*tau/9),.179+.033*cos(i*tau/9),.17,.01,.028,.007,light,-i*tau/9);
    return
   }
   if(k==='25.h.13304'){
    const glaze=mat(0x101416,{roughness:.123,metalness:.16});
    turned([[0,0],[.51,0],[.555,.04],[.547,.083],[.79,.241],[.931,.39],[1,.523],[.972,.638],[.887,.708],[.568,.765],[.417,.818],[.392,.945],[.463,.987],[.465,1],[.414,1],[.333,.944],[.315,.833],[0,.744]],0,0,0,.172,.532,glaze);
    band(0,.529,0,.08,bronze);band(0,.015,0,.094,glaze);return
   }
   if(k==='8.h.13419'){
    const lacquer=mat(0x7b4119,{roughness:.26,metalness:.27});
    // Five nested cases with paired cords, sliding bead and toggle.
    for(let i=0;i<5;i++){
     const y=.032+i*.06;
     box(0,y,0,.148,.058,.07,lacquer);
     for(const s of each){spindle(.074*s,y,0,.035,.059,lacquer);spindle(.112*s,y,0,.004,.062,red)}
     box(0,y+.027,.035,.161,.002,.002,brass)
    }
    line([[-.112,.301,0],[0,.426,0],[.112,.301,0]],.005,red);
    spindle(0,.449,0,.006,.104,red);bob(0,.417,0,.021,.028,.021,jade);
    bob(-.009,.503,0,.059,.024,.028,ivory,.45);sphere(-.043,.512,.004,.025,.021,.021,ivory);
    line([[-.086,.029,.037],[-.022,.127,.037],[.046,.167,.037],[.056,.282,.037]],.004,brass);
    for(let j=0;j<4;j++){
     const x=-.053+j*.035,y=.082+j*.058;
     for(let i=0;i<5;i++)sphere(x+.015*cos(i*tau/5),y+.015*sin(i*tau/5),.04,.012,.006,.003,j%2?gilt:ivory,i*tau/5)
    }
    return
   }
   if(k==='10.h.11506'){
    spindle(0,.051,0,.116,.102,silver);
    for(let i=0;i<12;i++)local(0,0,0,i*tau/12,()=>{
     bob(.109,.052,0,.036,.05,.038,silver);bob(.107,.106,0,.038,.018,.036,silver);
     for(let j=-2;j<=2;j++)sphere(.144,.054+.018*sin(j*1.26),.018*cos(j*1.26),.003,.008,.006,j%2?gilt:silver)
    });
    spindle(0,.109,0,.103,.033,silver);band(0,.126,0,.093,gilt);
    for(let i=0;i<14;i++)sphere(.055*cos(i*tau/14),.128,.055*sin(i*tau/14),.042,.007,.012,silver,0,0,-i*tau/14);
    turned(foot,0,.126,0,.027,.04,gilt);return
   }
   if(k==='4.h.13077'){
    local(-.123,0,0,0,()=>{
    const profile=[[0,0],[.8,0],[.973,.184],[1,.831],[1,1],[.944,1],[.925,.22],[0,.211]];
    turned(profile,0,0,0,.116,.088,silver);
    spindle(0,.021,0,.103,.005,gilt);band(0,.085,0,.114,gilt);
    });
    local(.124,0,-.011,0,()=>{
     turned([[0,0],[1,0],[1,.23],[.862,.574],[0,1]],0,0,0,.119,.039,silver);
     for(let j=0;j<7;j++)sphere(.057*cos(j*tau/7),.027,.057*sin(j*tau/7),.05,.009,.013,silver,0,0,-j*tau/7)
    });return
   }
   // Open fragment of enameled glass. Leave the lost inscription to the museum photograph.
   const profile=[[.093,0],[.125,.06],[.211,.271],[.215,.29],[.205,.29],[.199,.27],[.116,.061],[.084,0]];
   const piece=new T.LatheGeometry(profile.map(([a,b])=>new T.Vector2(a,b)),46,-1.218,2.436);
   put(piece,mat(0xa49473,{roughness:.219,metalness:.213,side:T.DoubleSide}),0,0,0,1,1,1);
   for(const y of [.037,.062,.229,.263,.281]){
    const r=.1+.402*y;
    line(Array.from({length:35},(_,j)=>[r*sin((j-17)*.071),y,r*cos((j-17)*.071)]),.004,y===.263?blue:gilt)
   }
   for(let j=-5;j<=5;j++)local(0,0,0,j*.213,()=>sphere(0,.149,.162,.011,.056,.005,blue,.16*j,.384));
  },k==='4.h.13077'?.765:min(1,w/.398))
 }
 // Shape the jaw, sockets, nose and mouth together so their profiles read in
 // raking light. Share the index buffers across the smaller relief figures.
 const casts=new Map();
 const bell=x=>Math.exp(-x*x);
 function surface(id,m,fn,n=64,steps=48){
  if(!casts.has(id)){
   const coords=[],uv=[],ix=[];
   for(let i=0;i<=steps;i++)for(let j=0;j<n;j++){
    const a=j*tau/n,p=fn(a,i/steps);
    coords.push(...p);uv.push(j/n,i/steps);
    const u=i*n+j,v=i*n+(j+1)%n;
    if(i<steps)ix.push(u,v,u+n,v,v+n,u+n)
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(coords,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
   casts.set(id,g)
  }
  put(casts.get(id),m,0,0,0,1,1,1)
 }
 const jaw=new T.CatmullRomCurve3([
  [0,-.14,.002],[.034,-.134,.041],[.057,-.111,.069],
  [.081,-.076,.092],[.099,-.036,.108],[.105,.003,.116],[.107,.045,.114],
  [.103,.079,.106],[.081,.116,.09],[.048,.137,.06],[0,.144,.002]
 ].map(p=>V(...p)),false,'catmullrom',.44);
 function portrait(m,beard=false,veil=false,diadem=false,style=''){
  const elder=style==='cellini',sitter=style==='ladd',hero=elder||sitter;
  const shadow=m===marble?worn:hero?patina:umber;
  surface('face-'+(hero?style:'relief'),m,(a,t)=>{
   const p=jaw.getPoint(t),y=p.y,x=p.x*sin(a)*(elder?1.046:1),u=abs(x);
   const f=max(0,cos(a)),center=-.009+.082*bell((y+.14)/.072);
   let z=center+p.z*cos(a);
   z+=f*(.011*bell((u-.05)/.032)*bell((y+.037)/.024)
    -.012*bell((u-.043)/.026)*bell((y+.003)/.013)
    +.01*bell((u-.043)/.033)*bell((y-.019)/.012));
   z+=f*(bell(x/(elder?.014:.011))*(.014*bell(y/.032)+.023*bell((y+.035)/.024)+.018*bell((y+.049)/.011))
    +.014*bell((u-.014)/.01)*bell((y+.051)/.008)
    +.006*bell(u/.038)*bell((y+.076)/.02));
   const lip=y+.078-.003*bell((u-.024)/.008);
   z+=f*bell(u/.024)*(.007*bell((lip-.004+.002*bell(x/.006))/.004)
    +.006*bell((lip+.006)/.005)-.002*bell(lip/.002));
   z+=f*(.008*bell((y+.117)/.014)*bell(x/.022)-.006*bell((y+.098)/.006)*bell(x/.024));
   return [x,y,z]
  },hero?108:44,hero?88:32);
  for(let s of each){
   local(s*.043,-.003,.091,s*.385,()=>{
    sphere(0,0,0,.026,.011,.009,m);
    sphere(0,.001,.008,.006,.006,.0015,shadow);
    sphere(0,.001,.009,.003,.003,.001,m);
    if(hero){
     sweep([[-.028,-.001,0,.0002],[-.014,.008,.007,.003],[0,.009,.009,.003],[.018,.006,.006,.002],[.028,-.001,0,.0002]],m);
     sweep([[-.027,0,0,.0004],[-.014,-.006,.007,.002],[.003,-.008,.009,.002],[.02,-.005,.005,.0015],[.027,0,0,.0002]],m);
     sweep([[-.033*s,.016,.005,.001],[-s*.014,.022,.011,.004],[s*.011,.024,.011,.004],[.038*s,.013,.001,.0006]],m)
    }
   });
   sphere(.102*s,-.024,-.011,.017,.034,.024,m,s*.09);
   sphere(.117*s,-.022,-.01,.004,.02,.012,shadow);
   sphere(.116*s,-.021,-.007,.006,.014,.006,m);
   if(hero)sphere(s*.012,-.055,.124,.005,.002,.003,shadow)
  }
  if(hero)sweep([[-.028,-.076,.107,.0002],[-.015,-.078,.112,.0011],[0,-.079,.115,.001],[.017,-.077,.112,.001],[.028,-.076,.107,.0002]],shadow);
  if(veil){
   bob(0,.086,-.048,.131,.093,.146,m);
   for(let s of each)for(let j=0;j<3;j++)bob(s*(.114+j*.012),-.081,-.066+j*.056,.035,.216,.049,m,.151*s)
  }else{
   surface('locks-'+(hero?style:'relief'),m,(a,t)=>{
    const f=cos(a),part=1.87-.806*f-.146*f*f+(elder?-.278:sitter?.149*bell(sin(a)/.23):0);
    const v=part*(1-t),u=a-.56*t-.122*sin(a*3+v*6),l=(1+.032*sin(27*u)+.011*cos(54*u))*(sitter?1.089:1)*(.736+.264*min(1,t*15));
    return [.118*l*sin(v)*sin(a),.022+.142*l*cos(v),-.014+.133*l*sin(v)*f]
   },hero?120:42,hero?44:16);
   if(sitter){
    bob(.003,.009,-.135,.087,.092,.074,m);
    for(let i=0;i<11;i++)sphere(.063*sin(i*.571),.016+.071*cos(i*.571),-.167,.032,.049,.046,m,-i*.571)
   }
  }
  if(beard&&!elder){
   for(let i=-4;i<=4;i++)sphere(i*.02,-.126+.0017*i*i,.079-.002*i*i,.019,.072-.001*i*i,.025,m,-i*.08);
   for(let s of each)sphere(s*.036,-.074,.107,.035,.011,.011,m,-s*.37)
  }
  if(diadem){
   spindle(0,.151,0,.096,.03,gilt);
   for(let i=0;i<8;i++)put(cone,brass,.087*cos(i*PI/4),.187,.087*sin(i*PI/4),.023,.075,.023)
  }
 }
 const patina=mat(0x281f19,{metalness:.49,roughness:.44});
 function portraitBust(k,w){
  const elder=k==='21.1.17',m=mat(elder?0x493d34:0x414341,{metalness:.58,roughness:.38});
  plinth(0,0,.73,min(.328,w*.419),oak);
  local(0,.735,0,0,()=>{
   spindle(0,.026,0,.19,.052,patina);
   turned([[0,0],[1,0],[.97,.11],[.681,.183],[.484,.327],[.463,.678],[.714,.886],[.821,1],[0,1]],0,.047,0,.158,.164,m);
   const outline=new T.CatmullRomCurve3([
    [.091,.192,.078],[.172,.227,.117],[.247,.298,.144],[.311,.387,.136],[.323,.424,.122],
    [.291,.454,.107],[.166,.506,.101],[.112,.548,.085],[.089,.605,.084],[.094,.708,.091]
   ].map(p=>V(...p)));
   surface('bust-'+k,m,(a,t)=>{
    const p=outline.getPoint(t),fold=bell((t-.332)/.221)*(.008*cos((a+t*.254)*18)+.004*sin(a*33+2*t));
    return [(p.x+fold)*sin(a),p.y+.062*t*t*max(0,-cos(a)),(p.z+fold)*cos(a)]
   },104,46);
   if(elder){
    for(let i=0;i<5;i++)band(0,.524+.008*i,0,.151-i*.004,m,.73);
   }else{
    for(let s of each)sweep([[.248*s,.46,0,.003],[.213*s,.463,.081,.026],[.157*s,.409,.122,.016],[.062*s,.298,.15,.012],[0,.262,.135,.002]],m)
   }
   local(0,.758,.019,elder?-.394:.248,()=>{
    portrait(m,elder,false,false,elder?'cellini':'ladd');
    if(elder){
     for(let j=-7;j<=7;j++){
      const a=.013*j,h=.328-.0014*j*j,z=.078-.001*j*j;
      sweep([[a,-.057,z,.003],[a*.96,-.121,z+.039,.018],[a*.84+.006*sin(j),-.177,z+.056,.016],[a*.812+.009*sin(j),-.211,z+.065,.017],[a*.577-.007*cos(j),-h+.021,z+.078,.009],[a*.624,-h,z+.094,.001]],m,[1,0,0],6,12)
     }
     for(let s of each)sweep([[0,-.067,.116,.002],[.025*s,-.072,.128,.01],[.044*s,-.092,.127,.012],[.062*s,-.125,.116,.005],[.072*s,-.118,.124,.001]],m)
    }
   },1.323,.044,-.053)
  },min(1,w/.678))
 }
 function limb(a,b,c,m,r){
  // The forearm tapers toward the wrist. A continuous cross section softens the elbow.
  const p=V(...a),q=V(...b),u=V(...c);
  const span=(x,y,t,rad)=>[...x.clone().lerp(y,t).toArray(),r*rad];
  sweep([span(p,q,-.04,.726),span(p,q,.18,1.063),span(p,q,.52,.928),span(p,q,.847,.713),span(p,q,1,.752),span(q,u,.316,.771),span(q,u,.65,.58),span(q,u,1,.448)],m,[0,0,1],3,10)
 }
 function robe(m,tilt,style){
  // Flutes converge around the hip and fan out at the hem. A second,
  // shallower set of ridges follows the diagonal fall of the mantle.
  const pose=Math.round(tilt*5),flare=style.dance?1:0;
  const profile=new T.CatmullRomCurve3([
    [.02,.129,.03],[.204,.124,.158],[.202,.197,.153],[.177,.393,.139],
    [.147,.604,.136],[.171,.707,.132],[.146,.822,.111],[.172,.961,.128],
    [.211,1.055,.127],[.178,1.123,.089],[.073,1.16,.064],[.046,1.198,.047]
  ].map(p=>V(...p)),false,'catmullrom',.425);
  surface('robe-'+pose+'-'+flare,m,(a,t)=>{
   const p=profile.getPoint(t),y=p.y,lift=flare*.169*bell((y-.152)/.372);
   const fold=a+.136*cos(7*y+a)+pose*.067*y;
   const hem=.014*sin(15*fold)+.006*cos(29*fold-.315)+.007*cos(a*5);
   const gather=.012*cos(61*y-5*sin(a))+.009*cos(31*y+3*cos(a));
   const drape=hem*min(1,max(0,(.783-y)*1.965))+gather*bell((y-.948)/.211);
   return [sin(a)*(p.x+drape+lift*.46)+pose*.033*min(1,y)-lift*.478,
    y+(hem*1.524+.024*sin(3*a))*bell((y-.112)/.083),cos(a)*(p.z+drape)]
  },80,41)
 }
 function figure(m,style,tilt=0){
  const {dance,child,halo,beard,missing,veil,diadem,wing}=style;
  const accent=style.trim||(m===marble?worn:m===bronze?umber:gilt),skin=style.face||m;
  const x=tilt*.19;
  // Narrow folds over the supporting leg, opening towards the free foot.
  for(const s of each){
   const z=s===1?.048:-.055;
   const a=s*.117-(dance&&s<0?.124:0);
   const knee=s*.134+tilt*.085;
   sphere(a,.046,z+.073,.058,.046,.119,m,.017,0,-s*.168);
   rod([a,.058,z],[dance?knee:s*.086,dance?.404:.219,dance?z+.042:z*.726],.045,m);
   if(dance)rod([knee,.404,z+.042],[s*.064+x,.727,0],.082,m)
  }
  robe(m,tilt,style);
  band(x,.826,0,.148,accent,.787);band(x,.843,0,.154,m,.795);
  cyl(x,1.174,0,.066,.172,skin);
  local(x,1.33,.008,tilt*.62,()=>portrait(skin,beard,veil,diadem),1,style.bow||.029,-tilt*.25);
  if(halo)medallion(x,1.35,-.119,.207,accent);
  for(const s of each){
   if(wing)for(let i=0;i<8;i++){
    const t=i/7;
    sweep([[s*.078,.938,-.057,.026],[s*(.137+.069*t),1.093,-.121,.077],[s*(.166+.257*t),1.347,-.153,.067],[s*(.214+.352*t),1.636-.261*t,-.216,.036],[s*(.216+.386*t),1.781-.371*t,-.23,.001]],m,[0,0,1],4,8)
   }
   if(missing===s)continue;
   const a=[s*.166+x,1.061,0],b=[s*(dance?.315:.219),dance?1.04+s*.182:.84,.084],c=[s*(dance?.431:.097),dance?1.04+s*.368:.963+s*.079,.172];
   
   if(style.face){
    if(style.prayer){c.splice(0,3,.024*s+x,1.031,.232);b[0]*=.926;b[1]=.82}
    else if(style.sorrow){
     if(style.sorrow===s){c.splice(0,3,.088*s+x,1.24,.129);b.splice(0,3,.208*s+x,.935,.193)}
     else c.splice(0,3,.063*s,.739,.187)
    }
    else if(style.wing&&s>0){c.splice(0,3,.324+x,1.122,.238);b.splice(0,3,.247,.936,.112)}
    else if(child&&s>0){c.splice(0,3,.197,1.036,.184);b.splice(0,3,.303,.889,.086)}
    else if(style.rest===s){b[0]=s*.211;b[1]=.82;c.splice(0,3,s*.186,.595,.097)}
    else if(style.gift){c.splice(0,3,s*.117,.943,.192)}
    else if(s===1){c.splice(0,3,x-.014,1.061,.155);b[1]=.859}
   }
   if(style.bishop&&s<0)c.splice(0,3,-.338,1.026,.169);
   if(style.cross){b.splice(0,3,s*.337,1.108,.032);c.splice(0,3,s*.519,1.138,.047)}
   if(style.procession){b[1]+=.128*sin(style.procession*5+s);c[0]*=1.41;c[1]-=.27*cos(style.procession*6+s)}
   limb(a,b,c,m,.064);
   const turn=style.cross?1.413*s:style.rest===s?3.06:style.prayer?-.074*s:style.sorrow===s?-.258*s:style.gift?-.08*s:-s*.681;
   bob(...c,.038,.064,.031,skin,turn);
   if(style.face&&!style.cross&&!style.wing&&missing==null){
    local(...c,0,()=>{
     for(let n=-1;n<=1;n++)bob(.017*n,.037-.008*abs(n),.009,.009,.045,.014,skin,-n*.065);
     bob(-s*.031,.007,.013,.014,.032,.018,skin,s*.343)
    },1,0,turn)
   }
   if(style.wing||style.cross||missing){
    for(let n=0;n<4;n++)sphere(c[0]+.013*s*(n-1.5)+.021*s,c[1]+.032,c[2]+.015,.008,.032,.009,skin,-.61*s)
   }
  }
  if(child)local(.159,1.138,.163,.32,()=>{
   bob(0,0,0,.069,.104,.059,m);local(0,.137,0,0,()=>portrait(skin),.473);
   for(let s of each){rod([s*.03,-.067,0],[.079*s,-.156,.036],.024,m);rod([s*.05,.051,0],[s*.104,.09,.04],.019,m)}
  })
 }
 function bust(t,notes,w,m,k){
  if(k==='21.1.17'||k==='10.1.17'){portraitBust(k,w);return}
  const torso=/torso/i.test(t),head=/\bhead\b/i.test(t),herm=/herm/i.test(t),beard=/bindo|bishop|man\b|greek scholar|senator|christ/i.test(t)&&!/woman/i.test(t);
  plinth(0,0,.73,min(.328,w*.419),oak);
  local(0,.74,0,0,()=>{
   spindle(0,.035,0,.195,.07,m);turned(foot,0,.06,0,.139,.184,m);
   if(torso){
    bob(.015,.447,-.023,.158,.273,.105,m,-.16);
    bob(.004,.717,0,.207,.19,.121,m,.18);
    for(let s of each){
     sphere(.071*s,.741,.084,.095,.057,.051,m,.17*s);
     sphere(.19*s,.787+.029*s,0,.073,.091,.093,m);
     bob(.114*s,.259,-.009,.089,.141,.09,m,.25*s)
    }
    if(/Dionys[uo]s/i.test(t))cyl(.259,.248,0,.062,.492,m);
    cyl(0,.898,0,.072,.099,m,.22);return
   }
   if(!head){
    if(herm)box(0,.352,0,.321,.341,.185,m);
    else{
     bob(0,.379,0,.245,.177,.131,m);bob(0,.441,-.013,.328,.117,.122,m);
     for(let i=-3;i<=3;i++)sphere(i*.076,.374+.004*i*i,.11-.005*i*i,.041,.113,.024,m,i*.122);
     if(beard)for(let side of each)for(let i=0;i<5;i++)sphere(side*(.121+i*.023),.469-.019*i,.113,.134,.03,.022,m,.381*side)
    }
   }
   cyl(0,head?.315:.541,0,.088,.191,m);
   local(0,head?.543:.761,.001,beard?-.344:.237,()=>{
    portrait(m,beard,/virgin/i.test(t),/crown/i.test(t));
   },1.381,.018,-.057)
  },min(1,w/.689))
 }
 function workedPanel(k,w,h){
  const rock=mat(0x787570,{map:stone,bumpMap:stone,bumpScale:.003,roughness:.86});
  const schist=mat(0xaaa69e,{map:stone,roughness:.733}),skin=mat(0x70371f,{roughness:.521}),tooled=mat(0xb87945,{metalness:.274,roughness:.42});
  const cobalt=mat(0x203d60,{roughness:.282}),turquoise=mat(0x137e86,{roughness:.242});
  const slab=k==='6.h.13434',leather=k==='23.h.12188',kashan=k==='17.0.13',iznik=k==='17.0.14',talavera=k==='17.h.11327';
  function blossom(x,y,z,n,d,m,accent,a=0){
   for(let j=0;j<n;j++){
    const u=j*tau/n+a;
    sphere(x+.563*d*cos(u),y+.563*d*sin(u),z,d*.47,d*1.29/n,d*.118,m,u);
    sphere(x+.298*d*cos(u+.29),y+.298*d*sin(u+.29),z+.049*d,d*.292,d*.873/n,d*.124,accent,u+.29)
   }
   sphere(x,y,z+d*.107,d*.176,d*.176,d*.079,m)
  }
  function tendril(x,y,rx,ry,side,m,r){
   const path=[];
   for(let j=0;j<=21;j++){
    const a=1.5*PI+j*.358,d=1-j*.041;
    path.push([x+side*d*rx*cos(a),y+d*ry*sin(a),.089+.006*sin(a*2)]);
    if(j%4===2)sphere(x+side*d*rx*cos(a),y+d*ry*sin(a),.095,rx*.255,ry*.101,.02,m,side*(a+.93))
   }
   line(path,r,m)
  }
  if(slab||leather){
   const hi=slab?schist:tooled,low=slab?rock:skin;
   box(0,0,0,w,h,.113,low);
   for(let i=0;i<3;i++)edge(0,0,.069,w*(.978-.034*i),h*(.972-.045*i),min(.024,w*.011),.034,i===1?low:hi);
   for(let i=-2;i<=2;i++){
    const x=i*w*.166;
    for(let s of each){
     const y=s*h*.223;
     tendril(x,y,w*.092,h*.178,i%2?s:-s,hi,min(w,h)*.006);
     blossom(x-.009*w*s,y,.107,8,h*.072,hi,low,i);
     const path=[];
     for(let j=0;j<=12;j++)path.push([x+w*.166*(j/12-.5),s*h*(.278+.066*cos(j*PI/6)),.089]);
     line(path,.009*h,hi)
    }
    blossom(x,0,.1,i%2?11:8,h*(i%2?.108:.133),hi,low,i*.71)
   }
   return
  }
  if(iznik||talavera||kashan){
   const glint=kashan?cobalt:talavera?mat(0xbe8938,{roughness:.296}):turquoise;
   box(0,0,0,w,h,.098,cream);
   edge(0,0,.051,w*.974,h*.967,.032,.018,glint);
   if(kashan){
    for(const y of [-.281,-.244,.237,.281])box(0,h*y,.052,w*.953,.023,.025,cobalt);
    for(let j=-3;j<=3;j++){
     const x=w*.133*j;
     tendril(x,0,w*.065,h*.201,j%2?-1:1,cobalt,.011);
     for(const s of each)blossom(x,s*h*.372,.055,7,h*.067,cobalt,worn,.49*j)
    }
   }else if(iznik){
    for(const s of each){
     tendril(s*w*.235,h*.06,w*.224,h*.394,s,cobalt,.014);
     blossom(s*w*.263,h*.06,.08,11,h*.172,turquoise,cobalt,.49*s);
     for(const t of each)blossom(s*w*.394,t*h*.369,.06,6,h*.081,cobalt,cream)
    }
    blossom(0,0,.076,12,h*.216,cobalt,turquoise)
   }else{
    for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
     const x=.191*i*w,y=.308*j*h;
     edge(x,y,.057,w*.188,h*.304,.009,.013,worn);
     blossom(x,y,.062,4,.143*h,(i+j)%2?glint:jade,cream,PI*.25)
    }
   }
   return
  }
  const elders=k==='17.h.11360';
  box(0,0,0,w,h,.164,worn);
  for(let s of each)box(0,s*h*.446,.118,w,.155,.192,marble);
  if(elders){
   for(let s of each){
    const x=w*.224*s;
    arc(x,.149,.172,.437,.49,0,PI,marble,.057,18);
    local(x,-h*.386,.148,-s*.39,()=>figure(marble,{beard:true,diadem:true},-.247*s),.689)
   }
  }else{
   local(-.235,-.362,.23,.3,()=>figure(marble,{halo:true,beard:true}),.604);
   for(let i=0;i<3;i++)local(.29+i*.236,-.478,.159,-.48,()=>figure(marble,{veil:i===1},-.216),.532);
   bob(-.321,-.268,.253,.464,.159,.116,marble);
   for(let s of each)rod([-.287+s*.277,-.317,.299],[-.246+s*.361,-.612,.223],.038,marble);
   bob(.043,-.097,.22,.072,.216,.092,marble,-.387);bob(.136,.063,.217,.152,.077,.09,marble,-.29)
  }
 }
 // Long, uninterrupted fibres for furniture-scale boards and carvings.
 const grain=(()=>{
  const n=256,data=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const u=x*tau/n,v=y*tau/n,a=u+.061*sin(v+2*u)+.022*sin(3*v+u);
   const g=224+12*sin(7*a+sin(4*u))+8*sin(31*a+sin(3*v))+6*cos(69*a)+4*sin(99*a+sin(7*u));
   const i=(y*n+x)*4;
   data[i]=data[i+1]=data[i+2]=g;data[i+3]=255
  }
  const t=new T.DataTexture(data,n,n);
  t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
  t.generateMipmaps=true;t.needsUpdate=true;return t
 })();
 const solidOak=mat(0x895133,{map:grain,roughness:.55}),fruitwood=mat(0xa4693e,{map:grain,roughness:.46});
 // The wall guides distinguish concave, painted, painted-and-gilded,
 // inlaid and plain wood. Proportions and ornament are study reconstructions.
 const joinery={
  '8.0.20':[.48,'curve'],'8.1.20':[.48,'gilded'],'8.0.6':[1.52,'panelling'],
  '8.0.7':[.58,'paint'],'5.2.8':[.614,'inlay'],'15.1.8':[.81,'bronze'],
  '18.0.5':[.894,'oak'],'18.2.30':[.776,'portal']
 };
 const palePaint=mat(0xb1c5b2,{map:grain,roughness:.56}),olivePaint=mat(0x557666,{map:grain,roughness:.53}),
  lightPaint=mat(0xf0dbb6,{map:grain,roughness:.49}),walnut=mat(0x5d3425,{map:grain,roughness:.48});
 function woodwork(k,w,h){
  const [ratio,style]=joinery[k],curve=style==='curve'||style==='gilded',painting=k.startsWith('8.');
  const wall=style==='panelling',inlay=style==='inlay',portal=style==='portal',pair=style==='bronze'||style==='oak';
  const frame=painting?olivePaint:walnut,field=painting?palePaint:solidOak,high=style==='gilded'?gilt:painting?lightPaint:inlay?flax:fruitwood;
  // Bend every face, panel and rail about the same vertical axis.
  const depth=x=>curve?.54*x*x:0;
  function board(x,y,z,a,b,c,m){
   if(!curve){box(x,y,z,a,b,c,m);return}
   const g=new T.BoxGeometry(a,b,c,Math.max(1,Math.ceil(30*a)),1,1);
   const p=g.attributes.position;
   for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)+depth(p.getX(i)+x));
   g.computeVertexNormals();
   if(!assembly.has(m))assembly.set(m,[]);
   assembly.get(m).push(g.translate(x,y,z))
  }
  function beadLine(x,y,z,a,b,q,m){
   for(const s of each){
    board(x,y+s*b/2,z,a+q,q,q,m);
    board(x+s*a/2,y,z,q,b,q,m)
   }
  }
  function carving(x,y,u,d){
   // Pear-shaped reserves and crests follow the same curvature as the stiles.
   const f=(a,b,r)=>[x+a*u,y+b*d,.059+depth(x+a*u),r*u,.009];
   for(const s of each){
    sweep([f(0,-.46,.012),f(s*.34,-.456,.012),f(s*.47,-.348,.014),f(s*.44,-.22,.014),
     f(s*.435,.196,.012),f(s*.49,.337,.014),f(s*.335,.4,.015),f(s*.156,.398,.015),f(0,.472,.015)],high,[0,0,1],4,8);
    sweep([f(0,.367,.018),f(s*.144,.31,.012),f(s*.195,.343,.018),f(s*.137,.357,.009)],frame);
    for(let j=0;j<3;j++){
     const v=x+s*(.066+.076*j)*u;
     sphere(v,y+d*(.427-.023*j),.071+depth(v),.025*u,.046*u,.012,high,s*(1.055+j*.16))
    }
   }
   for(let j=-3;j<=3;j++)sphere(x+j*.025*u,y+.461*d,.067+depth(x),.022*u,(.101-.013*abs(j))*u,.016,high,-j*.242)
  }
  function panel(x,y,a,b){
   board(x,y,.037,a,b,.026,field);
   beadLine(x,y,.052,a,b,.017,frame);
   beadLine(x,y,.055,a-.036,b-.036,.009,high);
   board(x,y,.047,a-.066,b-.068,.019,painting?field:fruitwood);
   if(painting)carving(x,y,a-.085,b-.086);
   else if(inlay){
    const l=min(a,b)*.219;
    for(const s of each){
     board(x+s*(a/2-.057),y,.058,.008,b-.11,.006,flax);
     board(x,y+s*(b/2-.057),.058,a-.11,.008,.006,flax)
    }
    for(let j=0;j<8;j++){
     const t=tau*j/8;
     box(x+.5*l*cos(t),y+.5*l*sin(t),.061,l*.617,l*.237,.004,j%2?walnut:flax,0,t);
     box(x+l*cos(t),y+l*sin(t),.061,.044,.044,.005,walnut,0,PI/4)
    }
    box(x,y,.066,.063,.063,.006,high,0,PI/4)
   }else{
    beadLine(x,y,.061,a-.098,b-.103,.018,frame);
    board(x,y,.058,a-.112,b-.119,.024,field)
   }
  }
  local(0,0,0,0,()=>{
   assembly=new Map();
   const W=ratio*2,F=wall?.048:pair?.085:curve?.02:.126,U=W-2*F;
   for(const s of each){
    board(s*(W-F)/2,0,.003,F,1.985,.119,frame);
    board(s*(W-F*1.38)/2,0,.062,F*.154,1.967,.019,high);
    if(portal){
     for(let j=0;j<3;j++)spindle(s*(W*.5-F*.5+(j-1)*.034),-.008,.055,.019,1.696,solidOak);
     for(const j of each)box(s*(W-F)/2,j*.855,.048,F+.058,.107,.131,fruitwood)
    }
   }
   for(const s of each)board(0,s*.978,.016,W,.044,.121,frame);
   if(!curve){
    for(const [y,a,b,z,m] of [[.91,.98,.098,.02,field],[.961,1,.028,.083,frame],[.989,1.014,.022,.092,high],[.87,.978,.013,.083,high]])board(0,y,z,W*a,b,.102,m)
   }
   if(portal){
    for(const s of each){
     sweep([[0,.892,.104,.031],[.14*s,.836,.104,.024],[.466*s,.78,.104,.029],[.58*s,.692,.104,.03],[.634*s,.552,.104,.023],[.634*s,.389,.104,.014]],solidOak);
     for(let i=0;i<4;i++)sphere(s*(.126+.115*i),.842,.109,.042,.02,.01,fruitwood,-s*.175)
    }
    box(0,.877,.116,.073,.073,.033,fruitwood,0,PI/4)
   }else{
    const count=wall?3:pair?2:1,L=U/count;
    for(let i=0;i<count;i++){
     const x=(i-(count-1)/2)*L;
     board(x,curve?0:-.052,0,L-.005,curve?1.911:1.8,.065,frame);
     board(x,curve?0:-.052,-.035,L-.083,curve?1.779:1.666,.019,field);
     beadLine(x,curve?0:-.052,-.041,L-.1,curve?1.75:1.64,.016,frame);
     if(painting){
      panel(x,curve?.329:.273,L-.154,curve?1.099:.998);
      panel(x,-.58,L-.154,.575)
     }else{
      for(let p=-1;p<=1;p++)panel(x,p*.574-.053,L-.191,.506)
     }
     if(!wall){
      const s=pair?(i?-1:1):k==='8.1.20'?-1:1;
      const u=x+s*(L*.5-(painting?.039:.055)),z=depth(u);
      bob(u,-.084,z+.039,.026,.085,.016,bronze);
      bob(u,-.122,z+.054,.006,.012,.004,black);
      bob(u,-.053,z+.068,.018,.018,.033,brass);
      bob(u,-.053,z+.117,.038,.039,.026,style==='bronze'?bronze:brass);
      for(const v of [-.71,0,.664]){
       const b=x-s*L*.495;
       spindle(b,v,.055+depth(b),.013,.119,bronze);
       for(const j of each)sphere(b,v+.061*j,.055+depth(b),.016,.016,.016,high)
      }
     }
    }
   }
   finishAssembly()
  },min(h*.5,w/(2*ratio)))
 }
 // The animal subjects are documented. Poses, paint and tooling are conjectural.
 function wroughtDragons(w,h){
  local(0,0,0,0,()=>{
   assembly=new Map();
   for(const s of each){
    const x=(u)=>s*(.918-u);
    const curl=(points,r=.022,z=.091)=>sweep(points.map(([u,y,f=1])=>[x(u),y,z,r*f]),iron);
    box(x(0),0,.016,.084,.978,.074,iron);
    box(x(.402),.484,.061,.876,.048,.216,iron);
    for(const y of [-.344,.052,.41]){
     box(x(0),y,.047,.111,.108,.06,iron);
     bob(x(0),y,.083,.022,.024,.012,bronze)
    }
    // Continuous diagonal arm, with a recurved tail and an open scroll.
    curl([[.096,-.137,.33],[.159,-.225,.96],[.087,-.28,.76],[.012,-.22,.82],[.064,-.127,.93],[.374,-.003,1.45],[.537,.204,1.3],[.672,.364,1],[.775,.477]],.038);
    curl([[.039,.413],[.167,.339],[.296,.226],[.24,.137],[.163,.19],[.196,.243,.25]],.021);
    curl([[.038,.084],[.166,.026],[.259,.061],[.312,.146],[.223,.342],[.047,.469]],.014);
    curl([[.171,-.073],[.109,-.33],[.005,-.391]],.017);
    for(let j=0;j<3;j++){
     const u=.196-j*.048;
     curl([[.467,.101],[.405,.284-j*.048],[u,.456-j*.061,.2],[u-.017,.394-j*.059,.75],[.311,.111-j*.028],[.385,.057]],.018);
    }
    curl([[.495,.14,1.8],[.624,.102,1.25],[.622,.055],[.67,.049,.53]],.018);
    for(let j=0;j<4;j++){
     const u=.586+j*.041,y=.187+j*.049;
     curl([[u-.072,y],[u-.048,y+.089],[u-.127,y+.144,.09]],.021)
    }
    bob(x(.63),.241,.106,.11,.071,.042,iron,.571*s);
    bob(x(.737),.224,.105,.103,.044,.04,iron,.291*s);
    curl([[.63,.212,1.6],[.698,.152],[.785,.124,.36]],.021,.112);
    bob(x(.669),.269,.146,.019,.016,.009,brass);
    bob(x(.675),.268,.154,.007,.009,.004,black);
    bob(x(.792),.231,.14,.016,.008,.005,black);
    for(let j=0;j<3;j++)put(cone,iron,x(.709+.029*j),.18-j*.006,.127,.009,.028,.009,PI);
    curl([[.712,.173,.79],[.786,.154],[.839,.161],[.859,.135],[.91,.154,.06]],.008);
    for(const y of [-.498,.392])bob(x(0),y,.025,.046,.049,.058,iron)
   }
   finishAssembly()
  },min(w/1.976,h/1.123))
 }
 function doveTile(w,h){
  local(0,0,0,0,()=>{
   const chalk=mat(0xe3dfc8,{map:grain,roughness:.69}),plume=mat(0x889d9f,{roughness:.54}),slate=mat(0x34495a);
   const arch=[];
   for(let i=0;i<=40;i++)arch.push([cos(i*PI/40),.79*sin(i*PI/40)-.245]);
   arch.push([-1,-.532],[1,-.532]);
   shape(arch,slate,0,0,-.062,.097);
   shape(arch.map(([u,v])=>[u*.931,v*.91]),plume,0,0,.034,.028);
   shape(arch.map(([u,v])=>[u*.884,v*.859]),slate,0,0,.061,.021);
   box(0,-.529,0,2.071,.065,.187,slate);
   box(0,-.489,.096,2.08,.019,.019,pine);
   for(const s of each)bob(.94*s,-.403,.096,.026,.026,.014,bronze);
   assembly=new Map();
   for(const x of [-.077,.102]){
    sweep([[x,-.196,.152,.019],[x-.041,-.361,.146,.014],[x+.062,-.394,.141,.012],[x+.117,-.395,.138,.002]],clay);
    for(let j=0;j<2;j++)sweep([[x-.04,-.36,.152,.011],[x+.021,-.407-j*.016,.157,.01],[x+.056,-.408-j*.023,.147,.001]],clay)
   }
   for(let j=0;j<5;j++)bob(-.488,-.115+.029*j,.132,.304-.022*j,.039,.024,j%2?plume:chalk,.353-.073*j);
   sweep([[-.597,-.102,.125,.014],[-.322,-.107,.145,.106,.046],[-.014,-.103,.15,.189,.079],[.205,-.028,.159,.151,.078],[.278,.158,.154,.113,.079],[.343,.211,.154,.068,.063]],chalk);
   bob(.333,.17,.165,.153,.137,.083,chalk,-.126);
   for(let j=0;j<3;j++)bob(.208-j*.031,.08-j*.034,.213,.069,.019,.013,j===0?jade:plume,.471);
   bob(.398,.201,.234,.026,.026,.009,slate);
   bob(.402,.205,.241,.009,.009,.004,cream);
   shape([[.459,.19],[.598,.144],[.463,.133]],pine,0,0,.143,.037);
   bob(.01,-.075,.21,.204,.131,.044,plume,-.131);
   for(let j=0;j<6;j++)bob(-.247+j*.033,.016-j*.032,.226+j*.002,.307-j*.027,.043,.02,j%2?chalk:ivory,-.043+j*.077);
   for(let row=0;row<2;row++)for(let i=0;i<5;i++)bob(.102-i*.053,-.014-row*.063-i*.011,.259-row*.006,.052,.029,.013,row?plume:chalk,.374);
   finishAssembly()
  },min(w/2.097,h/1.142))
 }
 function cassoneLeopards(w,h){
  local(0,0,0,0,()=>{
   const gesso=mat(0xe2c895,{map:stone,roughness:.72});
   box(0,0,0,3.11,1,.087,oak);
   box(0,0,.051,3.01,.896,.025,gesso);
   edge(0,0,.067,3.084,.967,.044,.041,antique);
   edge(0,0,.068,2.968,.858,.019,.039,gilt);
   for(const side of each){
    for(let j=-17;j<=17;j++)sphere(j*.081,side*.452,.094,.016,.014,.011,gilt);
    for(let j=-5;j<=5;j++)sphere(1.521*side,j*.076,.094,.014,.016,.011,gilt)
   }
   box(0,0,.079,.176,.176,.031,antique,0,PI/4);
   box(0,0,.094,.133,.133,.014,gilt,0,PI/4);
   assembly=new Map();
   for(const s of each){
    const path=(points,z=.104,m=antique)=>sweep(points.map(([x,y,r])=>[s*x,y,z,r,r*.38]),m);
    path([[.988,.031,.032],[1.235,-.036,.022],[1.341,.143,.021],[1.237,.269,.019],[1.158,.24,.019],[1.131,.139,.031],[1.175,.154,.003]]);
    path([[.572,-.037,.071],[.513,-.157,.054],[.368,-.254,.026],[.288,-.289,.023],[.27,-.3,.002]]);
    path([[.929,.009,.092],[.873,-.124,.057],[.951,-.189,.041],[.81,-.314,.024],[.732,-.322,.021],[.706,-.331,.003]]);
    path([[1.162,.057,.001],[1.092,.034,.07],[1.02,.026,.132],[.79,.02,.079],[.594,-.016,.114],[.485,.032,.117],[.377,.161,.089]],.121,gilt);
    path([[.498,.064,.084],[.423,-.033,.059],[.291,-.069,.038],[.194,.004,.034],[.17,.072,.026],[.156,.091,.001]],.144,gilt);
    path([[1.016,.053,.107],[1.041,-.096,.082],[1.186,-.177,.046],[1.232,-.305,.026],[1.166,-.321,.022],[1.123,-.328,.002]],.135,gilt);
    for(const j of each){
     bob((.356+j*.098)*s,.25,.136,.045,.05,.022,gilt,-j*s*.24);
     bob((.356+j*.101)*s,.247,.157,.023,.024,.006,umber)
    }
    bob(.356*s,.174,.155,.14,.113,.052,gilt);
    bob(.356*s,.113,.183,.08,.059,.034,gilt);
    for(let j=-2;j<=2;j++)sphere((.356+.027*j)*s,.249-.004*abs(j),.195,.009,.009,.011,umber);
    bob(.356*s,.168,.202,.028,.049,.02,gilt);
    for(const j of each){
     bob((.356+j*.059)*s,.196,.197,.026,.022,.011,gesso);
     bob((.356+j*.055)*s,.196,.21,.009,.015,.005,black);
     for(let i=0;i<3;i++){
      sphere((.356+j*.091)*s,.149-.022*i,.197,.008,.006,.009,umber);
      path([[.356+j*.01,.133,.003],[.356+j*.062,.13+i*.007,.0025],[.356+j*.146,.11+i*.013,.0001]],.224,antique)
     }
     bob((.356+j*.019)*s,.105,.214,.024,.005,.004,umber,j*.178*s);
     bob((.356+j*.061)*s,.219,.198,.038,.012,.01,antique,j*s*.268)
    }
    for(const [x,y,z] of [[.304,-.297,.106],[.759,-.315,.106],[1.159,-.321,.135],[.172,.072,.144]]){
     bob(x*s,y,z,.045,.026,.019,gilt);
     for(let j=-1;j<=1;j++)bob((x+j*.023)*s,y-.006,z+.018,.012,.017,.01,gilt)
    }
    for(const j of each){
     bob((.356+j*.034)*s,.131,.207,.042,.028,.016,gesso)
    }
    bob(.356*s,.152,.226,.023,.014,.008,umber);
    for(let i=0;i<=10;i++)for(let j=-1;j<=1;j++){
     const x=.513+.052*i+.014*sin(4*j+i*.47),y=.012+j*(.049+.014*cos(i*.665))+.009*sin(3*i+j);
     if((i+2*j)%5===1)continue;
     for(let a=0;a<3;a++)sphere(s*(x+.011*cos(tau*a/3)),y+.011*sin(tau*a/3),.128,.009,.007,.051,umber,1.57+tau*a/3)
    }
    for(let j=0;j<=2;j++){
     const x=s*(1.32+.04*j);
     bob(x,-.244,.079,.034,.063,.016,antique,-s*.37*j)
    }
   }
   finishAssembly()
  },min(w/3.124,h/1.012))
 }
 // Three interpretive drawings, mounted separately from sourced art images.
 // Use a repeatable dry brush, broken pencil lines and overlapping translucent washes.
 function roomPaper(k,w,h){
  const [,opening,sheetAspect]=ROOM_PAPERS[k],dancer=k==='10.2.9',bird=k==='10.2.16';
  const sheet=document.createElement('canvas'),W=sheet.width=792,H=sheet.height=Math.round(W/sheetAspect);
  const g=sheet.getContext('2d');
  g.scale(W/600,H/800);
  let seed=Number(k.split('.')[2])*61;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const ink='#37291f';
  function path(a,c,weight=0,opacity=1){
   g.globalAlpha=opacity;g.beginPath();g.moveTo(a[0],a[1]);
   for(let j=2;j<a.length;j+=6)g.bezierCurveTo(...a.slice(j,j+6));
   if(weight){g.strokeStyle=c;g.lineWidth=weight;g.stroke()}else{g.fillStyle=c;g.fill()}
  }
  function daub(x,y,rx,ry,angle,c,opacity){
   g.globalAlpha=opacity;g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,angle,0,tau);g.fill()
  }
  function wash(a,c,opacity=.12,n=7,scatter=12){
   for(let i=0;i<n;i++)path(a.map(v=>v+(rnd()-.5)*scatter),c,0,opacity)
  }
  function stroke(a,c=ink,width=3,opacity=.28){
   for(let i=0;i<4;i++)path(a.map(v=>v+(rnd()-.5)*4),c,rnd()*width+.4,opacity)
  }
  g.fillStyle=dancer?'#b39370':bird?'#ddcbb1':'#b2afa0';g.fillRect(0,0,600,800);
  g.lineCap='round';g.lineJoin='round';
  for(let i=0;i<780;i++)daub(600*rnd(),800*rnd(),3+36*rnd(),1+4*rnd(),-.4+(rnd()-.5)*.3,i%3?'#725943':'#fff7e4',.063*rnd());
  if(dancer){
   // A sweep of the skirt, a lifted leg and the supporting slipper en pointe.
   const chalk='#fff2cf',sepia='#654833';
   for(let i=0;i<47;i++){
    const y=rnd()*200+516;
    stroke([34,y,212,y+15,389,y-19,578,y-24],i%5?sepia:chalk,2,.046)
   }
   stroke([12,293,163,289,439,288,589,278],sepia,4,.18);
   stroke([40,298,159,294,315,296,570,286],chalk,2,.17);
   const lift=[382,393,331,476,228,496,184,533,144,561,118,567,90,571,72,577,43,601,74,604,137,608,209,558,237,551,293,530,413,503,439,421];
   const stance=[403,404,451,462,420,526,396,578,371,632,391,670,378,696,362,712,357,723,368,765,379,791,397,758,393,732,419,653,457,632,455,555,461,511,517,446,478,393];
   for(const a of [lift,stance]){wash(a,'#eee0bb',.098);stroke(a,sepia,5,.35)}
   stroke([361,463,331,503,236,517,178,555,118,580,97,585,77,589],chalk,10,.46);
   stroke([431,477,424,538,388,554,393,629,395,689,381,696,379,751],chalk,11,.34);
   stroke([189,568,245,530,348,529,428,468],sepia,11,.14);
   stroke([450,512,471,565,432,626,416,662],sepia,13,.16);
   stroke([381,715,382,728,385,744,374,764],chalk,6,.55);
   stroke([396,701,379,689,374,681,378,678],ink,3);
   const skirt=[381,342,343,373,292,410,257,456,305,466,354,435,416,465,459,450,524,415,555,442,514,397,435,344,429,329];
   wash(skirt,'#54402e',.081);stroke(skirt,ink,3,.16);
   for(let i=0;i<66;i++){
    const x=251+rnd()*308;
    stroke([396+rnd()*35,346,x*.45+216,377,x*.86+58,408,x,440+sin(x*.046)*9+rnd()*18],i%4?sepia:chalk,3,.069)
   }
   const bodice=[356,169,359,198,351,207,331,218,305,246,352,254,366,286,376,319,372,344,355,364,381,348,405,344,443,350,438,299,416,261,413,223,411,194,393,192,392,157];
   wash(bodice,sepia,.061);stroke(bodice,ink,4,.34);
   stroke([387,223,393,276,419,309,418,335],sepia,24,.2);
   stroke([331,234,353,227,383,262,389,297],chalk,5,.27);
   const arm=[396,207,422,212,406,245,391,271,372,293,344,309,304,323,279,332,259,351,240,345,220,334,215,319,222,320,232,320,246,334,262,321,293,302,343,273,356,247,372,222,378,200,396,207];
   wash(arm,'#ddc3a4');stroke(arm,ink,3.5,.32);
   stroke([226,326,279,351,381,257,389,217],chalk,5,.4);
   stroke([349,227,333,258,322,281,292,291,271,299,261,294,242,306],sepia,5,.28);
   const face=[358,184,332,192,335,166,325,157,304,153,325,145,325,120,327,77,394,81,407,118,417,151,386,158,392,185];
   wash(face,'#c2a07f');stroke(face,ink,3,.35);
   const hair=[323,118,325,78,398,66,413,116,456,94,458,155,417,145,405,154,388,163,379,174,392,134,365,115,323,118];
   wash(hair,'#35271d',.22);stroke(hair,sepia,4);
   stroke([328,137,335,133,343,133,346,136],ink,4);
   stroke([324,161,331,162,335,166,339,161],ink,2);
   stroke([346,90,367,77,398,94,405,112],chalk,3,.34)
  }else if(bird){
   const jadeInk='#285655',teal='#448381',slate='#273543',redWash='#ac452d';
   stroke([92,451,231,446,405,431,485,449],'#ad8157',15,.18);
   stroke([126,459,232,447,405,451,471,457],ink,3,.26);
   for(let i=-3;i<=3;i++){
    const x=311+i*21,y=717-i*i*11;
    wash([286+i*17,382,x-21,562,x+25,671,x+31,y,x-9,y-4,x-29,489,288+i*17,382],i%2?jadeInk:slate,.16);
    stroke([297+i*17,411,x-9,578,x+23,681,x+31,y],i%2?'#d7dcab':slate,3,.33)
   }
   wash([231,339,233,435,291,505,321,532,347,479,404,407,406,332],redWash,.36);
   stroke([289,394,290,452,332,463,318,511],'#f2ae63',13,.29);
   const body=[308,118,233,89,141,166,150,254,148,318,226,374,282,392,339,423,433,376,442,295,471,221,405,110,308,118];
   wash(body,'#407777',.184);stroke(body,slate,5,.19);
   wash([178,222,181,155,217,98,304,105,356,104,407,145,414,217,342,186,343,179,270,179,232,182,214,196,178,222],'#a8ba9d',.22);
   for(let j=0;j<9;j++)for(let i=0;i<10;i++){
    const y=152+24*j,x=305+(i-4.5)*(29-abs(j-4)*3)+12*rnd();
    const a=(i-4.5)*.107+rnd()*.24;
    daub(x,y,18,38,a,[jadeInk,teal,'#99b698',slate,'#739ca1'][Math.trunc(rnd()*5)],.63);
    stroke([x-12,y+11,x-9,y+30,x+2,y+32,x+13,y+12],'#d9cca4',2,.27)
   }
   for(const s of each){
    for(let j=0;j<6;j++){
     const x=302+s*(132-j*9),y=216+j*16;
     daub(x,y,12,42,.43*s,j%2?slate:teal,.84)
    }
    const x=307+s*72;
    stroke([x,403,x-6,414,x+13,441,x+14,463],slate,12,.48);
    for(let i=-1;i<=1;i++)stroke([x+i*9,436,x+i*11,421,x+26+i*10,450,x+15+i*12,466],ink,4,.41)
   }
   wash([207,199,184,120,239,78,287,92,347,79,387,110,397,166,347,204,285,199,207,199],'#789494',.195);
   daub(321,129,30,27,0,'#cfceac',.89);
   daub(325,129,13,14,0,ink,.95);daub(330,124,4,4,0,'#fff9d9',.87);
   wash([353,151,396,121,443,171,420,229,397,196,354,211,353,151],slate,.34);
   stroke([372,150,393,149,411,157,418,180],'#e9d6b5',5,.5);
   stroke([204,171,199,140,233,110,265,112],slate,6,.2)
  }else{
   const blueCoat='#173854',skirt='#2f516b',sun='#d5a751',shadow='#2a2528';
   for(let i=0;i<610;i++){
    const y=rnd()*800;
    daub(rnd()*600,y,17+rnd()*96,4+rnd()*34,-.47+rnd()*.14,
     y>712?(rnd()<.6?'#c29766':'#715954'):['#667e79','#546572','#9ca083','#938570','#a9a593'][i%5],.21)
   }
   daub(325,752,174,22,.04,shadow,.34);
   for(let s of each){
    const x=303+s*58;
    stroke([x,474,x,531,x+s*2,670,x+s*6,736],blueCoat,66,.77);
    daub(x+s*17,739,43,17,.23*s,shadow,.87);
    stroke([x,580,x+13,610,x+12,682,x+8,702],'#9eadb4',7,.26)
   }
   wash([247,267,211,377,146,475,127,583,207,619,354,626,453,574,417,489,379,362,354,264],skirt,.26);
   for(let i=0;i<72;i++){
    const x=143+298*rnd();
    stroke([.3*x+208,295,284,369,x*.7+99,478,x,585+rnd()*21],i%3?blueCoat:'#afbcb6',3+rnd()*11,.152)
   }
   wash([297,163,215,148,175,225,145,362,177,398,200,369,212,354,220,421,364,385,377,351,401,402,443,377,466,355,432,201,411,175,339,171],shadow,.236);
   wash([293,221,288,255,330,258,393,340,321,317,238,297,216,196,267,216,282,190,293,221],sun,.28);
   stroke([328,179,336,250,240,303,213,358],sun,21,.31);
   const skin='#ce9165';
   daub(301,125,95,90,-.31,shadow,.97);
   daub(228,163,46,93,.199,shadow,.84);
   daub(375,141,49,83,-.313,shadow,.89);
   daub(293,156,61,73,-.194,skin,.96);
   daub(317,159,31,62,.24,'#844e34',.46);
   wash([224,140,220,48,324,38,362,135,335,128,314,113,301,92,280,111,259,113,224,140],shadow,.57);
   for(const x of [264,311]){
    stroke([x-13,149,x-4,144,x+4,147,x+11,148],ink,5,.47);
    daub(x,153,6,4,0,ink,.97)
   }
   stroke([287,146,288,172,271,173,290,175],'#a25b35',4);
   stroke([279,189,285,193,294,191,301,189],'#713b2d',4,.39);
   for(const s of each){
    const x=305+s*104;
    stroke([x,208,x+42*s,296,x+46*s,364,305+s*23,310],blueCoat,59,.57);
    daub(304+s*22,309,29,19,.52*s,skin,.91)
   }
   stroke([182,257,166,309,173,341,197,351],'#b4afa4',11,.3);
   for(let i=0;i<91;i++)daub(138+rnd()*309,50+rnd()*670,2+rnd()*4,11,.22,'#f4d1a4',.15)
  }
  g.globalAlpha=1;
  // Surface grain and a warm cut edge in the bevel of the mount.
  for(let i=0;i<13200;i++)daub(rnd()*600,rnd()*800,.61+rnd(),.32+rnd(),-.4,i%3?'#fff3db':ink,rnd()*.21);
  const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const art=mat(0xffffff,{map,roughness:.96}),matte=mat(bird?0xe3d8bc:0xf2ebdd,{roughness:.97});
  const woodwork=bird?antique:dancer?walnut:mahogany;
  const Wf=w*opening,Hf=Wf/sheetAspect;
  box(0,0,-.013,w,h,.032,walnut);
  box(0,0,.006,w-.025,h-.025,.016,matte);
  put(plane,art,0,0,.017,Wf,Hf,1);
  edge(0,0,.018,Wf+.004,Hf+.004,.004,.003,dancer?brickWood:bird?celadon:walnut);
  if(bird){
   edge(0,0,.018,Wf+.063*w,Hf+.063*w,.056*w,.005,celadon);
   edge(0,0,.019,Wf+.118*w,Hf+.118*w,.006,.006,antique)
  }
  if(dancer)edge(0,0,.018,Wf+.09*w,Hf+.09*w,.004,.003,straw);
  edge(0,0,.018,w-.048,h-.048,.015,.042,woodwork);
  edge(0,0,.022,w-.01,h-.01,.023,.054,woodwork);
  edge(0,0,.039,w-.034,h-.034,.006,.013,bird?flax:brass);
  box(0,-h*.5+.023,.052,.022,.022,.006,brass,0,PI/4);
  box(0,0,-.035,w-.041,h-.041,.012,mat(0x928168,{map:linen}));
  edge(0,0,-.033,w-.027,h-.027,.024,.027,woodwork);
  for(const s of each){
   const x=s*w*.415,y=h*.22;
   for(const p of [-.34,0,.34]){
    box(s*(w*.5-.035),h*p,-.049,.039,.014,.006,bronze);
    box(w*p,s*(h*.5-.035),-.049,.015,.038,.005,bronze)
   }
   bob(x,y,-.048,.012,.012,.007,brass);
   rod([x,y,-.053],[0,y+.159*h,-.061],.002,bronze)
  }
 }
 function relief(k,t,w,h){
  if(ROOM_PAPERS[k]){roomPaper(k,w,h);return}
  if(joinery[k]){woodwork(k,w,h);return}
  if(k==='5.0.6'){wroughtDragons(w,h);return}
  if(k==='5.2.1'){doveTile(w,h);return}
  if(k==='12.3.6'){cassoneLeopards(w,h);return}
  if(['6.h.13434','23.h.12188','17.0.13','17.0.14','17.h.11327','17.h.11360','17.h.11359'].includes(k)){workedPanel(k,w,h);return}
  const tiles=/tile/i.test(t),doors=/door|shutter/i.test(t),vines=k==='6.h.13434',retable=k==='6.h.11431',lacquer=k==='24.h.14857';
  const base=tiles?cream:lacquer?black:doors?wood:vines?royal:marble,accent=tiles?blue:doors?gilt:vines?celadon:worn;
  box(0,0,0,w,h,.095,base);
  edge(0,0,.06,w*.971,h*.954,.026,.025,accent);
  if(retable){
   box(0,0,.056,.005,h,.009,worn);
   for(let i=-2;i<=2;i++){
    const x=i*w*.186;
    arc(x,h*.183,.099,w*.09,h*.221,0,PI,marble,.017);
    for(const s of each)box(x+w*.09*s,-h*.117,.085,.026,h*.602,.039,worn);
    for(let j=0;j<=10;j++){
     const a=j*PI/10;
     sphere(x+w*.083*cos(a),h*(.183+.209*sin(a)),.097,.031,.046,.025,marble,a-PI/2)
    }
    for(let s of each){
     const u=x+w*.089*s;
     cyl(u,-.119*h,.144,.022,.601*h,marble);
     for(let v of [.172,-.411])box(u,h*v,.144,.063,.052,.066,marble)
    }
    if(!i){
     box(0,0,.102,.043,h*.819,.066,worn);box(0,h*.155,.102,w*.184,.042,.066,worn);
     local(0,-h*.118,.173,0,()=>figure(marble,{cross:true,beard:true,halo:true},-.072),w*.16);
     for(let s of each)local(s*w*.047,-h*.395,.218,-s*.4,()=>figure(marble,{veil:true},-s*.35),.389)
    }else{
     for(let s of each){
      const scale=.479+.037*cos(i*3+s);
      local(x+w*.037*s,-h*.386,.149,-s*.438,()=>figure(marble,{veil:s>0,beard:s<0,procession:5+i},-.246*s),scale)
     }
     local(x,-.121,.116,i*.143,()=>figure(marble,{halo:true,veil:i===2},.096*i),.446)
    }
   }
   return
  }
  const cols=lacquer?6:doors?2:vines?7:tiles?3:5,rows=doors?1:tiles?2:3;
  for(let a=0;a<cols;a++)for(let b=0;b<rows;b++){
   const x=w*((a+.5)/cols-.5),y=h*((b+.5)/rows-.5),v=min(w/cols,h/rows);
   edge(x,y,.064,w*.91/cols,h*.912/rows,.009,.023,accent);
   if(doors&&!lacquer){
    for(let j of [-1,0,1]){const u=h*.296*j;box(x,u,.071,w*.386,h*.261,.047,oak);edge(x,u,.104,w*.324,h*.208,.018,.018,wood)}
    donut(x-Math.sign(x)*.121*w,0,.132,.047,brass);continue
   }
   const n=tiles?8:vines?6:lacquer?9:4;
   for(let j=0;j<n;j++){
    let angle=j*tau/n;const d=v*.189;
    sphere(x+cos(angle)*d,y+sin(angle)*d,.09,.178*v,(vines?.113:.074)*v,tiles?.007:.038,j%2?accent:(tiles?jade:lacquer?red:marble),angle);
    if(vines)rod([x,y,.097],[x+cos(angle+.27)*.43*v,y+sin(angle+.27)*.439*v,.108],.009,celadon)
   }
   sphere(x,y,.123,.081*v,.081*v,.018,tiles?blue:lacquer?gilt:accent)
  }
 }
 function sarcophagus(w,garland=false){
  const h=garland?.691:.939,d=garland?.34:.408;
  const m=marble;
  box(0,.062,0,w,.112,d*2,m);box(0,h*.513,-.034,w*.949,h*.782,d*1.802,worn);
  for(const s of each){
   box(0,h-.062,s*(d-.078),w,.123,.156,m);
   box(s*(w/2-.087),h-.062,0,.174,.123,d*1.672,m);
   box(0,.142,s*(d-.055),w*.99,.057,.105,m)
  }
  box(0,h-.116,0,w*.895,.014,d*1.244,worn);
  if(garland){
   for(let j=-1;j<=1;j++){
    const x=w*.292*j,r=w*.144;
    for(let i=0;i<=14;i++){
     const a=PI*i/14; sphere(x+r*cos(a),.542-.221*sin(a),d-.031,.047,.061,.051,i%2?worn:m,.25*i)
    }
    local(x,.462,d*.898,0,()=>portrait(m),.483)
   }
  }else{
   for(let i=-5;i<=5;i++){
    const x=w*.081*i;
    local(x,.161,d*.804,.413*sin(3.61*i),()=>figure(m,{dance:!!(i%2),procession:i+8,beard:!(i%2)},.725*cos(i*2.59)),min(.426,w*.127));
    for(let s of each){
     const y=s>0?h-.165:.217;
     arc(x,y,d-.062,.143,.052,s>0?PI:0,s>0?tau:PI,m,.012,12);
     for(let j=0;j<5;j++)sphere(x+.051*(j-2),y-.021*s*sin(j*.78),d-.051,.034,.014,.014,m,s*(j%2?.79:-.79))
    }
   }
  }
 }

 function court(id){
  if(id===11261){sarcophagus(2.268,true);return}
  if(id===11258){
   local(0,1.032,0,-.243,()=>figure(marble,{missing:1,veil:true},-.32),.936);return
  }
  box(0,1.762,0,1.238,1.871,.085,worn);
  box(0,1.753,.057,1.129,1.771,.061,marble);edge(0,1.754,.109,1.117,1.751,.041,.039,ridges);
  local(0,1.038,.113,-.53,()=>figure(marble,{dance:true},.533),.911);
  for(let i=0;i<4;i++)arc(.193,1.704,.161,.209+.032*i,.317+i*.021,-1.35,1.38,marble,.021)
 }
 function animal(k,t,m,w){
  const cat=k==='22.h.13483',bear=k==='5.h.15370',fish=k==='0.0.24',pig=/pig/i.test(t);
  plinth(0,0,.801,min(.31,w*.42),oak);
  if(fish){
   local(0,1.139,0,0,()=>{
    const scale=mat(0x504137,{roughness:.57});
    sweep([[-.402,.034,0,.001],[-.292,.031,0,.092,.072],[-.082,.011,0,.119,.091],[.139,0,0,.163,.109],[.301,-.023,0,.126,.117],[.416,-.053,0,.048,.08],[.421,-.064,0,.01]],scale,[0,0,1],7,27);
    for(let s of each){
     for(let j=0;j<4;j++)for(let i=-3;i<=2;i++){
      const x=-.056+i*.048+.021*(j%2),y=.091-.046*j;
      arc(x,y,s*(.096-.01*abs(i)-.002*j),.024,.025,1.58,4.51,brass,.003,6)
     }
     medallion(.278,.012,s*.117,.034,gilt);
     sphere(.278,.012,s*.117,.022,.022,.01,iron);
     sphere(-.296,.038+s*.07,0,.136,.034,.047,scale,-s*.536)
    }
    box(0,-.085,0,.565,.037,.098,black);
    arc(0,.118,0,.193,.103,0,PI,scale,.034);
    box(0,-.312,0,.762,.037,.221,oak);
    for(let s of each)cyl(.104*s,-.221,0,.009,.177,brass)
   },min(w/.854,1));return
  }
  if(bear){
   for(let s of each)local(s*.177,.821,0,-s*.295,()=>{
    bob(0,.125,0,.114,.143,.107,bronze);
    bob(0,.257,.045,.082,.078,.081,bronze);
    bob(0,.249,.107,.055,.039,.066,bronze);
    bob(0,.257,.166,.019,.013,.011,black);
    for(let q of each){
     sphere(q*.058,.312,.018,.027,.035,.013,bronze,.5*q);
     sphere(q*.04,.277,.113,.009,.008,.005,black);
     bob(q*.079,.15,.074,.035,.077,.036,bronze,.278*q);
     bob(q*.094,.05,.059,.044,.051,q>0?.13:.081,bronze,-.04,.083,.292*q)
    }
   });return
  }
  local(0,.848,0,0,()=>{
   if(cat)sweep([[-.507,.044,0,.005],[-.379,.082,0,.089,.153],[0,.058,0,.057,.108],[.366,.061,0,.044,.061],[.481,.012,0,.005]],bronze);
   const y=cat?.267:.201;
   bob(-.032,y,0,.282,pig?.152:.108,.102,m,cat?-.183:0);
   bob(.187,y-.012,.008,.117,.116,.103,m);
   bob(-.217,y+.008,.005,.126,.128,.108,m);
   bob(.284,y+.024,.012,.099,.084,.095,m);
   bob(.367,y+.002,.011,.069,.052,.067,m);
   sphere(.423,y+.004,.01,.021,.019,.033,iron);
   for(let s of each){
    sphere(.335,y+.05,s*.064,.016,.011,.014,iron);
    sphere(.264,y+.087,s*.064,.039,.047,.017,m,.34,s*.509);
    for(let a of each){
     const x=a*.211;
     const end=cat&&a===1&&s===1?[.473,.108,.091]:[x+.023*a,.055,.078*s];
     rod([x,y,.061*s],end,.043,m);
     bob(end[0]+.016,end[1],end[2],.062,.033,.037,m)
    }
   }
   if(!pig)sweep([[-.234,y+.014,0,.033],[-.391,y+.093,0,.023],[-.453,y+.171,0,.022],[-.428,y+.239,0,.017],[-.398,y+.256,0,.003]],m)
  },min(.968,w/.987))
 }
 function eastern(k,m,w){
  const standing=k==='2.0.1',wheel=k==='15.h.12252',buddha=k==='25.1.9';
  plinth(0,0,.687,min(.292,w*.4),oak);
  local(0,.712,0,0,()=>{
   if(wheel){
    turned(foot,0,0,0,.055,.44,wood);spindle(0,.464,0,.127,.21,silver);
    for(let j=0;j<4;j++)band(0,.377+.056*j,0,.127,brass);
    for(let i=0;i<12;i++)sphere(.128*cos(i*PI/6),.46,.128*sin(i*PI/6),.012,.034,.012,celadon);
    put(cone,brass,0,.598,0,.055,.081,.055);line([[.109,.457,0],[.164,.419,0],[.173,.297,0]],.004,brass);sphere(.173,.287,0,.019,.028,.019,bronze);return
   }
   if(k==='15.h.12155'){
    // Angkor fragment. A narrow display mount supports the two incomplete legs.
    const aged=mat(0x584533,{roughness:.47,metalness:.44});
    box(0,.022,0,.393,.043,.279,black);cyl(0,.154,-.052,.015,.251,black);
    for(let s of each){
     bob(.073*s,s<0?.19:.225,0,.057,s<0?.147:.104,.066,aged);
     const p=[.133*s,.516,0];
     for(let upper of [true,false]){
      const q=[s*(upper?.271:.208),upper?.379:.332,upper?-.035:.068],r=[s*(upper?.289:.164),upper?.583:.391,upper?-.021:.204];
      rod(p,q,.034,aged);rod(q,r,.029,aged);sphere(...q,.035,.035,.036,aged);
      bob(...r,.034,.044,.036,aged);
      band(r[0],r[1]-.019,r[2],.031,bronze)
     }
    }
    bob(0,.421,0,.136,.141,.084,aged);bob(0,.508,0,.166,.079,.083,aged);
    turned([[0,0],[1,0],[.96,.416],[.843,.877],[.695,1],[0,1]],0,.157,0,.142,.176,aged);
    for(let i=-6;i<=6;i++)rod([.129*sin(i*.242),.166,.128*cos(i*.242)],[.104*sin(i*.242),.317,.104*cos(i*.242)],.009,aged);
    band(0,.317,0,.111,bronze);
    box(0,.233,.136,.052,.161,.023,aged);
    spindle(0,.588,0,.046,.089,aged);
    local(0,.685,0,0,()=>portrait(aged),.729);
    turned([[0,0],[1,0],[1,.109],[.71,.217],[.668,.492],[.461,.96],[0,1]],0,.742,0,.096,.141,aged);
    for(let j=0;j<4;j++)band(0,.783+.021*j,0,.072-.007*j,bronze);
    return
   }
   if(standing){
    box(0,.073,0,.823,.145,.294,worn);
    bob(0,.677,-.071,.364,.626,.084,worn);
    for(let j=0;j<4;j++)put(bead,marble,0,.729,-.029,.22+.031*j,.417+.047*j,.295);
    for(let i=-2;i<=2;i++){
     const x=.146*i,s=i?.314:.5;
     local(x,.225,.083,-i*.107,()=>figure(marble,{halo:true},i*.057),s);
     for(let j=0;j<8;j++)sphere(x+.047*sin(j*PI/4),.184,.088+.047*cos(j*PI/4),.026,.058,.029,marble,.469*cos(j*PI/4))
    }
    return
   }
   const idol=buddha?brass:m;
   turned([[0,0],[1,0],[.86,.25],[.79,.55],[.94,.96],[0,1]],0,0,0,.271,.142,idol);
   for(let i=0;i<17;i++)sphere(.225*sin(i*tau/17),.116,.225*cos(i*tau/17),.044,.071,.05,idol,.463*sin(i*3),.374*cos(i*3));
   bob(0,.413,0,.167,.231,.129,idol);cyl(0,.604,0,.058,.161,idol);
   local(0,.744,.022,-.146,()=>portrait(idol,false,false,!buddha),1.049,.124);
   if(buddha)bob(0,.949,0,.045,.06,.046,brass);
   for(const s of each){
    bob(s*.056,.229,.126,.202,.074,.101,idol,s*.195,.128,.347*s);
    sphere(s*.131,.583,0,.059,.073,.07,idol);
    const elbow=[s*.212,.383,.063],palm=[s*(s<0?.147:.036),s<0?.19:.313,.184];
    limb([s*.132,.591,0],elbow,palm,idol,.051);
    bob(...palm,.047,.054,.028,idol);
    for(let i=0;i<4;i++)sphere(palm[0]+(i-1.5)*.014,palm[1]-.034,palm[2]+.021,.008,.034,.009,idol,s*.21)
   }
   for(let i=0;i<5;i++)sphere(.026,.386+.033*i,.092,.162,.019,.022,idol,.532)
  },min(1,w/.83))
 }
 function music(k,w){
  plinth(0,0,.681,min(.29,w*.38),oak);
  local(0,.7,0,0,()=>{
   if(k==='25.h.11005'){
    bob(0,.094,0,.158,.094,.152,black);
    for(let i=0;i<17;i++){
     const a=i*tau/17,x=.092*cos(a),z=.092*sin(a),h=.287+.287*(1+cos(a*2))*.5;
     spindle(x,.14+h*.5,z,.016,h,black);spindle(x,.14+h,z,.017,.016,silver);
     for(let y of [.26,.348])spindle(x,y,z,.017,.009,brass)
    }
    for(const y of [.219,.379])band(0,y,0,.113,silver);
    rod([.103,.109,0],[.217,.157,0],.024,black);return
   }
   if(k==='12.h.11789'){
    local(0,.573,0,0,()=>{
     // One continuous waisted outline. The soundboard, ribs, binding and back
     // share that outline and meet along its edge.
     const outline=new T.Shape();
     outline.moveTo(0,.108);
     outline.bezierCurveTo(.075,.108,.154,.109,.135,-.039);
     outline.bezierCurveTo(.127,-.104,.076,-.112,.119,-.171);
     outline.bezierCurveTo(.214,-.284,.153,-.419,0,-.419);
     outline.bezierCurveTo(-.153,-.419,-.214,-.284,-.119,-.171);
     outline.bezierCurveTo(-.076,-.112,-.127,-.104,-.135,-.039);
     outline.bezierCurveTo(-.154,.109,-.075,.108,0,.108);
     outline.closePath();
     const body=new T.ExtrudeGeometry(outline,{depth:.118,bevelEnabled:true,bevelSegments:3,bevelSize:.004,bevelThickness:.005,curveSegments:28});
     const board=new T.ShapeGeometry(outline,32);
     const spruce=mat(0xc89152,{roughness:.48}),walnut=mat(0x4a251a,{roughness:.38});
     put(body,walnut,0,0,-.066,1,1,1);
     for(const [s,z,m] of [[1,.058,ivory],[.98,.059,umber],[.955,.06,ivory],[.94,.061,spruce],[.989,-.072,spruce],[.969,-.073,walnut]])
      put(board,m,0,-.148*(1-s),z,s,s,1,0,z<0?PI:0);
     for(let i=0;i<16;i++){
      const a=i*PI/8,c=cos(a),d=sin(a);
      box(c*.065,-.084+d*.065,.063,.006,.006,.001,ivory,0,a+PI/4)
     }
     put(disc,black,0,-.084,.062,.061,.061,1);
     for(const [r,m] of [[.071,walnut],[.059,ivory],[.054,walnut],[.051,ivory],[.045,ivory],[.011,ivory]])
      medallion(0,-.084,.064,r,m);
     for(let j=0;j<12;j++){
      const a=tau*j/12;
      medallion(.023*cos(a),-.084+.023*sin(a),.065,.0217,ivory)
     }
     box(0,.249,.017,.073,.482,.078,walnut);
     box(0,.211,.063,.076,.43,.008,black);
     for(const s of each)box(.036*s,.211,.068,.0023,.43,.003,ivory);
     // Peg head and tuning pins. Pairs run independently to the saddle.
     box(0,.509,.027,.101,.186,.058,walnut);
     box(0,.509,.058,.096,.17,.005,black);
     edge(0,.51,.062,.082,.155,.003,.003,ivory);
     for(let i=0;i<4;i++)box(0,.466+.03*i,.065,.013,.013,.003,ivory,0,PI/4);
     box(0,-.278,.067,.149,.024,.015,walnut);
     box(0,-.273,.078,.092,.004,.008,ivory);
     box(0,.424,.072,.078,.007,.012,ivory);
     for(const s of each){
      bob(.088*s,-.278,.068,.021,.009,.006,walnut);
      medallion(.087*s,-.278,.076,.009,ivory)
     }
     for(let i=1;i<16;i++){
      const y=.419-.689*(1-pow(2,-i/12));
      box(0,y,.069,.071,.0025,.003,sand)
     }
     for(let j=0;j<5;j++)for(let s of each){
      const y=.45+j*.031,dx=s*((2-Math.floor(j/2))*.013+(j===4?.0019:j%2?-.002:.002));
      rod([s*.025,y,.043],[s*.065,y,.043],.0048,brass);
      bob(.067*s,y,.043,.013,.011,.006,walnut);
      bob(.027*s,y,.066,.007,.007,.005,ivory);
      line([[dx*1.44,-.278,.082],[dx,.424,.079],[.027*s,y,.072]],.00082,silver)
     }
    },.882,0,-.168);return
   }
   if(k==='7.h.12888'){
    box(0,.04,0,.612,.046,.41,umber);
    for(let s of each){
     box(.147*s,.089,0,.293,.048,.384,ivory,0,s*.068);
     for(let i=0;i<8;i++){
      box(.142*s,.124,-.147+.041*i,.213,.005,.005,i%3?umber:red);
      for(let j=0;j<6;j++)box(.142*s-.091+j*.033,.127,-.14+.041*i,.013,.004,.009,iron)
     }
    }
   }else{
    for(let s of each)rod([s*.011,.042,0],[s*.049,1.042,0],.009,wood);
    for(let i=0;i<7;i++)rod([.048*sin(i*.898),.992,.049*cos(i*.898)],[.061*sin(i*.898),1.198,.061*cos(i*.898)],.009,wood);
    band(0,1.054,0,.053,brass)
   }
  },min(1,w/.722))
 }

 // Flat material studies use open meshes. The UV rectangle follows each
 // carved rib, sewn hem and pleat with no closure across the open edge.
 function drapeMesh(material,point,n=36,rows=16){
  const g=new T.PlaneGeometry(1,1,n,rows),{position:p,uv}=g.attributes;
  for(let i=0;i<p.count;i++)p.setXYZ(i,...point(uv.getX(i),uv.getY(i),i%(n+1)));
  g.computeVertexNormals();
  material.side=T.DoubleSide;put(g,material,0,0,0,1,1,1)
 }
 function fanLeaf(k,w,h){
  const paper=k!=='23.2.13',first=k==='10.0.19';
  const ground=paper?first?'#92767c':'#54778a':'#bd9f72';
  const leaf=incised(768,216,g=>{
   const oval=(x,y,a,b,c,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,tau);g.fill()};
   g.fillStyle=ground;g.fillRect(0,0,768,216);
   const cloud=paper?'#e4cfbd':'#e6cca0',rust=paper?'#96504a':'#69392d',sky=paper?'#b2c8c0':'#354f4f';
   for(let j=0;j<86;j++){
    const x=(j*97)%768,y=81+sin(j*4.1)*33;
    g.globalAlpha=.19;
    oval(x,y,41+16*sin(j),9+7*cos(j*.413),j%2?cloud:sky,.37*sin(j));
    g.globalAlpha=1
   }
   for(let x=0;x<768;x+=8){
    const y=149+31*cos(x*.017);
    oval(x,y,13,23,sky,-.33);
    oval(x,y+16,9,25,rust,.51)
   }
   for(let side of [12,204]){
    g.fillStyle='#e7cb8e';g.fillRect(0,side-3,768,4);
    for(let x=0;x<768;x+=18)oval(x,side,4,6,'#dfac50',.39)
   }
   if(paper)for(let j=0;j<(first?4:3);j++){
    const x=(j+1)*768/(first?5:4),y=first?67+8*sin(j):67-14*cos(j);
    const frock=j%2?cloud:first?'#311e26':'#c5d5d2',tilt=cos(j+1)*.43;
    g.save();g.translate(x,y);g.rotate(tilt);
    oval(0,-8,12,14,rust);oval(-4,-16,11,10,'#382632');
    for(let s of each){
     oval(s*23,6,6,25,cloud,s*(j%2?.91:1.82));
     oval(s*12,74,5,36,'#f4d0b2',s*(j%2?.42:.19))
    }
    oval(0,18,15,22,frock);
    for(let i=-5;i<=5;i++)oval(i*7,44+5*cos(i*.41),8,18,i%3?frock:cloud,-i*.212);
    g.restore()
   }else for(let j=0;j<7;j++){
    const x=69+j*105,y=98+23*sin(j*1.62);
    oval(x,y,39,58,'#efd099');
    oval(x,y,34,53,j%2?'#35564d':'#894635');
    for(let i=0;i<8;i++)oval(x+14*cos(i*PI/4),y+20*sin(i*PI/4),6,13,'#edc182',i*PI/4-PI/2);
    oval(x,y,7,9,'#d09858')
   }
  });
  // The two Macknight works are studies on paper. Only the French linen fan
  // has a working pivot, paired guards and cut sticks.
  const radius=min(w/2.05,h/1.172),start=paper?.412:.429,half=paper?1.282:1.399;
  local(0,paper?-.552*radius:-.465*radius,0,0,()=>{
   if(paper){
    box(0,.552,-.035,2.012,1.067,.046,cream);
    edge(0,.552,0,2.016,1.069,.041,.078,oak);
    edge(0,.552,.037,1.987,1.038,.008,.014,gilt)
   }
   const pt=(u,t,i)=>{
    const a=(2*u-1)*half,r=start+(1-start)*t;
    return [r*sin(a),r*cos(a),.031+(paper?0:r*(i%2?.011:-.011))]
   };
   if(!paper)leaf.flatShading=true;
   drapeMesh(leaf,pt,44,6);
   for(let t of [0,1])line(Array.from({length:45},(_,i)=>pt(i/44,t,i)),paper?.005:.009,gilt);
   if(paper)return;
   for(let i=0;i<=22;i++){
    const a=-half+2*half*i/22;
    local(0,0,0,0,()=>{
     const guard=i===0||i===22;
     box(0,guard?.496:.213,.016,guard?.039:.026,guard?1:.461,.027,guard?agedGilt:ivory);
     for(let j=0;j<(guard?11:4);j++){
      const y=.188+.071*j;
      sphere(0,y,.033,.009,.024,.004,guard?celadon:gilt,.352);
      sphere(0,y+.026,.034,.005,.008,.004,wood)
     }
    },1,0,-a)
   }
   for(const [z,r,m] of [[.044,.069,gilt],[.059,.046,wood],[.078,.024,ivory]])put(roundPost,m,0,0,z,r,.021,r,PI/2);
   arc(0,-.028,.016,.071,.116,PI*.97,PI*2.03,brass,.011,19)
  },radius)
 }
 function shutters(k,w,h){
  const mamluk=k==='17.0.3',ranma=k==='5.2.9',fire=k==='8.0.10',tambour=k==='7.1.2';
  const frame=mamluk?agedGilt:fire?black:tambour?oak:gilt;
  const span=ranma?2.96:mamluk?1.28:fire?.87:1.18;
  const count=ranma||fire?1:mamluk?2:3;
  local(0,0,.018,0,()=>{
   for(let j=0;j<count;j++){
    const width=span/count;
    local((j-(count-1)*.5)*width,0,0,mamluk?(j?.041:-.041):count===3?(j-1)*.121:0,()=>{
     const H=fire?.962:1.453;
     edge(0,0,.015,width-.016,H,.052,.096,frame);
     edge(0,0,.046,width-.097,H-.089,.019,.055,gilt);
     if(!ranma)box(0,0,0,width-.091,H-.105,.062,fire?patina:mamluk?oak:tambour?wood:satin[2]);
     if(mamluk){
      for(let a=-1;a<=1;a++){
       const y=.441*a;
       edge(0,y,.071,width-.148,.409,.018,.027,brass);
       for(let t=0;t<8;t++){
        const p=PI*t/4;
        local(.135*cos(p),y+.135*sin(p),.082,0,()=>{
         for(let s of each)line([[0,0,0],[.037*s,.031,0],[0,.062,0]],.006,gilt)
        },1,0,p-PI/2)
       }
       edge(0,y,.077,.17,.17,.013,.024,agedGilt);
       local(0,y,.081,0,()=>edge(0,0,0,.169,.169,.011,.027,gilt),1,0,.785);
       foliate(0,y,.101,.079,agedGilt,8);
       for(let s of each)for(let t of each)foliate(.189*s,y+.15*t,.085,.031,gilt,6)
      }
      for(let s of each)put(bead,bronze,j?-.216:.216,s*.212,.108,.036,.036,.055)
     }else if(ranma||fire){
      for(const s of each){
       const stem=[];
       for(let t=0;t<19;t++){
        const x=width*s*(.47-t*.024),y=.45*s*sin(t*.266)-.201;
        stem.push([x,y,.041]);
        if(t%3===1){
         rod([x,y,.041],[x-.083*s,y+.158,.046],.014,oak);
         for(let p of each)sphere(x-.085*s+.053*p,y+.142,.059,.086,.027,.018,celadon,.79*p);
         foliate(x-.088*s,y+.196,.064,ranma?.119:.057,t%2?agedGilt:ivory,5)
        }
       }
       line(stem,.021,ranma?wood:brass)
      }
      if(ranma)for(let j=-4;j<=4;j++)box(j*.311,0,-.01,.014,1.352,.026,wood);
      if(fire)for(let s of each){
       spindle(.398*s,-.093,0,.026,1.241,black);
       box(.398*s,-.721,0,.107,.055,.393,black);
       sphere(.398*s,.541,0,.036,.062,.036,brass)
      }
     }else{
      for(let p of [-1,0,1]){
       const y=p*.411;
       edge(0,y,.049,width-.153,.36,.012,.02,frame);
       arc(0,y,.061,.104,.165,0,tau,brass,.008,20);
       foliate(0,y,.077,.083,tambour?oak:gilt)
      }
      for(let s of each)box(.5*s*(width-.041),0,.077,.009,H,.018,gilt)
     }
    })
   }
  },min(w/span,h/1.51))
 }

 // The wood wheel, Spanish stone opening, alabaster panels and painted
 // windows have different construction. Figural scenes are interpretations.
 function windowStudy(k,w,h){
  if(k==='7.2.7'){
   local(0,0,.026,0,()=>{
    for(let j=0;j<4;j++)arc(0,0,.041,.441+.016*j,.441+.016*j,0,tau,j%2?oak:wood,.016,56);
    for(let i=0;i<12;i++)local(0,0,.023,0,()=>{
     turned([[0,0],[1,0],[1,.08],[.766,.142],[.621,.53],[.723,.82],[1,.88],[1,1],[0,1]],0,.067,0,.028,.27,wood);
     for(let y of [.112,.275,.316])band(0,y,0,.025,oak);
     local(0,0,.021,0,()=>arc(0,.306,0,.082,.124,0,PI,wood,.017,20),1,0,-PI/12);
     for(let s of each)sphere(.021*s,.328,.019,.011,.027,.017,oak,-.86*s)
    },1,0,i*PI/6);
    put(roundPost,oak,0,0,.017,.098,.101,.098,PI/2);
    arc(0,0,.079,.076,.076,0,tau,wood,.015,32);
    foliate(0,0,.099,.059,wood,12)
   },min(w,h));return
  }
  if(k==='18.2.10'){
   local(0,0,.021,0,()=>{
    box(0,-.663,0,.972,.098,.245,marble);
    for(let s of each){
     box(s*.399,-.137,0,.119,.962,.174,marble);
     for(let j=0;j<3;j++)box(s*.394,.267+j*.033,0,.198-j*.025,.033,.207,ivory);
     for(let j=0;j<4;j++)rod([s*(.057+j*.091),-.615,.013],[s*(.057+j*.091),.645-.062*j,.013],.009,iron)
    }
    for(let i=0;i<13;i++){
     const a=(i+.5)*PI/13;box(.396*cos(a),.314+.396*sin(a),0,.109,.144,.182,i%2?ivory:marble,0,a-PI/2)
    }
    for(let y of [-.442,-.165,.121,.361])box(0,y,.023,.716,.016,.016,iron);
    for(let r of [.322,.472])arc(0,.313,.093,r,r,0,PI,ivory,.014,35)
   },min(w/.99,h/1.509));return
  }
  if(k==='16.0.7'){
   box(0,0,.012,w,h,.051,ivory);edge(0,0,.051,w,h,.033,.061,marble);
   for(let j=-2;j<=2;j++)for(let s of each){
    const x=.227*s*w,y=.183*j*h,r=min(w*.21,h*.086);
    box(x,y,.063,w*.428,h*.171,.031,marble);
    put(disc,cream,x,y,.081,r,r,1);medallion(x,y,.089,r,agedGilt);
    foliate(x,y,.094,r*.847,ivory,j%2?6:9)
   }
   return
  }
  const gothic=k==='7.2.6',benedict=k==='16.h.11315',solomon=k==='1.0.10';
  const colorLead=incised(512,720,g=>{
   const lead=benedict?'#563924':'#141420',bone='#ebd3a0',straw='#d6a34b';
   const colors=benedict?['#d4ccb7','#c69c57','#dbc998','#dfd5bf']:['#873338','#2c6595','#407168','#ca9b3d'];
   const poly=(c,...v)=>{
    g.beginPath();g.moveTo(v[0],v[1]);
    for(let j=2;j<v.length;j+=2)g.lineTo(v[j],v[j+1]);
    g.closePath();g.fillStyle=c;g.fill();g.stroke()
   };
   const oval=(x,y,a,b,c,rot=0)=>{
    g.beginPath();g.ellipse(x,y,a,b,rot,0,tau);g.fillStyle=c;g.fill();g.stroke()
   };
   g.fillStyle=lead;g.fillRect(0,0,512,720);g.strokeStyle=lead;g.lineWidth=3;
   for(let i=0;i<=8;i++)for(let j=0;j<=12;j++){
    const x=i*64,y=j*60;
    poly(colors[(i+j*3)%4],x-32,y,x,y-30,x+32,y,x,y+30);
    poly(benedict?bone:colors[(i*3+j+1)%4],x,y+30,x+32,y,x+64,y+30,x+32,y+60);
    if(i===0||j===0||i===8||j===12)oval(x,y,18,18,straw)
   }
   function person(x,y,scale,wear,face,regal=false,halo=false){
    g.save();g.translate(x,y);g.scale(scale*face,scale);
    if(halo){oval(0,-43,55,55,straw);oval(0,-43,47,47,bone)}
    oval(-2,-34,29,41,lead);
    poly(bone,0,-59,21,-53,29,-32,37,-28,29,-24,24,-9,7,-9,9,12,-13,9,-13,-31);
    oval(17,-37,2,1,lead);oval(-9,-31,6,8,straw);
    if(regal)poly(straw,-31,-58,-36,-94,-12,-74,0,-105,15,-77,31,-96,27,-57);
    poly(wear,-14,-6,-47,23,-41,105,-67,255,-12,267,41,250,72,253,39,172,31,20,9,-6);
    for(let j=0;j<5;j++)poly(j%2?wear:colors[3],-37+17*j,239,-36+13*j,71,-54+21*j,235);
    poly(colors[3],-16,-4,27,7,35,35,26,101,-7,89,-34,16);
    poly(wear,-39,9,-63,41,-22,90,56,65,47,38,-8,51,-7,16);
    poly(bone,51,42,70,21,75,26,96,14,100,21,81,46,54,59);
    g.restore()
   }
   if(gothic){
    for(let i=0;i<2;i++)for(let j=0;j<3;j++){
     g.save();g.translate(128+i*256,122+j*238);
     oval(0,0,112,112,straw);oval(0,0,99,99,colors[1+j%2]);
     for(let n=0;n<12;n++)oval(84*cos(n*PI/6),84*sin(n*PI/6),6,9,bone,n*PI/6);
     person(0,-38,.424,colors[(i+j*2)%4],i?-1:1,j===0,true);g.restore()
    }
   }else{
    oval(256,339,211,299,straw);oval(256,339,194,278,benedict?bone:colors[1]);
    if(benedict){
     for(let i=0;i<12;i++){
      const x=99+29*i,y=499+51*sin(i);
      poly(colors[i%4],x,y+39,x-23,y-9,x,y+5,x+13,y-28,x+11,y+18,x+28,y,x+19,y+31)
     }
     person(225,231,1.19,colors[0],1,false,true)
    }else if(solomon){
     poly(straw,172,139,199,92,313,92,341,139,327,405,189,405);
     person(255,176,.86,colors[0],1,true);
     person(129,341,.876,colors[2],1);person(382,325,.939,colors[1],-1);
     oval(263,515,56,16,bone);oval(211,507,15,15,straw)
    }else{
     person(155,286,.94,colors[0],1);person(332,219,1.218,colors[2],-1);
     for(let i=0;i<16;i++){
      const x=119+18*i,y=512+27*sin(i);
      poly(straw,x,y+74,x-4,y,x+3,y+63);
      oval(x,y,6,28,straw,.24)
     }
    }
    for(let j=0;j<5;j++)for(let i of each)oval(256+i*(177-18*j),621+9*sin(j),11,25,colors[j%4],.53*i)
   }
  });
  colorLead.emissiveMap=colorLead.map;colorLead.emissive.setHex(0x777064);
  put(plane,colorLead,0,0,.019,w,h,1);
  edge(0,0,.047,w,h,.023,.078,iron);
  for(let i of [-1,1])box(0,h*i/6,.036,w,.016,.016,iron);
  if(gothic)box(0,0,.04,.034,h,.026,wood)
 }

 // Pattern studies follow the material and garment names in the wall guides.
 // These motifs are illustrative, never used as image matches.
 const shields=['4.1.10','7.1.8','7.2.1','9.4.18','18.2.31'];
 function fabricAspect(k,t){
  if(ROOM_PAPERS[k])return ROOM_PAPERS[k][0];
  if(joinery[k])return joinery[k][0];
  if(k==='5.0.6')return 1.76;
  if(k==='5.2.1')return 1.836;
  if(k==='12.3.6')return 3.09;
  if(PLATES[k])return 0;
  if(shields.includes(k))return .816;
  if(k==='10.1.20')return .352;
  if(k==='8.1.21')return .48;
  if(k==='13.h.11835')return 1.017;
  if(k==='15.1.6')return 1;
  if(/tapestry:|rainbow tapestry|rome tapestry|trumpeters|ladies conversing|the education of|a man and a woman/i.test(t))return 544/392;
  if(k==='7.1.15')return 1.688;
  if(k==='12.1.6'||k==='8.1.15'||/altar frontal/i.test(t))return 1.914;
  if(/^(?:velvet |satin )?copes?\b/i.test(t))return /copes/i.test(t)?1.558:1.796;
  if(/^chasuble|dalmatic/i.test(t))return t.includes('Fronts')?1.276:/dalmatic/i.test(t)?1.023:.663;
  return 0
 }
 function heraldry(k,w,h){
  const isabella=k==='7.1.8',pisani=k==='7.2.1',scots=k==='18.2.31';
  const field=k==='4.1.10'?marble:isabella||pisani?iron:scots?black:shellac;
  const raised=field===marble?ivory:field===iron?patina:agedGilt;
  const plaque=(size,z,m)=>{
   const path=new T.Shape();
   path.moveTo(-.366,.389);path.quadraticCurveTo(0,.344,.366,.389);
   path.bezierCurveTo(.356,-.055,.376,-.303,0,-.488);
   path.bezierCurveTo(-.376,-.303,-.356,-.055,-.366,.389);
   put(new T.ExtrudeGeometry(path,{depth:.034,bevelSize:.011,bevelThickness:.008,bevelSegments:3}),m,0,0,z,size,size,1)
  };
  local(0,-.034,.025,0,()=>{
   if(scots)box(0,0,-.045,.837,.969,.07,wood);
   plaque(1,0,raised);plaque(.917,.041,field);
   if(pisani){
    for(let s of each)for(let i=0;i<6;i++)sphere(s*(.079+.025*i),.182-.053*i,.102,.038,.127,.019,raised,s*.81);
    bob(0,-.015,.122,.069,.218,.028,raised);
    sweep([[0,.119,.102,.052],[.031,.236,.119,.053],[.109,.25,.124,.018]],raised);
    for(let s of each)rod([.018*s,-.139,.103],[.129*s,-.207,.115],.011,raised)
   }else{
    box(0,-.021,.087,.024,.801,.018,raised);box(0,.026,.087,.638,.029,.018,raised);
    for(let s of each)for(let p of each){
     const x=.148*s,y=.024+.161*p;
     if(isabella&&p*s<0){
      box(x,y-.036,.103,.166,.119,.044,raised);
      for(let i=-1;i<=1;i++)box(x+i*.063,y+.039,.107,.038,i===0?.126:.081,.042,raised);
      put(disc,iron,x,y-.049,.128,.022,.033,1)
     }else if(scots){
      for(let i of each)sphere(x+i*.039,y,.101,.022,.059,.008,s===p?silver:gilt,i*.827);
      sphere(x,y+.032,.11,.026,.078,.011,gilt);box(x,y-.021,.12,.106,.013,.017,gilt)
     }else foliate(x,y,.097,p<0?.089:.098,raised,k==='9.4.18'?6:9)
    }
   }
   for(let s of each){
    arc(s*.327,.299,.021,.097,.121,-.64,1.51*PI,raised,.018,22);
    for(let i=0;i<7;i++)sphere(s*(.351-.0036*i*i),.176-.081*i,.028,.037,.063,.018,raised,-s*(.81-.107*i))
   }
   if(scots||isabella){
    for(let i=-2;i<=2;i++){
     sphere(.097*i,.45,.04,.029,.086,.021,raised,-i*.218);
     sphere(.11*i,.522-.006*i*i,.047,.026,.027,.025,raised)
    }
    box(0,.398,.04,.491,.049,.057,raised)
   }else foliate(0,.396,.061,.107,raised)
  },min(w/.892,h/1.147))
 }
 function brocade(k,t,notes,seed){
  const blues=['#283e53','#5c7666','#783346','#522332','#903626','#7d522a','#35575c','#786047'];
  const gown=k==='21.1.2',arch=k==='13.h.11835',hide=/leather|tooled/i.test(notes),
    velvet=/velvet|brocade/i.test(notes),flowers=k==='7.0.8',eagle=k==='12.3.5',blank=/linen/i.test(notes)&&!velvet;
  const ground=arch?'#244a68':gown?'#b9c3ad':flowers?'#164434':hide?'#734128':blank?'#c6bfa5':blues[seed%8];
  const silk=/silver/i.test(notes)||gown?'#ddd4c4':blank?'#7a5b35':'#d4aa5d';
  const accent=blues[(seed+3)%8];
  const brocade=incised(320,320,g=>{
   g.scale(.625,.625);
   const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
   const oval=(x,y,a,b,c,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,tau);g.fill()};
   const pen=(x,y,c,r,...points)=>{g.beginPath();g.moveTo(x,y);g.strokeStyle=c;g.lineWidth=r;
    for(let j=0;j<points.length;j+=6)g.bezierCurveTo(...points.slice(j,j+6));g.stroke()};
   const blossom=(x,y,r,c,n=6)=>{
    for(let j=0;j<n;j++)oval(x+.55*r*cos(j*tau/n),y+.55*r*sin(j*tau/n),.51*r,.223*r,c,j*tau/n);
    oval(x,y,r*.24,r*.24,accent)
   };
   rect(0,0,512,512,ground);
   const style=k==='21.3.17'?1:gown?2:arch?3:k==='12.2.1'?4:k==='9.3.11'?5:(seed>>>4)%6;
   const cell=flowers?47:72+(seed%5)*13;
   for(let j=-1;j<=512/cell+1;j++)for(let i=-1;i<=512/cell+1;i++){
    const x=i*cell+(j%2)*cell*.5,y=j*cell,d=.46*cell;
    if(flowers){
     const a=x+11*cos(i*13+j*11),b=y+9*sin(i*5-j);
     pen(a,b,'#94a16d',2,a+4,b+7,a-7,b+19,a,b+31);
     for(let s of each)oval(a+s*5,b+19+s*5,10,3,'#a9ae7a',-s*.654);
     blossom(a,b,9+3*sin(j*31+i*7),[silk,'#ce6251','#dbcbaf','#9fbccc'][Math.abs((j*7+i*3)%4)],6+j%3);
     continue
    }
    if(style===1){
     g.save();g.translate(x,y);g.rotate(PI*.25);
     rect(-d*.692,-d*.692,d*1.384,d*1.384,silk);rect(-d*.629,-d*.629,d*1.258,d*1.258,accent);
     rect(-d*.517,-d*.517,d*1.034,d*1.034,ground);
     for(let s of each)for(let p of each)oval(s*d*.347,p*d*.347,d*.168,d*.079,silk,s*p*.777);
     blossom(0,0,d*.338,silk,8);g.restore();continue
    }
    if(style===2){
     pen(x,y-d,silk,3,x+d*.94,y-d*.6,x-d*.72,y+d*.62,x,y+d);
     for(let i=0;i<5;i++){
      const s=i%2?-1:1;
      oval(x+d*.207*s,y-d*.586+i*d*.28,d*.289,d*.076,accent,s*.584)
     }
     blossom(x,y-d*.79,d*.226,silk,7);continue
    }
    if(style===3){
     for(let s of each)for(let i=1;i<6;i++)oval(x+s*d*.125*i,y+d*(.44-.179*i),d*.29,d*.071,silk,-s*(.3+i*.16));
     oval(x,y,d*.047,d*.65,silk);blossom(x,y-d*.461,d*.276,accent,9);
     continue
    }
    if(style===4){
     for(let i=0;i<10;i++){
      const a=tau*i/10;
      oval(x+.639*d*cos(a),y+.639*d*sin(a),.205*d,.054*d,silk,a+.478)
     }
     for(let i=0;i<5;i++)blossom(x+.332*d*cos(tau*i/5),y+.332*d*sin(tau*i/5),.142*d,silk);
     oval(x,y,d*.136,d*.136,accent);continue
    }
    if(style===5){
     pen(x-d,y,silk,3,x-d*.54,y+d*.628,x+d*.572,y-d*.615,x+d,y);
     for(let i=0;i<4;i++)oval(x-d*.674+i*d*.381,y+cos(i)*d*.32,d*.173,d*.076,silk,.74*i);
     blossom(x,y-d*.92,d*.422,silk,8);continue
    }
    for(let s of each){
     pen(x,y-d,silk,hide?4:2,x+s*d*.18,y-d*.34,x+s*d*1.24,y-d*.37,x+s*d,y+d*.18,
      x+s*d*.66,y+d*.68,x+s*d*.34,y+d*.4,x,y+d);
     for(let i=1;i<=3;i++)oval(x+s*d*(.29+.138*i),y+d*(.46-.23*i),d*.18,d*.055,silk,s*(i*.543-.34))
    }
    blossom(x,y-.11*d,d*(hide?.452:.29),silk,5+seed%5)
   }
   if(k==='22.h.17445'){
    rect(0,0,512,512,'#e6dac7');
    oval(256,256,99,144,'#9d3034')
   }
   if(k==='15.1.6'){
    for(const [x,c] of [[0,'#293f63'],[171,'#efe2c6'],[342,'#9e3329']])rect(x,0,171,512,c);
    for(let s of each)for(let j=0;j<15;j++){
     const a=.155+j*.209;
     oval(256+s*163*sin(a),256+184*cos(a),9,22,'#d8aa54',a*s);
     oval(256+s*134*sin(a),256+163*cos(a),8,18,'#b18a46',a*s+.78)
    }
    for(let j=-2;j<=2;j++)oval(256+j*19,143+2*j*j,9,30,'#c49648',.144*j);
    rect(216,162,80,11,'#ae7b38');
    for(let i=-1;i<=1;i++)blossom(256+47*i,299-14*i*i,17,'#bb8738')
   }
   if(arch){
    for(let s of each){
     const x=256+161*s;
     rect(x-19,187,38,259,silk);rect(x-13,194,26,249,accent);
     rect(x-31,404,62,38,silk);rect(x-29,175,58,17,silk);
     for(let i=0;i<7;i++)blossom(x,207+i*28,12,silk)
    }
    for(let j=0;j<29;j++){
     const a=j*PI/28;
     oval(256+161*cos(a),186-125*sin(a),12,26,silk,PI*.5+a);
     oval(256+161*cos(a),186-125*sin(a),6,13,accent,PI*.5+a)
    }
    for(let i=0;i<3;i++)rect(74-15*i,433+i*11,364+30*i,8,silk)
   }
   if(eagle){
    oval(256,235,172,174,ground);
    for(let s of each){
     for(let i=0;i<8;i++)oval(256+s*(39+i*12),186+16*i,19,68,silk,-s*.913);
     pen(256,214,silk,26,256+s*52,194,256+s*17,109,256+s*78,146);
     oval(256+s*55,141,22,15,silk);oval(256+s*59,139,4,4,ground);
     for(let j=-1;j<=1;j++)oval(256+s*44+j*14,94,5,24,silk,j*.33)
    }
    for(let i=-3;i<=3;i++)oval(256+17*i,332,13,54,silk,-i*.17);
    oval(256,249,48,78,silk);oval(256,234,31,42,accent)
   }
   for(let side=0;side<4;side++){
    rect(0,0,512,23,accent);
    for(let y of [2,19,27])rect(0,y,512,3,silk);
    for(let x=20;x<512;x+=16)oval(x,12,7,4,silk,.6);
    g.translate(512,0);g.rotate(PI/2)
   }
   for(let i=1;i<512;i+=3){rect(0,i,512,.8,'rgba(18,12,5,.26)');rect(i,0,.69,512,'rgba(255,244,198,.19)')}
  });
  brocade.roughness=hide?.49:velvet?.95:.607;brocade.bumpMap=brocade.map;brocade.bumpScale=.0014;
  return brocade
 }
 function fabric(k,t,notes,w,h,seed){
  if(shields.includes(k)){heraldry(k,w,h);return true}
  if(/tapestry:|rainbow tapestry|rome tapestry|trumpeters|ladies conversing|the education of|a man and a woman/i.test(t))return narrative(k,t,w,h,seed);
  const cope=/^(?:satin |velvet )?cope/i.test(t),chasuble=/chasuble/i.test(t),dalmat=/dalmatic/i.test(t);
  const pair=/copes|chasuble fronts/i.test(t),n=pair?2:1;
  const frame=t==='Frame',valance=/curtain|valance|canopy and dossal/i.test(t);
  const altar=/altar frontal/i.test(t);
  const field=brocade(k,t,notes,seed);
  for(let copy=0;copy<n;copy++)local((copy-(n-1)*.5)*w/n,0,0,0,()=>{
   const width=(pair?.946:1)*w/n,H=h*(pair&&cope?.48:1),scale=min(H,width);
   function point(u,v){
    const a=2*u-1,rr=.04+.96*(1-v),b=(v-.5),A=PI*u;
    let x=width*(u-.5),y=b*H,z=0;
    if(cope){
     x=-width*.5*rr*cos(A);
     y=H*(.48-rr*sin(A));
     z=scale*.043*rr*sin(15*A)
    }else if(dalmat){
     x*=v<.57?.536:v<.62?.55:v<.92?.965:1-.288*(v-.92)*12;
     y-=H*.065*(v**9)*max(0,1-a*a*9);
     z=scale*(.042*cos(5*PI*u)-a*a*.026)
    }else if(chasuble){
     x*=.728+.279*sin(PI*v)-.141*v;
     y-=H*(.071*v**9*max(0,1-a*a*6)-.078*(1-v)**7*a*a);
     z=scale*(.042*cos(6*PI*u+v*.5)-a*a*.067)
    }else if(k==='7.1.15'){
     y*=1-.962*u;z=scale*(.046*sin(11*u+v))
    }else if(valance){
     z=scale*(.049*sin(u*13*PI+v*1.2)+.032*cos(u*7*PI-v));
     y+=scale*(.036*cos(9*PI*u)-.01*sin(15*PI*u))*(1-v)
    }else if(!/leather|frame/i.test(t+notes)){
     z=scale*(.023*sin((seed%5+5)*PI*u+v*.619)+.013*cos(17*u-3*v))
    }
    return [x,y,z+.043]
   }
   const ribbon=(l,r,v0,v1,m)=>{
    const band=min(scale*.006,.01);
    const pts=[];
    for(let j=0;j<=42;j++){
     let u=j/42;const [x,y,z]=point(l+(r-l)*u,v0+(v1-v0)*u);
     pts.push([x,y,z+band])
    }
    line(pts,band,m)
   };
   drapeMesh(field,point,cope?74:44,dalmat?32:22);
   if(cope||chasuble||dalmat){
    ribbon(0,1,0,0,gilt);ribbon(0,1,1,1,agedGilt);
    if(cope){
     ribbon(0,1,.059,.059,agedGilt);
     for(let i=1;i<20;i++){
      const [x,y,z]=point(i/20,.044);
      sphere(x,y,z+.007,.014*scale,.018*scale,.01*scale,i%2?ivory:brass)
     }
     const r=.193*scale;
     put(disc,satin[seed%5],0,H*.396,scale*.059+.04,r,r,1);
     medallion(0,H*.396,scale*.059+.047,r,gilt);
     foliate(0,H*.396,scale*.059+.056,r*.719,agedGilt);
     for(let s of each){
      rod([s*width*.064,H*.418,.07],[s*width*.174,H*.207,.084],.008*scale,agedGilt);
      cyl(s*width*.174,H*.154,.084,.018*scale,.104*scale,brass)
     }
    }else{
     for(let s of each){
      const u=.5+s*(dalmat?.152:.069);
      ribbon(u,u,0,.941,gilt);
      if(chasuble)ribbon(u,u+.363*s,.56,.802,gilt);
      else ribbon(.086,.914,.078+.031*s,.078+.031*s,gilt)
     }
    }
    return
   }
   if(frame){
    box(0,0,-.037,width,H,.047,wood);
    edge(0,0,.044,width,H,scale*.072,.097,oak);
    for(let j=0;j<3;j++)edge(0,0,.099,width-j*scale*.049,H-j*scale*.049,.009,.017,j===1?wood:gilt);
    for(let s of each)for(let a of each)foliate(s*(width*.5-scale*.028),a*(H*.5-scale*.028),.118,.066*scale,agedGilt)
   }
   if(valance){
    const header=(u,v)=>[width*(u-.5),H*.5-scale*(1-v)*(.185+.097*abs(sin(3*PI*u))),scale*(.122+.026*cos(53*u))+.042];
    drapeMesh(satin[(seed+3)%5],header,54,6);
    for(let i=0;i<=48;i++){
     const [x,y,z]=header(i/48,0);
     sphere(x,y,z,.012*scale,.017*scale,.013*scale,brass);
     if(i%4===0)cyl(x,y-.041*scale,z,.009*scale,.067*scale,gilt)
    }
   }
   if(altar){
    const color=/silver/i.test(notes)?silver:agedGilt;
    const r=min(.377*H,width*.24);
    put(disc,patina,0,0,.096,r,r*1.13,1);
    for(let i=0;i<3;i++)arc(0,0,.101,r*(1-.044*i),r*(1.13-.046*i),0,tau,color,.008*scale,50);
    const virgin=/virgin/i.test(t);
    if(virgin||/saint/i.test(t)){
     const num=/catherine/i.test(t)?3:1;
     for(let i=0;i<num;i++){
      const s=i-(num-1)/2;
      local(s*r*.459,r*(s?-.49:-.792),.115,-.323*s,()=>figure(virgin&&s===0?ivory:color,{halo:true,child:virgin&&!s&&/child/i.test(t),veil:virgin&&s<=0,beard:!virgin||s>0},s*.194),r*(s?.59:.999));
      if(/crescent/i.test(t))arc(0,0,.114,r*.893,r*.88,PI*1.145,PI*1.855,gilt,r*.056,19)
     }
    }else foliate(0,0,.121,r*.806,color);
    for(let s of each)for(let j=-1;j<=1;j++)foliate(s*width*.387,j*.285*H,.102,.091*scale,color,8)
   }
   if(/leather panel/i.test(t)){
    for(let s of each)for(let j=-2;j<=2;j++){
     arc(.253*width*s,H*.177*j,.055,.117*width,.082*H,0,tau,agedGilt,.004,20);
     foliate(.253*width*s,H*.177*j,.061,.062*scale,agedGilt,7)
    }
   }
   if(!frame&&!altar&&!/leather|bookmark/i.test(t)){
    rod([-width*.518,H*.5+.017,.045],[width*.518,H*.5+.017,.045],.013*scale,brass);
    if(!/pennant|flag/i.test(t))for(let j=0;j<27;j++){
     const [x,y,z]=point((j+.5)/27,0);
     cyl(x,y-.021*scale,z,.004*scale,.045*scale,seed%2?ivory:brass)
    }
   }
  });
  return true
 }
 // Original woven scene studies for unsourced hangings. The arrangement,
 // clothing, scenery and poses are interpretive. Source images take priority.
 function narrative(k,t,w,h,seed){
  const room=Number(k.split('.')[0]);
  const landscape=room===8||k==='4.1.1',noah=k==='9.1.24',rome=k==='9.3.19',court=room===18;
  const gallery={
   '4.1.1':[[206,339,1,'lady'],[365,335,-1,'court']],
   '7.3.3':[[139,338,1,'court'],[324,341,-1,'worker'],[428,309,-1,'worker']],
   '7.3.11':[[176,333,1,'elder'],[324,352,-1,'prince'],[411,306,-1,'lady']],
   '8.0.21':[[122,316,1,'court'],[382,346,-1,'lady'],[454,317,-1,'court']],
   '8.0.24':[[112,293,1,'lady'],[181,344,1,'lady'],[415,346,-1,'court']],
   '8.1.24':[[129,341,1,'lady'],[251,336,1,'lute'],[425,344,-1,'court']],
   '8.0.3':[[112,311,1,'court'],[182,296,-1,'lady'],[353,346,1,'seated'],[439,354,-1,'court']],
   '9.1.24':[[238,346,1,'elder'],[383,334,-1,'lady']],
   '9.3.19':[[226,329,-1,'court'],[368,352,-1,'lady']],
   '18.0.1':[[113,324,1,'king'],[252,339,1,'lady'],[402,348,-1,'elder']],
   '18.0.8':[[159,340,1,'elder'],[326,333,-1,'lady'],[433,314,-1,'lady']],
   '18.1.1':[[136,343,1,'king'],[377,343,-1,'worker']],
   '18.2.8':[[153,337,1,'court'],[334,343,-1,'lady'],[432,310,-1,'lady']],
   '18.2.11':[[134,335,1,'queen'],[361,333,-1,'court'],[436,318,-1,'court']],
   '18.2.22':[[110,336,1,'trumpet'],[245,309,1,'trumpet'],[363,346,1,'trumpet']],
   '18.2.25':[[125,327,1,'lady'],[214,350,1,'lady'],[403,345,-1,'court']],
   '18.3.8':[[127,342,1,'elder'],[333,351,-1,'child'],[439,338,-1,'lady']],
   '18.3.20':[[139,346,1,'court'],[381,346,-1,'lady']]
  }[k];
  if(!gallery)return false;
  const yarn=incised(544,392,g=>{
   let state=seed;
   const roll=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
   const ink='#3d3328',pine='#334c45',moss='#6f774f',sage='#9b9b73',gold='#c49755',straw='#dab77e',skin='#dfb685',salt='#ecdbad',earth='#8d663f',red='#8c4933',air='#97acad';
   const oval=(c,x,y,a,b,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,tau);g.fill()};
   const path=(c,n,...d)=>{g.beginPath();g.moveTo(d[0],d[1]);for(let i=2;i<d.length;i+=2)g.lineTo(d[i],d[i+1]);
    if(!n){g.closePath();g.fillStyle=c;g.fill()}else{g.strokeStyle=c;g.lineWidth=n;g.stroke()}};
   const rect=(c,x,y,a,b)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
   const flower=(x,y,r,c)=>{for(let i=0;i<5;i++)oval(c,x+cos(i*tau/5)*r,y+sin(i*tau/5)*r,r*.72,r*.641);oval(gold,x,y,r*.593,r*.593)};
   g.lineJoin='round';g.lineCap='round';
   rect(rome?earth:air,0,0,544,392);
   for(let i=0;i<101;i++)oval(i%3?straw:salt,544*roll(),55+roll()*75,roll()*22,roll()*3);
   for(let j=0;j<4;j++)for(let i=-1;i<6;i++)oval([sage,moss,pine,earth][j],118*i+roll()*74,171+j*26,142,43+roll()*47);
   rect(moss,0,221,544,171);
   if(noah){
    for(let i=0;i<5;i++){
     g.beginPath();g.arc(280,236,184-7*i,PI,2*PI);g.strokeStyle=[red,gold,straw,sage,pine][i];g.lineWidth=7;g.stroke()
    }
    path(ink,0,102,161,216,161,196,184,132,184);rect(straw,126,144,72,16);path(earth,0,118,144,163,119,202,144)
   }
   if(!noah&&!court){
    const x=landscape?201:177+roll()*142;
    for(let j=-3;j<=3;j++){
     const a=x+32*j,b=(landscape?137:121)-roll()*38;
     rect(ink,a,b,32,184-b);rect(j%2?straw:sage,a+1,b,29,179-b);
     path(rome?red:pine,0,a-5,b,a+16,b-(j%2?23:11),a+37,b);
     for(let i=0;i<3;i++)for(let p=0;p<2;p++)rect(ink,a+6+p*14,b+7+i*18,5,10);
     if(rome)for(let i=0;i<5;i++)oval(i%2?red:gold,a+i*6,b-27+roll()*21,6,9+roll()*23,roll())
    }
   }
   const palace=['18.0.1','18.2.11','18.2.22','18.2.25','7.3.11'].includes(k);
   if(palace){
    for(let j=0;j<3;j++){
     const x=50+149*j;
     rect(earth,x,93,149,154);rect(ink,x+10,104,129,138);
     oval(straw,x+74,108,76,68);oval(moss,x+74,108,62,51);rect(moss,x+12,108,124,125);
     for(let i=0;i<12;i++){
      const a=i*PI/12;
      path(earth,2,x+74+64*cos(a),108-51*sin(a),x+74+75*cos(a),108-67*sin(a))
     }
     for(let s of each){
      const sx=x+71+s*66;
      rect(straw,sx,104,13,135);rect(gold,sx,104,4,135);rect(salt,sx-5,98,23,10);
      rect(salt,sx-5,225,23,10)
     }
    }
    for(let i=0;i<6;i++){
     const y=220+i*i*3.9;
     rect(i%2?earth:gold,30,y,486,3+i*5);
     for(let j=0;j<12;j++)path(ink,1,271+(j-6)*(27+i*6),y,271+(j-6)*(33+i*6),y+4+i*5)
    }
   }else if(court){
    for(let i=0;i<4;i++){
     const x=149+75*i,y=135+sin(seed+i)*16;
     path(earth,0,x-44,y+63,x,y-24,x+44,y+63);
     path(straw,0,x-37,y+60,x,y-21,x-4,y+60);path(ink,0,x-8,y+60,x,y+31,x+8,y+60);
     path(ink,1,x,y-24,x,y-50);path(red,0,x,y-50,x+28,y-44,x,y-37)
    }
   }
   if(landscape||noah||k==='18.3.20'){
    rect(air,0,187,544,62);for(let i=0;i<232;i++)oval(i%3?sage:salt,544*roll(),189+55*roll(),roll()*17,roll()*.89);
    if(k==='8.0.21'){
     path(ink,0,187,221,339,221,311,237,213,237);path(earth,3,251,220,251,97);path(salt,0,255,104,309,206,255,197);
     for(let i=0;i<5;i++)path(gold,2.7,226+15*i,214,215+i*15,241)
    }
   }
   for(let i=0;i<220;i++)oval([pine,moss,straw,earth][i%4],544*roll(),245+104*roll(),roll()*23,roll()*2.1);
   function tree(x,y,H,d){
    path(ink,12,x,y,x-6*d,y-H*.49,x+27*d,y-H*.83,x+14*d,y-H);
    path(earth,6,x,y,x-3*d,y-H*.49,x+30*d,y-H*.83,x+16*d,y-H);
    for(let j=0;j<7;j++){
     const a=x+(32+roll()*77)*d,b=y-H+roll()*59;
     path(ink,3.3,x+7*d,y-H*.652,a,b);
     for(let i=0;i<61;i++){
      const px=a+52*roll()-28,py=b+42*roll()-14;
      oval([pine,moss,ink,sage][i%4],px,py,4+roll()*8,4+roll()*6,roll());
      oval(i%2?straw:sage,px,py-3,2.95,1.41,roll())
     }
    }
   }
   if(!palace){
    if(k!=='8.0.3'&&k!=='18.3.8')tree(56,263,176+roll()*44,1);
    if((seed%2||landscape)&&!rome)tree(494,273,194+roll()*46,-1)
   }else if(k!=='18.2.22'){
    const x=k==='7.3.11'?261:142;
    path(red,0,x-83,86,x-83,194,x+83,194,x+83,86,x,38);
    path(straw,4,x-83,194,x-83,87,x,38,x+83,87,x+83,194);
    for(let i=-4;i<=4;i++){oval(gold,x+18*i,86,10,18);oval(red,x+18*i,82,9,17)}
   }
   if(k==='8.0.24')tree(329,262,171,-1);
   if(k==='18.3.20'){
    rect(earth,191,262,140,58);oval(ink,261,260,73,17);oval(straw,261,257,71,16);oval(pine,261,257,57,11);
    for(let j=0;j<3;j++)rect(straw,190,275+j*18,141,2)
   }
   for(let i=0;i<204;i++){
    const x=roll()*544,y=276+roll()*86;path(pine,1,x,y,x+4,y-9);oval(sage,x,y-5,4,1,.73);
    if(i%3===0)flower(x+3,y-9,1.8,i%2?salt:red)
   }
   function guest(x,y,s,role,j){
    const tall=(role==='child'||role==='prince')?.65:role==='seated'?.81:court?1.11:.916;
    const female=/lady|queen|seated/.test(role),wear=[red,pine,gold,earth,air,moss][(seed+j)%6],lining=[straw,red,pine,air,earth][(seed*3+j)%5];
    g.save();g.translate(x,y);g.scale(tall*s,tall);
    oval(ink,0,0,47,6);
    for(let i of each){
     path(ink,10,i*12,-62,i*17,-33,i*20,-5);
     path(straw,7,i*12,-62,i*17,-33,i*20,-5);oval(ink,i*20+4,-4,11,4)
    }
    const short=!female&&role!=='elder'&&role!=='king',len=short?-52:-5;
    path(ink,0,-19,-122,14,-121,19,-92,47,len,13,len+4,-26,len,-48,len+2,-21,-79);
    for(let i=0;i<12;i++)path(i%3===0?lining:wear,0,-20+i*3,-101,-45+i*7.3,len,-32+i*7.3,len,-14+i*3,-101);
    for(let i=0;i<9;i++)path(i%3?gold:ink,1,-16+i*4,-81,-34+i*8.7,len-3);
    path(wear,0,-25,-117,-3,-130,20,-114,15,-84,-18,-84);path(straw,3,-19,-83,16,-85);
    path(lining,0,-23,-124,-51,-54,-31,-34,-15,-94,12,-113);
    rect(skin,-6,-136,11,18);oval(ink,0,-142,16,20);oval(skin,4,-141,12,15);
    path(skin,0,11,-147,21,-139,12,-138);oval(ink,11,-145,1.6,1.4);path(red,1,10,-134,15,-135);
    oval(ink,-8,-148,9,15);oval(ink,0,-154,14,6);
    if(female){path(salt,0,-16,-153,1,-161,13,-156,-4,-149,-13,-99,-30,-106);oval(straw,-2,-157,18,5,-.19)}
    else if(role==='elder')oval(salt,5,-126,9,14,-.39);
    else{oval(ink,-4,-159,19,9);oval(ink,-1,-154,26,5,-.11);oval(straw,-15,-168,4,15,-.73)}
    if(/king|queen|prince/.test(role)){
     path(gold,0,-18,-155,-21,-174,-9,-163,0,-178,8,-163,18,-174,15,-155);
     for(let i=-1;i<=1;i++)oval(salt,11*i,-160,2.5,2.5)
    }
    const high=role==='trumpet'||noah;
    if(rome||k==='18.3.8')path(lining,0,-17,-116,-72,-122,-90,-94,-61,-101,-36,-71,-14,-76);
    if(role==='seated')path(earth,6,-36,-51,-62,-45,-57,0);
    path(ink,14,-15,-117,-4,-86,35,high?-134:-102);path(lining,11,-15,-117,-4,-86,35,high?-134:-102);
    path(straw,2,-19,-114,-6,-80,33,high?-129:-97);
    oval(skin,39,high?-136:-105,8,4,-.445);
    if(role!=='trumpet'&&!noah){
     const Y=k==='18.3.20'?-83:role==='lady'?-73:role==='king'||role==='queen'?-129:-102;
     const X=k==='18.3.20'?65:role==='lady'?12:65;
     path(ink,12,12,-115,31,-93,X,Y);path(wear,9,12,-115,31,-93,X,Y);
     oval(skin,X+4,Y,7,4,-.61)
    }
    if(role==='trumpet'){
     path(gold,5,15,-137,90,-148);path(straw,0,78,-146,111,-163,116,-134);
     oval(ink,113,-149,4,15,-.141)
    }else if(role==='lute'){
     oval(ink,2,-85,28,19,-.7);oval(straw,2,-85,26,17,-.7);oval(ink,6,-87,7,7);
     path(ink,6,21,-97,62,-130);path(straw,2,-11,-74,66,-131);oval(skin,36,-110,7,4,-.584);oval(earth,-11,-77,5,8,-.662)
    }else if(role==='worker'&&k==='7.3.3')for(let q=0;q<5;q++)path(earth,5,-31+q*3,-60,-61+q*7,-155);
    g.restore()
   }
   gallery.forEach((p,i)=>guest(...p,i));
   if(k==='18.1.1'){
    g.save();g.translate(6,10);
    path(ink,4,265,250,242,266,233,266);path(salt,2,265,250,242,266,233,266);
    path(ink,5,295,252,312,262,328,259);
    oval(ink,285,248,35,16);oval(straw,285,247,33,14);
    oval(earth,301,248,12,11);oval(salt,277,255,18,4);oval(salt,320,245,6,6);
    for(let s of each){oval(ink,262+s*5,224,4,17,.468+s*.286);oval(straw,262+s*5,224,2,15,.468+s*.286)}
    oval(ink,255,238,14,11);oval(straw,255,238,12,9);oval(ink,253,235,2,2);oval(ink,242,238,2,2);
    path(ink,1,255,240,242,244,255,242,244,249);g.restore()
   }
   if(k==='18.1.1'||k==='18.2.11'||k==='7.3.11'){
    const x=k==='7.3.11'?226:k==='18.1.1'?292:250;rect(salt,x,197,39,25);path(earth,1,x,197,x+19,211,x+39,197);oval(red,x+19,211,4,4)
   }
   if(k==='18.2.8')for(let j=0;j<17;j++)oval(salt,204+j*5.1,220+34*sin(j*.19),3,3);
   if(k==='18.3.20'){
    oval(earth,311,248,14,20);rect(straw,302,223,17,15);oval(ink,310,224,9,3)
   }
   for(let j=0;j<4;j++){
    const L=j%2?392:544;
    rect(pine,0,0,L,31);rect(ink,0,0,L,4);rect(gold,0,5,L,2);rect(straw,0,27,L,3);
    if(court){
     rect(earth,0,0,L,5);
     for(let i=20;i<L;i+=46){
      oval(gold,i,15,17,11);oval(red,i,15,14,9);flower(i,15,4.3,salt);
      oval(moss,i+18,12,7,3,.66);oval(sage,i+23,18,7,3,-.66)
     }
    }else if(room===9||room===7){
     rect(ink,0,4,L,22);
     for(let i=10;i<L;i+=20){path(straw,2,i-10,14,i,6,i+10,14,i,22,i-10,14);oval(red,i,14,4,4)}
    }else for(let i=13;i<L;i+=19){
     oval(sage,i-6,16,7,3,.8);flower(i,16,4.42,i%3?salt:red)
    }
    g.translate(L,0);g.rotate(PI/2)
   }
   for(let i=0;i<544;i+=2){
    rect('rgba(41,30,18,.23)',i,0,1,392);
    rect('rgba(248,213,149,.17)',0,i,544,1)
   }
  });
  yarn.roughness=.958;yarn.bumpMap=yarn.map;yarn.bumpScale=.0009;
  drapeMesh(yarn,(u,v)=>[(u-.5)*w,(v-.5)*h+.013*sin(24*u)*(1-v),.047+.021*sin(26*u+v*.5)+.012*cos(18*u-v*.84)],68,16);
  rod([-.514*w,h*.5+.021,.032],[w*.514,h*.5+.021,.032],.024,oak);
  for(let s of each)bob(s*.519*w,h*.5+.022,.032,.031,.04,.04,gilt);
  for(let j=0;j<46;j++)cyl((j/45-.5)*w,-h*.5-.029,.04,.006,.073,j%2?agedGilt:ivory);
  return true
 }

 function architecture(t,w,m){
  const low=/bracket|corbel|altar|pedestal/i.test(t),n=/columns|capitals/i.test(t)?2:1;
  for(let i=0;i<n;i++){
   const x=(i-(n-1)*.5)*w/n;
   local(x,0,0,0,()=>{
    const h=low?.827:1.658;
    box(0,.092,0,.511,.184,.53,m);
    if(low)box(0,h/2+.111,0,.413,h*.84,.438,m);
    else spindle(0,h*.5,0,.163,h,m);
    for(let y of [.174,.248,h-.056,h+.049])spindle(0,y,0,.223,.051,m);
    for(let j=0;j<10;j++){
     const a=j*tau/10;
     sphere(.169*sin(a),h-.072,.169*cos(a),.055,.144,.058,m,-.337*sin(a),.337*cos(a))
    }
    box(0,h+.114,0,.539,.094,.551,m);
    if(/animal|lion/i.test(t))local(0,.298,.174,0,()=>portrait(m,true),.911)
   },min(1,w/(n*.55)))
  }
 }
 function smallArt(t,k,w,m){
  plinth(0,0,.811,min(.316,w*.458),oak);
  local(0,.837,0,0,()=>{
   if(/galleon/i.test(t)){
    bob(0,.075,0,.376,.101,.13,wood);
    box(0,.134,0,.674,.071,.239,oak);
    for(let j=-1;j<=1;j++){
     const h=j?.472:.612;
     cyl(j*.218,.155+h*.5,0,.011,h,oak);
     for(let i=0;i<3;i++){
      const y=.18+(i+.48)*h/3;
      sphere(j*.218,y,.015,.091-i*.009,h*.141,.042,ivory);
      box(j*.218,y+h*.142,0,.202-i*.013,.011,.014,brass)
     }
    }
   }else if(/tripod/i.test(t)){
    turned([[0,0],[1,1],[.77,.94],[0,.341]],0,.472,0,.211,.137,m);
    for(let j=0;j<3;j++)local(0,0,0,tau*j/3,()=>rod([.195,0,0],[.112,.546,0],.017,m))
   }else if(/garden/i.test(t)){
    box(0,.093,0,.662,.167,.421,celadon);
    for(let i=-2;i<=2;i++)for(let s of each){
     sphere(i*.104,.207,s*.061,.098,.081+.107*abs(sin(i)),.082,jade,i*.733)
    }
   }else if(/foot$/i.test(t)){
    bob(0,.097,.004,.121,.082,.236,m);bob(0,.167,-.099,.099,.169,.122,m);
    for(let i=-2;i<=2;i++)bob(.043*i,.068,.205-.008*i,.021,.032,.049,m)
   }else if(/rape of europa/i.test(t)){
    bob(.014,.244,.021,.245,.119,.101,bronze);bob(-.214,.346,.01,.098,.143,.09,bronze,.77);
    for(const s of each){
     for(const v of each)rod([s*.129,.234,v*.057],[s*.233,.015,v*.093],.031,bronze);
     sphere(-.216,.462,.098*s,.023,.087,.019,bronze,-.743,.183*s)
    }
    local(.059,.323,0,-.36,()=>figure(bronze,{dance:true},-.58),.359)
   
   }
  },min(1,w/.762))
 }

 // Botanical records represent seasonal displays. Inspect them separately
 // without permanently planting all nine in the April courtyard.
 function botany(id){
  const palm=id===29198000,fern=id===29197000,ivy=id===29196000,jadePlant=id===29226000,creeping=id===29195000;
  const greens=[0x466528,0x2b552d,0x628137,0x365633].map(c=>mat(c));
  const colors=({29227000:[0x82496c,0xf2d8ef],29228000:[0xd63224,0xef9673],29223000:[0xeeba40,0xffcd75],29200000:[0xe8e6db,0x998859]})[id];
  turned([[0,0],[.699,0],[.956,.852],[1,.862],[1,1],[.872,1],[.867,.887],[0,.887]],0,0,0,.198,.249,clay);
  spindle(0,.23,0,.179,.028,umber);
  if(fern||palm){
   const h=palm?1.238:.861;
   turned([[0,0],[1,0],[.836,.55],[.732,.866],[.87,.971],[.65,1]],0,.236,0,.073,h,fern?oak:wood);
   for(let i=0;i<14;i++)band(0,.29+h*i/15,0,.069-i*.0013,fern?umber:sand);
   for(let i=0;i<10;i++)local(0,h+.212,0,i*2.4,()=>{
    const a=i%3*.083+.198;
    for(let j=0;j<14;j++){
     const u=j/14;
     const point=v=>[v*.658,a*sin(v*2.436)-.167*v*v,0];
     const p=point(u);rod(p,point(u+1/14),.006,greens[i%4]);
     for(const s of each)sphere(p[0]+.029,p[1],s*.078,.034,.009,(palm?.156:.117)*(.51+.49*sin(u*PI)),greens[(i+j)%4],0,s*.193,s*.612)
    }
   });
  }else if(ivy||jadePlant||creeping){
   for(let j=0;j<9;j++)local(0,.249,0,j*2.4,()=>{
    const p=u=>[u*(creeping?.266:.337),jadePlant?(.489+.118*sin(j))*u:.155*sin(u*PI)-u*u*(ivy?.219:.12),0];
    for(let i=0;i<9;i++){
     const u=i/9,v=p(u);rod(v,p((i+1)/9),jadePlant?.013:.006,greens[1]);
     for(const s of each)sphere(v[0],v[1],s*.041,creeping?.043:.058,jadePlant?.02:.009,.047,greens[(i+j)%4],.422,s*.462);
     if(ivy)for(const a of each)sphere(v[0]+.027,v[1],.057*a,.034,.012,.071,green,.293,0,a*.419)
    }
   });
  }else{
   const mum=id===29223000,slipper=id===29200000;
   for(let i=0;i<15;i++)local(0,.292,0,2.4*i,()=>sphere(.144,.09,0,.041,.245,.017,greens[i%4],-.431-.56*abs(sin(i))));
   for(let j=0;j<(mum?8:4);j++)local(0,.253,0,j*2.401,()=>{
    const h=.333+.284*abs(sin(j*1.98+.518));rod([0,0,0],[.14,h,0],.008,greens[1]);
    local(.14,h,0,1.38,()=>{
     const n=mum?34:6;
     for(let i=0;i<n;i++){
      const a=i*2.4,r=mum?.061-.0014*i:.058;
      sphere(r*cos(a),r*sin(a),i*.001,.066,.018+(mum?0:.019),.014,colors[i%2],a)
     }
     sphere(0,slipper?-.04:0,.034,.032,slipper?.047:.026,.027,slipper?colors[0]:amber);
     for(let i=-1;i<=1;i++)rod([0,0,.038],[.016*i,.017,.089],.002,gilt)
    },1,-.442)
   })
  }
 }

 // The wind harp has a resonating box. The French harp has a tall pillar,
 // raked soundboard, swept neck and a foot with seven separate pedals.
 function instruments(k,w,h){
  const gold=mat(0xb98941,{roughness:.35,metalness:.55}),lacquer=mat(0x473122,{roughness:.39});
  const maple=mat(0xb77e42,{map:timber,roughness:.52});
  if(k==='10.3.7'){
   local(0,0,.025,0,()=>{
    box(0,0,0,1.54,.302,.215,maple);
    for(let s of each){
     box(s*.729,0,0,.096,.367,.273,oak);
     box(0,s*.162,0,1.585,.023,.249,lacquer);
     box(0,s*.153,.132,1.436,.006,.008,gold);
     box(s*.596,0,.138,.029,.296,.057,oak);
     for(let j=0;j<12;j++)spindle(s*.665,.021*j-.115,.134,.008,.054,brass);
    }
    for(let x of [-.356,0,.356]){
     put(disc,black,x,0,.112,.09,.09,1);
     medallion(x,0,.115,.103,lacquer);medallion(x,0,.116,.092,gold);
     for(let j=0;j<8;j++)medallion(x+.039*cos(j*PI/4),.039*sin(j*PI/4),.117,.042,gold)
    }
    for(let j=0;j<12;j++){
     const y=.021*j-.115;
     line([[-.664,y,.137],[-.61,y,.169],[.61,y,.169],[.664,y,.137]],.0014+j*.00009,silver)
    }
   },min(w/1.59,h/.369));return
  }
  const top=t=>1.578+.071*cos(1.57*t*3.15)-.24*t;
  local(0,-h*.475,.051,0,()=>{
   box(0,.063,0,.93,.105,.346,lacquer);
   box(-.02,.122,0,.879,.029,.322,gold);
   for(let i=-3;i<=3;i++){
    const x=i*.094;
    rod([x,.087,.163],[x-.024,.036,.224],.01,brass);
    bob(x-.024,.031,.245,.025,.012,.047,gold)
   }
   for(let s of each){
    bob(.395*s,.036,0,.083,.038,.171,oak);
    band(.395*s,.049,0,.069,gold,1.67)
   }
   spindle(-.391,.883,0,.059,1.495,lacquer);
   for(let j=0;j<12;j++){
    const a=j*PI/6;
    cyl(-.391+.058*cos(a),.896,.058*sin(a),.006,1.147,gold)
   }
   for(let y of [.157,.217,.26,.313,1.453,1.501,1.588,1.672])spindle(-.391,y,0,y===1.588?.104:.083,.024,gold);
   for(let j=0;j<10;j++){
    const a=j*tau/10;
    sphere(-.391+.071*sin(a),1.534,.071*cos(a),.018,.069,.014,gilt,-.36*sin(a),.36*cos(a));
    sphere(-.391+.062*sin(a),1.709,.062*cos(a),.029,.063,.029,gilt,.429*sin(a),-.429*cos(a))
   }
   turned([[0,0],[.787,.07],[1,.24],[.61,.691],[.15,1],[0,1]],-.391,1.674,0,.064,.137,gold);
   sweep([[-.236,.116,0,.162,.144],[-.177,.327,0,.143,.121],[.065,.69,0,.104,.092],[.317,1.076,0,.071,.076],[.477,1.316,0,.037,.054]],maple,[0,0,1],6,19);
   for(let s of each){
    line([[-.344,.137,.112*s],[-.209,.374,.108*s],[.273,1.091,.066*s],[.458,1.316,.039*s]],.011,gold);
    for(let i=0;i<7;i++)sphere(-.208+.075*i,.251+.118*i,s*(.144-i*.008),.021,.052,.008,lacquer,-.568)
   }
   const ridge=Array.from({length:17},(_,i)=>[-.349+.821*i/16,top(i/16),0,.058,.062]);
   sweep(ridge,lacquer);line(ridge.map(([x,y])=>[x,y+.031,.057]),.007,gold);
   line(ridge.map(([x,y])=>[x,y-.043,.041]),.007,gold);
   for(let j=0;j<41;j++){
    const t=j/41,x=-.305+.726*t,y=top((x+.349)/.821);
    const start=.219+1.018*t;
    rod([x,start,.045],[x,y,.046],.00154+(1-t)*.00062,j%7===0?red:j%7===3?blue:silver);
    cyl(x,y,.064,.007,.027,gold,PI/2);
    sphere(x,y-.031,.061,.006,.007,.006,brass)
   }
   for(let i=-1;i<=1;i++)medallion(-.391,1.592+i*.018,.09,.029,gold);
   bob(.466,top(1),0,.061,.083,.064,gold)
  },min(w/.985,h/1.886))
 }
 function clockStudy(k,w,h){
  const japan=k==='10.3.20',shell=japan?mat(0x392220,{roughness:.26}):mat(0x556554,{roughness:.56});
  const gold=mat(0xc19251,{roughness:.38,metalness:.62});
  local(0,0,.023,0,()=>{
   const y=japan?.417:.138,R=japan?.169:.261;
   if(japan){
    box(0,-.128,0,.269,1.048,.139,shell);edge(0,-.137,.073,.217,.981,.014,.015,gold);
    box(0,-.13,.084,.082,.942,.021,oak);
    for(let j=0;j<13;j++){
     const v=-.531+j*.064;
     box(-.014,v,.101,j%3?.045:.071,.004,.005,ivory);
     sphere(.076,v,.097,.006,.007,.004,brass)
    }
    box(0,-.303,.117,.214,.023,.016,brass);
    for(let i=0;i<6;i++)box(.074,-.549+i*.121,.102,.014,.014,.011,gold,0,.785);
    for(const s of each){
     foliate(.165*s,.28,.142,.028,gold);
     foliate(.165*s,.608,.142,.028,gold);
     for(let j=0;j<5;j++){
      const y=-.527+j*.159;
      sphere(.094*s,y,.084,.008,.024,.004,gold,-.76*s);
      sphere(.094*s,y+.024,.084,.014,.008,.004,gold,.52*s)
     }
    }
    for(let s of each)rod([.122*s,.337,.089],[.122*s,-.561,.089],.004,gold);
    box(0,.448,.007,.441,.449,.218,shell);edge(0,.451,.123,.404,.414,.014,.018,gold);
    for(let i=0;i<3;i++)box(0,.669+.025*i,.003,.48-.047*i,.023,.254-.029*i,i%2?brass:shell);
    box(0,-.673,0,.322,.05,.182,shell);spindle(0,.768,0,.078,.065,brass)
   }else{
    box(0,-.459,0,.76,.126,.306,shell);box(0,-.386,0,.794,.025,.331,gold);
    box(0,-.172,0,.565,.419,.249,shell);box(0,.122,0,.63,.398,.237,shell);
    put(roundPost,shell,0,.15,0,.329,.236,.329,PI/2);
    for(const s of each){
     bob(s*.289,-.571,0,.051,.072,.101,bronze);
     spindle(s*.296,-.164,.131,.027,.398,gold);
     for(let j=0;j<3;j++)arc(.31*s,-.028-j*.137,.139,.067,.071,0,tau,gold,.011,18);
     for(let j=0;j<8;j++)sphere(s*(.055+.03*j),.43-.0029*j*j,.111,.024,.069,.012,gold,s*(j*.21-.91))
    }
    spindle(0,.466,0,.068,.119,gold);bob(0,.557,0,.055,.081,.053,bronze);
    edge(0,-.454,.156,.706,.093,.009,.016,gold);
    for(let j=-10;j<=10;j++)sphere(j*.032,-.455,.166,.008,.016,.007,gold,.42);
    for(let s of each){
     arc(.131*s,-.244,.129,.099,.061,0,tau,gold,.006,30);
     for(let j=0;j<8;j++){
      const x=s*(.05+j*.026),y=-.233-.064*sin(j*.435);
      sphere(x,y,.136,.012,.037,.011,agedGilt,-.65*s*cos(j*.435));
      sphere(x,y+.021,.141,.007,.01,.01,gilt)
     }
     for(let j=0;j<4;j++)bob(.29*s,-.357+j*.119,.142,.038,.013,.033,gold)
    }
    foliate(0,-.251,.148,.071,gold,12)
   }
   put(roundPost,bronze,0,y,.134,R*1.088,.062,R*1.088,PI/2);
   put(disc,japan?brass:cream,0,y,.168,R,R,1);
   medallion(0,y,.169,R,gold);medallion(0,y,.171,R*.675,japan?iron:brass);
   if(!japan){
    const numbers=incised(512,512,g=>{
     g.translate(256,256);g.fillStyle='#251e18';g.font='bold 39px serif';g.textAlign='center';g.textBaseline='middle';
     for(const label of ['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']){
      g.fillText(label,0,-196,77);g.rotate(PI/6)
     }
    });
    put(plane,numbers,0,y,.175,2*R,2*R,1);
    for(let s of each){
     put(disc,black,s*R*.31,y-R*.23,.173,.011,.011,1);
     medallion(s*R*.31,y-R*.23,.174,.012,gold)
    }
   }
   for(let j=0;j<60;j++){
    const a=tau*j/60;
    box(R*.91*sin(a),y+R*.91*cos(a),.175,.003,j%5?.011:.021,.003,iron,0,-a);
    if(j%5===0&&japan){
     sphere(R*.782*sin(a),y+R*.782*cos(a),.174,.009,.013,.004,iron,-a);

    }
   }
   for(const a of [-.931,1.117]){
    const r=R*(a<0?.52:.806);
    rod([-.028*sin(a),y-.028*cos(a),.181],[r*sin(a),y+r*cos(a),.181],.006,black);
    medallion(r*.79*sin(a),y+r*.79*cos(a),.182,.013,black)
   }
   bob(0,y,.184,.021,.021,.012,gold)
  },min(w/(japan?.497:.845),h/(japan?1.56:1.286)))
 }
 // Wall furnishings are centered on their own local display axes.
 const silvered=mat(0xb9c3ba,{roughness:.125,metalness:.77}),agedGilt=mat(0xaa7541,{roughness:.399,metalness:.48});
 const verdure=mat(0x4b675b,{roughness:.52}),shellac=mat(0x744233,{roughness:.52});
 function foliate(x,y,z,r,m,num=8){
  for(let i=0;i<num;i++){
   const a=tau*i/num;
   sphere(x+r*.553*cos(a),y+r*.553*sin(a),z,.495*r,r*1.36/num,.124*r,m,a)
  }
  sphere(x,y,z+r*.112,.236*r,.236*r,r*.17,gilt)
 }
 // Fine frosted strokes in a shallow layer over the mirror silver.
 // The allegorical motifs vary within the two pairs. They are illustrative.
 function incised(width,height,draw){
  const c=document.createElement('canvas');c.width=width;c.height=height;
  const g=c.getContext('2d');draw(g);
  const map=new T.CanvasTexture(c);map.anisotropy=4;map.colorSpace=T.SRGBColorSpace;
  return mat(0xffffff,{map,roughness:.62,alphaTest:.21,side:T.DoubleSide})
 }
 function allegory(variant){
  return incised(640,896,g=>{
   const stroke=(d,w=2,fill=false)=>{
    g.beginPath();g.moveTo(d[0],d[1]);
    for(let i=2;i+5<d.length;i+=6)g.bezierCurveTo(...d.slice(i,i+6));
    if(fill){g.fillStyle='rgba(249,246,222,.33)';g.fill()}
    g.lineWidth=w;g.strokeStyle='#eee3c6';g.stroke()
   };
   const oval=(x,y,a,b,rot=0)=>{
    g.beginPath();g.ellipse(x,y,a,b,rot,0,tau);g.stroke()
   };
   g.lineCap='round';g.lineJoin='round';
   for(let s of each){
    g.save();g.translate(320,0);g.scale(s,1);
    stroke([0,835,90,837,99,765,192,755,304,743,256,630,203,675,162,708,258,727,235,689],3);
    stroke([46,813,199,745,115,693,185,675,229,662,165,633,160,663]);
    stroke([244,754,267,648,279,573,257,523,205,402,300,254,216,161,174,112,125,141,127,164,132,193,166,165,148,160],3);
    for(let j=0;j<13;j++){
     const x=254+7*sin(j*.812),y=603-j*31;
     const sign=j%2?-1:1;
     stroke([x,y,x+35*sign,y-24,x+23*sign,y-32,x+20*sign,y-48,x+8*sign,y-29,x+2*sign,y-38,x,y],1.8,true)
    }
    stroke([0,87,115,21,222,173,248,80,269,10,175,58,210,77,219,84,225,77,221,71],3);
    for(let j=0;j<9;j++)oval(192+j*8,178+j*9,3.2,3.2);
    if(variant===0||variant===3){
     for(let i=0;i<9;i++){
      const x=233-i*13,y=228+22*i;
      stroke([40,359,x*.71,347,x,y+72,x,y,x-45,y+69,34,246,40,359],2.5,true)
     }
    }
    for(let j=0;j<5;j++)oval(22+j*16,840-8*j,5,18,.53);
    g.restore()
   }
   // Profile and a coil of hair.
   if(variant%2){g.translate(640,0);g.scale(-1,1)}
   g.save();g.translate(317,238);g.rotate(.11*(variant-2));
   stroke([-46,-11,-45,-76,52,-82,51,-15,57,7,24,21,32,56,11,101,-36,60,-12,28,-43,43,-33,25,-45,22,-42,18,-40,16,-45,13,-55,12,-54,12,-46,-11],3,true);
   stroke([-46,-17,-13,-16,-14,-46,21,3,57,36,61,-41,31,-48],4);
   for(let i=0;i<6;i++)stroke([-30,-21-i*4,9,-63-i*3,38,53-i*8,55,-21-i*4],1.9);
   oval(-29,-4,6,2.2);oval(53,-39,14,18);oval(54,-38,8,11);
   for(let j=0;j<4;j++)stroke([28+j*7,-4,20+j*7,42,92,28,70+j*6,90,60,111,52,68,71,78],1.9);
   g.restore();
   stroke([309,272,249,274,244,314,253,337,267,367,253,412,216,454,191,482,245,567,191,626,247,602,235,646,310,630,371,656,424,581,446,573,382,545,437,475,361,404,341,377,359,348,378,308,391,268,351,274,345,271],3,true);
   for(let j=0;j<7;j++){
    stroke([260+j*9,296,261+j*11,338,333+j*7,364,344+j*3,336],2.5);
    stroke([267+11*j,396,212+j*37,429,320+j*9,513,202+j*36,621-j*6],2.5)
   }
   stroke([260,379,291,403,330,389,351,375,329,411,291,417,253,391],4);
   stroke([270,284,223,282,209,359,178,365,156,374,151,312,141,308,118,308,116,324,135,329,155,382,154,407,199,388,236,378,270,331,270,312],3,true);
   stroke([367,279,418,282,411,376,433,393,464,405,470,441,484,470,492,507,481,515,472,480,443,421,409,435,398,400,379,373,349,321,367,279],3,true);
   stroke([265,634,259,717,177,686,221,723,275,735,266,704,301,630],3,true);
   stroke([335,636,324,666,368,694,328,714,313,723,264,754,343,738,394,730,366,701,373,618],3,true);
   for(let j=0;j<3;j++)oval(312,748+j*10,124-j*14,7);
   if(variant===1||variant===4){
    stroke([129,300,48,162,215,161,134,295,94,253,138,206,155,256],4);
    for(let j=0;j<5;j++)oval(105+j*12,303,8,4)
   }else{
    stroke([128,308,136,273,109,246,167,183],3);
    for(let j=0;j<7;j++)oval(141+17*cos(tau*j/7),221+17*sin(tau*j/7),7,18,tau*j/7-PI/2)
   }
   if(variant===2||variant===4)for(let j=0;j<5;j++)oval(311+18*j,149+2*j*j,8,30,.26*j-.64)
   else for(let j=0;j<3;j++)oval(319,228,79+j*8,79+j*8)
  })
 }
 // The Little Salon guide groups four Meissen birds with the mirror.
 // Species and painted markings are illustrative.
 function mantelBirds(){
  box(0,-.49,.078,.795,.057,.318,verdure);
  box(0,-.472,.096,.815,.018,.331,agedGilt);
  for(let i=0;i<4;i++){
   const sign=i<2?1:-1;
   local((i-1.5)*.185,-.46,.174,sign*(.529+(i%2)*.31),()=>{
    const feather=[blue,celadon,clay,green][i];
    spindle(0,.012,0,.073,.024,cream);
    band(0,.019,0,.069,antique);
    sweep([[0,.022,0,.036],[-.011,.069,-.019,.02],[.014,.095,.027,.012]],cream);
    bob(0,.131,-.009,.059,.063,.091,cream,0,-.42);
    for(let s of each){
     bob(s*.048,.131,-.021,.023,.044,.079,feather,0,-.516);
     for(let n=0;n<4;n++)bob(s*(.059-n*.004),.126+n*.007,-.054,.009,.008,.054,n%2?cream:feather,0,-.344-.145*n);
     sweep([[s*.012,.118,-.062,.022],[s*.016,.092,-.127,.019],[s*.013,.063,-.19,.002]],feather);
     bob(s*.028,.08,.024,.018,.011,.029,antique)
    }
    local(0,.198,.043,i%2?-.511:.244,()=>{
     bob(0,0,0,.043,.041,.045,cream);
     bob(0,.027,-.008,.036,.021,.039,feather);
     for(let s of each)bob(.036*s,.004,.021,.006,.006,.005,black);
     put(cone,antique,0,-.006,.056,.014,.048,.009,1.699,0,0)
    })
   },[.797,.915,.758,.859][i])
  }
 }
 function lookingGlass(k,t,w,h){
  const tabletop=k==='23.2.7',coat=k==='8.0.13',etch=k==='23.2.6'||k.startsWith('12.');
  const copies=/pair|mirrors etched/i.test(t)?2:1;
  const edgeColor=k==='8.0.9'||tabletop?verdure:k==='10.1.16'||k==='5.3.9'?shellac:etch?silver:agedGilt;
  for(let i=0;i<copies;i++)local((i-(copies-1)*.5)*w/copies,0,0,0,()=>{
   const oval=tabletop||k==='10.1.16'||k==='23.3.1'||k==='5.3.9';
   const frame=()=>{
    if(oval){
     put(roundPost,edgeColor,0,0,.027,.341,.074,.457,PI/2);
     put(disc,silvered,0,0,.065,.296,.412,1);
     for(let j=0;j<=2;j++)put(bead,j===1?edgeColor:gilt,0,0,.068,.293+.022*j,.414+.023*j,.311)
    }else{
     box(0,0,0,.632,.856,.056,wood);
     box(0,0,.037,.584,.819,.03,silvered);
     edge(0,0,.051,.626,.856,.071,.078,edgeColor);
     for(let j of [-1,1])edge(0,0,.098,.626+.034*j,.856+.036*j,.012,.018,etch?silver:gilt)
    }
    if(etch)put(plane,allegory(k==='23.2.6'?4:k==='12.0.7'?i:i+2),0,0,.055,.54,.772,1);
    for(const s of each){
     for(let j=0;j<15;j++){
      const a=(j+1)*PI/16,x=s*(oval?.333*sin(a):.321),y=oval?.446*cos(a):.382-.054*j;
      const angle=oval?s*(PI/2-a):0;
      sphere(x,y,.102,.019,.033,.012,j%2?edgeColor:gilt,angle+.67*s*(j%2?1:-1))
     }
     for(let i=0;i<3;i++){
      const x=s*(.09+.067*i);
      arc(x,.449-.034*i,.087,.061,.056,0,1.87*PI,edgeColor,.009,16);
      arc(x,-.409+.026*i,.087,.042,.029,0,1.81*PI,gilt,.007,16)
     }
     if(!oval)for(let p of each)foliate(s*.312,p*.429,.107,.071,edgeColor);
     for(let j=0;j<6;j++)sphere(s*(.036+.029*j),.494-.015*j,.094,.015,.043,.014,agedGilt,-.71*s)
    }
    if(coat){
     const form=new T.Shape();form.moveTo(-.079,.545);form.lineTo(.079,.545);form.bezierCurveTo(.078,.441,.055,.412,0,.381);form.bezierCurveTo(-.055,.412,-.078,.441,-.079,.545);
     put(new T.ExtrudeGeometry(form,{depth:.017,bevelSegments:2,bevelThickness:.006,bevelSize:.006}),gilt,0,0,.099,1,1,1);
     box(0,.483,.126,.157,.032,.006,royal);
     for(let j=-2;j<=2;j++)sphere(j*.024,.554-.003*j*j,.119,.008,.021,.008,gilt,-.295*j)
    }else foliate(0,.482,.114,.067,edgeColor,10)
   };
   if(tabletop){
    local(0,.063,0,0,frame,.828,-.134);
    box(0,-.463,.078,.747,.107,.344,edgeColor);
    edge(0,-.463,.252,.682,.072,.009,.012,gilt);
    sphere(0,-.462,.267,.023,.021,.016,brass);
    for(let s of each){
     turned(foot,.313*s,-.423,.043,.044,.558,agedGilt);
     rod([.228*s,.05,.015],[.313*s,.05,.043],.014,gilt);
     for(let p of each)sphere(.297*s,-.534,.084+.117*p,.046,.038,.061,wood)
    }
   }else{frame();if(k==='8.0.9')mantelBirds()}
  },min(h/1.159,w/copies/(tabletop?.812:.797)))
 }
 function crossStudy(k,t,w,h){
  const enamel=k==='9.1.8',pierced=k==='7.3.14',alloy=k==='9.3.26'||k==='9.4.6';
  const processional=/processional/i.test(t),corpus=/crucifix/i.test(t),pearl=k==='16.0.10',iv=k==='1.0.23';
  const m=pearl||iv||k==='16.0.4'?oak:k==='18.3.18'?silver:k==='9.3.26'||k==='9.4.6'?bronze:gilt;
  local(0,processional?.09*h:iv?.041*h:0,0,0,()=>{
   const depth=.059,top=.54,bottom=processional?-.341:-.521;
   box(0,(top+bottom)/2,.041,.086,top-bottom,depth,m);
   box(0,.211,.041,.747,.083,depth,m);
   if(processional){
    for(const s of each){
     box(.038*s,.105,.073,.007,.879,.006,agedGilt);
     box(0,.211+s*.034,.073,.74,.007,.006,agedGilt)
    }
    for(const [x,y] of [[0,.538],[0,-.322],[.351,.211],[-.351,.211]]){
     for(let j=0;j<4;j++){
      const a=PI*.5*j;put(roundPost,m,x+.048*cos(a),y+.048*sin(a),.047,.041,.05,.041,PI/2)
     }
     put(disc,k==='9.1.8'?blue:bronze,x,y,.078,.059,.059,1);
     medallion(x,y,.081,.06,agedGilt);foliate(x,y,.089,.042,m,6)
    }
    turned(foot,0,-.787,.042,.058,.424,m);
    bob(0,-.492,.04,.067,.053,.067,agedGilt)
   }else if(pearl){
    for(let i=0;i<18;i++)box(0,-.481+.057*i,.075,.028,.028,.009,ivory,0,.785);
    for(let s of each)for(let i=1;i<7;i++)box(s*i*.057,.211,.075,.028,.028,.009,ivory,0,.785)
   }else if(iv){
    turned([[0,0],[1,0],[.996,.141],[.866,.22],[.847,.463],[.622,.55],[.512,.891],[0,1]],0,-.583,.036,.169,.137,oak);
    band(0,-.551,.036,.148,gilt)
   }else for(const [x,y] of [[0,.485],[.317,.21],[-.317,.21],[0,-.465]])foliate(x,y,.079,.046,agedGilt,5);
   if(corpus||processional){
    const fillet=enamel?blue:k==='18.3.18'?silver:iv?wood:alloy?bronze:agedGilt;
    if(!iv&&k!=='16.0.4'){
     for(const s of each){
      box(.037*s,.5*(top+bottom),.073,.006,top-bottom,.008,fillet);
      box(0,.211+.035*s,.074,.739,.006,.008,fillet);
      if(processional){
       for(let j=0;j<6;j++){
        const a=.059+j*.038;
        box(s*a,.211,.074,.021,.021,.006,fillet,0,.785);
        box(0,.262+a*.707,.074,.021,.021,.006,fillet,0,.785)
       }
       for(let j=0;j<5;j++)sphere(.053*s,-.498+j*.006,.046,.013,.009,.052,m)
      }else{
       arc(s*.085,.287,.074,.047,.039,s>0?PI:1.5*PI,s>0?1.5*PI:tau,fillet,.009,12)
      }
     }
     if(pierced||k==='9.4.14')for(let j=0;j<16;j++){
      const a=tau*j/16;
      rod([.057*cos(a),.211+.057*sin(a),.055],[.108*cos(a),.211+.108*sin(a),.055],.004,fillet)
     }
     if(alloy||enamel)medallion(0,.213,.073,alloy?.089:.11,fillet)
    }
    box(0,.374,.082,.154,.044,.02,iv?ivory:fillet);
    for(let j=0;j<4;j++){
     const x=(j-1.5)*.031;
     box(x,.373,.095,.003,.026,.003,umber);
     for(let p of each)box(x,.373+p*.012,.095,.016,.002,.002,umber)
    }
    const body=iv?ivory:k==='16.0.4'?maplePatina:alloy?bronze:m===gilt?agedGilt:gilt;
    local(0,.19,.109,-.077,()=>{
     sweep([[.014,-.286,0,.047,.039],[.011,-.194,0,.063,.037],[.025,-.116,0,.051,.029],[.017,-.053,0,.084,.039],[.007,.006,0,.087,.036],[0,.036,0,.025,.019]],body);
     local(-.018,.081,.019,.174,()=>portrait(body,true),.411,.28,.355);
     medallion(-.018,.09,-.018,.066,iv?ivory:gilt);
     for(let s of each){
      bob(.006+s*.039,-.016,.025,.043,.025,.014,body,-.119*s);
      for(let j=0;j<3;j++)sphere(.009+s*(.04-.003*j),-.057-j*.018,.023,.026-j*.002,.006,.007,body,s*.487);
      for(let j=0;j<4;j++){
       const y=.045+(j-1.5)*.006;
       rod([.308*s,y,.005],[(.325-.002*j*j)*s,y+.006,.011],.0031,body)
      }
      rod([.298*s,.048,.005],[.315*s,.065,.012],.0048,body);
      sphere(.303*s,.041,.014,.004,.005,.004,iron);
      sphere(s*.041,-.344,.056,.021,.027,.018,body)
     }
     const linen=iv?ivory:enamel?blue:k==='18.3.18'?silver:alloy?agedGilt:gilt;
     sweep([[.012,-.166,0,.058,.033],[.011,-.181,0,.071,.043],[.014,-.223,0,.078,.049],[.02,-.248,.003,.07,.037]],linen);
     for(let j=0;j<5;j++)sphere(.017,-.186-j*.012,.042,.069-.002*j,.006,.012,linen,.117+.029*j);
     for(let j=0;j<3;j++){
      const x=.074-.009*j;
      sweep([[x,-.188,.027,.008],[x+.012,-.228,.038,.012],[x+.006,-.264+j*.012,.043,.01],[x+.031,-.298+j*.012,.044,.001]],linen)
     }
     for(let s of each){
      limb([.011+s*.069,0,0],[s*.174,.019,0],[s*.288,.041,.002],body,.023);
      bob(s*.298,.043,.002,.023,.016,.011,body,.37*s);
      limb([.011+s*.033,-.223,0],[s*.041,-.347,.041],[.011*s,-.478,.015],body,.032);
      sphere(s*.009,-.495,.031,.015,.034,.024,body,-.8*s);

     }
    },1)
   }else if(!pearl)foliate(0,.211,.091,.076,agedGilt)
  },min(w/.883,h/(processional?1.456:1.199)))
 }
 const maplePatina=mat(0x996444,{roughness:.55});
 function carving(k,w,h){
  // Three small wood subjects from the Macknight and Dutch wall guides.
  const engraving=k==='10.1.12',resurrection=k==='4.1.13';
  const field=engraving?oak:verdure,high=engraving?wood:gilt;
  box(0,0,0,w,h,.074,oak);box(0,0,.04,w*.916,h*.936,.022,field);
  edge(0,0,.051,w*.929,h*.944,.032,.043,high);
  const scale=min(w/.864,h/1.484);
  local(0,-h*.42,.083,0,()=>{
   if(engraving){
    for(let j=-6;j<=6;j++)box(j*.061,.582,.006,.007,1.149,.011,wood);
    local(0,0,.025,0,()=>figure(wood,{veil:true,beard:true,halo:true}),.747);
    spindle(-.21,.424,.161,.013,.848,oak);box(-.21,.848,.161,.123,.032,.032,oak);
    return
   }
   if(resurrection){
    box(0,.147,.07,.734,.272,.189,shellac);
    box(0,.278,.07,.796,.056,.222,high);
    for(let i=-1;i<=1;i++)foliate(i*.212,.133,.169,.073,gilt);
    local(0,.278,.105,0,()=>figure(gilt,{beard:true,halo:true,dance:true},.173),.615)
   }else{
    for(let s of each){
     local(s*.212,.061,.094,-s*.516,()=>figure(s>0?maplePatina:ivory,{veil:s<0,beard:s>0,halo:true},-.432*s),.575);
     rod([.382*s,.766,.041],[0,1.167,.041],.046,oak)
    }
    local(0,.219,.186,0,()=>portrait(ivory),.457);
    bob(-.104,.179,.177,.098,.044,.049,ivory,.372);
    box(-.036,.098,.176,.373,.081,.219,high,0,.096)
   }
   foliate(0,1.135,.109,.083,high)
  },scale)
 }
 function ornate(k,t,w,h){
  if(/pedal harp|aeolian harp/i.test(t))instruments(k,w,h);
  else if(/clock/i.test(t))clockStudy(k,w,h);
  else if(/mirror|looking glass/i.test(t))lookingGlass(k,t,w,h);
  else if(/^(?:cross|processional cross|crucifix)$/i.test(t))crossStudy(k,t,w,h);
  else return false;
  return true
 }
 // Crouching supporters are separate from the Romanesque Stylobate Lion
 // in the cloister. Their heads face into the room, beneath the shafts.
 function columnAnimals(venetian){
  const m=venetian?stoneGrey:marble,shade=venetian?worn:stoneGrey;
  for(const s of each)local(s*.304,0,0,0,()=>{
   box(0,.026,0,.469,.052,.58,m);
   box(0,.064,0,.426,.031,.552,shade);
   const R=venetian?.104:.089;
   spindle(0,1.032,-.043,R,1.198,m);
   for(const [y,r,h] of [[.399,.168,.046],[.434,.135,.034],[.468,.11,.026],[1.606,.114,.026],[1.641,.133,.036]])spindle(0,y,-.043,r,h,shade);
   if(!venetian){
    assembly=new Map();
    for(let j=0;j<12;j++){
    const a=j*PI/6;
    const strand=[];
    for(let n=0;n<=48;n++){
     const t=n/48;
     strand.push([R*sin(a+t*tau),.484+t*1.113,R*cos(a+t*tau)-.043,.009])
    }
    sweep(strand,shade,[0,0,1],1,7)
    }
    finishAssembly()
   }
   for(let j=0;j<10;j++)local(0,1.632,-.043,j*tau/10,()=>{
    bob(0,.057,.119,.038,.068,.029,m,0,.36);
    medallion(0,.098,.152,.021,shade);
    box(0,.065,.149,.005,.054,.004,shade,0,0,.38)
   });
   box(0,1.76,-.043,.331,.072,.331,m);
   box(0,1.807,-.043,.368,.025,.368,shade);
   bob(0,.243,-.047,.174,.151,.228,m);
   bob(0,.238,-.178,.181,.142,.159,m);
   for(const d of each){
    bob(d*.125,.174,-.156,.091,.083,.114,m);
    bob(d*.146,.128,-.043,.067,.052,.126,shade);
    sweep([[d*.109,.268,.049,.064],[d*.121,.146,.08,.048],[d*.113,.116,.18,.038],[d*.121,.107,.226,.046]],m);
    for(let i=-1;i<=1;i++)bob(d*.119+i*.028,.114,.241,.017,.029,.044,m)
   }
   local(0,.31,.154,-s*.23,()=>{
    assembly=new Map();
    bob(0,.019,.006,.132,.122,.119,m);
    for(let j=0;j<(venetian?16:9);j++){
     const a=j*tau/(venetian?16:9);
     const x=.126*sin(a),y=.112*cos(a);
     sweep([[x*.78,y*.84+.026,.038,.007],[x,y,.025,.029],[x*1.14,y-.046,.011,.027],[x*1.16,y-.091,.028,.003]],shade,[0,0,1],4,9)
    }
    for(const d of each){
     bob(d*.103,.102,0,.048,.046,.026,m,d*-.373);
     bob(d*.108,.103,.021,.024,.023,.005,shade);
     bob(.048*d,.044,.098,.046,.014,.017,shade,.226*d);
     bob(.05*d,.026,.109,.023,.012,.009,cut);
     bob(.051*d,.028,.115,.014,.012,.008,m);
     sphere(.048*d,.028,.123,.005,.006,.002,cut);
     bob(.031*d,-.023,.117,.042,.031,.038,m);
     for(let j=0;j<3;j++)bob(d*(.036+.011*j),-.018-.007*j,.154-.004*j,.002,.002,.002,cut)
    }
    bob(0,.001,.148,.031,.017,.018,cut);
    bob(0,-.057,.116,.054,.012,.029,cut);
    bob(0,-.071,.104,.059,.026,.035,m);
    finishAssembly()
   })
  });
  shadow(0,0,1.247,.714)
 }
 function mountedCarving(){
  const coat=mat(0x955b36,{map:stone,roughness:.518}),mane=mat(0x4c2c20,{roughness:.66});
  const banding=mat(0x8d4729),tack=antique;
  box(0,.038,0,1.578,.076,.546,oak);box(0,.085,0,1.542,.021,.521,tack);
  // Planted hooves share the plane of the carved base. The near foreleg lifts.
  assembly=new Map();
  sweep([[-.661,.732,0,.012],[-.603,.724,0,.182,.164],[-.436,.716,0,.243,.216],[-.191,.685,0,.208,.186],[.09,.693,0,.225,.201],[.31,.714,0,.237,.213],[.439,.727,0,.167,.116],[.468,.781,0,.022]],coat,[0,0,1],7,24);
  sweep([[.179,.677,0,.166],[.322,.847,0,.19,.157],[.356,1.012,0,.146,.127],[.416,1.169,0,.096,.097],[.496,1.197,0,.059]],coat,[0,0,1],7,22);
  sweep([[.389,1.189,0,.036],[.454,1.147,0,.111,.088],[.543,1.141,0,.098,.077],[.667,1.038,0,.058,.065],[.739,1.011,0,.063,.079],[.791,1.004,0,.006]],coat,[0,0,1],6,21);
  for(let j=-3;j<=3;j++){
   const z=j*.016;
   sweep([[-.511,.857,0,.031],[-.658,.781,z,.034],[-.723,.449,z+.026,.037],[-.853,.214+abs(j)*.016,z,.024],[-.848,.169+abs(j)*.012,z,.002]],mane);
   sweep([[.478,1.23,0,.019],[.353,1.226,z,.032],[.268,1.105,z*1.47,.038],[.189,.949,z*2.04,.018],[.105,.887,z*1.85,.002]],mane)
  }
  for(const s of each){
   const z=s*.12,x=s>0?-.533:-.399;
   sweep([[-.46,.856,z*.765,.042],[-.463,.753,z,.132],[-.428,.54,z,.101],[-.545,.358,z,.042],[x,.182,z,.023],[x+.017,.136,z,.033]],coat);
   bob(x+.036,.116,z,.063,.029,.041,mane);
   const lift=s===1;
   const X=lift?.594:.291,Y=lift?.236:0;
   sweep([[.277,.837,z*.753,.048],[.288,.741,z,.112],[.301,.524,z,.07],[lift?.499:.252,.39+Y*.34,z,.043],[X-.024,.198+Y,z,.022],[X,.153+Y,z,.037]],coat);
   bob(X+.011,.127+Y,z,.052,.031,.043,mane);
   bob(.425,1.254,.049*s,.035,.075,.024,coat,.128);
   bob(.529,1.161,.082*s,.019,.012,.007,black);
   bob(.728,1.026,.077*s,.018,.01,.006,mane,.492);
   line([[.43,1.216,.065*s],[.513,1.105,.092*s],[.679,.983,.069*s],[.701,1.072,.066*s]],.011,banding);
   sweep([[.691,.996,.071*s,.005],[.427,.907,.164*s,.009],[.245,.964,.191*s,.007],[.099,1.11,.059*s,.009]],mane);
   bob(-.109,.763,.197*s,.21,.175,.021,red);
   bob(-.109,.764,.216*s,.18,.151,.012,oxblood);
   for(let j=0;j<9;j++)sphere(.196*sin(j*.349)-.111,.765-.162*cos(j*.349),.223*s,.009,.009,.007,tack)
  }
  finishAssembly();
  // Seated rider, bent knees and draped coat, turned toward the visitor.
  bob(-.071,1.058,0,.143,.233,.128,green,.126);
  for(const s of each){
   sweep([[-.121,.961,.064*s,.088],[.063,.817,.226*s,.064],[.037,.737,.24*s,.053],[-.014,.572,.239*s,.039]],brickWood);
   bob(.017,.555,.237*s,.088,.03,.043,mane,-.105);
   limb([-.058,1.208,.112*s],[.031,1.077,.16*s],[.122,1.128,.058*s],green,.048);
   sphere(.124,1.119,.058*s,.037,.041,.026,thread)
  }
  spindle(-.074,1.273,0,.068,.144,thread);
  local(-.075,1.383,0,.655,()=>portrait(thread,false,false,false),.742,.017,-.059);
  bob(-.092,1.469,-.009,.143,.024,.118,red,-.128);bob(-.104,1.488,0,.112,.046,.097,red);
  drapeMesh(red,(u,v)=>[-.105-.509*u+.034*cos(4*PI*v+u*4),1.247-.302*u+.054*sin(PI*u)+.029*cos(7*v+u),(.228+.264*u)*sin((v-.5)*PI)],24,18);
  shadow(0,0,1.693,.733)
 }
 // Figures read as groups in the room guides. The number and attributes of
 // named figures are preserved. Dress, colour and placement are interpretive.
 function carvedGroup(k){
  const della=k==='9.4.25',oakGrief=k==='1.0.12',nativity=k==='1.0.6',annunciation=k==='9.2.13';
  const wood=mat(0x75432b,{map:stone,roughness:.644}),oak=mat(0xb37948,{map:stone,roughness:.586});
  const raw=k==='7.0.12'||k==='7.3.10',skin=raw?oak:annunciation?stoneGrey:della?cream:thread;
  const robes=raw?[wood,oak,wood,oak]:annunciation?[stoneGrey,stoneGrey]:[red,blue,green,oxblood];
  const mould=della?cream:annunciation?stoneGrey:raw?oak:antique;
  const panel=della?blue:raw?oak:brickWood;
  const width=annunciation?1.204:1.702;
  box(0,.045,0,width,.09,.591,panel);
  box(0,.104,0,width*.971,.03,.565,mould);
  function carving(x,z,s,style={},a=0,c=0,y=.122){
   local(x,y,z,a,()=>figure(robes[c],{rest:style.pose?0:x>0?1:-1,...style,face:skin,trim:mould},style.pose||0),s)
  }
  function niche(x,w,h,rise,bg=panel){
   const front=-.214;
   box(x,.118+h*.5,-.254,w,h,.058,bg);
   if(rise){
    shape([[-w*.5,0],[0,rise],[w*.5,0]],bg,x,h+.117,-.281,.052);
    line([[x-w*.512,h+.111,front],[x,h+.135+rise,front],[x+w*.512,h+.111,front]],.022,mould)
   }
   for(const s of each){
    const a=x+s*(w/2-.024);
    turned(foot,a,.119,front,.051,h,mould);
    box(a,h+.115,front,.09,.047,.089,mould);
    bob(a,h+.181,front,.026,.055,.026,mould)
   }
   box(x,h+.111,front,w,.031,.052,mould);
   for(let j=-2;j<=2;j++)foliate(x+w*j*.159,h+.115,-.18,.016,mould,6)
  }
  if(annunciation){
   carving(-.263,0,.582,{wing:true,pose:.169},.678);
   carving(.289,.038,.682,{veil:true,prayer:true,bow:.187,pose:-.17},-.737,1);
   return
  }
  if(della||oakGrief){
   // The glazed relief and the oak carving share a subject. Only the
   // glazed work uses the fruit wreath and modular architectural surround.
   const ground=della?cream:wood;
   if(della){
    niche(0,1.623,.736,0,blue);
    bob(0,.812,-.267,.811,.367,.043,blue);
    arc(0,.849,-.201,.783,.336,0,PI,cream,.034,42);
    for(let j=0;j<29;j++){
     const a=j*PI/28,x=.733*cos(a),y=.859+.299*sin(a);
     bob(x,y,-.19,.058,.022,.032,j%2?green:jade,.329+PI/2+a);
     bob(x,y,-.166,.025,.029,.027,j%3?amber:celadon)
    }
   }else niche(0,1.611,.794,.22);
   const offsets=della?[-.624,-.413,-.212,.03,.258,.463,.62]:[-.502,-.063,.434];
   for(let i=0;i<offsets.length;i++){
    const x=offsets[i];
    carving(x,-.07,.607-.27*abs(x),{veil:i%3!==0||i===3,beard:i%3===0&&i!==3,sorrow:i%3?Math.sign(x):0,prayer:!(i%3),pose:-x*.46,bow:.322-.216*abs(x),halo:i===Math.floor(offsets.length/2)},-.604*x,della?[2,0,1,1,0,2,3][i]:[3,1,2][i])
   }
   box(0,.192,.107,1.43,.146,.312,ground);
   drapeMesh(ground,(u,v)=>[(u-.5)*1.417,.276+.016*sin(22*u)-.121*pow(1-v,6),.299-v*.372],31,13);
   local(-.573,.437,.093,.154,()=>portrait(skin,true),.687,.349,1.144);
   for(const s of each){
    const z=.111+s*.061;
    limb([.084,.339,z],[.357,.397,z+.02*s],[.602,.302,z],skin,.054);
    bob(.632,.307,z,.072,.032,.039,skin,-.233);
    limb([-.349,.402,z+.034*s],[-.204,.287,z+.076*s],[.044,.303,z+.061*s],skin,.036);
    bob(.061,.307,z+.059*s,.059,.018,.027,skin)
   }
   sweep([[-.517,.411,.101,.054],[-.382,.405,.101,.106,.139],[-.181,.362,.111,.092,.11],[.097,.341,.111,.09,.127]],ground);
   for(let j=-2;j<=2;j++)bob(.041*j+.079,.348,.119,.035,.084,.133,ground,.297);
   return
  }
  if(k==='4.0.3'){
   carving(-.291,0,.822,{halo:true,pose:.336},.597,0);
   carving(.278,.013,.604,{beard:true,pose:-.337},-.769,2);
   drapeMesh(red,(u,v)=>[-.287+u*.682,.932-.291*u-.507*(1-v)+.068*sin(tau*u),.207+.039*cos(tau*u*4+v)],37,19);
   return
  }
  if(k==='7.3.10'){
   box(0,.512,-.141,.786,.891,.115,oak);edge(0,.556,-.076,.691,.711,.039,.066,wood);
   box(0,.318,.034,.874,.116,.438,oak);
   for(const s of each){
    niche(s*.604,.431,.892,.168);
    box(.528*s,.314,0,.305,.386,.326,oak)
   }
   carving(-.61,.053,.369,{beard:true},.256,0,.511);
   carving(.648,.071,.338,{veil:true,child:true},-.306,0,.511);
   carving(.443,.031,.306,{veil:true,pose:.164},.439,0,.511);
   return
  }
  if(nativity){
   niche(0,.843,.986,.287);
   for(const s of each){
    niche(s*.598,.343,.834,.118);
    carving(.593*s,-.082,.394,{wing:true,pose:-.082*s},-.221*s,0,.202)
   }
   carving(-.182,-.022,.617,{beard:true,pose:.264},.472,2);
   carving(.156,-.012,.539,{veil:true,prayer:true,bow:.273,pose:-.197,halo:true},-.489,1);
   for(const s of each)box(.119*s,.211,.172,.032,.214,.194,wood,0,-.46*s);
   box(0,.263,.174,.437,.069,.184,oak);
   bob(.047,.343,.181,.129,.056,.061,cream);
   local(-.094,.369,.18,.14,()=>portrait(skin),.389,.166,1.137);
   return
  }
  const kin=k==='7.0.9',trinity=k==='7.0.12',maurice=k==='7.1.7',trio=k==='1.0.25';
  if(!trio)for(let i=-1;i<=1;i++)niche(.535*i,i?.439:.621,i?.918:1.134,i?.161:.247);
  if(trinity){
   carving(0,-.098,.659,{beard:true,halo:true},0,1);
   box(0,.679,.088,.043,.964,.059,oak);box(0,.823,.088,.579,.047,.065,oak);
   carving(0,.099,.513,{cross:true,beard:true},0,0,.243);
   bob(0,1.127,.054,.037,.068,.033,wood);
   for(const s of each)bob(.073*s,1.143,.044,.081,.024,.031,wood,.487*s);
  }else{
   carving(0,.072,.731,{child:!maurice&&!trio,veil:!maurice&&!trio,halo:true,pose:-.118},-.098,1)
  }
  for(let s of each){
   const bishop=(k==='9.2.17'||trinity)&&s>0;
   carving(s*.536,.009,.556,{beard:s>0,prayer:kin||trinity&&s<0,rest:s,veil:s<0&&(trinity||kin),diadem:s<0&&k==='9.2.17',pose:-.273*s},-.336*s,s>0?2:0);
   if(bishop){
    shape([[-.059,0],[-.069,.066],[0,.163],[.069,.066],[.059,0]],mould,.523,.927,.019,.051);
    box(.523,.981,.071,.008,.112,.008,wood);
    cyl(.357,.534,.148,.009,.812,mould);
    arc(.387,.935,.149,.03,.043,-1.823,PI,mould,.009)
   }
   if(kin||maurice)carving(s*.249,.159,kin?.294:.443,{pose:.21*s,beard:maurice&&s>0},-.437*s,s===1?3:2)
  }
 }
 // The Spanish Chapel guide lists six Catalan columns. Preserve all six
 // shafts as well as the transition from the round neck to the square abacus.
 function chapelColumns(){
  for(let j=0;j<6;j++)local((j-2.5)*.353,0,0,0,()=>{
   box(0,.039,0,.313,.078,.313,stoneGrey);
   for(const [y,r,h] of [[.088,.148,.048],[.127,.122,.042],[.16,.099,.034],[1.289,.102,.041],[1.333,.116,.03]])spindle(0,y,0,r,h,worn);
   spindle(0,.719,0,.083,1.154,stoneGrey);
   spindle(0,1.396,0,.111,.113,stoneGrey);
   for(let i=0;i<8;i++)local(0,1.314,0,i*PI/4,()=>{
    const v=.014*sin(j*PI/3+i*PI);
    sweep([[0,0,.075,.008],[0,.066,.096,.037],[0,.11+v,.114,.033],[0,.135,.145,.019],[0,.117,.153,.008]],worn,[1,0,0],4,8);
    bob(0,.085,.133,.004,.04,.006,stoneGrey,0,.54)
   });
   box(0,1.481,0,.273,.059,.273,stoneGrey);
   box(0,1.536,0,.301,.051,.301,worn)
  })
 }
 function chapelObjects(k){
  if(k==='16.0.11'){chapelColumns();return}
  if(k==='7.0.11'){
   // Plaques mounted against the inclined iron top of a lectern.
   for(let j=0;j<3;j++)local(0,0,0,j*2*PI/3,()=>{
    sweep([[.012,.372,0,.025],[.114,.214,0,.023],[.246,.186,0,.018],[.311,.027,0,.021]],iron);
    bob(.322,.023,0,.046,.023,.03,iron);
    arc(.142,.133,0,.077,.083,0,PI*1.77,iron,.011,22)
   });
   spindle(0,.592,0,.019,.825,iron);
   for(const h of [.317,.483,.79,.898])bob(0,h,0,.039,.032,.039,iron);
   local(0,1.03,0,0,()=>{
    box(0,.053,0,.816,1.024,.03,iron);
    box(0,-.449,.056,.849,.047,.166,iron);
    for(let j of [0,1,2,3,4]){
     const x=[0,-.252,.252,0,0][j],y=[.112,.112,.112,.369,-.208][j];
     box(x,y,.027,.225,.224,.031,silver);
     edge(x,y,.051,.214,.214,.007,.011,antique);
     medallion(x,y,.053,.092,silver);
     local(x,y+.012,.077,0,()=>portrait(silver,j===0,j===3),.423);
     bob(x,y-.062,.061,.054,.021,.02,silver)
    }
   },1,-.604)
   return
  }
  if(k==='7.2.15'){
   for(let j=0;j<3;j++)box(0,.024+.045*j,0,1.085-.031*j,.046,.498-.04*j,j%2?antique:oxblood);
   box(0,.789,-.158,.941,1.32,.097,blue);
   shape([[-.494,0],[0,.475],[.494,0]],blue,0,1.445,-.206,.097);
   arc(0,1.226,-.092,.424,.396,0,PI,antique,.029,32);
   for(let i=0;i<15;i++)foliate(.378*cos(i*PI/14),1.229+.352*sin(i*PI/14),-.094,.018,antique,5);
   for(const s of each){
    for(let d of [0,.069])rod([s*.535,1.397+d,.014],[0,1.871+d,.014],.031,d?antique:oxblood);
    turned(foot,.449*s,.132,.008,.066,1.318,antique);
    box(.449*s,1.443,.008,.143,.071,.166,antique);
    bob(s*.45,1.536,0,.033,.104,.037,antique)
   }
   foliate(0,1.787,-.069,.058,antique,8);
   local(-.042,.141,.035,-.155,()=>figure(oxblood,{child:true,veil:true,halo:true,face:thread,trim:antique},-.055),.869);
   return
  }
  if(k==='16.0.6'){
   box(0,.057,0,.562,.114,.413,oak);
   local(0,.115,0,.079,()=>figure(red,{face:thread,beard:true,bishop:true,trim:antique},-.076));
   shape([[-.112,0],[-.12,.131],[0,.305],[.12,.131],[.112,0]],antique,-.014,1.526,-.042,.122);
   for(const j of [0,1,2])bob(-.014,1.556+j*.079,.085,.019,.026,.012,j===1?red:green);
   box(-.014,1.562,.084,.219,.012,.008,thread);
   cyl(-.33,.832,.196,.017,1.439,antique);
   arc(-.258,1.536,.196,.072,.093,-PI*.39,PI,antique,.014,26);
   bob(-.23,1.453,.196,.027,.031,.026,antique);
   return
  }
 }
 // Sargent's plaster casts in the Blue Room. The model only illustrates
 // the two subjects named in the guide, without supplying an inscription.
 function libraryRoundel(birds){
  const surface=birds?marble:mat(0xb38a45,{metalness:.431,roughness:.502});
  const low=birds?stoneGrey:mat(0x836026,{metalness:.365,roughness:.609});
  const shade=birds?worn:antique;
  const cy=.567;
  cyl(0,cy,0,.559,.069,low,PI/2);
  cyl(0,cy,.034,.482,.014,shade,PI/2);
  for(const r of [.551,.47,.448])medallion(0,cy,.044,r,surface);
  for(let i=0;i<56;i++){
   const a=i*tau/56;
   bob(.51*cos(a),cy+.51*sin(a),.046,.018,.016,.013,surface,a)
  }
  local(0,cy,.039,0,()=>{
   if(birds){
    for(const s of each){
     const q=x=>s*x;
     // Overlapping tail feathers follow the curve of the cast.
     for(let i=0;i<5;i++){
      const u=i/4,a=.57+u*.974;
      const X=.389*cos(a),Y=-.389*sin(a);
      sweep([[q(.236),-.013,.02,.019],[q(.298+.03*(1-u)),-.105,.024,.031,.017],[q((X+.349)*.5),(Y-.142)*.5,.03,.031,.018],[q(X),Y,.023,.037,.022],[q(X-.019),Y-.015,.019,.004]],surface);
      bob(s*X,Y,.045,.024,.018,.009,low,a);
      bob(s*X,Y,.053,.016,.012,.006,surface,a);
     }
     bob(.196*s,.024,.03,.116,.139,.054,surface,s*.637);
     sweep([[.182*s,.039,.027,.07,.043],[.142*s,.136,.028,.049,.04],[.168*s,.237,.026,.032],[.121*s,.298,.028,.04]],surface);
     bob(.121*s,.293,.037,.052,.042,.038,surface,s*.08);
     bob(.098*s,.306,.071,.009,.007,.005,low);
     sweep([[.097*s,.288,.054,.017],[.051*s,.277,.052,.01],[.038*s,.257,.046,.001]],surface);
     for(let i=-1;i<=1;i++){
      const x=.147+.027*i,y=.374-.01*i*i;
      rod([.134*s,.319,.037],[x*s,y,.034],.005,surface);
      bob(x*s,y,.041,.012,.018,.01,surface,-s*i*.417)
     }
     bob(.209*s,.024,.082,.081,.123,.018,shade,.713*s);
     for(let i=0;i<5;i++)bob((.151+.026*i)*s,.012+.021*i,.101,.015,.071,.014,surface,.771*s);
     for(const d of each){
      const x=.141+d*.026;
      line([[s*x,-.062,.034],[s*x,-.141,.035],[s*(x-.022),-.184,.041],[s*(x-.064),-.191,.04]],.008,surface)
     }
    }
    arc(0,-.277,.043,.203,.101,.337,PI-.337,surface,.014)
   }else{
    // Silhouette in low relief with divided hooves, beard and swept horns.
    for(let i=0;i<4;i++){
     const s=i<2?-1:1,back=!(i%2),x=s*.16,z=back?.034:.081;
     const hx=x+(back?.052:-.023),hy=-.287+.029*(s>0);
     sweep([[x,.009,z,.056],[x+.028*s,-.09,z,.048],[hx-.036*s,-.161,z,.023],[hx,hy+.026,z,.014],[hx,hy,z,.022]],back?shade:surface);
     bob(hx-.009,hy,z,.031,.015,.019,back?shade:surface,.224)
    }
    bob(.013,.033,.037,.236,.116,.071,surface,.009);
    bob(.177,.011,.046,.077,.118,.071,surface,.247);
    sweep([[.171,.039,.043,.014],[.237,.087,.049,.034],[.301,.157,.046,.012],[.318,.154,.047,.002]],surface);
    sweep([[-.111,-.003,.061,.089,.061],[-.18,.088,.058,.08,.067],[-.219,.179,.054,.065,.048],[-.227,.214,.054,.046]],surface);
    bob(-.256,.193,.061,.088,.055,.041,surface,.547);
    bob(-.311,.154,.069,.044,.032,.029,surface,.463);
    bob(-.325,.163,.091,.01,.008,.008,low);
    bob(-.261,.209,.103,.013,.009,.005,low);
    bob(-.191,.21,.091,.059,.019,.02,surface,.346);
    for(let i=0;i<2;i++){
     const a=i*.034,z=.043+.039*i;
     sweep([[-.25+a,.218,z,.019],[-.191+a,.299,z,.028],[-.063+a,.344,z,.019],[.051+a,.312,z,.012],[.092+a,.26,z,.001]],surface,[0,0,1],6)
    }
    for(let i=0;i<6;i++){
     const x=-.306+i*.008;
     sweep([[x,.145,.069,.013],[x-.003,.094,.084,.01],[x+.014,.05+i*.007,.08,.001]],surface)
    }
    for(let i=0;i<9;i++){
     const x=-.133+i*.036;
     sweep([[x,.101,.089,.005],[x+.023,.032,.104,.014],[x+.017,-.053,.096,.003]],surface)
    }
   }
  })
 }
 function copperMoulds(){
  const copper=mat(0xb36438,{roughness:.356,metalness:.683}),shadow=mat(0x74371e,{roughness:.527,metalness:.512});
  for(const s of each)local(.29*s,.326,0,-s*.089,()=>{
   cyl(0,0,0,.249,.049,copper,PI/2);
   medallion(0,0,.029,.237,shadow);medallion(0,0,.04,.208,copper);
   arc(0,.265,0,.029,.043,-.64,PI+.64,copper,.006);
   if(s<0){
    bob(0,-.022,.069,.152,.138,.107,copper);
    for(const d of each){
     shape([[.046*d,.066],[.143*d,.166],[.135*d,.027]],copper,0,0,.036,.072);
     bob(.097*d,.084,.107,.017,.059,.013,shadow,-d*.44);
     bob(.061*d,.015,.168,.035,.018,.01,shadow,d*.236);
     bob(.061*d,.015,.178,.015,.014,.01,copper);
     bob(.033*d,-.051,.167,.046,.037,.028,copper);
     for(let n=0;n<3;n++)rod([.056*d,-.058,.181],[.151*d,-.031-n*.023,.112],.004,shadow)
    }
    bob(0,-.038,.193,.023,.015,.014,shadow)
   }else{
    for(let i=0;i<12;i++){
     const a=i*tau/12;
     sweep([[0,-.169,.047,.008],[.121*sin(a),-.09,.073+.079*cos(a),.043],[.08*sin(a),.005,.083+.063*cos(a),.025],[.052*sin(a)-.031,.094,.079+.044*cos(a),.025],[-.048,.15,.08,.006]],copper)
    }
    sweep([[-.047,.128,.078,.016],[-.04,.166,.082,.013],[.012,.182,.08,.009]],shadow)
   }
  })
 }
 // Kneeling studies use a separate contour. The raised fold turns
 // towards the knees and falls to the base behind the sitter.
 function kneelingGroup(k){
  const family=k==='2.0.6',devotion=k==='9.0.13';
  const body=family?stoneGrey:devotion?clay:blue,skin=family?stoneGrey:devotion?clay:thread;
  const trim=family?worn:devotion?clay:antique,width=family?1.736:devotion?1.062:.858;
  box(0,.036,0,width,.072,.893,trim);box(0,.089,0,width*.961,.035,.872,body);
  function kneel(x,z,yaw,s,veil,beard,kid){
   local(x,.105,z,yaw,()=>{
    const profile=new T.CatmullRomCurve3([[0,.007,0],[.243,.017,.366],[.237,.073,.328],[.219,.183,.307],[.192,.279,.181],[.152,.414,.148],[.142,.51,.123],[.174,.669,.142],[.203,.733,.107],[.105,.819,.077],[0,.836,0]].map(p=>V(...p)));
    surface('kneeling-cloak',body,(a,t)=>{
     const p=profile.getPoint(t),y=p.y;
     const f=.019*sin(12*a+2.1*sin(y*6+a))+.006*cos(23*a+y*4);
     return [sin(a)*(p.x+f),y+.011*sin(a*10)*bell((y-.056)/.065),cos(a)*(p.z+f)+.107*(y-.261)+.026*sin(y*11)]
    },54,39);
    band(0,.485,.006,.15,trim,.858);
    spindle(0,.831,.094,.067,.161,skin);
    local(0,.963,.113,0,()=>portrait(skin,beard,veil),kid?1.21:1,.284,-.046);
    for(let d of each){
     limb([d*.149,.72,.066],[d*.212,.534,.169],[d*.044,.671,.314],body,.065);
     bob(d*.026,.71,.311,.024,.074,.044,skin,-d*.119,-.227);
     for(let n=0;n<4;n++)bob(d*.023,.746+.009*sin(n),.268+.018*n,.013,.046,.011,skin,-.073*d,-.189);
     sweep([[.179*d,.181,.119,.009],[d*.152,.131,.258,.018],[d*.109,.055,.318,.024],[d*.04,.018,.364,.003]],trim)
    }
   },s)
  }
  if(family){
   box(0,.645,-.392,width*.952,1.12,.093,stoneGrey);
   edge(0,.644,-.346,width*.917,1.049,.037,.047,worn);
   for(const s of each){
    kneel(.519*s,-.047,-.87*s,.831,s===1,s<0,false);
    kneel(.224*s,.142,-.718*s,s>0?.482:.554,s<0,false,true)
   }
  }else if(devotion){
   kneel(-.092,-.111,.457,.94,true,false,false);
   bob(.112,.155,.279,.343,.056,.115,clay);
   bob(.154,.222,.268,.149,.071,.097,clay);
   local(-.032,.263,.272,.002,()=>portrait(clay),.508,-.367,1.21);
   for(let s of each){
    limb([.208,.217,.266+s*.042],[.296,.259,.266+s*.067],[.356,.194,.266+s*.072],clay,.031);
    limb([.112,.241,.266+s*.043],[.11,.273,.266+s*.071],[.054,.314,.266+s*.077],clay,.021)
   }
  }else kneel(0,0,.117,1,true,false,false)
 }
 function putti(pair){
  const m=pair?silver:bronze,accent=pair?worn:patina;
  const width=pair?1.749:.853;
  box(0,.033,0,width,.066,.644,accent);
  for(const s of pair?each:[1])local(pair?s*.416:0,.066,-.049,pair?-s*.293:.509,()=>{
   for(const side of each){
    const x=side*.11;
    limb([x*.619,.419,0],[x,.226,.048],[x,.062,side*.062],m,.084);
    bob(x,.041,.051+side*.062,.056,.041,.125,m);
    for(let j=0;j<6;j++){
     const a=j/5;
     sweep([[side*.092,.667,-.022,.057],[side*.181,.761,-.084,.065],[side*(.216+a*.082),.895-.16*a,-.17,.05],[side*(.251+.145*a),1.085-.309*a,-.221,.002]],m,[0,0,1],5,8)
    }
   }
   bob(0,.539,0,.15,.207,.133,m);
   // Pleated tunic with a sash and a pair of raised hems.
   for(let j=0;j<19;j++){
    const a=j/19*tau;
    sweep([[.096*sin(a),.614,.102*cos(a),.019],[.141*sin(a),.489,.126*cos(a),.044],[.183*sin(a),.363+.024*cos(4*a),.146*cos(a),.028]],m,[0,0,1],3,7)
   }
   band(0,.552,0,.158,accent,.884);
   spindle(0,.745,0,.067,.118,m);
   local(0,.923,.03,pair?-.228*s:.372,()=>{
    portrait(m);
    for(let j=0;j<15;j++){
     const a=j*tau/15;
     bob(.099*sin(a),.059+.043*cos(a),.084*cos(a),.041,.041,.038,m);
     medallion(.098*sin(a),.059+.043*cos(a),.084*cos(a)+.032,.02,accent)
    }
   },1.169,pair?.267:-.131,-.068);
   if(pair){
    for(let d of each){
     limb([.127*d,.675,.034],[.199*d,.509,.118],[.171*d,.483,.326],m,.059);
     bob(.168*d,.485,.319,.038,.043,.037,m)
    }
    turned([[0,0],[.354,0],[.413,.218],[.764,.446],[.957,.732],[1,1],[.908,1],[.874,.791],[.641,.556],[.225,.217],[0,.209]],0,.426,.313,.186,.172,m);
    band(0,.588,.313,.187,accent)
   }else{
    limb([-.118,.661,0],[-.162,.673,.205],[.089,.854,.318],m,.061);
    limb([.114,.668,0],[.232,.731,.181],[.184,.849,.443],m,.062);
    for(const c of [[.089,.854,.318],[.184,.849,.443]])bob(...c,.034,.045,.052,m,-.426);
    local(.064,.846,.161,.392,()=>{
     turned([[0,0],[.157,0],[.148,.08],[.136,.456],[.203,.725],[.443,.855],[.981,.971],[1,1],[.922,1],[.394,.889],[.116,.701],[0,.699]],0,0,0,.142,.548,m,1.466);
     medallion(0,.057,.543,.14,accent)
    })
   }
  })
 }
 // The four numbered surrounds, with separate material and grate studies.
 // Depths, decorative motifs and uncertain paint colours are illustrative.
 function hearth(k,w,h){
  const raphael=k==='12.0.1',mercer=k==='4.1.12',tapestry=k==='18.2.23',venice=k==='7.1.9';
  const apron=mercer?marble:tapestry?worn:venice?stoneGrey:marble;
  const trim=tapestry?mat(0x5f6c60,{map:stone}):mercer?stoneGrey:venice?worn:antique;
  const ash=mat(0x352f2b,{map:stone,roughness:1}),shadow=mat(0x1b1715,{roughness:1});
  const soot=mat(0x453d37,{map:stone,roughness:.849});
  const r=w/2,L=.357*w;
  // Brick reveals and recess behind the ironwork.
  box(0,.766,-.316,w*.876,1.504,.068,shadow);
  for(let j=0;j<12;j++){
   const count=j%2?8:7,d=2*L/7;
   for(let i=0;i<count;i++){
    const a=max(-L,-L+(i-(j%2)*.5)*d),b=min(L,a+((i===0&&count===8)?.5:1)*d);
    box((a+b)/2,.168+j*.114,-.27,b-a-.008,.106,.044,((i*7+j*13)%5)?ash:soot)
   }
  }
  box(0,.052,.016,w+.123,.104,.761,apron);
  box(0,.111,.003,2*L,.035,.612,ash);
  box(0,.036,.411,w+.143,.041,.047,trim);
  for(const s of each){
   const x=(r-.222)*s;
   box(x,.834,-.082,.374,1.461,.494,apron);
   box(x,.197,.031,.443,.192,.546,apron);
   box(x,.304,.015,.42,.044,.534,trim);
   box(x,1.479,.055,.436,.137,.545,apron);
   box(x,1.406,.061,.39,.037,.487,trim);
   if(raphael){
    spindle(x,.867,.181,.131,1.13,apron);
    for(let j=-4;j<=4;j++){
     const a=j*.353;
     spindle(x+.127*sin(a),.86,.181+.127*cos(a),.012,.993,worn)
    }
    for(const y of [.356,.401,1.372])spindle(x,y,.181,.152,.031,trim);
    for(const d of each){
     medallion(x+d*.092,1.454,.341,.054,trim);
     bob(x+d*.092,1.454,.342,.032,.032,.017,worn)
    }
   }else if(venice){
    for(let j=-1;j<=1;j++){
     const X=x+.089*j;
     spindle(X,.841,.177,j?.056:.076,1.074,apron);
     for(const y of [.344,1.344])spindle(X,y,.177,j?.069:.089,.064,trim)
    }
    for(let q of each)for(let n=0;n<4;n++)bob(x+.042*q*(n+1),1.423,.316,.043,.089,.026,trim,-.207*q)
   }else if(tapestry){
    box(x,.856,.166,.297,1.076,.211,apron);
    box(x,.853,.278,.182,1.022,.018,trim);
    for(const d of each)spindle(x+d*.124,.854,.274,.034,1.071,apron);
    for(let i=0;i<5;i++){
     const y=.445+i*.205;
     box(x,y,.296,.131,.131,.022,oxblood,0,PI/4);
     foliate(x,y,.316,.069,apron,6)
    }
   }else{
    for(const d of each)box(x+d*.153,.852,.244,.039,1.105,.156,marble);
    for(let i=0;i<5;i++)tile(x,.43+.211*i,.204,2*i+(s===1?0:3))
   }
  }
  function tile(x,y,a,j){
   const glaze=[green,blue,clay,celadon][j%4];
   box(x,y,.256,a,a,.106,cream);
   box(x,y,.311,a*.888,a*.888,.017,glaze);
   edge(x,y,.328,a*.782,a*.782,a*.042,.012,cream);
   if(j%3){
    for(let n=0;n<4;n++){
     const angle=n*PI*.5+j*.739;
     bob(x+.033*sin(angle),y+.033*cos(angle),.332,.019,.031,.011,cream,-angle)
    }
    bob(x,y,.344,.018,.018,.009,amber)
   }else{
    box(x,y,.332,a*.44,a*.44,.021,cream,0,PI/4);
    box(x,y,.349,a*.231,a*.231,.015,glaze,0,PI/4)
   }
  }
  if(venice){
   for(let j=0;j<17;j++){
    const path=[],u=j*PI/17,v=u+PI/17-.006;
    for(const a of [u,v])path.push([L*cos(a),.212*sin(a)]);
    for(const a of [v,u])path.push([(L+.101)*cos(a),.323*sin(a)]);
    shape(path,j%2?worn:stoneGrey,0,1.213,-.161,.433)
   }
   shape([[-.086,0],[-.124,.211],[.124,.211],[.086,0]],apron,0,1.367,-.162,.477)
  }
  // Shelf, bed moulding and carved lintel.
  box(0,1.684,-.012,w-.058,.321,.568,apron);
  for(const [y,length,a,d,m] of [[1.551,w-.026,.054,.615,trim],[1.834,w,.051,.632,trim],[1.913,w+.047,.089,.65,apron],[1.997,w+.126,.099,.719,apron]])
   box(0,y,0,length,a,d,m);
  for(let j=-14;j<=14;j++)box(j*w/31,1.868,.308,.043,.052,.056,apron);
  if(raphael){
   const inscription=incised(1536,144,g=>{
    g.fillStyle='#452d1b';g.textAlign='center';g.textBaseline='middle';
    g.font='bold 91px Georgia,serif';
    g.fillText('M O T U   E T   L U M I N E',768,75,1424)
   });
   box(0,1.69,.272,w*.712,.196,.019,marble);
   put(plane,inscription,0,1.69,.285,w*.667,.169,1);
   edge(0,1.69,.287,w*.701,.192,.011,.012,trim);
   for(const s of each)foliate(s*w*.422,1.689,.291,.098,trim,9)
  }else if(mercer){
   for(let i=-5;i<=5;i++)tile(i*.218,1.696,.209,i+7)
  }else{
   for(let j=-4;j<=4;j++){
    const x=w*j*.103;
    if(tapestry){
     box(x,1.693,.278,.181,.181,.029,trim,0,PI/4);
     foliate(x,1.691,.307,.081,apron,7)
    }else{
     medallion(x,1.692,.291,.09,worn);
     for(let i=0;i<4;i++){
      const a=i*PI/2;
      bob(x+.042*sin(a),1.692+.042*cos(a),.301,.027,.048,.024,apron,-a)
     }
    }
   }
  }
  if(tapestry){
   box(0,.721,-.201,1.422,1.134,.088,iron);
   edge(0,.721,-.149,1.366,1.089,.041,.026,soot);
   medallion(0,.778,-.132,.43,soot);
   foliate(0,.778,-.116,.347,soot,12);
   for(let j=-7;j<=7;j++)box(j*.081,.335,.098,.034,.043,.446,iron);
   for(const s of each){
    const x=.657*s;
    for(let d of each)rod([x,.334,.168],[x+.128*d,.133,.292],.023,iron);
    box(x,.335,.069,.057,.076,.492,iron);
    turned(foot,x,.272,.247,.091,.463,iron);
    bob(x,.751,.247,.054,.08,.056,soot);
    arc(x+.059*s,.637,.254,.086,.131,-PI/2,PI,soot,.014);
    spindle(s*.486,.56,.347,.019,.862,iron);
    bob(.486*s,1.014,.347,.034,.048,.034,soot);
    for(let i=0;i<3;i++){
     const y=.313+.255*i;
     arc(.247*s,y,.346,.196,.109,0,PI*1.875,soot,.012);
     box(.241*s,y,.342,.46,.011,.025,iron);
     bob(.247*s,y,.353,.023,.021,.021,iron)
    }
   }
   for(let j=-5;j<=5;j++)spindle(.078*j,.569,.338,.006,.764,iron);
   for(let y of [.183,.952])box(0,y,.348,.99,.036,.033,iron);
   arc(0,.949,.343,.482,.177,0,PI,iron,.019,34)
  }else{
   for(let j=-5;j<=5;j++)box(.124*j,.263,.037,.034,.046,.42,iron);
   for(let y of [.239,.355])box(0,y,.237,1.374,.035,.052,iron);
   for(const d of each)for(let s of each){
    const x=.648*s,z=d*.195+.034;
    spindle(x,.263,z,.023,.273,iron);bob(x,.412,z,.038,.035,.038,iron)
   }
  }
 }
 function draw(k,e,type,w,h){
  const t=e[1],notes=e[3]||'',seed=[...k].reduce((u,c)=>(Math.imul(u,31)+c.charCodeAt(0))>>>0,2);
  const m=material(notes,/porcelain|plate|jug|pot|bowl|dish|vase/i.test(t)?cream:/lamp|candl|torchère/i.test(t)?brass:marble);
  if(PLATES[k]||e[2]==='absent')return false;
  if(type==='hearth'){hearth(k,w,h);return true}
  if(CARVINGS[k]){
   const [width,,kind]=CARVINGS[k];
   local(0,0,0,0,()=>{
    if(kind==='column')return columnAnimals(k==='4.0.12');
    if(kind==='horse')return mountedCarving();
    if(kind==='cast')return libraryRoundel(k==='0.0.15');
    if(kind==='moulds')return copperMoulds();
    if(kind==='prayer')kneelingGroup(k);
    else if(kind==='putti')putti(k==='10.1.18');
    else if(kind==='chapel')chapelObjects(k);
    else if(kind==='magus'){
     box(0,.05,0,.565,.1,.418,oak);
     local(0,.1,0,-.08,()=>figure(oxblood,{diadem:true,beard:true,face:thread,trim:antique,gift:true,bow:.148},-.101),.882);
     box(0,.953,.203,.174,.119,.133,antique);
     box(0,1.017,.203,.193,.016,.15,brass);
     bob(0,1.024,.203,.087,.042,.061,antique);
     for(let j=-2;j<=2;j++)bob(j*.034,.956,.271,.012,.014,.005,j%2?green:red);
     bob(0,1.068,.203,.017,.016,.018,brass)
    }else carvedGroup(k);
    shadow(0,0,width*1.021,.678)
   },min(1,w/width));
   return true
  }
  if(k==='9.1.25'){benchRelief('9.2.6',w,h);return true}

  if(["5.1.13","10.0.8","12.0.10","18.2.19","18.1.12","18.1.10","0.1.9","10.0.13","23.0.13","23.1.4","8.0.29","8.1.9","18.0.11","4.0.15","4.2.17","12.1.7","10.0.15","8.0.23","8.1.2"].includes(k)){
   if(type==='table')tables(t,notes,w);
   else writingDesk(k,w);
   stillLife(k,t,w);return true
  }
  if(['9.2.6','9.2.7','9.2.8','9.2.9'].includes(k)){benchRelief(k,w,h);return true}
  if(type==='case'&&/vitrine|\bcases?\b/i.test(t)){glazedCabinet(k,t,notes,w,seed);return true}
  if(k==='10.2.15'){venetianChest(w);return true}
  if(['10.1.5','10.1.11','10.2.22','10.3.4'].includes(k)){hinged(t,w,k,notes);return true}
  if(['10.0.19','10.1.23','23.2.13'].includes(k)){fanLeaf(k,w,h);return true}
  if(['17.0.3','5.2.9','7.1.2','8.0.10','23.2.12'].includes(k)){shutters(k,w,h);return true}
  if(k==='16.h.11315'){windowStudy(k,w,h);return true}
  if(type==='hanging'&&fabric(k,t,notes,w,h,seed))return true;
  if(type==='picture'&&ornate(k,t,w,h))return true;
  if(['4.1.7','4.1.13','10.1.12'].includes(k)){carving(k,w,h);return true}
  if(k==='7.1.16'){
   plinth(0,0,.621,min(.26,w*.45),oak);
   turned(foot,0,.619,0,.129,.121,gilt);
   bob(0,.847,0,.129,.129,.129,gilt);
   band(0,.844,0,.13,bronze);
   local(.045,.902,-.021,-.136,()=>{
    figure(gilt,{dance:true,wing:true},-.156);
    rod([-.429,.436,.173],[-.429,1.064,.173],.011,green);
    for(let s of each){
     sphere(-.429+.045*s,.921,.173,.091,.017,.018,green,s*.753);
     sphere(-.429+.041*s,1.101,.173,.027,.084,.031,gilt,-s*.45)
    }
   },.451);return true
  }
  if(k==='6.h.13386'){sarcophagus(w);return true}
  if(k==='7.h.12888'||k==='12.h.11789'||k==='25.h.11005'||k==='24.h.14877'){music(k,w);return true}
  if(['2.h.11363','2.0.1','25.1.9','15.h.12155','15.h.12252'].includes(k)){eastern(k,m,w);return true}
  if(['5.h.15370','0.0.24','22.h.13483'].includes(k)||/tomb figurine/i.test(t)){animal(k,t,m,w);return true}
  if(['4.2.3','4.h.13077','25.h.13304','10.h.11506','8.h.13419','9.0.6'].includes(k)){cabinetStudy(k,w);return true}
  if(type==='vessel'){vessels(t,notes,w,k==='25.h.13304'?black:m,seed);return true}
  if(type==='seat'){seating(t,notes,w,k,seed);return true}
  if(type==='table'){tables(t,notes,w);return true}
  if(type==='case'){
   if(/spinet|monocorde/i.test(t))keys(t,w);
   else if(/chest|cassone|commode|bureau|cabinet|desk(?!-case)|dresser|strongbox|credenza|credence|press|cupboard/i.test(t))cabinets(t,w,notes,seed);
   else return false;
   return true
  }
  if(type==='relief'){relief(k,t,w,h);return true}
  if(type==='picture'&&/stained.glass|window|^glass panel/i.test(t)){
   windowStudy(k,w,h);return true
  }
  if(type==='sculpture'){
   if(/torso|bust|herm|^(crowned )?head\b|bindo altoviti|venetian senator|cardinal raffaele|petrus bon|maria de acosta/i.test(t)){bust(t,notes,w,m,k);return true}
   if(/crown|helmet|medallion|sarcophagus|relief|stele/i.test(t))return false;
   if(/column|corbel|bracket|pedestal|pulpit|altar with names|cinerarium|support/i.test(t)){
    architecture(t,w,m);return true
   }
   if(/galleon|tripod|garden|foot$|rape of europa/i.test(t)){smallArt(t,k,w,m);return true}
   if(/tomb figure of a knight/i.test(t)){
    local(0,.07,0,0,()=>{
     box(0,.231,0,1.812,.46,.618,m);edge(0,.233,.338,1.674,.349,.042,.054,worn);
     for(let j=-2;j<=2;j++){medallion(.296*j,.243,.379,.112,m);sphere(.296*j,.243,.357,.081,.072,.018,m)}
     box(0,.492,0,1.901,.092,.704,m);box(-.682,.598,0,.347,.122,.398,m);
     local(.761,.681,0,0,()=>figure(m,{beard:true}),1,0,PI/2)
    },min(1,w/1.891));return true
   }
   const style={child:/and child|holy kinship/i.test(t),halo:/saint|christ|virgin|angel/i.test(t),veil:/nun|virgin|agnes|mary/i.test(t),beard:/saint (jerome|john|michael)|baptist|bishop|christ|friar|magus/i.test(t),diadem:/king|bishop|queen|elizabeth/i.test(t),wing:/angel|michael|gabriel/i.test(t),dance:/gabriel|deposition|cupid|danc/i.test(t)};
   const count=/saints .three/i.test(t)?3:/pair|two figures/i.test(t)?2:1;
   plinth(0,0,.621,min(.358,w*.45),oak);
   for(let j=0;j<count;j++){
    const x=(j-(count-1)*.5)*w/count;
    local(x,.644,0,.14*sin(seed+j),()=>figure(m,style,.376*cos(seed+j*1.3)),min(.724,w/count/(style.wing?.983:.724)))
   }
   return true
  }
  return false
 }
 // Studio interpretations based on the Gardner's descriptions. The small
 // cropped room photographs stay separate and unchanged in the source viewer.
 function onPaper(id,folds){
  const geese=id===11862,clock=id===13426;
  const sheet=document.createElement('canvas');
  const W=sheet.width=folds?folds*420:geese?660:760,H=sheet.height=folds?862:1080;
  const g=sheet.getContext('2d');
  let seed=id;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const ink='#302622',vermilion='#983522',cream='#f7e7c1',indigo='#244150',ochre='#d0a04b';
  const dot=(x,y,w,h,c,a=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,tau);g.fill()};
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const group=(x,y,s,angle,fn)=>{g.save();g.translate(x,y);g.rotate(angle);g.scale(s,s);fn();g.restore()};
  function draw(path,fill,stroke=ink,weight=2){
   g.beginPath();
   for(const p of path){
    if(p.length===6)g.bezierCurveTo(...p);
    else if(p.length===4)g.quadraticCurveTo(...p);
    else if(p===path[0])g.moveTo(...p);else g.lineTo(...p)
   }
   if(fill){g.fillStyle=fill;g.fill()}
   if(stroke){g.strokeStyle=stroke;g.lineWidth=weight;g.stroke()}
  }
  function tone(y0,y1,a,b){const t=g.createLinearGradient(0,y0,0,y1);t.addColorStop(0,a);t.addColorStop(1,b);return t}
  g.lineJoin='round';g.lineCap='round';
  rect(0,0,W,H,folds?tone(0,H,'#dbb259','#f1d586'):geese?tone(0,H,'#a69d81','#d6c59e'):tone(0,H,'#e6c798','#f1d8af'));
  if(folds)for(let j=0;j<H;j+=102)for(let i=0;i<W;i+=102)
   rect(i,j,101,101,rand()>.5?'#fff2b629':'#9462241b');
  function pines(x,y,size,lean){
   group(x,y,size,lean,()=>{
    draw([[-17,15],[-30,-83,53,-173,15,-230],[38,-318,14,-399],[7,-319,-8,-271],[27,-196,-13,-149,-42,-78],[-38,-11,-17,15]],'#695337');
    for(let i=0;i<8;i++){
     const side=i%2?1:-1,by=-120-i*35,bx=side*(136-i*11);
     draw([[6,by],[bx*.5,by-4,bx,by-45]],null,ink,8-i*.5);
     for(let j=-3;j<=3;j++){
      const X=bx+j*28,Y=by-55+2*j*j;
      dot(X,Y,41,22,rand()>.4?'#324836':'#405338');
      for(let a=0;a<32;a++){
       const angle=PI*(a/32),l=24+rand()*18;
       draw([[X,Y+6],[X+l*cos(angle),Y+4-l*sin(angle)]],null,rand()<.3?'#e1bd678f':'#122f28a1',1.6)
      }
     }
    }
   })
  }
  function clouds(x,y,w){
   for(let i=0;i<10;i++){
    const r=rand()*w*.55;
    dot(x+rand()*(w-r),y+i*9,r,10,'#eac16fdd')
   }
  }
  if(id===11833){
   pines(21,599,1.15,.4);clouds(455,57,350);
   draw([[0,670],[215,587,492,656],[751,619,840,536],[840,862],[0,862]],'#91835075',null);
   // A different head, headdress and silhouette for each of the three sages.
   function sage(x,y,s,angle,n,robe){
    group(x,y,s,angle,()=>{
     if(n===2)g.scale(-1,1);
     draw([[-64,52],[-151,80,-147,227,-109,250],[-144,380,-220,454,-168,491],[-62,532,116,509,140,465],[41,392,110,194,73,127],[68,84,14,56,-64,52]],robe,ink,4);
     for(let i=0;i<6;i++)draw([[-65+i*15,100],[-102+i*20,255,-40+i*14,346,-132+39*i,471]],null,i%2?'#180f1580':'#e0b98595',3);
     draw([[-59,47],[-37,106,38,172],[55,73],[27,57],[26,122],[-43,45]],cream);
     draw([[-49,-30],[-41,-100,39,-97,55,-35],[54,-18,71,1,62,4],[54,5],[61,55,10,64],[-61,55,-49,-30]],'#efc58d',ink,3);
     dot(-39,4,13,22,'#dca16f');draw([[-46,3],[-40,-12,-34,7]],null);
     if(n===1){
      for(let j=-2;j<=2;j++)dot(j*12+10,-55+abs(j)*3,2.5,3,'#784737');
      for(let j=0;j<11;j++)dot(-53+10*j,65+32*sin(j*.3),8,8,'#462a25')
     }else{
      draw([[-48,4],[-92,-99,56,-130,52,-35],[25,-61,-25,-41],[-40,-9,-48,4]],n?'#635044':ink);
      if(!n)draw([[-62,-55],[-76,-136],[-33,-148,18,-139],[51,-63],[-62,-55]],ink);
      else {dot(-37,-93,33,26,ink);rect(-96,-91,119,6,ochre)}
      draw([[-24,26],[0,40,56,28],[50,82,28,107],[24,70,-26,61,-24,26]],n?'#ebe2cb':'#483b33');
      for(let j=0;j<4;j++)draw([[-22+j*19,36],[j*12,56,26+j*3,87]],null,'#80664a',1)
     }
     draw([[-11,-15],[10,-24,21,-14]],null,ink,4);draw([[38,-16],[47,-24,52,-18]],null,ink,4);
     draw([[-3,-6],[6,0,17,-6]],null);draw([[42,-8],[48,-2,54,-8]],null);
     draw([[32,-12],[29,4,37,6],[27,8]],null);
     dot(41,21,8,4,vermilion);dot(41,20,4,1.7,ink);
     draw([[-95,140],[-137,193,-53,293,19,306],[99,252,138,124],[80,111],[27,183,-30,166]],robe,ink,4);
     draw([[82,115],[94,91,104,57],[121,25,79,8,74,22],[103,48,69,72,70,102]],'#edbf8b');
     for(let j=0;j<4;j++)draw([[102+4*j,59-j*4],[104+j,35-j,77+j*2,32-j*5]],null,'#643f2f',1.6);
     draw([[-74,175],[9,197,89,127]],null,cream,5);draw([[-71,200],[-18,239,73,166]],null,'#251c26ac',3)
    })
   }
   sage(486,237,.91,.05,1,'#b4542d');sage(158,324,.92,.188,0,'#405262');sage(679,305,.94,-.24,2,'#778467');
   const wood=tone(535,787,'#c08943','#764421');
   draw([[267,562],[285,750],[415,814,548,750],[569,562]],wood,ink,4);
   for(let x=-6;x<=6;x++)draw([[418+24*x,566],[418+21*x,779-32*pow(x/6,2)]],null,'#472f2299',2.5);
   for(const y of [593,708])draw([[277,y],[418,y+69,559,y]],null,'#37291f',15);
   dot(418,562,153,39,ink);dot(418,560,148,37,'#d69d55');dot(418,562,132,28,'#57382a');dot(418,568,124,19,'#936238');
   dot(394,564,41,3,cream,-.06)
  }
  if(id===11655){
   for(let j=0;j<3;j++)for(let i=0;i<16;i++){
    const x=i*234,y=183+j*73;
    draw([[x-220,y],[x-96,y-rand()*185,x+27,y-70],[x+130,y-98,x+334,y+40]],['#ac945c','#899274','#607c64'][j],null)
   }
   for(let i=0;i<22;i++)clouds(rand()*W,rand()*255,220+rand()*510);
   // The river wraps between two banks, a single continuous scene across the hinges.
   const river=[[0,392],[452,253,818,378,1250,302],[2020,226,2320,440,3360,290],[3360,748],[2884,835,2545,542,2190,773],[1765,1042,1083,534,521,647],[246,710,131,575,0,620],[0,392]];
   draw(river,tone(323,844,'#719686','#42696a'),indigo,4);
   g.save();g.clip();
   for(let i=0;i<2900;i++){
    const x=rand()*W,y=288+rand()*572;
    draw([[x,y],[x+22,y-10,x+59,y+12,x+88,y-1]],null,i%4?'#f4edd4a4':'#193c45b5',1.5+rand())
   }
   g.restore();
   for(const [x,y,s,a] of [[150,428,.84,.2],[414,371,.51,-.12],[796,381,.37,.15],[2189,322,.38,.08],[2922,387,.64,-.11],[3166,405,.97,.08],[242,926,1.32,-.19],[3170,976,1.3,.15]])pines(x,y,s,a);
   // Irregular banks and bridge piles.
   for(let j=0;j<8;j++){
    const x=2630-j*41,y=343+j*57;
    for(const d of [0,85]){
     rect(x+d,y-61,18,76,'#594332');dot(x+9+d,y-59,9,5,ochre);dot(x+d,y+17,45,3,'#efe4be')
    }
    if(j<3)draw([[x,y-24],[x+107,y-24],[x+69,y+26],[x-39,y+26],[x,y-24]],'#ab7750')
   }
   function rider(x,y,s,face,coat,horse,lower){
    group(x,y,s,0,()=>{
     g.scale(face,1);
     draw([[-94,2],[-160,-41,-167,54,-246,56],[-189,91,-144,47,-91,18]],ink);
     for(const [a,b,c,d] of [[-90,62,-146,92],[-58,55,-11,100],[71,50,154,72],[84,26,121,100]]){
      draw([[a,0],[a,33,a+18,b],[c,d],[c-9,d+6],[a-12,b+5],[a-26,5]],horse,ink,3);
      dot(c-2,d+3,11,6,ink,.4)
     }
     draw([[-112,32],[-169,-50,-95,-71,-27,-38],[41,-27,60,-33,100,-117],[137,-136,151,-83,181,-72],[183,-37,158,-42],[139,-60,119,-69],[96,35,59,41],[8,53,-65,26,-112,32]],horse,ink,3);
     draw([[42,-39],[72,-97,97,-138,126,-120],[106,-150],[144,-102],[112,-106],[83,-39,42,-39]],ink);
     dot(140,-90,4,4,ink);dot(171,-57,4,3,ink);
     draw([[135,-111],[150,-69],[29,-46]],null,vermilion,5);
     draw([[-90,-53],[-73,28],[23,19],[41,-38]],vermilion);
     for(let j=-3;j<=3;j++)dot(j*13-34,7,4,4,ochre);
     group(-14,-66,1,lower?.53:.13,()=>{
      draw([[-38,7],[-53,-52,-14,-91],[21,-77],[40,-13],[29,2],[-38,7]],coat);
      draw([[-24,-65],[29,-29,76,-16]],null,indigo,18);
      dot(74,-16,10,8,'#cf915a');
      for(let j=0;j<7;j++){
       rect(-29,-61+j*10,50,3,ochre);
       rect(-59,-76+j*9,29,7,coat);rect(-58,-75+j*9,30,1,cream)
      }
      dot(3,-103,21,26,'#c08b5d');
      dot(15,-102,3,1.7,ink);dot(0,-119,29,21,ink);rect(-32,-113,72,6,ink);
      draw([[-22,-150],[2,-131,29,-155],[0,-116],[-22,-150]],ochre)
     });
     draw([[7,-49],[45,-27,20,-7],[-1,43]],null,indigo,18);
     rect(-7,41,36,9,ink);
     for(let i=0;i<53;i++){
      const X=rand()*404-207,Y=100-rand()*22;
      draw([[X,Y],[X+18,Y-rand()*29,X+44,Y+7]],null,cream,2)
     }
    })
   }
   for(const [x,y,s,d,c,h] of [[586,543,.56,1,indigo,'#bd845d'],[873,462,.48,1,vermilion,cream],[1981,442,.46,-1,indigo,'#735147'],[2280,548,.63,-1,vermilion,'#cdc2a5'],[2811,655,.71,-1,indigo,'#9b5b3f']])rider(x,y,s,d,c,h,false);
   rider(1106,601,1.31,1,vermilion,'#996045',true);
   rider(1636,577,1.35,1,indigo,'#dcc8a6',false);
   for(const x of [140,441,1980,2908])clouds(x,718+rand()*53,420)
  }
  if(geese){
   dot(436,190,116,116,'#efe6bf');
   for(let j=0;j<125;j++)dot(rand()*W,90+rand()*763,42+rand()*138,rand()*5,'#82735619');
   draw([[0,756],[111,634,258,816,660,690],[660,1080],[0,1080]],'#64523566',null);
   for(let j=0;j<290;j++){
    const x=rand()*W,y=462+rand()*543;
    draw([[x,y],[x+19,y-7,x+39,y+4,x+66,y-2]],null,'#403c3385',rand()*1.7)
   }
   const reeds=(x,y,h)=>{
    for(let i=0;i<12;i++){
     const a=(rand()-.5)*h*.86,l=h*(.36+.71*rand());
     draw([[x,y],[x+a*.3,y-l*.72,x+a,y-l]],null,'#514630',1.7);
     dot(x+a,y-l,4,l*.094,'#725333',a/l);
     draw([[x,y-12],[x+a*.42,y-l*.64,x+a*1.44,y-l*.81],[x+a*.63,y-l*.52,x,y-12]],'#534d2bd5',null)
    }
   };
   reeds(42,756,455);reeds(571,778,282);
   function goose(x,y,s,d,turn){
    group(x,y,s,0,()=>{
     g.scale(d,1);
     for(const j of [-1,1])draw([[j*10,26],[j*13,69],[j*13+23,72]],null,'#854e28',4);
     draw([[-119,-32],[-49,-16,0,-69,65,-29],[113,40,-32,89,-119,-32]],'#d5c9ae',ink,1.8);
     draw([[-113,-29],[-16,-33,-7,-64,39,-21],[57,23,-31,39,-113,-29]],'#514941');
     for(let j=0;j<5;j++)for(let i=0;i<6;i++){
      const X=-92+18*i+j*11,Y=-28+j*8;
      draw([[X,Y],[X+7,Y+9,X+19,Y]],null,'#ecdbb887',2)
     }
     group(48,-10,1,turn,()=>{
      draw([[-14,11],[4,-58,-7,-80,-40,-128],[-45,-164,5,-166,3,-133],[34,-45,25,-3,15,6]],tone(-164,-7,'#332b25','#9e9278'),ink,1.7);
      draw([[-3,-151],[40,-134],[0,-132]],ochre);
      dot(-14,-142,3,3,cream);dot(-13,-142,2,2,ink)
     })
    })
   }
   goose(170,665,.88,1,.33);goose(434,711,.75,-1,1.76);goose(299,832,1.07,-1,-.42);goose(544,904,.75,1,1.9);
   reeds(129,1095,258);reeds(591,1096,193)
  }
  if(!folds&&!geese){
   for(const d of [24,30,46,51]){
    g.strokeStyle=d<46?'#97502d':'#302622';g.lineWidth=2;
    g.strokeRect(d,d,W-d*2,H-d*2)
   }
   // Ruled bands indicate text areas. Do not simulate an Arabic transcription.
   for(let n=0;n<6;n++){
    const y=n<3?83+n*35:915+(n-3)*36;
    if(clock&&n===2)continue;
    draw([[88,y],[W-90,y]],null,'#9c623cad',1.25);
    for(const x of [71,W-71]){
     dot(x,y,8,8,vermilion);dot(x,y,6,6,ochre);
     for(let j=0;j<6;j++)dot(x+4*cos(j*PI/3),y+4*sin(j*PI/3),1.5,1.5,cream)
    }
   }
  }
  if(id===13425){
   for(const X of [213,543]){
    const right=X===543;
    for(let j=0;j<21;j++){
     const x=X+rand()*212-106,y=788+rand()*83;
     draw([[X,704],[X+(x-X)*.9,754,x+(rand()-.5)*60,y-37,x,y]],null,'#9f5523',rand()*4+1);
     draw([[x,y-19],[x+12,y-8,x+18,y+5]],null,'#a27339',1)
    }
    for(let i=-2;i<=2;i++){
     const h=(right?373:468)-abs(i)*(right?66:31),a=i*(right?64:42);
     draw([[X,730],[X+a*.84,730-h*.49,X+a,730-h]],null,'#405432',5);
     for(let j=0;j<6;j++){
      const t=.13+j*.108,x=X+a*t*(1.68-.68*t),y=730-t*h;
      for(const d of [-1,1])group(x,y,1.1-.11*j,.48*d+i*.09,()=>{
       g.scale(d,1);
       const l=rand()*11+43;
       const contour=[[0,0]];
       for(let m=1;m<9;m++)contour.push([m*l/9+(m%2)*2,-(right?17:11)*sin(PI*m/9)-(m%2)*4]);
       contour.push([l,-2],[l*.71,23,l*.18,13,0,0]);
       draw(contour,rand()<.43?'#72824d':'#667345','#334a2b',1.3);
       draw([[0,0],[l-1,-2]],null,'#cebb74',1.3);
       for(let t=1;t<6;t++)draw([[t*6,0],[t*6+8,-9]],null,'#cebb74',.8)
      })
     }
     for(let j=0;j<20;j++){
      const x=X+a+(j%2?1:-1)*(10-j*.4),y=730-h*.73-h*.014*j;
      dot(x,y,5,9,'#58475f',j%2?.46:-.46);dot(x,y-4,3,4,'#a77378')
     }
    }
   }
  }
  if(clock){
   const gold=tone(232,829,'#d0a343','#a07323');
   const band=(x,y,w,h)=>{
    rect(x,y,w,h,ink);rect(x+2,y+2,w-4,h-4,gold);
    for(let j=9;j<w-6;j+=12)dot(x+j,y+h*.5,3,3,cream)
   };
   // Candle, sling, attendant and falcon are the landmarks in the diagram.
   rect(416,214,59,366,ink);rect(419,217,53,359,'#f5cb4c');
   rect(426,220,13,352,'#f4df8d');
   draw([[446,224],[405,194,449,174,447,143],[478,186,450,209,446,224]],vermilion);
   dot(446,203,7,15,cream);
   band(391,459,107,19);band(382,559,122,31);
   rect(403,591,79,190,indigo);
   for(let i=0;i<8;i++){draw([[413,592+i*23],[443,614+i*23,474,592+i*23]],null,ochre,4)}
   band(342,781,211,28);band(314,810,264,29);
   draw([[86,704],[136,611,199,634],[296,711],[213,836],[102,836],[145,737]],indigo);
   draw([[130,687],[173,586,117,411,207,390],[258,361,283,466,249,519],[311,642,300,712],[240,763,130,687]],vermilion,ink,4);
   for(let j=0;j<37;j++){
    const x=172+rand()*74,y=423+rand()*252;
    for(let k=0;k<5;k++)dot(x+6*cos(k*tau/5),y+6*sin(k*tau/5),2,3,ochre)
   }
   dot(208,338,55,72,'#352719');dot(219,342,48,54,'#c48559');
   dot(241,341,8,4,cream);dot(245,341,4,4,ink);draw([[246,334],[265,329]],null);
   draw([[255,342],[272,352],[255,354]],'#c48559');
   draw([[231,372],[250,371]],null,ink,4);
   for(let j=0;j<4;j++)dot(206,296+j*7,68,23,cream,j*.21-.31);
   draw([[151,422],[180,530,316,434]],null,indigo,52);draw([[151,422],[180,530,316,434]],null,gold,7);
   dot(315,434,18,13,'#bd805b');
   draw([[310,461],[298,583,389,543,389,436]],null,vermilion,11);
   dot(343,522,12,12,gold);dot(355,485,10,10,gold);
   draw([[593,814],[557,724,535,611,611,603],[669,609,651,661,625,666],[621,756,668,826],[593,814]],indigo);
   draw([[586,672],[564,671,532,641],[571,640]],ochre);
   dot(590,630,10,11,cream);dot(588,630,5,5,ink);
   for(let j=0;j<5;j++)draw([[591+j*7,694],[615+j*4,742,622+j*8,799]],null,ochre,3);
   band(546,831,119,17)
  }
  for(let j=0;j<W*H/52;j++){
   const x=rand()*W,y=rand()*H;rect(x,y,rand()*6,rand()*2,rand()<.5?'#ffdf9640':'#2a160c26')
  }
  const tex=new T.CanvasTexture(sheet);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const front=mat(0xffffff,{map:tex,roughness:folds?.6:.93,metalness:folds?.11:0});
  const brocade=mat(geese?0x54615a:0x4a372c,{map:linen,roughness:.8});
  const reverse=mat(0x968768,{map:linen});
  if(folds){
   const a=.403,w=420/862,step=w*cos(a);
   const shadowed=mat(0xe5d8ba,{map:tex,roughness:.65,metalness:.1});
   for(let i=0;i<folds;i++){
    // Shared sheet UVs keep the river continuous across the accordion folds.
    const geo=new T.PlaneGeometry(1,1),uv=geo.attributes.uv;
    for(let j=0;j<uv.count;j++)uv.setX(j,(uv.getX(j)+i)/folds);
    local((i+.5-folds/2)*step,0,0,i%2?a:-a,()=>{
     box(0,0,-.0078,w-.003,1,.014,reverse);
     put(geo,i%2?shadowed:front,0,0,0,w,1,1);
     for(const d of each){
      box(0,.514*d,0,w+.002,.028,.018,brocade);
      box(0,.532*d,0,w+.004,.011,.022,black);
      box(0,.501*d,.009,w,.003,.002,brass);
      if((!i&&d<0)||(i===folds-1&&d>0)){
       box(d*(w*.5-.01),0,.002,.02,1.057,.02,black);
       for(const t of each)box(d*(w*.5-.01),t*.499,.014,.021,.058,.004,brass)
      }
     }
     for(const d of each){
      for(let j=0;j<16;j++){
       const x=w*((j+.5)/16-.5);
       box(x,d*.516,.01,.009,.009,.002,brass,0,PI/4)
      }
     }
     edge(0,0,-.0155,w-.038,.966,.006,.002,brocade);
     if(i)for(let j=0;j<7;j++)box(-w/2,j*.154-.462,-.003,.004,.121,.008,brocade)
    })
   }
  }else if(geese){
   const w=W/H;
   box(0,0,0,w+.16,1.49,.009,brocade);edge(0,0,.005,w+.033,1.034,.031,.004,reverse);
   put(plane,front,0,0,.008,w,1,1);
   for(const d of each){
    box(0,.514*d,.009,w+.042,.003,.002,brass);
    cyl(0,.746*d,0,d<0?.024:.014,w+.189,oak,0,PI/2);
    for(const t of each){
     cyl((w/2+.107)*t,.746*d,0,d<0?.024:.013,.028,black,0,PI/2);
     cyl((w/2+.124)*t,.746*d,0,.011,.006,brass,0,PI/2);
     if(d===1)rod([t*.245,.754,0],[0,.872,0],.0027,oak)
    }
    for(let j=0;j<11;j++)medallion((j-5)*.068,d*.631,.006,.021,reverse)
   }
  }else{
   // Slight curl along the two edges of the leaf.
   const geo=new T.PlaneGeometry(W/H,1,48,8),p=geo.attributes.position;
   for(let i=0;i<p.count;i++)p.setZ(i,.013*pow(p.getX(i)*2.84,4)+.002*sin(14*p.getX(i)+p.getY(i)));
   geo.computeVertexNormals();
   put(geo,front,0,0,0,1,1,1);
   const back=mat(0xe6c798,{map:linen,side:T.BackSide});
   put(geo,back,0,0,-.0009,1,1,1)
  }
 }
 return {draw,lion,marble,court,botany,fabricAspect,onPaper}
}
