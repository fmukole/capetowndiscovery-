// Content for Out of Cape Town (out-of-cape-town.html and the pages in /out-of-cape-town/).
// After a change run, from the site folder:  node .claude/out-of-town/build.js
// town: [name, interests, short line for the directory, longer text for the region page, search words, photo (existing file) , alt]
// lists: [name, text, town or '', [link label, address] or nothing]
const R = [
{ key: 'cape-peninsula', name: 'Cape Peninsula & False Bay', short: 'Cape Peninsula', old: 'peninsula', tint: 'var(--tint-sea)', color: '#0060c0',
  line: 'Penguins, harbours and Cape Point',
  card: 'Fishing harbours, tidal pools and penguins, on the way to the cliffs at Cape Point.',
  intro: 'The mountain runs south from the city for about 60 kilometres and ends in the cliffs at Cape Point. The villages along it make the easiest day out from Cape Town.',
  lead: 'Go down the False Bay side, where the water is warmer, and come home along the Atlantic. Most visitors do the loop in a day. It is better in two.',
  best: 'All year. Whales pass through False Bay from about August to November.',
  towns: [
    ['Hout Bay', 'beaches food markets family scenic wildlife', 'A working harbour, a wide beach and boats to the seals.', 'A fishing village in a bowl of mountains. Walk the beach, eat at the harbour, and take a short boat trip out to the seals on Duiker Island.', 'harbour seal island fish'],
    ['Noordhoek', 'beaches adventure food scenic', 'A long, wild beach where people ride horses.', 'Miles of white sand and very few people. The village has restaurants around a green, and stables that take riders along the beach.', 'horse riding chapmans peak'],
    ['Kommetjie', 'beaches adventure landmarks', 'Surf, a boardwalk and a tall white lighthouse.', 'A laid-back surfing village. Walk the boardwalk to the Slangkop lighthouse, and stay for the sunset.', 'surfing slangkop lighthouse'],
    ['Fish Hoek', 'beaches family heritage', 'A sheltered family beach and an easy path by the sea.', 'A quiet seaside town with one of the safest swimming beaches on this coast. The Jager’s Walk path follows the rocks south.', 'swimming jagers walk'],
    ['Kalk Bay', 'food markets arts beaches', 'Fishing boats, fish and chips, and antique shops.', 'Boats still land their catch here. Spend a morning between the harbour and the book, art and antique shops on the main road.', 'harbour seafood antiques books'],
    ['St James', 'beaches family scenic', 'Bright bathing boxes beside a tidal pool.', 'A tiny stop between Muizenberg and Kalk Bay, known for its painted bathing boxes. The tidal pool is good for small children.', 'tidal pool bathing boxes'],
    ['Simon’s Town', 'heritage family landmarks food', 'A navy town with a well-kept old main street.', 'Home of the South African Navy. The main street is lined with old buildings, and boat trips leave from the jetty.', 'navy naval museum simonstown boat'],
    ['Boulders Beach', 'wildlife beaches family landmarks', 'Boardwalks through a colony of African penguins.', 'Granite boulders shelter a small beach and a colony of African penguins. Wooden walkways take you close without disturbing them.', 'penguins'],
    ['Cape Point', 'landmarks wildlife scenic heritage adventure', 'High cliffs, two lighthouses and wide fynbos.', 'The end of the peninsula, inside Table Mountain National Park. Walk up to the old lighthouse or take the funicular, and allow half a day.', 'good hope lighthouse hiking']],
  lists: {
    attractions: [
      ['Cape of Good Hope', 'The rocky beach below Cape Point, with the famous sign. This is the most south-western point of Africa, not the most southern.', 'Cape Point', ['More on Cape Point', 'cape-town-attractions.html#cape-point']],
      ['Boulders penguin colony', 'African penguins on the sand, seen from a boardwalk. There is an entry fee.', 'Boulders Beach', ['Penguin tour', 'tours/around-cape-town.html#boulders-beach-penguins']],
      ['Chapman’s Peak Drive', 'A toll road cut into the cliff between Hout Bay and Noordhoek. It closes in bad weather, so check first.', 'Hout Bay', ['Read about the drive', 'blog/driving-chapmans-peak.html']],
      ['Slangkop Lighthouse', 'A white cast-iron lighthouse on the shore at Kommetjie.', 'Kommetjie'],
      ['Just Nuisance statue', 'The Great Dane who was enlisted in the Royal Navy in the Second World War. He sits on Jubilee Square.', 'Simon’s Town']],
    activities: [
      ['Boat trip to the seals', 'A short trip from Hout Bay harbour to the seal colony at Duiker Island.', 'Hout Bay', ['Chapman’s Peak and Hout Bay tour', 'tours/around-cape-town.html#chapmans-peak-hout-bay']],
      ['Riding on the beach', 'Stables at Noordhoek take riders out along the sand.', 'Noordhoek'],
      ['Surfing', 'Long Beach at Kommetjie is for surfers with experience. Beginners do better at Muizenberg.', 'Kommetjie'],
      ['Tidal pools', 'Swim behind a wall at St James or Dalebrook, safe from the waves.', 'St James'],
      ['Sea kayaking', 'Paddle from Simon’s Town along the coast towards the penguins.', 'Simon’s Town']],
    food: [
      ['Fish and chips at the harbour', 'Kalk Bay is the classic place for it. Watch your lunch, because the gulls will.', 'Kalk Bay'],
      ['Hout Bay harbour', 'Seafood by the boats, from paper parcels to sit-down plates.', 'Hout Bay'],
      ['Noordhoek village', 'Restaurants and a bakery around a green, handy for families.', 'Noordhoek'],
      ['Simon’s Town waterfront', 'Tables above the yachts, good for a break on the way back from Cape Point.', 'Simon’s Town']],
    nature: [
      ['The Cape Point reserve', 'Bontebok, eland and ostriches live in the fynbos. Keep food out of sight, because the baboons will take it.', 'Cape Point'],
      ['Silvermine', 'A reservoir, a boardwalk and easy mountain paths above False Bay.', '', ['Nature in the city', 'cape-town-outdoors.html#silvermine']],
      ['Whales in False Bay', 'Southern right whales come in from about August to November. Look from the coast road.', 'Simon’s Town'],
      ['Elsie’s Peak', 'A short climb above Fish Hoek, with a view over the whole bay.', 'Fish Hoek']],
    history: [
      ['South African Naval Museum', 'Ships’ models, a submarine control room and stories from the dockyard.', 'Simon’s Town', ['Museums in Cape Town', 'cape-town-culture.html#naval-museum']],
      ['Simon’s Town Museum', 'The town’s history, including the families who were forced to leave under apartheid.', 'Simon’s Town'],
      ['Peers Cave', 'A rock shelter above Fish Hoek where people lived thousands of years ago.', 'Fish Hoek'],
      ['East Fort', 'Old stone ruins and cannons beside the road out of Hout Bay.', 'Hout Bay']],
    markets: [
      ['Bay Harbour Market', 'Food, crafts and live music in an old fish factory.', 'Hout Bay', ['Market details', 'cape-town-shopping.html#bay-harbour-market']],
      ['Kalk Bay main road', 'Antiques, second-hand books, art and clothes.', 'Kalk Bay', ['Shopping in Kalk Bay', 'cape-town-shopping.html#kalk-bay-main-road']]] },
  tours: [['Cape Peninsula Full Day', 'tours/outside-cape-town.html#cape-peninsula-full-day'], ['Boulders Beach Penguins', 'tours/around-cape-town.html#boulders-beach-penguins'], ['Chapman’s Peak & Hout Bay', 'tours/around-cape-town.html#chapmans-peak-hout-bay']],
  trips: ['trip-peninsula'], related: ['helderberg-elgin', 'cape-winelands', 'west-coast'] },

{ key: 'cape-winelands', name: 'Cape Winelands', short: 'Cape Winelands', old: 'winelands', tint: 'var(--tint-sand)', color: '#a01c4a',
  line: 'Vineyards, old towns and long lunches',
  card: 'Old towns, white gabled farmhouses and vineyards below the mountains, under an hour from the city.',
  intro: 'Old towns, white gabled farmhouses and mountains on every side. It is close enough for lunch and pretty enough for a weekend.',
  lead: 'Stellenbosch, Franschhoek, Paarl and Wellington sit close together, with short and beautiful roads between them. Robertson is over the mountains, for those with more time.',
  best: 'February to April for the harvest and warm evenings. Winter is for fires and red wine.',
  towns: [
    ['Stellenbosch', 'wine food heritage arts markets landmarks family', 'Oak-lined streets, students and wine farms all around.', 'Founded in 1679 and still full of students. Walk the oak-lined streets and old Cape Dutch buildings, then pick a wine farm: there are plenty within a few minutes of town.', 'wine tasting vineyards'],
    ['Franschhoek', 'wine food heritage arts markets scenic festivals', 'A small valley with a big name for food.', 'French Huguenot families settled this valley in the late 1600s. Today people come for the restaurants, and for the wine tram that runs between the estates.', 'wine restaurants huguenot tram'],
    ['Paarl', 'wine adventure heritage landmarks scenic', 'Huge granite domes above a long main street.', 'The town takes its name from the granite domes above it, which shine like pearls after rain. Walk up the rock, or visit the language monument on the slope.', 'rock language monument'],
    ['Wellington', 'wine adventure scenic', 'A quiet farming town at the foot of an old pass.', 'A quiet town known for its vine nurseries. Bainskloof Pass, a narrow and winding mountain road from the 1850s, starts just outside it.', 'bainskloof pass vines', 'bct_wellington.jpg', 'Borcherd’s Bridge on Bainskloof Pass near Wellington'],
    ['Robertson', 'wine family wildlife festivals', 'River cruises and family-run cellars.', 'Further inland, in the Breede River valley. Expect family-run cellars, river cruises and fewer people than Stellenbosch or Franschhoek.', 'breede river cruise']],
  lists: {
    attractions: [
      ['Dorp Street', 'One of the longest rows of old buildings in the country, best seen on foot.', 'Stellenbosch'],
      ['Franschhoek Wine Tram', 'Hop on and off between the estates, with nobody having to drive.', 'Franschhoek'],
      ['Huguenot Monument', 'Three tall arches for the French families who arrived from 1688. The museum is next door.', 'Franschhoek'],
      ['Afrikaans Language Monument', 'A striking concrete monument on the slope of Paarl Mountain, with a wide view.', 'Paarl']],
    activities: [
      ['Wine tasting', 'Most estates welcome visitors, but booking is wise at weekends. Agree on a driver first.', 'Stellenbosch', ['Wine and vine walk', 'tours/outside-cape-town.html#stellenbosch-wine-vine-walk']],
      ['Climbing Paarl Rock', 'A walk up the smooth granite, with chains to hold on the steep part.', 'Paarl'],
      ['Walking and mountain biking', 'Trails in the Jonkershoek valley, just outside Stellenbosch. You need a permit.', 'Stellenbosch'],
      ['A cruise on the Breede River', 'Slow boats, a picnic and plenty of birds.', 'Robertson']],
    food: [
      ['Franschhoek’s restaurants', 'Many good kitchens on one main street. The well-known ones fill up weeks ahead.', 'Franschhoek'],
      ['Pavement cafés', 'Church Street in Stellenbosch is made for long coffees.', 'Stellenbosch'],
      ['Picnics on a wine farm', 'Many estates pack a basket for you. Order the day before.', '']],
    nature: [
      ['Jonkershoek Nature Reserve', 'Waterfalls and steep mountain paths at the end of the valley.', 'Stellenbosch'],
      ['Mont Rochelle Nature Reserve', 'High paths above the Franschhoek Pass, with a view of the whole valley.', 'Franschhoek'],
      ['Paarl Mountain Nature Reserve', 'Granite domes, proteas and picnic places.', 'Paarl'],
      ['The university’s botanical garden', 'A small, shady garden in the middle of Stellenbosch.', 'Stellenbosch']],
    history: [
      ['Stellenbosch Village Museum', 'Four houses from four periods, furnished the way they once were.', 'Stellenbosch'],
      ['Where Nelson Mandela walked free', 'He left the prison between Paarl and Franschhoek on 11 February 1990. His statue stands at the gate.', 'Paarl'],
      ['Pniel', 'A village founded in 1843 as a mission for people freed from slavery. It is on the road from Stellenbosch to Franschhoek.', 'Stellenbosch']],
    markets: [
      ['Franschhoek village market', 'Local food and crafts under the oaks on the main road, on Saturdays.', 'Franschhoek'],
      ['Galleries and studios', 'Art galleries line the main streets of Franschhoek and Stellenbosch.', 'Franschhoek']] },
  tours: [['Cape Winelands Day Tour', 'tours/outside-cape-town.html#cape-winelands-day-tour'], ['Stellenbosch Wine & Vine Walk', 'tours/outside-cape-town.html#stellenbosch-wine-vine-walk']],
  trips: ['trip-winelands'], related: ['helderberg-elgin', 'mountain-escapes', 'overberg'] },

{ key: 'helderberg-elgin', name: 'Helderberg & Elgin', short: 'Helderberg & Elgin', old: 'helderberg', tint: 'var(--tint-sea)', color: '#2f7a3b',
  line: 'Warm beaches and apple country',
  card: 'Swim in False Bay in the morning, then drive over the pass into apple country.',
  intro: 'A long beach on one side of the mountain and orchards on the other. Many visitors drive straight through. Stop instead.',
  lead: 'Somerset West, Strand and Gordon’s Bay share the eastern corner of False Bay. Sir Lowry’s Pass climbs over the mountain behind them, into the cooler Elgin valley.',
  best: 'Summer for the beach. Autumn for apples, and late October for open gardens.',
  towns: [
    ['Somerset West', 'wine food heritage family', 'Wine farms and gardens below the Helderberg.', 'A large, leafy town below the Helderberg mountain, with historic wine farms, good gardens and easy walks.', 'vergelegen helderberg wine'],
    ['Strand', 'beaches family', 'A long, flat beach with gentle water.', 'Kilometres of flat white sand and shallow water, warmer than the Atlantic side. Good for children and early walks.', 'swimming beach'],
    ['Gordon’s Bay', 'beaches food scenic adventure', 'A small harbour under steep mountains.', 'A harbour town tucked under the mountains, with sheltered Bikini Beach. Clarence Drive starts here.', 'clarence drive harbour bikini beach'],
    ['Grabouw', 'adventure food family wine', 'Forest trails, farm stalls and orchards.', 'The main town of the valley. People come to ride and walk in the forests, and to fill the car at the farm stalls.', 'mountain biking zipline farm stall'],
    ['Elgin', 'wine food markets family arts', 'Apple farms, cool-climate wine and cider.', 'An old railway stop among orchards, growing apples, pears and cool-climate wines. Many farms open to visitors.', 'apples cider railway market']],
  lists: {
    attractions: [
      ['Vergelegen', 'An estate from 1700, with camphor trees more than 300 years old and beautiful gardens.', 'Somerset West'],
      ['Sir Lowry’s Pass viewpoint', 'Pull over at the top and look back over the whole of False Bay.', 'Somerset West'],
      ['Clarence Drive', 'The R44 from Gordon’s Bay to Rooi-Els runs just above the sea. Many people think it beats Chapman’s Peak.', 'Gordon’s Bay'],
      ['Bikini Beach', 'A small beach beside the harbour, out of the wind.', 'Gordon’s Bay']],
    activities: [
      ['Mountain biking', 'Well-made trails through forest and farmland around Grabouw.', 'Grabouw'],
      ['Zip lines in the mountains', 'Slide from platform to platform above the Hottentots Holland reserve. Book ahead.', 'Grabouw'],
      ['Swimming and paddling', 'The sea at Strand is shallow and usually calm in the morning.', 'Strand'],
      ['Sailing and fishing trips', 'Boats go out from the harbour at Gordon’s Bay.', 'Gordon’s Bay']],
    food: [
      ['Farm stalls on the N2', 'Pies, apple juice, bread and jam. Leave room in the car.', 'Grabouw'],
      ['Cool-climate wine', 'The Elgin valley is known for sauvignon blanc, chardonnay and pinot noir.', 'Elgin'],
      ['Cider', 'Several farms press their own apples and pour tastings.', 'Elgin'],
      ['Beach Road, Gordon’s Bay', 'Fish, pizza and sundowners across from the sand.', 'Gordon’s Bay']],
    nature: [
      ['Helderberg Nature Reserve', 'Lawns, proteas and paths for every level, right above the town.', 'Somerset West'],
      ['Hottentots Holland Nature Reserve', 'Mountain hikes and river gorges. You need a permit.', 'Grabouw'],
      ['Kogelberg Biosphere Reserve', 'South Africa’s first biosphere reserve, and one of the richest places for fynbos.', 'Gordon’s Bay']],
    history: [
      ['The Gantouw Pass', 'Wagon wheels cut these tracks into the rock before Sir Lowry’s Pass was built. It is a national monument.', 'Somerset West'],
      ['Kramat of Sheikh Yusuf', 'The shrine at Macassar, near Strand, of a scholar exiled here in 1694. He helped to found Islam at the Cape.', 'Strand'],
      ['The GB on the mountain', 'The big white letters and anchor above Gordon’s Bay belong to the naval college below.', 'Gordon’s Bay']],
    markets: [
      ['Elgin Railway Market', 'Food, crafts and music in a big old warehouse by the station. Opening days vary, so check before you go.', 'Elgin'],
      ['Farm shops', 'Buy fruit, cider and preserves where they are made.', 'Elgin']] },
  tours: [], trips: ['trip-elgin'], related: ['overberg', 'cape-winelands', 'cape-peninsula'] },

{ key: 'overberg', name: 'Overberg & Whale Coast', short: 'Overberg', old: 'overberg', tint: 'var(--tint-sea)', color: '#00707a',
  line: 'Whales, penguins and Africa’s southern tip',
  card: 'Whales below the cliffs, a second penguin colony and the southern tip of Africa.',
  intro: 'Whales in winter and spring, old fishing harbours, and the point where the African continent ends.',
  lead: 'Take the coast road through Pringle Bay and Betty’s Bay to Hermanus. After Gansbaai the land turns flat and quiet, all the way to Cape Agulhas.',
  best: 'June to November for whales, with September the busiest month.',
  towns: [
    ['Pringle Bay', 'beaches scenic adventure', 'A quiet village below a rocky peak.', 'Holiday houses, a sheltered beach and the peak of Hangklip behind. There is little to do here, and that is the point.', 'hangklip beach'],
    ['Betty’s Bay', 'wildlife scenic family adventure', 'Penguins and a garden with waterfalls.', 'A long, low village between the mountain and the sea. It has a penguin colony at Stony Point and a botanical garden.', 'penguins stony point harold porter'],
    ['Kleinmond', 'beaches adventure food', 'A lagoon, a small harbour and mountain paths.', 'A relaxed coastal town beside a lagoon and wetland, with craft shops and restaurants on the old harbour road.', 'lagoon palmiet kogelberg'],
    ['Hermanus', 'wildlife wine food markets arts family festivals landmarks', 'Whales from the cliff path, and wine behind the town.', 'Southern right whales come close enough to watch from the cliff path, roughly from June to November. The Hemel-en-Aarde valley behind the town grows wine.', 'whales whale watching'],
    ['Stanford', 'food wine arts wildlife heritage markets', 'A village of old cottages on a slow river.', 'Restored cottages on the Klein River, with slow boat trips, birds and good places to eat.', 'river village birding', 'bct_stanford.jpg', 'A shady street in Stanford'],
    ['Gansbaai', 'wildlife adventure heritage', 'The base for shark cage diving and marine trips.', 'The base for shark cage diving and for boat trips towards Dyer Island. The Danger Point lighthouse stands near where HMS Birkenhead was wrecked in 1852.', 'shark cage diving marine'],
    ['Arniston', 'heritage beaches scenic', 'Thatched fishermen’s cottages and a huge sea cave.', 'Also called Waenhuiskrans, after its huge sea cave, which you can only reach at low tide. The thatched fishermen’s cottages at Kassiesbaai are still lived in.', 'waenhuiskrans cave kassiesbaai'],
    ['Struisbaai', 'beaches wildlife family', 'Stingrays in the harbour and miles of white sand.', 'A very long white beach, and a small harbour where stingrays often swim in the shallows.', 'stingrays harbour', 'bct_struisbaai.jpg', 'People fishing from the harbour wall at Struisbaai'],
    ['Cape Agulhas', 'landmarks scenic heritage', 'The southernmost point of Africa.', 'The southernmost point of Africa, and the official meeting place of the Indian and Atlantic Oceans. Visit the lighthouse, then walk to the marker.', 'southernmost tip lighthouse', 'bct_cape_agulhas.jpg', 'The red and white lighthouse at Cape Agulhas'],
    ['Swellendam', 'heritage wildlife landmarks', 'An old town below the Langeberg mountains.', 'One of the oldest towns in the country. See the old Drostdy, now a museum, and the Bontebok National Park outside town.', 'drostdy museum bontebok', 'bct_swellendam.jpg', 'The thatched old Drostdy at Swellendam']],
  lists: {
    attractions: [
      ['Hermanus Cliff Path', 'Follow the edge of the sea for as long as you like, with benches for watching whales.', 'Hermanus', ['Read the story', 'blog/hermanus-whale-season.html']],
      ['Stony Point penguins', 'A boardwalk through a colony of African penguins. There is an entry fee.', 'Betty’s Bay'],
      ['Cape Agulhas marker', 'Stand with one foot on each side of the line between two oceans.', 'Cape Agulhas'],
      ['Danger Point Lighthouse', 'On the headland where the Birkenhead went down.', 'Gansbaai']],
    activities: [
      ['Whale watching', 'Free from the cliffs, or closer by licensed boat.', 'Hermanus', ['Whale watching tour', 'tours/outside-cape-town.html#hermanus-whale-watching']],
      ['Shark cage diving', 'Boats leave from Kleinbaai, near Gansbaai. Trips depend on the weather and on the sharks.', 'Gansbaai'],
      ['A boat on the Klein River', 'Two quiet hours between the reeds.', 'Stanford'],
      ['Hiking in the Kogelberg', 'Day walks along the Palmiet River. You need a permit.', 'Kleinmond']],
    food: [
      ['Wine in Hemel-en-Aarde', 'The valley behind Hermanus is known for pinot noir and chardonnay.', 'Hermanus'],
      ['Seafood by the harbour', 'Eat fish near where it was landed, in Hermanus, Kleinmond or Struisbaai.', 'Hermanus'],
      ['Stanford’s small kitchens', 'A tiny village with more good food than you would expect.', 'Stanford']],
    nature: [
      ['Harold Porter Botanical Garden', 'Fynbos, streams and waterfalls below the mountain.', 'Betty’s Bay'],
      ['Fernkloof Nature Reserve', 'Paths through the flowers on the mountain above Hermanus.', 'Hermanus'],
      ['Walker Bay Nature Reserve', 'A wild beach, sea caves and whales offshore.', 'Gansbaai'],
      ['De Hoop Nature Reserve', 'White dunes and one of the best places in the world to see whales from land.', 'Arniston'],
      ['Bontebok National Park', 'A small park that helped to save the bontebok.', 'Swellendam']],
    history: [
      ['Old Harbour, Hermanus', 'Restored fishing boats and a small museum below the town.', 'Hermanus'],
      ['Klipgat Cave', 'People lived in this sea cave tens of thousands of years ago.', 'Gansbaai'],
      ['Genadendal', 'The oldest mission village in South Africa, founded in 1738, inland near Greyton.', ''],
      ['The Drostdy', 'The magistrate’s house of 1747, now the heart of the museum.', 'Swellendam']],
    markets: [
      ['Hermanus Country Market', 'Food, crafts and flowers, on Saturday mornings.', 'Hermanus'],
      ['Stanford’s village market', 'Small, local and friendly. Market days change with the season, so ask before you go.', 'Stanford'],
      ['Galleries in Hermanus', 'Many of them within a few streets of each other.', 'Hermanus']] },
  tours: [['Hermanus Whale Watching', 'tours/outside-cape-town.html#hermanus-whale-watching']],
  trips: ['trip-overberg'], related: ['helderberg-elgin', 'garden-route', 'cape-winelands'] },

{ key: 'west-coast', name: 'West Coast & Swartland', short: 'West Coast', old: 'west-coast', tint: 'var(--tint-sand)', color: '#8a5a00',
  line: 'White villages, seafood and spring flowers',
  card: 'Whitewashed villages, a turquoise lagoon and, for a few weeks in spring, fields of flowers.',
  intro: 'Wide beaches, cold Atlantic water and small fishing villages. For a few weeks in spring, the veld fills with flowers.',
  lead: 'The R27 runs north from the city beside the sea. Everything is slower up here, and the light is different.',
  best: 'August and September for flowers. Summer for wind and kitesurfing.',
  towns: [
    ['Bloubergstrand', 'beaches adventure scenic', 'The postcard view of Table Mountain.', 'On the northern edge of the city, and the natural first stop. This is where the postcard view of Table Mountain across the bay comes from.', 'kitesurfing table mountain view', 'bct_bloubergstrand.jpg', 'Waves on the beach with Table Mountain across the bay'],
    ['Melkbosstrand', 'beaches family food', 'An open beach made for long walks.', 'A relaxed seaside town with a long, open beach for walking. The water is cold all year.', 'beach', 'bct_melkbosstrand.jpg', 'People on the white beach at Melkbosstrand'],
    ['Yzerfontein', 'beaches wildlife heritage scenic', 'A small harbour beside a 16-mile beach.', 'A small harbour town at the southern end of Sixteen Mile Beach, which runs north into the national park.', 'sixteen mile beach harbour san khwa ttu'],
    ['Darling', 'arts wildlife wine food festivals', 'Flowers, wine and a taste for theatre.', 'A country town with a creative streak. In spring the fields around it are some of the easiest places to see wildflowers.', 'wildflowers wine beer museum'],
    ['Langebaan', 'beaches adventure family food', 'A calm lagoon, and wind for kitesurfers.', 'The town sits on a shallow lagoon, calmer and warmer than the open sea. Summer wind makes it one of the best-known kitesurfing spots in the country.', 'kitesurfing lagoon sailing'],
    ['West Coast National Park', 'wildlife beaches adventure scenic family', 'Spring flowers, bird hides and quiet beaches.', 'Wraps around Langebaan Lagoon, with bird hides and quiet beaches. The Postberg section normally opens only in August and September, for the wildflowers.', 'postberg flowers birding'],
    ['Saldanha Bay', 'food wildlife', 'A working harbour known for mussels.', 'A large natural harbour that still works for its living, with fishing boats, mussel farming and a navy base.', 'harbour mussels oysters', 'bct_saldanha_bay.jpg', 'Fishing trawlers in Saldanha Bay harbour'],
    ['Paternoster', 'food beaches arts scenic landmarks', 'White cottages, boats on the sand and seafood.', 'Whitewashed cottages, fishing boats on the sand and a strong name for seafood. The Cape Columbine reserve and lighthouse are just down the road.', 'seafood fishing village columbine']],
  lists: {
    attractions: [
      ['Postberg flower reserve', 'Flowers down to the sea, inside the national park. In 2026 it opened from 1 August to 30 September.', 'West Coast National Park', ['Guided flower tour', 'tours/outside-cape-town.html#west-coast-national-park-flowers']],
      ['Cape Columbine Lighthouse', 'A square white tower on the rocks south of Paternoster.', 'Paternoster'],
      ['Sixteen Mile Beach', 'One of the longest beaches in the country, and often empty.', 'Yzerfontein'],
      ['West Coast Fossil Park', 'See the bones of animals that lived here five million years ago. Closed on Mondays; phone ahead.', 'Langebaan']],
    activities: [
      ['Kitesurfing', 'Flat water and steady summer wind, with schools for beginners.', 'Langebaan'],
      ['Birdwatching from the hides', 'Thousands of wading birds fly in from the north every summer.', 'West Coast National Park'],
      ['Flower drives', 'Go between about 10:00 and 15:00 on a sunny day. The flowers close when it is dull.', 'Darling'],
      ['Kayaking', 'Paddle along the bay at Paternoster on a calm morning.', 'Paternoster']],
    food: [
      ['Paternoster seafood', 'Mussels, snoek and, in season, West Coast rock lobster.', 'Paternoster'],
      ['Eating on the beach', 'Long open-air seafood lunches, cooked over coals, are a tradition here.', 'Langebaan'],
      ['Mussels and oysters', 'They are farmed in Saldanha Bay, so they do not travel far.', 'Saldanha Bay'],
      ['Swartland wine', 'Bold wines from the wheat country around Darling and the Riebeek Valley.', 'Darling']],
    nature: [
      ['Langebaan Lagoon', 'A protected wetland with turquoise shallows and sandy bays.', 'West Coast National Park'],
      ['Tienie Versfeld Reserve', 'A small field near Darling that fills with flowers in spring.', 'Darling'],
      ['Cape Columbine Nature Reserve', 'Rocky bays, flowers and simple camping by the sea.', 'Paternoster']],
    history: [
      ['!Khwa ttu', 'A San heritage centre where San guides tell their own story. It is on the R27 near Yzerfontein.', 'Yzerfontein'],
      ['Eve’s footprints', 'Human footprints about 117,000 years old were found beside the lagoon. They are now kept in Cape Town.', 'Langebaan'],
      ['Darling Museum', 'Local life, and the story of the butter that made the town’s name.', 'Darling']],
    markets: [
      ['Paternoster’s small shops', 'Galleries, ceramics and padstal jams between the cottages.', 'Paternoster'],
      ['Riebeek-Kasteel', 'A village square with galleries, olives and wine, inland from Darling.', 'Darling']] },
  tours: [['West Coast National Park & Flowers', 'tours/outside-cape-town.html#west-coast-national-park-flowers']],
  trips: ['trip-west-coast'], related: ['mountain-escapes', 'cape-winelands', 'cape-peninsula'] },

{ key: 'mountain-escapes', name: 'Mountain & Inland Escapes', short: 'Mountain Escapes', old: 'mountain', tint: 'var(--tint-sand)', color: '#b0451a',
  line: 'Red rock, ancient art and dark skies',
  card: 'Red sandstone, rock art thousands of years old and some of the darkest skies near Cape Town.',
  intro: 'North of the city the land rises and turns red. Come for the silence, the rock art and more stars than you have ever seen.',
  lead: 'The Cederberg is the wild heart of it. Citrusdal and Clanwilliam lie along the N7 beside it. Tulbagh and Ceres are closer to the city, and gentler.',
  best: 'April to October. Summer days in the Cederberg are very hot. Ceres often has snow on its peaks in winter.',
  notice: ['Check before you go to the Cederberg', 'Fires and floods damaged roads and trails in 2026, and parts of the wilderness area were closed. CapeNature publishes what is open.', 'See the CapeNature update', 'https://www.capenature.co.za/reserves/cederberg-wilderness-area'],
  towns: [
    ['Cederberg', 'adventure heritage wildlife scenic landmarks', 'Red rock arches, rock art and dark skies.', 'A wilderness of orange sandstone, twisted by wind and rain into arches and towers. Stay at least two nights: the roads are slow and the evenings are the best part.', 'hiking wolfberg stars rock art'],
    ['Citrusdal', 'food family scenic', 'Orange groves beside the Olifants River.', 'Orange groves in a warm valley. In spring the whole town smells of blossom, and there is a hot spring nearby.', 'oranges hot spring'],
    ['Clanwilliam', 'heritage food wildlife adventure festivals', 'The home of rooibos, and a big dam for swimming.', 'One of the oldest towns in the country, and the centre of the rooibos trade. It is also the best base for rock art and spring flowers.', 'rooibos dam flowers rock art'],
    ['Wupperthal', 'heritage arts scenic', 'A mission village at the end of a mountain road.', 'A village of white cottages founded by missionaries in 1830, known for handmade shoes and rooibos. A fire in 2018 destroyed many homes, and visitors help it to rebuild.', 'mission shoes rooibos'],
    ['Tulbagh', 'heritage wine food family', 'A whole street of restored Cape Dutch houses.', 'A green valley ringed by mountains. An earthquake struck in 1969, and the town rebuilt Church Street house by house.', 'church street earthquake wine'],
    ['Ceres', 'adventure food family scenic', 'Fruit farms, cherries and winter snow.', 'Fruit farms on a high plain, reached over Michell’s Pass. Pick cherries in early summer, and look for snow on the peaks in winter.', 'fruit cherries snow zipline']],
  lists: {
    attractions: [
      ['Wolfberg Arch and Cracks', 'A great stone arch, reached through deep cracks in the cliff. A hard day’s hike, and you need a permit.', 'Cederberg'],
      ['Maltese Cross', 'A 20-metre pillar of rock, standing alone. An easier hike, also with a permit.', 'Cederberg'],
      ['Stadsaal Caves', 'Rock shelters like a ruined city, with paintings of elephants close by.', 'Cederberg'],
      ['Church Street', 'More than 30 listed houses in one short street.', 'Tulbagh']],
    activities: [
      ['Hiking', 'Marked trails from an hour to several days. In the wilderness area you must be at least three adults.', 'Cederberg'],
      ['Stargazing', 'There are almost no lights for miles. Go near a new moon.', 'Cederberg'],
      ['Cherry picking', 'Farms open for a few weeks from about November, depending on the crop.', 'Ceres'],
      ['Swimming', 'Rock pools in the mountains, or the big dam at Clanwilliam.', 'Clanwilliam']],
    food: [
      ['Rooibos tasting', 'This tea grows wild only in these mountains. Taste it where it is farmed.', 'Clanwilliam'],
      ['Oranges from the farm', 'Farm stalls along the N7 sell them by the bag in winter.', 'Citrusdal'],
      ['Tulbagh wine', 'Small cellars, many known for sparkling wine.', 'Tulbagh']],
    nature: [
      ['Cederberg Wilderness Area', 'Home to leopards and to the rare Clanwilliam cedar, which gave the mountains their name.', 'Cederberg'],
      ['Biedouw Valley', 'One of the finest flower displays in the country, for a few weeks from August.', 'Clanwilliam'],
      ['Groot Winterhoek', 'High, wild mountains with deep river pools, for fit hikers. You need a permit.', 'Tulbagh']],
    history: [
      ['San rock art', 'The San painted here for thousands of years. Never touch or wet the paintings.', 'Cederberg'],
      ['Sevilla Rock Art Trail', 'Several painted sites along an easy river walk, on a private farm near Clanwilliam. Phone ahead for a permit.', 'Clanwilliam'],
      ['The old church', 'Tulbagh’s first church was finished in 1743, and is now a museum.', 'Tulbagh'],
      ['Michell’s Pass', 'Built by Andrew Bain in 1848, and still the road to Ceres.', 'Ceres']],
    markets: [
      ['Handmade leather shoes', 'Wupperthal has made sturdy veldskoene for generations.', 'Wupperthal'],
      ['Rooibos and honey', 'Buy both in Clanwilliam, from the people who produce them.', 'Clanwilliam']] },
  tours: [], trips: ['trip-cederberg'], related: ['west-coast', 'cape-winelands', 'karoo'] },

{ key: 'garden-route', name: 'Garden Route', short: 'Garden Route', old: 'garden-route', far: true, tint: 'var(--tint-sea)', color: '#3b7a1f',
  line: 'Forest, lagoons and the Indian Ocean',
  card: 'Forest on one side of the road and the Indian Ocean on the other. Give it at least five days.',
  intro: 'Forest on one side of the road and the Indian Ocean on the other. Give it at least five days.',
  lead: 'The N2 reaches the sea at Mossel Bay and stays near it all the way to Tsitsikamma. Many people drive one way and fly back from George.',
  best: 'All year. December and January are the busiest, and September to November is quieter.',
  head: ['bct_tsitsikamma.jpg', 'The suspension bridge at the Storms River Mouth in Tsitsikamma'],
  towns: [
    ['Mossel Bay', 'heritage adventure beaches family', 'Where Dias landed, with a trail along the cliffs.', 'Bartolomeu Dias landed here in 1488, and the Dias Museum tells the story. The St Blaize trail follows the cliffs west of the town.', 'dias museum st blaize hike', 'bct_mossel_bay.jpg', 'The coast at Pinnacle Point, Mossel Bay'],
    ['George', 'scenic adventure', 'The airport town, below the Outeniqua mountains.', 'The largest town on the route and the one with the airport, so many trips start here. The Outeniqua Pass climbs out of town towards the Karoo.', 'airport outeniqua', 'bct_george.jpg', 'George seen from the Outeniqua Pass'],
    ['Wilderness', 'adventure beaches wildlife family', 'Lakes, a river and a long beach.', 'Lakes, a river and a long beach around one small village. Good for canoeing, forest walks and paragliding.', 'canoeing paragliding lakes birding', 'bct_wilderness.jpg', 'Waves rolling onto the beach at Wilderness'],
    ['Sedgefield', 'markets food family beaches', 'A slow town with a famous Saturday market.', 'A slow-paced town between the lakes and the sea, well known for its Saturday market.', 'market lakes', 'bct_sedgefield.jpg', 'The lagoon at Sedgefield'],
    ['Knysna', 'food scenic adventure landmarks festivals', 'A lagoon, two great cliffs and oysters.', 'A lagoon town guarded by two sandstone cliffs, the Knysna Heads. Take a boat out, eat oysters and leave time for the forest.', 'oysters heads lagoon forest', 'bct_knysna.jpg', 'The Knysna Heads at the mouth of the lagoon'],
    ['Plettenberg Bay', 'beaches adventure wildlife family', 'Wide beaches and the Robberg hike.', 'Wide beaches, and the Robberg peninsula with its circular coastal hike and seal colony.', 'plett robberg hiking', 'bct_plettenberg.jpg', 'Light breaking through cloud over Plettenberg Bay beach'],
    ['Nature’s Valley', 'beaches adventure wildlife', 'A tiny village where the forest meets the beach.', 'A tiny village where forest meets the beach. The five-day Otter Trail ends here.', 'otter trail hiking'],
    ['Tsitsikamma', 'adventure landmarks scenic family', 'Suspension bridges and a famous bungee jump.', 'Just over the border in the Eastern Cape. Walk the suspension bridge at the Storms River Mouth. The Bloukrans Bridge bungee jump is nearby.', 'storms river bungee bloukrans', 'tour_bloukrans_bungee.jpg', 'A bungee jumper leaping from the Bloukrans Bridge']],
  lists: {}, tours: [['Garden Route, 5 Days', 'tours/outside-cape-town.html#garden-route-5-days']], trips: ['trip-garden-route'], related: ['karoo', 'overberg', 'cape-winelands'] },

{ key: 'karoo', name: 'Karoo & Route 62', short: 'Karoo', old: 'karoo', far: true, tint: 'var(--tint-sand)', color: '#8a4b14',
  line: 'Big skies, caves and mountain passes',
  card: 'Dry, quiet and enormous. Mountain passes, caves, night skies and towns where little has changed.',
  intro: 'Dry, quiet and enormous. Come for the mountain passes, the night sky and towns where little has changed.',
  lead: 'Route 62 is the pretty way east, through small farming towns. The N1 is the fast way north, across the open Great Karoo.',
  best: 'March to May and September to November. It is very hot in summer, and cold on winter nights.',
  head: ['bct_swartberg.jpg', 'The gravel road of the Swartberg Pass winding below the mountains'],
  towns: [
    ['Oudtshoorn', 'family wildlife heritage festivals', 'Ostrich farms and the road to the caves.', 'Ostrich feathers made this town rich a century ago, and you can still visit the farms. It is also the base for the Cango Caves and the Swartberg.', 'ostrich', 'tour_oudtshoorn_ostriches.jpg', 'Ostriches on a farm near Oudtshoorn'],
    ['Cango Caves', 'landmarks family adventure', 'Limestone halls full of dripstone.', 'Limestone chambers full of dripstone, about half an hour from Oudtshoorn. You go in with a guide, so check tour times before you drive out.', 'caves', 'bct_cango_caves.jpg', 'Lit limestone columns inside the Cango Caves'],
    ['Prince Albert', 'food heritage scenic arts', 'Olives, water furrows and dark skies.', 'A village of white gables and water furrows at the foot of the Swartberg Pass, known for olives, figs and dark night skies.', 'swartberg pass olives stargazing', 'bct_prince_albert.jpg', 'Prince Albert seen from the hillside'],
    ['Matjiesfontein', 'heritage landmarks', 'A Victorian railway village on the N1.', 'A tiny Victorian railway village, built around the Lord Milner Hotel, just off the N1.', 'railway victorian lord milner', 'bct_matjiesfontein.jpg', 'The main road of Matjiesfontein'],
    ['Beaufort West', 'wildlife heritage', 'The gateway to the Karoo National Park.', 'The main stop on the N1 through the Great Karoo, and the gateway to the Karoo National Park. Heart-transplant pioneer Christiaan Barnard was born here.', 'karoo national park barnard'],
    ['Route 62', 'scenic food wine', 'The inland road through Montagu and Barrydale.', 'Less a place than a road: the inland way east, through Montagu, Barrydale and Calitzdorp. Stop for hot springs, padstals and port.', 'montagu barrydale calitzdorp drive', 'bct_route62.jpg', 'Route 62 running below red mountain cliffs']],
  lists: {}, tours: [['Route 62 & Oudtshoorn, 3 Days', 'tours/outside-cape-town.html#route-62-oudtshoorn-3-days']], trips: ['trip-route-62'], related: ['garden-route', 'mountain-escapes', 'overberg'] }
];

