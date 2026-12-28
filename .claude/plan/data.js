// All the words and figures for Plan Your Trip. After a change run:  node .claude/plan/build.js
// Links are written [like this](page.html). Prices and dates were checked on CHECKED: recheck them there.
const CHECKED = '26 December 2026';

/* ---------- Trip lengths. key, title, photo, line, who it suits, car, days [label, text], keep in mind, links ---------- */
const TRIPS = [
  ['3-days', '3 Days in Cape Town', 'trip_3', 'The mountain, the Peninsula and Robben Island. Tight, but it works.', 'A first look, a stopover, or a long weekend', 'You can do it without one', [
    ['Day 1', 'Go up [Table Mountain](cape-town-attractions.html#table-mountain) as soon as the sky is clear. Walk through [Bo-Kaap](cape-town-culture.html#bo-kaap) and [the Company’s Garden](cape-town-culture.html#the-companys-garden) afterwards.'],
    ['Day 2', 'Drive or take a tour around [the Cape Peninsula](out-of-cape-town/cape-peninsula.html): Hout Bay, Cape Point, and the penguins at Boulders.'],
    ['Day 3', 'Take the morning ferry to [Robben Island](cape-town-attractions.html#robben-island), have lunch at the Waterfront, then watch the sunset from [Signal Hill](cape-town-attractions.html#signal-hill).']],
    'Wind closes the cableway and stops the ferry, often without much warning. Do the mountain on the first clear day, and book the ferry early.',
    [['Table Mountain tour', 'tours/around-cape-town.html#table-mountain-cableway', 'tour'], ['Peninsula tour', 'tours/outside-cape-town.html#cape-peninsula-full-day', 'tour'], ['Robben Island tour', 'tours/around-cape-town.html#robben-island-tour', 'tour']], 3],
  ['5-days', '5 Days in Cape Town', 'trip_5', 'Everything above, plus wine, gardens and time to sit down.', 'Most first-time visitors', 'Useful for two of the days', [
    ['Days 1–3', 'Follow the three-day plan, but swap the days around to suit the weather.'],
    ['Day 4', 'Spend it in [the Winelands](out-of-cape-town/cape-winelands.html). Choose Stellenbosch or Franschhoek, not both.'],
    ['Day 5', 'Start at [Kirstenbosch](cape-town-attractions.html#kirstenbosch), then go to [Muizenberg](cape-town-beaches.html#muizenberg) and [Kalk Bay](cape-town-food.html#kalk-bay-harbour) for the sea and lunch by the harbour.']],
    'Don’t drive after a wine tasting. Take a tour or book a driver for that day.',
    [['Winelands tour', 'tours/outside-cape-town.html#cape-winelands-day-tour', 'tour'], ['Langa heritage tour', 'township-tours.html#langa-heritage-tour', 'tour'], ['Where to eat', 'cape-town-food.html', '']], 5],
  ['7-days', '7 Days in the Cape', 'trip_7', 'The city first, then vineyards and the whale coast.', 'Couples, families, and anyone who hates rushing', 'Yes, from day 5', [
    ['Days 1–4', 'See the city and the Peninsula, with one day left open for the beach or the weather.'],
    ['Day 5', 'Move to [Franschhoek](out-of-cape-town/cape-winelands.html#franschhoek) or [Stellenbosch](out-of-cape-town/cape-winelands.html#stellenbosch) and stay the night.'],
    ['Day 6', 'Drive on to [Hermanus](out-of-cape-town/overberg.html#hermanus). Walk the cliff path, and look for whales between June and November.'],
    ['Day 7', 'Go back along the coast through [Betty’s Bay](out-of-cape-town/overberg.html#bettys-bay), or carry on to [Cape Agulhas](out-of-cape-town/overberg.html#cape-agulhas) if you leave late.']],
    'Hire the car on day 5, not at the airport. You will save four days of hire and parking.',
    [['Hermanus tour', 'tours/outside-cape-town.html#hermanus-whale-watching', 'tour'], ['The Overberg', 'out-of-cape-town/overberg.html', ''], ['The Winelands', 'out-of-cape-town/cape-winelands.html', '']], 7],
  ['10-days', '10 Days in South Africa', 'trip_10', 'Cape Town and the Garden Route, one good road between them.', 'Road trippers and families', 'Yes', [
    ['Days 1–4', 'Stay in Cape Town and see the Peninsula.'],
    ['Days 5–6', 'Drive east through [Swellendam](out-of-cape-town/overberg.html#swellendam) to [Mossel Bay](out-of-cape-town/garden-route.html#mossel-bay) or [Wilderness](out-of-cape-town/garden-route.html#wilderness).'],
    ['Days 7–8', 'Base yourself in [Knysna](out-of-cape-town/garden-route.html#knysna) or [Plettenberg Bay](out-of-cape-town/garden-route.html#plettenberg-bay). Give one day to the forest and river mouth at [Tsitsikamma](out-of-cape-town/garden-route.html#tsitsikamma).'],
    ['Days 9–10', 'Come back over the mountains on [Route 62](out-of-cape-town/karoo.html#route-62), or fly home from George.']],
    'Cape Town to Knysna is about 490 km. Break the drive, and avoid country roads after dark.',
    [['Garden Route tour', 'tours/outside-cape-town.html#garden-route-5-days', 'tour'], ['The Garden Route', 'out-of-cape-town/garden-route.html', ''], ['Cape Town to Kruger', 'beyond-the-cape/journey-cape-town-to-kruger.html', '']]],
  ['14-days', '14 Days in Southern Africa', 'trip_14', 'A city, a safari and a waterfall, joined by flights.', 'A once-in-a-lifetime first trip', 'Only in the Cape', [
    ['Days 1–5', 'Start with Cape Town and one night in [the Winelands](out-of-cape-town/cape-winelands.html).'],
    ['Days 6–9', 'Fly to [the Kruger National Park](beyond-the-cape/south-africa.html#kruger). Three or four nights give you time for early and late game drives.'],
    ['Days 10–12', 'Fly on to [Victoria Falls](beyond-the-cape/zimbabwe.html#victoria-falls). See the falls, then take a boat on the Zambezi.'],
    ['Days 13–14', 'Keep a spare day for the flights home. Connections often go through Johannesburg.']],
    'Kruger and Victoria Falls are in malaria areas. See a travel clinic, and check the entry rules for each country.',
    [['Cape Town to Victoria Falls', 'beyond-the-cape/journey-cape-town-to-victoria-falls.html', ''], ['Entry rules', 'beyond-the-cape.html#before-you-go', '']]],
  ['longer', 'Longer Southern African Adventures', 'trip_long', 'Three weeks or more, across two or three countries.', 'Travellers with time, and self-drivers', 'Often a 4x4', [
    ['14–18 days', '[Cape Town to Namibia](beyond-the-cape/journey-cape-town-to-namibia.html): desert, dunes and Etosha.'],
    ['18–24 days', '[Namibia, Botswana and Zimbabwe](beyond-the-cape/journey-namibia-botswana-zimbabwe.html): one long loop through the wild north.'],
    ['21–28 days', '[Cape Town to Victoria Falls](beyond-the-cape/journey-cape-town-to-victoria-falls.html) by road.'],
    ['12–16 days', '[Southern Africa to the Indian Ocean](beyond-the-cape/journey-southern-africa-to-the-indian-ocean.html): safari first, beach last.']],
    'Every border has its own rules for passports, vehicles and children. Plan those first, then the route.',
    [['All the journeys', 'beyond-the-cape.html#journeys', ''], ['Driving across borders', 'plan-your-trip/getting-around.html#borders', '']]],
];

