// The last step for every page: search-engine tags, sitemap, skip link, photo sizes. Safe to run again and again.
// Run: node .claude/finish/build.js   (the other builders run it by themselves). The site address is in settings.json.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), at = (f) => path.join(ROOT, f);
const { site, name, email, whatsapp } = require('./settings.json'), S = JSON.parse(fs.readFileSync(path.join(__dirname, 'sizes.json'), 'utf8'));
const TITLES = { 'stays.html': 'Places to Stay in Cape Town and Southern Africa', 'tours/around-cape-town.html': 'Tours Around Cape Town | Cape Town Discovery', 'tours/outside-cape-town.html': 'Day Tours from Cape Town | Cape Town Discovery', 'tours/beyond-the-cape.html': 'Tours Beyond the Cape: Kruger, Namibia and Victoria Falls',
  'events-calendar.html': 'Cape Town Events Calendar 2027 | Cape Town Discovery', 'partner-with-us.html': 'Partner With Us | Cape Town Discovery', 'index.html': 'Cape Town Discovery | Tours, Stays and Trip Planning', 'contact.html': 'Contact Us and FAQ | Cape Town Discovery', 'stories.html': 'Cape Town Travel Blog | Cape Town Discovery',
  'stays/self-catering.html': 'Self-Catering Stays in Cape Town and Beyond', 'plan-your-trip/when-to-visit.html': 'When to Visit Cape Town: Weather, Whales and Flowers' };
