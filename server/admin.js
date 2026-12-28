// The owner's page for reviewing business applications. Everything a business typed is written as plain text, never as HTML.
const app = document.getElementById('app');
const el = (tag, o = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(o)) k in e && k !== 'list' ? e[k] = v : e.setAttribute(k, v); e.append(...kids.filter((k) => k !== null && k !== undefined)); return e; };
const call = async (url, method = 'GET', body) => { const r = await fetch('/api/admin/' + url, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body && JSON.stringify(body) }); const d = await r.json().catch(() => ({})); if (r.status === 401 && url !== 'login') { start(); throw Error(d.error); } if (!r.ok) throw Error(d.error || 'That did not work.'); return d; };
const day = (s) => new Date(s).toLocaleString('en-ZA', { dateStyle: 'medium', timeStyle: 'short' });
let types, list = [], filter = '', open = '';

async function start() {
  const s = await (await fetch('/api/admin/state')).json(); if (s.in) return load();
  if (s.setup && !s.home) return app.replaceChildren(el('div', { className: 'ad-box' }, el('h1', { textContent: 'Business applications' }), el('p', { textContent: 'No password has been chosen yet. Open this page on the computer that runs the website, at localhost, to choose one.' })));
  const pw = el('input', { type: 'password', id: 'pw', required: true, autocomplete: s.setup ? 'new-password' : 'current-password' }), pw2 = el('input', { type: 'password', id: 'pw2', required: true, autocomplete: 'new-password' }), err = el('p', { className: 'ad-err', role: 'alert' });
  if (s.setup) pw.minLength = 12;
  const form = el('form', { className: 'ad-box' }, el('h1', { textContent: s.setup ? 'Choose a password' : 'Business applications' }), el('p', { textContent: s.setup ? 'Only people with this password can read applications. Use at least 12 letters; a short sentence works well. Write it down somewhere safe.' : 'Sign in to review applications from tourism businesses.' }),
    el('label', { className: 't', htmlFor: 'pw', textContent: 'Password' }), pw, ...(s.setup ? [el('label', { className: 't', htmlFor: 'pw2', textContent: 'The same password again' }), pw2] : []), err, el('button', { className: 'btn btn-primary', textContent: s.setup ? 'Save password' : 'Sign in' }));
  form.onsubmit = async (e) => { e.preventDefault(); err.textContent = ''; if (s.setup && pw.value !== pw2.value) return void (err.textContent = 'The two passwords are not the same.'); try { await call(s.setup ? 'setup' : 'login', 'POST', { password: pw.value }); load(); } catch (x) { err.textContent = x.message; } };
  app.replaceChildren(form); pw.focus();
}
async function load() { const d = await call('applications'); types = d.types; list = d.applications; draw(); }

function draw(message) {
  const S = types.STATUSES, tab = (k, n) => { const b = el('button', { type: 'button', textContent: `${n} (${k ? list.filter((a) => a.status === k).length : list.length})`, 'aria-pressed': String(filter === k) }); b.onclick = () => { filter = k; open = ''; draw(); }; return b; };
  const some = list.filter((a) => !filter || a.status === filter), out = el('button', { type: 'button', className: 'ad-link', textContent: 'Sign out' }); out.onclick = async () => { await call('logout', 'POST'); start(); };
  if (!some.some((a) => a.id === open)) open = some[0] ? some[0].id : '';
  const items = some.map((a) => { const b = el('button', { type: 'button', 'aria-current': String(a.id === open) }, el('b', { textContent: a.business.business }), el('span', { textContent: `${types.CATEGORIES[a.categories[0]].name} · ${a.business.city}` }), el('span', { textContent: `${S[a.status]}${a.published ? ', shown on the site' : ''} · ${day(a.createdAt)}` })); b.onclick = () => { open = a.id; draw(); }; return el('li', {}, b); });
  const a = some.find((x) => x.id === open);
  app.replaceChildren(el('div', { className: 'ad-top' }, el('h1', { textContent: 'Business applications' }), out), el('div', { className: 'ad-tabs', role: 'group', 'aria-label': 'Show' }, tab('', 'All'), ...Object.entries(S).map(([k, n]) => tab(k, n))),
    some.length ? el('div', { className: 'ad-main' }, el('ul', { className: 'ad-list' }, ...items), one(a, message)) : el('p', { textContent: list.length ? 'None with this status.' : 'No applications yet. They appear here as soon as a business sends the form.' }));
}

