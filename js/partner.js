// The registration form for tourism businesses: opens on the right category and sends. On a plain web host it writes a WhatsApp message or an email;
// where the server in server/ is running it sends the application there, with photos
(() => {
  const form = document.getElementById('regForm'); if (!form) return;
  const $ = (s, e = form) => e.querySelector(s), $$ = (s, e = form) => [...e.querySelectorAll(s)], q = new URLSearchParams(location.search);
  const status = $('[data-status]'), copy = $('[data-copy]'), pick = $('#r-photos'), shown = $('[data-photos]');
  let pass = '', server = false, photos = [], busy = false;
  const getPass = () => fetch('../api/providers/pass').then((r) => { if (!r.ok) throw 0; return r.json(); }).then((d) => { pass = d.pass; }).catch(() => { pass = ''; });

  /* the category of the invitation the visitor came from; it can always be changed */
  const setCategory = () => {
    const now = form.elements.category.value;
    $$('[data-for]').forEach((box) => { const on = box.dataset.for === now; box.hidden = !on; $$('input, select', box).forEach((f) => { f.disabled = !on; }); });
    $$('[name="also"]').forEach((c) => { const own = c.value === now; c.closest('label').hidden = own; if (own) c.checked = false; });
    const chosen = $('[name="category"]:checked');
    $('#r-services').placeholder = chosen ? chosen.dataset.offer : ''; $('[data-licence]').textContent = chosen ? chosen.dataset.licence : 'Licence or registration number';
  };
  const tick = (name, value) => { const f = $$(`[name="${name}"]`).find((x) => x.value === value); if (f) f.checked = true; return !!f; };
  if (tick('category', q.get('category'))) $('[data-came]').hidden = false;
  tick('places', q.get('place')); if (q.get('interest') && [...form.elements.interest.options].some((o) => o.value === q.get('interest'))) form.elements.interest.value = q.get('interest');
  if (q.get('name')) form.elements.business.value = q.get('name').slice(0, 100);
  const plan = ['Starter', 'Growth', 'Premium'].find((p) => p === q.get('plan')); if (plan) { const p = $('[data-plan-note]'); p.hidden = false; $('b', p).textContent = plan; }
  form.addEventListener('change', (e) => { if (e.target.name === 'category') setCategory(); clear(e.target.name); }); setCategory();
  $('[data-same]').addEventListener('click', () => { [['personEmail', 'email'], ['personPhone', 'phone']].forEach(([a, b]) => { form.elements[a].value = form.elements[b].value; clear(a); }); });

  /* photos are made smaller here, which also removes the place where they were taken */
  const lighter = async (file) => {
    const pic = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, 1600 / Math.max(pic.width, pic.height)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(pic.width * k)); c.height = Math.max(1, Math.round(pic.height * k)); c.getContext('2d').drawImage(pic, 0, 0, c.width, c.height);
    return c.toDataURL('image/webp', .84);
  };
  const drawPhotos = () => { shown.replaceChildren(...photos.map((p, i) => { const li = document.createElement('li'), img = new Image(), b = document.createElement('button'); img.src = p.data; img.alt = p.name; b.type = 'button'; b.textContent = 'Remove'; b.setAttribute('aria-label', 'Remove ' + p.name); b.onclick = () => { photos.splice(i, 1); drawPhotos(); pick.focus(); }; li.append(img, b); return li; })); };
  pick.addEventListener('change', async () => {
    clear('photos'); const files = [...pick.files]; pick.value = '';
    for (const f of files) {
      if (photos.length >= 5) { fail('photos', 'You can add five photos. Remove one to add another.'); break; }
      if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { fail('photos', f.name + ' is not a JPG, PNG or WebP photo.'); continue; }
      try { photos.push({ name: f.name, data: await lighter(f) }); } catch (e) { fail('photos', 'We could not open ' + f.name + '.'); }
    }
    drawPhotos();
  });

  /* messages sit beside the question they belong to */
  const spot = (name) => $(`[data-error="${name}"]`), fields = (name) => $$(`[name="${name}"]`);
  function clear(name) { const e = name && spot(name); if (e && e.textContent) { e.textContent = ''; fields(name).forEach((f) => f.removeAttribute('aria-invalid')); } }
  function fail(name, text) { const e = spot(name); if (e) e.textContent = text; fields(name).forEach((f) => f.setAttribute('aria-invalid', 'true')); }
  form.addEventListener('input', (e) => clear(e.target.name));
  const say = (text, bad) => { status.textContent = text; status.classList.toggle('is-bad', !!bad); };
  const show = (errors, text) => {
    Object.entries(errors).forEach(([k, v]) => fail(k, v)); const n = Object.keys(errors).length;
    say(text || `${n === 1 ? 'One answer needs' : n + ' answers need'} another look. Nothing has been sent yet.`, true);
    const first = $$('[aria-invalid="true"]').find((f) => !f.disabled); if (first) { first.focus({ preventScroll: true }); (first.closest('.rg-f, fieldset') || first).scrollIntoView({ block: 'center' }); }
  };
  const check = () => {
    const errors = {}, seen = {};
    $$('input[required], select[required], textarea[required]').forEach((f) => {
      if (f.disabled || seen[f.name]) return;
      const v = f.validity; if (v.valid) return; seen[f.name] = 1;
      errors[f.name] = f.type === 'radio' ? 'Please choose the category that fits best.' : f.type === 'checkbox' ? 'Please tick this box to go on.' : v.valueMissing ? 'Please fill this in.' : v.typeMismatch ? 'This email address does not look complete.' : v.tooShort ? 'Please tell us a little more: at least 40 letters.' : 'Please check this answer.';
    });
    const d = form.elements.description.value.trim(); if (d && d.length < 40) errors.description = 'Please tell us a little more: at least 40 letters.';
    if (!$('[name="places"]:checked')) errors.places = 'Please choose at least one place where you work.';
    return errors;
  };

  /* the answers as a plain message, in the order they are asked */
  const message = () => {
    const words = (el) => { const c = el.cloneNode(true); c.querySelectorAll('i, svg').forEach((x) => x.remove()); return c.textContent.trim(); };
    const ticked = (name) => $$(`[name="${name}"]:checked`).map((f) => words(f.closest('label'))).join(', ');
    const lines = ['New business registration', '', 'Category: ' + ticked('category')];
    $$('.rg-f input, .rg-f select, .rg-f textarea').forEach((f) => {
      if (f.disabled || f.type === 'file' || !f.value.trim()) return;
      lines.push(words($(`label[for="${f.id}"]`)) + ': ' + (f.tagName === 'SELECT' ? f.options[f.selectedIndex].text : f.value.trim()));
    });
    lines.push('Places: ' + ticked('places'));
    if (ticked('also')) lines.push('Also fits: ' + ticked('also'));
    if (plan) lines.push('Looked at plan: ' + plan);
    lines.push('', 'These details are true, and I agree to the privacy policy and terms.');
    return lines.join('\n');
  };
  const put = async (text) => { try { await navigator.clipboard.writeText(text); return true; } catch (err) { return false; } };
  const direct = async (by) => {
    const text = message(), mail = form.dataset.email;
    copy.hidden = false;
    copy.onclick = async () => say(await put(text) ? 'Copied. You can paste it into any email or chat.' : 'We could not copy it. Please email ' + mail + '.');
    if (by !== 'email') {
      window.open('https://wa.me/' + form.dataset.wa + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
      return say('WhatsApp is opening with your application. Attach any photos, then press send there to reach us.');
    }
    const start = 'mailto:' + mail + '?subject=' + encodeURIComponent('Business registration: ' + form.elements.business.value.trim()) + '&body=';
    let href = start + encodeURIComponent(text.replace(/\n/g, '\r\n'));
    const long = href.length > 1900; // email programs cut off longer addresses
    if (long) href = start + encodeURIComponent(await put(text) ? 'Please paste your application here (it is already copied).' : 'Please type your details here.');
    location.href = href;
    say((long ? 'Your email is opening. Paste your application into it, add any photos, then press send.' : 'Your email is opening with your application. Add any photos, then press send.') + ' If nothing opens, copy your application and send it to ' + mail + '.');
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault(); if (busy) return;
    $$('[data-error]').forEach((x) => clear(x.dataset.error)); const errors = check(); if (Object.keys(errors).length) return show(errors);
    if (!server) return direct(e.submitter && e.submitter.value);
    const d = new FormData(form), text = Object.fromEntries([...d].filter(([k, v]) => typeof v === 'string' && !/^(also|places|consent|truth)$|^detail-/.test(k)));
    const details = {}; for (const [k, v] of d) if (k.startsWith('detail-')) details[k.slice(7)] = v;
    const buttons = $$('[type="submit"]');
    busy = true; buttons.forEach((b) => { b.disabled = true; }); say('Sending…');
    const again = 'Not sent. Your answers are still here, so please try again in a moment, or email info@capetowndiscovery.com.';
    try {
      if (!pass) await getPass(); if (!pass) throw 0;
      const r = await fetch('../api/providers/apply', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...text, details, also: d.getAll('also'), places: d.getAll('places'), consent: d.has('consent'), truth: d.has('truth'), plan: plan || '', photos: photos.map((p) => p.data.split(',')[1]), pass }) });
      const a = await r.json();
      if (r.status === 201 && a.ref) {
        const done = document.getElementById('regDone'); $('[data-ref]', done).textContent = a.ref; $('[data-mail]', done).textContent = text.personEmail;
        document.getElementById('regPage').hidden = true; done.hidden = false; form.reset(); photos = []; $('h1', done).focus({ preventScroll: true }); scrollTo({ top: 0, behavior: 'instant' }); return;
      }
      if (a.renew) await getPass();
      if (a.errors) show(a.errors); else say(a.error ? a.error + ' Nothing has been sent.' : again, true);
    } catch (x) { say(again, true); } finally { busy = false; buttons.forEach((b) => { b.disabled = false; }); }
  });
  getPass().then(() => {
    if (!pass) return;
    server = true; $$('[data-direct]').forEach((x) => { x.hidden = true; }); $$('[data-server]').forEach((x) => { x.hidden = false; });
  });
})();
