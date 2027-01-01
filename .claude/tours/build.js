// Builds tours.html, township-tours.html and the three pages in /tours/ from data.js.
// Run from the site folder:  node .claude/tours/build.js
// The menu and footer are kept from tours.html: change them there, then run beyond, out-of-town, plan and this one, in that order.
const fs = require('fs'), path = require('path');
const { invite } = require('../partner/invite.js');
const ROOT = path.resolve(__dirname, '../..'), ICONS = path.join(__dirname, '../out-of-town/icons');
const { WAYS, TOURS, JOURNEYS } = require('./data.js'), ALT = require('./photos.json'), COMMONS = require('./commons.json');
const { J } = require('../beyond/data.js');
const HUB = 'tours.html', AROUND = 'tours/around-cape-town.html', OUT = 'tours/outside-cape-town.html', BEYOND = 'tours/beyond-the-cape.html', TOWN = 'township-tours.html';
const esc = (s) => String(s).replace(/&(?!amp;)/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const ext = (u) => /^https?:/.test(u);
const a = (label, url, cls = '') => `<a${cls && ` class="${cls}"`} href="${esc(url)}"${ext(url) ? ' target="_blank" rel="noopener"' : ''}>${esc(label)}${ext(url) ? '<span class="sr-only"> (opens in a new tab)</span>' : ''}</a>`;
const t = (s) => esc(s).replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, l, u) => a(l, u));
let used;
const icon = (n) => { used.add(n); return `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`; };
const sprite = () => `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${[...used].map((n) => `<symbol id="i-${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${fs.readFileSync(path.join(ICONS, n + '.svg'), 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, '').replace(/\s*\n\s*/g, '')}</symbol>`).join('')}</defs></svg>`;
const photo = (n, w, h, extra = ' loading="lazy"', cls = '', alt = ALT[n]) => { if (!(n in ALT)) throw Error('no photo ' + n); return `<img${cls && ` class="${cls}"`} src="images/tr_${n}.jpg" alt="${esc(alt)}" width="${w}" height="${h}"${extra}>`; };

/* ---------- The tours, with the seven journeys added ---------- */
const all = [...TOURS, ...J.map((j) => { const w = JOURNEYS[j.key]; if (!w) throw Error('no transport for ' + j.key); return {
  id: j.key, group: 'beyond', cat: j.style, name: j.name, time: j.days, ...w, img: `tr_trip_${j.key.replace(/-/g, '_')}.jpg`, alt: ALT['trip_' + j.key.replace(/-/g, '_')],
  loc: j.stops.map((s) => s[0]).join(', '), desc: j.line + ' ' + j.text, notes: j.notes, links: [['The full route, with a map', `beyond-the-cape/journey-${j.key}.html`]], journey: true }; })];
const keys = (s) => s.split(' ').filter(Boolean);
for (const x of all) { if (!x.img || !x.alt || !fs.existsSync(path.join(ROOT, 'images', x.img))) throw Error('photo missing: ' + x.id); for (const k of keys(x.part + ' ' + x.ask)) if (!WAYS[k]) throw Error('unknown way: ' + k); }

