/* Site search. Finds entries in js/search-index.js (made by .claude/search/build.js).
   Used by the search window on every page (opened from js/main.js) and by search.html. */
(() => {
  if (window.ctdSearch || !window.CTD_SEARCH) return;
  const root = document.querySelector('script[src$="js/main.js"]').getAttribute('src').replace('js/main.js', '');
  const CATS = ['Destinations', 'Attractions', 'Tours & Experiences', 'Places to Stay', 'Travel Guides', 'Blog'];
  const SECTIONS = [['In Cape Town', 'explore-cape-town.html'], ['Out of Cape Town', 'out-of-cape-town.html'], ['Beyond the Cape', 'beyond-the-cape.html'], ['Tours', 'tours.html'], ['Stays', 'stays.html'], ['Plan Your Trip', 'plan-your-trip.html']];
  const TRY = ['Table Mountain', 'Penguins', 'Wine', 'Whales', 'Victoria Falls', 'When to visit'];
  const REGION = { in: 'in cape town', out: 'out of cape town', beyond: 'beyond the cape southern africa' };
  const SMALL = new Set('a an and are at be can do does for from how i in is it me my near of on or should the there to we what when where which who with you your'.split(' '));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const plain = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’‘]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim();
  /* words visitors use for things the pages call something else */
  const SAME = [[/\b(b ?and ?b|bnb|bed and breakfast)s?\b/g, 'guesthouse'], [/\bwaterfalls?\b/g, 'falls'], [/\bsafari parks?\b/g, 'safari'], [/\b(cheap|budget) (hotels?|stays?|accommodation)\b/g, 'backpacker'], [/\bpubs?\b/g, 'bar'], [/\bhiking\b/g, 'hike'], [/\bsurfing\b/g, 'surf'], [/\bswimming\b/g, 'swim'], [/\bshopping\b/g, 'shop'], [/\bwalking\b/g, 'walk'], [/\bmandela\b/g, 'robben island']];
  /* tours = tour, beaches = beach, safaris = safari */
  const stem = (w) => w.length < 4 || /ss$|us$|is$/.test(w) ? w : w.endsWith('ies') ? w.slice(0, -3) + 'y' : /(ch|sh|x)es$/.test(w) ? w.slice(0, -2) : w.replace(/s$/, '');
  const words = (s) => plain(s).split(' ').filter(Boolean).map(stem);

  const items = window.CTD_SEARCH.map(([title, url, text, cat, place, country, region, types, more, img, page, main]) => ({
    title, url, text, cat, place, country, region, types: types.split(' '), img, page,
    main: new Set(words(main)), name: plain(title), tight: plain(title).replace(/ /g, ''),
    /* where a word may be found, and how much it counts there */
    fields: [[words(title), 10], [words(place + ' ' + country + ' ' + REGION[region]), 5], [words(main), 12], [words(more), 5], [words(cat), 4], [words(text), 2]]
  }));
  const known = new Map();
  items.forEach((x) => x.fields.forEach(([list, weight]) => list.forEach((w) => known.set(w, (known.get(w) || 0) + weight))));

  /* how many letters differ (swapped neighbours count once); gives up above max */
  const apart = (a, b, max) => {
    if (Math.abs(a.length - b.length) > max) return 9;
    let last2, last = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) {
      const row = [i];
      for (let j = 1; j <= b.length; j++) {
        row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], last2[j - 2] + 1);
      }
      last2 = last; last = row;
    }
    return last[b.length];
  };
  const isKnown = (w) => { if (known.has(w)) return true; for (const k of known.keys()) if (k.startsWith(w) || (w.length > 3 && k.includes(w))) return true; return false; };
  const nearest = (w) => {
    if (w.length < 4) return w;
    const max = w.length < 6 ? 1 : 2; let best = w, score = 0;
    known.forEach((n, k) => { if (k.length < 4) return; const d = apart(w, k, max); if (d > max) return; const s = 1e6 / d + (k[0] === w[0] ? 3e5 : 0) + n; if (s > score) { score = s; best = k; } });
    return best;
  };
  const starts = (w) => { for (const k of known.keys()) if (k.startsWith(w)) return true; return false; };
  const hit = (list, w, inside) => { let best = 0; for (const x of list) { if (x === w) return 1; if (x.startsWith(w)) best = Math.max(best, .75); else if (inside && x.includes(w)) best = Math.max(best, .4); } return best; };

  function run(query) {
    const name = SAME.reduce((s, [a, b]) => s.replace(a, b), plain(query)), tight = name.replace(/ /g, '');
    let list = [...new Set(name.split(' ').filter(Boolean).filter((w) => !SMALL.has(w)).map(stem).map((w) => w.length > 4 && w.endsWith('e') && !starts(w) && starts(w.slice(0, -1)) ? w.slice(0, -1) : w))]; // haggle also finds haggling
    if (!list.length) list = words(name);
    if (!list.length) return { hits: [], fixed: '' };
    const joined = tight.length > 4 && items.some((x) => x.tight.includes(tight));
    const right = joined ? list : list.map((w) => (isKnown(w) ? w : nearest(w)));
    const fixed = right.some((w, i) => w !== list[i]) ? right.join(' ') : '';
    /* a match in the middle of a word counts only when no word starts that way (uber is not Bloubergstrand) */
    const deep = right.map((w) => w.length > 3 && !starts(w)), topic = right.filter((w) => w !== 'cape' && w !== 'town');
    const find = (need) => items.map((x) => {
      let score = 0, found = 0;
      for (const [i, w] of right.entries()) { let s = 0; for (const [f, weight] of x.fields) s += hit(f, w, deep[i]) * weight; if (s) { found++; score += s; } }
      const whole = fixed || name;
      if (x.name === whole) score += 100; else if (x.name.startsWith(whole)) score += 45; else if (whole.length > 2 && (' ' + x.name).includes(' ' + whole)) score += 28;
      if (score && topic.length && topic.every((w) => x.main.has(w))) score += 60; // the page that answers it
      if (joined && x.tight.includes(tight)) { score += 40; found = right.length; }
      else if (right.length > 1 && right.every((w) => hit(x.fields[0][0], w) >= .75)) score += 18;
      return { x, found, score: found >= need && score ? score + (x.page ? 4 : 0) : 0 };
    }).filter((h) => h.score);
    /* every word first; if nothing has them all, the entries with most of them */
    let hits = find(right.length), loose = false;
    if (!hits.length && right.length > 1) { loose = true; hits = find(1); const most = Math.max(0, ...hits.map((h) => h.found)); hits = hits.filter((h) => h.found === most); }
    hits.sort((a, b) => b.score - a.score || a.x.title.localeCompare(b.x.title));
    /* a long tail of faint matches only gets in the way when the search named one place */
    if (right.length > 1 && hits.length > 20) hits = hits.filter((h) => h.score >= hits[0].score * .12 || (h.x.cat === 'Places to Stay' && right.every((w) => h.x.fields[3][0].includes(w)))); // but a kind of stay (safari lodge) lists them all
    return { hits: hits.map((h) => ({ ...h.x, score: h.score })), fixed, loose };
  }
  /* groups, the one with the best match first */
  const grouped = (hits) => CATS.map((cat) => [cat, hits.filter((h) => h.cat === cat)]).filter((g) => g[1].length).sort((a, b) => b[1][0].score - a[1][0].score);

  const pin = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
  const card = (x, tag) => `<li><a class="fd-hit" href="${root + esc(x.url)}">
    ${x.img ? `<img src="${root}images/${esc(x.img)}" alt="" width="120" height="90" loading="lazy" decoding="async">` : `<span class="fd-blank" aria-hidden="true">${pin}</span>`}
    <span class="fd-text"><${tag} class="fd-name">${esc(x.title)}</${tag}>${x.text ? `<span class="fd-about">${esc(x.text)}</span>` : ''}<span class="fd-tags"><b>${esc(x.cat)}</b>${x.place ? `<span>${esc(x.place)}${x.country && !x.place.includes(x.country) && x.country !== 'South Africa' ? ', ' + esc(x.country) : ''}</span>` : ''}</span></span></a></li>`;
  const doors = () => `<ul class="fd-doors">${SECTIONS.map(([n, u]) => `<li><a href="${root}${u}">${n}</a></li>`).join('')}</ul>`;
  const nothing = () => `<div class="fd-none"><p><strong>We couldn’t find an exact match.</strong> Try another destination, attraction or experience.</p>${doors()}</div>`;
  const note = (r, q) => (r.fixed && r.hits.length ? `Nothing for “${esc(q)}”, so here is “${esc(r.fixed)}”. ` : r.loose && r.hits.length ? 'No exact match. These come closest. ' : '');
  const count = (n) => `${n} ${n === 1 ? 'result' : 'results'}`;
  const tries = () => `<div class="fd-start"><h2>People often start here</h2><ul class="fd-try">${TRY.map((t) => `<li><button type="button" data-try="${t}">${t}</button></li>`).join('')}</ul><h3>Or browse</h3>${doors()}</div>`.replace('People often start here', 'Try one of these');
  window.ctdSearch = { run, grouped, card, nothing, note, count, tries, esc, root, CATS };

  /* ---------- The results page ---------- */
  const page = document.querySelector('[data-search-page]');
  if (!page) return;
  const $ = (s) => page.querySelector(s), form = $('form'), input = form.q, clear = $('[data-clear]'), cats = $('[data-cats]'), where = $('[data-where]'), type = $('[data-type]'), out = $('[data-results]');
  const STEP = 9; let cat = '', open = new Set();
  const start = new URLSearchParams(location.search);
  input.value = start.get('q') || ''; cat = CATS.includes(start.get('category')) ? start.get('category') : '';
  const choose = (s, v) => { if ([...s.options].some((o) => o.value === v)) s.value = v; };
  choose(where, start.get('where') || ''); choose(type, start.get('type') || '');
  function draw(push) {
    const q = input.value.trim(), r = run(q);
    clear.hidden = !q;
    const fits = r.hits.filter((x) => (!where.value || (where.value[0] === 'r' ? x.region : x.country) === where.value.slice(2)) && (!type.value || x.types.includes(type.value)));
    if (cat && !fits.some((x) => x.cat === cat) && !r.hits.some((x) => x.cat === cat)) cat = '';
    const shown = cat ? fits.filter((x) => x.cat === cat) : fits;
    $('[data-title]').textContent = q ? `Results for “${q}”` : 'What are you looking for?';
    document.title = (q ? `${q}: search results` : 'Search') + ' | Cape Town Discovery';
    $('[data-tools]').hidden = !r.hits.length;
    cats.innerHTML = [['', 'All', fits.length], ...CATS.map((c) => [c, c, fits.filter((x) => x.cat === c).length])].filter((c) => !c[0] || c[2] || c[0] === cat).map(([v, n, k]) => `<button type="button" data-cat="${esc(v)}" aria-pressed="${v === cat}">${esc(n)} <span>${k}</span></button>`).join('');
    $('[data-count]').innerHTML = q && r.hits.length ? note(r, q) + count(shown.length) : '';
    out.innerHTML = !q ? tries() : !r.hits.length ? nothing() : !shown.length ? '<div class="fd-none"><p><strong>Nothing fits those choices.</strong></p><button type="button" class="btn btn-primary" data-reset>Clear the choices</button></div>'
      : grouped(shown).map(([c, list]) => { const all = cat || open.has(c); return `<section class="fd-group"><h2>${esc(c)}</h2><ul class="fd-list">${(all ? list : list.slice(0, STEP)).map((x) => card(x, 'h3')).join('')}</ul>${!all && list.length > STEP ? `<button type="button" class="fd-more" data-more="${esc(c)}">Show all ${list.length}<span class="sr-only"> in ${esc(c)}</span></button>` : ''}</section>`; }).join('');
    const p = new URLSearchParams(); if (q) p.set('q', q); if (cat) p.set('category', cat); if (where.value) p.set('where', where.value); if (type.value) p.set('type', type.value);
    const url = location.pathname + (p.size ? '?' + p : '');
    if (push !== false && url !== location.pathname + location.search) history.replaceState(null, '', url);
  }
  let wait;
  input.addEventListener('input', () => { clearTimeout(wait); wait = setTimeout(() => { open.clear(); draw(); }, 150); });
  form.addEventListener('submit', (e) => { e.preventDefault(); clearTimeout(wait); open.clear(); draw(); input.blur(); });
  clear.addEventListener('click', () => { input.value = ''; cat = ''; draw(); input.focus(); });
  [where, type].forEach((s) => s.addEventListener('change', () => draw()));
  page.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if ('cat' in b.dataset) { cat = b.dataset.cat; draw(); cats.querySelector('[aria-pressed="true"]').focus(); }
    else if (b.dataset.more) { const i = STEP, c = b.dataset.more; open.add(c); draw(); const g = [...out.querySelectorAll('.fd-group')].find((s) => s.querySelector('h2').textContent === c); g.querySelectorAll('.fd-hit')[i].focus({ preventScroll: true }); }
    else if (b.dataset.try) { input.value = b.dataset.try; draw(); }
    else if ('reset' in b.dataset) { where.value = type.value = ''; cat = ''; draw(); }
  });
  draw(false);
  if (!input.value) input.focus();
})();
