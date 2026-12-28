// In Cape Town directory pages: search box and section buttons filter the cards already on the page
(() => {
  const form = document.getElementById('cdSearch');
  if (!form) return;
  const input = form.querySelector('input');
  const reset = form.querySelector('.cd-reset');
  const count = document.querySelector('.cd-count');
  const none = document.querySelector('.cd-none');
  const chips = [...document.querySelectorAll('.cd-chips button')];
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const sections = [...document.querySelectorAll('.cd-sec')].map((el) => ({
    el,
    title: norm(el.querySelector('h2').textContent),
    cards: [...el.querySelectorAll('.cd-card')].map((card) => ({ card, text: norm(card.textContent + ' ' + (card.dataset.k || '')) }))
  }));
  const total = sections.reduce((n, s) => n + s.cards.length, 0);
  let only = '';

  const apply = () => {
    // match the start of a word, so "art" doesn't find "start"; "whales" also finds "whale"
    const words = norm(input.value).split(' ').filter(Boolean).map((w) => ' ' + (w.length > 3 ? w.replace(/s$/, '') : w));
    let shown = 0;
    sections.forEach((s) => {
      let here = 0;
      s.cards.forEach(({ card, text }) => {
        const ok = (!only || s.el.id === only) && words.every((w) => (' ' + text + ' ' + s.title).includes(w));
        card.hidden = !ok;
        if (ok) here += 1;
      });
      s.el.hidden = !here;
      shown += here;
    });
    const filtering = words.length > 0 || only !== '';
    reset.hidden = !filtering;
    none.hidden = shown > 0;
    count.textContent = filtering ? 'Showing ' + shown + ' of ' + total + ' entries' : total + ' entries';
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.sec === only)));
  };
  const clear = () => { input.value = ''; only = ''; apply(); };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const first = sections.find((s) => !s.el.hidden);
    if (first && input.value.trim()) first.el.scrollIntoView({ block: 'start' });
  });
  input.addEventListener('input', apply);
  input.addEventListener('keydown', (e) => { if (e.key === 'Escape' && input.value) { e.preventDefault(); clear(); } });
  chips.forEach((c) => c.addEventListener('click', () => { only = c.dataset.sec; apply(); }));
  reset.addEventListener('click', () => { clear(); input.focus(); });
  none.querySelector('button').addEventListener('click', () => { clear(); input.focus(); });
  // a link to a card must always find it, even while the list is filtered
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    const card = a && a.hash.length > 1 && document.getElementById(a.hash.slice(1));
    if (card && card.closest('.cd-sec') && card.offsetParent === null) clear();
  }, true);
  apply();
})();

// Neighbourhoods heading: points of light that drift and join up, over the network picture
(() => {
  const head = document.querySelector('.cd-head--photo');
  if (!head) return;
  const canvas = head.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const button = head.querySelector('.cd-pause');
  let w = 0, h = 0, dots = [], frame = 0, seen = true;

  const size = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    w = head.clientWidth; h = head.clientHeight;
    canvas.width = w * ratio; canvas.height = h * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const n = Math.max(18, Math.min(56, Math.round(w * h / 15000)));
    dots = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .5, vy: (Math.random() - .5) * .5, r: 1.4 + Math.random() * 2 }));
    draw();
  };
  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 1;
    dots.forEach((a, i) => {
      for (let k = i + 1; k < dots.length; k += 1) {
        const gap = Math.hypot(a.x - dots[k].x, a.y - dots[k].y);
        if (gap > 150) continue;
        ctx.strokeStyle = 'rgba(255,255,255,' + (.42 * (1 - gap / 150)).toFixed(3) + ')';
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(dots[k].x, dots[k].y); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.3); ctx.fill();
    });
  };
  const tick = () => {
    dots.forEach((d) => {
      d.x += d.vx; d.y += d.vy;
      if (d.x < 0 || d.x > w) d.vx *= -1;
      if (d.y < 0 || d.y > h) d.vy *= -1;
    });
    draw();
    frame = requestAnimationFrame(tick);
  };
  const run = () => {
    cancelAnimationFrame(frame);
    if (seen && !still.matches && !head.classList.contains('is-paused')) frame = requestAnimationFrame(tick);
  };
  button.addEventListener('click', () => {
    const off = head.classList.toggle('is-paused');
    button.textContent = off ? 'Play motion' : 'Pause motion';
    run();
  });
  still.addEventListener('change', run);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(head);
  new ResizeObserver(() => { if (head.clientWidth !== w || head.clientHeight !== h) size(); }).observe(head);
  size();
})();
