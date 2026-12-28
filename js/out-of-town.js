// Out of Cape Town: search, directory filters, trip lengths, events and map
(() => {
  const $ = (id) => document.getElementById(id);
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const go = (el) => el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });

  /* ---------- Directory ---------- */
  const input = $('ocf'), region = $('ocRegion'), interest = $('ocInterest'), clearBtn = $('ocClear'), none = $('ocNone');
  const cards = [...document.querySelectorAll('[data-interest]')];
  const groups = [...document.querySelectorAll('.oc-group')].map((el) => ({
    el, places: [...el.querySelectorAll('.oc-place')].map((p) => ({ p, tags: p.dataset.i.split(' '), text: ' ' + norm(p.textContent + ' ' + p.dataset.k + ' ' + el.dataset.k + ' ' + p.dataset.i) }))
  }));
  const total = groups.reduce((n, g) => n + g.places.length, 0);
  const apply = () => {
    // match the start of a word, so "art" doesn't find "start"; "whales" also finds "whale"
    const words = norm(input.value).split(' ').filter(Boolean).map((w) => ' ' + (w.length > 3 ? w.replace(/s$/, '') : w));
    let shown = 0;
    groups.forEach((g) => {
      let here = 0;
      g.places.forEach(({ p, tags, text }) => {
        const ok = (!region.value || g.el.dataset.r === region.value) && (!interest.value || tags.includes(interest.value)) && words.every((w) => text.includes(w));
        p.hidden = !ok;
        if (ok) here += 1;
      });
      g.el.hidden = !here;
      shown += here;
    });
    const on = Boolean(words.length || region.value || interest.value);
    clearBtn.hidden = !on;
    none.hidden = shown > 0;
    $('ocCount').textContent = on ? 'Showing ' + shown + ' of ' + total + ' places' : total + ' places';
    cards.forEach((c) => { if (c.dataset.interest === interest.value) c.setAttribute('aria-current', 'true'); else c.removeAttribute('aria-current'); });
    return shown;
  };
  const clear = () => { input.value = ''; region.value = ''; interest.value = ''; apply(); };
  input.addEventListener('input', apply);
  region.addEventListener('change', apply);
  interest.addEventListener('change', apply);
  $('ocFilter').addEventListener('submit', (e) => e.preventDefault());
  clearBtn.addEventListener('click', () => { clear(); input.focus(); });
  none.querySelector('button').addEventListener('click', () => { clear(); input.focus(); });
  cards.forEach((c) => c.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    clear();
    interest.value = c.dataset.interest;
    apply();
    history.replaceState(null, '', c.getAttribute('href'));
    go($('directory'));
    interest.focus({ preventScroll: true });
  }));

  // the search in the heading: the name of a place opens it, anything else filters the list
  $('ocSearch').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = norm($('ocq').value);
    if (!q) { $('ocq').focus(); return; }
    const link = [...document.querySelectorAll('.oc-group h3 a, .oc-place h4 a')].find((a) => norm(a.textContent) === q);
    if (link) { location.href = link.href; return; }
    clear();
    input.value = $('ocq').value.trim();
    apply();
    go($('directory'));
    input.focus({ preventScroll: true });
  });

  // links such as ?interest=wine#directory or ?region=overberg&q=whales#directory
  const from = new URLSearchParams(location.search);
  const pick = (el, v) => { if ([...el.options].some((o) => o.value === v)) el.value = v; };
  pick(region, from.get('region') || '');
  pick(interest, from.get('interest') || '');
  input.value = (from.get('q') || '').slice(0, 60);
  apply();
  // a link to a place must always find it, even while the list is filtered
  window.addEventListener('hashchange', () => {
    const el = location.hash.length > 1 && $(decodeURIComponent(location.hash.slice(1)));
    if (el && el.closest('.oc-dir') && el.offsetParent === null) { clear(); el.scrollIntoView(); }
    if (el && el.hidden && el.classList.contains('oc-trip')) { document.querySelector('[data-trips] button').click(); el.scrollIntoView(); }
  });

  /* ---------- Trips by length ---------- */
  const lengths = [...document.querySelectorAll('[data-trips] button')];
  lengths.forEach((b) => b.addEventListener('click', () => {
    lengths.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    document.querySelectorAll('.oc-trip').forEach((t) => { t.hidden = Boolean(b.dataset.type) && t.dataset.type !== b.dataset.type; });
  }));

  /* ---------- Events by region and month ---------- */
  const tools = $('ocEvents');
  const rows = [...document.querySelectorAll('.oc-event')];
  const showEvents = () => {
    const [r, m] = [...tools.querySelectorAll('select')].map((s) => s.value);
    let n = 0;
    rows.forEach((row) => {
      const ok = (!r || row.dataset.r.split(' ').includes(r)) && (!m || row.dataset.m.split(' ').includes(m));
      row.hidden = !ok;
      if (ok) n += 1;
    });
    tools.querySelector('.cd-count').textContent = n + (n === 1 ? ' entry' : ' entries');
    document.querySelector('.oc-empty').hidden = n > 0;
  };
  tools.addEventListener('change', showEvents);
  showEvents();

  /* ---------- Map: a region in the key lights up its places ---------- */
  const map = document.querySelector('.oc-map');
  document.querySelectorAll('.oc-plan figcaption [data-r]').forEach((a) => {
    const light = (on) => {
      map.classList.toggle('is-picking', on);
      map.querySelectorAll('[data-r]').forEach((d) => d.classList.toggle('is-on', on && d.dataset.r === a.dataset.r));
    };
    ['mouseenter', 'focus'].forEach((t) => a.addEventListener(t, () => light(true)));
    ['mouseleave', 'blur'].forEach((t) => a.addEventListener(t, () => light(false)));
  });
})();
