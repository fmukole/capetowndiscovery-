// Builds the Stays section from data.js: stays.html, and in stays/ five kinds, six destinations and one page per place.
// Run from the site folder:  node .claude/stays/build.js
// The menu and footer come from tours.html, so run this one after the other builders when they change.
const fs = require('fs'), path = require('path');
const { invite } = require('../partner/invite.js');
const ROOT = path.resolve(__dirname, '../..'), ICONS = path.join(__dirname, '../out-of-town/icons'), MAIN = 'stays.html';
const { CHECKED, LEVELS, TYPES, DESTS, AREAS, PLACE, NEEDS, STAYS } = require('./data.js');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const at = (f) => path.join(ROOT, f), exists = (f) => fs.existsSync(at(f));
let used;
const icon = (n) => { used.add(n); return `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`; };
const sprite = () => `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${[...used].map((n) => `<symbol id="i-${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${fs.readFileSync(path.join(ICONS, n + '.svg'), 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, '').replace(/\s*\n\s*/g, '')}</symbol>`).join('')}</defs></svg>`;

/* ---------- Checks ---------- */
const PLANS = ['featured', 'sponsored', 'premium'], ids = new Set([...Object.values(TYPES).map((t) => t.page), ...Object.keys(DESTS)]);
for (const x of STAYS) {
  const bad = (why) => { throw Error(`${x.id}: ${why}`); };
  if (ids.has(x.id)) bad('id used twice'); ids.add(x.id);
  if (!LEVELS[x.level]) bad('unknown level'); if (!AREAS[x.area] || !PLACE[x.area]) bad('unknown area');
  if (x.needs.some((n) => !NEEDS[n])) bad('unknown need'); if (!x.type.length || x.type.some((t) => !TYPES[t])) bad('unknown type');
  if (x.img && (!exists('images/' + x.img) || !x.alt)) bad('photo or its description missing');
  if ((x.gallery || []).some(([f, a]) => !exists('images/' + f) || !a)) bad('gallery photo or its description missing');
  if (x.plan && !PLANS.includes(x.plan)) bad('unknown plan'); if (!x.pin || x.pin[0] > -7 || x.pin[1] < 9) bad('position missing or wrong');
  Object.assign(x, PLACE[x.area], { url: `stays/${x.id}.html` });
}
const SHORT = { overberg: 'Whale Coast', westcoast: 'West Coast', easterncape: 'Eastern Cape', kruger: 'Kruger', kzn: 'KwaZulu-Natal' };
const AREA_ORDER = Object.keys(AREAS), rank = (x) => (x.plan ? PLANS.length - PLANS.indexOf(x.plan) : 0);
const places = (n) => `${n} ${n === 1 ? 'place' : 'places'}`;
const inDest = (k) => (x) => k === 'south-africa' ? x.country === 'South Africa' : x.dest === k;
const ownAreas = (k) => AREA_ORDER.filter((a) => PLACE[a].dest === k);
const ask = (x) => `contact.html?about=stay&amp;item=${encodeURIComponent(x.name).replace(/'/g, '%27')}#contactForm`;

