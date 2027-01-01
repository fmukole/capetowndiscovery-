// Nav: transparent over the photo hero, solid navy once the page scrolls
const nav = document.querySelector('.nav');
const hasHero = document.querySelector('.hero');
let menuOpen = false;
const updateNav = () => {
  if (!nav) return;
  nav.classList.toggle('is-solid', !hasHero || menuOpen || window.scrollY > 40);
};
window.addEventListener('scroll', updateNav, { passive: true });
updateNav();

// Mobile nav toggle
const toggle = document.querySelector('.nav-toggle');
const links = document.querySelector('.nav-links');
if (toggle && links) {
  toggle.addEventListener('click', () => {
    menuOpen = !menuOpen;
    updateNav();
    nav.classList.toggle('is-menu', menuOpen);
    links.style.top = nav.offsetHeight + 'px';
    toggle.setAttribute('aria-expanded', String(menuOpen));
    toggle.setAttribute('aria-label', menuOpen ? 'Close menu' : 'Open menu');
  });
}

/* ---------- Slider (hotel groups on Stays) ---------- */
document.querySelectorAll('[data-slider]').forEach((slider) => {
  const track = slider.querySelector('[data-track]');
  const prev  = slider.querySelector('[data-prev]');
  const next  = slider.querySelector('[data-next]');
  const dots  = slider.querySelector('[data-dots]');
  const cards = Array.from(track.children);
  if (!cards.length) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // How many cards fit at once, so paging matches what's visible
  const perView = () => {
    const cw = cards[0].getBoundingClientRect().width + 24;
    return Math.max(1, Math.round(track.clientWidth / cw));
  };
  const pageCount = () => Math.max(1, cards.length - perView() + 1);

  // Build dots
  const renderDots = () => {
    dots.innerHTML = '';
    for (let i = 0; i < pageCount(); i++) {
      const b = document.createElement('button');
      b.className = 'slider-dot';
      b.setAttribute('aria-label', `Go to card ${i + 1}`);
      b.addEventListener('click', () => goTo(i));
      dots.appendChild(b);
    }
  };

  const currentIndex = () => {
    const cw = cards[0].getBoundingClientRect().width + 24;
    return Math.round(track.scrollLeft / cw);
  };

  const goTo = (i) => {
    const cw = cards[0].getBoundingClientRect().width + 24;
    const max = pageCount() - 1;
    const target = Math.min(Math.max(i, 0), max);
    track.scrollTo({ left: target * cw, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  const sync = () => {
    const i = currentIndex();
    const max = pageCount() - 1;
    dots.querySelectorAll('.slider-dot').forEach((d, di) => {
      d.classList.toggle('is-active', di === i);
    });
    prev.disabled = i <= 0;
    next.disabled = i >= max;
  };

  prev.addEventListener('click', () => goTo(currentIndex() - 1));
  next.addEventListener('click', () => goTo(currentIndex() + 1));
  track.addEventListener('scroll', () => window.requestAnimationFrame(sync));
  window.addEventListener('resize', () => { renderDots(); sync(); });

  // Keyboard support
  slider.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft')  { goTo(currentIndex() - 1); }
    if (e.key === 'ArrowRight') { goTo(currentIndex() + 1); }
  });

  renderDots();
  sync();

  // Gentle auto-advance, left to right; pauses on hover/focus/touch
  if (!reduceMotion) {
    let timer = null;
    const start = () => {
      stop();
      timer = setInterval(() => {
        const max = pageCount() - 1;
        goTo(currentIndex() >= max ? 0 : currentIndex() + 1);
      }, 5000);
    };
    const stop = () => { if (timer) clearInterval(timer); timer = null; };
    slider.addEventListener('mouseenter', stop);
    slider.addEventListener('mouseleave', start);
    slider.addEventListener('focusin', stop);
    slider.addEventListener('focusout', start);
    slider.addEventListener('touchstart', stop, { passive: true });
    start();
  }
});

/* ---------- Details panel on Stays, Tours and Township Tours ----------
   Built from the card itself plus its hidden .more-info block.
   Each card has an id, so tours/around-cape-town.html#robben-island-tour opens that tour. */
(() => {
  const buttons = Array.from(document.querySelectorAll('[data-more]'));
  if (!buttons.length) return;
  const box = document.createElement('dialog');
  box.className = 'more-box';
  box.setAttribute('aria-labelledby', 'moreTitle');
  document.body.appendChild(box);

  const cardOf = (btn) => btn.closest('article[id]');
  // the button of the card named in the address; a section such as #listings is not a card
  const linkedButton = () => buttons.find((btn) => '#' + cardOf(btn).id === location.hash);
  const show = (btn) => {
    const card = cardOf(btn);
    const text = (sel) => { const el = card.querySelector(sel); return el ? el.textContent.trim() : ''; };
    const make = (tag, cls, content) => { const el = document.createElement(tag); if (cls) el.className = cls; if (content) el.textContent = content; return el; };

    const close = make('button', 'more-close', '×');
    close.type = 'button';
    close.setAttribute('aria-label', 'Close details');
    close.addEventListener('click', () => box.close());

    const body = make('div', 'more-body');
    const title = make('h2', '', text('h3'));
    title.id = 'moreTitle';
    body.append(title, make('p', 'more-loc', text('.listing-loc')), make('p', 'more-desc', text('.listing-desc')));
    const amenities = card.querySelector('.amenities');
    if (amenities) body.append(amenities.cloneNode(true));
    const info = card.querySelector('.more-info').cloneNode(true);
    info.hidden = false;
    body.append(info);
    const ask = make('a', 'btn btn-primary more-ask', btn.dataset.askLabel);
    ask.href = btn.dataset.ask;
    // ways of travelling ticked on a tour go along with the enquiry
    const travel = () => {
      const on = Array.from(info.querySelectorAll('[data-travel]:checked')).map((i) => i.dataset.travel);
      ask.href = on.length ? btn.dataset.ask.replace('#', '&travel=' + encodeURIComponent(on.join(', ')) + '#') : btn.dataset.ask;
    };
    info.addEventListener('change', travel);
    travel();
    body.append(ask);

    const photo = card.querySelector('.listing-photo');
    box.replaceChildren(close);
    if (photo) {
      const copy = photo.cloneNode(true);
      copy.querySelectorAll('.listing-badge').forEach((b) => b.remove());
      box.append(copy);
    }
    box.append(body);
    if (!box.open) box.showModal();
    box.scrollTop = 0;
    if (location.hash !== '#' + card.id) history.replaceState(null, '', '#' + card.id);
  };

  buttons.forEach((btn) => btn.addEventListener('click', () => show(btn)));
  box.addEventListener('click', (e) => {
    if (e.target === box) { box.close(); return; }
    const link = e.target.closest('a');
    if (link && link.getAttribute('href').startsWith('#')) box.close();
  });
  box.addEventListener('close', () => {
    if (linkedButton()) history.replaceState(null, '', location.pathname + location.search);
  });
  const fromLink = () => {
    const btn = linkedButton();
    if (btn) show(btn);
  };
  window.addEventListener('hashchange', fromLink);
  fromLink();
})();

/* ---------- YouTube facade: only loads on click ---------- */
document.querySelectorAll('.video-embed[data-yt]').forEach((box) => {
  const id = box.dataset.yt;
  if (!id) return;
  const ph = box.querySelector('.video-placeholder');
  if (ph) ph.querySelector('.video-pending').textContent = 'Play video';
  box.style.cursor = 'pointer';
  box.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
    f.allow = 'accelerometer; autoplay; encrypted-media; picture-in-picture';
    f.allowFullscreen = true;
    f.title = 'YouTube video';
    box.innerHTML = '';
    box.appendChild(f);
  }, { once: true });
});