const INTERESTS = [ // key, name, line, icon
  ['landmarks', 'Attractions & Landmarks', 'Lighthouses, monuments and the end of a continent', 'landmark'],
  ['beaches', 'Beaches & Coast', 'Warm bays, wild sand and tidal pools', 'waves'],
  ['wildlife', 'Nature & Wildlife', 'Whales, penguins, birds and flowers', 'bird'],
  ['adventure', 'Adventure & Outdoors', 'Hike, ride, surf, climb or jump', 'mountain'],
  ['food', 'Food & Dining', 'Harbour lunches and country kitchens', 'utensils'],
  ['wine', 'Wine & Farms', 'Tastings, orchards and farm stalls', 'grape'],
  ['heritage', 'History & Heritage', 'Rock art, old towns and mission villages', 'castle'],
  ['arts', 'Arts & Crafts', 'Galleries, studios and makers', 'palette'],
  ['markets', 'Markets & Shopping', 'Saturday markets and small shops', 'shopping-basket'],
  ['family', 'Family Days', 'Easy places with children', 'baby'],
  ['scenic', 'Scenic Routes & Photos', 'Coast roads and mountain passes', 'camera'],
  ['festivals', 'Festivals & Events', 'What is on, and when', 'party-popper']];

const TRIPS = [ // id, type, name, region, how long, distance, stops, text, photo, alt, tour
  ['trip-elgin', 'short', 'Gordon’s Bay & Elgin Countryside', 'helderberg-elgin', 'Half a day or more', 'About 150 km there and back', ['Strand', 'Gordon’s Bay', 'Sir Lowry’s Pass', 'Elgin'], 'A swim, a view and a farm-stall lunch. Easy to fit in on the way to or from the airport.', 'oc_trip_elgin.jpg', 'Picnic tables beside a lawn below the mountain at Houw Hoek'],
  ['trip-peninsula', 'day', 'Cape Peninsula Coastal Escape', 'cape-peninsula', 'A full day', 'About 130 km there and back', ['Kalk Bay', 'Simon’s Town', 'Boulders Beach', 'Cape Point', 'Chapman’s Peak'], 'Start early at the penguins, reach Cape Point before the buses, and come home along the cliffs.', 'oc_trip_peninsula.jpg', 'Stone steps up to the old lighthouse at Cape Point', 'tours/outside-cape-town.html#cape-peninsula-full-day'],
  ['trip-winelands', 'day', 'Stellenbosch & Franschhoek Wine Country', 'cape-winelands', 'A full day, better as two', 'About 200 km there and back', ['Stellenbosch', 'Helshoogte Pass', 'Franschhoek', 'Paarl'], 'Short distances, so the time goes on tastings and long lunches. Agree on a driver or book a tour.', 'oc_trip_winelands.jpg', 'A thatched Cape Dutch house under bare trees in Franschhoek', 'tours/outside-cape-town.html#cape-winelands-day-tour'],
  ['trip-overberg', 'weekend', 'Hermanus & the Whale Coast', 'overberg', '2–3 days', 'About 225 km to Cape Agulhas', ['Clarence Drive', 'Betty’s Bay', 'Hermanus', 'Stanford', 'Gansbaai', 'Cape Agulhas'], 'The R44 hugs the coast from Gordon’s Bay. Go in whale season for the full experience.', 'oc_trip_overberg.jpg', 'Waves breaking on the rocks at Hermanus', 'tours/outside-cape-town.html#hermanus-whale-watching'],
  ['trip-west-coast', 'weekend', 'West Coast Coastal Escape', 'west-coast', '2–3 days', 'About 150 km each way', ['Bloubergstrand', 'Yzerfontein', 'West Coast National Park', 'Langebaan', 'Paternoster'], 'Follow the R27 up the coast. Best in spring, when the flowers are out.', 'oc_trip_west_coast.jpg', 'Wildflowers beside the sea at Langebaan', 'tours/outside-cape-town.html#west-coast-national-park-flowers'],
  ['trip-cederberg', 'weekend', 'Cederberg Mountain Adventure', 'mountain-escapes', '3 days', 'About 245 km each way', ['Citrusdal', 'Cederberg', 'Clanwilliam'], 'Hike in the morning, swim after lunch and watch the stars. Check what is open first.', 'oc_trip_cederberg.jpg', 'Stars over the rocky peaks of the Cederberg'],
  ['trip-garden-route', 'long', 'Garden Route Adventure', 'garden-route', '5–7 days', 'About 585 km to Tsitsikamma', ['Mossel Bay', 'Wilderness', 'Knysna', 'Plettenberg Bay', 'Tsitsikamma'], 'The N2 east from Cape Town. Many people fly into George and drive from there.', 'sw_tsitsikamma_cabins.jpg', 'Wooden cabins above the rocks in Tsitsikamma', 'tours/outside-cape-town.html#garden-route-5-days'],
  ['trip-route-62', 'long', 'Route 62 and the Karoo', 'karoo', '3–5 days', 'About 470 km to Prince Albert', ['Robertson', 'Montagu', 'Barrydale', 'Oudtshoorn', 'Swartberg Pass', 'Prince Albert'], 'The inland alternative to the N2. The Swartberg Pass is a gravel road, so check conditions before crossing.', 'sw_karoo_road.jpg', 'A long dirt road through dry country', 'tours/outside-cape-town.html#route-62-oudtshoorn-3-days']];
