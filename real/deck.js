// Stable keys keep old challenge links playable. [isPhoto, caption, field note]
const deck = {
 a:[false,'Maria Food Hub','The café occupies three arches. The fourth, uphill behind the green doors, belongs to the next premises.'],
 b:[true,'A rounded corner','Look under the red wall. The brackets follow the curve of the balcony, while two separate awnings shade the shop below.'],
 c:[false,'Rua Maria Andrade','The upper floors project over the shops. The strip of shade below them comes from that overhang.'],
 d:[true,'Balcony row','Along this row, shallow iron railings alternate with balconies deep enough to step outside.'],
 e:[true,'Twin doorways','Two pavement covers line up with the paired doors. The pots beside them sit on a much narrower strip of stone.'],
 f:[false,'Calçada by A Mata','The smooth apron cuts through the fan pattern of the small paving stones where cars cross the pavement.'],
 h:[false,'A Mata','A Mata combines a café and a plant shop. In the game, you can walk past the bar to the skylit plant room.'],
 i:[false,'The pink arcade','The railing across the first floor uses repeating heart-shaped scrolls. A thin cable follows the arches underneath.'],
 k:[false,'The gallery bend','Seven short wall sections form this curve. The balcony edges meet at an angle on every join.'],
 l:[true,'Afternoon light','The little stones in this Lisbon pavement form overlapping fans. The pattern is easiest to see near the bottom of the full photo.'],
 m:[true,'Azulejos and ink','Look above the taller cabinet. A faded square breaks the repeated blue-green circles in the tiles.'],
 n:[false,'Across from A Mata','The narrow dark rectangles near the pavement are vents. The ground-floor windows start higher up the wall.'],
 o:[false,'The garage entrance','The garage leads through the building beside A Mata. Its floor follows the two sides of the sloping entrance.'],
 p:[true,'Zebra crossing','The white stripes run straight over the stone joints. Look for individual stones where the paint has worn away.']
}

