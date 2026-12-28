// Beyond the Cape: search, filters, map and list
(() => {
  const $ = (id) => document.getElementById(id);
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const go = (el) => el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });

  const map = $('bcMap'), tip = $('bcTip'), input = $('bcf'), country = $('bcCountry'), exp = $('bcExp'), trip = $('bcTrip');
  const clearBtn = $('bcClear'), none = $('bcNone'), list = $('bcList'), chosen = $('bcChosen');
  const kinds = [...document.querySelectorAll('#bcKinds button')], cards = [...document.querySelectorAll('[data-experience]')];
  const pins = [...map.querySelectorAll('.m-pin')];
  const rows = [...list.children].map((li, i) => ({ li, pin: pins[i], c: li.dataset.c, g: li.dataset.g.split(' '), x: li.dataset.x.split(' '), text: ' ' + norm(li.textContent + ' ' + li.dataset.k) }));
  let kind = '';

  const apply = () => {
    // match the start of a word; "elephants" also finds "elephant"
    const words = norm(input.value).split(' ').filter(Boolean).map((w) => ' ' + (w.length > 3 ? w.replace(/s$/, '') : w));
    const way = trip.value && trip.selectedOptions[0], stops = way ? way.dataset.a.split(' ') : null;
    let shown = 0;
    rows.forEach((r, i) => {
      const ok = (!country.value || r.c === country.value) && (!exp.value || r.x.includes(exp.value)) && (!kind || r.g.includes(kind)) && (!stops || stops.includes(String(i))) && words.every((w) => r.text.includes(w));
      r.li.hidden = !ok;
      r.pin.classList.toggle('is-off', !ok);
      if (ok) { r.pin.removeAttribute('tabindex'); shown += 1; } else r.pin.setAttribute('tabindex', '-1');
    });
    const on = Boolean(words.length || country.value || exp.value || kind || way);
    clearBtn.hidden = !on;
    none.hidden = shown > 0;
    list.hidden = shown === 0;
    list.scrollTop = 0;
    $('bcCount').textContent = on ? 'Showing ' + shown + ' of ' + rows.length + ' places' : rows.length + ' places';
    kinds.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.g === kind)));
    cards.forEach((c) => { if (c.dataset.experience === exp.value) c.setAttribute('aria-current', 'true'); else c.removeAttribute('aria-current'); });
    map.querySelectorAll('.m-land').forEach((l) => l.classList.toggle('is-on', l.dataset.c === country.value));
    map.querySelectorAll('.m-trip').forEach((t) => t.classList.toggle('is-on', t.dataset.j === trip.value));
    chosen.hidden = !way;
    if (way) {
      chosen.textContent = 'The line shows the suggested route. ';
      const a = document.createElement('a');
      a.href = way.dataset.u;
      a.textContent = 'See every stop on ' + way.textContent;
      chosen.append(a);
    }
    return shown;
  };
  const clear = () => { input.value = ''; country.value = ''; exp.value = ''; trip.value = ''; kind = ''; apply(); };
  input.addEventListener('input', apply);
  [country, exp].forEach((s) => s.addEventListener('change', apply));
  // a journey stands on its own, so the other choices are cleared
  trip.addEventListener('change', () => { const v = trip.value; clear(); trip.value = v; apply(); });
  kinds.forEach((b) => b.addEventListener('click', () => { kind = b.dataset.g; apply(); }));
  $('bcFilter').addEventListener('submit', (e) => e.preventDefault());
  clearBtn.addEventListener('click', () => { clear(); input.focus(); });
  none.querySelector('button').addEventListener('click', () => { clear(); input.focus(); });
  map.querySelectorAll('.m-land').forEach((l) => l.addEventListener('click', () => { trip.value = ''; country.value = country.value === l.dataset.c ? '' : l.dataset.c; apply(); }));
  const showExp = (k) => { clear(); exp.value = k; apply(); go($('map')); };
  cards.forEach((c) => c.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    showExp(c.dataset.experience);
    history.replaceState(null, '', c.getAttribute('href'));
    exp.focus({ preventScroll: true });
  }));

  /* ---------- A place lights up on the map and in the list ---------- */
  const light = (i, on, scroll) => {
    const { li, pin } = rows[i];
    li.classList.toggle('is-lit', on);
    pin.classList.toggle('is-lit', on);
    tip.toggleAttribute('hidden', !on);
    if (!on) return;
    const text = tip.querySelector('text'), box = tip.querySelector('rect'), dot = pin.querySelector('.m-dot');
    text.textContent = li.querySelector('b').textContent;
    const w = text.getComputedTextLength() + 26, full = map.viewBox.baseVal.width, x = Number(dot.getAttribute('cx')), y = Number(dot.getAttribute('cy'));
    box.setAttribute('width', w);
    box.setAttribute('x', -w / 2);
    tip.setAttribute('transform', 'translate(' + Math.min(full - w / 2 - 6, Math.max(w / 2 + 6, x)) + ' ' + (y < 60 ? y + 20 : y - 52) + ')');
    if (scroll) list.scrollTop = li.offsetTop - list.offsetTop - 60;
  };
  rows.forEach((r, i) => {
    r.pin.addEventListener('mouseenter', () => light(i, true, true));
    r.pin.addEventListener('mouseleave', () => light(i, false));
    r.pin.addEventListener('focus', () => light(i, true, true));
    r.pin.addEventListener('blur', () => light(i, false));
    r.li.addEventListener('mouseenter', () => light(i, true));
    r.li.addEventListener('mouseleave', () => light(i, false));
    r.li.addEventListener('focusin', () => light(i, true));
    r.li.addEventListener('focusout', () => light(i, false));
  });

  /* ---------- Search in the heading: a place opens, an experience or any other word filters the map ---------- */
  $('bcSearch').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = norm($('bcq').value);
    if (!q) { $('bcq').focus(); return; }
    const land = [...document.querySelectorAll('.bc-lands h3 a')].find((a) => norm(a.textContent) === q);
    const place = [...list.querySelectorAll('a')].find((a) => norm(a.querySelector('b').textContent) === q);
    if (land || place) { location.href = (land || place).href; return; }
    const kindOf = [...exp.options].find((o) => o.value && norm(o.textContent) === q);
    if (kindOf) { showExp(kindOf.value); return; }
    clear();
    input.value = $('bcq').value.trim();
    apply();
    go($('map'));
    input.focus({ preventScroll: true });
  });

  // links such as ?experience=safaris#map or ?country=na#map
  const read = () => {
    const from = new URLSearchParams(location.search);
    const pick = (el, v) => { if ([...el.options].some((o) => o.value === v)) el.value = v; };
    pick(country, from.get('country') || '');
    pick(exp, from.get('experience') || '');
    pick(trip, from.get('journey') || '');
    input.value = (from.get('q') || '').slice(0, 60);
    apply();
  };
  read();
  window.addEventListener('hashchange', () => {
    const el = location.hash.length > 1 && $(decodeURIComponent(location.hash.slice(1)));
    if (el && list.contains(el) && el.hidden) { clear(); el.scrollIntoView(); }
  });
})();