/* ---------- Months: day high, night low (°C), rainy days. Cape Town airport averages 1991–2020 ---------- */
const MONTHS = [
  ['January', 'summer', 27, 17, 2, 'Long, hot, dry days and full beaches.', 'Beaches, sunset picnics and outdoor concerts.', 'Prices are high and the south-easter wind blows hard. Book well ahead.'],
  ['February', 'summer', 27, 17, 2, 'As hot as January, and calmer once schools go back.', 'Beaches, open-air events and the start of the grape harvest.', 'It is still busy, and midday sun is strong. Start walks early.'],
  ['March', 'autumn', 26, 15, 3, 'Warm days, softer light and less wind.', 'Hiking, harvest in the Winelands and the big sports events.', 'Roads close for the Cycle Tour. Check dates before you book.'],
  ['April', 'autumn', 24, 12, 5, 'Mild and often still. The first rain arrives.', 'Walking, wine and long lunches.', 'Easter is busy. Evenings turn cool.'],
  ['May', 'autumn', 21, 10, 7, 'Green hills, cool nights, fewer people.', 'Food, museums and lower prices.', 'Expect some wet days. Keep plans loose.'],
  ['June', 'winter', 18, 8, 10, 'The wettest month, with bright days in between.', 'Fireside meals, the first whales, and safari further north.', 'The cableway may close for bad weather. Many homes and hotels are chilly.'],
  ['July', 'winter', 18, 7, 9, 'Cold fronts, then clear, crisp days.', 'Whales on the south coast, big waves and quiet sights.', 'Pack layers and a rain jacket. The sun sets early.'],
  ['August', 'winter', 18, 8, 9, 'Still wet, and the flowers start.', 'Wildflowers on the West Coast, and whales with calves.', 'Flowers depend on the rain. Go on a sunny day around noon.'],
  ['September', 'spring', 20, 9, 7, 'Fresh and green, with longer days.', 'The best mix of flowers, whales and walking.', 'The weather changes fast. Carry a jacket.'],
  ['October', 'spring', 22, 12, 4, 'Warm days without the crowds.', 'Hiking, gardens, whales and wine farms.', 'The sea is still cold and the wind is picking up.'],
  ['November', 'spring', 24, 13, 4, 'Early summer, before the rush.', 'Beaches, hiking and long evenings.', 'It can be very windy. Book December stays now.'],
  ['December', 'summer', 26, 16, 3, 'Hot, festive and full.', 'Beaches, night markets and concerts.', 'The busiest and most expensive month. Reserve everything early.'],
];
/* what is good when: [what, where, link, best months, also good] */
const GRID = [
  ['Beaches and swimming', 'Cape Town', 'cape-town-beaches.html', [12, 1, 2, 3], [11, 4]],
  ['Hiking', 'Cape Town', 'cape-town-outdoors.html', [3, 4, 9, 10, 11], [1, 2, 5, 12]],
  ['Grape harvest', 'Winelands', 'out-of-cape-town/cape-winelands.html', [2, 3], [1, 4]],
  ['Whales', 'Hermanus', 'out-of-cape-town/overberg.html#hermanus', [8, 9, 10], [6, 7, 11]],
  ['Wildflowers', 'West Coast', 'out-of-cape-town/west-coast.html', [8, 9], []],
  ['Lower prices', 'Cape Town', 'stays.html', [5, 6, 7, 8], [9]],
  ['Safari', 'Kruger', 'beyond-the-cape/south-africa.html#kruger', [6, 7, 8, 9], [5, 10]],
  ['Safari', 'Etosha, Namibia', 'beyond-the-cape/namibia.html#etosha', [7, 8, 9, 10], [5, 6]],
  ['High water', 'Okavango Delta', 'beyond-the-cape/botswana.html#okavango-delta', [6, 7, 8], [5, 9]],
  ['Full flow', 'Victoria Falls', 'beyond-the-cape/zimbabwe.html#victoria-falls', [3, 4, 5], [2, 6, 7]],
];
const SEASONS = [
  ['summer', 'Summer', 'December to February', 'Hot, dry and windy, with light until about eight in the evening. The city is at its liveliest and its most expensive.'],
  ['autumn', 'Autumn', 'March to May', 'Warm days and little wind at first, then cooler with some rain. Vineyards turn gold.'],
  ['winter', 'Winter', 'June to August', 'Rain comes in fronts, with clear days between them. It is quiet, green and good value.'],
  ['spring', 'Spring', 'September to November', 'Flowers, whales and mild days. The weather can change three times before lunch.'],
];
const CLIMATE = [
  ['Cape Town and the Winelands', 'Dry, hot summers and wet, mild winters.'],
  ['The Garden Route', 'Mild all year. Rain can fall in any month, so pack a jacket.'],
  ['The Karoo', 'Very hot summer days, and frost on winter nights.'],
  ['Johannesburg and Kruger', 'The opposite of the Cape: summer thunderstorms, and dry, sunny winters.'],
  ['Namibia and Botswana', 'Hot from October. Most rain falls between about December and March.'],
  ['Victoria Falls', 'The rain falls from about November to March, and the river is highest some weeks after it ends.'],
];

