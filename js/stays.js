/* Stays: choose by place, kind, budget and needs, on stays.html and the kind and destination pages.
   stays.html?area=waterfront&type=hotels&budget=luxury&need=pool,spa#listings opens with those chosen.
   Dates and guests are not matched with real rooms. They are kept in this tab and filled in on the contact form. */
(() => {
  const q = new URLSearchParams(location.search), KEY = 'ctd-stay-trip';
  const read = () => { try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const day = (s) => { const d = /^\d{4}-\d\d-\d\d$/.test(s || '') ? new Date(s + 'T12:00') : 0; return d && !isNaN(d) ? d.toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' }) : ''; };
  let trip = read();
  if (['from', 'to', 'guests'].some((k) => q.has(k))) {
    trip = { from: day(q.get('from')) && q.get('from'), to: day(q.get('to')) && q.get('to'), guests: Math.min(30, parseInt(q.get('guests'), 10) || 0) };
    if (trip.to && trip.from && trip.to < trip.from) [trip.from, trip.to] = [trip.to, trip.from];
    trip.dates = [day(trip.from), day(trip.to)].filter(Boolean).join(' to ');
    trip.people = trip.guests > 0 ? `${trip.guests} ${trip.guests === 1 ? 'guest' : 'guests'}` : '';
    try { sessionStorage.setItem(KEY, JSON.stringify(trip)); } catch (e) { /* private window */ }
  }

  /* the search box in the heading */
  const form = document.querySelector('[data-search]');
  if (form) {
    const { from, to, guests, area, type } = form.elements, now = new Date(), today = new Date(now - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    const next = (s) => { const d = new Date(s + 'T12:00Z'); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); };
    from.min = today; to.min = next(today);
    if (trip.from >= today) from.value = trip.from;
    if (trip.to > today) to.value = trip.to;
    if (trip.guests) guests.value = trip.guests;
    [[area, 'area'], [type, 'type']].forEach(([f, k]) => { if ([...f.options].some((o) => o.value === q.get(k))) f.value = q.get(k); });
    from.addEventListener('change', () => { to.min = next(from.value || today); if (to.value && to.value < to.min) to.value = to.min; });
    // leave empty boxes out of the address
    form.addEventListener('submit', () => { const boxes = [...form.elements].filter((f) => f.name && !f.value); boxes.forEach((f) => { f.disabled = true; }); setTimeout(() => boxes.forEach((f) => { f.disabled = false; }), 500); });
  }

  const root = document.querySelector('[data-stays]');
  if (!root) return;
  const STEP = 12, $ = (s) => root.querySelector(s), picks = [...root.querySelectorAll('[data-pick]')], needs = [...root.querySelectorAll('[data-need]')], sort = $('[data-sort]');
  const grid = $('[data-grid]'), cards = [...grid.children], count = $('[data-count]'), clear = $('[data-clear]'), none = $('[data-none]'), moreWrap = $('[data-more-wrap]'), more = $('[data-show-more]');
  const all = count.textContent, on = (b) => b.getAttribute('aria-pressed') === 'true', set = (b, v) => b.setAttribute('aria-pressed', String(v));
  let limit = STEP;
  const test = { area: (c, v) => [c.dataset.area, c.dataset.dest, c.dataset.country].includes(v), type: (c, v) => c.dataset.type.split(' ').includes(v), budget: (c, v) => c.dataset.budget === v };

  function show() {
    const chosen = picks.filter((p) => p.value), want = needs.filter(on).map((b) => b.dataset.need);
    const order = sort.value === 'name' ? [...cards].sort((a, b) => a.dataset.name.replace(/^The /, '').localeCompare(b.dataset.name.replace(/^The /, ''))) : cards;
    if (order.some((c, i) => grid.children[i] !== c)) grid.append(...order);
    let n = 0;
    order.forEach((c) => { const ok = chosen.every((p) => test[p.dataset.pick](c, p.value)) && want.every((w) => c.dataset.needs.split(' ').includes(w)); n += ok; c.hidden = !ok || n > limit; });
    const any = chosen.length || want.length;
    count.textContent = any ? `${n} ${n === 1 ? 'place' : 'places'} for you` : all;
    clear.hidden = !any; none.hidden = n > 0; moreWrap.hidden = n <= limit;
    more.textContent = `Show ${Math.min(STEP, n - limit)} more`;
    const url = new URL(location);
    ['area', 'type', 'budget'].forEach((k) => { const p = picks.find((x) => x.dataset.pick === k); if (p && p.value) url.searchParams.set(k, p.value); else if (p) url.searchParams.delete(k); });
    if (want.length) url.searchParams.set('need', want.join(',')); else url.searchParams.delete('need');
    if (url.href !== location.href) try { history.replaceState(history.state, '', url); } catch (e) { /* opened as a file */ }
  }
  const change = () => { limit = STEP; show(); };
  picks.forEach((p) => p.addEventListener('change', change));
  sort.addEventListener('change', change);
  needs.forEach((b) => b.addEventListener('click', () => { set(b, !on(b)); change(); }));
  clear.addEventListener('click', () => { picks.forEach((p) => { p.value = ''; }); needs.forEach((b) => set(b, false)); change(); (picks[0] || sort).focus({ preventScroll: true }); });
  more.addEventListener('click', () => { const old = limit; limit += STEP; show(); const first = [...grid.children].filter((c) => !c.hidden)[old]; if (first) first.querySelector('h3 a').focus({ preventScroll: true }); });

  // older links used the names of the areas and other words for the budget
  const OLD = { 'city bowl': 'city', gardens: 'city', 'bo-kaap': 'city', 'v&a waterfront': 'waterfront', 'sea point': 'seapoint', 'camps bay': 'campsbay', 'bantry bay': 'campsbay', constantia: 'south', observatory: 'south', budget: 'value', mid: 'comfort', upper: 'comfort' };
  picks.forEach((p) => { let v = (q.get(p.dataset.pick) || '').toLowerCase(); v = OLD[v] || v; if ([...p.options].some((o) => o.value === v)) p.value = v; });
  const asked = (q.get('need') || '').split(',');
  needs.forEach((b) => set(b, asked.includes(b.dataset.need)));
  $('[data-tools]').hidden = false;
  const note = $('[data-trip]'), said = [trip.dates, trip.people].filter(Boolean).join(', ');
  if (said) { note.textContent = `Your trip: ${said}. We will add this when you ask about a place.`; note.hidden = false; }
  show();
  // the list just got shorter, so go back to the part the link asked for
  if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t && !t.hidden) t.scrollIntoView(); }
})();
