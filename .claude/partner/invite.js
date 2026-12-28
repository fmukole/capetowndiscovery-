// The invitation to tourism businesses, used on every page that has one.
// invite(key) gives the HTML. LIST says what each page asks, which category opens, and where the invitation sits.
const { PLACE, PLACES } = require('../../server/types.js');
const esc = (s) => String(s).replace(/&(?!\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const form = (o = {}) => { const q = Object.entries(o).filter(([, v]) => v).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&amp;'); return 'partner-with-us/register.html' + (q ? '?' + q : ''); };
/* title, words, button, category, place, more: [short name, category]…, photo: [file, alt], shows: which approved businesses appear above it */
const LIST = {
  /* In Cape Town */
  'explore-cape-town': { at: 'After What’s on, before the next step', title: 'Are you a Cape Town tourism business?', text: 'Showcase your services to travellers discovering the city.', button: 'List Your Business', place: 'cape-town', more: [['Attractions', 'attractions'], ['Restaurants', 'food'], ['Tour operators and guides', 'tours'], ['Activities', 'attractions'], ['Culture and entertainment', 'attractions'], ['Other services', 'other']] },
  'cape-town-neighbourhoods': { title: 'Do you welcome visitors in one of these neighbourhoods?', text: 'Showcase your café, shop, tour or guesthouse to travellers discovering the city.', button: 'List Your Business', place: 'cape-town', shows: false },
  'cape-town-attractions': { title: 'Do you run a Cape Town attraction?', text: 'Showcase it to travellers who are choosing what to see.', button: 'List Your Attraction', category: 'attractions', place: 'cape-town' },
  'cape-town-beaches': { title: 'Do you run a surf school or a beach activity?', text: 'Let visitors find you while they choose a beach.', button: 'List Your Activity', category: 'attractions', place: 'cape-town', kinds: ['Water activity'] },
  'cape-town-food': { title: 'Do you run a restaurant or a food experience?', text: 'Showcase your table to travellers looking for a good meal.', button: 'List Your Restaurant', category: 'food', place: 'cape-town', more: [['Wine farms and tasting rooms', 'wine']] },
  'cape-town-culture': { title: 'Do you run a museum, gallery or cultural experience?', text: 'Introduce it to travellers who want the city’s real stories.', button: 'List Your Experience', category: 'attractions', place: 'cape-town', kinds: ['Attraction or museum', 'Culture or entertainment'] },
  'cape-town-shopping': { title: 'Do you run a shop, a market or a craft studio?', text: 'Help visitors take home something made here.', button: 'List Your Business', category: 'other', place: 'cape-town' },
  'cape-town-outdoors': { title: 'Do you lead hikes, dives or other adventures?', text: 'Showcase your activity to travellers who want to be outside.', button: 'List Your Activity', category: 'attractions', place: 'cape-town', kinds: ['Adventure or sport', 'Water activity', 'Nature or wildlife'], more: [['Hiking and nature guides', 'tours']] },
  'cape-town-whats-on': { title: 'Organising a tourism-related event?', text: 'Let visitors discover it on Cape Town Discovery.', button: 'Submit Your Event', category: 'events', place: 'cape-town' },
  /* Out of Cape Town. The regions are filled in below */
  'out-of-cape-town': { at: 'Businesses section, near the end', title: 'Do you offer tourism experiences in the Cape region?', text: 'Help visitors discover what your destination has to offer.', button: 'Promote Your Business', places: Object.keys(PLACES['Around Cape Town']).slice(1).join(','), more: [['Places to stay', 'accommodation'], ['Wine farms', 'wine'], ['Tours and local guides', 'tours'], ['Restaurants', 'food'], ['Adventure and activities', 'attractions'], ['Attractions', 'attractions']] },
  /* Beyond the Cape. The countries and journeys are filled in below */
  'beyond-the-cape': { at: 'Businesses section, near the end', title: 'Are you part of Southern Africa’s tourism industry?', text: 'Introduce your services to travellers exploring beyond Cape Town.', button: 'Join Our Tourism Directory', places: Object.keys(PLACES['Beyond the Cape']).join(','), more: [['Safari and tour operators', 'tours'], ['Lodges and places to stay', 'accommodation'], ['Transport', 'transport'], ['Adventure', 'attractions'], ['Cultural tourism', 'attractions']], photo: ['bc_biz.jpg', ''] },
  journey: { title: 'Do you run trips on this route?', text: 'We are looking for safari operators, overland companies and local guides.', button: 'Join Our Tourism Directory', category: 'tours', shows: false },
  /* Tours */
  tours: { at: 'After “Before you ask”, before the next step', title: 'Are you a tour operator or local guide?', text: 'List your tours and experiences on Cape Town Discovery.', button: 'List Your Tours', category: 'tours', photo: ['pg_par_guide.jpg', 'A walker on a rock high above the Cape Town coast, in morning cloud'] },
  'tours/around-cape-town': { title: 'Do you guide in and around the city?', text: 'List your tours and experiences on Cape Town Discovery.', button: 'List Your Tours', category: 'tours', place: 'cape-town' },
  'tours/outside-cape-town': { title: 'Do you run day trips from Cape Town?', text: 'List your tours and experiences on Cape Town Discovery.', button: 'List Your Tours', category: 'tours', places: Object.keys(PLACES['Around Cape Town']).slice(1).join(',') },
  'tours/beyond-the-cape': { title: 'Are you a safari or overland operator?', text: 'List your journeys on Cape Town Discovery.', button: 'List Your Tours', category: 'tours', places: Object.keys(PLACES['Beyond the Cape']).join(',') },
  'township-tours': { title: 'Do you live here and guide visitors?', text: 'We want these tours led by residents. Tell us about yours.', button: 'List Your Tours', category: 'tours', place: 'cape-town', shows: false },
  /* Stays. The kinds and destinations are filled in below */
  stays: { at: 'After the list of places', title: 'Own or manage an accommodation property?', text: 'Connect with travellers searching for places to stay.', button: 'Register Your Property', category: 'accommodation', photo: ['st_list_property.jpg', 'A white farmhouse with a veranda in Nieu-Bethesda, in the Karoo'] },
  /* Plan Your Trip: only the one guide with a real service behind it */
  'plan-your-trip/getting-around': { at: 'After “In and around the city”', title: 'Do you provide visitor transport services?', text: 'Make your business easier for travellers to find.', button: 'Register Your Transport Service', category: 'transport', photo: ['pg_par_shuttle.jpg', 'A row of white minibuses under palm trees in Cape Town'] },
  'events-calendar': { at: 'After the dates, before the next step', title: 'Organising a tourism-related event?', text: 'Let visitors discover it on Cape Town Discovery. We need the date and a page that confirms it.', button: 'Submit Your Event', category: 'events' },
  stories: { at: 'After the stories, before the next step', title: 'Have a tourism business or destination worth discovering?', text: 'Tell your story. Sponsored articles and features are always labelled, so readers know.', button: 'Promote Your Business', interest: 'editorial', shows: false },
};
const REGION = { 'cape-peninsula': ['on the Cape Peninsula', 'tours'], 'cape-winelands': ['in the Winelands', 'wine'], 'helderberg-elgin': ['in the Helderberg or Elgin', 'wine'], overberg: ['in the Overberg', 'attractions'], 'west-coast': ['on the West Coast', 'accommodation'], 'mountain-escapes': ['in the mountains', 'accommodation'], 'garden-route': ['on the Garden Route', 'attractions'], karoo: ['in the Karoo', 'accommodation'] };
for (const [k, [where, category]] of Object.entries(REGION)) LIST['out-of-cape-town/' + k] = { title: `Do you offer tourism experiences ${where}?`, text: 'Help visitors discover what your destination has to offer.', button: 'Promote Your Business', category, place: k, all: true, others: true };
for (const k of ['south-africa', 'namibia', 'botswana', 'zimbabwe', 'zambia', 'mozambique', 'lesotho-eswatini']) LIST['beyond-the-cape/' + k] = { title: `Do you work in tourism in ${k === 'south-africa' ? 'the rest of South Africa' : k === 'lesotho-eswatini' ? 'Lesotho or Eswatini' : PLACE[k]}?`, text: 'Introduce your services to travellers exploring beyond Cape Town.', button: 'Join Our Tourism Directory', category: 'tours', place: k, all: true, others: true };
const stay = (title, place) => ({ title, text: 'Connect with travellers searching for places to stay.', button: 'Register Your Property', category: 'accommodation', place });
Object.assign(LIST, { 'stays/hotels-resorts': stay('Own or manage a hotel or resort?'), 'stays/guesthouses-b-and-bs': stay('Own or manage a guesthouse or B&B?'), 'stays/self-catering': stay('Do you let a self-catering home or apartment?'), 'stays/safari-lodges': stay('Own or manage a safari lodge?'), 'stays/boutique-luxury': stay('Own or manage a boutique or luxury property?'),
  'stays/cape-town': stay('Own or manage a place to stay in Cape Town?', 'cape-town'), 'stays/cape-peninsula': stay('Own or manage a place to stay on the Peninsula?', 'cape-peninsula'), 'stays/cape-winelands': stay('Own or manage a place to stay in the Winelands?', 'cape-winelands'), 'stays/garden-route': stay('Own or manage a place to stay on the Garden Route?', 'garden-route'), 'stays/south-africa': stay('Own or manage a place to stay in South Africa?', 'south-africa'), 'stays/southern-africa': { ...stay('Own or manage a lodge or hotel in Southern Africa?'), places: Object.keys(PLACES['Beyond the Cape']).slice(1).join(',') } });
for (const [k, kinds] of Object.entries({ 'hotels-resorts': ['Hotel or resort'], 'guesthouses-b-and-bs': ['Guesthouse or B&B'], 'self-catering': ['Self-catering or apartment'], 'safari-lodges': ['Safari lodge'], 'boutique-luxury': ['Boutique or luxury'] })) LIST['stays/' + k].kinds = kinds;
const address = (x, category = x.category) => form({ category, place: x.place, interest: x.interest });
function invite(key, extra = {}) {
  const x = { ...LIST[key], ...extra }; if (!LIST[key]) throw Error('no invitation called ' + key);
  const more = x.others ? Object.entries({ accommodation: 'Places to stay', wine: 'Wine farms', tours: 'Tours and guides', food: 'Restaurants', attractions: 'Activities', transport: 'Transport' }).filter(([c]) => c !== x.category && !(c === 'wine' && key.startsWith('beyond'))).map(([c, n]) => [n, c]) : x.more;
  const id = 'pv-' + key.replace(/\W+/g, '-');
  const shows = x.shows === false ? '' : `
    <div class="pv-shown" data-providers data-category="${x.all ? '' : x.category || ''}" data-place="${x.places || x.place || ''}"${x.kinds ? ` data-kind="${esc(x.kinds.join('|'))}"` : ''} hidden></div>`;
  return `<section class="pv${x.photo ? ' pv--photo' : ''}" aria-labelledby="${id}">
  <div class="container">${shows}
    <div class="pv-box">${x.photo ? `
      <img src="images/${x.photo[0]}" alt="${esc(x.photo[1])}" loading="lazy">` : ''}
      <div class="pv-words">
        <p class="pv-tag">For tourism businesses</p>
        <h2 id="${id}">${esc(x.title)}</h2>
        <p>${esc(x.text)}</p>${more ? `
        <ul class="pv-more" aria-label="Register as">${more.map(([n, c]) => `<li><a href="${address(x, c)}">${esc(n)}</a></li>`).join('')}</ul>` : ''}
      </div>
      <a class="btn btn-outline-dark" href="${address(x)}">${esc(x.button)}</a>
    </div>
  </div>
</section>`;
}
module.exports = { invite, LIST, form, address, esc };
invite.form = form;