/* ---------- Where to stay: key, name, photo, character, good for, keep in mind, stays filter, guide link ---------- */
const AREAS = [
  ['city-centre', 'City Centre and Gardens', 'area_city', 'Museums, coffee and old streets below the mountain. You can walk to a lot by day.', 'Sightseeing, food and good value', 'Quiet streets after dark. Take a ride, even for a short trip.', 'city', 'cape-town-neighbourhoods.html#city-bowl'],
  ['waterfront', 'V&A Waterfront', 'area_waterfront', 'A working harbour with shops, restaurants and the Robben Island ferry.', 'First visits, families and evening walks', 'It is busy, and among the most expensive places to stay.', 'waterfront', 'cape-town-neighbourhoods.html#v-and-a-waterfront'],
  ['atlantic-seaboard', 'Atlantic Seaboard', 'area_atlantic', 'Sea Point, Clifton and Camps Bay: beaches, a long promenade, and the sunset.', 'Beach days, running and sea views', 'The water is very cold, and summer traffic is slow. Camps Bay is easier with a car.', 'campsbay', 'cape-town-neighbourhoods.html#atlantic-seaboard'],
  ['southern-suburbs', 'Southern Suburbs', 'area_south', 'Leafy streets, Kirstenbosch, and the old wine farms of Constantia.', 'Families, gardens and wine', 'You need a car or rides. There is little nightlife.', 'south', 'cape-town-neighbourhoods.html#southern-suburbs'],
  ['cape-peninsula', 'False Bay and the Peninsula', 'area_peninsula', 'Seaside villages with warmer water, from Muizenberg to Simon’s Town.', 'Slow stays, surfing, penguins and Cape Point', 'Allow about an hour to reach the city, and more at rush hour.', 'falsebay', 'cape-town-neighbourhoods.html#false-bay'],
  ['blouberg', 'Blouberg and the North', 'area_north', 'Wide beaches with the postcard view of Table Mountain across the bay.', 'Kitesurfing, families and longer stays', 'It is windy in summer, and the road into town is slow in the morning.', 'blouberg', 'cape-town-beaches.html#bloubergstrand'],
];
const BASES = [
  ['Winelands', 'Stellenbosch or Franschhoek', '1–2 nights', 'Wine, food and mountain views', 'out-of-cape-town/cape-winelands.html#stay'],
  ['Overberg', 'Hermanus', '1–2 nights', 'Whales, cliff walks and Cape Agulhas', 'out-of-cape-town/overberg.html#stay'],
  ['West Coast', 'Langebaan or Paternoster', '1–2 nights', 'Seafood, lagoon and spring flowers', 'out-of-cape-town/west-coast.html#stay'],
  ['Mountains', 'Clanwilliam or Tulbagh', '2 nights', 'Rock art, hiking and stars', 'out-of-cape-town/mountain-escapes.html#stay'],
  ['Garden Route', 'Wilderness, Knysna or Plettenberg Bay', '3–5 nights', 'Forest, lagoons and beaches', 'out-of-cape-town/garden-route.html#stay'],
  ['Karoo', 'Oudtshoorn or Prince Albert', '1–2 nights', 'Caves, passes and big skies', 'out-of-cape-town/karoo.html#stay'],
  ['Kruger', 'A rest camp, or a lodge beside the park', '3–4 nights', 'Safari', 'beyond-the-cape/south-africa.html#kruger'],
  ['Victoria Falls', 'Victoria Falls or Livingstone', '2–3 nights', 'The falls and the Zambezi', 'beyond-the-cape/zimbabwe.html#victoria-falls'],
];