/* ---------- FAQ accordion ---------- */
document.querySelectorAll('.faq-q').forEach((btn) => {
  btn.addEventListener('click', () => {
    const a = btn.nextElementSibling;
    const open = a.hasAttribute('hidden');
    if (open) a.removeAttribute('hidden'); else a.setAttribute('hidden','');
    btn.setAttribute('aria-expanded', String(open));
  });
});

/* ---------- Contact form: writes the message in the visitor's own email or WhatsApp, until the form has an inbox of its own ---------- */
const cf = document.getElementById('contactForm');
if (cf) {
  // contact.html?about=tour&item=Robben%20Island%20Tour fills in what the visitor was looking at
  const from = new URLSearchParams(location.search);
  const topics = { stay: 'Accommodation', tour: 'Tours & experiences', township: 'Township tours', trip: 'A whole trip', group: 'Group or corporate' };
  if (topics[from.get('about')]) cf.elements.about.value = topics[from.get('about')];
  // contact.html?interest=weddings (the home page cards) chooses "What brings you to Cape Town?". The heading and hint follow the choice.
  const interest = cf.elements.interest, title = cf.querySelector('[data-form-title]'), hint = cf.querySelector('[data-form-hint]'), usual = title.textContent;
  const show = () => {
    const pick = interest.selectedOptions[0].dataset;
    title.textContent = pick.title || usual;
    hint.textContent = pick.hint || '';
    hint.hidden = !pick.hint;
  };
  const asked = [...interest.options].find((o) => o.dataset.interest && o.dataset.interest === from.get('interest'));
  if (asked) { asked.selected = true; cf.elements.about.value = 'A special kind of visit'; }
  interest.addEventListener('change', show);
  show();
  if (from.get('item')) document.getElementById('c-item').value = from.get('item').slice(0, 120);
  if (from.get('travel')) document.getElementById('c-travel').value = from.get('travel').slice(0, 120);
  // dates and guests from the search box on the Stays pages
  try {
    const trip = from.get('about') === 'stay' && JSON.parse(sessionStorage.getItem('ctd-stay-trip'));
    if (trip) [['c-dates', trip.dates], ['c-people', trip.people]].forEach(([id, value]) => { const field = document.getElementById(id); if (value && !field.value) field.value = String(value).slice(0, 80); });
  } catch (e) { /* no dates to bring over */ }
  // a plan sent from the Trip Planner; used once, and never over something already typed
  try {
    const plan = from.get('about') === 'trip' && JSON.parse(sessionStorage.getItem('ctd-trip-plan'));
    if (plan) {
      sessionStorage.removeItem('ctd-trip-plan');
      [['c-msg', plan.text], ['c-dates', plan.dates], ['c-people', plan.people]].forEach(([id, value]) => {
        const field = document.getElementById(id);
        if (value && !field.value) field.value = String(value);
      });
      document.getElementById('c-msg').rows = 12;
    }
  } catch (e) { /* no plan to bring over */ }

  cf.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = cf.elements, say = cf.querySelector('[data-status]'), copy = cf.querySelector('[data-copy-message]');
    const lines = [['Name', f.name.value], ['Email', f.email.value], ['Travel dates', f.dates.value], ['Travellers', f.people.value], ['What brings you to Cape Town', f.interest.value], ['About', f.about.value], ['In mind', f.namedItem('item').value], ['How to travel', f.travel.value]].filter(([, v]) => v.trim()).map(([k, v]) => k + ': ' + v.trim());
    const text = lines.join('\n') + (f.message.value.trim() ? '\n\n' + f.message.value.trim() : ''), side = document.querySelector('.contact-side');
    const put = async () => { try { await navigator.clipboard.writeText(text); return true; } catch (err) { return false; } };
    copy.hidden = false;
    copy.onclick = async () => { say.textContent = await put() ? 'Your message is copied. You can paste it into any email or chat.' : 'We could not copy it. Please select the text yourself.'; };
    if (e.submitter && e.submitter.value === 'whatsapp') {
      window.open(side.querySelector('a[href^="https://wa.me/"]').href + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
      say.textContent = 'WhatsApp is opening with your message. Press send there to reach us.';
      return;
    }
    const to = side.querySelector('a[href^="mailto:"]'), start = to.href + '?subject=' + encodeURIComponent('Enquiry: ' + (f.namedItem('item').value.trim() || f.interest.value || f.about.value)) + '&body=';
    let href = start + encodeURIComponent(text.replace(/\n/g, '\r\n')), long = href.length > 1900; // email programs cut off longer addresses
    if (long) { const copied = await put(); href = start + encodeURIComponent(copied ? 'Please paste your message here (it is already copied).' : lines.join('\r\n').slice(0, 500)); }
    location.href = href;
    say.textContent = (long ? 'Your email is opening. Your message is long, so paste it in, then press send.' : 'Your email is opening with your message. Press send there to reach us.') + ' If nothing opens, copy your message and send it to ' + to.textContent.trim() + '.';
  });
}

