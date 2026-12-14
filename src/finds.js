// The catalogue references describe surviving examples. The owners, clues,
// prices and decisions belong to the fiction. The journal saves decisions separately from the catalogue.
const met = 'https://www.metmuseum.org/art/collection/search/'
const bulletin =
  'https://resources.metmuseum.org/resources/metpublications/pdf/Islamic_Calligraphy_The_Metropolitan_Museum_of_Art_Bulletin_v_50_no_1_Summer_1992.pdf'
export const finds = {
  damascus: [
    {
      id: 'scent',
      title: 'One drop left',
      stop: 4,
      reward: { coin: 2 },
      line: 'A glass sprinkler rolls against your shoe. The last drop smells of roses. The apothecary’s boy has been crawling about on all fours.',
      meeting:
        '“I filled it to the neck,” he says, pink to the ears. A damp trail leads from his sleeve all the way down his tunic.',
      choices: [
        [
          'Wash the scent out of his tunic',
          { favor: 2, bread: 1 },
          'You share lunch on the step while his tunic dries. The bread tastes faintly of roses.',
        ],
        [
          'Help him sell scented water',
          { coin: 3 },
          'By noon the boy has earned back the cost of a refill. He has also sold three cups of plain water to people who prefer it.',
        ],
      ],
      note: 'Mamluk glassworkers made small perfume sprinklers called qumqum. An enamelled Syrian example stands less than nine centimetres tall.',
      source: met + '444973',
    },
    {
      id: 'elephant',
      title: 'The runaway elephant',
      stop: 17,
      reward: { coin: 2 },
      line: 'Two tusks stick out of a chess piece small enough to hide in a fist. At Jayrun a bookseller and his daughter have been playing since dawn.',
      meeting:
        'A date stone occupies the elephant’s square. “My father took the elephant,” says the girl. “Then he ate the date. I count that as two moves.”',
      choices: [
        [
          'Rule in her favor',
          { favor: 2, coin: 1 },
          'She wins in four moves and engages you as her official witness for the rematch.',
        ],
        [
          'Lay out the pieces for a fresh game',
          { bread: 2 },
          'They are still arguing at supper. You take your share of the flatbread home.',
        ],
      ],
      note: 'A twelfth-century chess set attributed to Nishapur in Iran represents the elephant with two projections. This piece occupied the place of the modern bishop.',
      source: met + '452204',
    },
    {
      id: 'pens',
      title: 'The fifth pen',
      stop: 8,
      reward: { coin: 3 },
      line: 'A long brass case, silver worked into its lid. Four reed pens inside and a clean stripe where a fifth once lay. A scrap of paper lists beds at the hospital.',
      meeting:
        'The scribe at the gate has the fifth pen tucked behind his ear. He is writing a letter for a patient. “How should I tell his wife he misses her cooking?”',
      choices: [
        [
          'Ask for the name of the dish',
          { bread: 1, favor: 2 },
          'He dictates a recipe for stuffed onions, slowly, with several corrections. His wife sends you bread for your trouble.',
        ],
        [
          'Offer to copy the bed list',
          { coin: 3 },
          'Halfway down the page you feel something behind your ear. You return the pen a second time.',
        ],
      ],
      note: 'A brass pen box attributed to thirteenth-century Syria or Egypt carries good wishes in silver inlay. See figure 23a in the Met’s Islamic Calligraphy.',
      source: bulletin + '#page=21',
    },
    {
      id: 'comb',
      title: 'A tooth missing',
      stop: 9,
      reward: { coin: 1 },
      line: 'A painted wooden comb, coarse teeth along one edge and fine along the other. A blue thread in the gap matches the fringe on the Egyptian trader’s scarf.',
      meeting:
        'At the gate a woman tips out her bundles. “My sister cut a tooth out so we could tell ours apart. Look.” She holds up an identical comb, two teeth missing.',
      choices: [
        [
          'Help her wrap the bundles',
          { coin: 2, favor: 1 },
          'She puts the combs in separate bundles. “That way one of us will always look presentable.”',
        ],
        [
          'Braid the loose fringe back in',
          { bread: 2 },
          'The sisters share their provisions with you. They take turns undoing and redoing your braid.',
        ],
      ],
      note: 'This travelling comb borrows its shape from a painted wooden comb made in thirteenth-century Egypt. The Met reproduces it in Islamic Calligraphy.',
      source: bulletin + '#page=28',
    },
    {
      id: 'ewer',
      title: 'A very slow leak',
      stop: 13,
      reward: { coin: 2 },
      line: 'A small glazed ewer stands in a dark patch the size of a melon. A boy carrying seedlings toward the orchard gate left it here.',
      meeting:
        'The boy grins at the crack. “Fill it at dawn and it lasts just until I get back.” He shows you a line of cuttings in the shade of the wall.',
      choices: [
        [
          'Set the ewer beside the smallest cutting',
          { favor: 3 },
          'He names the cutting after you. It has two leaves and quite a long name.',
        ],
        [
          'Carry the grown plants to a buyer',
          { coin: 2, bread: 1 },
          'Only a few pots come back. Where the biggest one sat, a lizard is asleep.',
        ],
      ],
      note: 'The shape comes from a thirteenth-century stonepaste ewer attributed to Raqqa in Syria. The family here has kept an older vessel in service.',
      source: met + '444479',
    },
    {
      id: 'birds',
      title: 'Four birds and a tail',
      stop: 17,
      reward: { coin: 1 },
      line: 'A curved piece of glass wrapped in wool. Tiny birds march along the rim in enamel and gold. A glass seller at Jayrun buys fragments for the furnace.',
      meeting:
        'An apprentice shakes a second fragment out of his sleeve. The tail fits his bird exactly. He wants to copy the whole procession before the glass goes into the fire.',
      choices: [
        [
          'Hold the pieces against the light',
          { favor: 2, coin: 1 },
          'The last bird faces the wrong way. The apprentice paints it that way too.',
        ],
        [
          'Find wool to wrap them for the journey',
          { bread: 2 },
          'He packs the glass in an empty bread basket. You get the contents.',
        ],
      ],
      note: 'A late thirteenth-century Mamluk beaker survives in fragments. The British Museum records a row of birds above a figure and leafy sprays.',
      source: 'https://islamicworld.britishmuseum.org/collection/RRM11794/',
    },
    {
      id: 'gold',
      title: 'Gold in the lining',
      stop: 9,
      reward: { coin: 4 },
      line: 'A gold coin from Cairo is still sewn into a square of torn cloth. A rider at Bab al-Jabiya has been turning his coat inside out.',
      meeting:
        '“I stitched one into each cuff for the road. The tailor did such a good job I forgot all about them.” He cannot reach the thread on his other wrist.',
      choices: [
        [
          'Unpick the second cuff',
          { coin: 2, favor: 1 },
          'Out comes a folded note in his wife’s hand. “You have spent quite enough.” He laughs and pays you in silver.',
        ],
        [
          'Stitch the torn cuff back up',
          { favor: 3 },
          'You add a cross stitch he can feel with his thumb. He practices finding it with his eyes shut.',
        ],
      ],
      note: 'The model is a Mamluk gold coin minted in Cairo in 1299–1309. The game uses the same abstract currency for every trade.',
      source: 'https://islamicworld.britishmuseum.org/collection/COC36143/',
    },
  ],
  venice: [
    {
      id: 'lenses',
      title: 'Two circles of glass',
      stop: 13,
      reward: { coin: 3 },
      line: 'You hold the two lenses over a letter. The writing swells to twice its size. On the Mercerie a copyist has his nose pressed to a page.',
      meeting:
        'The copyist catches the frames by their joint. “There you are!” He offers you a look at the smallest writing in Venice. It fits in the space left by a worm in the parchment.',
      choices: [
        [
          'Try to read the tiny script',
          { favor: 2, coin: 1 },
          '“If you can read this, ask the copyist for a coin.” He groans and reaches into his purse.',
        ],
        [
          'Read his letters aloud',
          { bread: 2 },
          'Three are orders for copies. One is an invitation to dinner. He takes you along.',
        ],
      ],
      note: 'Venetian guild rules around 1300 have been read as evidence for the trade in early reading glasses. The joint and the owner are imagined.',
      source:
        'https://discovery.ucl.ac.uk/id/eprint/10104341/1/Glass%20Monograph%202016%20FINAL_reduced%20size%20for%20download.pdf#page=55',
    },
    {
      id: 'chart',
      title: 'An island in the gutter',
      stop: 11,
      reward: { coin: 2 },
      line: 'A scrap of sea chart has curled into a tube. A dozen straight lines cross a jagged coast. The boatman at the German merchants’ house has a chart with a corner missing.',
      meeting:
        'The edges fit. What looked like an island turns out to be a thumbprint in red ink. “Please leave it,” says the boatman. “My son put that there.”',
      choices: [
        [
          'Give the island a name',
          { favor: 3 },
          'He writes his son’s name beside the print. For the next hour the boy is lord of an island.',
        ],
        [
          'Help patch the torn parchment',
          { coin: 2, bread: 1 },
          'You weight the corners with a knife, a cup and two rolls. When the paste dries, the rolls are yours.',
        ],
      ],
      note: 'Portolan charts circulated from the late thirteenth century. Networks of straight rhumb lines cross their carefully drawn coastlines.',
      source: 'https://guides.loc.gov/nautical-charts/portolan-charts',
    },
    {
      id: 'grosso',
      title: 'A fish for a doge',
      stop: 2,
      reward: { coin: 2 },
      line: 'A silver grosso stuck to a fish scale. Saint Mark and the doge hold a banner between them. A seller is counting out the same handful of coins again and again.',
      meeting:
        'The fishmonger swears a mullet took it. Her neighbor blames a gull. They offer you the pick of the stall if you can settle the matter.',
      choices: [
        [
          'Produce the incriminating scale',
          { bread: 2 },
          'The mullet is found guilty. You trade your share of the catch for two loaves.',
        ],
        [
          'Ask the gull for its account',
          { favor: 2, coin: 1 },
          'It steals a sprat as you speak. Even the fishmonger next door pays to hear you tell it again.',
        ],
      ],
      note: 'Francesco Dandolo’s silver grosso, struck at Venice in 1329–39, shows the doge and Saint Mark on one face and Christ enthroned on the other.',
      source: 'https://aspida-collection.com/coin/18/',
    },
    {
      id: 'seal',
      title: 'A hare running backwards',
      stop: 8,
      reward: { coin: 2 },
      line: 'Red wax clings to the grooves of a metal seal. You have seen the same long-eared hare on a bale of wool at Rialto Novo.',
      meeting:
        'The merchant points at the hare. “That one runs left. Mine runs right.” His clerk has gone very quiet.',
      choices: [
        [
          'Press the seal into warm wax',
          { coin: 2, favor: 1 },
          'The hare runs right. The merchant pays up. The clerk looks as if he has been holding his breath all morning.',
        ],
        [
          'Let the clerk demonstrate',
          { favor: 3 },
          'He stamps a neat row of hares across the wax. The merchant gives him charge of the seal.',
        ],
      ],
      note: 'A fourteenth-century Italian seal matrix at the Met shows the use of copper alloy for dies. The running hare is an invented merchant’s mark.',
      source: met + '465933',
    },
    {
      id: 'cup',
      title: 'A cup in a stocking',
      stop: 16,
      reward: { coin: 3 },
      line: 'Something hard in a wool stocking turns out to be a Venetian drinking glass. Enamelled leaves curl round three shields. A porter on Ruga Rialto has eleven more.',
      meeting: '“Eleven stockings for twelve glasses. What was I to do?” He wiggles five cold toes at you.',
      choices: [
        [
          'Nest the cup in straw',
          { favor: 2, coin: 1 },
          'He puts on the stocking. A little straw still pokes out between his toes.',
        ],
        [
          'Share the load to the quay',
          { bread: 1, coin: 2 },
          'Twelve glasses reach the boat intact. The porter takes his pay in bread and splits it with you.',
        ],
      ],
      note: 'Venetian glassworkers painted in enamels around 1300. The Aldrevandin group of beakers includes examples with heraldry and foliage.',
      source: 'https://renvenetian.cmog.org/chapter/aldrevandin-group',
    },
    {
      id: 'mirror',
      title: 'Half a hunt',
      stop: 13,
      reward: { coin: 3 },
      line: 'An ivory disc carved with a falconer. The inside has little catches round the edge. A trader on the Mercerie has been showing a customer the other half.',
      meeting:
        'The two halves lock around a small mirror. In its bulging glass you see the trader, his customer and an extraordinarily wide version of yourself.',
      choices: [
        [
          'Pose for the customer’s little girl',
          { favor: 3 },
          'She tries to fit her entire family in the mirror. A passing dog just squeezes in.',
        ],
        [
          'Sew a soft pouch for the case',
          { coin: 3 },
          'The trader pays you to add a drawstring long enough to go round his wrist.',
        ],
      ],
      note: 'French ivory carvers made cases for small glass mirrors. A hunting scene decorates a surviving example dated about 1330–60. Its journey here is fictional.',
      source: met + '464248',
    },
    {
      id: 'ring',
      title: 'A blue stone in the dough',
      stop: 3,
      reward: { coin: 4 },
      line: 'A gold ring rises to a point like a stirrup. There is flour under the blue stone and a little dough baked hard against the setting.',
      meeting:
        'A baker is breaking open the morning’s loaves. “She lent it to me to see how it looked on my hand.” His sister, arms folded, watches from the door.',
      choices: [
        [
          'Help him sell the broken loaves',
          { bread: 2, favor: 1 },
          'He calls them half loaves and sells them in pairs. The two crooked ones are yours.',
        ],
        [
          'Slip the ring back to his sister',
          { favor: 3 },
          'She puts it on while he looks away. It takes him another loaf and a half to notice.',
        ],
      ],
      note: 'Gold stirrup rings set with sapphires were worn in medieval Europe. The model here is a British example of about 1300, imagined in Venice.',
      source: met + '684497',
    },
  ],
}