/* ---------- Costs. Our own estimates in rand, for the calculator and the sample budgets ---------- */
const STYLES = [
  ['budget', 'Careful', 'Guesthouses and hostels, markets and casual meals, a few paid sights.', { bed: 1100, food: 350, ride: 200, extra: 100 }],
  ['mid', 'Comfortable', 'A good hotel or guesthouse, one restaurant meal a day, some tours.', { bed: 2800, food: 700, ride: 350, extra: 250 }],
  ['premium', 'Premium', 'A five-star room, fine dining, private guides.', { bed: 8000, food: 1600, ride: 800, extra: 700 }],
];
const CAR = { day: 550, litre: 26, use: 8 }; // hire a day, rand a litre, litres per 100 km
const TOUR = 1350;
/* published prices: key, what, international adult price, note, official page, tick by default */
const FEES = [
  ['cableway', 'Table Mountain Cableway, return', 475, 'Online price. R530 at the ticket office. Child (4–17) R230 online. Until 30 June 2027.', 'https://www.tablemountain.net/', 1],
  ['cape-point', 'Cape Point (Cape of Good Hope)', 592, 'South African residents R115. Until 31 October 2027.', 'https://www.sanparks.org/parks/table-mountain', 1],
  ['boulders', 'Boulders penguin colony', 282, 'South African residents R57. Until 31 October 2027.', 'https://www.sanparks.org/parks/table-mountain', 1],
  ['robben', 'Robben Island, ferry and tour', 600, 'Child R310. South Africans R400. Reports differ, so confirm when you book.', 'https://www.robben-island.org.za/', 0],
  ['kirstenbosch', 'Kirstenbosch garden', 270, 'South African adults R110. Cards only.', 'https://www.sanbi.org/gardens/kirstenbosch/', 0],
  ['kruger', 'Kruger National Park, one day', 692, 'Child R345. South African residents R140. Until 31 October 2027.', 'https://www.sanparks.org/parks/kruger', 0],
];
const COSTS = [
  ['bed', 'Accommodation', 'From under R1,500 a night to over R8,000', 'The biggest cost, and the one that moves most. December and January are the highest, May to August the lowest.', ['See Stays', 'stays.html']],
  ['utensils', 'Food and drink', 'Casual meal R120–R200, dinner with wine R300–R600 each', 'A flat white is about R45–R70 and a beer about R40–R50. Supermarkets are good for picnics.', ['Where to eat', 'cape-town-food.html']],
  ['car', 'Rides in the city', 'About R60–R120 across the city centre', 'Airport to city is often about R250 in an app. Prices jump at busy times.', ['Getting around', 'plan-your-trip/getting-around.html']],
  ['key', 'Car hire', 'About R440–R650 a day for a small car', 'Check the insurance excess, the deposit, and the fee for handing it back in another town.', ['Driving', 'plan-your-trip/getting-around.html#driving']],
  ['fuel', 'Fuel and road trips', 'Petrol about R26 a litre', 'The price changes on the first Wednesday of the month. A small car uses about 8 litres for 100 km. Some roads have tolls.', ['Road distances', 'plan-your-trip/getting-around.html#distances']],
  ['ticket', 'Tickets and parks', 'About R270–R700 for each big sight', 'Visitors from abroad pay more than residents at national parks. Bring proof if you live here.', ['Published prices', 'plan-your-trip/costs.html#prices']],
  ['map', 'Guided tours', 'About R1,100–R1,600 for a full day', 'Transport and a guide are usually included. Ask whether entrance fees are.', ['See Tours', 'tours.html']],
  ['binoculars', 'Safari', 'Ask for a quote', 'Prices run from self-drive camps to private lodges, so an average would mislead you. Lodges often include meals and game drives.', ['Kruger', 'beyond-the-cape/south-africa.html#kruger']],
  ['shopping-bag', 'Shopping', 'Up to you', 'Visitors can claim back VAT on goods they take home. Keep the tax invoices and [claim at the airport](https://www.taxrefunds.co.za/).', ['What to bring home', 'cape-town-shopping.html#what-to-bring-home']],
  ['hand-heart', 'Tips', '10–15% in restaurants', 'Give a guide R20–R50 a person or more, a petrol attendant R5–R10, and a car guard a few rand.', ['Local manners', 'plan-your-trip/first-time-visitors.html#manners']],
  ['shield-check', 'Travel insurance', 'Get a quote before you book', 'Private hospitals are good and expensive, and may want payment first. Make sure hiking, diving or safari is covered.', ['Health', 'plan-your-trip/safety.html#health']],
];