/* ---------- Page frame ---------- */
const src = fs.readFileSync(at('tours.html'), 'utf8').replace(/\r\n/g, '\n');
const cut = (x, y) => { const i = src.indexOf(x), j = src.indexOf(y, i); if (i < 0 || j < 0) throw Error('missing ' + x); return src.slice(i, j + y.length); };
const NAV = cut('<nav class="nav"', '\n</nav>').replace(/ aria-current="page"/g, '').replace(/class="drop-link active"/g, 'class="drop-link"').replace(/class="active" /g, '');
const FOOT = cut('<footer class="fx">', '</footer>');
const HOME = `<a class="drop-link" href="${MAIN}">Stays</a>`;
if (!NAV.includes(HOME)) throw Error('Stays is missing from the menu in tours.html');
const deep = (html) => html.replace(/\b(href|src|action)="(?!https?:|#|mailto:|tel:|\/|data:|\.\.\/)([^"]*)"/g, '$1="../$2"');
const built = [];
/* The heading colour of each page (--head-* and --tint-* in css/style.css). Never the same one twice in a group. */
const TONE = { 'hotels-resorts': 'lagoon', 'guesthouses-b-and-bs': 'rose', 'self-catering': 'citrus', 'safari-lodges': 'clay', 'boutique-luxury': 'orchid', 'cape-town': 'coral', 'cape-peninsula': 'sage', 'cape-winelands': 'lilac', 'garden-route': 'leaf', 'south-africa': 'apricot', 'southern-africa': 'sun' };
const toneOf = (k) => { if (!TONE[k]) throw Error('No heading colour for ' + k); return `var(--tint-${TONE[k]})`; };
const RANGE = '<svg class="cd-range" viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden="true"><path d="M-10 170V146C70 138 120 118 162 92L214 44 244 66 270 82 304 74 332 36 352 27 470 24 600 27 702 23 728 40 762 92 838 122 884 98 922 52 938 41 956 54 984 92C1040 112 1100 98 1160 95 1240 94 1300 122 1350 142L1450 150V170Z"/></svg>';
function write(file, { title, desc, crumbs, graph = [], body, img, tint = 'var(--tint-sand)' }) {
  const sub = file.includes('/');
  const nav = NAV.replace(HOME, `<a class="drop-link active" href="${MAIN}"${file === MAIN ? ' aria-current="page"' : ''}>Stays</a>`).replace(`<a href="${file}">`, `<a href="${file}" aria-current="page">`);
  const ld = [{ '@type': 'BreadcrumbList', itemListElement: crumbs.map(([n], i) => ({ '@type': 'ListItem', position: i + 1, name: n })) }, ...graph];
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=DM+Serif+Display:ital@0;1&display=swap" rel="stylesheet">
<link rel="icon" href="images/logo-ctd-round.webp" type="image/webp">
${['style', 'footer', 'header', 'pages', 'directory', 'out-of-town', 'stays'].map((c) => `<link rel="stylesheet" href="css/${c}.css">`).join('\n')}
<title>${esc(title)} | Cape Town Discovery</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">${img ? `
<meta property="og:image" content="images/${img}">` : ''}
<script type="application/ld+json">
${JSON.stringify({ '@context': 'https://schema.org', '@graph': ld })}
</script>
</head>
<body>

${nav}

${sprite()}
<main class="st" style="--head:${tint.replace('--tint-', '--head-')};--tint:${tint}">
${body}
</main>

${FOOT}
<script src="js/main.js"></script>
<script src="js/stays.js"></script>
</body>
</html>
`;
  fs.mkdirSync(path.dirname(at(file)), { recursive: true });
  fs.writeFileSync(at(file), sub ? deep(html) : html); built.push(file);
}
const crumb = (list) => `<nav class="cd-crumbs" aria-label="Breadcrumb"><ol>${list.map(([n, u]) => `<li>${u ? `<a href="${u}">${esc(n)}</a>` : `<span aria-current="page">${esc(n)}</span>`}</li>`).join('')}</ol></nav>`;
const collection = (name, desc, list) => [{ '@type': 'CollectionPage', name, description: desc, mainEntity: { '@type': 'ItemList', numberOfItems: list.length, itemListElement: list.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.name })) } }];

/* ---------- The parts ---------- */
const photo = (x, w = 600, h = 400) => x.img ? `<img src="images/${x.img}" alt="${esc(x.alt)}" width="${w}" height="${h}" loading="lazy">` : '<span class="st-nophoto">Photo to come</span>';
const card = (x) => `
      <article class="st-card" id="${x.id}" data-area="${x.area}" data-dest="${x.dest}" data-country="${x.country.toLowerCase().replace(/ /g, '-')}" data-type="${x.type.join(' ')}${/hostel|backpacker/i.test(x.kind) ? ' hostel' : ''}" data-budget="${x.level}" data-needs="${x.needs.join(' ')}" data-name="${esc(x.name)}">
        <div class="st-pic">${photo(x)}${x.plan ? `<span class="st-plan">${x.plan === 'sponsored' ? 'Sponsored' : 'Featured'}</span>` : ''}${x.near ? '<span class="st-near">Photo of the area</span>' : ''}</div>
        <div class="st-text">
          <p class="st-kind">${esc(x.kind)}</p>
          <h3><a href="${x.url}">${esc(x.name)}</a></h3>
          <p class="st-spot">${esc(x.spot)}${x.country === 'South Africa' ? '' : `, ${esc(x.country)}`}</p>
          <p class="st-line">${esc(x.text)}</p>
          <p class="st-foot"><span>${esc(LEVELS[x.level][0])}</span><span>Price on request</span></p>
        </div>
      </article>`;
