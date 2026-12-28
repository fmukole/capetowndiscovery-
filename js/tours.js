/* Tours: the travel picker on tours.html, and the same choice as buttons on each group page.
   tours.html?by=boat opens with boats chosen. */
(() => {
  const press = (list, on) => list.forEach((b) => b.setAttribute('aria-pressed', String(b === on)));
  const words = (s) => (s || '').split(' ').filter(Boolean);
  const wanted = new URLSearchParams(location.search).get('by') || '';

  /* ---------- main page ---------- */
  const pick = document.querySelector('[data-picker]');
  if (pick) {
    const rows = [...pick.querySelectorAll('.tr-list li')], ways = [...pick.querySelectorAll('[data-way]')], where = [...pick.querySelectorAll('[data-where]')];

    // old links such as tours.html#robben-island-tour go to the page that now has the tour
    const old = rows.find((r) => '#' + r.dataset.id === location.hash);
    if (old) { location.replace(old.querySelector('a').href); return; }
    if (location.hash === '#tour-list' || location.hash === '#listings') { location.replace(location.search.includes('dist=') ? 'tours/outside-cape-town.html' : 'tours.html#how'); return; }

    const count = pick.querySelector('[data-count]'), none = pick.querySelector('[data-none]'), clear = pick.querySelector('[data-clear]'), all = count.textContent;
    let way = '', group = '';
    const show = () => {
      let n = 0;
      rows.forEach((r) => {
        const part = words(r.dataset.part).includes(way), ok = (!way || part || words(r.dataset.ask).includes(way)) && (!group || r.dataset.group === group);
        r.hidden = !ok;
        n += ok;
        const tag = r.querySelector('[data-tag]');
        tag.hidden = !way;
        tag.textContent = part ? 'Part of the tour' : 'You can ask for it';
        tag.classList.toggle('is-part', part);
      });
      const b = ways.find((x) => x.dataset.way === way), name = b && b.querySelector('b').textContent;
      count.textContent = way || group ? `${name ? name + ': ' : ''}${n} ${n === 1 ? 'tour' : 'tours'}` : all;
      none.hidden = n > 0;
      clear.hidden = !(way || group);
      press(ways, b);
      press(where, where.find((x) => x.dataset.where === group));
    };
    ways.forEach((b) => b.addEventListener('click', () => {
      way = way === b.dataset.way ? '' : b.dataset.way;
      show();
      const bar = pick.querySelector('#results');
      if (way && bar.getBoundingClientRect().top > innerHeight * .7) bar.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }));
    where.forEach((b) => b.addEventListener('click', () => { group = b.dataset.where; show(); }));
    clear.addEventListener('click', () => { way = group = ''; show(); ways[0].focus({ preventScroll: true }); });
    if (ways.some((b) => b.dataset.way === wanted)) { way = wanted; show(); }
  }

  /* ---------- group pages ---------- */
  const page = document.querySelector('[data-group-page]');
  if (page) {
    const btns = [...page.querySelectorAll('[data-way]')], cards = [...page.querySelectorAll('.listing-card')], count = page.querySelector('[data-count]'), noun = page.querySelector('[data-cards]').dataset.noun;
    const show = (b) => {
      const way = b.dataset.way;
      let n = 0;
      cards.forEach((c) => { c.hidden = way && !words(c.dataset.ways).includes(way); n += !c.hidden; });
      press(btns, b);
      count.textContent = `Showing ${n} of ${cards.length} ${noun}`;
    };
    btns.forEach((b) => b.addEventListener('click', () => show(b)));
    const first = btns.find((b) => b.dataset.way && b.dataset.way === wanted);
    if (first) show(first);
  }
})();