/* ---------- Site search window. The results come from js/search.js, loaded only when somebody searches ---------- */
(() => {
  const opener = document.querySelector('.nav-search');
  if (!opener || !window.HTMLDialogElement) return; // without this the icon is a plain link to search.html
  const root = document.querySelector('script[src$="js/main.js"]').getAttribute('src').replace('js/main.js', '');
  const lens = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>';
  const script = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = root + src; s.onload = ok; s.onerror = () => { s.remove(); no(); }; document.head.appendChild(s); });
  let loading;
  const load = () => window.ctdSearch ? Promise.resolve() : (loading = loading || script('js/search-index.js').then(() => script('js/search.js')).catch((e) => { loading = null; throw e; }));
  let box, input, out, count, clear, from, wait;
  const make = () => {
    box = document.createElement('dialog');
    box.className = 'fd';
    box.setAttribute('aria-labelledby', 'fdTitle');
    box.innerHTML = `<div class="fd-in"><div class="fd-top"><h2 id="fdTitle">What are you looking for?</h2><button type="button" class="fd-close" aria-label="Close search">✕</button></div>
      <p class="fd-lead">Discover destinations, attractions, experiences and useful travel information across Cape Town and Southern Africa.</p>
      <form class="fd-form" action="${root}search.html" method="get" role="search">${lens}<input type="search" name="q" aria-label="Search the site" placeholder="Search destinations, attractions, tours, stays..." autocomplete="off" enterkeyhint="search"><button type="button" class="fd-clear" hidden>Clear</button><button type="submit" class="btn btn-primary">Search</button></form>
      <p class="fd-count" role="status"></p><div class="fd-out"></div></div>`;
    document.body.appendChild(box);
    input = box.querySelector('input'); out = box.querySelector('.fd-out'); count = box.querySelector('.fd-count'); clear = box.querySelector('.fd-clear');
    input.addEventListener('input', () => { clear.hidden = !input.value; clearTimeout(wait); wait = setTimeout(draw, 150); });
    clear.addEventListener('click', () => { input.value = ''; clear.hidden = true; draw(); input.focus(); });
    box.querySelector('form').addEventListener('submit', (e) => { if (!input.value.trim()) { e.preventDefault(); input.focus(); } });
    box.querySelector('.fd-close').addEventListener('click', close);
    box.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
    let down; // a press that starts inside and ends outside, such as selecting text, must not close it
    box.addEventListener('pointerdown', (e) => { down = e.target; });
    box.addEventListener('click', (e) => {
      if (e.target === box && down === box) return close();
      const t = e.target.closest('[data-try]');
      if (t) { input.value = t.dataset.try; clear.hidden = false; draw(); input.focus(); }
      else if (e.target.closest('a')) box.close();
    });
    box.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      const stops = [input, ...out.querySelectorAll('a:not(h3 a)')], i = stops.indexOf(document.activeElement);
      const next = stops[i + (e.key === 'ArrowDown' ? 1 : -1)];
      if (i > -1 && next) { e.preventDefault(); next.focus(); }
    });
    box.addEventListener('close', () => { box.classList.remove('is-closing'); if (from) from.focus({ preventScroll: true }); });
  };
  const close = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return box.close();
    box.classList.add('is-closing');
    setTimeout(() => { if (box.open) box.close(); }, 160);
  };
  const draw = () => load().then(() => {
    const S = window.ctdSearch, q = input.value.trim();
    if (!q) { count.innerHTML = ''; out.innerHTML = S.tries(); return; }
    const r = S.run(q), all = `${root}search.html?q=${encodeURIComponent(q)}`;
    count.innerHTML = r.hits.length ? S.note(r, q) + S.count(r.hits.length) : '';
    out.innerHTML = !r.hits.length ? S.nothing() : S.grouped(r.hits).map(([c, list]) => `<section class="fd-group"><h3>${S.esc(c)}${list.length > 3 ? `<a href="${S.esc(all)}&category=${encodeURIComponent(c)}">See all ${list.length}<span class="sr-only"> in ${S.esc(c)}</span></a>` : ''}</h3><ul class="fd-list">${list.slice(0, 3).map((x) => S.card(x, 'span')).join('')}</ul></section>`).join('') + `<p class="fd-all"><a class="btn btn-primary" href="${S.esc(all)}">See all ${S.count(r.hits.length)}</a></p>`;
    box.scrollTop = 0;
  }).catch(() => { count.textContent = 'Search did not load. Press Search to try again.'; });
  const open = (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    if (!box) make();
    from = e.currentTarget.offsetParent ? e.currentTarget : opener;
    input.value = ''; clear.hidden = true; box.showModal(); input.focus(); draw();
  };
  document.querySelectorAll('.nav-search, .nav-find a').forEach((a) => { a.setAttribute('aria-haspopup', 'dialog'); a.addEventListener('click', open); });
  opener.addEventListener('pointerenter', () => load().catch(() => {}), { once: true });
})();

