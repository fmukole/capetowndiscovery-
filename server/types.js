// The one list of business categories, places and form questions.
// The registration page, the invitations, the server and the review page all read it, so add a category or a place here once.
const CATEGORIES = {
  accommodation: { name: 'Accommodation', icon: 'bed', who: 'Hotels, guesthouses, B&Bs, self-catering, apartments and safari lodges', offer: 'Rooms, breakfast, pool, airport pick-up…', ask: 'stay',
    more: [['kind', 'Kind of place', ['Hotel or resort', 'Guesthouse or B&B', 'Self-catering or apartment', 'Safari lodge', 'Boutique or luxury', 'Backpackers or hostel', 'Other']], ['rooms', 'Number of rooms or units']], licence: 'Business licence or grading number' },
  tours: { name: 'Tours and Tourist Guides', icon: 'map', who: 'Tour operators, independent guides, safari operators, adventure companies and day trips', offer: 'Peninsula day tour, township walk, hiking…', ask: 'tour',
    more: [['kind', 'What are you?', ['Tour operator', 'Independent tourist guide', 'Safari operator', 'Adventure company', 'Cultural experience provider', 'Other']], ['languages', 'Languages you guide in']], licence: 'Tourist guide or operator registration number' },
  transport: { name: 'Transport', icon: 'van', who: 'Airport transfers, car rental, shuttles, private drivers, buses and coaches', offer: 'Airport transfers, chauffeur drives, 13-seater hire…', ask: 'trip',
    more: [['kind', 'Kind of service', ['Airport transfers', 'Car rental', 'Shuttle service', 'Private driver', 'Bus or coach', 'Boat or air', 'Other']], ['vehicles', 'Vehicles and number of seats']], licence: 'Operating licence number' },
  food: { name: 'Restaurants and Food Experiences', icon: 'utensils', who: 'Restaurants, cafés, markets, cooking classes and food tours', offer: 'Dinner, cooking class, picnic baskets…', ask: 'trip',
    more: [['kind', 'Kind of food business', ['Restaurant', 'Café or bakery', 'Food market or stall', 'Cooking class', 'Food tour', 'Bar', 'Other']], ['style', 'Food you are known for']], licence: 'Business or food licence number' },
  attractions: { name: 'Attractions and Activities', icon: 'ticket', who: 'Attractions, museums, galleries, adventure and cultural activities', offer: 'Entrance, guided visits, surf lessons…', ask: 'trip',
    more: [['kind', 'Kind of attraction or activity', ['Attraction or museum', 'Adventure or sport', 'Water activity', 'Culture or entertainment', 'Nature or wildlife', 'Other']], ['hours', 'Opening days and hours']], licence: 'Permit or registration number' },
  wine: { name: 'Wine and Hospitality', icon: 'wine', who: 'Wine farms, tasting rooms, breweries, distilleries and estate venues', offer: 'Tastings, cellar tours, farm lunch…', ask: 'trip',
    more: [['kind', 'Kind of place', ['Wine farm', 'Tasting room', 'Brewery or distillery', 'Estate venue', 'Other']], ['hours', 'Tasting days and hours']], licence: 'Liquor licence number' },
  events: { name: 'Events', icon: 'calendar-days', who: 'Event and festival organisers, cultural events and venues', offer: 'Annual jazz weekend, stage hire…', ask: 'trip',
    more: [['kind', 'What are you?', ['Event organiser', 'Festival organiser', 'Cultural event provider', 'Event venue', 'Other']], ['dates', 'Date of the event, if you have one'], ['link', 'Page where the date is announced']], licence: 'Event permit number' },
  other: { name: 'Other Tourism Services', icon: 'store', who: 'Shops, craft makers, photographers, travel services and tourism organisations', offer: 'Handmade gifts, travel photography…', ask: 'trip',
    more: [['kind', 'What does your business do?']], licence: 'Registration or membership number' },
};
/* The keys are the names of the pages where an approved business can be shown */
const PLACES = {
  'Around Cape Town': { 'cape-town': 'Cape Town', 'cape-peninsula': 'Cape Peninsula & False Bay', 'cape-winelands': 'Cape Winelands', 'helderberg-elgin': 'Helderberg & Elgin', overberg: 'Overberg & Whale Coast', 'west-coast': 'West Coast & Swartland', 'mountain-escapes': 'Mountain & Inland Escapes', 'garden-route': 'Garden Route', karoo: 'Karoo & Route 62' },
  'Beyond the Cape': { 'south-africa': 'Rest of South Africa', namibia: 'Namibia', botswana: 'Botswana', zimbabwe: 'Zimbabwe', zambia: 'Zambia', mozambique: 'Mozambique', 'lesotho-eswatini': 'Lesotho & Eswatini' },
};
const PLACE = Object.assign({}, ...Object.values(PLACES));
const COUNTRIES = ['South Africa', 'Namibia', 'Botswana', 'Zimbabwe', 'Zambia', 'Mozambique', 'Lesotho', 'Eswatini', 'Another country'];
/* What a business would like. Nothing is charged: these only tell the owner what to talk about */
const INTERESTS = { free: 'A free listing', featured: 'A featured listing', premium: 'A premium profile', sponsored: 'A sponsored place on a page', promotion: 'Promotion of my business or destination', editorial: 'A sponsored article or business story' };
const STATUSES = { submitted: 'Submitted', review: 'Under Review', info: 'More Information Required', approved: 'Approved', rejected: 'Rejected' };
const LISTINGS = { free: 'Free listing', featured: 'Featured listing', premium: 'Premium profile', sponsored: 'Sponsored placement' };
/* name, label, kind, required, longest, autocomplete, hint */
const FIELDS = {
  business: [
    ['business', 'Business name', 'text', 1, 100, 'organization'],
    ['description', 'Describe your business', 'textarea', 1, 1200, '', 'What do you offer, and what makes it worth a visit? At least 40 letters.'],
    ['country', 'Country', COUNTRIES, 1, 40, 'country-name'],
    ['region', 'Province or region', 'text', 1, 80, 'address-level1'],
    ['city', 'City or destination', 'text', 1, 80, 'address-level2'],
    ['address', 'Street address', 'text', 0, 200, 'street-address', 'Only if visitors come to you.'],
    ['website', 'Website', 'url', 0, 200, 'url'],
    ['email', 'Business email', 'email', 1, 120, 'email'],
    ['phone', 'Business phone', 'tel', 1, 30, 'tel'],
    ['whatsapp', 'WhatsApp number', 'tel', 0, 30, ''],
  ],
  contact: [
    ['person', 'Full name', 'text', 1, 100, 'name'],
    ['position', 'Position', 'text', 1, 80, 'organization-title', 'For example: owner, manager.'],
    ['personEmail', 'Email address', 'email', 1, 120, ''],
    ['personPhone', 'Phone number', 'tel', 1, 30, ''],
  ],
};
const PHOTOS = { most: 5, bytes: 4 * 1024 * 1024 };
module.exports = { CATEGORIES, PLACES, PLACE, COUNTRIES, INTERESTS, STATUSES, LISTINGS, FIELDS, PHOTOS };