const DIRS = ['', 'tours', 'stays', 'out-of-cape-town', 'beyond-the-cape', 'plan-your-trip', 'blog', 'partner-with-us'];
const esc = (s) => s.replace(/&(?!\w+;|#)/g, '&amp;').replace(/"/g, '&quot;'), plain = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const OPEN = '<!-- for search engines and sharing: made by .claude/finish/build.js -->', CLOSE = '<!-- end -->';

/* a page nobody links to, shown for a wrong address. The base tag keeps its links right at any depth */
const tours = fs.readFileSync(at('tours.html'), 'utf8').replace(/\r\n/g, '\n'), cut = (x, y) => { const i = tours.indexOf(x), j = tours.indexOf(y, i); return tours.slice(i, j + y.length); };
const off = (h) => h.replace(/ aria-current="page"/g, '').replace(/class="drop-link active"/g, 'class="drop-link"');
fs.writeFileSync(at('404.html'), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<base href="/">
<meta name="robots" content="noindex">
${['style', 'footer', 'header', 'directory'].map((c) => `<link rel="stylesheet" href="css/${c}.css">`).join('\n')}
<title>Page Not Found | Cape Town Discovery</title>
<meta name="description" content="This page has moved or never existed. Search the site, or start from one of these pages.">
</head>
<body>

${off(cut('<nav class="nav"', '\n</nav>'))}

<main>
<header class="cd-head" style="--tint:var(--tint-sea)">
  <div class="container">
    <h1>This road goes nowhere</h1>
    <p class="cd-intro">The page has moved, or the address has a typing mistake. Try the search, or start from one of these.</p>
    <p class="nf-go"><a class="btn btn-primary" href="search.html">Search the site</a><a class="btn btn-outline-dark" href="index.html">Go to the home page</a></p>
    <p class="nf-links"><a href="explore-cape-town.html">In Cape Town</a><a href="out-of-cape-town.html">Out of Cape Town</a><a href="beyond-the-cape.html">Beyond the Cape</a><a href="tours.html">Tours</a><a href="stays.html">Stays</a><a href="plan-your-trip.html">Plan Your Trip</a></p>
  </div>
</header>
</main>

${cut('<footer class="fx">', '</footer>')}
<script src="js/main.js"></script>
</body>
</html>
`);

const pages = DIRS.flatMap((d) => fs.readdirSync(at(d || '.')).filter((f) => f.endsWith('.html')).map((f) => (d ? d + '/' : '') + f));
const map = [], long = [], warn = []; let n = 0;
const MAIN = ['out-of-cape-town.html', 'beyond-the-cape.html', 'tours.html', 'stays.html', 'plan-your-trip.html'];
for (const f of pages) {
  const raw = fs.readFileSync(at(f), 'utf8'), crlf = raw.includes('\r\n'); let h = raw.replace(/\r\n/g, '\n');
  if (/http-equiv="refresh"/i.test(h)) continue;
  const up = f.includes('/') ? '../' : '', dir = path.posix.dirname(f), full = (u) => path.posix.normalize(path.posix.join(dir, u));
  const hidden = /<meta[^>]*robots[^>]*noindex/i.test(h), url = `${site}/${f === 'index.html' ? '' : f}`;

  /* photos: true width and height, and lighter copies for the browser to choose from */
  // the footer and the last band in the colour of the page (owner, 27 December 2026): every inner page whose heading ends with the mountain line
  if (!MAIN.includes(f)) {
    const tone = (h.match(/<main\b[^>]*style="([^"]*--head:[^"]*)"/) || [])[1] || (h.includes('cd-head--photo') ? '--head:var(--blue-600);--tint:var(--tint-sea)' : ''), line = (h.match(/<svg class="cd-range"[\s\S]*?<\/svg>/) || [])[0];
    // the strip behind the mountain takes the colour of the last section, so there is no seam
    const last = [...h.slice(h.indexOf('<main'), h.lastIndexOf('</main>')).matchAll(/\n<(?:section|p|div|aside) class="([^"]*)"/g)].map((m) => m[1]).pop() || '';
    const end = /credit/.test(last) ? 'var(--mist)' : /st-sand/.test(last) ? 'var(--sand)' : /is-tint/.test(last) ? 'color-mix(in srgb, var(--tint) 58%, #fff)' : /next-step|st-next/.test(last) ? 'var(--tint)' : '#fff';
    if (tone && line) h = h.replace(/<footer class="fx">\s*<img class="fx-bg"[^>]*>/, () => `<footer class="fx fx--tone" style="${tone};--end:${end}">\n  ${line.replace('cd-range', 'fx-range')}`)
      .replace(/<section class="next-step([^"]*)">\s*<img[^>]*>/, '<section class="next-step next-step--tone$1">');
  }
  h = h.replace(/<img\b[^>]*>/g, (tag) => {
    const src = (tag.match(/\ssrc="([^"]+)"/) || [])[1]; if (!src || /^(https?:|data:)/.test(src)) return tag;
    const file = path.posix.basename(src), s = S[file]; let t = tag.replace(/\s(?:srcset|sizes|decoding)="[^"]*"/g, '');
    if (!s) { if (!/\.svg$/.test(file)) warn.push(`${f}: ${file} has no lighter copies, run .claude/finish/images.js`); return t; }
    if (!/\swidth="/.test(t)) t = t.replace(/\s*\/?>$/, ` width="${s.w}" height="${s.h}">`);
    // a shape typed wrongly would make the page jump while the photo loads
    const typed = [' width', ' height'].map((k) => Number((t.match(new RegExp(k + '="(\\d+)"')) || [])[1]));
    if (typed[0] && typed[1] && Math.abs(typed[0] / typed[1] / (s.w / s.h) - 1) > 0.01) t = t.replace(/ width="\d+"/, ` width="${s.w}"`).replace(/ height="\d+"/, ` height="${s.h}"`);
    const lazy = /loading="lazy"/.test(t);
    if (s.v.length) {
      const wide = /class="(?:hx-photo|fx-bg|float-bg|bc-hero-pic|py-hero-pic|tr-hero-pic)/.test(t) || /fetchpriority="high"/.test(t);
      t = t.replace(/\s*\/?>$/, ` srcset="${s.v.map((w) => `${up}images/w/${file.replace(/\.\w+$/, '')}-${w}.webp ${w}w`).join(', ')}" sizes="${lazy ? 'auto, ' : ''}${wide ? '100vw' : '(max-width: 700px) 92vw, 50vw'}">`);
    }
    return lazy ? t.replace(/>$/, ' decoding="async">') : t;
  });

  /* the big photos on Home, loaded by js/home.js */
  h = h.replace(/ data-photo="([^"]+)"(?: data-set="[^"]*")?/g, (m, src) => { const file = path.posix.basename(src), s = S[file]; return ` data-photo="${src}"` + (s && s.v.length ? ` data-set="${s.v.map((w) => `images/w/${file.replace(/\.\w+$/, '')}-${w}.webp ${w}w`).join(', ')}"` : ''); });

  /* first link: past the menu */
  h = h.replace(/\n<a class="skip"[^\n]*/g, '').replace(/<main id="main"/, '<main');
  if (!/<main\b/.test(h)) warn.push(f + ': no <main>');
  h = h.replace(/<main\b(?![^>]*\sid=)/, '<main id="main"').replace(/<body([^>]*)>/, `<body$1>\n<a class="skip" href="${f === '404.html' ? '404.html' : ''}#main">Skip to the main content</a>`);

  /* head */
  const i = h.indexOf('</head>'); let head = h.slice(0, i); let body = h.slice(i);
  head = head.replace(new RegExp(OPEN.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') + '[\\s\\S]*?' + CLOSE + '\\n?', 'g'), '')
    .replace(/<link[^>]*fonts\.(?:googleapis|gstatic)\.com[^>]*>\n?/g, '').replace(/<meta (?:property="og:|name="twitter:|name="theme-color)[^>]*>\n?/g, '').replace(/<link rel="(?:canonical|manifest|icon|apple-touch-icon|preload)"[^>]*>\n?/g, '');
  let title = (head.match(/<title>([\s\S]*?)<\/title>/) || [])[1], desc = (head.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  /* Google shows about 60 letters of a title and 160 of a description, so longer ones are cut at a natural place */
  if (title) { const was = title; title = TITLES[f] || title; if (plain(title).length > 62) title = title.replace(/ [|—] (?:Cape Town Discovery|Beyond the Cape)$/, ''); if (plain(title).length > 65) title = title.replace(/: .*/, '') + ' | ' + name; if (title !== was) head = head.replace(`<title>${was}</title>`, () => `<title>${title}</title>`); }
  if (desc && plain(desc).length > 160) { const was = desc, s = desc.slice(0, 158), a = Math.max(s.lastIndexOf('. '), s.lastIndexOf('? ')); desc = a > 80 ? s.slice(0, a + 1) : s.slice(0, Math.max(s.lastIndexOf(', '), s.lastIndexOf(' and '))) + '.'; head = head.replace(`content="${was}"`, () => `content="${desc}"`); }
  if (!title || !desc) { warn.push(f + ': no title or description'); continue; }
  if (plain(title).length > 65) long.push(`${f}: title ${plain(title).length}`); if (plain(desc).length > 165) long.push(`${f}: description ${plain(desc).length}`);
  const main = body.slice(body.indexOf('</nav>', body.indexOf('<nav class="nav"')), body.lastIndexOf('<footer class="fx"'));
  const pic = [...main.matchAll(/<img\b[^>]*\ssrc="([^"]+)"/g)].map((m) => full(m[1])).find((p) => { const s = S[path.posix.basename(p)]; return s && s.w >= 600 && s.w >= s.h; }) || 'images/home_table_mountain_bay.jpg', ps = S[path.posix.basename(pic)] || {};
  const share = plain(title).replace(/ \| .*$/, '');
  /* breadcrumbs come from the path printed on the page; anything else a page says about itself is kept */
  const crumbs = [...((main.match(/<nav class="cd-crumbs"[\s\S]*?<\/nav>/) || [''])[0]).matchAll(/<li>(?:<a href="([^"]+)">|<span[^>]*>)([\s\S]*?)<\//g)].map((m) => [plain(m[2]), m[1] ? `${site}/${full(m[1]).replace(/^index\.html$/, '')}` : url]);
  let graph = [];
  head = head.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>\n?/g, (m, j) => { const d = JSON.parse(j); graph.push(...(d['@graph'] || [(({ '@context': c, ...r }) => r)(d)])); return ''; });
  graph = graph.filter((x) => !['BreadcrumbList', 'WebSite', 'Organization'].includes(x['@type']) && !(x['@type'] === 'WebPage' && x.made));
  const list = (l) => ({ '@type': 'BreadcrumbList', itemListElement: l.map(([a, u], k) => ({ '@type': 'ListItem', position: k + 1, name: a, item: u })) });
  if (f === 'index.html') graph = [{ '@type': 'Organization', '@id': site + '/#org', name, url: site + '/', logo: `${site}/images/logo-ctd-small.webp`, email, telephone: '+' + whatsapp.replace(/\D/g, '') }, { '@type': 'WebSite', '@id': site + '/#site', name, url: site + '/', inLanguage: 'en-ZA', publisher: { '@id': site + '/#org' }, potentialAction: { '@type': 'SearchAction', target: site + '/search.html?q={search_term_string}', 'query-input': 'required name=search_term_string' } }];
  else { if (!graph.length) graph.push({ '@type': f === 'contact.html' ? 'ContactPage' : 'WebPage', name: share, description: plain(desc), url }); if (crumbs.length > 1) graph.unshift(list(crumbs)); }
  for (const g of graph) if (/Page$/.test(g['@type']) && !g.url) g.url = url;
  const block = [OPEN, ...(hidden ? [] : [`<link rel="canonical" href="${url}">`]),
    `<meta property="og:site_name" content="${name}">`, '<meta property="og:locale" content="en_ZA">', `<meta property="og:type" content="website">`, `<meta property="og:url" content="${url}">`, `<meta property="og:title" content="${esc(share)}">`, `<meta property="og:description" content="${desc}">`,
    `<meta property="og:image" content="${site}/${pic}">`, ...(ps.w ? [`<meta property="og:image:width" content="${ps.w}">`, `<meta property="og:image:height" content="${ps.h}">`] : []), '<meta name="twitter:card" content="summary_large_image">', '<meta name="theme-color" content="#0060c0">',
    `<link rel="icon" href="${up}images/icon-192.png" type="image/png" sizes="192x192">`, `<link rel="apple-touch-icon" href="${up}images/icon-192.png">`, `<link rel="manifest" href="${up}site.webmanifest">`,
    ...(hidden && f === '404.html' ? [] : [`<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}</script>`]), CLOSE].join('\n') + '\n';
  const fonts = ['dm-sans', 'dm-serif-display'].map((x) => `<link rel="preload" href="${up}fonts/${x}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n') + '\n';
  const k = head.indexOf('<link rel="stylesheet"'); head = head.slice(0, k) + fonts + head.slice(k).replace(/\n*$/, '\n') + block;
  /* the share blocks: this page's own address in each link */
  const U = encodeURIComponent(url), W = encodeURIComponent(share), SHARE = { facebook: `https://www.facebook.com/sharer/sharer.php?u=${U}`, x: `https://x.com/intent/post?url=${U}&amp;text=${W}`, linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${U}`, threads: `https://www.threads.net/intent/post?text=${W}%20${U}`, bluesky: `https://bsky.app/intent/compose?text=${W}%20${U}`, reddit: `https://www.reddit.com/submit?url=${U}&amp;title=${W}`, telegram: `https://t.me/share/url?url=${U}&amp;text=${W}` };
  body = body.replace(/ data-share="(\w+)" href="[^"]*"/g, (m, k) => ` data-share="${k}" href="${SHARE[k]}"`);
  h = head + body; if (crlf) h = h.replace(/\n/g, '\r\n'); if (h !== raw) { fs.writeFileSync(at(f), h); n++; }
  if (!hidden) map.push(url);
}
fs.writeFileSync(at('sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${map.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(at('robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);
fs.writeFileSync(at('site.webmanifest'), JSON.stringify({ name, short_name: 'Cape Town', start_url: '/', display: 'browser', background_color: '#ffffff', theme_color: '#0060c0', icons: [{ src: 'images/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'images/icon-512.png', sizes: '512x512', type: 'image/png' }] }, null, 1) + '\n');
const w = [...new Set(warn)]; if (w.length) console.log(w.slice(0, 12).join('\n')); if (process.env.LONG) console.log(long.join('\n'));
console.log(`Finished ${pages.length} pages (${n} changed), ${map.length} in the sitemap, ${long.length} titles or descriptions a little long.`);
