# Reading the streets in 1348

The playable areas are a selection of routes in walled Damascus and the Rialto district of Venice. A location on the map can be a doorway, a street junction or a place to stand inside a court. The date of each first morning is a choice for the story. The broad chronology draws on [Ibn Battuta’s account of Damascus](https://sourcebooks.fordham.edu/source/1354ibnbattuta-plague.asp) and [Hannah Barker’s research on the Black Death and Mediterranean trade](https://cpb-us-w2.wpmucdn.com/voices.uchicago.edu/dist/d/2159/files/2021/10/barker_corpses.pdf#page=28).

## What stays fixed

The gates, major streets, crossings and landmark sites stay put between lives. Medieval sources and later plans can establish which routes joined, what lay on either side and the order of landmarks along a walk. They leave gaps in the street plan. The game fills those gaps with short connecting lanes and widens tight passages for the camera. The outline of the walls, the shoreline and the spaces between buildings are approximate.

North is up. East increases x and south increases z in [atlas.js](src/atlas.js). For each city a small set of modern reference points supplied bearings and relative distances. The following tables show the adjustment from these points to the models. The numbers are game coordinates, rounded to the nearest unit. They refer to the buildings, so the numbered stops on the map can differ by several units.

## Damascus

Try the walk from Bab al-Jabiya to Bab Sharqi. Turn north from Straight Street into Buzuriyya, go west along the southern wall of the Great Mosque and enter from Bab al-Barid. Cross the court to the eastern gate, then take Darb Bab Jayrun to the market. The route east from Bab Sharqi reaches the gardens.

- [Mathieu Eychenne, Annales islamologiques 55, pp. 169–210](https://www.ifao.egnet.net/anisl/055/08#page=42) places the walled city among its suburbs, gardens and roads. Map 3 and the discussion of gate traffic informed the approaches to the citadel, including Bab al-Faraj and the lost Bab al-Nasr. [The study of the urban fabric of Damascus](https://www.sciencedirect.com/science/article/pii/S2095263520300741/pdf#page=5) provides a later comparison for the outline and gates.
- [Saleh’s historical survey of Damascus, around figure 50](https://disszertacio.ppke.hu/id/eprint/608/2/BTK_DD_2025_saleh.pdf#page=104) describes earlier market routes in a study centered on the Ottoman period. The game uses the north–south connection at Buzuriyya, the commercial approach east of the sanctuary and the general position of the melon market. The caravan inn and its occupants are invented.
- [The Syrian medieval monument inventory](https://syrie-medievale.com/Page-Damas.htm) and its [mosque chronology](https://syrie-medievale.com/Fiches-Damas/DMS_Grande_Mosquee.htm) helped date the buildings and the work under Tankiz. The south hall, court, arcade and fountain draw on [Smarthistory’s mosque survey](https://smarthistory.org/mosque-damascus/). The eight columns and position of the treasury follow the [Oxford study of the mosaics and treasury](https://ora.ox.ac.uk/objects/uuid%3A3032266a-7e9f-4082-a87b-12d8fff5bae1/files/r1831ck083#page=13). The surface patterns, roof profiles, water jets and tower heights are artistic choices.
- [Archnet’s hospital entry](https://www.archnet.org/sites/3548?media_content_id=131844) and [the museum catalogue](https://islamicart.museumwnf.org/database_item.php?id=monuments%3BISL%3Bsy%3BMon01%3B15%3Ben) informed the projecting portal and tiers of niches. The hospital is represented by its exterior. The [citadel survey](https://archeologie.culture.gouv.fr/crac-chevaliers/fr/la-citadelle-de-damas-syrie) informed the massing of the fortress.
- The Ghouta draws on [the medieval landscape survey](https://www.orient-institut.org/fileadmin/user_upload/JB2017__edited_.pdf#page=67) and [research on the canal network](https://www.tandfonline.com/doi/full/10.1080/09503110.2025.2485572). The village, mill, plots and connection to the Barada are a composite. The game greatly shortens the distance from the city.

The Damascus reference grid uses 33.50852° N, 36.30660° E as the origin, with 13,900 units per degree east and 16,600 per degree south. Modern checks included [the Syria location index](https://www.vtourmap.com/static/index/SyriaTour_en.html), [Bab Sharqi](https://vici.org/vici/11935/?lang=en), [Bab Tuma](https://en.wikipedia.org/wiki/Bab_Tuma) and [Bab al-Saghir](https://en.wikipedia.org/wiki/Bab_al-Saghir).

| Landmark | Modern point on grid | Game |
| --- | --- | --- |
| Bab al-Jabiya | −70, 7 | −69, 7 |
| Bab Sharqi | 156, −15 | 155, −15 |
| Great Mosque | 0, −56 | 0, −55 |
| Bab al-Saghir | −4, 40 | −4, 40 |
| Bab Tuma | 117, −80 | 117, −79 |

## Venice

From the market bank, follow the Ruga degli Oresi toward the square by San Giacomo. Continue to the produce stalls and northern quay or take the Ruga Rialto toward San Giovanni. In the other direction, the bridge leads to San Bartolomeo and the Mercerie. The game ends along that route before San Marco.

- [Michela Agazzi, The Medieval Rialto](https://iris.unive.it/retrieve/feb91477-e2c6-42cc-9fa0-cd2145971ba6/AGAZZI_2023_RIALTO_978-88-6969-670-1-ch-02.pdf#page=9) is the main guide to the area. The chapter connects the filled watercourse, trading streets, church portico, waterfront and market squares. It documents a public grain store by 1260 and the new square in 1281. The fish counters and flour store in the game illustrate those trades. Their exact positions are uncertain.
- Agazzi identifies the Rio delle Beccarie as an early parish boundary. Its bend toward the Grand Canal follows the [description of the waterway](https://www.conoscerevenezia.it/?p=34521) and the [modern location of the Do Spade crossing](https://www.wikidata.org/wiki/Q56755284). Its width, banks and two timber footbridges are approximations.
- The Grand Canal has a single timber crossing. Agazzi dates the addition of shops to 1458. The raised timber frames suggest a drawbridge, which stays down during play. Later images, including Jacopo de’ Barbari’s view of 1500, show a changed bridge. The [city’s history of the 1514 market fire](https://live.comune.venezia.it/it/2025/04/il-mercato-di-rialto-la-ricostruzione-dopo-lincendio) explains another major break in the evidence.
- [The study of the Fontego at Ca’ Foscari](https://edizionicafoscari.unive.it/media/pdf/books/978-88-6969-669-5/978-88-6969-669-5-ch-04_I1f1c6i.pdf#page=190) and the [Bavarian historical lexicon](https://www.historisches-lexikon-bayerns.de/Lexikon/Fondaco_dei_Tedeschi) place German merchants here before the rebuilding after 1505. The game imagines the earlier lodging.
- [Insula’s survey of Venetian paving](https://www.insula.it/images/pdf/resource/quadernipdf/Q01-03.pdf#page=2) describes medieval brick paving at San Marco and elsewhere. The herringbone paving at Rialto is an analogy. The extent of paved ground on this bank in 1348 is uncertain.
- [Torcello excavations](https://museoditorcello.cittametropolitana.ve.it/sites/default/files/pagina_base/LIBRO_Torcello_abitata_ITA-ING_LR%20CALAON.pdf#page=117), [UNESCO’s lagoon description](https://whc.unesco.org/en/list/394/) and [the modern gardens of Sant’Erasmo](https://www.veneziaunica.it/en/things-to-do-in-venice/venice-areas/islands/st-erasmo) informed the invented garden island. Its ferry stands in for a longer lagoon journey. Its compass position, village, vineyard and ferry service are fictional.

The Venice reference grid uses 45.43800° N, 12.33600° E near the [present bridge](https://en.wikipedia.org/wiki/Rialto_Bridge) as its origin, with 36,000 units per degree east and 51,000 per degree south. Coordinates come from the [modern church index](https://en.wikipedia.org/wiki/List_of_churches_in_Venice). The game moves the buildings slightly to keep the approaches clear.

| Landmark | Modern point on grid | Game |
| --- | --- | --- |
| San Giacomo | −19, −24 | −21, −29 |
| San Giovanni Elemosinario | −75, −39 | −79, −41 |
| San Silvestro | −93, 26 | −97, 20 |

## Shops and street life

[Ibn Battuta’s account of Damascus](https://recogito.pelagios.org/document/k2eo1vl5dngv8g/part/1/edit) distinguishes the passages outside the mosque gates. He describes copper workers on the south side, cloth and glass near Jayrun, and candles and fruit to the west. He also describes footways along the sides of the lanes. The game places copper counters against the southern wall and assigns some shops on the other approaches by trade. The width and finish of the footways, the displays, the household workshops and the souk shade cloths are interpretations. Individual plots and the number of each kind of shop vary by seed.

At Rialto, the shop rows and rented premises in [Agazzi’s account](https://iris.unive.it/retrieve/feb91477-e2c6-42cc-9fa0-cd2145971ba6/AGAZZI_2023_RIALTO_978-88-6969-670-1-ch-02.pdf#page=2) informed the counters built into house fronts. The carved disks draw on [the reliefs on Ca’ da Mosto](https://sites.astro.caltech.edu/cosmexp/slides/Vallese%20Patere%20e%20formelle%20INSAP%202022.pdf#page=9). Their patterns and placement here are invented. The shutters, hanging linen, individual rooflines, work routines and closing times in both cities are artistic choices.

## What changes

The seed assigns house plots, plaster colors, furnishings, households, garden lanes and farm work. A house number is a game aid. The interior generator expands each floor for keyboard travel. Stairs change the active floor. Public monuments are represented by selected rooms. The trades, names, daily routines, friendships, deliveries and conversations are fictional. Time passes more quickly on foot than the dates on the calendar suggest. An action advances the story to the next part of the day.

The population model keeps six reporting areas per city and uses fictional game rules. Its totals do not represent a census or estimate of fourteenth-century mortality. The same residents have schedules during a life. Their health affects what they do. Proximity between figures on screen does not feed into the model.

## Interior plans and furnishings

The address, building use and household determine the furnishings. The rooms reconstruct patterns of use. No saved plan corresponds to a measured property in 1348. Street plots and rooms use different scales so the player can turn, pass someone in a doorway and walk around the equipment.

- [Imane Fayyad on a Mamluk house in Damascus](https://archaeopresspublishing.com/ojs/index.php/ash-sharq/article/view/731) discusses evidence spanning the fourteenth and fifteenth centuries. A court with shaded openings and contrasting stones informs the larger Damascus houses. The planting, water bowls, textile designs, lamp placement and occupied roofs are choices for the game.
- [Ibn Battuta’s description of the Jayrun gate](https://recogito.pelagios.org/document/k2eo1vl5dngv8g/part/1/edit) places cloth sellers below a gallery where books, jewelry and glass were sold. The game puts book and glass counters upstairs. It compresses the shopping passage to a single building.
- [Sophia Psarra on Venetian houses](https://discovery.ucl.ac.uk/10047544/1/The-Venice-Variations.pdf#page=82) describes a ground-floor hall joining a water gate and a street entrance with rooms for trade beside it. The merchant house and palace draw on that arrangement. The game connects their water gates to one landing. Medieval Rialto trade also draws on [Michela Agazzi’s study](https://iris.unive.it/retrieve/feb91477-e2c6-42cc-9fa0-cd2145971ba6/AGAZZI_2023_RIALTO_978-88-6969-670-1-ch-02.pdf#page=10).

The sanctuary, hospital, bath, church and civic rooms are imagined portions of larger complexes. Their orientation, artwork and internal appointments are illustrative. Objects, prices, household credit, family roles, gifts and suspicion are fictional. Residents who share the city’s population records keep their assigned homes. Extra shop staff and relatives exist only in the interiors and do not increase the population totals.

## Objects in the street

The fourteen encounters are fictional. Their drawings and enlarged street models take details from objects and documents that survive. Some examples are older than 1348, and several come from outside the city in which the story takes place. The game imagines who carried them there. Each journal entry links to its source under **Behind the object**.

In Damascus, the sprinkler draws on a [small Syrian perfume bottle](https://www.metmuseum.org/art/collection/search/444973). The water jug takes its form from a [stonepaste ewer attributed to Raqqa](https://www.metmuseum.org/art/collection/search/444479). A [fragment of a Mamluk beaker](https://islamicworld.britishmuseum.org/collection/RRM11794/) preserves the row of birds. The number of birds in the story is invented.

The silver inlay on the [pen box](https://resources.metmuseum.org/resources/metpublications/pdf/Islamic_Calligraphy_The_Metropolitan_Museum_of_Art_Bulletin_v_50_no_1_Summer_1992.pdf#page=21) and the shape of the [Egyptian wooden comb](https://resources.metmuseum.org/resources/metpublications/pdf/Islamic_Calligraphy_The_Metropolitan_Museum_of_Art_Bulletin_v_50_no_1_Summer_1992.pdf#page=28) come from the Met’s *Islamic Calligraphy*. The elephant with two tusks belongs to a [chess set attributed to Nishapur](https://www.metmuseum.org/art/collection/search/452204). The coin in the rider’s cuff takes its origin from a [gold coin minted in Cairo](https://islamicworld.britishmuseum.org/collection/COC36143/).

In Venice, the doge and Saint Mark appear together on a [silver grosso of Francesco Dandolo](https://aspida-collection.com/coin/18/). The porter’s cup draws on [Venetian enamelled beakers](https://renvenetian.cmog.org/chapter/aldrevandin-group). A [study of early spectacles](https://discovery.ucl.ac.uk/id/eprint/10104341/1/Glass%20Monograph%202016%20FINAL_reduced%20size%20for%20download.pdf#page=55) discusses the uncertainty in interpreting the guild evidence. The [Library of Congress guide to portolan charts](https://guides.loc.gov/nautical-charts/portolan-charts) explains the straight lines across the parchment. The [title artwork notes](ART.md) date the city views used in the Atlas style.

The hare is an invented device on a seal like this [Italian copper-alloy matrix](https://www.metmuseum.org/art/collection/search/465933). The [French mirror case](https://www.metmuseum.org/art/collection/search/464248) and [British sapphire ring](https://www.metmuseum.org/art/collection/search/684497) are examples of the kinds of goods that might change hands. No record places either specific object at Rialto.