const opt = (v, n) => `<option value="${v}">${esc(n)}</option>`;
const whereOptions = (list, any) => {
  const has = (a) => list.some((x) => x.area === a), za = AREA_ORDER.filter((a) => PLACE[a].country === 'South Africa' && has(a)), out = AREA_ORDER.filter((a) => PLACE[a].country !== 'South Africa' && has(a));
  const wide = (k, n) => list.some((x) => x.dest === k) && ownAreas(k).filter(has).length > 1 && list.some((x) => x.dest !== k) ? opt(k, n) : '';
  const zaOpts = (za.length && out.length ? opt('south-africa', 'All of South Africa') : '') + wide('cape-town', 'All of Cape Town') + wide('cape-peninsula', 'All of the Cape Peninsula') + wide('cape-winelands', 'All of the Cape Winelands') + za.map((a) => opt(a, AREAS[a][0])).join('');
  return opt('', any) + (za.length && out.length ? `<optgroup label="South Africa">${zaOpts}</optgroup><optgroup label="Other countries">${out.map((a) => opt(a, AREAS[a][0])).join('')}</optgroup>` : zaOpts + out.map((a) => opt(a, AREAS[a][0])).join(''));
};
const typeOptions = (list, any) => opt('', any) + Object.entries(TYPES).filter(([k]) => list.some((x) => x.type.includes(k))).map(([k, t]) => opt(k, t.name)).join('') + (list.some((x) => /hostel|backpacker/i.test(x.kind)) ? opt('hostel', 'Hostels & Backpackers') : '');
const pick = (key, label, options) => `<div class="st-field"><label for="st-${key}">${label}</label><select id="st-${key}" data-pick="${key}">${options}</select></div>`;
function listing(all, { heading, lead, skip = '' }) {
  const list = [...all].sort((a, b) => rank(b) - rank(a)), manyAreas = new Set(list.map((x) => x.area)).size > 1;
  const chips = Object.entries(NEEDS).filter(([k]) => { const n = list.filter((x) => x.needs.includes(k)).length; return n && n < list.length; });
  const levels = Object.entries(LEVELS).filter(([k]) => list.some((x) => x.level === k));
  return `
<section class="oc-sec st-find" id="places" data-stays>
  <div class="container">
    <h2>${esc(heading)}</h2>
    <p class="oc-lead">${lead}</p>
    <div class="st-tools" data-tools hidden>
      <div class="st-picks">
        ${manyAreas ? pick('area', 'Where', whereOptions(list, 'Anywhere')) : ''}
        ${skip === 'type' ? '' : pick('type', 'Kind of place', typeOptions(list, 'Any kind'))}
        ${levels.length > 1 ? pick('budget', 'Budget', opt('', 'Any budget') + levels.map(([k, [n]]) => opt(k, n)).join('')) : ''}
        <div class="st-field"><label for="st-sort">Sort by</label><select id="st-sort" data-sort>${opt('', 'Recommended')}${opt('name', 'Name, A to Z')}</select></div>
      </div>
      <div class="cd-chips" role="group" aria-label="What matters to you">${chips.map(([k, [n, , i]]) => `<button type="button" data-need="${k}" aria-pressed="false">${icon(i)}${esc(n)}</button>`).join('')}</div>
    </div>
    <div class="st-bar" id="listings"><p data-count aria-live="polite">${places(list.length)}</p><button type="button" class="st-clear" data-clear hidden>Show all again</button><p class="st-trip" data-trip hidden></p></div>
    <div class="st-grid" data-grid>${list.map(card).join('')}
    </div>
    <p class="st-more" data-more-wrap hidden><button type="button" class="btn btn-outline-dark" data-show-more>Show more places</button></p>
    <div class="st-none" data-none hidden><p>No place on this list matches all of that. Take one choice away, or <a href="contact.html?about=stay#contactForm">tell us what you need</a> and we will look further.</p></div>
    <p class="st-note">These are suggestions, checked on ${CHECKED}. We do not own these places, and being listed does not mean they are partners. Prices change with the season, so they are always on request. Confirm the details before you pay.</p>
  </div>
</section>`;
}
const lead = (h, intro, img, alt, crumbs, more = '') => `
<header class="cd-head cd-head--tone oc-head">
  <div class="container">
    <div>
      ${crumb(crumbs)}
      <h1>${esc(h)}</h1>
      <p class="cd-intro">${esc(intro)}</p>
      <p class="st-go"><a class="btn btn-primary" href="#places">See the places</a>${more}</p>
    </div>
    <img class="oc-photo" src="images/${img}" alt="${esc(alt)}" width="1200" height="800" fetchpriority="high">
  </div>
  ${RANGE}
</header>`;

