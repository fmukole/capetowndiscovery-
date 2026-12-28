// Tools on the Plan Your Trip guides: the month picker, the budget calculator and the checklist.
// Everything works on the visitor's own device. Nothing is sent anywhere.
(function () {
  'use strict';
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private window: ticks last until the page closes */ } } };
  document.querySelectorAll('[data-print]').forEach((b) => b.addEventListener('click', () => window.print()));

  /* ---------- Month picker ---------- */
  const months = document.querySelector('[data-months]');
  if (months) {
    const buttons = [...months.querySelectorAll('[data-m]')], panels = [...months.querySelectorAll('.py-month')];
    const show = (m) => { buttons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.m === String(m))); panels.forEach((p, i) => { p.hidden = i + 1 !== Number(m); p.style.display = p.hidden ? 'none' : ''; }); };
    months.classList.add('is-live');
    buttons.forEach((b) => b.addEventListener('click', () => show(b.dataset.m)));
    const asked = /^#m-(\d{1,2})$/.exec(location.hash);
    show(asked && asked[1] >= 1 && asked[1] <= 12 ? asked[1] : new Date().getMonth() + 1);
  }

  /* ---------- Budget calculator ---------- */
  const form = document.querySelector('[data-budget]');
  if (form) {
    const styles = JSON.parse(form.dataset.styles), use = Number(form.dataset.use), f = form.elements;
    const el = (s) => form.querySelector(s);
    const comma = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ',');
    const val = (name) => { const n = parseFloat(f[name].value); const bad = f[name].value !== '' && !(n >= 0); f[name].setAttribute('aria-invalid', bad); return n >= 0 ? n : 0; };
    const sum = () => {
      const nights = val('nights'), people = val('people');
      const lines = [
        ['Rooms', nights * val('rooms') * val('bed')],
        ['Food and drink', nights * people * val('food')],
        ['Rides', nights * val('ride')],
        ['Car hire', val('cardays') * val('carday')],
        ['Petrol', val('km') / 100 * use * val('litre')],
        ['Tickets', people * [...form.querySelectorAll('[name="fee"]:checked')].reduce((n, x) => n + Number(x.value), 0)],
        ['Tours', people * val('tours') * val('tour')],
        ['Tips and extras', nights * val('extra')],
        ['Safari', val('safari')], ['Flights', val('flights')], ['Insurance', val('cover')], ['Shopping', val('shop')],
      ].filter((l) => l[1] > 0);
      const total = lines.reduce((n, l) => n + l[1], 0), rate = val('rate');
      el('[data-sum]').textContent = 'R' + comma(total);
      el('[data-each]').textContent = people > 0 && nights > 0 ? `R${comma(total / people)} each, or about R${comma(total / people / nights)} a person a day` : 'Enter your nights and travellers.';
      const conv = el('[data-conv]'); conv.hidden = !rate;
      if (rate) conv.textContent = `About ${(f.code.value.trim() || 'your currency').toUpperCase().replace('YOUR CURRENCY', '')} ${comma(total / rate)} at the rate you typed`.replace('  ', ' ');
      el('[data-lines]').replaceChildren(...lines.map(([n, v]) => { const li = document.createElement('li'), b = document.createElement('b'); li.append(n); b.textContent = 'R' + comma(v); li.append(b); return li; }));
    };
    form.addEventListener('input', (e) => { if (e.target.name === 'style') Object.entries(styles[e.target.value]).forEach(([k, v]) => { f[k].value = v; }); sum(); });
    form.addEventListener('reset', () => setTimeout(sum));
    form.addEventListener('submit', (e) => e.preventDefault());
    sum();
  }

  /* ---------- Checklist ---------- */
  const list = document.querySelector('[data-checklist]');
  if (list) {
    const KEY = 'ctd-checklist', boxes = [...list.querySelectorAll('input[type="checkbox"]')], prog = list.querySelector('[data-prog]');
    const show = () => { const n = boxes.filter((b) => b.checked).length; prog.querySelector('i').style.width = n / boxes.length * 100 + '%'; prog.querySelector('b').textContent = n === boxes.length ? 'All done. Have a good flight!' : `${n} of ${boxes.length} done`; };
    const saved = store.get(KEY); boxes.forEach((b) => { b.checked = Array.isArray(saved) && saved.includes(b.value); });
    prog.hidden = false; show();
    list.addEventListener('change', () => { store.set(KEY, boxes.filter((b) => b.checked).map((b) => b.value)); show(); });
    document.querySelector('[data-clear]').addEventListener('click', () => { boxes.forEach((b) => { b.checked = false; }); store.set(KEY, []); show(); });
  }
})();
