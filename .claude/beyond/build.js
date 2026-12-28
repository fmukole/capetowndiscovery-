// Builds beyond-the-cape.html, the country pages and the journey pages in /beyond-the-cape/ from data.js,
// and puts the Beyond the Cape menu into every page of the site.
// Run from the site folder:  node .claude/beyond/build.js
// The rest of the menu and the footer are copied from tours.html, so change them there first.
const fs = require('fs'), path = require('path');
const { invite } = require('../partner/invite.js');
const D = __dirname, ROOT = path.resolve(D, '../..'), ICONS = path.join(D, '../out-of-town/icons');
const { C, A, WONDERS, X, J, ENTRY, ADVICE, CATS, BIZ, COUNTRY } = require('./data.js');
/* places to stay, from the Stays data. A link opens stays/… with that area or country chosen */
const SD = require('../stays/data.js'), sleeps = (test) => SD.STAYS.filter((x) => test(SD.PLACE[x.area], x.area));
const stayLinks = (list) => list.map((x) => `<li><a href="stays/${x.id}.html">${esc(x.name)}</a><span>${esc(x.spot)}</span></li>`).join('');
const { alt: ALT, credit: CREDIT } = require('./photos.json'), BORDERS = require('./borders.json'), LEGS = require('./legs.json');
const CHECKED = '26 December 2026';
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const under = (s) => s.replace(/-/g, '_');
const MAIN = 'beyond-the-cape.html', page = (k) => `beyond-the-cape/${k}.html`, trip = (j) => page('journey-' + j.key);
const byKey = Object.fromEntries(C.map((c) => [c.key, c])), home = Object.fromEntries(C.flatMap((c) => c.codes.map((x) => [x, c])));
const attr = (id, cc) => { const a = A.find((x) => x[0] === id && (!cc || x[2] === cc)); if (!a) throw Error('no attraction ' + id + ' ' + cc); return a; };
const link = (a) => `${page(home[a[2]].key)}#${a[0]}`;
const photo = (n, w, h, extra = ' loading="lazy"', cls = '') => { if (!(n in ALT)) throw Error('no photo ' + n); return `<img${cls && ` class="${cls}"`} src="images/bc_${n}.jpg" alt="${esc(ALT[n])}" width="${w}" height="${h}"${extra}>`; };
const picOf = (a) => 'att_' + under(a[0]) + (a[0] === 'victoria-falls' ? '_' + a[2] : '');
const ask = (item) => `contact.html?about=trip&amp;item=${encodeURIComponent(item).replace(/'/g, '%27')}#contactForm`;
const gmap = (a) => 'https://www.google.com/maps/search/?api=1&amp;query=' + encodeURIComponent(a[1].replace(', Zambian side', '') + ', ' + COUNTRY[a[2]]).replace(/'/g, '%27');
const out = (label, url) => `<a href="${url}" target="_blank" rel="noopener">${esc(label)}<span class="sr-only"> (opens in a new tab)</span></a>`;
const and = (l) => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1];

// how to get from one stop to the next
const ten = (n) => Math.round(n / 10) * 10, comma = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
const leg = (how) => LEGS[how.replace('sand:', '')];
const reach = (how) => {
  if (!how) return '';
  const l = leg(how); if (!l) { if (how.includes('>')) throw Error('no leg ' + how); return how; }
  if (how.startsWith('sand:')) return `About ${comma(ten(l.km))} km, much of it on sand. 4x4 only`;
  const h = Math.max(.5, Math.round(l.h * 2) / 2), t = `${Math.floor(h) ? Math.floor(h) + ' h' : ''}${h % 1 ? (h > 1 ? ' 30' : '30 min') : ''}`;
  return `About ${comma(ten(l.km))} km, ${t} of driving`;
};
const total = (j) => comma(Math.round(j.stops.reduce((n, s) => n + (leg(s[5] || '') || { km: 0 }).km, 0) / 50) * 50);

let used;
const icon = (n) => { used.add(n); return `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`; };
const PLANE = '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>';
const sprite = () => `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${[...used].map((n) => {
  const s = n === 'plane' ? PLANE : fs.readFileSync(path.join(ICONS, n + '.svg'), 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, '').replace(/\s*\n\s*/g, '');
  return `<symbol id="i-${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${s}</symbol>`;
}).join('')}</defs></svg>`;

/* ---------- Maps: real borders, real positions, real roads ---------- */
const K = 34, COS = Math.cos(22 * Math.PI / 180), W0 = 11, N0 = -7.6;
const X0 = (lng) => (lng - W0) * COS * K, Y0 = (lat) => (N0 - lat) * K;
const BIG = [Math.round(X0(41.3)), Math.round(Y0(-35.2))];
const CODE = { 'South Africa': 'za', Namibia: 'na', Botswana: 'bw', Zimbabwe: 'zw', Zambia: 'zm', Mozambique: 'mz', Lesotho: 'ls', eSwatini: 'sz' };
const ring = (r) => { const p = []; let l; r.forEach(([a, b], i) => { const q = [X0(a), Y0(b)]; if (l && i < r.length - 1 && Math.hypot(q[0] - l[0], q[1] - l[1]) < .9) return; l = q; p.push(q.map((n) => +n.toFixed(1)).join(' ')); }); return 'M' + p.join('L') + 'Z'; };
const LAND = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><path id="m-rest" d="${Object.keys(BORDERS).filter((n) => !CODE[n]).map((n) => BORDERS[n].map((p) => p.map(ring).join('')).join('')).join('')}"/>${Object.keys(CODE).map((n) => { if (!BORDERS[n]) throw Error('no border ' + n); return `<path id="m-${CODE[n]}" fill-rule="evenodd" d="${BORDERS[n].filter((p) => p[0].length > 6 || n === 'Lesotho').map((p) => p.map(ring).join('')).join('')}"/>`; }).join('')}</defs></svg>`;
const land = (on = []) => `<use class="m-rest" href="#m-rest"/>${Object.values(CODE).map((c) => `<use class="m-land${on.includes(c) ? ' is-on' : ''}" data-c="${c}" href="#m-${c}"/>`).join('')}`;