/* ---------- 1. All stays ---------- */
used = new Set();
{
  const title = 'Where to Stay in Cape Town and Southern Africa: Hotels, Guesthouses and Safari Lodges';
  const desc = `${STAYS.length} real places to stay, from Cape Town hostels and guesthouses to wine estates, seaside hotels and safari lodges in eight countries. Choose by place, kind and budget.`;
  const START = 'city stellenbosch kruger falsebay namibia overberg waterfront gardenroute kzn westcoast zimbabwe easterncape campsbay karoo botswana seapoint franschhoek zambia south noordhoek paarl mozambique blouberg lesotho township eswatini'.split(' ');
  if (START.length !== AREA_ORDER.length || START.some((a) => !AREAS[a])) throw Error('START must name every area once');
  const byStart = (a, b) => START.indexOf(a.area) - START.indexOf(b.area) || a.near - b.near || !a.img - !b.img;
  // a mixed start: one place from each area in turn, those with their own photo first, so the first screen is not all one city
  const turn = new Map(), mixed = [...STAYS].sort(byStart).map((x) => { const n = (turn.get(x.area) || 0) + 1; turn.set(x.area, n); return [n, x]; }).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
  write(MAIN, { title, desc, img: 'st_land_hero.jpg', crumbs: [['Home'], ['Stays']], graph: collection(title, desc, mixed), body: `
<header class="st-hero">
  <div class="container">
    <div class="st-words">
      ${crumb([['Home', 'index.html'], ['Stays']])}
      <h1>Find your place in Southern Africa</h1>
      <p>From stylish city hotels and coastal guesthouses to countryside retreats and unforgettable safari lodges, discover places to stay that make your journey special.</p>
    </div>
    <img src="images/st_land_hero.jpg" alt="Elephants drinking in front of a tented camp in Hwange, Zimbabwe" width="1920" height="1000" fetchpriority="high">
    <form class="st-search" action="${MAIN}#listings" method="get" role="search" aria-label="Find a place to stay" data-search>
      <div class="st-field"><label for="s-area">Destination</label><select id="s-area" name="area">${whereOptions(STAYS, 'Anywhere')}</select></div>
      <div class="st-field"><label for="s-from">Check-in</label><input type="date" id="s-from" name="from"></div>
      <div class="st-field"><label for="s-to">Check-out</label><input type="date" id="s-to" name="to"></div>
      <div class="st-field"><label for="s-guests">Guests</label><input type="number" id="s-guests" name="guests" min="1" max="30" inputmode="numeric" placeholder="2"></div>
      <div class="st-field"><label for="s-type">Kind of place</label><select id="s-type" name="type">${typeOptions(STAYS, 'Any kind')}</select></div>
      <button class="btn btn-primary" type="submit">Find a place</button>
      <p>We cannot see live rooms or prices. We keep your dates and guests ready for when you ask about a place.</p>
    </form>
  </div>
  ${RANGE}
</header>

<section class="oc-sec" id="kinds">
  <div class="container">
    <h2>What kind of place?</h2>
    <p class="oc-lead">A front desk or a front door key? A kitchen or a waterhole? Start with how you like to travel.</p>
    <ul class="st-kinds">${Object.values(TYPES).map((t, i) => `
      <li><a href="stays/${t.page}.html"><img src="images/${t.img}" alt="${esc(t.alt)}" width="600" height="400" loading="lazy"><b>${esc(t.name)}</b><span>${esc(t.line)}</span><small>${places(STAYS.filter((x) => x.type.includes(Object.keys(TYPES)[i])).length)}</small></a></li>`).join('')}
    </ul>
  </div>
</section>

<section class="oc-sec st-sand" id="destinations">
  <div class="container">
    <h2>Discover where to stay</h2>
    <p class="oc-lead">Begin in Cape Town, drive out for a few nights, or cross a border.</p>
    <div class="st-dests">${Object.entries(DESTS).map(([k, d]) => { const areas = ownAreas(k); return `
      <article><a class="st-dest" href="stays/${k}.html"><img src="images/${d.img}" alt="${esc(d.alt)}" width="600" height="400" loading="lazy"><h3>${esc(d.name)}</h3></a>
        <p>${esc(d.line)}</p>
        ${areas.length > 1 ? `<ul>${areas.map((a) => `<li><a href="stays/${k}.html?area=${a}#listings">${esc(SHORT[a] || AREAS[a][0].replace(/^False Bay: /, ''))}</a></li>`).join('')}</ul>` : `<ul><li><a href="stays/${k}.html">All ${places(STAYS.filter(inDest(k)).length)}</a></li><li><a href="${d.more[0][1]}">${esc(d.more[0][0])}</a></li></ul>`}
      </article>`; }).join('')}
    </div>
  </div>
</section>
${listing(mixed, { heading: 'All places to stay', lead: `Real places only, from a bunk near the surf to a suite above the river. For a price, tell us your dates and we will ask for you.` })}
${invite('stays')}
<section class="next-step oc-last">
  <img src="images/st_hero.jpg" alt="" loading="lazy">
  <div class="container">
    <h2>Found one you like?</h2>
    <p>Send us your dates, the places you liked and a rough budget. We’ll come back with options.</p>
    <a href="contact.html?about=stay#contactForm" class="btn btn-primary">Ask about a stay</a>
    <a href="trip-planner.html" class="btn oc-white">Plan my days</a>
  </div>
</section>` });
}