const GROUPS = [
  { k: 'city', url: AROUND, name: 'Around Cape Town', short: 'The mountain, the island, the city streets and the sea.', len: 'From 2 hours to 2 days', tint: 'var(--tint-sun)', pic: 'city',
    title: 'Tours Around Cape Town: Table Mountain, Robben Island and City Walks', desc: 'Tours in and around Cape Town by cable car, ferry, open-top bus, minibus or on foot: Table Mountain, Robben Island, Bo-Kaap, Boulders and more.',
    intro: 'Short tours that start in the city. Do one in the morning and still have the afternoon for the beach.', read: ['Explore In Cape Town', 'explore-cape-town.html'] },
  { k: 'out', url: OUT, name: 'Outside Cape Town', short: 'Wine, whales, wild flowers, game drives and the Garden Route.', len: 'From 1 to 5 days', tint: 'var(--tint-leaf)', pic: 'out',
    title: 'Day Tours from Cape Town: Cape Point, Winelands, Hermanus and Safari', desc: 'Day tours and short trips from Cape Town: the Cape Peninsula, the Winelands, whale watching in Hermanus, a day safari and the Garden Route.',
    intro: 'Leave after breakfast. Come back the same evening, or stay away for a few nights.', read: ['Explore Out of Cape Town', 'out-of-cape-town.html'] },
  { k: 'beyond', url: BEYOND, name: 'Beyond the Cape', short: 'Kruger, Namibia, Botswana, Zimbabwe and Mozambique.', len: 'From 10 to 28 days', tint: 'var(--tint-apricot)', pic: 'beyond',
    title: 'Tours Beyond the Cape: Kruger, Namibia, Botswana and Victoria Falls', desc: 'Long journeys from Cape Town and across Southern Africa, by 4x4, plane, boat or with a driver: Namibia, Kruger, Botswana, Zimbabwe and Mozambique.',
    intro: 'Seven long journeys across Southern Africa. They are suggested routes, not fixed packages, so tell us what to add or leave out.', read: ['Explore Beyond the Cape', 'beyond-the-cape.html'] },
  { k: 'township', url: TOWN, name: 'Township Tours', short: 'Langa, Gugulethu, Khayelitsha and Masiphumelele, with a guide who lives there.', len: 'Half a day or a full day', tint: 'var(--tint-lilac)', pic: 'township',
    title: 'Township Tours in Cape Town: Langa, Gugulethu, Khayelitsha', desc: 'Township tours in Cape Town: Langa, Gugulethu, Khayelitsha and Masiphumelele, guided by residents. How to visit respectfully.',
    intro: 'Langa, Gugulethu, Khayelitsha and Masiphumelele, shown to you by people who live there and not from behind a bus window.', read: ['History and culture in the city', 'cape-town-culture.html'] },
];
const G = Object.fromEntries(GROUPS.map((g) => [g.k, g]));
const inGroup = (k) => all.filter((x) => x.group === k);
const count = (k) => `${inGroup(k).length} ${k === 'beyond' ? 'journeys' : 'tours'}`;

/* ---------- Page shell ---------- */
const src = fs.readFileSync(path.join(ROOT, HUB), 'utf8').replace(/\r\n/g, '\n');
const cut = (x, y) => { const i = src.indexOf(x), j = src.indexOf(y, i); if (i < 0 || j < 0) throw Error('missing ' + x); return src.slice(i, j + y.length); };
const NAV = cut('<nav class="nav"', '\n</nav>').replace(/ aria-current="page"/g, '').replace(/class="drop-link active"/g, 'class="drop-link"').replace(/class="active" /g, '');
const FOOT = cut('<footer class="fx">', '</footer>');
const CRUMB = (name) => name ? [['Home', 'index.html'], ['Tours', HUB], [name]] : [['Home', 'index.html'], ['Tours']];
const crumbs = (l) => `<nav class="cd-crumbs" aria-label="Breadcrumb"><ol>${l.map(([n, u]) => `<li>${u ? `<a href="${u}">${esc(n)}</a>` : `<span aria-current="page">${esc(n)}</span>`}</li>`).join('')}</ol></nav>`;

function write(file, { title, desc, body, list, name, tint }) {
  const nav = NAV.replace(`class="drop-link" href="${HUB}"`, `class="drop-link active"${file === HUB ? ' aria-current="page"' : ''} href="${HUB}"`).replace(`<li><a href="${file}">`, `<li><a href="${file}" aria-current="page">`);
  if (!nav.includes('drop-link active') || (file !== HUB && !nav.includes(`<li><a href="${file}" aria-current="page">`))) throw Error('menu link not found for ' + file);
  const graph = [{ '@type': 'BreadcrumbList', itemListElement: CRUMB(name).map(([n], i) => ({ '@type': 'ListItem', position: i + 1, name: n })) },
    { '@type': 'CollectionPage', name: title, description: desc, mainEntity: { '@type': 'ItemList', numberOfItems: list.length, itemListElement: list.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x })) } }];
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
<link rel="stylesheet" href="css/tours.css">
<title>${esc(title)} | Cape Town Discovery</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<script type="application/ld+json">
${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}
</script>
</head>
<body>

