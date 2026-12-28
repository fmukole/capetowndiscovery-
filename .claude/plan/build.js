// Builds plan-your-trip.html and the guides in /plan-your-trip/ from data.js, and travel-guide.html, which forwards old links.
// Run from the site folder:  node .claude/plan/build.js
// The menu and footer are copied from tours.html, so change them there first. After a menu change run
// beyond/build.js, then out-of-town/build.js, then this one.
const fs = require('fs'), path = require('path');
const { invite } = require('../partner/invite.js');
const ROOT = path.resolve(__dirname, '../..'), ICONS = path.join(__dirname, '../out-of-town/icons');
const D = require('./data.js'), ALT = require('./photos.json');
const { CHECKED } = D, MAIN = 'plan-your-trip.html', page = (k) => `plan-your-trip/${k}.html`;
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], num = [...Array(12).keys()].map((n) => n + 1);
const esc = (s) => String(s).replace(/&(?!amp;)/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const rand = (n) => 'R' + String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ',');
const ext = (u) => /^https?:/.test(u);
const a = (label, url, cls = '') => `<a${cls && ` class="${cls}"`} href="${esc(url)}"${ext(url) ? ' target="_blank" rel="noopener"' : ''}>${esc(label)}${ext(url) ? '<span class="sr-only"> (opens in a new tab)</span>' : ''}</a>`;
const t = (s) => esc(s).replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, l, u) => a(l, u));
let used;
const icon = (n) => { used.add(n); return `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`; };
const sprite = () => `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${[...used].map((n) => `<symbol id="i-${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${fs.readFileSync(path.join(ICONS, n + '.svg'), 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, '').replace(/\s*\n\s*/g, '')}</symbol>`).join('')}</defs></svg>`;
const photo = (n, w, h, extra = ' loading="lazy"', cls = '') => { if (!(n in ALT)) throw Error('no photo ' + n); return `<img${cls && ` class="${cls}"`} src="images/pt_${n}.jpg" alt="${esc(ALT[n])}" width="${w}" height="${h}"${extra}>`; };

const src = fs.readFileSync(path.join(ROOT, 'tours.html'), 'utf8').replace(/\r\n/g, '\n');
const cut = (x, y) => { const i = src.indexOf(x), j = src.indexOf(y, i); if (i < 0 || j < 0) throw Error('missing ' + x); return src.slice(i, j + y.length); };
const NAV = cut('<nav class="nav"', '\n</nav>').replace(/ aria-current="page"/g, '').replace(/class="drop-link active"/g, 'class="drop-link"').replace(/class="active" /g, '');
const FOOT = cut('<footer class="fx">', '</footer>');
const CRUMB = (name) => name ? [['Home', 'index.html'], ['Plan Your Trip', MAIN], [name]] : [['Home', 'index.html'], ['Plan Your Trip']];
const crumbs = (l) => `<nav class="cd-crumbs" aria-label="Breadcrumb"><ol>${l.map(([n, u]) => `<li>${u ? `<a href="${u}">${esc(n)}</a>` : `<span aria-current="page">${esc(n)}</span>`}</li>`).join('')}</ol></nav>`;