/* ---------- Dropdowns in the main menu: hover or arrow on desktop, arrow on mobile ---------- */
const dropItems = Array.from(document.querySelectorAll('.has-drop'));
dropItems.forEach((item) => {
  const button = item.querySelector('.drop-btn');
  const panel = item.querySelector('.drop');
  const mobile = window.matchMedia('(max-width: 1120px)');
  let timer;
  let pinned = false; // opened by click or keyboard, so moving the pointer away keeps it

  const setOpen = (open) => {
    clearTimeout(timer);
    if (!open) pinned = false;
    if (open) dropItems.forEach((other) => { if (other !== item) other.dispatchEvent(new Event('drop:close')); });
    item.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', String(open));
  };
  item.addEventListener('drop:close', () => setOpen(false));

  button.addEventListener('click', () => {
    if (item.classList.contains('is-open') && (pinned || mobile.matches)) { setOpen(false); return; }
    setOpen(true);
    pinned = true;
  });
  item.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse' && !mobile.matches) setOpen(true);
  });
  item.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'mouse' || mobile.matches || pinned) return;
    clearTimeout(timer);
    timer = setTimeout(() => setOpen(false), 180);
  });
  item.addEventListener('focusout', (e) => {
    if (!mobile.matches && e.relatedTarget && !item.contains(e.relatedTarget)) setOpen(false);
  });
  button.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown') return;
    e.preventDefault();
    setOpen(true);
    pinned = true;
    setTimeout(() => panel.querySelector('a').focus(), 30);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !item.classList.contains('is-open')) return;
    const inside = item.contains(document.activeElement);
    setOpen(false);
    if (inside) button.focus();
  });
  document.addEventListener('click', (e) => { if (!item.contains(e.target)) setOpen(false); });
  // Beyond the Cape on phones: one country open at a time
  panel.querySelectorAll('.bm-open').forEach((b) => b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') !== 'true';
    panel.querySelectorAll('.bm-open').forEach((x) => {
      const on = x === b && open;
      x.setAttribute('aria-expanded', String(on));
      x.parentElement.classList.toggle('is-open', on);
    });
  }));
  // a link to a section of the current page does not reload, so close the menus by hand
  panel.addEventListener('click', (e) => {
    if (!e.target.closest('a')) return;
    setOpen(false);
    if (mobile.matches && menuOpen) toggle.click();
  });
  mobile.addEventListener('change', () => {
    setOpen(false);
    if (mobile.matches || !links) return;
    links.removeAttribute('style');
    nav.classList.remove('is-menu');
    menuOpen = false;
    updateNav();
  });
});

