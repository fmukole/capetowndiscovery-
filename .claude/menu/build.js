// The menu and the footer of the whole site, written once here.
// Run: node .claude/menu/build.js   (or node .claude/build-all.js, which also remakes every page)
// It writes them into the hand-made pages and tours.html. The other builders copy them from tours.html.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), at = (f) => path.join(ROOT, f);
const HAND = ['index.html', 'explore-cape-town.html', ...['neighbourhoods', 'attractions', 'beaches', 'food', 'culture', 'shopping', 'outdoors', 'whats-on'].map((k) => `cape-town-${k}.html`), 'events-calendar.html', 'stories.html', 'contact.html', 'trip-planner.html', 'tours.html'];

/* ---------- Every menu has the same parts: photo cards, a line of links, and an amber card ----------
   [name, page, id, cards: [page, photo, title, small line], links: [label, [text, address]…], amber: [title, small line]] */
const MENUS = [
  ['In Cape Town', 'explore-cape-town.html', 'inMenu', [
    ['cape-town-neighbourhoods.html', 'ct_menu_neighbourhoods', 'Neighbourhoods', 'Where to wander, area by area'],
    ['cape-town-attractions.html', 'ct_menu_attractions', 'Attractions &amp; Landmarks', 'The sights you came for'],
    ['cape-town-beaches.html', 'ct_menu_beaches', 'Beaches &amp; Coastline', 'Icy on one side, warmer on the other'],
    ['cape-town-food.html', 'ct_menu_food', 'Food &amp; Dining', 'What to eat, and where'],
    ['cape-town-culture.html', 'ct_menu_culture', 'Arts, Culture &amp; Heritage', 'The city’s stories, told properly'],
    ['cape-town-shopping.html', 'ct_menu_shopping', 'Shopping &amp; Markets', 'Markets, makers and malls'],
    ['cape-town-outdoors.html', 'ct_menu_outdoors', 'Nature &amp; Outdoors', 'Mountain, sea and fynbos'],
    ['cape-town-whats-on.html', 'ct_menu_whats_on', 'What’s On', 'Festivals, music and nights out'],
  ], ['Plan it around', ['Tours in the city', 'tours/around-cape-town.html#listings'], ['Stays in the city', 'stays/cape-town.html#listings'], ['Dates for 2027', 'events-calendar.html#dates'], ['A day in the city', 'explore-cape-town.html#city-life']],
  ['See all of the city', 'And the Peninsula, down to Cape Point']],
  ['Out of Cape Town', 'out-of-cape-town.html', 'outMenu', [
    ['out-of-cape-town/cape-peninsula.html', 'oc_menu_cape_peninsula', 'Cape Peninsula &amp; False Bay', 'Penguins, harbours and Cape Point'],
    ['out-of-cape-town/cape-winelands.html', 'oc_menu_cape_winelands', 'Cape Winelands', 'Vineyards, old towns and long lunches'],
    ['out-of-cape-town/helderberg-elgin.html', 'oc_menu_helderberg_elgin', 'Helderberg &amp; Elgin', 'Warm beaches and apple country'],
    ['out-of-cape-town/overberg.html', 'oc_menu_overberg', 'Overberg &amp; Whale Coast', 'Whales, penguins and Africa’s southern tip'],
    ['out-of-cape-town/west-coast.html', 'oc_menu_west_coast', 'West Coast &amp; Swartland', 'White villages, seafood and spring flowers'],
    ['out-of-cape-town/mountain-escapes.html', 'oc_menu_mountain_escapes', 'Mountain &amp; Inland Escapes', 'Red rock, ancient art and dark skies'],
    ['out-of-cape-town/garden-route.html', 'oc_menu_garden_route', 'Garden Route', 'Forest, lagoons and the Indian Ocean'],
    ['out-of-cape-town/karoo.html', 'oc_menu_karoo', 'Karoo &amp; Route 62', 'Big skies, caves and mountain passes'],
  ], ['Plan it around', ['Day trips and tours', 'tours/outside-cape-town.html#listings'], ['Winelands stays', 'stays/cape-winelands.html#listings'], ['Garden Route stays', 'stays/garden-route.html#listings'], ['Driving here', 'plan-your-trip/getting-around.html']],
  ['See every region', 'With towns, seasons and driving times']],
  ['Beyond the Cape', 'beyond-the-cape.html', 'beyondMenu'],
  ['Tours', 'tours.html', 'toursMenu', [
    ['tours/around-cape-town.html', 'menu_tours_around', 'Around Cape Town', 'The mountain, the island and the sea'],
    ['tours/outside-cape-town.html', 'menu_tours_outside', 'Outside Cape Town', 'Wine, whales and game drives'],
    ['tours/beyond-the-cape.html', 'menu_tours_beyond', 'Beyond the Cape', 'Long journeys through Southern Africa'],
    ['township-tours.html', 'menu_tours_township', 'Township Tours', 'With a guide who lives there'],
  ], ['Choose how you travel', ['On foot', 'tours.html?by=walk#how'], ['Bicycle', 'tours.html?by=bike#how'], ['Minibus or car', 'tours.html?by=driver#how'], ['Open-top bus', 'tours.html?by=bus#how'], ['Boat or ferry', 'tours.html?by=boat#how'], ['Safari vehicle', 'tours.html?by=4x4#how'], ['Drive yourself', 'tours.html?by=self#how'], ['By plane', 'tours.html?by=fly#how']],
  ['See all tours', 'Four kinds, nine ways to travel']],
  ['Stays', 'stays.html', 'staysMenu', [
    ['stays/hotels-resorts.html', 'menu_stays_hotels', 'Hotels &amp; Resorts', 'City, seaside and country hotels'],
    ['stays/guesthouses-b-and-bs.html', 'menu_stays_guesthouses', 'Guesthouses &amp; B&amp;Bs', 'Small, personal and often family run'],
    ['stays/self-catering.html', 'menu_stays_self_catering', 'Self-Catering &amp; Apartments', 'Your own kitchen and front door'],
    ['stays/safari-lodges.html', 'st_menu', 'Safari Lodges &amp; Nature Retreats', 'Lodges, tented camps and quiet reserves'],
    ['stays/boutique-luxury.html', 'menu_stays_boutique', 'Boutique &amp; Luxury Stays', 'Famous names and small, beautiful places'],
  ], ['Discover where to stay', ['Cape Town', 'stays/cape-town.html'], ['Cape Peninsula', 'stays/cape-peninsula.html'], ['Cape Winelands', 'stays/cape-winelands.html'], ['Garden Route', 'stays/garden-route.html'], ['South Africa', 'stays/south-africa.html'], ['Southern Africa', 'stays/southern-africa.html'], ['Search all 85 places', 'stays.html#places']],
  ['See all stays', 'From hostels to safari lodges']],
  ['Plan Your Trip', 'plan-your-trip.html', 'planMenu', [
    ['trip-planner.html', 'menu_plan_planner', 'Trip Planner', 'Answer a few questions, get a plan'],
    ['plan-your-trip/when-to-visit.html', 'menu_plan_when', 'When to Visit', 'Weather, whales and crowds by month'],
    ['plan-your-trip/where-to-stay.html', 'menu_plan_stay', 'Where to Stay', 'Which area suits your trip'],
    ['plan-your-trip/costs.html', 'menu_plan_costs', 'Understanding the Costs', 'What things cost, and a calculator'],
    ['plan-your-trip/getting-around.html', 'menu_plan_around', 'Getting Around', 'Airport, buses, hire cars and flights'],
    ['plan-your-trip/safety.html', 'menu_plan_safety', 'Travel Advice &amp; Safety', 'Sensible habits and numbers to save'],
    ['events-calendar.html', 'menu_plan_events', 'Events Calendar', 'The year, month by month'],
    ['plan-your-trip/first-time-visitors.html', 'menu_plan_first', 'First-Time Visitor Guide', 'Papers, cash, SIM cards and plugs'],
  ], ['Also useful', ['Ready-made itineraries', 'plan-your-trip/itineraries.html'], ['Travel checklist', 'plan-your-trip/checklist.html'], ['Blog', 'stories.html'], ['Ask us', 'contact.html']],
  ['Start planning', 'Every guide on one page']],
];

