// Builds out-of-cape-town.html and the eight region pages in /out-of-cape-town/ from data.js.
// Run from the site folder:  node .claude/out-of-town/build.js
// The menu and footer are copied from tours.html, so change them there first.
const fs = require('fs'), path = require('path');
const { invite } = require('../partner/invite.js');
const D = __dirname, ROOT = path.resolve(D, '../..');
const { R, INTERESTS, TRIPS, TYPES, EVENTS, SEASONS } = require('./data.js');
const PIC = require('./photos.json'), GEO = require('./geo.json'), COAST = require('./coast.json')[0];
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const slug = (s) => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const under = (s) => slug(s).replace(/-/g, '_');
const geo = (n) => GEO[n] || GEO[n.replace('’', "'")];
const byKey = Object.fromEntries(R.map((r) => [r.key, r]));
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const HOME = { name: 'Home', url: 'index.html' }, MAIN = 'out-of-cape-town.html', page = (k) => `out-of-cape-town/${k}.html`;
const INT = Object.fromEntries(INTERESTS.map((i) => [i[0], i]));

// distance by road and driving time without traffic, rounded to 5
const five = (n) => Math.max(5, Math.round(n / 5) * 5);
const time = (m) => { m = five(m); const h = Math.floor(m / 60), r = m % 60; return h ? `${h} h${r ? ' ' + r : ''}` : `${m} min`; };
const far = (n) => { const g = geo(n); return g ? `${five(g.km)} km · ${time(g.min)}` : ''; };
const map = (q) => 'https://www.google.com/maps/search/?api=1&amp;query=' + encodeURIComponent(q + ', Western Cape, South Africa').replace(/'/g, '%27');

let used;
const icon = (n) => { used.add(n); return `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`; };
const sprite = () => '<!-- Lucide icons (ISC licence) used on this page -->\n<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>\n' + [...used].map((n) => {
  const s = fs.readFileSync(path.join(D, 'icons', n + '.svg'), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  return `<symbol id="i-${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${s.match(/<svg[^>]*>([\s\S]*)<\/svg>/)[1].replace(/\s+/g, ' ').trim()}</symbol>`;
}).join('\n') + '\n</defs></svg>\n';

const src = read('tours.html');
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw Error('missing ' + a); return src.slice(i, j + b.length); };
/* where to stay in each region, from the Stays data: area names there, and the page that lists them */
const SD = require('../stays/data.js');
const SLEEP = { 'cape-peninsula': ['falsebay noordhoek', 'cape-peninsula.html'], 'cape-winelands': ['stellenbosch franschhoek paarl', 'cape-winelands.html'], overberg: ['overberg', 'south-africa.html?area=overberg#listings'], 'west-coast': ['westcoast', 'south-africa.html?area=westcoast#listings'], 'mountain-escapes': ['westcoast', 'south-africa.html?area=westcoast#listings', /Cederberg/], 'garden-route': ['gardenroute', 'garden-route.html'], karoo: ['karoo', 'south-africa.html?area=karoo#listings'] };
const sleep = (key) => {
  const [areas, page, only] = SLEEP[key] || [''], list = areas ? SD.STAYS.filter((x) => areas.split(' ').includes(x.area) && (!only || only.test(x.spot))).filter((x) => key !== 'west-coast' || !/Cederberg/.test(x.spot)).slice(0, 5) : [];
  return list.length ? `<ul class="oc-sleep">${list.map((x) => `<li><a href="stays/${x.id}.html">${x.name.replace(/&/g, '&amp;')}</a><span>${x.spot.replace(/&/g, '&amp;')}</span></li>`).join('')}</ul><div class="cd-links"><a class="is-stay" href="stays/${page}">${only ? 'Stays on the West Coast too' : 'All stays here'}</a></div>`
    : '<p>We do not list a place here yet. The Winelands and the city are both close.</p><div class="cd-links"><a class="is-stay" href="stays/cape-winelands.html">Stays in the Winelands</a><a class="is-stay" href="stays/cape-town.html">Stays in Cape Town</a></div>';
};
const NAV = cut('<nav class="nav"', '\n</nav>').replace(/ aria-current="page"/g, '').replace(/class="drop-link active"/g, 'class="drop-link"').replace(/class="active" /g, '');
const FOOT = cut('<footer class="fx">', '</footer>');
/* The heading colour of each page (--head-* and --tint-* in css/style.css). Never the same one twice in a group. */
const TONE = { 'cape-peninsula': 'lagoon', 'cape-winelands': 'orchid', 'helderberg-elgin': 'leaf', overberg: 'apricot', 'west-coast': 'sun', 'mountain-escapes': 'clay', 'garden-route': 'citrus', karoo: 'coral' };
const toneOf = (k) => { if (!TONE[k]) throw Error('No heading colour for ' + k); return `var(--tint-${TONE[k]})`; };
const RANGE = read('cape-town-beaches.html').match(/<svg class="cd-range"[\s\S]*?<\/svg>/)[0];

function write(file, { title, desc, ld, body, tint, js }) {
  let nav = NAV.replace(`class="drop-link" href="${MAIN}"`, `class="drop-link active"${file === MAIN ? ' aria-current="page"' : ''} href="${MAIN}"`);
  if (file !== MAIN) nav = nav.replace(`<a href="${file}">`, `<a href="${file}" aria-current="page">`);
  if (!nav.includes('drop-link active')) throw Error('menu link not found');
  let h = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=DM+Serif+Display:ital@0;1&display=swap" rel="stylesheet">
<link rel="icon" href="images/logo-ctd-round.webp" type="image/webp">
<link rel="stylesheet" href="css/style.css">
<link rel="stylesheet" href="css/footer.css">
<link rel="stylesheet" href="css/header.css">
<link rel="stylesheet" href="css/pages.css">
<link rel="stylesheet" href="css/directory.css">
<link rel="stylesheet" href="css/out-of-town.css">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<script type="application/ld+json">
${JSON.stringify({ '@context': 'https://schema.org', '@graph': ld })}
</script>
</head>
<body>

${nav}

${sprite()}
<main style="--head:${tint.replace('--tint-', '--head-')};--tint:${tint}">
${body}
</main>

${FOOT}
<script src="js/main.js"></script>
${js ? '<script src="js/out-of-town.js"></script>\n' : ''}</body>
</html>
`;
  // pages in the folder reach the rest of the site one level up
  if (file !== MAIN) h = h.replace(/(href|src)="(?!https?:|mailto:|tel:|#|\.\.\/)([^"]+)"/g, '$1="../$2"');
  fs.mkdirSync(path.dirname(path.join(ROOT, file)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, file), h);
}
const crumbs = (list) => `<nav class="cd-crumbs" aria-label="Breadcrumb"><ol>${list.map((c, i) => `<li>${i === list.length - 1 ? `<span aria-current="page">${esc(c.name)}</span>` : `<a href="${c.url}">${esc(c.name)}</a>`}</li>`).join('')}</ol></nav>`;
const crumbLd = (list) => ({ '@type': 'BreadcrumbList', '@id': '#breadcrumb', itemListElement: list.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name })) });

/* ---------- Pieces used by both kinds of page ---------- */
const eventRow = (e, tag) => {
  const [when, set, name, place, kind, note, regions, months] = e;
  return `<li class="oc-event" data-r="${regions.join(' ')}" data-m="${months.join(' ')}"><p class="oc-when">${esc(when)}</p><div><${tag}>${esc(name)}</${tag}><p>${esc(place)} · ${esc(kind)}.${note ? ' ' + esc(note) : ''}</p></div><span class="oc-state${set ? ' is-set' : ''}">${set ? 'Dates announced' : '2027 dates to come'}</span></li>`;
};
const seasonRow = ([when, name, place, regions, months], tag) => `<li class="oc-event" data-r="${regions.join(' ')}" data-m="${months.join(' ')}"><p class="oc-when">${when}</p><div><${tag}>${esc(name)}</${tag}><p>${esc(place)}.</p></div><span class="oc-state is-season">Season</span></li>`;
const events = (list, tag) => list.map((x) => x.e ? eventRow(x.e, tag) : seasonRow(x.s, tag)).join('\n        ');
const inOrder = (f = () => true) => [...EVENTS.filter((e) => f(e[6])).map((e) => ({ m: e[7][0], e })), ...SEASONS.filter((s) => f(s[3])).map((s) => ({ m: s[4][0], s }))].sort((a, b) => a.m - b.m);

/* ---------- Map: real coastline, real positions ---------- */
function drawMap() {
  const W = 17.42, E = 20.72, N = -31.9, S = -34.98, k = 200, cos = Math.cos(33.5 * Math.PI / 180);
  const X = (lng) => +((lng - W) * cos * k).toFixed(1), Y = (lat) => +((N - lat) * k).toFixed(1), w = X(E), h = Y(S);
  const land = 'M' + COAST.map(([a, b]) => X(a) + ' ' + Y(b)).join('L') + `L${X(26)} ${Y(-34)}V-300H${X(16)}V${Y(COAST[0][1])}Z`;
  const label = { 'Paternoster': 'r', 'Langebaan': 'r', 'Yzerfontein': 'l', 'Darling': 'r', 'Clanwilliam': 'r', 'Citrusdal': 'l', 'Cederberg': 'r', 'Tulbagh': 'l', 'Ceres': 'r', 'Paarl': 'r', 'Stellenbosch': 'b', 'Robertson': 'r', 'Hout Bay': 'l', 'Cape Point': 'l', 'Elgin': 'r', 'Hermanus': 'r', 'Gansbaai': 'b', 'Swellendam': 't', 'Cape Agulhas': 't', 'Arniston': 't' };
  const dots = [], named = [];
  R.filter((r) => !r.far).forEach((r) => r.towns.forEach(([n]) => {
    const g = geo(n), x = X(g.c[1]), y = Y(g.c[0]), at = label[n];
    if (!at) { dots.push(`<circle data-r="${r.key}" cx="${x}" cy="${y}" r="4" fill="${r.color}"/>`); return; }
    const [dx, dy, a] = { r: [10, 5, 'start'], l: [-10, 5, 'end'], t: [0, -11, 'middle'], b: [0, 20, 'middle'] }[at];
    named.push(`<a href="${page(r.key)}#${slug(n)}" data-r="${r.key}"><circle class="oc-hit" cx="${x}" cy="${y}" r="13"/><circle cx="${x}" cy="${y}" r="6" fill="${r.color}"/><text x="${x + dx}" y="${y + dy}" text-anchor="${a}">${n}</text></a>`);
  }));
  const cx = X(18.424), cy = Y(-33.925);
  return `<svg class="oc-map" viewBox="0 0 ${w} ${h}" role="group" aria-label="Map of destinations around Cape Town"><rect width="${w}" height="${h}" fill="#d5eef8"/><path d="${land}" fill="#fff" stroke="#7fa9c4" stroke-width="1.5"/>${dots.join('')}${named.join('')}<g class="oc-city"><circle cx="${cx}" cy="${cy}" r="9" fill="#d62828" stroke="#fff" stroke-width="3"/><text x="${cx - 15}" y="${cy + 5}" text-anchor="end">Cape Town</text></g></svg>`;
}

/* ---------- Main page ---------- */
used = new Set();
{
  const crumb = [HOME, { name: 'Out of Cape Town' }], six = R.filter((r) => !r.far), more = R.filter((r) => r.far);
  const hexAlt = { 'cape-peninsula': 'The rocky headland at Cape Point', 'cape-winelands': 'Rows of vines', 'helderberg-elgin': 'Mountains above the coast road', overberg: 'African penguins on the shore', 'west-coast': 'Kitesurfers on the lagoon', 'mountain-escapes': 'Orange sandstone rocks' };
  const hexAt = { 'cape-winelands': 'top', 'west-coast': 'left-top', 'mountain-escapes': 'right-top', 'cape-peninsula': 'left-low', overberg: 'right-low', 'helderberg-elgin': 'low' };
  const n = R.reduce((a, r) => a + r.towns.length, 0);
  const card = (r, i) => `<li class="oc-card"><img src="images/oc_card_${under(r.key)}.jpg" alt="${esc(PIC['card_' + under(r.key)])}" width="800" height="560" loading="lazy"><div><h3><a href="${page(r.key)}">${esc(r.name)}</a></h3><p>${esc(r.card)}</p><span class="oc-names">${r.towns.slice(0, 5).map((t) => t[0]).join(' · ')}${r.towns.length > 5 ? ' and more' : ''}</span></div></li>`;
  const entry = (r) => ([name, tags, line, , k]) => `<li class="oc-place" data-i="${tags}" data-k="${esc(k || '')}"${slug(name) === r.old ? '' : ` id="${slug(name)}"`}>${icon(INT[tags.split(' ')[0]][3])}<div><h4><a href="${page(r.key)}#${slug(name)}">${name}</a></h4><p>${esc(line)}</p>${far(name) ? `<span>${far(name)}</span>` : ''}</div></li>`;
  const trip = ([id, type, name, key, long, dist, stops, text, img, alt, tour]) => `<article class="oc-trip" id="${id}" data-type="${type}"><img src="images/${img}" alt="${esc(alt)}" width="800" height="560" loading="lazy"><div><p class="oc-type">${TYPES[type]}</p><h3>${esc(name)}</h3><p class="oc-facts"><b>${long}</b> ${dist}</p><p>${esc(text)}</p><ol>${stops.map((s) => `<li>${s}</li>`).join('')}</ol><div class="cd-links">${tour ? `<a class="is-tour" href="${tour}">See the tour<span class="sr-only">: ${esc(name)}</span></a>` : ''}<a href="${page(key)}">About ${esc(byKey[key].short)}</a></div></div></article>`;
  const PLAN = [
    ['route', 'Which road', 'The N1 goes inland past Paarl, and the N2 runs east over Sir Lowry’s Pass. The N7 heads north to the Cederberg. The R27 follows the West Coast, and Route 62 is the inland road to Oudtshoorn.', ['See the road trips', '#road-trips']],
    ['car', 'Car hire', 'The easiest way to see the regions. Hire at Cape Town International Airport, and ask about the one-way fee if you want to hand the car back in George.', ['How to get around', 'plan-your-trip/getting-around.html']],
    ['train-front', 'Without a car', 'MyCiTi buses go to Hout Bay and Melkbosstrand. Metrorail lines run towards Simon’s Town, Strand, Stellenbosch, Paarl and Wellington, but services change, so check on the day. For everywhere else, a tour is the simplest answer.', ['Day tours', 'tours/outside-cape-town.html']],
    ['sun', 'Best seasons', 'Harvest from February to April. Whales from June to November. Flowers in August and September. The Karoo and Cederberg are very hot in summer.', ['Month by month', 'events-calendar.html']],
    ['info', 'On the road', 'Fill up before long empty stretches, avoid country roads after dark, and check the weather before you take a mountain pass.', ['Safety advice', 'plan-your-trip/safety.html']],
    ['user', 'Step-free visits', 'Access differs from place to place, so phone ahead. At Cape Point, the funicular saves most of the climb to the lighthouse.', ['Ask us about access', 'contact.html']]];
  const CATS = [['utensils', 'Restaurants and cafés'], ['grape', 'Wine estates'], ['route', 'Tour operators'], ['landmark', 'Tourist attractions'], ['mountain', 'Adventure companies'], ['bird', 'Nature and wildlife experiences'], ['compass', 'Local guides'], ['bus', 'Transport providers'], ['party-popper', 'Event organisers'], ['store', 'Artisans and local businesses']];
  const body = `
<header class="oc-hero">
  <div class="container">
    <div class="oc-say">
      ${crumbs(crumb)}
      <h1>Beyond the City. Discover More of the Cape.</h1>
      <p class="cd-intro">From coastal villages and wine country to mountain escapes and spectacular natural landscapes, discover the remarkable destinations waiting just beyond Cape Town.</p>
      <form class="oc-search" id="ocSearch" role="search" aria-label="Search the towns" action="#directory">
        ${icon('search')}<label class="sr-only" for="ocq">Search destinations</label>
        <input id="ocq" type="search" name="q" list="ocNames" placeholder="Try “Hermanus” or “penguins”" autocomplete="off">
        <button type="submit">Search</button>
      </form>
      <datalist id="ocNames">${R.flatMap((r) => [r.name, ...r.towns.map((t) => t[0])]).map((x) => `<option value="${esc(x)}"></option>`).join('')}</datalist>
      <div class="oc-go"><a class="btn btn-primary" href="#regions">Explore Destinations</a><a class="btn oc-white" href="#road-trips">Discover Day Trips</a></div>
    </div>
    <div class="oc-comb">
      ${six.map((r) => `<a class="oc-hex is-${hexAt[r.key]}" href="${page(r.key)}"><img src="images/oc_hex_${under(r.key)}.jpg" alt="${hexAlt[r.key]}" width="520" height="450"><span>${esc(r.short)}</span></a>`).join('\n      ')}
      <div class="oc-hex is-centre"><img src="images/oc_hex_centre.jpg" alt="An open road curving towards the mountains" width="520" height="450"></div>
    </div>
  </div>
  ${RANGE}
</header>

<section class="oc-sec" id="regions">
  <div class="container">
    <h2>Six regions, all within reach</h2>
    <p class="oc-lead">Pick one for a day, or join two for a weekend.</p>
    <ul class="oc-cards">
      ${six.map(card).join('\n      ')}
    </ul>
    <h3 class="oc-sub">Have more time? Keep going</h3>
    <ul class="oc-cards is-wide">
      ${more.map(card).join('\n      ')}
    </ul>
  </div>
</section>

<section class="oc-sec is-tint" id="interests">
  <div class="container">
    <h2>What do you feel like doing?</h2>
    <p class="oc-lead">Choose one, and the list below shows only the places that suit.</p>
    <ul class="oc-interests">
      ${INTERESTS.map(([k, name, line, ic]) => `<li id="exp-${k}"><a href="${k === 'festivals' ? '#whats-on' : `?interest=${k}#directory`}"${k === 'festivals' ? '' : ` data-interest="${k}"`}>${icon(ic)}<b>${esc(name)}</b><span>${esc(line)}</span></a></li>`).join('\n      ')}
    </ul>
  </div>
</section>

<section class="oc-sec" id="road-trips">
  <div class="container">
    <h2>Day trips and weekend escapes</h2>
    <p class="oc-lead">Eight routes, from half a day to a full week.</p>
    <div class="cd-chips" data-trips role="group" aria-label="Filter trips by length"><button type="button" data-type="" aria-pressed="true">All trips</button>${Object.entries(TYPES).map(([k, v]) => `<button type="button" data-type="${k}" aria-pressed="false">${v}s</button>`).join('')}</div>
    <div class="oc-trips">
      ${TRIPS.map(trip).join('\n      ')}
    </div>
    <p class="oc-small">Distances are by road from the centre of Cape Town. <a href="trip-planner.html">Build your own plan with the Trip Planner</a>.</p>
  </div>
</section>

<section class="oc-sec is-tint" id="directory">
  <div class="container">
    <h2>Every destination, by region</h2>
    <p class="oc-lead">${n} places. Times are for quiet roads from the centre of Cape Town, so allow more in rush hour and on holiday weekends.</p>
    <div class="oc-tools">
      <form id="ocFilter" role="search"><label class="sr-only" for="ocf">Search this list</label>${icon('search')}<input id="ocf" type="search" placeholder="Search this list" autocomplete="off"></form>
      <label><span class="sr-only">Region</span><select id="ocRegion"><option value="">All regions</option>${R.map((r) => `<option value="${r.key}">${esc(r.name)}</option>`).join('')}</select></label>
      <label><span class="sr-only">Interest</span><select id="ocInterest"><option value="">All interests</option>${INTERESTS.filter((i) => i[0] !== 'festivals').map((i) => `<option value="${i[0]}">${esc(i[1])}</option>`).join('')}</select></label>
      <button type="button" class="cd-reset" id="ocClear" hidden>Clear</button>
    </div>
    <p class="cd-count" id="ocCount" role="status">${n} places</p>
    <div class="oc-dir">
      ${R.map((r) => `<section class="oc-group" id="${r.old}" data-r="${r.key}" data-k="${esc(r.name)}"><h3><a href="${page(r.key)}">${esc(r.name)}</a></h3><ul>
        ${r.towns.map(entry(r)).join('\n        ')}
      </ul></section>`).join('\n      ')}
    </div>
    <div class="cd-none" id="ocNone" hidden><h3>Nothing matches that yet</h3><p>Try a town, a region or a word like “whales”.</p><button type="button" class="btn btn-primary">Show everything</button></div>
  </div>
</section>

<section class="oc-sec" id="whats-on">
  <div class="container">
    <h2>What’s on outside Cape Town</h2>
    <p class="oc-lead">We only show dates the organisers have announced. Checked on 26 December 2026; look again before you book.</p>
    <div class="oc-tools" id="ocEvents">
      <label><span class="sr-only">Region</span><select data-f="r"><option value="">All regions</option>${R.map((r) => `<option value="${r.key}">${esc(r.name)}</option>`).join('')}</select></label>
      <label><span class="sr-only">Month</span><select data-f="m"><option value="">Any month</option>${MONTHS.map((m, i) => `<option value="${i + 1}">${m}</option>`).join('')}</select></label>
      <p class="cd-count" role="status"></p>
    </div>
    <ul class="oc-events">
        ${events(inOrder(), 'h3')}
    </ul>
    <p class="oc-empty" hidden>Nothing listed for that choice. <a href="events-calendar.html">See the Events Calendar for Cape Town</a>.</p>
  </div>
</section>

<section class="oc-sec is-tint" id="plan">
  <div class="container">
    <h2>Plan your journey</h2>
    <div class="oc-plan">
      <figure>${drawMap()}<figcaption><ul>${six.map((r) => `<li><a href="${page(r.key)}" data-r="${r.key}"><i style="background:${r.color}"></i>${esc(r.short)}</a></li>`).join('')}</ul>The Garden Route and Karoo lie further east, off this map. Coastline: Natural Earth.</figcaption></figure>
      <div class="oc-advice">
        ${PLAN.map(([ic, t, p, l]) => `<article>${icon(ic)}<div><h3>${t}</h3><p>${esc(p)}</p><a class="cd-plain" href="${l[1]}">${l[0]}</a></div></article>`).join('\n        ')}
      </div>
    </div>
  </div>
</section>

<div id="businesses">${invite('out-of-cape-town')}</div>

<section class="next-step oc-last">
  <img src="images/sw_open_road.jpg" alt="" loading="lazy">
  <div class="container">
    <h2>Ready to leave the city?</h2>
    <p>Join a guided day trip, or stay a night or two and take it slowly.</p>
    <a href="tours/outside-cape-town.html" class="btn btn-primary">See Day Tours</a>
    <a href="stays.html" class="btn oc-white">Find a Stay</a>
  </div>
</section>
CREDITS`;
  const desc = 'Discover destinations outside Cape Town, from the Cape Winelands and West Coast to the Overberg, Whale Coast and surrounding mountain escapes. Find attractions, activities, day trips and local tourism businesses.';
  write(MAIN, { title: 'Out of Cape Town | Discover the Surrounding Cape & Beyond', desc, tint: 'var(--tint-sea)', js: true, body: body.replace('CREDITS', ''),
    ld: [{ '@type': 'CollectionPage', name: 'Out of Cape Town', description: desc, breadcrumb: { '@id': '#breadcrumb' }, mainEntity: { '@id': '#list' } }, crumbLd(crumb),
      { '@type': 'ItemList', '@id': '#list', itemListElement: R.map((r, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'TouristDestination', name: r.name, description: r.card } })) },
      ...EVENTS.filter((e) => e[1]).map((e) => { const [a, b] = e[8].split('/'); return { '@type': 'Event', name: e[2], startDate: a, endDate: b, eventStatus: 'https://schema.org/EventScheduled', location: { '@type': 'Place', name: e[3], address: { '@type': 'PostalAddress', addressRegion: 'Western Cape', addressCountry: 'ZA' } } }; })] });
}

/* ---------- Region pages: one template ---------- */
const CITY = { 'Hout Bay': 'cape-town-neighbourhoods.html#hout-bay', 'Noordhoek': 'cape-town-neighbourhoods.html#noordhoek', 'Kommetjie': 'cape-town-neighbourhoods.html#kommetjie', 'Fish Hoek': 'cape-town-neighbourhoods.html#fish-hoek', 'Kalk Bay': 'explore-cape-town.html#kalk-bay', 'St James': 'cape-town-beaches.html#st-james', 'Simon’s Town': 'cape-town-neighbourhoods.html#simons-town', 'Boulders Beach': 'cape-town-attractions.html#boulders-beach', 'Cape Point': 'cape-town-attractions.html#cape-point' };
const LISTS = [['attractions', 'Attractions', 'landmark'], ['activities', 'Things to do', 'compass'], ['food', 'Food and drink', 'utensils'], ['nature', 'Nature and the outdoors', 'mountain'], ['history', 'History and heritage', 'castle'], ['markets', 'Markets and local makers', 'shopping-basket']];
const CREDIT = { 'bct_route62.jpg': 'Route 62 by Hendrik van den Berg (CC BY 3.0)', 'bct_wellington.jpg': 'Bainskloof Pass by A3alb (CC BY-SA 4.0)', 'bct_stanford.jpg': 'Stanford by Rooiratel (CC BY-SA 4.0)', 'bct_struisbaai.jpg': 'Struisbaai by Hendrik van den Berg (CC BY 3.0)', 'bct_cape_agulhas.jpg': 'Cape Agulhas by Josep M. Gracia (CC BY-SA 4.0)', 'bct_swellendam.jpg': 'Swellendam by Zaian (CC BY-SA 3.0)', 'bct_melkbosstrand.jpg': 'Melkbosstrand by Ossewa (CC BY 4.0)', 'bct_saldanha_bay.jpg': 'Saldanha Bay by Bob Adams (CC BY-SA 2.0)', 'bct_tsitsikamma.jpg': 'Storms River Mouth by Ossewa (CC BY-SA 4.0)', 'bct_mossel_bay.jpg': 'Mossel Bay by Satdeep Gill (CC BY-SA 4.0)', 'bct_george.jpg': 'George by Bernard Dupont (CC BY-SA 2.0)', 'bct_wilderness.jpg': 'Wilderness by Bernard Dupont (CC BY-SA 2.0)', 'bct_sedgefield.jpg': 'Sedgefield lagoon by Graham Bawden (CC BY-SA 4.0)', 'bct_knysna.jpg': 'Knysna Heads by Dietmar Rabich (CC BY-SA 4.0)', 'bct_plettenberg.jpg': 'Plettenberg Bay by Ad Meskens (CC BY-SA 4.0)', 'bct_swartberg.jpg': 'Swartberg Pass by LouisOelofse (CC BY 4.0)', 'bct_cango_caves.jpg': 'Cango Caves by Dariusz Jemielniak (CC BY-SA 4.0)', 'bct_prince_albert.jpg': 'Prince Albert by Charlesall (CC BY-SA 3.0)', 'bct_matjiesfontein.jpg': 'Matjiesfontein by Gary Bembridge (CC BY 2.0)', 'oc_town_robertson.jpg': 'Robertson by A3alb (CC BY-SA 4.0)', 'oc_town_strand.jpg': 'Strand by Aerial Picture and Video (CC BY-SA 4.0)', 'oc_town_beaufort_west.jpg': 'Beaufort West by Lugerda (CC BY-SA 3.0)', 'oc_town_wupperthal.jpg': 'Eselbank Pass by Brita Lomba (CC BY-SA 4.0)' };
for (const r of R) {
  used = new Set();
  const crumb = [HOME, { name: 'Out of Cape Town', url: MAIN }, { name: r.name }], u = under(r.key);
  const head = r.head || ['oc_head_' + u + '.jpg', PIC['head_' + u]];
  const shots = [head[0]], lists = LISTS.filter(([k]) => r.lists[k]), ev = inOrder((x) => x.includes(r.key)), trips = r.trips.map((id) => TRIPS.find((t) => t[0] === id));
  const town = ([name, tags, , text, , img, alt]) => {
    const f = img || (PIC['town_' + under(name)] && 'oc_town_' + under(name) + '.jpg'); if (f) shots.push(f);
    return `<li class="cd-card" id="${slug(name)}">${f ? `<img class="cd-pic" src="images/${f}" alt="${esc(alt || PIC['town_' + under(name)])}" width="640" height="440" loading="lazy">` : '<div class="cd-pic is-empty"></div>'}<h3>${icon(INT[tags.split(' ')[0]][3])}<span>${name}</span></h3>${far(name) ? `<span class="oc-far">${far(name)} from the city</span>` : ''}<p>${esc(text)}</p><div class="cd-links">${CITY[name] ? `<a href="${CITY[name]}">Read more<span class="sr-only"> about ${name}</span></a>` : ''}<a class="is-map" href="${map(name)}" target="_blank" rel="noopener">Map<span class="sr-only"> of ${name} (opens in a new tab)</span></a></div></li>`;
  };
  const item = ([name, text, where, l]) => `<li><h4>${where && where !== name ? `${esc(name)} <a href="#${slug(where)}">${where}</a>` : esc(name)}</h4><p>${esc(text)}${l ? ` <a href="${l[1]}">${esc(l[0])}</a>` : ''}</p></li>`;
  const jumps = [['places', 'Destinations'], ...(lists.length ? [['directory', 'What to see and do']] : []), ...(ev.length ? [['whats-on', 'What’s on']] : []), ['trips', 'Trips and tours'], ['stay', 'Where to stay']];
  const body = `
<header class="cd-head cd-head--tone oc-head">
  <div class="container">
    <div>
      ${crumbs(crumb)}
      <h1>${esc(r.name)}</h1>
      <p class="cd-intro">${esc(r.intro)}</p>
      <p class="oc-best">${icon('sun')}<span><b>Best time</b> ${esc(r.best)}</span></p>
    </div>
    <img class="oc-photo" src="images/${head[0]}" alt="${esc(head[1])}" width="1200" height="860">
  </div>
  ${RANGE}
</header>

<nav class="oc-jump" aria-label="On this page"><div class="container">${jumps.map(([id, t]) => `<a href="#${id}">${t}</a>`).join('')}</div></nav>
${r.notice ? `
<div class="oc-warn"><div class="container"><p class="oc-notice">${icon('info')}<span><b>${r.notice[0]}.</b> ${r.notice[1]} <a href="${r.notice[3]}" target="_blank" rel="noopener">${r.notice[2]}</a></span></p></div></div>
` : ''}
<section class="oc-sec" id="places">
  <div class="container">
    <h2>Where to go</h2>
    <p class="oc-lead">${esc(r.lead)}</p>
    <ul class="cd-grid">
      ${r.towns.map(town).join('\n      ')}
    </ul>
  </div>
</section>
${lists.length ? `
<section class="oc-sec is-tint" id="directory">
  <div class="container">
    <h2>What to see and do</h2>
    <p class="oc-lead">Check opening times and fees with each place before you go.</p>
    <div class="oc-lists">
      ${lists.map(([k, t, ic]) => `<section id="${k}"><h3>${icon(ic)}${t}</h3><ul>
        ${r.lists[k].map(item).join('\n        ')}
      </ul></section>`).join('\n      ')}
    </div>
  </div>
</section>
` : ''}${ev.length ? `
<section class="oc-sec" id="whats-on">
  <div class="container">
    <h2>What’s on</h2>
    <p class="oc-lead">Dates come from the organisers. <a href="${MAIN}#whats-on">See every region</a>.</p>
    <ul class="oc-events">
        ${events(ev, 'h3')}
    </ul>
  </div>
</section>
` : ''}
<section class="oc-sec is-tint" id="trips">
  <div class="container oc-two">
    <div>
      <h2>Make a trip of it</h2>
      ${trips.map((t) => `<article class="oc-route"><h3>${esc(t[2])}</h3><p class="oc-facts"><b>${t[4]}</b> ${t[5]}</p><p>${esc(t[7])}</p><ol>${t[6].map((s) => `<li>${s}</li>`).join('')}</ol><a class="cd-plain" href="${MAIN}#${t[0]}">Compare with other trips</a></article>`).join('\n      ')}
    </div>
    <div>
      <article class="oc-box"><h3>Guided tours</h3>${r.tours.length ? `<p>Let someone else do the driving.</p><div class="cd-links">${r.tours.map((t) => `<a class="is-tour" href="${t[1]}">${esc(t[0])}</a>`).join('')}</div>` : `<p>We don’t have a tour here yet. Tell us what you would like, and we will help you plan it.</p><div class="cd-links"><a href="contact.html?about=trip">Ask us</a><a class="is-tour" href="tours/outside-cape-town.html">Other day tours</a></div>`}</article>
      <article class="oc-box" id="stay"><h3>Where to stay</h3>${sleep(r.key)}</article>
    </div>
  </div>
</section>

<section class="cd-more" aria-labelledby="more-h">
  <div class="container">
    <h2 id="more-h">Where next?</h2>
    <ul class="oc-next">
      ${r.related.map((k) => byKey[k]).map((x) => `<li><a href="${page(x.key)}"><img src="images/oc_menu_${under(x.key)}.jpg" alt="" width="420" height="270" loading="lazy"><b>${esc(x.name)}</b><span>${esc(x.line)}</span></a></li>`).join('\n      ')}
    </ul>
  </div>
</section>

${invite('out-of-cape-town/' + r.key)}
${shots.some((s) => CREDIT[s]) ? `<p class="oc-credits container">Photos via Wikimedia Commons: ${shots.filter((s) => CREDIT[s]).map((s) => CREDIT[s]).join('; ')}. Other photos from Unsplash and the Cape Town Discovery library.</p>` : ''}`;
  const desc = `${r.card} Towns, things to see and do, trips and tours, with driving times from Cape Town.`;
  write(page(r.key), { title: `${r.name}: What to See and Do | Out of Cape Town`, desc, tint: toneOf(r.key), js: false, body,
    ld: [{ '@type': 'TouristDestination', name: r.name, description: r.intro, includesAttraction: r.towns.map((t) => ({ '@type': 'TouristAttraction', name: t[0], description: t[2], ...(geo(t[0]) ? { geo: { '@type': 'GeoCoordinates', latitude: geo(t[0]).c[0], longitude: geo(t[0]).c[1] } } : {}) })) }, { ...crumbLd(crumb) }] });
}
console.log('built', 1 + R.length, 'pages');
require('../search/build.js'); // keep the site search up to date