function write(file, { title, desc, body, ld = [], name, tint = 'var(--tint-sea)', js }) {
  let nav = NAV.replace(`class="drop-link" href="${MAIN}"`, `class="drop-link active"${file === MAIN ? ' aria-current="page"' : ''} href="${MAIN}"`).replace(`<li><a href="${file}">`, `<li><a href="${file}" aria-current="page">`);
  if (!nav.includes('drop-link active')) throw Error('menu link not found');
  const graph = [{ '@type': 'BreadcrumbList', itemListElement: CRUMB(name).map(([n], i) => ({ '@type': 'ListItem', position: i + 1, name: n })) }, { '@type': file === MAIN ? 'CollectionPage' : 'WebPage', name: title, description: desc, dateModified: '2026-12-26', about: { '@type': 'Place', name: 'Cape Town, South Africa' } }, ...ld];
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
<link rel="stylesheet" href="css/home.css">
<link rel="stylesheet" href="css/pages.css">
<link rel="stylesheet" href="css/directory.css">
<link rel="stylesheet" href="css/out-of-town.css">
<link rel="stylesheet" href="css/plan-your-trip.css">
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
<main class="py" style="--head:${tint.replace('--tint-', '--head-')};--tint:${tint}">
${body}
</main>

${FOOT}
<script src="js/main.js"></script>
${js ? '<script src="js/plan-your-trip.js"></script>\n' : ''}</body>
</html>
`;
  if (file !== MAIN) h = h.replace(/(href|src)="(?!https?:|mailto:|tel:|#|\.\.\/)([^"]+)"/g, '$1="../$2"');
  fs.writeFileSync(path.join(ROOT, file), h);
}

/* ---------- The guides, in the order people need them ---------- */
const GUIDES = [
  ['itineraries', 'Plan Your Itinerary', 'route', 'Routes for 3 days to 3 weeks', 'card_itinerary'],
  ['when-to-visit', 'When to Visit', 'sun', 'Every month, honestly', 'card_when'],
  ['where-to-stay', 'Where to Stay', 'bed', 'Six areas and the towns beyond', 'card_stay'],
  ['costs', 'Understanding the Costs', 'banknote', 'Prices, sample budgets, calculator', 'card_costs'],
  ['getting-around', 'Getting Around', 'car', 'Airport, cars, buses, borders', 'card_around'],
  ['safety', 'Travel Advice & Safety', 'shield-check', 'Precautions and emergency numbers', 'card_safety'],
  ['first-time-visitors', 'First-Time Visitor Guide', 'flag', 'Papers, money, plugs, manners', 'card_first'],
  ['checklist', 'Travel Checklist', 'list-checks', 'Tick it off, print it, take it along', 'card_checklist'],
];
const RANGE = '<svg class="cd-range" viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden="true"><path d="M-10 170V146C70 138 120 118 162 92L214 44 244 66 270 82 304 74 332 36 352 27 470 24 600 27 702 23 728 40 762 92 838 122 884 98 922 52 938 41 956 54 984 92C1040 112 1100 98 1160 95 1240 94 1300 122 1350 142L1450 150V170Z"/></svg>';
const head = (name, line, img, jump) => `
<header class="cd-head cd-head--tone oc-head">
  <div class="container">
    <div>
      ${crumbs(CRUMB(name))}
      <h1>${esc(name)}</h1>
      <p class="cd-intro">${t(line)}</p>
    </div>
    ${photo(img, 1200, 860, ' fetchpriority="high"', 'oc-photo')}
  </div>
  ${RANGE}
</header>
<nav class="oc-jump" aria-label="On this page"><div class="container">${jump.map(([l, id]) => `<a href="#${id}">${esc(l)}</a>`).join('')}</div></nav>`;
const sec = (id, title, lead, inner, tint) => `
<section class="oc-sec${tint ? ' is-tint' : ''}" id="${id}">
  <div class="container">
    <h2>${esc(title)}</h2>${lead ? `
    <p class="oc-lead">${t(lead)}</p>` : '<div class="py-gap"></div>'}
    ${inner}
  </div>
</section>`;
const next = (from) => { const i = GUIDES.findIndex((g) => g[0] === from), l = [1, 2, 3].map((n) => GUIDES[(i + n) % GUIDES.length]); return `
<section class="cd-more" aria-labelledby="more-h">
  <div class="container">
    <h2 id="more-h">Keep planning</h2>
    <ul class="oc-next">${l.map((g) => `<li><a href="${page(g[0])}">${photo(g[4], 720, 480).replace(/alt="[^"]*"/, 'alt=""')}<b>${esc(g[1])}</b><span>${esc(g[3])}</span></a></li>`).join('')}</ul>
    <p class="oc-small">${a('Back to Plan Your Trip', MAIN)}</p>
  </div>
</section>`; };
const cta = (title, text, label, url, second) => `
<section class="py-cta"><div class="container"><div><h2>${esc(title)}</h2><p>${esc(text)}</p></div><div class="py-btns">${a(label, url, 'btn btn-primary')}${second ? a(second[0], second[1], 'btn btn-outline-dark') : ''}</div></div></section>`;
const checked = (l) => `<p class="py-src">Checked on ${CHECKED}. Rules and prices change, so confirm them here: ${l.map(([n, u]) => a(n, u)).join(', ')}.</p>`;
const tiles = (l) => `<ul class="py-tiles">${l.map(([i, h, x]) => `<li>${icon(i)}<div><h3>${esc(h)}</h3><p>${t(x)}</p></div></li>`).join('')}</ul>`;
const table = (cap, th, rows, cls = '') => `<div class="py-scroll" tabindex="0" role="region" aria-label="${esc(cap)}"><table class="py-table ${cls}"><caption class="sr-only">${esc(cap)}</caption><thead><tr>${th.map((x) => `<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => i ? `<td data-th="${esc(th[i])}">${c}</td>` : `<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;

/* ---------- Landing page ---------- */
used = new Set();
{
  const card = (k, text, extra = '', cls = '') => { const g = GUIDES.find((x) => x[0] === k); return `<li class="py-card${cls}">${photo(g[4], 720, 480)}<div><h3>${icon(g[2])}${a(g[1], page(k))}</h3><p>${t(text)}</p>${extra}</div></li>`; };
  const quick = D.TRIPS.map((x) => a(x[0] === 'longer' ? 'Longer' : x[0].replace('-days', ' days'), `${page('itineraries')}#${x[0]}`)).join('');
  const facts = [['banknote', 'Money', 'Rand (ZAR). Cards work almost everywhere.'], ['languages', 'Language', 'English is widely spoken. There are 12 official languages.'], ['clock', 'Time', 'Two hours ahead of UTC, all year.'], ['plug', 'Plugs', 'Types M and N, 230 volts.'], ['car', 'Driving', 'On the left.'], ['phone', 'Emergency', '112 from any mobile phone.']];
  const far = [['Garden Route', 'out-of-cape-town/garden-route.html'], ['The Karoo', 'out-of-cape-town/karoo.html'], ['Kruger National Park', 'beyond-the-cape/south-africa.html#kruger'], ['Namibia', 'beyond-the-cape/namibia.html'], ['Botswana', 'beyond-the-cape/botswana.html'], ['Zimbabwe and Victoria Falls', 'beyond-the-cape/zimbabwe.html'], ['Zambia', 'beyond-the-cape/zambia.html'], ['Mozambique', 'beyond-the-cape/mozambique.html']];
  const tools = [['calculator', 'Holiday Budget Calculator', 'Change any figure and see your total.', 'Work out a budget', page('costs') + '#calculator'], ['calendar-range', 'Trip Duration Planner', 'Pick your days and get a plan for each one.', 'Plan my days', 'trip-planner.html'], ['list-checks', 'Travel Checklist', 'Tick things off. Your ticks are saved on this device.', 'Open the checklist', page('checklist')], ['sun', 'Seasonal Travel Guide', 'Choose a month and see what it is good for.', 'Choose a month', page('when-to-visit') + '#months'], ['printer', 'Travel Preparation Guide', 'The checklist and key numbers on paper, or saved as a PDF.', 'Print or save it', page('checklist') + '#print']];
  const old = fs.readFileSync(path.join(__dirname, 'special-trips.html'), 'utf8').trim();
  write(MAIN, { title: 'Plan Your Trip to Cape Town and Southern Africa', desc: 'Plan a Cape Town and Southern Africa trip: when to visit, where to stay, costs, transport, safety, sample routes and free planning tools.', body: `
<header class="py-hero">
  ${photo('hero', 1920, 1000, ' fetchpriority="high"')}
  <div class="container"><div class="py-hello">
    ${crumbs(CRUMB())}
    <h1>Plan your trip. Make the most of Southern Africa.</h1>
    <p>Everything you need to plan your visit — from choosing when to travel and where to stay, to understanding costs, transport, safety and unforgettable experiences.</p>
    <a class="btn btn-primary" href="#start">Start Planning</a>
  </div></div>
  ${RANGE}
</header>

<section class="oc-sec" id="start">
  <div class="container">
    <h2>Start with one question</h2>
    <p class="oc-lead">Open the card that worries you most. Each guide is short, and leads to the next.</p>
    <ul class="py-dash">
      ${card('itineraries', 'How long have you got? Pick a length and see a route that fits, with what to book and what to skip.', `<p class="py-quick">${quick}</p>`, ' is-wide')}
      ${card('when-to-visit', 'Beaches in summer, whales and flowers in spring, safari in winter. See what your month is good for.')}
      ${card('where-to-stay', 'City, sea or vineyards. Where you sleep shapes the whole trip.')}
      ${card('costs', 'What things cost, three sample budgets, and a calculator for your own.')}
      ${card('getting-around', 'From the airport to the open road: apps, cars, buses, flights and borders.')}
      ${card('safety', 'Sensible habits, health, the sea and the mountain, and numbers to save.')}
      <li class="py-card">${photo('card_events', 720, 480)}<div><h3>${icon('calendar-days')}${a('Events Calendar', 'events-calendar.html')}</h3><p>Festivals, races and seasons month by month, with the dates announced for 2027.</p></div></li>
      ${card('first-time-visitors', 'Landing for the first time? Papers, cash, SIM cards, plugs and manners.')}
    </ul>
  </div>
</section>

<section class="oc-sec is-tint" id="first-time">
  <div class="container py-first">
    ${photo('arrive', 900, 640)}
    <div>
      <h2>Your first time in South Africa?</h2>
      <p>You will find it easier than you expect. Know these six things before you land, and read the rest on the plane.</p>
      <ul class="py-facts">${facts.map(([i, h, x]) => `<li>${icon(i)}<div><b>${h}</b>${x}</div></li>`).join('')}</ul>
      <div class="py-btns">${a('First-Time Visitor Guide', page('first-time-visitors'), 'btn btn-primary')}${a('Papers and entry', page('first-time-visitors') + '#entry', 'btn btn-outline-dark')}</div>
    </div>
  </div>
</section>

<section class="py-far" id="beyond">
  ${photo('beyond', 1600, 760)}
  <div class="container"><div>
    <h2>Your Southern African adventure doesn’t have to end in Cape Town.</h2>
    <p>Add a road trip along the coast, or fly north for elephants, dunes and one enormous waterfall.</p>
    <ul>${far.map(([n, u]) => `<li>${a(n, u)}</li>`).join('')}</ul>
    <div class="py-btns">${a('Explore Out of Cape Town', 'out-of-cape-town.html', 'btn btn-primary')}${a('Discover Beyond the Cape', 'beyond-the-cape.html', 'btn btn-amber')}</div>
  </div></div>
</section>

<section class="py-tools" id="tools">
  <div class="container">
    <h2>Practical travel tools</h2>
    <p class="oc-lead">Free, with no sign-up. What you enter stays on your own device.</p>
    <ul>${tools.map(([i, h, x, l, u]) => `<li><a href="${u}">${icon(i)}<h3>${h}</h3><p>${x}</p><span>${l}</span></a></li>`).join('')}</ul>
  </div>
</section>

${old}

<section class="next-step oc-last">
  <img src="images/sw_city_and_harbour.jpg" alt="" loading="lazy">
  <div class="container">
    <h2>Next: see what’s in the city</h2>
    <p>You know when to come and where to base yourself. Now choose what to see first.</p>
    <a href="explore-cape-town.html" class="btn btn-primary">See In Cape Town</a>
  </div>
</section>` });
}

/* ---------- Itineraries ---------- */
used = new Set();
{
  const body = head('Plan Your Itinerary', 'Six routes that leave room to breathe. Use one as it is, or as the start of your own.', 'head_itineraries', D.TRIPS.map((x) => [x[0] === 'longer' ? 'Longer' : x[0].replace('-days', ' days'), x[0]])) + `
<section class="oc-sec" id="routes"><div class="container"><h2>Choose by length</h2><p class="oc-lead">The days can change places. Watch the weather, and give the clear ones to the mountain.</p>
${D.TRIPS.map(([k, name, img, line, who, car, days, mind, links, plan]) => `  <article class="py-trip" id="${k}">
    ${photo(img, 900, 640)}
    <div>
      <h3>${esc(name)}</h3>
      <p>${esc(line)}</p>
      <dl class="py-who"><div><dt>Good for</dt><dd>${esc(who)}</dd></div><div><dt>Hire car</dt><dd>${esc(car)}</dd></div></dl>
      <dl class="py-days">${days.map(([d, x]) => `<div><dt>${esc(d)}</dt><dd>${t(x)}</dd></div>`).join('')}</dl>
      <p class="py-mind"><b>Keep in mind</b> ${esc(mind)}</p>
      <div class="cd-links">${plan ? a(`Plan my ${plan} days`, `trip-planner.html#d=${plan}`, 'is-stay') : ''}${links.map(([l, u, c]) => a(l, u, c && 'is-' + c)).join('')}</div>
    </div>
  </article>`).join('\n')}
</div></section>` + cta('Want a plan made for you?', 'Tell the Trip Planner what you like, and it lays out each day. You can send us the result.', 'Open the Trip Planner', 'trip-planner.html', ['Ask us', 'contact.html?about=trip#contactForm']) + next('itineraries');
  write(page('itineraries'), { tint: 'var(--tint-sun)', name: 'Plan Your Itinerary', title: 'Cape Town and South Africa Itineraries: 3 to 14 Days and Longer', desc: 'Day-by-day routes for 3, 5 and 7 days in Cape Town, 10 days in South Africa, 14 days in Southern Africa, and longer trips.', body, ld: [{ '@type': 'ItemList', name: 'Itineraries', itemListElement: D.TRIPS.map((x, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'TouristTrip', name: x[1], description: x[3] } })) }] });
}

/* ---------- When to visit ---------- */
used = new Set();
{
  const months = `<div class="py-months" data-months>
      <div class="py-pick" role="group" aria-label="Choose a month">${D.MONTHS.map((m, i) => `<button type="button" data-m="${i + 1}" aria-pressed="false" aria-controls="m-${i + 1}" class="is-${m[1]}"><span aria-hidden="true">${MON[i]}</span><span class="sr-only">${m[0]}</span></button>`).join('')}</div>
      <div aria-live="polite">${D.MONTHS.map((m, i) => { const good = D.GRID.filter((g) => g[3].includes(i + 1)); return `<article class="py-month is-${m[1]}" id="m-${i + 1}">
        <div class="py-temp"><h3>${m[0]}</h3><p><b>${m[2]}°</b><span>by day</span></p><p><b>${m[3]}°</b><span>at night</span></p><p><b>${m[4]}</b><span>rainy days</span></p></div>
        <div><p class="py-say">${esc(m[5])}</p><p><b>Good for</b> ${esc(m[6])}</p><p><b>Keep in mind</b> ${esc(m[7])}</p>${good.length ? `<p><b>At its best</b> ${good.map((g) => a(g[0] === 'Safari' || g[0].includes('water') || g[0] === 'Full flow' ? `${g[0]}, ${g[1]}` : g[0], g[2])).join(' · ')}</p>` : ''}<div class="cd-links">${a(`Events in ${m[0]}`, `events-calendar.html#${m[0].toLowerCase()}`)}</div></div>
      </article>`; }).join('')}</div></div>`;
  const grid = `<div class="py-scroll" tabindex="0" role="region" aria-label="What is good in each month"><table class="py-grid"><caption class="sr-only">What is good in each month</caption><thead><tr><th scope="col">What and where</th>${MON.map((m) => `<th scope="col">${m}</th>`).join('')}</tr></thead><tbody>${D.GRID.map((g) => `<tr><th scope="row">${a(g[0], g[2])}<span>${esc(g[1])}</span></th>${num.map((n) => g[3].includes(n) ? '<td class="is-best"><span class="sr-only">Best</span></td>' : g[4].includes(n) ? '<td class="is-good"><span class="sr-only">Good</span></td>' : '<td><span class="sr-only">–</span></td>').join('')}</tr>`).join('')}</tbody></table></div><p class="py-key" aria-hidden="true"><span class="is-best"></span>Best <span class="is-good"></span>Good</p>`;
  const body = head('When to Visit', 'There is no single best season. It depends on what you want: hot beaches, flowers, whales, lions or a lower bill.', 'head_when', [['By month', 'months'], ['What is good when', 'calendar'], ['The four seasons', 'seasons'], ['Other regions', 'regions']])
    + sec('months', 'What is your month like?', 'Pick a month. Temperatures are averages in °C for Cape Town.', months)
    + sec('calendar', 'What is good when', 'The Cape’s summer is not everyone’s summer. North of here, winter is the dry season, and the best time for safari.', grid, 1)
    + sec('seasons', 'The four seasons', '', `<ul class="cd-grid py-four">${D.SEASONS.map(([k, n, w, x]) => `<li class="cd-card">${photo('season_' + k, 640, 440, ' loading="lazy"', 'cd-pic')}<h3 class="py-plain">${n}</h3><span class="py-sub">${w}</span><p>${x}</p></li>`).join('')}</ul>`)
    + sec('regions', 'The weather elsewhere', 'Southern Africa is bigger than it looks on a map. Pack for the place, not only the month.', `<dl class="py-rows">${D.CLIMATE.map(([n, x]) => `<div><dt>${n}</dt><dd>${x}</dd></div>`).join('')}</dl><p class="py-src">Temperatures and rainy days are the 1991–2020 averages for Cape Town International Airport, from the World Meteorological Organization figures. See ${a('today’s forecast', 'https://www.weathersa.co.za/')} from the South African Weather Service.</p>`, 1)
    + cta('Something special on that week?', 'Check the festivals, races and concerts before you fix your dates.', 'See the Events Calendar', 'events-calendar.html') + next('when-to-visit');
  write(page('when-to-visit'), { tint: 'var(--tint-coral)', name: 'When to Visit', title: 'When to Visit Cape Town: Weather, Whales, Flowers and Safari by Month', desc: 'Cape Town weather month by month, plus the best times for beaches, hiking, whales, wildflowers, safari and Victoria Falls.', body, js: 1 });
}

/* ---------- Where to stay ---------- */
used = new Set();
{
  const body = head('Where to Stay', 'Cape Town is spread out. The area you choose changes your days more than the hotel does.', 'head_stay', [['In the city', 'areas'], ['Beyond the city', 'bases'], ['Before you book', 'book']])
    + sec('areas', 'Six areas, six kinds of trip', 'Split your stay if you can: a few nights in town, then a few by the sea.', `<ul class="cd-grid">${D.AREAS.map(([k, n, img, x, good, mind, f, g]) => `<li class="cd-card" id="${k}">${photo(img, 640, 440, ' loading="lazy"', 'cd-pic')}<h3 class="py-plain">${esc(n)}</h3><p>${esc(x)}</p><p><b>Good for</b> ${esc(good)}</p><p><b>Keep in mind</b> ${esc(mind)}</p><div class="cd-links">${f ? a('Stays here', `stays.html?area=${encodeURIComponent(f)}#listings`, 'is-stay') : ''}${a('About the area', g)}</div></li>`).join('')}</ul>`)
    + sec('bases', 'Bases beyond Cape Town', 'Good places to sleep on a longer route, and how long to give each one.', table('Bases beyond Cape Town', ['Region', 'Base', 'How long', 'Why'], D.BASES.map((b) => [a(b[0], b[4]), esc(b[1]), b[2], esc(b[3])])) + '<p class="oc-small">See real places to sleep in the <a href="stays/cape-winelands.html">Winelands</a>, on the <a href="stays/garden-route.html">Garden Route</a>, across <a href="stays/south-africa.html">South Africa</a> and in <a href="stays/southern-africa.html">Southern Africa</a>.</p>', 1)
    + sec('book', 'Before you book', '', tiles([['calendar-days', 'Book December early', 'Rooms for December, January and Easter go months ahead. From May to August you can be more relaxed.'], ['car', 'Ask about parking', 'Off-street parking matters if you hire a car, above all in the city.'], ['shield-check', 'Read recent reviews', 'Look for what guests say about the street at night, not only the breakfast.'], ['info', 'Ask about heating', 'Older houses can be cold from June to August. Check that there is a heater.']]))
    + cta('Ready to look at rooms?', 'See the places we list, and filter them by area and price.', 'See Stays', 'stays.html', ['Compare the costs', page('costs')]) + next('where-to-stay');
  write(page('where-to-stay'), { tint: 'var(--tint-lilac)', name: 'Where to Stay', title: 'Where to Stay in Cape Town: The Best Area for Your Trip', desc: 'Compare the City Centre, Waterfront, Atlantic Seaboard, Southern Suburbs, False Bay and Blouberg, plus bases for a longer trip.', body });
}

/* ---------- Costs ---------- */
used = new Set();
{
  const N = 5, P = 2, CARS = [0, 2, 5], TOURS = [0, 1, 2]; // sample: five nights for two people
  const sample = D.STYLES.map(([k, n, x, v], i) => { const base = D.FEES.filter((f) => f[5]).reduce((s, f) => s + f[2], 0) * P; const rows = [['Room, 5 nights', v.bed * N], ['Food and drink', v.food * P * N], ['Rides', v.ride * N], ['Hire car and petrol', CARS[i] ? CARS[i] * D.CAR.day + CARS[i] * 100 * D.CAR.use / 100 * D.CAR.litre : 0], ['Guided tours', TOURS[i] * D.TOUR * P], ['Tickets', base], ['Extras and tips', v.extra * N]]; const sum = rows.reduce((s, r) => s + r[1], 0); return { k, n, x, rows, sum }; });
  const field = (id, label, value, step = 10, hint = '') => `<label class="py-f" for="b-${id}"><span>${label}${hint && `<small>${hint}</small>`}</span><input type="number" inputmode="decimal" id="b-${id}" name="${id}" min="0" step="${step}" value="${value}"></label>`;
  const mid = D.STYLES[1][3];
  const calc = `<form class="py-calc" data-budget data-styles="${esc(JSON.stringify(Object.fromEntries(D.STYLES.map((s) => [s[0], s[3]]))))}" data-use="${D.CAR.use}" novalidate>
      <div class="py-inputs">
        <fieldset><legend>Your trip</legend><div class="py-fs">${field('nights', 'Nights', 5, 1)}${field('people', 'Travellers', 2, 1)}${field('rooms', 'Rooms', 1, 1)}</div></fieldset>
        <fieldset><legend>Travel style</legend><div class="py-style">${D.STYLES.map((s) => `<label><input type="radio" name="style" value="${s[0]}"${s[0] === 'mid' ? ' checked' : ''}><span><b>${s[1]}</b>${s[2]}</span></label>`).join('')}</div></fieldset>
        <fieldset><legend>Daily costs, in rand</legend><p class="py-hint">Our estimates. Type over any of them.</p><div class="py-fs">${field('bed', 'One room, a night', mid.bed, 50)}${field('food', 'Food, each person a day', mid.food, 50)}${field('ride', 'Rides, a day', mid.ride, 50)}${field('extra', 'Tips and extras, a day', mid.extra, 50)}</div></fieldset>
        <fieldset><legend>Car and road trips</legend><div class="py-fs">${field('cardays', 'Days with a hire car', 2, 1)}${field('carday', 'Car hire, a day', D.CAR.day, 10)}${field('km', 'Kilometres you will drive', 250, 10)}${field('litre', 'Petrol, a litre', D.CAR.litre, .1)}</div></fieldset>
        <fieldset><legend>Tickets</legend><p class="py-hint">Published adult prices for visitors from abroad. Children and residents often pay less.</p><div class="py-ticks">${D.FEES.map((f) => `<label><input type="checkbox" name="fee" value="${f[2]}"${f[5] ? ' checked' : ''}><span>${esc(f[1])}</span><b>${rand(f[2])}</b></label>`).join('')}</div></fieldset>
        <fieldset><legend>Tours and the rest</legend><div class="py-fs">${field('tours', 'Full-day tours, each person', 1, 1)}${field('tour', 'One tour', D.TOUR, 50)}${field('safari', 'Safari, whole group', 0, 100, 'From your quote')}${field('flights', 'Flights, whole group', 0, 100, 'From your quote')}${field('cover', 'Insurance, whole group', 0, 100, 'From your quote')}${field('shop', 'Shopping', 0, 100)}</div></fieldset>
        <fieldset><legend>Your own currency (optional)</legend><p class="py-hint">We don’t show live rates. Look up today’s rate and type it in.</p><div class="py-fs"><label class="py-f" for="b-code"><span>Currency</span><input type="text" id="b-code" name="code" maxlength="4" placeholder="EUR" autocomplete="off"></label>${field('rate', 'Rand for one unit', '', .01)}</div></fieldset>
      </div>
      <aside class="py-total" aria-live="polite"><p class="py-cap">Estimated total</p><p class="py-sum" data-sum>–</p><p data-conv hidden></p><p data-each></p><ul data-lines></ul><p class="py-hint">An estimate from the figures on this page, not a quote.</p><div class="py-btns"><button type="button" class="btn btn-primary" data-print>Print or save</button><button type="reset" class="btn btn-outline-dark">Start again</button></div></aside>
      <noscript><p>The calculator needs JavaScript. The sample budgets below work without it.</p></noscript>
    </form>`;
  const body = head('Understanding the Costs', 'Good value for many visitors, and not as cheap as people say. Here is what to expect, and a calculator for your own trip.', 'head_costs', [['What things cost', 'typical'], ['Published prices', 'prices'], ['Calculator', 'calculator'], ['Sample budgets', 'samples']])
    + sec('typical', 'What things cost', 'These are our estimates, to help you plan. They are not quotes. Exact prices depend on the season and the business.', `<ul class="py-costs">${D.COSTS.map(([i, n, p, x, l]) => `<li>${icon(i)}<div><h3>${n}</h3><p class="py-price">${p}</p><p>${t(x)}</p>${a(l[0], l[1])}</div></li>`).join('')}</ul>`)
    + sec('prices', 'Published prices', `These are set by the attractions, for adults visiting from abroad. We found them in published 2026–27 price lists and guides on ${CHECKED}. Open the official page to confirm before you pay.`, table('Published entrance prices', ['Attraction', 'Adult', 'Good to know', 'Official page'], D.FEES.map((f) => [esc(f[1]), `<b>${rand(f[2])}</b>`, esc(f[3]), a('Check the price', f[4])])) + `<p class="oc-small">Petrol was R25.85 a litre at the coast and R26.72 inland in December 2026 (95 unleaded). ${a('See this month’s price', 'https://www.aa.co.za/fuel-pricing/')}.</p>`, 1)
    + sec('calculator', 'Holiday budget calculator', 'Start with a travel style, then change any number. The total updates as you type.', calc)
    + sec('samples', 'Sample budgets', 'Five nights in Cape Town for two people sharing a room, without flights, insurance or shopping. Worked out from the estimates on this page.', `<ul class="py-samples">${sample.map((s) => `<li><h3>${s.n}</h3><p>${s.x}</p><p class="py-sum">${rand(Math.round(s.sum / 100) * 100)}</p><p class="py-sub">about ${rand(Math.round(s.sum / P / N / 50) * 50)} a person a day</p><dl>${s.rows.map((r) => `<div><dt>${r[0]}</dt><dd>${r[1] ? rand(r[1]) : '–'}</dd></div>`).join('')}</dl></li>`).join('')}</ul>`, 1)
    + cta('Know your budget? Find your bed.', 'Filter the stays by price a night.', 'See Stays', 'stays.html', ['See Tours', 'tours.html']) + next('costs');
  write(page('costs'), { tint: 'var(--tint-leaf)', name: 'Understanding the Costs', title: 'Cape Town Travel Costs and Holiday Budget Calculator', desc: 'What a Cape Town trip costs: rooms, food, car hire, fuel, tours, entrance fees and tips, with sample budgets and a free calculator.', body, js: 1 });
}

/* ---------- Getting around ---------- */
used = new Set();
{
  const time = (h) => { const m = Math.round(h * 60 / 5) * 5; return h >= 4 ? `${Math.round(h * 2) / 2} hours`.replace('.5', '½') : m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''}`; };
  const body = head('Getting Around', 'Most visitors mix two or three ways to travel: an app in the city, a car for the coast, a flight for the rest.', 'head_around', [['From the airport', 'airport'], ['In the city', 'ways'], ['Driving', 'driving'], ['Distances', 'distances'], ['Buses and flights', 'long'], ['Borders', 'borders']])
    + sec('airport', 'From the airport', 'Cape Town International is about 20 km from the centre. Allow 25 minutes on a quiet road, and up to an hour at rush hour.', tiles([['smartphone', 'Ride app', 'Order inside the terminal on the free Wi-Fi, then follow the signs to the pick-up area. Check the number plate before you get in.'], ['user', 'Booked driver', 'Someone waits with your name. The easiest choice late at night, or with children.'], ['car', 'Hire car', 'The rental offices are beside the terminal. Use the N2 into town, not a shortcut on your map app.'], ['bus', 'No airport bus', 'The MyCiTi airport route is [suspended](https://www.myciti.org.za/en/routes/). Older guides still mention it.']]) + checked([['Airports Company South Africa', 'https://www.airports.co.za/'], ['MyCiTi', 'https://www.myciti.org.za/en/routes/']]))
    + sec('ways', 'In and around the city', '', `<ul class="py-ways">${D.WAYS.map(([i, n, x, good, mind]) => `<li>${icon(i)}<h3>${n}</h3><p>${t(x)}</p><p><b>Good for</b> ${esc(good)}</p><p><b>Watch out</b> ${t(mind)}</p></li>`).join('')}</ul>`, 1)
    + '\n' + invite('plan-your-trip/getting-around') + '\n'
    + sec('driving', 'Driving here', 'Main roads are good and well signed. The habits take a day to learn.', tiles([['car', 'Keep left', 'The limit is usually 60 km/h in towns, 100 on country roads and 120 on highways. Lower signs always win.'], ['circle-help', 'Four-way stops', 'Everybody stops. Whoever arrived first goes first.'], ['file-text', 'Your licence', 'Bring the card. If it has no photo or isn’t in English, get an international permit before you leave home.'], ['shield-check', 'Doors and bags', 'Lock the doors, and put bags in the boot before you set off, not when you park.'], ['fuel', 'Fuel', 'Attendants fill the tank for you, and a small tip is normal. Stay above half on empty roads.'], ['moon', 'After dark', 'Avoid country roads at night. People and animals walk on them, and potholes are hard to see.'], ['route', 'Chapman’s Peak Drive', 'A toll road that closes for wind, rain and falling rocks. [Check if it is open](https://chapmanspeakdrive.co.za/) that morning.'], ['landmark', 'Gravel roads', 'Slow down, and ask the hire company if your cover includes gravel.']]))
    + sec('distances', 'How far is it?', 'Driving time from the centre of Cape Town, in normal traffic and without stops. Add a break every two hours.', table('Distances from Cape Town', ['To', 'Distance', 'Driving time'], D.ROADS.map((r) => [r[3] && !r[3].includes('#airport') ? a(r[0], r[3]) : esc(r[0]), `About ${String(r[1]).replace(/\B(?=(\d{3})+$)/g, ',')} km`, time(r[2])])) + '<p class="oc-small">Anything over six hours is better in two days, or by air.</p>', 1)
    + sec('long', 'Longer journeys', '', tiles([['plane', 'Domestic flights', 'Cape Town has many flights a day to Johannesburg, in about two hours. Others go to George, Durban, and airports near the Kruger.'], ['bus', 'Coaches', 'Long-distance coaches link the big cities, often overnight. [Intercape](https://www.intercape.co.za/) is one of them. Choose a stop you can reach safely.'], ['car', 'One-way car hire', 'Drive the Garden Route, hand the car back in George or Gqeberha, and fly on. Ask about the one-way fee.']]))
    + sec('borders', 'Travelling between countries', 'Every country has its own entry rules. See [the rules for each neighbour](beyond-the-cape.html#before-you-go) first.', tiles([['file-text', 'A letter for the car', 'You need written permission from the hire company to take a car over the border. Ask for it when you book, because it takes a few days.'], ['banknote', 'Road charges', 'Most neighbours charge foreign cars at the border, and some want extra insurance. Carry cash as well as a card.'], ['clock', 'Opening hours', 'Many border posts close at night. Check the hours and arrive by early afternoon.'], ['baby', 'Children', 'You may be asked for a full birth certificate, and a letter from a parent who isn’t with you.']]), 1)
    + cta('Rather not drive?', 'Our tours include the transport, so everyone can look out of the window.', 'See Tours', 'tours.html', ['Out of Cape Town', 'out-of-cape-town.html']) + next('getting-around');
  write(page('getting-around'), { tint: 'var(--tint-apricot)', name: 'Getting Around', title: 'Getting Around Cape Town: Airport, Car Hire, Buses and Borders', desc: 'How to travel in and from Cape Town: airport transfers, ride apps, car hire, MyCiTi buses, driving rules, road distances and borders.', body });
}

/* ---------- Safety ---------- */
const SOS = [['112', '112', 'Any emergency, from a mobile phone'], ['021 480 7700', '0214807700', 'City of Cape Town emergencies, from any phone'], ['10111', '10111', 'Police'], ['10177', '10177', 'Ambulance'], ['087 094 9774', '0870949774', 'Sea rescue (NSRI)'], ['021 937 0300', '0219370300', 'Mountain and wilderness rescue'], ['086 110 6417', '0861106417', 'Table Mountain National Park'], ['078 174 4244', '0781744244', 'Shark Spotters'], ['107', '107', 'City emergencies, from a landline only']];
const sos = `<ul class="py-sos">${SOS.map(([n, tel, x]) => `<li><a href="tel:${tel}">${n}</a><span>${x}</span></li>`).join('')}</ul>`;
used = new Set();
{
  const body = head('Travel Advice & Safety', 'Most visits go smoothly. Crime is real here too, and a few habits lower the risk a great deal.', 'head_safety', [['Emergency numbers', 'emergency'], ['Out and about', 'everyday'], ['Mountain and sea', 'outdoors'], ['Health', 'health'], ['Travel kindly', 'responsible']])
    + sec('emergency', 'Save these numbers', 'Do it before you fly. Press a number to call it.', sos + checked([['City of Cape Town', 'https://www.capetown.gov.za/'], ['NSRI', 'https://www.nsri.org.za/'], ['Shark Spotters', 'https://sharkspotters.org.za/']]))
    + sec('everyday', 'Out and about', '', tiles([['footprints', 'Walking', 'By day, keep to busy streets. After dark, take a ride, even for a few blocks.'], ['smartphone', 'Phones and bags', 'Step inside a shop to read your map. In a restaurant, keep your bag on your lap, not on the chair.'], ['banknote', 'Cash machines', 'Use one inside a mall or bank. If anybody offers help, stop and take your card.'], ['car', 'Cars', 'Leave nothing you can see through the window. If you feel followed, drive to a petrol station or police station.'], ['taxi', 'Rides', 'Order in the app, check the plate and the driver, and wait indoors.'], ['bed', 'Your room', 'Choose a place with secure entry and parking. Use the safe, and carry a copy of your passport.'], ['house', 'Townships', 'Go with a local guide. You will be welcome, and you will understand far more. [See the tours](township-tours.html).'], ['megaphone', 'Protests', 'They sometimes block roads. Ask your host, and go another way.']]) + checked([['UK government travel advice', 'https://www.gov.uk/foreign-travel-advice/south-africa']]) + '<p class="py-src">Your own government may give different advice, and your insurance may depend on it.</p>', 1)
    + sec('outdoors', 'On the mountain and in the sea', '', tiles([['mountain', 'Hike in a group', 'Go with four or more people on a busy path, in daylight. Tell somebody your route and when you expect to be back.'], ['wind', 'Weather turns fast', 'Take water, a warm layer and a charged phone, even on a hot morning. Turn back if cloud comes down.'], ['waves', 'Swim between the flags', 'The water is cold and rip currents are strong. If one takes you, float, stay calm and wave for help.'], ['fish', 'Shark flags', 'Look for the Shark Spotters flag at the beach, and read the sign that explains the colours.'], ['bird', 'Keep your distance', 'Never touch seals, penguins or baboons. Rabies has been found in Cape seals. After a bite, wash the wound and see a doctor at once.'], ['flame', 'Fire', 'Summer is fire season. Light fires only where a sign allows it.']]))
    + sec('health', 'Health and insurance', '', tiles([['heart-pulse', 'Medical care', 'Private hospitals in the cities are very good, and expensive. Many ask for payment or proof of insurance first.'], ['shield-check', 'Insurance', 'Check that it covers medical care, a flight home, and what you plan to do.'], ['info', 'Malaria', 'There is none in Cape Town. There is a risk around the Kruger and in some neighbouring countries. Ask a clinic about tablets.'], ['file-text', 'Yellow fever', 'You need a certificate if you arrive from a country where the disease is present.'], ['droplets', 'Tap water', 'It is safe to drink in Cape Town and other big cities. In rural areas, ask.'], ['sun', 'Sun', 'It is stronger than it feels in the wind. Cover up at midday.']]) + checked([['National Institute for Communicable Diseases', 'https://www.nicd.ac.za/'], ['UK health advice', 'https://www.gov.uk/foreign-travel-advice/south-africa/health']]), 1)
    + sec('responsible', 'Travel kindly', '', tiles([['camera', 'Ask first', 'Ask before you photograph people, above all children. Bo-Kaap and the townships are homes, not sets.'], ['store', 'Spend locally', 'Buy from the maker, eat in family places, and book local guides.'], ['droplets', 'Save water', 'Cape Town has nearly run dry before. Keep showers short.'], ['leaf', 'Leave it there', 'Stay on the path, take your litter with you, and leave shells and flowers where they are.'], ['binoculars', 'Wild means wild', 'Avoid places that let you hold, walk with or feed wild animals.'], ['hand-heart', 'Giving', 'Support a project that works all year, rather than handing out sweets or cash to children.']]))
    + cta('See it with someone who knows it', 'A good guide is the simplest safety advice of all.', 'See Tours', 'tours.html', ['Township tours', 'township-tours.html']) + next('safety');
  write(page('safety'), { tint: 'var(--tint-lagoon)', name: 'Travel Advice & Safety', title: 'Is Cape Town Safe? Travel Advice, Health and Emergency Numbers', desc: 'Calm, practical safety advice for Cape Town: walking, driving, hiking, swimming, health and insurance, plus emergency numbers to save.', body });
}

/* ---------- First-time visitors ---------- */
used = new Set();
{
  const words = [['Molweni', 'Hello, to several people', 'isiXhosa'], ['Enkosi', 'Thank you', 'isiXhosa'], ['Dankie', 'Thank you', 'Afrikaans'], ['Howzit', 'Hello, how are you?', 'South African English'], ['Robot', 'Traffic light', 'South African English'], ['Just now', 'Later. Perhaps', 'South African English'], ['Braai', 'A barbecue, and a whole afternoon', 'Afrikaans'], ['Lekker', 'Nice, tasty, good', 'Afrikaans']];
  const body = head('First-Time Visitor Guide', 'Your first time in South Africa? Read this before you pack, and again on the plane.', 'head_first', [['Papers and entry', 'entry'], ['When you land', 'arriving'], ['Money', 'money'], ['Phone, power, time', 'practical'], ['Language', 'language'], ['Manners', 'manners'], ['What to expect', 'expect']])
    + sec('entry', 'Papers and entry', 'Rules depend on your passport, so we don’t guess. These official pages have the answer for you.', `<div class="py-two"><div class="py-rule"><h3>${icon('landmark')}Official requirements</h3><ul>
        <li><b>Visa or no visa.</b> Look for your country on the ${a('Home Affairs list', 'https://www.dha.gov.za/index.php/immigration-services/exempt-countries')}. Some travellers now apply online for an ${a('electronic travel authorisation', 'https://eta.dha.gov.za')}.</li>
        <li><b>Traveller declaration.</b> Since 1 July 2026, everyone who enters or leaves fills in a free online form, one for each person, children included. Use only the ${a('SARS page', 'https://www.sars.gov.za/travellerdeclaration/')}.</li>
        <li><b>Passport.</b> The UK government tells its travellers to have 30 days left after the day they leave, and two blank pages. Check what applies to yours.</li>
        <li><b>Children under 18.</b> Extra papers can be needed, such as a birth certificate or a letter of consent. Ask Home Affairs or your airline.</li>
        <li><b>Yellow fever.</b> Bring a certificate if you arrive from a country where the disease is present.</li></ul></div>
      <div class="py-rule is-soft"><h3>${icon('info')}Our advice</h3><ul>
        <li>Check the rules when you book, and again the week before you fly.</li>
        <li>Type official addresses yourself. Copycat sites charge for forms that are free.</li>
        <li>Print your return ticket and the address of your first stay. An officer may ask.</li>
        <li>Going to other countries too? Each has ${a('its own rules', 'beyond-the-cape.html#before-you-go')}.</li></ul></div></div>` + checked([['Home Affairs', 'https://www.dha.gov.za/index.php/immigration-services/exempt-countries'], ['SARS', 'https://www.sars.gov.za/travellerdeclaration/'], ['UK government', 'https://www.gov.uk/foreign-travel-advice/south-africa/entry-requirements']]))
    + sec('arriving', 'When you land in Cape Town', 'International flights arrive at one airport, close to the city. These are the steps.', `<ol class="py-steps"><li><b>Passport control.</b> Have your passport and your declaration ready. Look at the date in your stamp before you walk on.</li><li><b>Bags and customs.</b> Declare what you must. Amounts over R25,000 in rand, or over US$10,000 in other money, have to be declared. ${a('See the customs rules', 'https://www.sars.gov.za/customs-and-excise/travellers/arrival-in-sa/')}.</li><li><b>Cash and SIM card.</b> Both are in the arrivals hall. Draw a little cash from a bank machine there.</li><li><b>Into town.</b> Order a ride, meet your driver or collect the car. ${a('Compare the choices', page('getting-around') + '#airport')}.</li></ol>`, 1)
    + sec('money', 'Money', '', tiles([['banknote', 'The rand', 'One rand is 100 cents. Notes are R10, R20, R50, R100 and R200.'], ['smartphone', 'Cards', 'Tap to pay works in most shops and restaurants. Visa and Mastercard are the safest bet.'], ['store', 'Small cash', 'Keep small notes for tips, markets and car guards.'], ['calculator', 'Your budget', 'See [typical prices and the calculator](plan-your-trip/costs.html).']]))
    + sec('practical', 'Phone, power and time', '', tiles([['phone', 'SIM cards', 'By law every SIM card is registered. Bring your passport and the address where you are staying. Vodacom and MTN have counters at the airport.'], ['smartphone', 'eSIM', 'If your phone takes one, you can set it up before you fly.'], ['wifi', 'Wi-Fi', 'Common in hotels, guesthouses and coffee shops. Don’t do your banking on it.'], ['plug', 'Plugs', 'Sockets are type M (three large round pins) and the newer type N. The supply is 230 volts. Buy an adaptor for M: few countries use it.'], ['flame', 'Power cuts', 'The planned cuts known as load shedding have stopped for more than a year. A local fault can still turn the lights off, so pack a power bank.'], ['clock', 'Time', 'UTC+2, all year. The clocks don’t change.']]), 1)
    + sec('language', 'Language', 'There are 12 official languages. In Cape Town you will hear English, Afrikaans and isiXhosa, often in one sentence.', `<dl class="py-words">${words.map(([w, x, l]) => `<div><dt>${w}</dt><dd>${x}<span>${l}</span></dd></div>`).join('')}</dl>`)
    + sec('manners', 'Local manners', '', tiles([['hand-heart', 'Greet first', 'Say hello and ask how somebody is before you ask for anything. It matters, even at the till.'], ['utensils', 'Tipping', 'Leave 10–15% in restaurants, if service isn’t on the bill. Guides, petrol attendants and car guards expect a little too.'], ['car', 'Car guards', 'People in bright vests who watch parked cars. A few rand when you come back is normal.'], ['camera', 'Photos', 'Ask people first. Don’t photograph police, soldiers or border posts.'], ['users', 'Talking history', 'Apartheid ended in 1994, within living memory. Listen more than you speak. [Places of memory](cape-town-culture.html#places-of-memory) are a good start.'], ['clock', 'Being on time', 'Tours and ferries leave on time. Friends may not.']]), 1)
    + sec('expect', 'What may surprise you', '', tiles([['waves', 'The sea is freezing', 'On the Atlantic side, even in January. False Bay is kinder.'], ['wind', 'The wind', 'The south-easter can blow for days in summer. Locals call it the Cape Doctor.'], ['cable-car', 'The mountain closes', 'Cloud and wind stop the cable car. Go on the first clear day.'], ['house', 'The contrasts', 'Great wealth and deep poverty sit side by side. It can be hard to see, and it is worth understanding.']]))
    + cta('Got your papers? Make your list.', 'Tick off what is done, and print what is left.', 'Open the checklist', page('checklist'), ['Safety advice', page('safety')]) + next('first-time-visitors');
  write(page('first-time-visitors'), { tint: 'var(--tint-rose)', name: 'First-Time Visitor Guide', title: 'First Time in South Africa: A Visitor’s Guide', desc: 'First trip to South Africa? Entry papers, arriving in Cape Town, money, SIM cards, plugs, languages, manners and what to expect.', body });
}

/* ---------- Checklist ---------- */
used = new Set();
{
  const n = D.LIST.reduce((s, l) => s + l[1].length, 0);
  const body = head('Travel Checklist', `${n} small jobs, in the right order. Tick them as you go: your ticks stay on this device.`, 'head_checklist', [['Checklist', 'list'], ['Print or save', 'print']])
    + `
<section class="oc-sec py-list" id="list" data-checklist>
  <div class="container">
    <h2>Before you go</h2>
    <p class="py-prog" data-prog hidden aria-live="polite"><span class="py-bar"><i></i></span><b></b></p>
    <div class="py-lists">${D.LIST.map(([h, l]) => `<fieldset><legend>${h}</legend>${l.map(([k, x]) => `<div><input type="checkbox" id="k-${k}" value="${k}"><label for="k-${k}">${t(x)}</label></div>`).join('')}</fieldset>`).join('')}</div>
    <div class="py-paper"><h3>Numbers to carry</h3>${sos}</div>
  </div>
</section>`
    + `
<section class="py-cta" id="print"><div class="container"><div><h2>Your Travel Preparation Guide</h2><p>Print this list together with the emergency numbers. To keep a PDF, choose “Save as PDF” in the print window.</p></div><div class="py-btns"><button type="button" class="btn btn-primary" data-print>Print or save as PDF</button><button type="button" class="btn btn-outline-dark" data-clear>Clear my ticks</button></div></div></section>` + next('checklist');
  write(page('checklist'), { tint: 'var(--tint-citrus)', name: 'Travel Checklist', title: 'South Africa Travel Checklist You Can Tick Off and Print', desc: 'A free checklist for a Cape Town or South Africa trip: papers, bookings, packing and the day before. Tick it online, or print it.', body, js: 1 });
}

/* ---------- The old address ---------- */
{
  const moved = { '': MAIN, when: page('when-to-visit'), 'where-to-stay': page('where-to-stay'), costs: page('costs'), transport: page('getting-around'), safety: page('safety'), emergency: page('safety') + '#emergency', 'special-travel': MAIN + '#special-travel' };
  fs.writeFileSync(path.join(ROOT, 'travel-guide.html'), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Plan Your Trip | Cape Town Discovery</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${MAIN}">
<script>
// This page moved to ${MAIN} on 26 December 2026. Old links to a section still open that section.
(function () {
  var moved = ${JSON.stringify(moved)};
  location.replace(moved[location.hash.slice(1)] || moved['']);
})();
</script>
<noscript><meta http-equiv="refresh" content="0; url=${MAIN}"></noscript>
</head>
<body>
<h1>This page has moved</h1>
<p><a href="${MAIN}">Open Plan Your Trip</a></p>
</body>
</html>
`);
}
console.log('Built plan-your-trip.html,', GUIDES.length, 'guides and the travel-guide.html forwarder');
require('../search/build.js'); // keep the site search up to date