const tours = fs.readFileSync(at('tours.html'), 'utf8').replace(/\r\n/g, '\n');
const grab = (x, y) => { const i = tours.indexOf(x), j = tours.indexOf(y, i); if (i < 0 || j < 0) throw Error('not in tours.html: ' + x); return tours.slice(i, j + y.length); };
const BEYOND = grab('<!-- Beyond the Cape menu', '<!-- end of Beyond the Cape menu -->');   // made by .claude/beyond/build.js
// Social pages and WhatsApp come from .claude/finish/settings.json. An icon shows only when its address is filled in there.
const SET = require('../finish/settings.json'), ICONS = {
  Instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1.2" fill="currentColor" stroke="none"/></svg>',
  Facebook: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 22v-8h3l.5-3.5H14V8.3c0-1 .4-1.8 1.9-1.8h1.8V3.4c-.4-.1-1.5-.2-2.7-.2-2.8 0-4.5 1.7-4.5 4.6v2.7h-3V14h3v8z"/></svg>',
  YouTube: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.200 0-7.800.4a2.500 2.500 0 0 0-1.800 1.800C2 8.800 2 12 2 12s0 3.200.4 4.800a2.500 2.500 0 0 0 1.800 1.800C5.800 19 12 19 12 19s6.200 0 7.800-.4a2.500 2.500 0 0 0 1.800-1.800c.4-1.600.4-4.800.4-4.800s0-3.200-.4-4.800zM10 15V9l5.200 3z"/></svg>',
  TikTok: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.500 3h3.200c.3 2.400 1.900 4 4.300 4.200v3.200c-1.600 0-3-.5-4.300-1.3v6.4a5.900 5.900 0 1 1-5.900-5.900c.3 0 .6 0 .9.1v3.300a2.700 2.700 0 1 0 1.8 2.500z"/></svg>',
};
const links = Object.keys(ICONS).filter((n) => SET[n.toLowerCase()]).map((n) => `<a href="${SET[n.toLowerCase()]}" aria-label="${n} (opens in a new tab)" target="_blank" rel="noopener">${ICONS[n]}</a>`).join('');
const SOCIAL = links ? `<div class="social">${links}</div>` : '';
const EXTRA = (SET.phone ? `<div class="contact-block"><span class="contact-label">Phone</span><a href="tel:+${SET.whatsapp.replace(/\D/g, '')}">${SET.phone}</a></div>` : '') + (SET.whatsapp ? `<div class="contact-block"><span class="contact-label">WhatsApp</span><a href="https://wa.me/${SET.whatsapp.replace(/\D/g, '')}">${SET.whatsapp}</a></div>` : '') + (links ? `<div class="contact-block"><span class="contact-label">Social</span><div class="social social--dark">${links}</div></div>` : '');
// The row of icon blocks in the top bar and the footer (owner, 28 December 2026). WhatsApp opens a chat with us; the others share the page.
// .claude/finish/build.js puts each page's own address into the links marked data-share.
const PATHS = require('./share-icons.json'), WA = SET.whatsapp.replace(/\D/g, ''), TEL = '+' + WA;
const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(PATHS).map(([k, d]) => `<symbol id="sb-${k}" viewBox="0 0 24 24"><path d="${d}"/></symbol>`).join('')}<symbol id="sb-link" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" d="M10 14a4.500 4.500 0 0 0 6.400 0l3.700-3.700a4.500 4.500 0 0 0-6.400-6.400L12 5.600M14 10a4.500 4.500 0 0 0-6.400 0l-3.700 3.700a4.500 4.500 0 0 0 6.400 6.400l1.700-1.700"/></symbol></svg>`;
const NAMES = { facebook: 'Facebook', x: 'X', linkedin: 'LinkedIn', threads: 'Threads', bluesky: 'Bluesky', reddit: 'Reddit', whatsapp: 'WhatsApp', telegram: 'Telegram' };
const BLOCKS = `<div class="sb" role="group" aria-label="Share this page or chat with us">${Object.entries(NAMES).map(([k, n]) => `<a class="sb-${k}" ${k === 'whatsapp' ? `href="https://wa.me/${WA}" aria-label="Chat with us on WhatsApp (opens in a new tab)" title="Chat with us on WhatsApp"` : `data-share="${k}" href="#" aria-label="Share on ${n} (opens in a new tab)" title="Share on ${n}"`} target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#sb-${k}"/></svg></a>`).join('')}<button type="button" class="sb-link" data-copy aria-label="Copy the link to this page" title="Copy the link"><svg aria-hidden="true"><use href="#sb-link"/></svg></button></div>`;
const drop = ([name, page, id, cards, more, all]) => !cards ? BEYOND : `<li class="has-drop">
        <a class="drop-link" href="${page}">${name}</a>
        <button type="button" class="drop-btn" aria-label="${name}: show menu" aria-expanded="false" aria-controls="${id}"><span class="caret" aria-hidden="true">▾</span></button>
        <div class="drop mm" id="${id}">
          <ul class="mm-cards mm-${cards.length}">
${cards.map(([u, img, t, s]) => `            <li><a href="${u}"><img src="images/${img}.jpg" alt="" width="420" height="${img === 'st_menu' ? 300 : 270}" loading="lazy"><b>${t}</b><span>${s}</span></a></li>`).join('\n')}
          </ul>
          <div class="mm-foot">
            <div class="mm-more"><p>${more[0]}</p><ul>${more.slice(1).map(([t, u]) => `<li><a href="${u}">${t}</a></li>`).join('')}</ul></div>
            <a class="mm-all" href="${page}"><b>${all[0]}</b><span>${all[1]}</span></a>
          </div>
        </div>
      </li>`;