/* ---------- Getting around ---------- */
const WAYS = [
  ['smartphone', 'Ride apps', 'Uber and Bolt are the usual choice in the city. You see the price first, and pay by card.', 'Evenings, short trips, going out', 'Busy nights cost more. Cars are scarce at Cape Point and on the wine farms, so plan how you will get back.'],
  ['car', 'Hire car', 'The freest way to see the Peninsula, the Winelands and the coast.', 'Day trips and longer routes', 'Drive on the left. Leave nothing in sight, and pay attention to the insurance excess.'],
  ['map', 'Guided tour', 'Transport and a guide in one price. See [our tours](tours.html).', 'Cape Point, wine tasting, Hermanus', 'Times are fixed, and you move with the group.'],
  ['bus', 'MyCiTi bus', 'Clean city buses to the centre, the Waterfront and the Atlantic Seaboard. You pay with a myconnect card.', 'The city by day', 'There is no airport bus: that route is suspended. Check [routes and times](https://www.myciti.org.za/en/routes-stops/).'],
  ['ticket', 'Open-top bus', 'A sightseeing loop with stops at the main sights. [About the open-top bus](cape-town-attractions.html#open-top-bus).', 'Your first day', 'It is slower than a direct ride.'],
  ['users', 'Private transfer', 'A driver booked ahead at a fixed price.', 'Late flights, children, lots of luggage', 'It costs more than an app for one or two people.'],
  ['train-front', 'Metrorail', 'The Southern Line to False Bay has lovely views, but trains are often late or cut short.', 'Daylight trips with a local', 'We don’t suggest it for a first visit. Trains and stations carry a higher risk of theft.'],
  ['taxi', 'Metered and minibus taxis', 'Metered taxis wait at ranks and hotels. Minibus taxis are how many residents travel.', 'When an app has no cars', 'Agree the fare first in a metered taxi. Go in a minibus with someone who knows the routes.'],
];
const ROADS = [ // from the centre of Cape Town, normal traffic. Road distances from OpenStreetMap routing
  ['Cape Town International Airport', 20, 0.4, 'plan-your-trip/getting-around.html#airport'],
  ['Stellenbosch', 50, 0.75, 'out-of-cape-town/cape-winelands.html#stellenbosch'],
  ['Cape Point', 65, 1.25, 'out-of-cape-town/cape-peninsula.html#cape-point'],
  ['Hermanus', 120, 1.6, 'out-of-cape-town/overberg.html#hermanus'],
  ['Langebaan', 125, 1.6, 'out-of-cape-town/west-coast.html#langebaan'],
  ['Mossel Bay', 390, 4.5, 'out-of-cape-town/garden-route.html#mossel-bay'],
  ['Knysna', 490, 6, 'out-of-cape-town/garden-route.html#knysna'],
  ['Gqeberha (Port Elizabeth)', 750, 9, ''],
  ['Johannesburg', 1400, 15, ''],
  ['Windhoek, Namibia', 1470, 16, 'beyond-the-cape/namibia.html'],
  ['Kruger National Park (Skukuza)', 1860, 21, 'beyond-the-cape/south-africa.html#kruger'],
];

