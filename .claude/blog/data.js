// Every article of the Blog, newest first. The first one is shown large. After a change run: node .claude/build-all.js
// How to add one: ADDING-CONTENT.md. An article with "url" opens a page that is already on the site, so it gets no page of its own.
// body: one line for each piece of HTML, with links written from the site folder (tours/…, not ../tours/…).
const TOPICS = { places: ['Places to see', 'apricot'], culture: ['Culture', 'lilac'], nature: ['Nature and wildlife', 'leaf'], shopping: ['Markets and shopping', 'rose'], plan: ['Plan your visit', 'lagoon'] };
const ARTICLES = [
  { id: 7, topic: 'places', date: '27 Dec 2026', slug: '10-places-to-see-in-cape-town',
    title: '10 places to see around Cape Town',
    excerpt: 'From the top of Table Mountain to the penguins, and what to know before each one.',
    card: ['post_table_mountain_city.jpg', 'Table Mountain above the palm trees and rooftops of Cape Town'],
    seo: '10 Places to See Around Cape Town',
    desc: 'Table Mountain, Robben Island, penguins, Bo-Kaap and Langa: ten places for a first visit to Cape Town, and what to know before each one.',
    photo: ['bl_cable_station.jpg', 'The upper cable station on the edge of Table Mountain, under a clear blue sky'],
    tours: ['cape-peninsula-full-day', 'robben-island-tour', 'table-mountain-cableway'],
    next: [9, 5, 1],
    body: `
<p>You could fill a month here. If this is your first visit, start with these ten. Let the weather decide the order: mountain and sea on clear days, museums and food when the wind blows.</p>
<ol class="post-list">
<li><p><a href="cape-town-attractions.html#table-mountain">Table Mountain</a>. Go up on the first clear, still day. The cableway closes in high wind.</p></li>
<li><p><a href="cape-town-attractions.html#robben-island">Robben Island</a>. The ferry leaves from the Waterfront. Book ahead, and allow half a day.</p></li>
<li><p><a href="cape-town-attractions.html#cape-point">Cape Point</a>. Sea cliffs, fynbos and an old lighthouse inside the national park.</p></li>
<li><p><a href="cape-town-attractions.html#boulders-beach">Boulders Beach</a>. African penguins, seen up close from the boardwalks.</p></li>
<li><p><a href="cape-town-attractions.html#chapmans-peak-drive">Chapman’s Peak Drive</a>. A toll road cut into the cliff between Hout Bay and Noordhoek.</p></li>
<li><p><a href="cape-town-attractions.html#kirstenbosch">Kirstenbosch</a>. A garden of South African plants on the slopes of Table Mountain.</p></li>
<li><p><a href="cape-town-attractions.html#bo-kaap">Bo-Kaap</a>. Painted houses, mosques and Cape Malay cooking. People live here, so be a good guest.</p></li>
<li><p><a href="cape-town-attractions.html#v-and-a-waterfront">V&amp;A Waterfront</a>. A working harbour with shops, museums and places to eat.</p></li>
<li><p><a href="cape-town-beaches.html#muizenberg">Muizenberg</a>. Bright beach huts and a gentle wave for a first surf lesson.</p></li>
<li><p><a href="cape-town-culture.html#langa">Langa</a>. The oldest of the city’s surviving townships. Walk it with someone who lives there.</p></li>
</ol>
<p>Four full days will cover most of the list without rushing. Cape Point, Boulders Beach and Chapman’s Peak fit together in one day out.</p>
<p><a href="plan-your-trip/itineraries.html">See ready-made itineraries →</a></p>
`, },
  { id: 8, topic: 'culture', date: '27 Dec 2026', slug: 'visiting-a-cape-town-township',
    title: 'You haven’t been to Cape Town until you’ve visited a township',
    excerpt: 'Most of the city’s story is told here. How to go, and how to do it with respect.',
    card: ['post_township_hillside.jpg', 'A hillside of small houses and shacks under a cloudy sky'],
    seo: 'Visiting a Cape Town Township: Is It Safe, and How to Go',
    desc: 'Is it safe to visit a township in Cape Town? How to choose a guide, which neighbourhood to see, what to eat, and how to be a good guest.',
    photo: ['bl_khayelitsha_braai.jpg', 'People eating outside a row of braai stands in Khayelitsha'],
    tours: ['langa-heritage-tour', 'gugulethu-experience', 'khayelitsha-immersion'],
    next: [4, 9, 6],
    body: `
<p>Many visitors see the mountain, the beaches and the vineyards, then fly home. They have seen a beautiful place, but they have missed much of the city that lives in it.</p>
<p>The usual questions are simple ones. Is it safe? Is it right to go at all? Where should I start? Here are honest answers.</p>
<h2>Is it safe to visit a township?</h2>
<p>Go in the daytime with a guide who knows the neighbourhood, and most visits are relaxed and friendly. Don’t go in alone, and don’t follow a map app through streets you don’t know. Crime is a real problem in many townships, and the people who live there suffer from it most.</p>
<p>The British government gives the same advice: <a href="https://www.gov.uk/foreign-travel-advice/south-africa/safety-and-security" target="_blank" rel="noopener">only visit with a responsible and reliable guide<span class="sr-only"> (opens in a new tab)</span></a>. Leave jewellery and your passport at your hotel, carry a little cash, and let your guide tell you when it is fine to take your phone out. Our <a href="plan-your-trip/safety.html">safety guide</a> covers the rest of the city.</p>
<h2>Why the townships are there</h2>
<p>Under segregation and then apartheid, laws decided where people could live. Black Capetonians were moved to the edge of the city, and had to carry a pass to be allowed in it. People called it the <em>dompas</em>, the “stupid pass”.</p>
<p>Langa opened in 1927 and is the oldest of the townships that survive. On 21 March 1960, the day of the Sharpeville massacre, police also killed people protesting against the pass laws in Langa. Nine days later, Philip Kgosana, a young student, led a march of at least 30,000 people from Langa to the middle of Cape Town.</p>
<p>You cannot understand the city without that history. But it is only half of the story. These are neighbourhoods with churches, schools, businesses and music, where people are busy getting on with their day.</p>
<h2>Which one should you visit?</h2>
<ul>
<li><p><strong><a href="township-tours.html#langa-heritage-tour">Langa</a></strong> is the best first visit. It is the closest to the centre, and you can walk between the main sights. The old pass office and court tells the story of the <em>dompas</em>. Close by, the Guga S’Thebe arts centre has studios where you may see potters at work. Ask before you go whether both are open that day.</p></li>
<li><p><strong><a href="township-tours.html#gugulethu-experience">Gugulethu</a></strong> means “our pride” in isiXhosa. It was set up around 1960, when Langa was full. People come for the markets, the music and the grilled meat.</p></li>
<li><p><strong><a href="township-tours.html#khayelitsha-immersion">Khayelitsha</a></strong> means “new home”. It was planned in the 1980s and is now one of the largest townships in the country. Climb Lookout Hill to see how far it stretches, then meet some of the people who run businesses there.</p></li>
<li><p><strong><a href="township-tours.html#masiphumelele-cultural-visit">Masiphumelele</a></strong> is much smaller. It is near Kommetjie, so it fits well with a day at Cape Point.</p></li>
</ul>
<h2>Come hungry</h2>
<p>Food is the easiest way into a conversation. Look out for these:</p>
<ul>
<li><p><strong>Shisa nyama:</strong> meat you choose at the butcher’s counter, grilled over the fire while you wait.</p></li>
<li><p><strong>Amagwinya:</strong> balls of fried dough, sold hot in the street. In Afrikaans they are called vetkoek.</p></li>
<li><p><strong>Umngqusho:</strong> a filling Xhosa dish of maize and beans.</p></li>
<li><p><strong>Smiley:</strong> a roasted sheep’s head. The lips pull back in the heat, so it seems to grin. Try it if you are brave.</p></li>
</ul>
<h2>How to be a good guest</h2>
<ul>
<li><p><strong>Greet people first.</strong> <em>Molo</em> is hello to one person, and <em>molweni</em> is hello to several.</p></li>
<li><p><strong>Ask before you photograph anyone,</strong> and accept a no. Never photograph children without a parent there.</p></li>
<li><p><strong>Don’t hand out sweets or money to children.</strong> If you want to help, ask your guide which local project could use it.</p></li>
<li><p><strong>Eat and shop there,</strong> so your money stays in the neighbourhood.</p></li>
<li><p><strong>Don’t go only to look at poverty.</strong> Go to meet people, and be ready to answer questions about your own home.</p></li>
</ul>
<h2>How to choose a tour</h2>
<p>Before you book, ask three things. Does the guide live there? Will we walk, or only look from the bus? How much of the price stays in the neighbourhood? A good operator will be glad to answer. If a tour feels like looking at people through a window, choose another one.</p>
<p>Allow half a day, and don’t plan anything straight afterwards. The best part is often the conversation that makes you late.</p>
<p><a href="township-tours.html">See the township tours →</a></p>
`, },
  { id: 9, topic: 'places', date: '27 Dec 2026', slug: 'why-cape-town-is-different',
    title: 'Why Cape Town is unlike any other destination',
    excerpt: 'A mountain in the middle, wild penguins and vineyards, all inside one city.',
    card: ['post_beach_table_mountain.jpg', 'Table Mountain across the bay from a long beach with sea birds'],
    seo: 'Why Cape Town Is Unlike Any Other Destination',
    desc: 'A mountain in the middle, wild penguins, 9,000 kinds of plant and vineyards inside the city. What makes Cape Town different from other cities.',
    photo: ['bl_lions_head_evening.jpg', 'Lion’s Head glowing orange under a red evening sky'],
    tours: ['table-mountain-cableway', 'cape-winelands-day-tour', 'cape-peninsula-full-day'],
    next: [7, 8, 5],
    body: `
<p>Other cities can match part of it. Rio de Janeiro has mountains above its beaches. Sydney has a famous harbour. San Francisco has wine country up the road. What sets Cape Town apart is how much sits together in one place.</p>
<p><strong>The mountain is in the middle.</strong> Table Mountain is not a view from the city. The city is built around it, and a national park runs from its slopes down to Cape Point.</p>
<p><strong>The plants grow nowhere else.</strong> The Cape Floral Region is the smallest of the world’s six plant kingdoms and one of the richest. It has around 9,000 kinds of plant, and most are found only here.</p>
<p><strong>The wildlife is part of the suburbs.</strong> African penguins nest at Boulders Beach, next to family homes in Simon’s Town. In season, whales come into False Bay.</p>
<p><strong>The wine starts inside the city.</strong> Constantia has made wine since the 1680s, and it is a short drive from the centre.</p>
<p><strong>The history is close, and honest.</strong> Robben Island, where Nelson Mandela was held for 18 years, can be seen from the shore. It is a World Heritage Site, and so is the Cape Floral Region.</p>
<p><strong>Many cultures share one table.</strong> Afrikaans, isiXhosa and English are all spoken here, and the food carries traces of Africa, Asia and Europe.</p>
<p>None of this makes it a perfect city. It is unequal, the wind can spoil a plan, and the sea is cold. It is still hard to think of another place that offers so much in one week.</p>
<p><a href="explore-cape-town.html">Explore the city →</a></p>
`, },
  { id: 1, topic: 'places', date: '14 Sep 2026', slug: 'driving-chapmans-peak',
    title: 'Driving Chapman’s Peak, start to finish',
    excerpt: 'All 114 curves between Hout Bay and Noordhoek: the toll, the free part, and what to do when it’s closed.',
    card: ['tour_noordhoek_horse_ride.jpg', 'Horse riding on the beach at Noordhoek, at the far end of the drive'],
    seo: 'Chapman’s Peak Drive: Toll, Best Direction and Closures',
    desc: 'Is Chapman’s Peak Drive open? What the toll costs, which direction to drive, the free day pass, where to stop, and the way round when it’s closed.',
    photo: ['bl_chapmans_road.jpg', 'Cars on Chapman’s Peak Drive, cut into the cliff above the sea in evening light'],
    tours: ['chapmans-peak-hout-bay', 'cape-peninsula-full-day'],
    next: [7, 3, 6],
    body: `
<p>Chapman’s Peak Drive runs for nine kilometres between Hout Bay and Noordhoek, with the mountain on one side and the Atlantic far below on the other. It has 114 curves, and most people wish it had more.</p>
<p>It is also a road that closes often. A little planning saves you a wasted trip.</p>
<h2>Is Chapman’s Peak Drive open today?</h2>
<p><strong>Always check on the morning you go.</strong> The <a href="https://www.chapmanspeakdrive.co.za/" target="_blank" rel="noopener">official website<span class="sr-only"> (opens in a new tab)</span></a> shows “open” or “closed” at the top of the page. The road closes for strong wind, heavy rain, falling rocks and repairs. It also closes for big races, such as the Cape Town Cycle Tour in March.</p>
<p><strong>On 28 December 2026,</strong> when we wrote this, the website said the road was closed. Repairs are also planned until the end of March 2027. On days when the road is open, expect stop-and-go traffic and waits of about 20 minutes.</p>
<h2>What does the toll cost?</h2>
<p>The <a href="https://www.chapmanspeakdrive.co.za/tariff/standard.html" target="_blank" rel="noopener">official price list<span class="sr-only"> (opens in a new tab)</span></a> says R68 for a car and R45 for a motorcycle. You pay each time you drive through, so there and back is two tolls. We checked on 28 December 2026, and prices usually go up in July.</p>
<p>The toll plaza is on the Hout Bay side. Bring some cash as well as your card, in case the machine doesn’t accept a foreign one.</p>
<h2>The part you can see for free</h2>
<p>Few visitors know this. If you come from Hout Bay, ask at the plaza for a free <a href="https://www.chapmanspeakdrive.co.za/tariff/day-pass.html" target="_blank" rel="noopener">day pass<span class="sr-only"> (opens in a new tab)</span></a>. It lets you use the first 2.7 kilometres, with its picnic places and views over the bay, and then go back the same way.</p>
<p>Keep the pass and hand it in when you leave, or you pay the full toll. You must be out by 20:00 from October to March, and by 18:30 from April to September.</p>
<h2>Which direction is best?</h2>
<p>We drive on the left in South Africa. That gives you a simple choice:</p>
<ul>
<li><p><strong>From Noordhoek to Hout Bay,</strong> you are on the sea side. The view is right beside you, and it is easier to pull into the stopping places.</p></li>
<li><p><strong>From Hout Bay to Noordhoek,</strong> you are on the mountain side, which feels calmer if you don’t like heights. The long white beach at <a href="cape-town-beaches.html#noordhoek">Noordhoek</a> opens up in front of you at the end.</p></li>
</ul>
<p>If you are going to Cape Point for the day, go out past <a href="cape-town-beaches.html#boulders">Boulders Beach</a> and come home over Chapman’s Peak. You get the sea side, and the late afternoon light.</p>
<h2>Where to stop</h2>
<p>The drive takes about 20 minutes without stopping. Allow an hour, because you will stop. Use only the marked stopping places, and never stop on a bend for a photo.</p>
<ul>
<li><p><strong>Near the Hout Bay end,</strong> look back across the water to the Sentinel, the steep peak that guards the harbour.</p></li>
<li><p><strong>At the lookout, high on the road,</strong> you can see both ways along the coast.</p></li>
<li><p><strong>Coming down to Noordhoek,</strong> the beach runs on for kilometres. Some people ride horses there.</p></li>
</ul>
<p>There are about 60 picnic tables along the way. Take food, take your litter home, and leave nothing you can see in the car.</p>
<h2>If the road is closed</h2>
<p>Take Ou Kaapse Weg, the mountain road between Tokai and Noordhoek. From Hout Bay you reach it over Constantia Nek. It takes longer, but it is free and has fine views of its own.</p>
<p>You can also keep to Hout Bay and enjoy <a href="cape-town-beaches.html#hout-bay">the beach</a> and the harbour. Chapman’s Peak will still be there tomorrow.</p>
<h2>How it was built</h2>
<p>Work began in 1915, and the road opened in 1922. About 700 convicts cut most of it into the cliff. After rockfalls it was closed in 2000, and it came back in 2003 as a toll road, with nets and fences to catch falling stones.</p>
<p><a href="tours/around-cape-town.html#chapmans-peak-hout-bay">Do the drive with a guide →</a></p>
`, },
  { id: 2, topic: 'shopping', date: '08 Sep 2026', slug: 'greenmarket-square-market',
    title: 'A morning at Greenmarket Square',
    excerpt: 'How the square sets up, what’s worth buying, and how the haggling actually works.',
    card: ['pg_card_crafts.jpg', 'Beaded dolls and carved figures on a craft stall'],
    seo: 'Greenmarket Square: What to Buy and How to Haggle',
    desc: 'A morning at Greenmarket Square in Cape Town: when the stalls open, what is worth buying, and how the haggling actually works.',
    photo: ['bl_greenmarket_stalls.jpg', 'A cobbled aisle between stalls of bags, beads and scarves in Greenmarket Square'],
    tours: ['bo-kaap-walk-cape-malay-cooking', 'slavery-heritage-city-walk'],
    next: [4, 7, 8],
    body: `
<p>Greenmarket Square has been a trading space since the 1700s. The stalls go up around eight and the square fills by mid-morning.</p>
<p>What is genuinely worth buying: beadwork, wire art, printed fabric and carved bowls. What is not: anything claiming to be an antique.</p>
<p>Haggling is expected and good-natured. Start around two-thirds of the asking price and settle somewhere in the middle. Cash gets a better price than card.</p>
<p><a href="cape-town-shopping.html">More markets in the city →</a></p>
`, },
  { id: 3, topic: 'nature', date: '02 Sep 2026', slug: 'hermanus-whale-season',
    title: 'Whale season from the cliffs at Hermanus',
    excerpt: 'You do not need a boat. The cliff path does the job, and it costs nothing.',
    card: ['tour_coastal_fynbos.jpg', 'Fynbos growing among dark rocks on the shoreline'],
    seo: 'Whale Watching in Hermanus: When to Go and Where to Stand',
    desc: 'The best months to see whales in Hermanus, where to stand on the cliff path, whether you need a boat, and how to get there from Cape Town.',
    photo: ['bl_hermanus_cliffs.jpg', 'White waves along the rocky cliffs at Hermanus, with mountains behind'],
    tours: ['hermanus-whale-watching'],
    next: [5, 1, 7],
    body: `
<p>Every winter, southern right whales leave the cold Southern Ocean and swim to the Cape to have their young. In Hermanus they come so close to the rocks that you can watch them from a bench, with no boat and no ticket.</p>
<h2>When is the best time to see whales in Hermanus?</h2>
<p><strong>September and October are the best months.</strong> The bay is at its busiest, the calves are growing, and the weather is kinder than in winter. The whole season runs from about June to November:</p>
<ul>
<li><p><strong>June and July:</strong> the first whales arrive. You may see only a few, and you will need a raincoat.</p></li>
<li><p><strong>August:</strong> more whales, and mothers with new calves. It is still cold and often wet.</p></li>
<li><p><strong>September and October:</strong> the peak. Book your room early, above all for a weekend.</p></li>
<li><p><strong>November:</strong> the whales begin to leave. Early in the month is better than late.</p></li>
</ul>
<p>From December to May the southern right whales are away, so don’t plan the trip around them then.</p>
<h2>Where to stand</h2>
<p>The cliff path follows the sea for about 11 kilometres, from the New Harbour in the west to the river mouth near Grotto Beach in the east. You don’t have to walk all of it. These are good places to stop, from west to east:</p>
<ul>
<li><p><strong>Gearing’s Point,</strong> in the middle of town. It is the easiest place to start, with a wide view of the bay.</p></li>
<li><p><strong>The Old Harbour,</strong> just below the shops, where you can look down on the water between coffees.</p></li>
<li><p><strong>Sievers Point and Kwaaiwater,</strong> further along the path, where there are usually fewer people.</p></li>
</ul>
<p>Stay behind the barriers and off the wet rocks, because a big wave can come without warning. On the quieter parts of the path, walk with somebody and keep your valuables out of sight.</p>
<h2>How to spot one</h2>
<p>Choose a calm day if you can. White waves hide everything. Then stop walking, look slowly across the bay, and wait. Look for:</p>
<ul>
<li><p><strong>A puff of mist.</strong> A right whale has two blowholes, so its breath rises in the shape of a V.</p></li>
<li><p><strong>A smooth black back with no fin.</strong> The pale, rough patches on the head are natural. Each whale has its own pattern, and scientists use it to tell them apart.</p></li>
<li><p><strong>A tail held up in the wind.</strong> Southern right whales do this for minutes at a time. It is called sailing.</p></li>
<li><p><strong>A great splash.</strong> That is a breach. Keep watching the same place, because a whale often jumps again.</p></li>
</ul>
<p>Binoculars help, and so do sunglasses that cut the glare. A grown female is about 15 metres long and can weigh more than 40 tonnes.</p>
<h2>Do you need a boat?</h2>
<p>No. On a good day the cliffs are enough, and they are free. A boat brings you closer, and it is a good choice if you have only one day or the whales are far out.</p>
<p>Use only a boat with a whale-watching permit. A permitted boat may go to within 50 metres of a whale, and then the whale decides whether to come nearer. The sea can be rough, so take something for seasickness before you leave.</p>
<h2>Getting there from Cape Town</h2>
<p>Hermanus is about 120 kilometres from the city, a little over an hour and a half by the N2. If you have time, take the coast road through Gordon’s Bay, <a href="out-of-cape-town/overberg.html#pringle-bay">Pringle Bay</a> and <a href="out-of-cape-town/overberg.html#bettys-bay">Betty’s Bay</a> in one direction. It is slower and much more beautiful.</p>
<p>A day trip works. A night is better, because you get a second chance if the wind blows on the first day. Have a look at <a href="out-of-cape-town/overberg.html#stay">places to stay on the Whale Coast</a>. The <a href="events-calendar.html#september">Hermanus Whale Festival</a> is usually held in late September or early October, when the town is lively and very full.</p>
<h2>Why every calf matters</h2>
<p>Whalers called them the “right” whales to hunt, and almost wiped them out. They are protected now. In early September 2025, researchers counted <a href="https://www.capenature.co.za/news/2025/2025-annual-southern-right-whale-aerial-survey" target="_blank" rel="noopener">154 mothers with calves<span class="sr-only"> (opens in a new tab)</span></a> between Hermanus and Witsand.</p>
<p>The mothers don’t eat while they are here. They live on the fat they stored in the south, and researchers have found that they are thinner than they were in the 1980s. So watch quietly, give them room, and take your time.</p>
<p><a href="tours/outside-cape-town.html#hermanus-whale-watching">See the Hermanus whale tour →</a></p>
`, },
  { id: 4, topic: 'shopping', date: '26 Aug 2026', slug: 'what-to-bring-home-from-cape-town',
    title: 'What to actually bring home from Cape Town',
    excerpt: 'Skip the airport shop. Here is what is worth the luggage space.',
    card: ['pg_card_seller.jpg', 'A trader smiling among bright printed clothing'],
    seo: 'What to Buy in Cape Town and Bring Home',
    desc: 'Rooibos, wine and craft: what is worth the luggage space after a trip to Cape Town, and where to buy it for a fair price.',
    photo: ['bl_rooibos.jpg', 'A wooden spoon heaped with loose rooibos tea'],
    tours: ['langa-heritage-tour', 'cape-winelands-day-tour'],
    next: [2, 8, 7],
    body: `
<p>Rooibos tea, bought from a supermarket rather than a gift shop, costs a fraction of the price for the same product.</p>
<p>Wine is the obvious one, and estates will pack it for flying. Constantia and Stellenbosch both ship internationally if you would rather not carry it.</p>
<p>For craft, buy from the maker where you can — the Bay Harbour Market in Hout Bay and the stalls in Langa and Gugulethu put money directly into the neighbourhood rather than a middleman.</p>
<p><a href="township-tours.html">Visit Langa and Gugulethu with a guide →</a></p>
`, },
  { id: 5, topic: 'plan', url: 'plan-your-trip/when-to-visit.html',
    title: 'When to come, month by month',
    excerpt: 'Weather, crowds and prices through the year.',
    card: ['pg_card_camps.jpg', 'Lion’s Head above the beach houses of Camps Bay'], },
  { id: 6, topic: 'plan', url: 'plan-your-trip/safety.html',
    title: 'Staying safe on the mountain and the beach',
    excerpt: 'Sensible habits before you set out.',
    card: ['pg_card_cliff.jpg', 'A view down from the mountain to a white beach and turquoise water'], },
];
module.exports = { TOPICS, ARTICLES };
