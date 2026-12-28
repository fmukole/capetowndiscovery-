// Builds the Blog: the list in stories.html (between the "articles" marks) and one page for each article in /blog/.
// Edit the articles in data.js, then run: node .claude/build-all.js
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), at = (f) => path.join(ROOT, f), read = (f) => fs.readFileSync(at(f), 'utf8').replace(/\r\n/g, '\n');
const { TOPICS, ARTICLES } = require('./data.js'), { site, name } = require('../finish/settings.json'), TD = require('../tours/data.js');
const TOURS = Object.values(TD).flat().filter((x) => x && x.id && x.group), LIST = 'stories.html';
const esc = (s) => String(s).replace(/&(?!\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const words = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&');
const url = (a) => a.url || `blog/${a.slug}.html`;
const iso = (d) => { const [x, m, y] = d.split(' '); return `${y}-${String(['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].indexOf(m) + 1).padStart(2, '0')}-${x.padStart(2, '0')}`; };
const day = (a) => a.date ? `<time datetime="${iso(a.date)}">${a.date.replace(/^0/, '')}</time>` : '';
const kind = (a) => `<span class="bp-kind">${TOPICS[a.topic][0]}</span>`;
const PAGE = { city: 'tours/around-cape-town.html', out: 'tours/outside-cape-town.html', township: 'township-tours.html' };
const tour = (id) => { const t = TOURS.find((x) => x.id === id); if (!t) throw Error('no tour ' + id); return `<li><a href="${PAGE[t.group]}#${id}">${esc(t.name.replace(/'/g, '’'))} <small>${esc(t.time)}</small></a></li>`; };
const ids = new Set(); for (const a of ARTICLES) { if (ids.has(a.id) || !TOPICS[a.topic]) throw Error('check the id and topic of ' + a.title); ids.add(a.id); }

/* ---------- The list ---------- */
const card = (a, i) => `        <article class="bp${i ? '' : ' bp--lead'}" id="post-${a.id}" data-topic="${a.topic}"${a.body ? ` data-words="${esc([...new Set(words(a.body).toLowerCase().match(/[\p{L}\d’]{4,}/gu))].join(' '))}"` : ''}>
          <img src="images/${a.card[0]}" alt="${esc(a.card[1])}"${i ? ' loading="lazy"' : ''}>
          <div class="bp-head">
            <p class="bp-meta">${kind(a)}${day(a)}</p>
            <h2>${esc(a.title)}</h2>
            <p class="post-excerpt">${esc(a.excerpt)}</p>
          </div>
          <a class="bp-go" href="${url(a)}">Read ${a.url ? 'the guide' : 'the article'}<span class="sr-only">: ${esc(a.title)}</span></a>
        </article>`;
{
  const raw = fs.readFileSync(at(LIST), 'utf8'), h = raw.replace(/\r\n/g, '\n'), x = '<!-- articles: made by .claude/blog/build.js -->', y = '<!-- /articles -->', i = h.indexOf(x), j = h.indexOf(y);
  if (i < 0 || j < 0) throw Error('stories.html has lost its articles marks');
  const out = h.slice(0, i + x.length) + '\n' + ARTICLES.map(card).join('\n') + '\n        ' + h.slice(j);
  fs.writeFileSync(at(LIST), raw.includes('\r\n') ? out.replace(/\n/g, '\r\n') : out);
}

/* ---------- One page for each article ---------- */
const src = read('tours.html'), cut = (x, y) => { const i = src.indexOf(x), j = src.indexOf(y, i); if (i < 0 || j < 0) throw Error('missing ' + x); return src.slice(i, j + y.length); };
const NAV = cut('<nav class="nav"', '\n</nav>').replace(/ aria-current="page"/g, '').replace(/class="drop-link active"/g, 'class="drop-link"').replace(/class="active" /g, '').replace(`<li><a href="${LIST}">Blog</a>`, `<li><a class="active" href="${LIST}">Blog</a>`);
if (!NAV.includes('class="active"')) throw Error('Blog is not in the menu');
const FOOT = cut('<footer class="fx', '</footer>');
const RANGE = '<svg class="cd-range" viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden="true"><path d="M-10 170V146C70 138 120 118 162 92L214 44 244 66 270 82 304 74 332 36 352 27 470 24 600 27 702 23 728 40 762 92 838 122 884 98 922 52 938 41 956 54 984 92C1040 112 1100 98 1160 95 1240 94 1300 122 1350 142L1450 150V170Z"/></svg>';
fs.mkdirSync(at('blog'), { recursive: true });
const own = ARTICLES.filter((a) => a.body);
for (const a of own) {
  const tone = TOPICS[a.topic][1], full = `${site}/${url(a)}`;
  const next = a.next.map((n) => ARTICLES.find((x) => x.id === n) || (() => { throw Error(`${a.slug}: no article ${n}`); })());
  const ld = { '@context': 'https://schema.org', '@graph': [{ '@type': 'BlogPosting', headline: a.title, description: a.desc, image: `${site}/images/${a.photo[0]}`, datePublished: iso(a.date), inLanguage: 'en-ZA', mainEntityOfPage: full, url: full, articleSection: TOPICS[a.topic][0], author: { '@type': 'Organization', name, url: site + '/' }, publisher: { '@type': 'Organization', name, url: site + '/' } }] };
  const h = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
${['style', 'footer', 'header', 'pages', 'directory', 'out-of-town', 'blog'].map((c) => `<link rel="stylesheet" href="css/${c}.css">`).join('\n')}
<title>${esc(a.seo)} | ${name}</title>
<meta name="description" content="${esc(a.desc)}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>

${NAV}

<main style="--head:var(--head-${tone});--tint:var(--tint-${tone})">

<header class="cd-head cd-head--tone oc-head">
  <div class="container">
    <div>
      <nav class="cd-crumbs" aria-label="Breadcrumb"><ol><li><a href="index.html">Home</a></li><li><a href="${LIST}">Blog</a></li><li><span aria-current="page">${esc(a.title)}</span></li></ol></nav>
      <h1>${esc(a.title)}</h1>
      <p class="cd-intro">${esc(a.excerpt)}</p>
      <p class="ba-meta"><span>${TOPICS[a.topic][0]}</span>${day(a)}</p>
    </div>
    <img class="oc-photo" src="images/${a.photo[0]}" alt="${esc(a.photo[1])}" width="1200" height="860" fetchpriority="high">
  </div>
  ${RANGE}
</header>

<section class="section">
  <div class="container bg-layout">
    <article class="bg-list ba">
${a.body.trim().replace(/<a href=/g, '<a class="text-link" href=')}
    </article>
    <aside class="bg-tools" aria-label="Tours and questions">
      <div class="bg-card bg-card--tone">
        <h2>See it for yourself</h2>
        <ul class="bg-links">
          ${a.tours.map(tour).join('\n          ')}
          <li><a href="tours.html">All tours →</a></li>
        </ul>
      </div>
      <div class="bg-card bg-card--sun">
        <h2>A question we haven’t answered?</h2>
        <p>Ask us. We live here, and your question may become the next article.</p>
        <a class="btn btn-primary" href="${ASK(a)}" target="_blank" rel="noopener">Ask on WhatsApp</a>
        <p><a href="contact.html">Or write to us</a></p>
      </div>
    </aside>
  </div>
</section>

<section class="section ba-next">
  <div class="container">
    <div class="ba-head"><h2>Keep reading</h2><p><a class="text-link" href="${LIST}">See all articles →</a></p></div>
    <ul class="ba-grid">
${next.map((n) => `      <li data-topic="${n.topic}"><p class="bp-meta">${kind(n)}${day(n)}</p><h3><a href="${url(n)}">${esc(n.title)}</a></h3><p>${esc(n.excerpt)}</p></li>`).join('\n')}
    </ul>
  </div>
</section>

<section class="next-step next-step--tone">
  <div class="container">
    <h2>Ready to plan your own?</h2>
    <p>Start with when to come and where to base yourself. The rest follows from there.</p>
    <a href="plan-your-trip.html" class="btn btn-primary">Plan Your Trip</a>
  </div>
</section>

</main>

${FOOT}
<script src="js/main.js"></script>
</body>
</html>
`.replace(/(href|src)="(?!https?:|mailto:|tel:|#|\.\.\/)([^"]+)"/g, '$1="../$2"');
  fs.writeFileSync(at(url(a)), h);
}
function ASK(a) { const { whatsapp } = require('../finish/settings.json'); return `https://wa.me/${whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`Hello, I read “${a.title}” and I have a question: `)}`; }
console.log(`Built the Blog list and ${own.length} article pages`);
if (!process.env.CTD_ALL) require('../search/build.js');