// puts each name where it does not touch another name or dot
function names(pts, W, H, fs) {
  const boxes = pts.map((p) => [p.x - 9, p.y - 9, p.x + 9, p.y + 9]);
  const hit = (b, i) => (b[0] < 4 || b[1] < 4 || b[2] > W - 4 || b[3] > H - 4 ? 5 : 0) + boxes.filter((o, k) => k !== i && b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]).length;
  pts.forEach((p, i) => {
    const w = p.t.length * fs * .56, d = 12;
    const at = { r: [p.x + d, p.y + fs * .35, 'start', p.x + d], l: [p.x - d, p.y + fs * .35, 'end', p.x - d - w], t: [p.x, p.y - d, 'middle', p.x - w / 2], b: [p.x, p.y + d + fs * .75, 'middle', p.x - w / 2], rt: [p.x + 8, p.y - 9, 'start', p.x + 8], lt: [p.x - 8, p.y - 9, 'end', p.x - 8 - w], rb: [p.x + 8, p.y + fs + 5, 'start', p.x + 8], lb: [p.x - 8, p.y + fs + 5, 'end', p.x - 8 - w] };
    const order = [p.at, 'r', 'l', 't', 'b', 'rt', 'lt', 'rb', 'lb'].filter(Boolean);
    const best = order.map((k) => { const a = at[k], b = [a[3], a[1] - fs * .8, a[3] + w, a[1] + fs * .25]; return [hit(b, i), k, b]; }).sort((a, b) => a[0] - b[0])[0];
    boxes.push(best[2]); p.tx = +at[best[1]][0].toFixed(1); p.ty = +at[best[1]][1].toFixed(1); p.an = at[best[1]][2];
  });
}
function frame([w, s, e, n], W, H) {
  const x = X0(w), y = Y0(n), bw = X0(e) - x, bh = Y0(s) - y, f = Math.min(W / bw, H / bh), ox = x - (W / f - bw) / 2, oy = y - (H / f - bh) / 2;
  return { f, t: `translate(${(-ox * f).toFixed(1)} ${(-oy * f).toFixed(1)}) scale(${f.toFixed(3)})`, p: ([lat, lng]) => ({ x: +((X0(lng) - ox) * f).toFixed(1), y: +((Y0(lat) - oy) * f).toFixed(1) }) };
}
const line = (j, p) => j.stops.slice(1).map((s) => {
  const i = j.stops.indexOf(s), l = leg(s[5]), sand = s[5].startsWith('sand:');
  let g = l && l.g ? l.g.map(([a, b]) => [b, a]) : [j.stops[i - 1][1], s[1]];
  const xy = g.map(p).filter((q, k, all) => !k || k === all.length - 1 || Math.hypot(q.x - all[k - 1].x, q.y - all[k - 1].y) > 1.5);
  return `<path d="M${xy.map((q) => q.x + ' ' + q.y).join('L')}"${sand || !l ? ' stroke-dasharray="2 7"' : ''}/>`;
}).join('');
function routeMap(j, W = 480, H = 400) {
  const v = frame(j.box, W, H), pts = j.stops.map((s) => ({ ...v.p(s[1]), t: s[0], at: s[0] === 'Makgadikgadi Pans' ? 'b' : s[6] })); names(pts, W, H, 15.5);
  return `<svg class="bc-route" viewBox="0 0 ${W} ${H}" role="img" aria-label="Route map: ${esc(j.stops.map((s) => s[0]).join(', '))}"><g transform="${v.t}">${land(j.codes)}</g><g class="m-line" style="stroke:${j.color}">${line(j, v.p)}</g>${pts.map((p) => `<circle cx="${p.x}" cy="${p.y}" r="6.5" style="fill:${j.color}"/>`).join('')}${pts.map((p) => `<text x="${p.tx}" y="${p.ty}" text-anchor="${p.an}">${esc(p.t)}</text>`).join('')}</svg>`;
}
function countryMap(c, list) {
  const lat = list.map((a) => a[3][0]), lng = list.map((a) => a[3][1]), pad = c.key === 'lesotho-eswatini' ? 1 : 1.9;
  const W = 560, H = 520, v = frame([Math.min(...lng) - pad, Math.min(...lat) - pad, Math.max(...lng) + pad, Math.max(...lat) + pad], W, H);
  const pts = list.map((a) => ({ ...v.p(a[3]), t: a[1].replace(/ National Park| Game Reserve| Transfrontier Park| Wetland Park| Nature Reserve| Wildlife Sanctuary| Archipelago| Highlands$|, Zambian side/g, ''), a }));
  names(pts, W, H, 15.5);
  return `<svg class="bc-route is-country" viewBox="0 0 ${W} ${H}" role="group" aria-label="Map of the main attractions in ${esc(c.name)}"><g transform="${v.t}">${land(c.codes)}</g>${pts.map((p) => `<a href="#${p.a[0]}"><circle class="m-hit" cx="${p.x}" cy="${p.y}" r="15"/><circle cx="${p.x}" cy="${p.y}" r="7"/><text x="${p.tx}" y="${p.ty}" text-anchor="${p.an}">${esc(p.t)}</text></a>`).join('')}</svg>`;
}
function bigMap() {
  const p = ([lat, lng]) => ({ x: +X0(lng).toFixed(1), y: +Y0(lat).toFixed(1) }), LAB = { za: [-30.6, 23.4], na: [-22.4, 17.6], bw: [-23.6, 23.6], zw: [-18.9, 29.3], zm: [-13.6, 28], mz: [-16.2, 37.6], ls: [-30.95, 27.6], sz: [-27.1, 33.2] };
  const cape = p([-33.925, 18.424]);
  return `<svg class="bc-map" id="bcMap" viewBox="0 0 ${BIG.join(' ')}" role="group" aria-label="Map of southern Africa with ${A.length} attractions">${land(Object.values(CODE))}<g class="m-names" aria-hidden="true">${Object.entries(LAB).map(([c, q]) => { const a = p(q); return `<text class="${'ls sz'.includes(c) ? 'is-small' : ''}" x="${a.x}" y="${a.y}" text-anchor="middle">${COUNTRY[c]}</text>`; }).join('')}</g>${J.map((j) => `<g class="m-line m-trip" data-j="${j.key}" style="stroke:${j.color}">${line(j, p)}${j.stops.map((s) => { const q = p(s[1]); return `<circle cx="${q.x}" cy="${q.y}" r="6" style="fill:${j.color}"/>`; }).join('')}</g>`).join('')}<g class="m-cape"><circle cx="${cape.x}" cy="${cape.y}" r="9"/><text x="${cape.x - 14}" y="${cape.y + 7}" text-anchor="end">Cape Town</text></g>${A.map((a, i) => { const q = p(a[3]); return `<a class="m-pin" href="${link(a)}" data-n="${i}" aria-label="${esc(a[1] + ', ' + COUNTRY[a[2]])}"><circle class="m-hit" cx="${q.x}" cy="${q.y}" r="14"/><circle class="m-dot" cx="${q.x}" cy="${q.y}" r="8"/></a>`; }).join('')}<g class="m-tip" id="bcTip" aria-hidden="true" hidden><rect rx="8" height="34"/><text y="23"></text></g></svg>`;
}