const TYPES = { short: 'Short excursion', day: 'Full-day trip', weekend: 'Weekend getaway', long: 'Longer adventure' };

// Events checked with the organisers on 26 December 2026. when, set (true = dates announced), name, place, kind, note, regions, months, url
const EVENTS = [
  ['12–14 February 2027', 1, 'Franschhoek Chamber Music Festival', 'Franschhoek', 'Music', '', ['cape-winelands'], [2], '2027-02-12/2027-02-14'],
  ['19–21 March 2027', 1, 'Montreux Jazz Festival Franschhoek', 'Franschhoek', 'Music', '', ['cape-winelands'], [3], '2027-03-19/2027-03-21'],
  ['21–28 March 2027', 1, 'Absa Cape Epic', 'Somerset West, Ceres, Tulbagh and Wellington', 'Mountain bike race', 'Spectators can follow it from town to town.', ['helderberg-elgin', 'mountain-escapes', 'cape-winelands'], [3], '2027-03-21/2027-03-28'],
  ['22–27 March 2027', 1, 'Klein Karoo Nasionale Kunstefees (KKNK)', 'Oudtshoorn', 'Arts festival', '', ['karoo'], [3], '2027-03-22/2027-03-27'],
  ['Usually early June', 0, 'Wacky Wine Weekend', 'Robertson', 'Food and wine', '', ['cape-winelands'], [6]],
  ['24 June – 4 July 2027', 1, 'Hermanus FynArts', 'Hermanus', 'Arts festival', 'The programme is still to come.', ['overberg'], [6, 7], '2027-06-24/2027-07-04'],
  ['Usually early July', 0, 'Knysna Oyster Festival', 'Knysna', 'Food and sport', 'The 2026 festival ran 3–12 July.', ['garden-route'], [7]],
  ['10–11 July 2027', 1, 'Franschhoek Bastille Festival', 'Franschhoek', 'Food and wine', '', ['cape-winelands'], [7], '2027-07-10/2027-07-11'],
  ['Usually the third weekend of September', 0, 'Darling Wildflower Show', 'Darling', 'Flowers and crafts', '', ['west-coast'], [9]],
  ['Usually late September or early October', 0, 'Hermanus Whale Festival', 'Hermanus', 'Whales and family activities', 'The 2026 festival ran 2–4 October.', ['overberg'], [9, 10]],
  ['Usually October', 0, 'Toyota Stellenbosch Woordfees', 'Stellenbosch', 'Arts and literature', 'The 2026 festival ran 3–11 October.', ['cape-winelands'], [10]],
  ['Usually October', 0, 'Robertson Wine on the River', 'Robertson', 'Food and wine', '', ['cape-winelands'], [10]],
  ['Usually late October and early November', 0, 'Elgin Open Gardens', 'Elgin', 'Private gardens open to visitors', 'In 2026: 31 October – 1 November and 7–8 November.', ['helderberg-elgin'], [10, 11]]];
const SEASONS = [
  ['February to April', 'Grape harvest', 'Winelands', ['cape-winelands'], [2, 3, 4]],
  ['June to November', 'Southern right whales', 'Hermanus and the Whale Coast', ['overberg'], [6, 7, 8, 9, 10, 11]],
  ['August and September', 'Spring wildflowers', 'West Coast National Park, Darling and Clanwilliam', ['west-coast', 'mountain-escapes'], [8, 9]],
  ['August to November', 'Whales in False Bay', 'Simon’s Town and Kalk Bay', ['cape-peninsula'], [8, 9, 10, 11]],
  ['November and December', 'Cherry picking', 'Ceres', ['mountain-escapes'], [11, 12]]];
module.exports = { R, INTERESTS, TRIPS, TYPES, EVENTS, SEASONS };
