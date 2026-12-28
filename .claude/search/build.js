// Makes the site search: js/search-index.js (what can be found) and search.html (the results page).
// It reads the finished pages, so nothing is typed twice. Run from the site folder:  node .claude/search/build.js
// The other builders run it at the end by themselves. Run it by hand after editing a hand-made page.
// To keep something out: put data-draft on the card or story, or a "noindex" robots tag on the page.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), at = (f) => path.join(ROOT, f);
const DIRS = ['', 'out-of-cape-town', 'beyond-the-cape', 'plan-your-trip', 'tours', 'stays', 'blog', 'partner-with-us'];
const NAMES = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', rsquo: '’', lsquo: '‘', ndash: '–', mdash: '—', middot: '·', '#39': "'" };
const text = (h) => (h || '').replace(/<span class="sr-only">[\s\S]*?<\/span>/g, '').replace(/<(svg|script|style)\b[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]*>/g, ' ').replace(/&([a-z]+|#39);/g, (m, n) => NAMES[n] || m).replace(/\s+/g, ' ').replace(/ ([,.;:!?])/g, '$1').trim();
const attr = (tag, n) => { const m = tag.match(new RegExp(`\\b${n}="([^"]*)"`)); return m ? text(m[1]) : ''; };
const first = (h, re) => { const m = h.match(re); return m ? text(m[1]) : ''; };
const short = (s) => { if (s.length <= 150) return s; const c = s.slice(0, 150), e = c.lastIndexOf('. '); return e > 60 ? c.slice(0, e + 1) : c.replace(/\s+\S*$/, '') + '…'; };
/* every element of one kind, with its contents: blocks(html, 'li', /class="cd-card/) */
function blocks(html, tag, test) {
  const out = [], open = new RegExp(`<${tag}\\b[^>]*>`, 'g'); let m;
  while ((m = open.exec(html))) {
    if (!test.test(m[0]) || /\bdata-draft\b|\shidden(?=[\s>])/.test(m[0])) continue;
    const any = new RegExp(`<(/?)${tag}\\b[^>]*>`, 'g'); any.lastIndex = m.index; let deep = 0, n, end = html.length;
    while ((n = any.exec(html))) { deep += n[1] ? -1 : 1; if (!deep) { end = n.index; break; } }
    out.push({ tag: m[0], id: attr(m[0], 'id'), html: html.slice(m.index + m[0].length, end) });
  }
  return out;
}

/* ---------- Where each page belongs ---------- */
const DEST = 'Destinations', SEE = 'Attractions', TOUR = 'Tours & Experiences', STAY = 'Places to Stay', GUIDE = 'Travel Guides', STORY = 'Blog';
const kind = (f) => /^(explore-cape-town|cape-town-neighbourhoods|out-of-cape-town|beyond-the-cape)\.html$|^out-of-cape-town\/|^beyond-the-cape\/(?!journey-)/.test(f) ? DEST
  : /^cape-town-/.test(f) ? SEE : /^tours|^township|\/journey-/.test(f) ? TOUR : /^stays/.test(f) ? STAY : f === 'stories.html' || f.startsWith('blog/') ? STORY : GUIDE;
const SD = require('../stays/data.js'), stayAt = (f) => SD.STAYS.find((x) => f === `stays/${x.id}.html`);
const stayRegion = (dest) => ({ 'cape-town': 'in', 'cape-peninsula': 'out', 'cape-winelands': 'out', 'garden-route': 'out', 'south-africa': 'beyond', 'southern-africa': 'beyond' })[dest] || '';
const region = (f) => f.startsWith('stays') ? stayRegion(stayAt(f) ? (/^(overberg|westcoast|karoo)$/.test(stayAt(f).area) ? 'garden-route' : SD.PLACE[stayAt(f).area].dest) : f.replace(/^stays\/|\.html$/g, '')) : /^beyond-the-cape|^tours\/beyond/.test(f) ? 'beyond' : /^out-of-cape-town|^tours\/outside/.test(f) ? 'out' : /^(plan-your-trip|stories|events|trip-planner|partner|contact|tours\.html)/.test(f) ? '' : 'in';
/* other words visitors type for a page, when the page itself uses different ones */
const ALSO = {
  'stays.html': 'hotel hostel lodge guesthouse bed and breakfast apartment self-catering place to stay accommodation', 'stays/hotels-resorts.html': 'hotel resort', 'stays/guesthouses-b-and-bs.html': 'guesthouse hostel backpackers', 'stays/self-catering.html': 'self catering apartment cottage villa holiday home', 'stays/safari-lodges.html': 'safari lodge game lodge tented camp', 'stays/boutique-luxury.html': 'boutique luxury five star hotel honeymoon', 'tours.html': 'tour excursion trip experience',
  'plan-your-trip/when-to-visit.html': 'best time to visit go weather season climate month temperature rain', 'plan-your-trip/where-to-stay.html': 'hotel stay area accommodation neighbourhood safest',
  'plan-your-trip/costs.html': 'price budget money cheap expensive tipping currency rand', 'plan-your-trip/getting-around.html': 'transport uber bolt taxi bus myciti train car hire airport transfer driving',
  'plan-your-trip/safety.html': 'safe crime emergency hospital police malaria health insurance', 'plan-your-trip/first-time-visitors.html': 'visa passport entry sim card plug electricity language first trip',
  'plan-your-trip/itineraries.html': 'itinerary how many days route plan', 'plan-your-trip/checklist.html': 'packing list documents what to pack', 'trip-planner.html': 'itinerary plan my trip days',
  'events-calendar.html': 'event festival concert what is on date', 'contact.html': 'email enquiry question faq help phone business conference meeting digital nomad remote work wedding celebration study exchange medical wellness film production volunteer sport', 'partner-with-us.html': 'business list my advertise join register provider supplier', 'privacy-and-terms.html': 'popia personal information data conditions',
  'cape-town-food.html': 'restaurant eat drink dinner lunch', 'cape-town-shopping.html': 'shop market mall souvenir', 'cape-town-culture.html': 'museum heritage history gallery', 'cape-town-attractions.html': 'landmark sight things to do', 'cape-town-outdoors.html': 'hike hiking nature adventure things to do',
};
/* simple kinds of experience, from the words on the card itself */
const TYPES = { wild: /safari|wildlife|game (drive|reserve)|penguin|whale|seal|elephant|lion(?!’s head|'s head|s head)|leopard|rhino|big five|\bbird(s|ing|life)?\b(?! garage)/i, sea: /\b(beach(es)?|surf(ing|ers)?|swim(ming)?|tidal pools?|lagoon|kitesurf(ing|ers)?|diving|snorkell?(ing)?)\b/i, wine: /\b(wines?|winelands|wineries|vineyards?|restaurants?|food|braai|curry|seafood|oysters|markets?|coffee(?! farms)|brewery)\b/i,
  past: /museum|heritage|history|historic|rock art|apartheid|culture|township|castle|church|monument|gallery|unesco/i, walk: /hik(e|ing)|\bwalk(s|ing)?\b|trail|canyon|dune|botanical|climb|cycling|paragliding|kayak/i };

/* ---------- Reading the pages ---------- */
const items = [], seen = new Set();
function add(x) {
  const key = x.url + x.title;
  if (!x.title || seen.has(key)) return; seen.add(key);
  const all = [x.title, x.text, x.words].join(' ');
  items.push([x.title, x.url, short(x.text || ''), x.cat, x.place || '', x.country || '', x.region || '', Object.keys(TYPES).filter((k) => x.cat !== STAY && x.cat !== GUIDE && TYPES[k].test(all) && !(k === 'walk' && /shopping/.test(x.url))).join(' '), x.words || '', x.img || '', x.page ? 1 : 0, x.main || '']);
}
const files = DIRS.flatMap((d) => fs.readdirSync(at(d || '.')).filter((f) => f.endsWith('.html')).map((f) => (d ? d + '/' : '') + f)).filter((f) => f !== 'search.html');
const skipped = [];
for (const f of files) {
  const src = fs.readFileSync(at(f), 'utf8').replace(/\r\n/g, '\n').replace(/<!--[\s\S]*?-->/g, '');
  const head = src.slice(0, src.indexOf('</head>'));
  if (/http-equiv="refresh"/i.test(head) || /<meta[^>]*robots[^>]*noindex/i.test(head)) { skipped.push(f); continue; }
  const body = src.slice(src.indexOf('</nav>', src.indexOf('<nav class="nav"')), src.lastIndexOf('<footer class="fx"'));
  const h1 = first(body, /<h1\b[^>]*>([\s\S]*?)<\/h1>/), cat = kind(f), reg = region(f);
  const image = (h) => { const m = h.match(/<img\b[^>]*\bsrc="([^"]+)"/); if (!m) return ''; const p = path.posix.normalize(path.posix.join(path.posix.dirname(f), m[1])); return fs.existsSync(at(p)) ? p.replace(/^images\//, '') : ''; };
  const land = f === 'stays/southern-africa.html' ? 'Southern Africa' : f.startsWith('beyond-the-cape/') && !f.includes('/journey-') ? h1 : reg === 'beyond' ? 'Southern Africa' : 'South Africa';
  const main = { cat, country: cat === GUIDE || cat === STORY ? '' : land, region: reg };

  /* one page per place to stay: found by its name, kind, place, budget and what it has */
  const stay = stayAt(f);
  if (stay) {
    const p = SD.PLACE[stay.area], city = p.dest === 'cape-town' || p.dest === 'cape-peninsula' ? ' cape town' : '';
    add({ ...main, title: h1, url: f, text: stay.text, img: stay.img, country: p.country, place: stay.spot + (p.country === 'South Africa' ? '' : ', ' + p.country), words: `${stay.kind} ${SD.AREAS[stay.area][0]} ${SD.LEVELS[stay.level][0]} stay accommodation place to stay${city} ${stay.tags.join(' ')} ${stay.type.map((t) => SD.TYPES[t].name).join(' ')} ${stay.needs.map((n) => SD.NEEDS[n][0]).join(' ')}` });
    continue;
  }

  let mainName = h1;
  /* the page itself. Its name is the one used in the menu, or its heading */
  if (f !== 'index.html') {
    const menu = src.slice(src.indexOf('<nav class="nav"'), src.indexOf('\n</nav>')), links = [...menu.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].filter((m) => !/btn/.test(m[0]) && path.posix.normalize(path.posix.join(path.posix.dirname(f), m[1])) === f && text(m[2])), named = links.find((m) => m[2].includes('<b>') && !/mm-all/.test(m[0])) || links.find((m) => !/mm-all/.test(m[0])) || links[0];
    const label = named &&  (first(named[2], /<b>([\s\S]*?)<\/b>/) || text(named[2]));
    const title = f === 'stays.html' ? 'All Stays' : f.startsWith('stays/') ? (label || h1) + (/stays|lodges|hotels|guest|self/i.test(label || h1) ? '' : ': places to stay') : f === 'tours.html' ? 'All Tours' : f.startsWith('tours/') ? 'Tours ' + h1 : f === 'contact.html' ? 'Contact and FAQ' : f === 'partner-with-us.html' ? 'Partner With Us' : label && !/^See /.test(label) ? label : h1;
    mainName = title;
    add({ ...main, title, url: f, page: 1, text: attr((head.match(/<meta name="description"[^>]*>/) || [''])[0], 'content'), img: image(body), place: { in: 'Cape Town', out: 'Around Cape Town', beyond: 'Southern Africa' }[reg],
      main: ALSO[f] || '',
      words: f.startsWith('blog/') ? first(body, /<article\b[^>]*>([\s\S]*?)<\/article>/) : [[...body.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => text(m[1])).join(' ')].join(' ') });
  }

  /* cards: places in the city, towns, parks and country sights */
  if (/^cape-town-|^out-of-cape-town\/|^beyond-the-cape\//.test(f)) for (const b of blocks(body, 'li', /class="cd-card/)) {
    const far = first(b.html, /<span class="oc-far">([\s\S]*?)<\/span>/), own = land.includes(far) && far;
    add({ ...main, cat: f.startsWith('beyond-the-cape/') ? SEE : cat, title: first(b.html, /<h3\b[^>]*>([\s\S]*?)<\/h3>/), url: `${f}#${b.id}`, text: first(b.html, /<p>([\s\S]*?)<\/p>/), words: attr(b.tag, 'data-k') + (reg === 'beyond' && /national park|game reserve|delta|safari/i.test(b.html) ? ' safari wildlife' : ''), img: image(b.html),
      country: own || land, place: reg === 'in' ? `Cape Town, ${mainName}` : own || h1 });
  }
  /* tours. The long journeys have pages of their own, so their tour cards are left out */
  if (cat !== STAY && f !== 'tours/beyond-the-cape.html') for (const b of blocks(body, 'article', /class="listing-card/)) {
    const type = first(b.html, /<span class="listing-type">([\s\S]*?)<\/span>/), spot = first(b.html, /<p class="listing-loc">([\s\S]*?)<\/p>/);
    add({ ...main, title: first(b.html, /<h3\b[^>]*>([\s\S]*?)<\/h3>/), url: `${f}#${b.id}`, text: first(b.html, /<p class="listing-desc">([\s\S]*?)<\/p>/), img: image(b.html), place: reg === 'in' ? 'Cape Town' : 'Around Cape Town',
      words: [type, `tour ${spot} ${first(b.html, /<div class="tr-how">([\s\S]*?)<\/div>/)}`].join(' ') });
  }
  /* events, each once, with the months it is listed under */
  if (f === 'events-calendar.html') {
    const events = new Map();
    for (const b of blocks(body, 'article', /class="zz-row/)) for (const e of blocks(b.html, 'li', /./)) {
      const title = first(e.html, /<b>([\s\S]*?)<\/b>/), month = first(b.html, /<h2>([\s\S]*?)<\/h2>/);
      if (!events.has(title)) events.set(title, { id: b.id, months: [], text: text(e.html.replace(/<b>[\s\S]*?<\/b>/, '')), img: image(b.html) });
      events.get(title).months.push(month);
    }
    events.forEach((e, title) => add({ ...main, title, url: `${f}#${e.id}`, text: e.text, words: 'event festival', img: e.img, place: 'Events in ' + e.months.join(', ') }));
  }
  /* parts of the travel guides */
  if (/^plan-your-trip\//.test(f)) for (const b of [...blocks(body, 'section', /\bid="/), ...blocks(body, 'article', /class="py-trip/)]) { const t = first(b.html, /<h2\b[^>]*>([\s\S]*?)<\/h2>/);
    if (b.id && t) add({ ...main, title: t, url: `${f}#${b.id}`, text: first(b.html, /<p\b[^>]*>([\s\S]*?)<\/p>/), words: h1 + ' ' + [...b.html.matchAll(/<h3\b[^>]*>([\s\S]*?)<\/h3>/g)].map((m) => text(m[1])).join(' '), img: image(b.html), place: h1 }); }
}
const js = `/* Made by .claude/search/build.js from the pages. Do not edit by hand.\n   title, address, text, category, place, country, region, experience, other words, photo, is a page, words the page is the answer to */\nwindow.CTD_SEARCH = [\n${items.map((x) => JSON.stringify(x)).join(',\n')}\n];\n`;
fs.writeFileSync(at('js/search-index.js'), js);

/* ---------- The results page ---------- */
const tours = fs.readFileSync(at('tours.html'), 'utf8').replace(/\r\n/g, '\n');
const cut = (x, y) => { const i = tours.indexOf(x), j = tours.indexOf(y, i); if (i < 0 || j < 0) throw Error('missing ' + x); return tours.slice(i, j + y.length); };
const NAV = cut('<nav class="nav"', '\n</nav>').replace(/ aria-current="page"/g, '').replace(/class="drop-link active"/g, 'class="drop-link"').replace(/class="active" /g, '');
const FOOT = cut('<footer class="fx">', '</footer>');
const countries = [...new Set(items.map((x) => x[5]).filter((c) => c && c !== 'Southern Africa' && !c.includes('&')))].sort();
fs.writeFileSync(at('search.html'), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<!-- search pages stay out of Google, but it may follow the links -->
<meta name="robots" content="noindex, follow">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=DM+Serif+Display:ital@0;1&display=swap" rel="stylesheet">
<link rel="icon" href="images/logo-ctd-round.webp" type="image/webp">
${['style', 'footer', 'header', 'pages', 'directory', 'search'].map((c) => `<link rel="stylesheet" href="css/${c}.css">`).join('\n')}
<title>Search | Cape Town Discovery</title>
<meta name="description" content="Search places, tours, stays, travel guides and blog articles across Cape Town and Southern Africa.">
</head>
<body>

${NAV}

<main class="sr" data-search-page>
<header class="sr-head">
  <div class="container">
    <h1 data-title>What are you looking for?</h1>
    <form class="sr-form" action="search.html" method="get" role="search">
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
      <input type="search" name="q" aria-label="Search the site" placeholder="Search destinations, attractions, tours, stays..." autocomplete="off" enterkeyhint="search">
      <button type="button" class="sr-clear" data-clear hidden>Clear</button>
      <button type="submit" class="btn btn-primary">Search</button>
    </form>
  </div>
</header>
<section class="sr-body">
  <div class="container">
    <div class="sr-tools" data-tools hidden>
      <div class="cd-chips" role="group" aria-label="Kind of result" data-cats></div>
      <div class="sr-picks">
        <label>Where <select data-where><option value="">Anywhere</option><option value="r:in">In Cape Town</option><option value="r:out">Out of Cape Town</option><option value="r:beyond">Beyond the Cape</option><optgroup label="Country">${countries.map((c) => `<option value="c:${c}">${c}</option>`).join('')}</optgroup></select></label>
        <label>Experience <select data-type><option value="">Any</option><option value="wild">Wildlife and safari</option><option value="sea">Beach and sea</option><option value="wine">Food and wine</option><option value="past">History and culture</option><option value="walk">Walking and outdoors</option></select></label>
      </div>
    </div>
    <p class="sr-count" data-count aria-live="polite"></p>
    <div data-results><noscript><p>Search needs JavaScript. You can also start from <a href="explore-cape-town.html">In Cape Town</a>, <a href="out-of-cape-town.html">Out of Cape Town</a>, <a href="beyond-the-cape.html">Beyond the Cape</a>, <a href="tours.html">Tours</a> or <a href="stays.html">Stays</a>.</p></noscript></div>
  </div>
</section>
</main>

${FOOT}
<script src="js/main.js"></script>
<script src="js/search-index.js"></script>
<script src="js/search.js"></script>
</body>
</html>
`);
const per = {}; items.forEach((x) => { per[x[3]] = (per[x[3]] || 0) + 1; });
console.log(`Search: ${items.length} entries, ${Math.round(js.length / 1024)} KB (${Object.entries(per).map((e) => e.join(' ')).join(', ')}). Left out: ${skipped.join(', ')}`);
if (require.main === module && process.argv[2] === 'list') items.forEach((x) => console.log(x[3].slice(0, 5), '|', x[0], '|', x[1], '|', x[4], '|', x[5], '|', x[7], '|', x[9] || 'NO PHOTO', '|', x[2].slice(0, 60)));
if (!process.env.CTD_ALL) require('../finish/build.js'); // titles, sitemap, photo sizes