/* ---------- The Beyond the Cape menu ---------- */
const MENU = [
  ['South Africa', 'south-africa', ['kruger', 'blyde-river-canyon', 'panorama-route', 'addo-elephant', 'kgalagadi', 'isimangaliso', 'drakensberg', 'mapungubwe'], 'za'],
  ['Namibia', 'namibia', ['sossusvlei', 'deadvlei', 'etosha', 'fish-river-canyon', 'skeleton-coast', 'spitzkoppe', 'twyfelfontein', 'namib-sand-sea'], 'na'],
  ['Botswana', 'botswana', ['okavango-delta', 'moremi', 'chobe', 'makgadikgadi', 'central-kalahari', 'nxai-pan'], 'bw'],
  ['Zimbabwe', 'zimbabwe', ['victoria-falls', 'hwange', 'mana-pools', 'matobo', 'great-zimbabwe', 'lake-kariba', 'gonarezhou'], 'zw'],
  ['Zambia', 'zambia', ['victoria-falls', 'south-luangwa', 'lower-zambezi', 'kafue', 'liuwa-plain'], 'zm'],
  ['Mozambique &amp; more', 'mozambique', ['bazaruto', 'gorongosa', 'quirimbas', 'tofo-beach'], 'mz'],
];
const short = (n) => esc(n.replace(' National Park', '').replace(' Game Reserve', '').replace(' Transfrontier Park', '').replace(' Wetland Park', '').replace(', Zambian side', ''));
const menu = () => `<li class="has-drop">
        <a class="drop-link" href="${MAIN}">Beyond the Cape</a>
        <button type="button" class="drop-btn" aria-label="Beyond the Cape: show menu" aria-expanded="false" aria-controls="beyondMenu"><span class="caret" aria-hidden="true">▾</span></button>
        <div class="drop mm mm--lands" id="beyondMenu">
          <div class="bm-lands">
${MENU.map(([name, key, ids, cc]) => `            <div class="bm-land"><a class="bm-name" href="${page(key)}"><img src="images/bc_menu_${under(key)}.jpg" alt="" width="420" height="270" loading="lazy"><b>${name}</b></a><button type="button" class="bm-open" aria-expanded="false" aria-label="${name}: show attractions"><span aria-hidden="true">+</span></button><ul>${ids.map((id) => `<li><a href="${link(attr(id, cc))}">${esc(attr(id, cc)[1].replace(', Zambian side', ''))}</a></li>`).join('')}${key === 'mozambique' ? `<li><a href="${page('lesotho-eswatini')}#maletsunyane-falls">Lesotho</a></li><li><a href="${page('lesotho-eswatini')}#mlilwane">Eswatini</a></li>` : ''}</ul></div>`).join('\n')}
          </div>
          <div class="mm-foot mm-foot--2">
            <div class="mm-more bm-strip"><p>Explore by experience</p><button type="button" class="bm-open" aria-expanded="false" aria-label="Explore by experience: show list"><span aria-hidden="true">+</span></button><ul>${X.filter((x) => x[2]).map((x) => `<li><a href="${MAIN}?experience=${x[0]}#map">${esc(x[2])}</a></li>`).join('')}</ul></div>
            <div class="mm-more bm-strip"><p>Featured journeys</p><button type="button" class="bm-open" aria-expanded="false" aria-label="Featured journeys: show list"><span aria-hidden="true">+</span></button><ul>${J.filter((j) => j.menu).map((j) => `<li><a href="${trip(j)}">${esc(j.menu)}</a></li>`).join('')}</ul></div>
            <a class="mm-all" href="${MAIN}"><b>See all of Southern Africa</b><span>Eight countries, seven journeys</span></a>
          </div>
        </div>
      </li>`;
const OPEN = '<!-- Beyond the Cape menu: made by .claude/beyond/build.js -->', CLOSE = '<!-- end of Beyond the Cape menu -->';
function putMenu() {
  const files = [...fs.readdirSync(ROOT).filter((f) => f.endsWith('.html')), ...fs.readdirSync(path.join(ROOT, 'out-of-cape-town')).map((f) => 'out-of-cape-town/' + f)].filter((f) => f !== MAIN);
  let n = 0;
  for (const f of files) {
    const raw = fs.readFileSync(path.join(ROOT, f), 'utf8'), crlf = raw.includes('\r\n'); let h = raw.replace(/\r\n/g, '\n');
    if (!h.includes('<nav class="nav"')) continue;
    let block = `${OPEN}\n      ${menu()}\n      ${CLOSE}`; if (f.includes('/')) block = block.replace(/(href|src)="(?!https?:|#)([^"]+)"/g, '$1="../$2"');
    const old = /<li><a (?:class="active" )?href="(?:\.\.\/)?beyond-the-cape\.html"(?: class="active")?(?: aria-current="page")?>Beyond the Cape<\/a><\/li>/;
    const i = h.indexOf(OPEN), k = h.indexOf(CLOSE);
    if (i > 0 && k > i) h = h.slice(0, i) + block + h.slice(k + CLOSE.length);
    else { const nav = h.slice(0, h.indexOf('\n</nav>')); if (!old.test(nav)) throw Error('menu item not found in ' + f); h = h.replace(old, () => block); }
    const next = crlf ? h.replace(/\n/g, '\r\n') : h; if (next !== raw) { fs.writeFileSync(path.join(ROOT, f), next); n++; }
  }
  return n;
}
const changed = putMenu();