const NAV = `<nav class="nav" aria-label="Main menu">
  <div class="topbar">
    <div class="topbar-inner">
      <p class="topbar-info"><span>Cape Town, South Africa</span><a class="topbar-tel" href="tel:${TEL}">${SET.phone}</a><a class="topbar-mail" href="mailto:${SET.email}">${SET.email}</a></p>
      ${SPRITE}
      ${BLOCKS}
    </div>
  </div>
  <div class="container">
    <a href="index.html" class="brand" aria-label="Cape Town Discovery home">
      <img class="brand-round" src="images/logo-ctd-small.webp" alt="Cape Town Discovery" width="124" height="124">
    </a>
    <ul class="nav-links">
      ${MENUS.map(drop).join('\n      ')}
      <li><a href="stories.html">Blog</a></li>
      <li class="nav-find"><a href="search.html">Search</a></li>
    </ul>

    <div class="nav-cta">
      <a href="search.html" class="nav-search" aria-label="Search the site"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg></a>
      <a href="contact.html" class="btn btn-primary">Contact</a>
      <button type="button" class="nav-toggle" aria-label="Open menu" aria-expanded="false">&#9776;</button>
    </div>
  </div>
</nav>`;

/* ---------- Footer ---------- */
const COLS = [
  ['Plan', 'Plan', [['Plan Your Trip', 'plan-your-trip.html'], ['Trip Planner', 'trip-planner.html'], ['Itineraries', 'plan-your-trip/itineraries.html'], ['Events Calendar', 'events-calendar.html'], ['All Tours', 'tours.html'], ['Township Tours', 'township-tours.html'], ['Stays', 'stays.html'], ['Blog', 'stories.html']]],
  ['Places', 'Places', [['In Cape Town', 'explore-cape-town.html'], ['Table Mountain', 'cape-town-attractions.html#table-mountain'], ['Beaches', 'cape-town-beaches.html'], ['The Peninsula', 'out-of-cape-town/cape-peninsula.html'], ['Out of Cape Town', 'out-of-cape-town.html'], ['Cape Winelands', 'out-of-cape-town/cape-winelands.html'], ['Garden Route', 'out-of-cape-town/garden-route.html'], ['Beyond the Cape', 'beyond-the-cape.html']]],
  ['Contact', 'Contact and partners', [['Get in Touch', 'contact.html'], ['FAQ', 'contact.html#faq'], ['Partner With Us', 'partner-with-us.html'], ['Privacy and Terms', 'privacy-and-terms.html'], ['Search', 'search.html']]],
];
const FOOT = `<footer class="fx">
  <img class="fx-bg" src="images/home_sea_point.jpg" alt="" width="1920" height="1280" loading="lazy">
  <div class="fx-panel container">
    <div class="fx-grid">
      <div class="fx-brand">
        <a href="index.html" class="brand" aria-label="Cape Town Discovery home">
          <img class="brand-round" src="images/logo-ctd-small.webp" alt="Cape Town Discovery" width="124" height="124" loading="lazy">
        </a>
        <p>Helping travellers plan honest, well-rounded Cape Town trips, from Table Mountain to the townships.</p>
        <p class="fx-contact"><a href="mailto:${SET.email}">✉ ${SET.email}</a><a href="tel:${TEL}">✆ ${SET.phone}</a><span>⌖ Cape Town, South Africa</span></p>
      </div>
${COLS.map(([t, label, list]) => `      <nav aria-label="${label}">
        <p class="fx-head">${t}</p>
        <ul>