${nav}

${sprite()}
<main class="tr" style="--head:${tint.replace('--tint-', '--head-')};--tint:${tint}">
${body}
</main>

${FOOT}
<script src="js/main.js"></script>
<script src="js/tours.js"></script>
</body>
</html>
`;
  if (file.includes('/')) h = h.replace(/(href|src|data-ask)="(?!https?:|mailto:|tel:|#|\.\.\/)([^"]+)"/g, '$1="../$2"');
  fs.mkdirSync(path.dirname(path.join(ROOT, file)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, file), h);
}

/* ---------- Shared pieces ---------- */
const RANGE = '<svg class="cd-range" viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden="true"><path d="M-10 170V146C70 138 120 118 162 92L214 44 244 66 270 82 304 74 332 36 352 27 470 24 600 27 702 23 728 40 762 92 838 122 884 98 922 52 938 41 956 54 984 92C1040 112 1100 98 1160 95 1240 94 1300 122 1350 142L1450 150V170Z"/></svg>';
const ways = (s) => keys(s).map((k) => `<li>${icon(WAYS[k][1])}${esc(WAYS[k][0])}</li>`).join('');
const travel = (x) => `<div class="tr-how">${x.part ? `<p>Part of the tour</p><ul class="is-part">${ways(x.part)}</ul>` : ''}${x.ask ? `<p>${x.part ? 'You can also ask for' : 'Ask for the one you like'}</p><ul>${ways(x.ask)}</ul>` : ''}</div>`;
const fact = (n, v) => v ? `<div><dt>${n}</dt><dd>${esc(v)}</dd></div>` : '';
const card = (x) => `
      <article class="listing-card" id="${x.id}" data-ways="${keys(x.part + ' ' + x.ask).join(' ')}">
        <div class="listing-photo">
          <img src="images/${x.img}" alt="${esc(x.alt)}" loading="lazy" width="900" height="640">${x.badge ? `
          <span class="listing-badge">${esc(x.badge)}</span>` : ''}
        </div>
        <div class="listing-body">
          <span class="listing-type">${esc(x.cat)}</span>
          <h3>${esc(x.name)}</h3>
          <p class="listing-loc">${esc(x.loc)}</p>
          <p class="listing-desc">${esc(x.desc)}</p>
          <p class="tr-time">${icon('clock')}${esc(x.time)}</p>
          ${travel(x)}
          <div class="more-info" hidden>
            <dl class="more-facts">${fact('How long', x.time)}${fact('Season', x.season)}${x.group === 'township' ? fact('Led by', 'A guide who lives in the neighbourhood') : ''}${fact('Price', 'On request. Send us your dates and group size.')}</dl>${x.see ? `
            <h3>Highlights</h3>
            <ul class="highlight-list">${x.see.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}${keys(x.part + ' ' + x.ask).length > 1 ? `
            <fieldset class="tr-choose"><legend>How would you like to travel?</legend>
              <div>${[...keys(x.part).map((k) => [k, 1]), ...keys(x.ask).map((k) => [k, 0])].map(([k, p]) => `<label><input type="checkbox" value="${k}" data-travel="${esc(WAYS[k][0])}"${p ? ' checked' : ''}><span>${icon(WAYS[k][1])}${esc(WAYS[k][0])}</span></label>`).join('')}</div>
              <p>We add your choice to the enquiry. What we can arrange depends on your dates and group.</p>
            </fieldset>` : ''}${x.good ? `
            <h3>Good to know</h3>
            <p>${esc(x.good)}</p>` : ''}${(x.notes || []).map(([h, p]) => `
            <h3>${esc(h)}</h3>
            <p>${esc(p)}</p>`).join('')}
            <h3>Read more on this site</h3>
            <ul class="more-links">${x.links.map(([l, u]) => `<li>${a(l, u.replace(/^township-tours\.html(?=#)/, x.group === 'township' ? '' : '$&'))}</li>`).join('')}</ul>
          </div>
          <div class="listing-foot">
            <span class="listing-price">Price on request</span>
            <button type="button" class="btn btn-primary" data-more aria-haspopup="dialog" data-ask="contact.html?about=${x.group === 'township' ? 'township' : x.journey ? 'trip' : 'tour'}&amp;item=${encodeURIComponent(x.name)}#contactForm" data-ask-label="Enquire about this ${x.journey ? 'journey' : 'tour'}">More details<span class="sr-only"> about ${esc(x.name)}</span></button>
          </div>
        </div>
      </article>`;
const credit = (l) => `<p class="tr-credit">Photos: ${l.map((n) => { const [by, lic, url] = COMMONS[n]; return a(`${by} (${lic})`, url); }).join(', ')}, cropped.</p>`;
const last = (img, h, p, label, url) => `
<section class="next-step oc-last">
  <img src="images/${img}" alt="" loading="lazy">
  <div class="container">
    <h2>${h}</h2>
    <p>${p}</p>
    <a href="${url}" class="btn btn-primary">${label}</a>
  </div>
</section>`;

/* ---------- Tours: the main page ---------- */
used = new Set();
write(HUB, { title: 'Cape Town Tours: City, Day Trips, Townships and Southern Africa', desc: 'Find a tour in Cape Town, outside the city, beyond the Cape or in the townships. Choose how you travel: on foot, by boat, bus, 4x4, plane or your own car.', tint: 'var(--tint-sea)', list: GROUPS.map((g) => g.name), body: `
<header class="tr-hero">
  ${photo('hero', 1920, 1000, ' fetchpriority="high"')}
  <div class="container">
    ${crumbs(CRUMB())}
    <h1><span class="tr-kicker">Cape Town tours</span> Where to, and how?</h1>
    <p>Pick a place, or pick a way to travel. Walk it, sail it, fly it, or let someone else drive.</p>
    <div class="tr-btns"><a class="btn btn-primary" href="#where">Choose a place</a><a class="btn btn-amber" href="#how">Choose how to travel</a></div>
  </div>
  ${RANGE}
</header>

<section class="oc-sec" id="where">
  <div class="container">
    <h2>Four kinds of tour</h2>
    <p class="oc-lead">Start close to the city, or go as far as Victoria Falls.</p>
    <ul class="tr-groups">${GROUPS.map((g) => `
      <li style="--tint:${g.tint}">${photo('group_' + g.pic, 900, 1080)}<div><h3>${a(g.name, g.url)}</h3><p>${esc(g.short)}</p><p class="tr-meta">${count(g.k)}<span>${esc(g.len)}</span></p></div></li>`).join('')}
    </ul>
  </div>
</section>

<section class="oc-sec tr-pick" id="how" data-picker>
  <div class="container">
    <h2>How do you want to travel?</h2>
    <p class="oc-lead">Choose one and see the tours that suit it.</p>
    <div class="tr-ways" role="group" aria-label="Ways to travel">${Object.entries(WAYS).map(([k, [n, i, line]]) => `
      <button type="button" data-way="${k}" aria-pressed="false">${photo('way_' + k, 640, 440, ' loading="lazy"', '', '')}<span><b>${icon(i)}${esc(n)}</b><small>${esc(line)}</small></span></button>`).join('')}
    </div>
    <div class="tr-bar" id="results">
      <p data-count aria-live="polite">All ${all.length} tours and journeys</p>
      <div class="cd-chips" role="group" aria-label="Where">${[['', 'Everywhere'], ...GROUPS.map((g) => [g.k, g.name])].map(([k, n]) => `<button type="button" data-where="${k}" aria-pressed="${!k}">${esc(n)}</button>`).join('')}</div>
      <button type="button" class="tr-clear" data-clear hidden>Show all again</button>
    </div>
    <ul class="tr-list">${all.map((x) => `
      <li data-id="${x.id}" data-part="${x.part}" data-ask="${x.ask}" data-group="${x.group}"><a href="${G[x.group].url}#${x.id}"><b>${esc(x.name)}</b><span class="tr-sub">${esc(G[x.group].name)}, ${esc(x.time[0].toLowerCase() + x.time.slice(1))}</span><span class="tr-tag" data-tag hidden></span><span class="tr-icons">${[...keys(x.part).map((k) => [k, 1]), ...keys(x.ask).map((k) => [k, 0])].map(([k, p]) => `<i${p ? ' class="is-part"' : ''} title="${esc(WAYS[k][0])}">${icon(WAYS[k][1])}<span class="sr-only">${esc(WAYS[k][0])}. </span></i>`).join('')}</span></a></li>`).join('')}
    </ul>
    <p class="tr-none" data-none hidden>No tours match both choices. Try “Everywhere”, or <a href="contact.html?about=tour#contactForm">ask us</a>.</p>
    <p class="tr-key"><i class="is-part">${icon('footprints')}</i> Part of the tour <i>${icon('van')}</i> You can ask for it</p>
  </div>
</section>

<section class="oc-sec" id="good-to-know">
  <div class="container">
    <h2>Before you ask</h2>
    <div class="py-gap"></div>
    <ul class="tr-tips">
      <li>${icon('van')}<div><h3>Your own car and driver</h3><p>Good for families, older travellers and groups. Say how many you are, and tell us about child seats or a wheelchair.</p></div></li>
      <li>${icon('banknote')}<div><h3>What is in the price?</h3><p>Ask what it covers: transport, entrance tickets, lunch and tips. It changes from tour to tour. ${a('What things cost', 'plan-your-trip/costs.html')}</p></div></li>
      <li>${icon('wind')}<div><h3>The weather decides</h3><p>Wind can stop the cable car, the Robben Island ferry and small boats. Keep a second day free.</p></div></li>
      <li>${icon('key')}<div><h3>Rather go alone?</h3><p>Hire cars, ride apps, buses and driving times are in our guide. ${a('Getting around', 'plan-your-trip/getting-around.html')}</p></div></li>
    </ul>
    ${credit(['way_bus', 'group_township'])}
  </div>
</section>
${invite('tours')}
${last('sw_sea_point_terrace.jpg', 'Now find a place to sleep', 'Pick a base that suits the days you have planned, from city hotels to the Atlantic coast.', 'See Stays', 'stays.html')}` });

/* ---------- The four groups ---------- */
const respect = `
<section class="oc-sec" id="respect">
  <div class="container">
    <h2>How to visit respectfully</h2>
    <div class="py-gap"></div>
    <ul class="tr-tips">
      <li>${'%camera%'}<div><h3>Ask before you photograph people</h3><p>Houses, streets and markets are fine. People are not scenery, so ask first and accept no for an answer. Never photograph children without a parent there.</p></div></li>
      <li>${'%users%'}<div><h3>Go with a local guide</h3><p>A resident can explain what you are looking at. If you wander in alone, you miss the point.</p></div></li>
      <li>${'%shopping-basket%'}<div><h3>Spend money in the neighbourhood</h3><p>Eat at the shebeen, buy from the craft stall and tip the guide directly. Here your money makes the most difference.</p></div></li>
      <li>${'%house%'}<div><h3>Don’t call it a slum tour</h3><p>These are established neighbourhoods with churches, schools, businesses and street life. People live full lives here.</p></div></li>
    </ul>
  </div>
</section>`;
GROUPS.forEach((g) => {
  used = new Set();
  const list = inGroup(g.k), have = Object.keys(WAYS).filter((k) => list.some((x) => keys(x.part + ' ' + x.ask).includes(k))), town = g.k === 'township', noun = g.k === 'beyond' ? 'journeys' : 'tours';
  write(g.url, { title: g.title, desc: g.desc, name: g.name, tint: g.tint, list: list.map((x) => x.name), body: `
<header class="cd-head cd-head--tone oc-head">
  <div class="container">
    <div>
      ${crumbs(CRUMB(g.name))}
      <h1>${esc(g.name)}</h1>
      <p class="cd-intro">${esc(g.intro)}</p>
      <div class="tr-btns"><a class="btn btn-primary" href="#listings">See the ${noun}</a>${a(g.read[0], g.read[1], 'btn btn-outline-dark')}</div>
    </div>
    ${photo('head_' + g.pic, 1200, 860, ' fetchpriority="high"', 'oc-photo')}
  </div>
  ${RANGE}
</header>
${town ? `
<section class="oc-sec tr-story">
  <div class="container">
    <h2>What these tours are</h2>
    <div>
      <p>More than a third of Cape Town’s people live in the townships east and south of the city. They exist because apartheid put them there. Langa was established in 1927, and the forced removals that emptied District Six filled the others.</p>
      <p>A good township tour is led by someone who lives there, spends money in the neighbourhood and treats you as a guest. A bad one drives you past in a sealed minibus. We only want to list the first kind.</p>
    </div>
  </div>
</section>` : ''}
<section class="oc-sec is-tint" id="listings" data-group-page>
  <div class="container">
    <h2>${esc(town ? 'Four neighbourhoods' : g.k === 'beyond' ? 'Seven journeys' : 'Choose your tour')}</h2>
    <div class="tr-filter">
      <p>How do you want to travel?</p>
      <div class="cd-chips" role="group" aria-label="How do you want to travel?"><button type="button" data-way="" aria-pressed="true">Any way</button>${have.map((k) => `<button type="button" data-way="${k}" aria-pressed="false">${icon(WAYS[k][1])}${esc(WAYS[k][0])}</button>`).join('')}</div>
      <p class="sr-only" data-count aria-live="polite"></p>
    </div>
    <div class="listing-grid${town ? ' is-two' : ''}" data-cards data-noun="${noun}">${list.map(card).join('')}
    </div>
  </div>
</section>
${town ? respect.replace(/%([a-z-]+)%/g, (_, n) => icon(n)) + `
<section class="oc-sec tr-guides">
  <div class="container"><h2>Meet the guides</h2><p>We are still adding names and photographs of the guides. Until then, ask us who will show you around.</p>${a('Ask about a township tour', 'contact.html?about=township#contactForm', 'btn btn-primary')}
    ${credit(['head_township', 'tour_gugulethu', 'tour_khayelitsha', 'tour_masiphumelele'])}</div>
</section>` : ''}
<section class="cd-more" aria-labelledby="more-h">
  <div class="container">
    <h2 id="more-h">Other kinds of tour</h2>
    <ul class="oc-next">${GROUPS.filter((o) => o !== g).map((o) => `<li><a href="${o.url}">${photo('group_' + o.pic, 900, 1080, ' loading="lazy"', '', '')}<b>${esc(o.name)}</b><span>${esc(o.short)}</span></a></li>`).join('')}</ul>
    <p class="oc-small">${a('Find a tour by how you travel', HUB + '#how')}</p>
  </div>
</section>
${invite(g.url.replace('.html', ''))}
${g.k === 'beyond' ? last('sw_table_mountain_pink.jpg', 'Papers first, then the packing', 'Every border has its own rules. Check yours before you book anything.', 'Entry rules by country', 'beyond-the-cape.html#before-you-go') : last({ city: 'sw_bokaap_and_mountain.jpg', out: 'sw_chapmans_peak_dusk.jpg', township: 'sw_city_golden_light.jpg' }[g.k], 'Now find a place to sleep', 'Pick a base that suits the days you have planned, from city hotels to the Atlantic coast.', 'See Stays', 'stays.html')}` });
});
console.log(`Built ${HUB}, ${TOWN} and 3 pages in tours/ (${all.length} tours and journeys)`);
require('../search/build.js'); // keep the site search up to date