/* ---------- Approved businesses, above the invitation on each page. The list holds nothing but approved ones ---------- */
(() => {
  const spots = [...document.querySelectorAll('[data-providers]')]; if (!spots.length) return;
  const root = document.querySelector('script[src$="js/main.js"]').getAttribute('src').replace('js/main.js', '');
  const add = (parent, tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; parent.append(e); return e; };
  const ask = { accommodation: 'stay', tours: 'tour' }, paid = { featured: 'Featured partner', premium: 'Featured partner', sponsored: 'Sponsored' };
  const draw = (all) => spots.forEach((spot) => {
    const { category, place, kind } = spot.dataset, list = all.filter((b) => (!category || b.categories.includes(category)) && (!place || place.split(',').some((p) => b.places.includes(p))) && (!kind || kind.split('|').includes(b.kind)));
    if (!list.length) return;
    add(spot, 'h2', 'Businesses you can ask about'); const ul = add(spot, 'ul');
    list.forEach((b) => {
      const li = add(ul, 'li', '', 'pv-card');
      if (b.photos[0]) { const img = add(li, 'img'); img.src = root + b.photos[0]; img.alt = 'Photo from ' + b.name; img.loading = 'lazy'; img.width = 600; img.height = 400; }
      const box = add(li, 'div'); if (paid[b.listing] || b.featured) add(box, 'p', paid[b.listing] || 'Featured partner', 'pv-paid');
      add(box, 'h3', b.name); add(box, 'p', [b.city, b.country].filter(Boolean).join(', ')); add(box, 'p', b.description.length > 220 ? b.description.slice(0, 217).trim() + '…' : b.description, 'pv-what');
      if (b.services.length) add(box, 'p', b.services.slice(0, 5).join(' · '));
      const go = add(box, 'p', '', 'pv-go'); add(go, 'a', 'Ask about this business').href = root + 'contact.html?about=' + (ask[b.categories[0]] || 'trip') + '&item=' + encodeURIComponent(b.name) + '#contactForm';
      if (/^https?:\/\//.test(b.website)) { const w = add(go, 'a', 'Website'); w.href = b.website; w.target = '_blank'; w.rel = paid[b.listing] ? 'noopener sponsored' : 'noopener nofollow'; w.setAttribute('aria-label', 'Website of ' + b.name); }
    });
    spot.hidden = false; document.querySelectorAll('[data-no-providers]').forEach((e) => { e.hidden = true; });
  });
  fetch(root + 'data/providers.json').then((r) => r.ok ? r.json() : []).then(draw).catch(() => {});
})();

/* ---------- Hero carousels: arrows, side cards and swipe ---------- */
document.querySelectorAll('[data-deck]').forEach((deck) => {
  const cards = Array.from(deck.querySelectorAll('.deck-card'));
  const status = deck.querySelector('[data-deck-status]');
  const n = cards.length;
  let current = 0;
  let startX = null;
  const show = (i) => {
    current = (i + n) % n;
    cards.forEach((card, k) => {
      let pos = (k - current + n) % n;
      if (pos > n / 2) pos -= n;
      card.dataset.pos = pos;
      card.querySelector('a').tabIndex = pos ? -1 : 0;
      card.setAttribute('aria-hidden', String(pos !== 0));
    });
    status.textContent = (current + 1) + ' / ' + n;
  };
  deck.querySelector('[data-deck-prev]').addEventListener('click', () => show(current - 1));
  deck.querySelector('[data-deck-next]').addEventListener('click', () => show(current + 1));
  cards.forEach((card, k) => card.addEventListener('click', (e) => {
    if (k !== current) { e.preventDefault(); show(k); }
  }));
  deck.addEventListener('pointerdown', (e) => { startX = e.clientX; });
  deck.addEventListener('pointerup', (e) => {
    if (startX !== null && Math.abs(e.clientX - startX) > 50) show(current + (e.clientX < startX ? 1 : -1));
    startX = null;
  });
  show(0);
});

/* Share blocks: copy the address of this page */
document.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
  const link = document.querySelector('link[rel="canonical"]'), address = link ? link.href : location.href;
  let ok = true;
  try { await navigator.clipboard.writeText(address); } catch (e) {
    const t = document.createElement('textarea'); t.value = address; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select();
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; } t.remove(); b.focus();
  }
  let say = document.getElementById('copied');
  if (!say) { say = document.createElement('p'); say.id = 'copied'; say.setAttribute('role', 'status'); say.className = 'sb-say'; document.body.append(say); }
  say.textContent = ok ? 'Link copied' : 'Could not copy. Please copy the address at the top of your browser.';
  b.classList.toggle('is-copied', ok); say.classList.add('is-on');
  setTimeout(() => { b.classList.remove('is-copied'); say.classList.remove('is-on'); say.textContent = ''; }, 2500);
}));