/* ---------- 2. Five kinds ---------- */
const nextBand = (h, p, a, b) => `
<section class="st-next"><div class="container"><div><h2>${esc(h)}</h2><p>${esc(p)}</p></div><p><a class="btn btn-primary" href="${a[1]}">${esc(a[0])}</a><a class="btn btn-outline-dark" href="${b[1]}">${esc(b[0])}</a></p></div></section>`;
for (const [k, t] of Object.entries(TYPES)) {
  used = new Set();
  const list = STAYS.filter((x) => x.type.includes(k)).sort((a, b) => a.type.indexOf(k) - b.type.indexOf(k)), desc = `${list.length} ${t.name.toLowerCase().replace('b&bs', 'B&Bs')} in Cape Town and Southern Africa. ${t.intro}`;
  const crumbs = [['Home', 'index.html'], ['Stays', MAIN], [t.name]];
  write(`stays/${t.page}.html`, { tint: toneOf(t.page), title: t.title, desc, img: t.img, crumbs, graph: collection(t.title, desc, list), body: `${lead(t.name, t.intro, t.img, t.alt, crumbs)}
<section class="st-tips"><div class="container"><h2 class="sr-only">Good to know</h2><ul>${t.tips.map(([h, p]) => `<li><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('')}</ul></div></section>
${listing(list, { heading: 'Choose your place', lead: 'Choose where, and what you cannot do without.', skip: 'type' })}
<section class="oc-sec st-sand"><div class="container"><h2>Not quite this?</h2><ul class="st-links">${Object.entries(TYPES).filter(([o]) => o !== k).map(([, o]) => `<li><a href="stays/${o.page}.html"><b>${esc(o.name)}</b><span>${esc(o.line)}</span></a></li>`).join('')}</ul></div></section>
${invite('stays/' + t.page)}
${nextBand('Tell us what you have in mind', 'Dates, number of people and a rough budget are enough to begin.', ['Ask about a stay', 'contact.html?about=stay#contactForm'], ['All accommodation', MAIN])}` });
}

/* ---------- 3. Six destinations ---------- */
for (const [k, d] of Object.entries(DESTS)) {
  used = new Set();
  const areas = ownAreas(k), list = STAYS.filter(inDest(k)).sort((a, b) => (b.dest === k) - (a.dest === k)), desc = `${list.length} places to stay ${/peninsula|garden|winelands/.test(k) ? 'on the ' : 'in '}${d.name}. ${d.intro}`.replace('on the Cape Winelands', 'in the Cape Winelands');
  const crumbs = [['Home', 'index.html'], ['Stays', MAIN], [d.name]], also = DESTS[d.also];
  const near = k === 'south-africa' ? ['cape-town', 'cape-peninsula', 'cape-winelands', 'garden-route'] : [];
  write(`stays/${k}.html`, { tint: toneOf(k), title: d.title, desc, img: d.img, crumbs, graph: collection(d.title, desc, list), body: `${lead(d.name, d.intro, d.img, d.alt, crumbs)}
<section class="oc-sec st-guide" id="areas"><div class="container">
  <h2>${areas.length > 1 ? (k === 'southern-africa' ? 'Which country?' : k === 'south-africa' ? 'Which region?' : 'Which part?') : 'Before you choose'}</h2>
  <ul class="st-areas">${near.map((n) => `<li><a href="stays/${n}.html"><b>${esc(DESTS[n].name)}</b><span>${esc(DESTS[n].line)}</span><small>${places(STAYS.filter(inDest(n)).length)}</small></a></li>`).join('')}${areas.length > 1 ? areas.map((a) => `<li><a href="stays/${k}.html?area=${a}#listings"><b>${esc(AREAS[a][0])}</b><span>${esc(AREAS[a][1])}</span><small>${places(STAYS.filter((x) => x.area === a).length)}</small></a></li>`).join('') : `<li class="st-say">${esc(AREAS[areas[0]][2])}</li>`}</ul>
  <p class="st-read">${d.more.map(([n, u]) => `<a href="${u}">${esc(n)}</a>`).join('')}</p>
</div></section>
${listing(list, { heading: `Places to stay ${/peninsula|route/.test(k) ? 'on the' : k === 'cape-winelands' ? 'in the' : 'in'} ${d.name}`, lead: 'Choose what you need. For a price, tell us your dates and we will ask for you.' })}
${invite('stays/' + k)}
${nextBand(`Next: ${also.name}`, also.intro, ['See ' + also.name, `stays/${d.also}.html`], ['All accommodation', MAIN])}` });
}

/* ---------- 4. One page per place ---------- */
const TOWNS = [['Cape Town', -33.93, 18.42], ['Gqeberha', -33.96, 25.6], ['Durban', -29.86, 31.02], ['Johannesburg', -26.2, 28.05], ['Windhoek', -22.56, 17.08], ['Maun', -19.98, 23.42], ['Victoria Falls', -17.93, 25.83], ['Harare', -17.83, 31.05], ['Vilanculos', -22, 35.31], ['Lusaka', -15.39, 28.32], ['Knysna', -34.04, 23.05], ['Hermanus', -34.42, 19.24], ['Clanwilliam', -32.18, 18.89]];
const X = (lon) => (lon - 9) * 27.3 / 900, Y = (lat) => (-7 - lat) * 30 / 870;
function map(x) {
  const [lat, lon] = x.pin, close = lat < -31.5 && lon < 25, z = close ? 4.2 : 1.9, H = .62; // the window is 1 wide and .62 high; the map inside is z wide
  const h = z * 870 / 900, L = Math.min(Math.max(X(lon) * z - .5, 0), z - 1), T = Math.min(Math.max(Y(lat) * h - H / 2, 0), h - H);
  const pos = (la, lo) => [(X(lo) * z - L) * 100, (Y(la) * h - T) / H * 100], [px, py] = pos(lat, lon);
  const towns = TOWNS.filter(([, la, lo]) => close ? true : !/Knysna|Hermanus|Clanwilliam/.test(la)).map(([n, la, lo]) => [n, ...pos(la, lo)]).filter(([n, a, b]) => a > 4 && a < 80 && b > 6 && b < 92 && Math.hypot(a - px, (b - py) * H) > 9 && (close || !/Knysna|Hermanus|Clanwilliam/.test(n)));
  return `<div class="st-map" role="img" aria-label="Map showing ${esc(x.name)}, ${esc(x.spot)}, ${esc(x.country)}"><img src="images/map-southern-africa.svg" alt="" loading="lazy" width="900" height="870" style="width:${+(z * 100).toFixed(1)}%;left:${(-L * 100).toFixed(1)}%;top:${(-T / H * 100).toFixed(1)}%">${towns.map(([n, a, b]) => `<i style="left:${a.toFixed(1)}%;top:${b.toFixed(1)}%">${n}</i>`).join('')}<b class="${px > 60 ? 'is-left' : ''}" style="left:${px.toFixed(1)}%;top:${py.toFixed(1)}%"><span>${esc(x.name)}</span></b></div>`;
}
const LD = (k) => /hostel|backpacker/i.test(k) ? 'Hostel' : /bed and breakfast/i.test(k) ? 'BedAndBreakfast' : /hotel|inn\b/i.test(k) ? 'Hotel' : /resort/i.test(k) ? 'Resort' : 'LodgingBusiness';
for (const x of STAYS) {
  used = new Set();
  const [area, , about, links] = AREAS[x.area], d = DESTS[x.dest], main = TYPES[x.type[0]], where = x.country === 'South Africa' ? x.spot : `${x.spot}, ${x.country}`;
  const others = STAYS.filter((o) => o !== x && o.dest === x.dest).sort((a, b) => (b.area === x.area) - (a.area === x.area) || (b.country === x.country) - (a.country === x.country) || (b.level === x.level) - (a.level === x.level)).slice(0, 3);
  const crumbs = [['Home', 'index.html'], ['Stays', MAIN], [d.name, `stays/${x.dest}.html`], [x.name]];
  const desc = `${x.name}: ${x.kind.toLowerCase()} in ${where}. ${x.text}`.slice(0, 300), out = '<span class="sr-only"> (opens in a new tab)</span>';
  const site = x.web ? new URL(x.web).hostname.replace(/^www\./, '') : '';
  write(x.url, { tint: toneOf(x.dest), title: `${x.name}, ${area.replace(/:.*/, '')}`, desc, img: x.near ? '' : x.img, crumbs,
    graph: [{ '@type': LD(x.kind), name: x.name, description: x.text, address: { '@type': 'PostalAddress', addressLocality: x.spot, addressCountry: x.country }, ...(x.web && { url: x.web }), ...(x.tel && { telephone: x.tel }), ...(x.mail && { email: x.mail }), ...(x.img && !x.near && { image: 'images/' + x.img }), amenityFeature: x.tags.map((t) => ({ '@type': 'LocationFeatureSpecification', name: t, value: true })) }],
    body: `
<article class="st-place">
  <header class="cd-head cd-head--tone oc-head st-name">
  <div class="container">
    <div>
    ${crumb(crumbs)}
    <p class="st-kind">${esc(x.kind)}</p>
    <h1>${esc(x.name)}</h1>
    <p class="st-spot">${esc(where)}</p>
    </div>
    <figure class="st-shot">${x.img ? `<img src="images/${x.img}" alt="${esc(x.alt)}" width="1200" height="800" fetchpriority="high">` : '<span class="st-nophoto">Photo to come</span>'}${x.near ? `<figcaption>Photo of the area: ${esc(x.alt.replace(/^(A|An|The) /, (m) => m.toLowerCase()))}.${x.web ? ` For photos of the rooms, <a href="${x.web}" target="_blank" rel="noopener">see its own website${out}</a>.` : ''}</figcaption>` : ''}</figure>
  </div>
  ${RANGE}
  </header>${(x.gallery || []).length ? `
  <div class="container st-photos">${x.gallery.map(([f, a]) => `<img src="images/${f}" alt="${esc(a)}" width="600" height="400" loading="lazy">`).join('')}</div>` : ''}
  <div class="container st-cols">
    <div class="st-main">
      <p class="st-lead">${esc(x.text)}</p>
      ${x.about ? `<p>${esc(x.about)}</p>` : ''}
      <h2>What you will find</h2>
      <ul class="st-has">${x.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      <h2>Good for</h2>
      <ul class="st-good">${x.needs.map((n) => `<li>${icon(NEEDS[n][2])}${esc(NEEDS[n][1])}</li>`).join('')}</ul>
      <h2>Around ${esc(area.replace(/^.*: /, ''))}</h2>
      <p>${esc(about)}</p>
      <p class="st-read">${links.map(([n, u]) => `<a href="${u}">${esc(n)}</a>`).join('')}</p>
      <h2>Where it is</h2>
      ${map(x)}
      <p class="st-read"><a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(x.name + ', ' + where).replace(/'/g, '%27')}" target="_blank" rel="noopener">Open in Google Maps${out}</a><span>Our map shows the rough position only.</span></p>
    </div>
    <aside class="st-side" aria-label="Contact and booking">
      <dl><div><dt>Budget</dt><dd>${esc(LEVELS[x.level][0])}</dd></div><div><dt>Price</dt><dd>On request</dd></div><div><dt>Kind of place</dt><dd>${x.type.map((t) => `<a href="stays/${TYPES[t].page}.html">${esc(TYPES[t].name)}</a>`).join('<br>')}</dd></div><div><dt>Address</dt><dd>${esc(x.spot)}<br>${esc(x.country)}</dd></div></dl>
      ${x.book ? `<a class="btn btn-primary" href="${x.book}" target="_blank" rel="noopener sponsored">Check availability${out}</a>` : `<a class="btn btn-primary" href="${ask(x)}">Check availability</a>`}
      ${x.web ? `<a class="btn btn-outline-dark" href="${x.web}" target="_blank" rel="noopener">Visit website${out}</a>` : ''}
      ${x.tel || x.mail || x.web ? '<a class="btn btn-outline-dark" href="#contact">Contact property</a>' : ''}
      <p class="st-small">${x.book ? 'Opens the property’s own booking page.' : 'Send us your dates and we will ask the property for you. We do not have live availability.'}</p>
      <div id="contact" class="st-contact"><h2>Contact the property</h2>${x.tel || x.mail || x.web ? `<ul>${x.tel ? `<li>${icon('phone')}<a href="tel:${x.tel.replace(/^0/, '+27').replace(/ /g, '')}">${x.tel}</a></li>` : ''}${x.mail ? `<li>${icon('file-text')}<a href="mailto:${x.mail}">${esc(x.mail).replace('@', '@<wbr>')}</a></li>` : ''}${x.web ? `<li>${icon('compass')}<a href="${x.web}" target="_blank" rel="noopener">${site}${out}</a></li>` : ''}</ul>` : '<p>We are still confirming the contact details. Ask us, and we will find out for you.</p>'}</div>
      <p class="st-small">${x.web ? `Checked on ${CHECKED}.` : 'We are still confirming the details of this place.'} We do not own this place, and a listing does not mean it is a partner. Is it yours? <a href="${invite.form({ category: 'accommodation', name: x.name })}">Tell us what to add</a>.</p>
    </aside>
  </div>
</article>
<section class="oc-sec st-sand"><div class="container"><h2>Also ${x.dest === 'southern-africa' ? 'in Southern Africa' : x.dest === 'south-africa' ? 'in South Africa' : /peninsula|route/.test(x.dest) ? `on the ${d.name}` : x.dest === 'cape-winelands' ? 'in the Cape Winelands' : 'in Cape Town'}</h2>
  <div class="st-grid">${others.map(card).join('').replace(/ id="[^"]*"/g, '')}
  </div>
  <p class="st-read"><a href="stays/${x.dest}.html">All places in ${esc(d.name)}</a><a href="stays/${main.page}.html">${esc(main.name)}</a><a href="${MAIN}">All accommodation</a></p>
</div></section>` });
}

/* ---------- 5. The old address, kept for links people saved ---------- */
fs.writeFileSync(at('accommodation.html'), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex">
<title>This page has moved | Cape Town Discovery</title>
<script>
/* accommodation.html#mount-nelson opens the page of that place; ?area=… and ?budget=… are kept */
(function () { var id = location.hash.slice(1), known = ${JSON.stringify(STAYS.map((x) => x.id))}; location.replace(known.indexOf(id) > -1 ? 'stays/' + id + '.html' : '${MAIN}' + location.search + location.hash); })();
</script>
<noscript><meta http-equiv="refresh" content="0; url=${MAIN}"></noscript>
</head>
<body><p>This page has moved. <a href="${MAIN}">Go to Stays</a>.</p></body>
</html>
`);
const extra = fs.readdirSync(at('stays')).filter((f) => !built.includes('stays/' + f));
if (extra.length) console.log('No longer in the data, delete by hand if you agree:', extra.join(', '));
console.log(`Built ${built.length} pages for ${STAYS.length} places`);
require('../search/build.js'); // keep the site search up to date