${list.map(([n, u]) => `          <li><a href="${u}">${n}</a></li>`).join('\n')}
        </ul>
      </nav>`).join('\n')}
    </div>
    <div class="fx-share"${SET.ga ? ` data-ga="${SET.ga}"` : ''}><p class="fx-head">Share this page or chat with us</p>${BLOCKS}</div>
    <div class="fx-bottom">
      <span>© 2026 Cape Town Discovery. All rights reserved.</span>
      ${SOCIAL}
    </div>
    <p class="affiliate-note">Cape Town Discovery earns a commission on some bookings made through links on this site. This never changes the price you pay, and we only list operators we would use ourselves.</p>
  </div>
</footer>`;

/* ---------- Into the pages, with the current page marked ---------- */
let n = 0;
for (const f of HAND) {
  const raw = fs.readFileSync(at(f), 'utf8'), crlf = raw.includes('\r\n'); let h = raw.replace(/\r\n/g, '\n');
  const own = MENUS.find((m) => m[1] === f || (m[3] || []).some((c) => c[0] === f));
  let nav = NAV;
  if (own) nav = nav.replace(`class="drop-link" href="${own[1]}"`, `class="drop-link active"${own[1] === f ? ' aria-current="page"' : ''} href="${own[1]}"`);
  if (f === 'stories.html') nav = nav.replace('<li><a href="stories.html">Blog</a></li>\n', '<li><a class="active" aria-current="page" href="stories.html">Blog</a></li>\n');
  nav = nav.replace(`<li><a href="${f}"><img`, `<li><a href="${f}" aria-current="page"><img`);
  const swap = (x, y, z) => { const i = h.indexOf(x), j = h.indexOf(y, i); if (i < 0 || j < 0) throw Error(`${f}: no ${x}`); h = h.slice(0, i) + z + h.slice(j + y.length); };
  swap('<nav class="nav"', '\n</nav>', nav); swap('<footer class="fx', '</footer>', FOOT);
  if (f === 'contact.html') swap('settings.json -->', '<!-- /extra -->', 'settings.json -->' + EXTRA + '<!-- /extra -->');
  h = crlf ? h.replace(/\n/g, '\r\n') : h; if (h !== raw) { fs.writeFileSync(at(f), h); n++; }
}
console.log(`Menu and footer written into ${n} of ${HAND.length} pages. Now run the other builders (node .claude/build-all.js).`);