/* ---------- Analytics: Google Analytics, only after the visitor allows it. The ID comes from .claude/finish/settings.json ---------- */
const gaHolder = document.querySelector('[data-ga]');
if (gaHolder) {
  const id = gaHolder.dataset.ga, KEY = 'ctd-cookies';
  const read = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  let on = false;
  const track = (name, data) => { if (on) window.gtag('event', name, data); };
  const start = () => {
    on = true;
    window['ga-disable-' + id] = false;
    if (window.gtag) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    // the part after # stays private: the Trip Planner keeps a visitor's answers there
    window.gtag('config', id, { page_location: location.origin + location.pathname + location.search });
    const s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.append(s);
  };
  const ask = () => {
    if (document.querySelector('.ck')) return;
    const box = document.createElement('div');
    box.className = 'ck'; box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'Cookie choice');
    box.innerHTML = '<p>May we use Google Analytics cookies to see which pages help visitors?</p><button type="button" class="btn btn-primary" data-yes>Allow</button><button type="button" class="btn btn-outline-dark" data-no>No thanks</button>';
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const yes = b.hasAttribute('data-yes');
      try { localStorage.setItem(KEY, yes ? 'yes' : 'no'); } catch (err) { /* asked again next time */ }
      if (yes) start(); else { on = false; window['ga-disable-' + id] = true; }
      box.remove();
    });
    document.body.append(box);
  };
  if (read() === 'yes') start(); else if (read() !== 'no') ask();
  document.querySelectorAll('[data-cookie-choice]').forEach((b) => b.addEventListener('click', ask));
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    const h = a.getAttribute('href');
    if (h.startsWith('https://wa.me/')) track('contact_click', { method: 'whatsapp' });
    else if (h.startsWith('tel:')) track('contact_click', { method: 'phone' });
    else if (h.startsWith('mailto:')) track('contact_click', { method: 'email' });
  });
  const form = document.getElementById('contactForm');
  if (form) form.addEventListener('submit', (e) => track('enquiry_send', { method: e.submitter && e.submitter.value === 'whatsapp' ? 'whatsapp' : 'email' }));
}