function one(a, message) {
  const rows = (o) => el('dl', {}, ...o.filter(([, v]) => v).flatMap(([k, v]) => [el('dt', { textContent: k }), el('dd', {}, v)])), out = (u) => /^https?:\/\//.test(u) ? el('a', { href: u, target: '_blank', rel: 'noopener noreferrer', textContent: u }) : u;
  const choose = (id, name, options, value) => { const s = el('select', { id }, ...Object.entries(options).map(([k, n]) => el('option', { value: k, textContent: n }))); s.value = value; return [el('label', { className: 't', htmlFor: id, textContent: name }), s, s]; };
  const ticks = (options, on) => { const m = Object.entries(options).map(([k, n]) => { const c = el('input', { type: 'checkbox', value: k, checked: on.includes(k) }); return [c, el('label', {}, c, n)]; }); return [el('div', { className: 'ad-ticks' }, ...m.map((x) => x[1])), () => m.filter((x) => x[0].checked).map((x) => x[0].value)]; };
  const b = a.business, c = a.contact, cat = types.CATEGORIES[a.categories[0]], names = Object.fromEntries(Object.entries(types.CATEGORIES).map(([k, v]) => [k, v.name]));
  const [l1, status] = choose('st', 'Status', types.STATUSES, a.status), [l2, listing] = choose('li', 'Kind of listing', types.LISTINGS, a.listing);
  const notes = el('textarea', { id: 'no', rows: 3, value: a.notes, maxLength: 4000 }), words = el('textarea', { id: 'de', rows: 6, value: b.description, maxLength: 1200 });
  const show = el('input', { type: 'checkbox', checked: a.published }), first = el('input', { type: 'checkbox', checked: a.featured });
  const lock = () => { show.disabled = status.value !== 'approved'; if (show.disabled) show.checked = false; }; status.onchange = lock; lock();
  const [catBox, cats] = ticks(names, a.categories), [placeBox, places] = ticks(types.PLACE, a.places);
  const pics = a.photos.map((f) => { const t = el('input', { type: 'checkbox', checked: f.show }); return [f.key, t, el('div', {}, el('a', { href: `/api/admin/photo/${a.id}/${f.key}`, target: '_blank' }, el('img', { src: `/api/admin/photo/${a.id}/${f.key}`, alt: 'Photo sent by the business' })), el('label', {}, t, 'Use this photo'))]; });
  const note = el('p', { role: 'status', className: 'ad-ok', textContent: message || '' }), save = el('button', { type: 'button', className: 'btn btn-primary', textContent: 'Save changes' }), del = el('button', { type: 'button', className: 'ad-del', textContent: 'Delete this application' });
  save.onclick = async () => { save.disabled = true; try { const d = await call('applications/' + a.id, 'POST', { status: status.value, listing: listing.value, featured: first.checked, published: show.checked, notes: notes.value, description: words.value, categories: cats(), places: places(), showPhotos: pics.filter((p) => p[1].checked).map((p) => p[0]) }); list = list.map((x) => x.id === a.id ? d.application : x); filter = filter && d.application.status; draw(d.application.published ? 'Saved. This business is shown on the site.' : 'Saved. This business is not shown on the site.'); } catch (x) { note.className = 'ad-err'; note.textContent = x.message; save.disabled = false; } };
  del.onclick = async () => { if (!confirm(`Delete everything ${b.business} sent, with its photos? This cannot be undone.`)) return; try { await call('applications/' + a.id, 'DELETE'); list = list.filter((x) => x.id !== a.id); draw(); } catch (x) { note.className = 'ad-err'; note.textContent = x.message; } };
  return el('section', { className: 'ad-one', 'aria-label': b.business }, el('h2', { textContent: b.business }), el('p', { textContent: `${a.ref} · sent ${day(a.createdAt)}` }),
    el('h3', { textContent: 'Your decision' }), l1, status, el('label', { className: 'ad-on' }, show, 'Show this business on the site (only when approved)'), el('label', { className: 't', htmlFor: 'no', textContent: 'Your private notes' }), notes,
    el('h3', { textContent: 'What visitors would see' }), el('label', { className: 't', htmlFor: 'de', textContent: 'Description (you can shorten it)' }), words, el('p', { className: 't', textContent: '' }), el('b', { textContent: 'Categories' }), catBox, el('b', { textContent: 'Places' }), placeBox, l2, listing, el('label', { className: 'ad-on' }, first, 'Put it first in its lists, labelled “Featured partner”'),
    pics.length ? el('div', {}, el('h3', { textContent: 'Photos' }), el('div', { className: 'ad-pics' }, ...pics.map((p) => p[2]))) : null,
    el('div', { className: 'ad-act' }, save, note, del),
    el('h3', { textContent: 'The business (the website is public; the rest stays here)' }), rows([['Services', a.services.join('\n')], ['Also works in', a.areas], ...cat.more.map(([k, n]) => [n, k === 'link' && a.details[k] ? out(a.details[k]) : a.details[k]]), [cat.licence, a.licence], ['Would like', types.INTERESTS[a.interest]], ['Plan looked at', a.plan], ['Website', b.website && out(b.website)], ['Address', b.address], ['City, region, country', [b.city, b.region, b.country].join(', ')], ['Email', b.email], ['Phone', b.phone], ['WhatsApp', b.whatsapp]]),
    el('h3', { textContent: 'Contact person' }), rows([['Name', c.person], ['Position', c.position], ['Email', c.personEmail], ['Phone', c.personPhone]]),
    el('h3', { textContent: 'History' }), rows(a.history.map((h) => [day(h.at), types.STATUSES[h.status] || h.status])));
}
start();