const src = read('tours.html');
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw Error('missing ' + a); return src.slice(i, j + b.length); };
const NAV = cut('<nav class="nav"', '\n</nav>').replace(/ aria-current="page"/g, '').replace(/class="drop-link active"/g, 'class="drop-link"').replace(/class="active" /g, '');
const FOOT = cut('<footer class="fx">', '</footer>');

/* The heading colour of each page (--head-* and --tint-* in css/style.css). Never the same one twice in a group. */
const TONE = { 'south-africa': 'sun', namibia: 'apricot', botswana: 'leaf', zimbabwe: 'coral', zambia: 'lagoon', mozambique: 'lilac', 'lesotho-eswatini': 'rose' };
const toneOf = (k) => { if (!TONE[k]) throw Error('No heading colour for ' + k); return `var(--tint-${TONE[k]})`; };
const ROUTE = ['clay', 'citrus', 'orchid', 'sage', 'coral', 'lagoon', 'sun']; // the journeys, in order
const RANGE = '<svg class="cd-range" viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden="true"><path d="M-10 170V146C70 138 120 118 162 92L214 44 244 66 270 82 304 74 332 36 352 27 470 24 600 27 702 23 728 40 762 92 838 122 884 98 922 52 938 41 956 54 984 92C1040 112 1100 98 1160 95 1240 94 1300 122 1350 142L1450 150V170Z"/></svg>';
function write(file, { title, desc, ld, body, tint, js }) {
  let nav = NAV.replace(`class="drop-link" href="${MAIN}"`, `class="drop-link active"${file === MAIN ? ' aria-current="page"' : ''} href="${MAIN}"`);
  if (!nav.includes('drop-link active')) throw Error('menu link not found');
  if (file !== MAIN) nav = nav.replace(`<a class="bm-name" href="${file}">`, `<a class="bm-name" href="${file}" aria-current="page">`).replace(`<li><a href="${file}">`, `<li><a href="${file}" aria-current="page">`);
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
<link rel="stylesheet" href="css/beyond-the-cape.css">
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
${LAND}
<main style="--head:${tint.replace('--tint-', '--head-')};--tint:${tint}">
${body}
</main>

${FOOT}
<script src="js/main.js"></script>
${js ? '<script src="js/beyond-the-cape.js"></script>\n' : ''}</body>
</html>
`;
  if (file !== MAIN) h = h.replace(/(href|src)="(?!https?:|mailto:|tel:|#|\.\.\/)([^"]+)"/g, '$1="../$2"');
  fs.mkdirSync(path.dirname(path.join(ROOT, file)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, file), h);
}
const HOME = { name: 'Home', url: 'index.html' }, UP = { name: 'Beyond the Cape', url: MAIN };
const crumbs = (list) => `<nav class="cd-crumbs" aria-label="Breadcrumb"><ol>${list.map((c, i) => `<li>${i === list.length - 1 ? `<span aria-current="page">${esc(c.name)}</span>` : `<a href="${c.url}">${esc(c.name)}</a>`}</li>`).join('')}</ol></nav>`;
const crumbLd = (list) => ({ '@type': 'BreadcrumbList', '@id': '#breadcrumb', itemListElement: list.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name })) });
const placeLd = (a) => ({ '@type': 'TouristAttraction', name: a[1], description: a[6], geo: { '@type': 'GeoCoordinates', latitude: a[3][0], longitude: a[3][1] }, address: { '@type': 'PostalAddress', addressCountry: a[2].toUpperCase() } });

/* ---------- Pieces used on more than one kind of page ---------- */
const entry = (cc, open) => { const e = ENTRY[cc]; return `<details class="bc-rule"${open ? ' open' : ''}><summary>${esc(e[0])}</summary><p>${esc(e[1])}</p><p class="bc-links">${out(e[2], e[3])}${e[4] ? out(e[4], e[5]) : ''}</p></details>`; };
const RULES = `Rules depend on your passport. We checked these on ${CHECKED}, using government websites. They can change without warning, so confirm them on the official site before you pay for anything.`;
const EVERY = 'In every country here, you need a yellow fever certificate if you arrive from a country where the disease is present. Children under 18 often need a full birth certificate, and a letter of consent if a parent is not travelling.';
const tripCard = (j, wide) => `<article class="bc-trip${wide ? ' is-wide' : ''}" id="${j.key}">${routeMap(j)}<div><h3><a href="${trip(j)}">${esc(j.name)}</a></h3><p>${esc(j.line)}</p><dl><div><dt>Suggested time</dt><dd>${j.days}</dd></div><div><dt>Countries</dt><dd>${j.codes.map((c) => COUNTRY[c]).join(', ')}</dd></div><div><dt>Travel style</dt><dd>${esc(j.style)}</dd></div></dl><p class="bc-stops">${j.stops.map((s) => s[2] && s[3] && !s[2].startsWith('cape:') ? `<a href="${page(s[2])}#${s[3]}">${esc(s[0])}</a>` : `<span>${esc(s[0])}</span>`).join('')}</p><a class="btn btn-primary" href="${trip(j)}">See the Journey<span class="sr-only">: ${esc(j.name)}</span></a></div></article>`;
const credits = (shots) => { const l = shots.filter((s) => CREDIT[s]); return l.length ? `<p class="oc-credits container">Photos via Wikimedia Commons: ${l.map((s) => `${esc(ALT[s])} by ${esc(CREDIT[s])}`).join('; ')}. Some photos are cropped. Other photos from Unsplash.</p>` : ''; };

/* ---------- Main page ---------- */
used = new Set();
{
  const crumb = [HOME, { name: 'Beyond the Cape' }];
  const cards = [['south-africa', 'south-africa', 'za'], ['namibia', 'namibia', 'na'], ['botswana', 'botswana', 'bw'], ['zimbabwe', 'zimbabwe', 'zw'], ['zambia', 'zambia', 'zm'], ['mozambique', 'mozambique', 'mz']];
  const small = [['lesotho', 'Lesotho', 'A mountain kingdom of high passes, ponies and one very tall waterfall.', 'ls', 'maletsunyane-falls'], ['eswatini', 'Eswatini', 'A small green kingdom where you can walk among zebra and see lions the same day.', 'sz', 'mlilwane']];
  const top = (cc, n = 4) => A.filter((a) => a[2] === cc).slice(0, n).map((a) => short(a[1])).join(' · ');
  const uses = new Set(WONDERS.map((w) => w[0]));
  const wonder = ([id, cc, type, text]) => { const a = attr(id, cc); return `<li class="bc-wonder" id="${id}">${photo('wonder_' + under(id), 900, 640)}<div><h3><a href="${link(a)}">${esc(a[1])}</a></h3><p class="bc-tag">${id === 'victoria-falls' ? 'Zimbabwe and Zambia' : COUNTRY[cc]} · ${type}</p><p>${esc(text)}</p></div></li>`; };
  const row = (a, i) => `<li data-n="${i}" data-c="${a[2]}" data-g="${a[4]}" data-x="${a[5]}" data-k="${esc([a[8], a[7], COUNTRY[a[2]], ...a[5].split(' ').map((k) => X.find((x) => x[0] === k)[1]), ...a[4].split(' ').map((k) => CATS.find((x) => x[0] === k)[1])].join(' '))}"${uses.has(a[0]) ? '' : ` id="${a[0]}"`}><a href="${link(a)}"><b>${esc(a[1])}</b><span>${COUNTRY[a[2]]}</span></a><p>${esc(a[6])}</p></li>`;
  const body = `
<header class="bc-hero">
  <img class="bc-hero-pic" src="images/bc_hero.jpg" alt="${esc(ALT.hero)}" width="1920" height="1080" fetchpriority="high">
  <div class="container">
    ${crumbs(crumb)}
    <h1>Beyond the Cape. Discover Southern Africa.</h1>
    <p class="cd-intro">Your journey through Africa doesn’t have to end in Cape Town. Discover extraordinary wildlife, vast deserts, magnificent waterfalls, ancient landscapes and unforgettable experiences across Southern Africa.</p>
    <form class="oc-search" id="bcSearch" role="search" aria-label="Search the map" action="#map">
      ${icon('search')}<label class="sr-only" for="bcq">Search by attraction, country or experience</label>
      <input id="bcq" type="search" name="q" list="bcNames" placeholder="Place or activity" autocomplete="off">
      <button type="submit">Search</button>
    </form>
    <datalist id="bcNames">${[...Object.values(COUNTRY), ...new Set(A.map((a) => a[1])), ...X.map((x) => x[1])].map((x) => `<option value="${esc(x)}"></option>`).join('')}</datalist>
    <div class="oc-go"><a class="btn btn-primary" href="#countries">Explore Destinations</a><a class="btn oc-white" href="#journeys">Discover Famous Journeys</a></div>
  </div>
  ${RANGE}
</header>

<section class="oc-sec" id="countries">
  <div class="container">
    <h2>Explore Southern Africa</h2>
    <p class="oc-lead">Six countries, each with a reason to go. For places you can reach in a day from the city, see <a href="out-of-cape-town.html">Out of Cape Town</a>.</p>
    <ul class="bc-lands">
      ${cards.map(([k, id, cc]) => `<li id="${id}">${photo('card_' + under(k), 800, 560)}<div><h3><a href="${page(k)}">${byKey[k].name}</a></h3><p>${esc(byKey[k].card)}</p><p class="bc-top">${top(cc)}</p><span class="bc-go" aria-hidden="true">Explore ${byKey[k].name}</span></div></li>`).join('\n      ')}
    </ul>
    <ul class="bc-lands is-small">
      ${small.map(([k, name, text, cc, id]) => `<li id="${k}">${photo('card_' + k, 800, 560)}<div><h3><a href="${page('lesotho-eswatini')}#${id}">${name}</a></h3><p>${text}</p><p class="bc-top">${top(cc, 3)}</p><span class="bc-go" aria-hidden="true">Explore ${name}</span></div></li>`).join('\n      ')}
    </ul>
  </div>
</section>

<section class="oc-sec is-tint" id="wonders">
  <div class="container">
    <h2>Africa’s great natural wonders</h2>
    <p class="oc-lead">Ten places that people cross the world to see.</p>
    <ul class="bc-wonders">
      ${WONDERS.map(wonder).join('\n      ')}
    </ul>
  </div>
</section>

<section class="oc-sec" id="experiences">
  <div class="container">
    <h2>Discover by experience</h2>
    <p class="oc-lead">Choose one, and the map below shows every place that suits, whatever the country.</p>
    <ul class="bc-exps">
      ${X.map(([k, name, , text]) => { const n = A.filter((a) => a[5].split(' ').includes(k)).length; return `<li><a href="?experience=${k}#map" data-experience="${k}">${photo('exp_' + k, 640, 440)}<span><b>${esc(name)}</b>${esc(text)} <em>${n} places</em></span></a></li>`; }).join('\n      ')}
    </ul>
  </div>
</section>

<section class="oc-sec is-tint" id="journeys">
  <div class="container">
    <h2>Famous Southern African journeys</h2>
    <p class="oc-lead">These are ideas to plan with, not packages with fixed dates or prices. Change the order, skip a stop, or fly part of the way.</p>
    <div class="bc-trips">
      ${J.map((j, i) => tripCard(j, i === J.length - 1)).join('\n      ')}
    </div>
    <p class="oc-small">Maps show the likely road route. A dotted line means sand tracks or a boat. Borders: Natural Earth. Roads: OpenStreetMap contributors.</p>
  </div>
</section>

<section class="oc-sec" id="map">
  <div class="container">
    <h2>Find your place on the map</h2>
    <p class="oc-lead">${A.length} attractions in eight countries. Pick a country, a kind of place or a journey.</p>
    <div class="oc-tools bc-tools">
      <form id="bcFilter" role="search"><label class="sr-only" for="bcf">Search the map</label>${icon('search')}<input id="bcf" type="search" placeholder="Search the map" autocomplete="off"></form>
      <label><span class="sr-only">Country</span><select id="bcCountry"><option value="">All countries</option>${Object.entries(COUNTRY).map(([c, n]) => `<option value="${c}">${n}</option>`).join('')}</select></label>
      <label><span class="sr-only">Experience</span><select id="bcExp"><option value="">All experiences</option>${X.map((x) => `<option value="${x[0]}">${esc(x[1])}</option>`).join('')}</select></label>
      <label><span class="sr-only">Famous journeys</span><select id="bcTrip"><option value="">Famous journeys</option>${J.map((j) => `<option value="${j.key}" data-u="${trip(j)}" data-a="${j.stops.filter((s) => s[3]).map((s) => A.indexOf(attr(s[3], s[2].startsWith('cape:') ? '' : byKey[s[2]].codes.find((c) => A.some((a) => a[0] === s[3] && a[2] === c))))).join(' ')}">${esc(j.name)}</option>`).join('')}</select></label>
      <button type="button" class="cd-reset" id="bcClear" hidden>Clear</button>
    </div>
    <div class="cd-chips" id="bcKinds" role="group" aria-label="Kind of place"><button type="button" data-g="" aria-pressed="true">Everything</button>${CATS.map(([k, n]) => `<button type="button" data-g="${k}" aria-pressed="false">${n}</button>`).join('')}</div>
    <div class="bc-find">
      ${bigMap()}
      <div class="bc-side">
        <p class="cd-count" id="bcCount" role="status">${A.length} places</p>
        <p class="bc-chosen" id="bcChosen" hidden></p>
        <ul class="bc-list" id="bcList" tabindex="0" aria-label="Attractions">
          ${A.map(row).join('\n          ')}
        </ul>
        <div class="cd-none" id="bcNone" hidden><h3>Nothing matches that yet</h3><p>Try a country, a park or a word like “elephants”.</p><button type="button" class="btn btn-primary">Show everything</button></div>
      </div>
    </div>
  </div>
</section>

<section class="oc-sec is-tint" id="before-you-go">
  <div class="container">
    <h2>Before you cross a border</h2>
    <div class="bc-plan">
      <div>
        <h3>General advice</h3>
        <div class="oc-advice">
          ${ADVICE.map(([ic, t, p]) => `<article>${icon(ic)}<div><h4>${t}</h4><p>${esc(p)}</p></div></article>`).join('\n          ')}
        </div>
      </div>
      <div class="bc-legal">
        <h3>Legal entry requirements</h3>
        <p>${RULES}</p>
        ${Object.keys(ENTRY).map((c) => entry(c)).join('\n        ')}
        <p>${EVERY}</p>
      </div>
    </div>
  </div>
</section>

<div id="businesses">${invite('beyond-the-cape')}</div>

<section class="next-step oc-last">
  <img src="images/bc_last.jpg" alt="" loading="lazy">
  <div class="container">
    <h2>Tell us how far you want to go</h2>
    <p>Send your dates and the places that caught your eye. We’ll help you join them to your time in Cape Town.</p>
    <a href="contact.html?about=trip#contactForm" class="btn btn-primary">Ask About a Longer Trip</a>
    <a href="stays.html" class="btn oc-white">Find a Place to Stay</a>
  </div>
</section>
${credits(['wonder_great_zimbabwe']).replace('oc-credits', 'oc-credits bc-end')}`;
  const desc = 'Explore Southern Africa beyond Cape Town. Discover Kruger National Park, Victoria Falls, Namibia’s deserts, Botswana’s Okavango Delta, Zimbabwe’s heritage and unforgettable African journeys.';
  write(MAIN, { title: 'Beyond the Cape | Discover Southern Africa’s Great Attractions', desc, tint: 'var(--tint-sand)', js: true, body,
    ld: [{ '@type': 'CollectionPage', name: 'Beyond the Cape', description: desc, breadcrumb: { '@id': '#breadcrumb' }, mainEntity: { '@id': '#list' } }, crumbLd(crumb),
      { '@type': 'ItemList', '@id': '#list', itemListElement: WONDERS.map((w, i) => ({ '@type': 'ListItem', position: i + 1, item: placeLd(attr(w[0], w[1])) })) }] });
}

/* ---------- Country pages: one template ---------- */
const LISTS = [['parks', 'National parks and wildlife', 'binoculars'], ['water', 'Mountains, rivers and waterfalls', 'mountain'], ['heritage', 'Heritage and culture', 'landmark'], ['outdoors', 'Outdoor experiences', 'footprints'], ['coast', 'Along the coast', 'waves']];
const ICON = { wonder: 'camera', park: 'binoculars', heritage: 'landmark', coast: 'waves', wildlife: 'binoculars' }, XICON = Object.fromEntries(X.map((x) => [x[0], x[4]]));
for (const c of C) {
  used = new Set();
  const crumb = [HOME, UP, { name: c.name }], list = A.filter((a) => c.codes.includes(a[2])), both = c.codes.length > 1, trips = J.filter((j) => j.codes.some((x) => c.codes.includes(x)));
  const shots = [];
  const card = (a) => { const p = picOf(a), has = p in ALT; if (has) shots.push(p); const js = J.filter((j) => j.stops.some((s) => s[3] === a[0] && s[2] === c.key));
    return `<li class="cd-card" id="${a[0]}">${has ? photo(p, 640, 440, ' loading="lazy"', 'cd-pic') : '<div class="cd-pic is-empty"></div>'}<h3>${icon(XICON[a[5].split(' ')[0]])}<span>${esc(a[1])}</span></h3>${both ? `<span class="oc-far">${COUNTRY[a[2]]}</span>` : ''}<p>${esc(a[7])}</p>${js.length ? `<p class="bc-on">On the way: ${js.map((j) => `<a href="${trip(j)}">${esc(j.name)}</a>`).join(', ')}</p>` : ''}<div class="cd-links">${a[0] === 'quirimbas' ? '' : `<a class="is-tour" href="${ask(a[1])}">Ask about this<span class="sr-only">: ${esc(a[1])}</span></a>`}<a class="is-map" href="${gmap(a)}" target="_blank" rel="noopener">Map<span class="sr-only"> of ${esc(a[1])} (opens in a new tab)</span></a></div></li>`; };
  const item = ([name, text, id]) => `<li><h4>${id ? `<a class="bc-item" href="#${id}">${esc(name)}</a>` : esc(name)}</h4><p>${esc(text)}</p></li>`;
  const others = { 'south-africa': ['namibia', 'lesotho-eswatini', 'mozambique'], namibia: ['botswana', 'south-africa', 'zimbabwe'], botswana: ['zimbabwe', 'namibia', 'zambia'], zimbabwe: ['zambia', 'botswana', 'mozambique'], zambia: ['zimbabwe', 'botswana', 'namibia'], mozambique: ['south-africa', 'lesotho-eswatini', 'zimbabwe'], 'lesotho-eswatini': ['south-africa', 'mozambique', 'botswana'] }[c.key];
  const thumb = (k) => k === 'lesotho-eswatini' ? 'card_lesotho' : 'menu_' + under(k);
  const body = `
<header class="cd-head cd-head--tone oc-head bc-head">
  <div class="container">
    <div>
      ${crumbs(crumb)}
      <h1>${esc(c.name)}</h1>
      <p class="cd-intro">${esc(c.intro)}</p>
      <p class="oc-best">${icon('sun')}<span><b>Best time</b> ${esc(c.best)}</span></p>
    </div>
    ${photo('head_' + under(c.key), 1200, 860, ' fetchpriority="high"', 'oc-photo')}
  </div>
  ${RANGE}
</header>

<nav class="oc-jump" aria-label="On this page"><div class="container"><a href="#places">Attractions</a><a href="#directory">What to do</a><a href="#journeys">Journeys</a><a href="#travel">Travel information</a><a href="#stay">Stays and tours</a></div></nav>
${c.notice ? `
<div class="oc-warn"><div class="container"><p class="oc-notice">${icon('info')}<span><b>${esc(c.notice[0])}.</b> ${esc(c.notice[1])} ${out(c.notice[2], c.notice[3])}</span></p></div></div>
` : ''}
<section class="oc-sec" id="places">
  <div class="container">
    <h2>The places to see</h2>
    <p class="oc-lead">${esc(c.lead)}</p>
    <ul class="cd-grid">
      ${list.map(card).join('\n      ')}
    </ul>
  </div>
</section>

<section class="oc-sec is-tint" id="directory">
  <div class="container">
    <h2>What to do in ${esc(c.name)}</h2>
    <p class="oc-lead">Check opening times and fees with each place before you go.</p>
    <div class="oc-lists">
      ${LISTS.filter(([k]) => c.lists[k]).map(([k, t, ic]) => `<section id="${k}"><h3>${icon(ic)}${t}</h3><ul>
        ${c.lists[k].map(item).join('\n        ')}
      </ul></section>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="oc-sec" id="journeys">
  <div class="container bc-two">
    <figure>${countryMap(c, list)}<figcaption>Select a place to read about it. Borders: Natural Earth.</figcaption></figure>
    <div>
      <h2>Journeys that pass through</h2>
      ${trips.length ? trips.map((j) => `<article class="oc-route"><h3>${esc(j.name)}</h3><p class="oc-facts"><b>${j.days}</b> ${esc(j.style)}</p><p>${esc(j.line)}</p><a class="cd-plain" href="${trip(j)}">See the stops and distances</a></article>`).join('\n      ') : `<p class="oc-lead">None of our journeys goes through ${esc(c.name)} yet. The easiest way to add it is to cross from Victoria Falls. <a href="${trip(J[1])}">Cape Town to Victoria Falls</a> ends right at the bridge.</p>`}
      <p class="oc-small">Suggested routes only, not packages.</p>
    </div>
  </div>
</section>

<section class="oc-sec is-tint" id="travel">
  <div class="container">
    <h2>Travel information</h2>
    <div class="bc-plan">
      <div>
        <h3>General advice</h3>
        <div class="oc-advice">
          ${c.travel.map(([ic, t, p, l, u]) => `<article>${icon(ic)}<div><h4>${t}</h4><p>${esc(p)}${l ? ` ${out(l, u)}` : ''}</p></div></article>`).join('\n          ')}
        </div>
        <p class="oc-small"><a href="${MAIN}#before-you-go">Health, insurance and driving across borders</a></p>
      </div>
      <div class="bc-legal">
        <h3>Legal entry requirements</h3>
        <p>${RULES}</p>
        ${c.codes.map((x) => entry(x, true)).join('\n        ')}
        <p>${EVERY}</p>
      </div>
    </div>
  </div>
</section>

<section class="oc-sec" id="stay">
  <div class="container bc-boxes">
    <article class="oc-box"><h3>Where to stay</h3><ul class="oc-sleep">${stayLinks(c.name === 'South Africa' ? sleeps((p, a) => ['kruger', 'kzn', 'easterncape'].includes(a)).filter((x, i, l) => l.filter((o, j) => j < i && o.area === x.area).length < 2) : sleeps((p) => c.name.includes(p.country)))}</ul><div class="cd-links"><a class="is-stay" href="stays/${c.name === 'South Africa' ? 'south-africa' : 'southern-africa'}.html${sleeps((p, a) => a === c.name.toLowerCase()).length ? '?area=' + c.name.toLowerCase() + '#listings' : ''}">All stays here</a></div></article>
    <article class="oc-box"><h3>Tours and operators</h3><p>We don’t have a tour here yet. Tell us what you would like to see, and we’ll help you plan it.</p><div class="cd-links"><a class="is-tour" href="${ask(c.name)}">Ask about ${esc(c.name)}</a></div></article>
  </div>
</section>

${invite('beyond-the-cape/' + c.key)}

<section class="cd-more" aria-labelledby="more-h">
  <div class="container">
    <h2 id="more-h">Where next?</h2>
    <ul class="oc-next">
      ${others.map((k) => `<li><a href="${page(k)}"><img src="images/bc_${thumb(k)}.jpg" alt="" width="420" height="270" loading="lazy"><b>${esc(byKey[k].name)}</b><span>${esc(byKey[k].line)}</span></a></li>`).join('\n      ')}
    </ul>
  </div>
</section>
${credits(shots)}`;
  const desc = `${c.card} Attractions, wildlife, journeys, maps and entry rules.`;
  write(page(c.key), { title: `${c.name}: Attractions, Parks and Journeys | Beyond the Cape`, desc, tint: toneOf(c.key), body,
    ld: [{ '@type': 'TouristDestination', name: c.name, description: c.intro, includesAttraction: list.map(placeLd) }, crumbLd(crumb)] });
}

/* ---------- Journey pages: one template ---------- */
for (const j of J) {
  used = new Set();
  const crumb = [HOME, UP, { name: j.name }], n = J.indexOf(j), next = [J[(n + 1) % J.length], J[(n + 2) % J.length]];
  const stop = (s, i) => { const [name, , k, id, text, how] = s, a = id && attr(id, byKey[k].codes.find((c) => A.some((x) => x[0] === id && x[2] === c)));
    const links = a ? `<a href="${link(a)}">Read about ${esc(short(a[1]).replace(/&amp;/g, '&'))}</a>` : k.startsWith('cape:') ? `<a href="out-of-cape-town/${k.slice(5).replace(/^([^#]+)/, '$1.html')}">Read about the ${esc(name)}</a>` : k ? `<a href="${page(k)}">More of ${esc(byKey[k].name)}</a>` : `<a href="explore-cape-town.html">Explore Cape Town first</a>`;
    return `<li>${how ? `<p class="bc-how">${esc(reach(how))}</p>` : ''}<h3>${esc(name)}</h3><p>${esc(text)}</p>${links}</li>`; };
  const body = `
<header class="cd-head cd-head--tone oc-head">
  <div class="container">
    <div>
      ${crumbs(crumb)}
      <h1>${esc(j.name)}</h1>
      <p class="cd-intro">${esc(j.text)}</p>
    </div>
    ${photo('trip_' + j.pic, 1200, 760, ' fetchpriority="high"', 'oc-photo')}
  </div>
  ${RANGE}
</header>

<section class="oc-sec" id="route">
  <div class="container bc-tour">
    <div class="bc-stick">
      <figure>${routeMap(j)}<figcaption>Borders: Natural Earth. Roads: OpenStreetMap contributors.</figcaption></figure>
      <dl><div><dt>Suggested time</dt><dd>${j.days}</dd></div><div><dt>Countries</dt><dd>${j.codes.map((x) => COUNTRY[x]).join(', ')}</dd></div><div><dt>Travel style</dt><dd>${esc(j.style)}</dd></div><div><dt>By road</dt><dd>About ${total(j)} km, without detours</dd></div></dl>
    </div>
    <div>
      <h2>The stops</h2>
      <p class="oc-lead">A suggested route, not a package. Driving times are for a car on a good day, without stops or border queues.</p>
      <ol class="bc-steps">
        ${j.stops.map(stop).join('\n        ')}
      </ol>
    </div>
  </div>
</section>

<section class="oc-sec is-tint" id="travel">
  <div class="container">
    <h2>Before you set off</h2>
    <div class="bc-plan">
      <div>
        <h3>General advice</h3>
        <div class="oc-advice">
          ${j.notes.map(([t, p]) => `<article>${icon('route')}<div><h4>${esc(t)}</h4><p>${esc(p)}</p></div></article>`).join('\n          ')}
        </div>
        <p class="oc-small"><a href="${MAIN}#before-you-go">Health, insurance and driving across borders</a></p>
      </div>
      <div class="bc-legal">
        <h3>Legal entry requirements</h3>
        <p>${RULES}</p>
        ${j.codes.map((x) => entry(x)).join('\n        ')}
        <p>${EVERY}</p>
      </div>
    </div>
  </div>
</section>

<section class="oc-sec" id="stay">
  <div class="container bc-boxes">
    <article class="oc-box"><h3>Where to sleep</h3><p>We list places in Cape Town, along the Garden Route, and in the countries further north.</p><div class="cd-links"><a class="is-stay" href="stays/cape-town.html">Stays in Cape Town</a><a class="is-stay" href="stays/southern-africa.html">Stays in Southern Africa</a></div></article>
    <article class="oc-box"><h3>Want help planning it?</h3><p>No tour operators are listed for this route yet. Send us your dates and we’ll help you work it out.</p><div class="cd-links"><a class="is-tour" href="${ask(j.name)}">Ask about this journey</a></div></article>
  </div>
</section>

${invite('journey')}

<section class="oc-sec is-tint" id="more">
  <div class="container">
    <h2>Two more journeys</h2>
    <ul class="bc-pair">
      ${next.map((x) => `<li>${routeMap(x)}<h3><a href="${trip(x)}">${esc(x.name)}</a></h3><p>${esc(x.line)}</p></li>`).join('\n      ')}
    </ul>
    <p class="oc-small"><a href="${MAIN}#journeys">See all seven journeys</a></p>
  </div>
</section>`;
  const desc = `${j.line} A suggested route of ${j.days} through ${and(j.codes.map((x) => COUNTRY[x]))}, with a map, the stops, road distances and entry rules.`;
  write(trip(j), { title: `${j.name}: Route, Map and Stops | Beyond the Cape`, desc, tint: `var(--tint-${ROUTE[J.indexOf(j) % ROUTE.length]})`, body,
    ld: [{ '@type': 'TouristTrip', name: j.name, description: j.text, itinerary: { '@type': 'ItemList', itemListElement: j.stops.map((s, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'Place', name: s[0], geo: { '@type': 'GeoCoordinates', latitude: s[1][0], longitude: s[1][1] } } })) } }, crumbLd(crumb)] });
}
console.log('built', 1 + C.length + J.length, 'pages; menu changed in', changed, 'other pages');
require('../search/build.js'); // keep the site search up to date