// Photo key first, game key second. Keep both versions together.
const landmarks=[
  {keys:'59',panorama:'https://www.google.com/maps/embed?pb=!4v1797814100777!6m8!1m7!1sPVPGooa9So9ATTJrodmBdQ!2m2!1d38.7231709!2d-9.1328056!3f60!4f-6!5f1.8976955838462648',size:[1600,1000],title:'A Mata · Anjos',note:'Compare the brass doors and stickered entrance. The café door is open in RNA VI.',url:'https://www.google.com/maps/@?api=1&map_action=pano&pano=PVPGooa9So9ATTJrodmBdQ&heading=60&pitch=-6&fov=39'},
  {keys:'78',size:[960,630],title:'RnA Studio · Rua Ferreira Lapa',field:true,date:'8 December 2026',note:'Six posters on the left, the black studio lettering on the right. Look for the television just above the stone sill at 12A.'},
  {keys:'j6',size:[608,1080],title:'Rua do Conde de Redondo',field:true,date:'15 December 2026',note:'Two profiles meet high on the end wall. The painted panels turn bright green just above the entrance.'},
  {keys:'g4',size:[608,1080],title:'Mar dos Açores',field:true,date:'15 December 2026',note:'Three balconies stack along the left side of the tiled façade. The vertical hostel sign projects out over the pavement.'},
  {"keys":"23","size":[1600,1122],"title":"Parque Eduardo VII","note":"The clipped hedges trace a long path downhill. The two rows of lamps frame the distant river.","author":"Jules Verne Times Two","date":"29 April 2020","file":"Empty Parque Eduardo VII during the COVID-19 lockdown, Lisbon, Portugal julesvernex2-2.jpg","url":"https://commons.wikimedia.org/wiki/File:Empty_Parque_Eduardo_VII_during_the_COVID-19_lockdown,_Lisbon,_Portugal_julesvernex2-2.jpg","license":"CC BY-SA 4.0","licenseURL":"https://creativecommons.org/licenses/by-sa/4.0/"},
  {"keys":"01","size":[1600,1388],"title":"Casa dos Bicos","note":"Light catches one face of each stone pyramid. Look for the rows that stop at the arched windows.","author":"Alvesgaspar","date":"12 May 2013","file":"Lisboa May 2013-12.jpg","url":"https://commons.wikimedia.org/wiki/File:Lisboa_May_2013-12.jpg","license":"CC BY-SA 3.0","licenseURL":"https://creativecommons.org/licenses/by-sa/3.0/"},
  {"keys":"qr","size":[1600,1234],"title":"Ponte 25 de Abril","note":"The suspension cables dip between the towers. The bridge shadow crosses the Tagus diagonally below them.","author":"Mike","date":"27 August 2017","file":"25 De Abril Bridge (226290561).jpeg","url":"https://commons.wikimedia.org/wiki/File:25_De_Abril_Bridge_(226290561).jpeg","license":"CC BY 3.0","licenseURL":"https://creativecommons.org/licenses/by/3.0/"},
  {"keys":"st","size":[1600,1066],"title":"Fundação Champalimaud","note":"Look for the circle in the wall under the glass tube. The curve of the building hides part of the opening.","author":"Kent Wang","date":"19 January 2026","file":"Glass bridge of Fundação Champalimaud 15.jpg","url":"https://commons.wikimedia.org/wiki/File:Glass_bridge_of_Funda%C3%A7%C3%A3o_Champalimaud_15.jpg","license":"CC BY 4.0","licenseURL":"https://creativecommons.org/licenses/by/4.0/"},
  {"keys":"uv","size":[1600,1068],"title":"Miradouro da Graça","note":"The dark branches frame the rooftops below Graça. Follow the horizon left to find the bridge in the haze.","author":"Bosc d’Anjou","date":"7 February 2016","file":"Lisbon at dusk (24691272410).jpg","url":"https://commons.wikimedia.org/wiki/File:Lisbon_at_dusk_(24691272410).jpg","license":"CC BY 2.0","licenseURL":"https://creativecommons.org/licenses/by/2.0/"},
  {"keys":"wx","size":[1600,1200],"title":"Convento do Carmo","note":"The nave is open to the sky. The surviving arches cast shadows across the central aisle.","author":"Kent Wang","date":"22 June 2026","file":"Nave of Igreja do Convento do Carmo (Lisbon) 81.jpg","url":"https://commons.wikimedia.org/wiki/File:Nave_of_Igreja_do_Convento_do_Carmo_(Lisbon)_81.jpg","license":"CC BY 4.0","licenseURL":"https://creativecommons.org/licenses/by/4.0/"},
  {"keys":"yz","size":[1600,512],"title":"Palácio de São Bento","note":"Count the five arches below the six columns. In the full panorama the portico sits just right of centre.","author":"Alvesgaspar","date":"April 2009","file":"Parlamento April 2009-1a.jpg","url":"https://commons.wikimedia.org/wiki/File:Parlamento_April_2009-1a.jpg","license":"CC BY-SA 3.0","licenseURL":"https://creativecommons.org/licenses/by-sa/3.0/"},
  {keys:'-~',size:[1280,854],title:'Tagus River · North tower',note:'From river level, trace the railway below the road deck and the cranes at Alcântara beyond the tower.',author:'Jakub Hałun',date:'4 June 2025',file:'View of Ponte 25 de Abril from the Tagus River',url:'https://commons.wikimedia.org/wiki/File:View_of_Ponte_25_de_Abril_from_the_Tagus_River,_20250604_1930_9534.jpg',license:'CC BY 4.0',licenseURL:'https://creativecommons.org/licenses/by/4.0/'},
]
for(const pair of landmarks){
  const [photo,game]=pair.keys
  deck[photo]=[!pair.panorama,pair.title,pair.note,pair]
  deck[game]=[false,pair.title,pair.note,pair]
}