/* ---------- Checklist ---------- */
const LIST = [
  ['Two to three months before', [
    ['passport', 'Check your passport: valid for at least 30 days after you leave, with two blank pages'],
    ['entry', 'Check the entry rules for your nationality on the [Home Affairs site](https://www.dha.gov.za/index.php/immigration-services/exempt-countries)'],
    ['children', 'If you travel with children, check which birth certificates and letters of consent you need'],
    ['season', 'Choose [your month](plan-your-trip/when-to-visit.html)'],
    ['length', 'Choose [your route](plan-your-trip/itineraries.html), or let the [Trip Planner](trip-planner.html) suggest one'],
    ['budget', 'Work out [a budget](plan-your-trip/costs.html#calculator)'],
    ['stay', 'Book [somewhere to stay](stays.html), early if you come in December or January'],
    ['insurance', 'Buy travel insurance that covers medical care and what you plan to do']]],
  ['Two to six weeks before', [
    ['clinic', 'Visit a doctor or travel clinic, above all if you go to a malaria area'],
    ['ferry', 'Book Robben Island and any tours you don’t want to miss'],
    ['car', 'Reserve a hire car, and ask about the excess and the deposit'],
    ['licence', 'Get an international driving permit if your licence is not in English or has no photo'],
    ['bank', 'Tell your bank where you are going, and pack a second card'],
    ['medicine', 'Ask for a prescription letter for any medicine you carry']]],
  ['The day before', [
    ['declaration', 'Fill in the online [SARS traveller declaration](https://www.sars.gov.za/travellerdeclaration/), one for each person'],
    ['copies', 'Save copies of your passport, insurance and bookings, on paper and on your phone'],
    ['numbers', 'Save the [emergency numbers](plan-your-trip/safety.html#emergency)'],
    ['arrival', 'Decide how you will get from the airport to your first night'],
    ['maps', 'Download an offline map'],
    ['address', 'Have the address of your first stay ready, for the border and for a SIM card']]],
  ['In your bag', [
    ['layers', 'Layers and a windproof jacket, in every season'],
    ['sun', 'High-factor sunscreen, a hat and sunglasses'],
    ['shoes', 'Shoes with grip for walking on rock'],
    ['plug', 'An adaptor for type M or type N sockets (230 V)'],
    ['bottle', 'A water bottle you can refill'],
    ['power', 'A power bank'],
    ['daybag', 'A small bag that closes with a zip'],
    ['medkit', 'Your medicine in its original packets, and a small first-aid kit']]],
];
module.exports = { CHECKED, TRIPS, MONTHS, GRID, SEASONS, CLIMATE, AREAS, BASES, STYLES, CAR, TOUR, FEES, COSTS, WAYS, ROADS, LIST };
