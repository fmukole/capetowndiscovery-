// Home page only: pause buttons for moving parts, photo carousel, destination cards, guest reviews
(() => {
  /* Lower sections: laid out one by one once the top is ready, or at once when a link points into the page */
  const wait = [...document.querySelectorAll('.sy, .dk, .at-sec, .ts, #stories, #partner')];
  const layAll = () => wait.splice(0).forEach((s) => s.classList.add('is-laid'));
  const layNext = () => { const s = wait.shift(); if (s) { s.classList.add('is-laid'); setTimeout(layNext, 60); } };
  if (location.hash) layAll(); else addEventListener('load', () => setTimeout(layNext, 200));
  addEventListener('click', (e) => { if (e.target.closest('a[href^="#"], a[href^="index.html#"]')) layAll(); }, true);

  /* Hero: small photo cards on the left change the big photo. Nothing moves until the visitor asks */
  const hero = document.querySelector('[data-hero]');
  if (hero) {
    const stage = hero.querySelector('.hx-stage');
    const list = hero.querySelector('.hx-slots');
    const items = [...list.children];
    const slots = items.map((li) => li.firstElementChild);
    const set = (name, text) => { hero.querySelector('[data-hx-' + name + ']').textContent = text; };
    const load = (i) => { const img = new Image(), d = slots[i].dataset; if (d.set) { img.sizes = '100vw'; img.srcset = d.set; } img.src = d.photo; return img; };
    let now = 0;
    list.append(items[0]);
    const show = (i) => {
      now = (i + slots.length) % slots.length;
      const pick = now;
      const slot = slots[pick];
      set('place', slot.querySelector('i').textContent);
      set('name', slot.querySelector('b').textContent);
      set('text', slot.dataset.text);
      set('now', String(pick + 1).padStart(2, '0'));
      hero.querySelector('.hx-line i').style.width = (pick + 1) / slots.length * 100 + '%';
      // the cards show the places that come next
      items.forEach((li, n) => { li.hidden = n === pick; });
      items.slice(pick + 1).concat(items.slice(0, pick + 1)).forEach((li) => list.append(li));
      const img = load(pick);
      img.alt = slot.dataset.alt;
      img.className = 'hx-photo is-new';
      img.style.objectPosition = slot.dataset.pos;
      const swap = () => {
        if (now !== pick) return;
        const old = [...stage.children];
        stage.append(img);
        setTimeout(() => old.forEach((o) => o.remove()), 750);
      };
      img.decode().then(swap, swap);
    };
    slots.forEach((slot, i) => slot.addEventListener('click', () => {
      show(i);
      list.firstElementChild.firstElementChild.focus({ preventScroll: true });
    }));
    hero.querySelectorAll('[data-hx-step]').forEach((b) => {
      b.addEventListener('click', () => show(now + Number(b.dataset.hxStep)));
      b.addEventListener('pointerenter', () => load((now + Number(b.dataset.hxStep) + slots.length) % slots.length), { once: true });
    });
  }

  /* Pause buttons: each one stops the moving parts inside the section named in data-motion */
  document.querySelectorAll('[data-motion]').forEach((btn) => {
    const area = document.querySelector(btn.dataset.motion);
    const what = btn.getAttribute('aria-label').replace('Pause ', '');
    btn.addEventListener('click', () => {
      const off = area.classList.toggle('is-paused');
      btn.textContent = off ? 'Play' : 'Pause';
      btn.setAttribute('aria-label', (off ? 'Play ' : 'Pause ') + what);
    });
    // nothing runs while the section is off screen
    new IntersectionObserver(([e]) => area.classList.toggle('is-away', !e.isIntersecting)).observe(area);
  });

  /* Video in the gold frame: fetched when the visitor gets near it; stops with its Pause button and off screen */
  document.querySelectorAll('[data-lazy-video]').forEach((video) => {
    const area = video.closest('section'), still = matchMedia('(prefers-reduced-motion: reduce)');
    const run = () => {
      if (area.matches('.is-paused, .is-away') || still.matches || !video.dataset.ready) return video.pause();
      video.play().catch(() => {}); // a phone saving power may refuse: the still picture stays
    };
    new IntersectionObserver(([e], io) => {
      if (!e.isIntersecting || still.matches) return;
      io.disconnect();
      video.querySelectorAll('source').forEach((s) => { s.src = s.dataset.src; });
      video.dataset.ready = '1';
      video.load();
      run();
    }, { rootMargin: '300px' }).observe(video);
    new MutationObserver(run).observe(area, { attributes: true, attributeFilter: ['class'] });
    still.addEventListener('change', run);
  });

  /* Destination cards: they take turns at the front by themselves; a click, name button or swipe also moves them */
  const deck = document.querySelector('[data-places]');
  if (deck) {
    const cards = [...deck.querySelectorAll('.dk-card')];
    const n = cards.length;
    let at = 0;
    const covers = cards.map((card, i) => {
      const cover = document.createElement('button');
      cover.type = 'button';
      cover.className = 'dk-cover';
      cover.setAttribute('aria-label', 'Show ' + card.dataset.name);
      cover.addEventListener('click', () => { show(i); dots[i].focus({ preventScroll: true }); });
      card.append(cover);
      return cover;
    });
    const nav = document.createElement('div');
    nav.className = 'dk-nav';
    const dots = cards.map((card, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.textContent = card.dataset.name;
      dot.addEventListener('click', () => show(i));
      nav.append(dot);
      return dot;
    });
    let since = Date.now();
    const show = (i) => {
      since = Date.now();
      at = (i + n) % n;
      cards.forEach((card, k) => {
        const step = (k - at + n) % n;
        card.dataset.pos = step === 0 ? 'front' : step === 1 ? 'right' : 'left';
        card.querySelectorAll('.dk-top, .dk-body').forEach((part) => { part.inert = step !== 0; });
        covers[k].hidden = step === 0;
        dots[k].setAttribute('aria-pressed', String(step === 0));
      });
    };
    deck.classList.add('is-deck');
    deck.after(nav);
    show(0);

    // every 4 seconds, unless paused, off screen, being read (mouse or keyboard on it), or the visitor asked for less movement
    const section = deck.closest('section');
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const mouse = matchMedia('(hover: hover)');
    setInterval(() => {
      const busy = section.matches('.is-paused, .is-away') || document.hidden || still.matches
        || (mouse.matches && deck.matches(':hover')) || section.querySelector('.dk-stage :focus-visible, .dk-nav :focus-visible');
      if (busy) since = Date.now();
      else if (Date.now() - since >= 4000) show(at + 1);
    }, 250);

    // swipe on a phone
    let startX = null, startY = 0;
    deck.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; startY = e.touches[0].clientY; }, { passive: true });
    deck.addEventListener('touchend', (e) => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      startX = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) show(at + (dx < 0 ? 1 : -1));
    });
  }

  /* Awards: the ring turns slowly, can be dragged or swiped, and the arrows bring the next award to the front */
  const wheel = document.querySelector('.aw-ring');
  if (wheel) {
    const section = wheel.closest('section');
    const view = wheel.parentElement;
    const cards = [...wheel.children];
    const step = 360 / cards.length;
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    let turn = 0, speed = 0, goal = null, held = null, over = false, last = 0;
    const draw = () => {
      wheel.style.setProperty('--turn', turn.toFixed(2) + 'deg');
      cards.forEach((card, i) => {
        const away = Math.abs((((i * step + turn) % 360) + 540) % 360 - 180); // 0 at the front, 180 at the back
        card.style.setProperty('--dim', Math.min(0.62, away / 100).toFixed(2));
        card.style.setProperty('--pop', Math.max(0, 1 - away / step).toFixed(3));
      });
    };
    const tick = (now) => {
      const dt = Math.min(50, now - last) / 1000;
      last = now;
      if (!section.classList.contains('is-away') && !held) {
        if (goal !== null) {
          turn += (goal - turn) * Math.min(1, dt * 6);
          if (Math.abs(goal - turn) < 0.05) { turn = goal; goal = null; }
        } else {
          const cruise = section.classList.contains('is-paused') || still.matches || over ? 0
            : -(2.6 + 26 * Math.sin((turn / step) * Math.PI) ** 2); // degrees a second: slow while an award faces the front
          speed += (cruise - speed) * Math.min(1, dt * 2.5);
          turn += speed * dt;
        }
        draw();
      }
      requestAnimationFrame(tick);
    };
    section.querySelectorAll('[data-turn]').forEach((btn) => btn.addEventListener('click', () => {
      const from = goal === null ? turn : goal;
      goal = (Math.round(from / step) - Number(btn.dataset.turn)) * step;
      speed = 0;
    }));
    view.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      held = { x: e.clientX, t: performance.now() };
      goal = null;
      speed = 0;
      view.setPointerCapture(e.pointerId);
      view.classList.add('is-held');
    });
    view.addEventListener('pointermove', (e) => {
      if (!held) return;
      const now = performance.now();
      const move = (e.clientX - held.x) * 0.16;
      turn += move;
      speed = Math.max(-140, Math.min(140, move / Math.max(8, now - held.t) * 1000));
      held = { x: e.clientX, t: now };
      draw();
    });
    const drop = () => { held = null; view.classList.remove('is-held'); };
    view.addEventListener('pointerup', drop);
    view.addEventListener('pointercancel', drop);
    // it waits while a mouse rests on the front card, so the text can be read
    view.addEventListener('pointerover', (e) => { over = e.pointerType === 'mouse' && !!e.target.closest('li'); });
    view.addEventListener('pointerleave', () => { over = false; });
    draw();
    requestAnimationFrame(tick);
  }

  // More reasons to come: the eight cards rise one after the other, once, when they come into view
  const reasons = document.querySelector('[data-reasons]');
  if (reasons && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    reasons.classList.add('is-waiting');
    const seen = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      seen.disconnect();
      reasons.classList.replace('is-waiting', 'is-in');
    }, { threshold: 0.12 });
    seen.observe(reasons);
  }
})();

/* Plan your trip: the sea photo moves. A small WebGL picture drawn over the photo ripples the water below the
   horizon and leaves the sky still. It runs only while on screen; without WebGL, or with reduced motion, the photo stays. */
(() => {
  const box = document.querySelector('.hp-sea');
  const img = box && box.querySelector('img');
  if (!img || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false });
  if (!gl) return;
  const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(program, s); };
  const program = gl.createProgram();
  shader(gl.VERTEX_SHADER, 'attribute vec2 p; varying vec2 v; void main() { v = vec2(p.x, -p.y) * .5 + .5; gl_Position = vec4(p, 0., 1.); }');
  shader(gl.FRAGMENT_SHADER, `precision mediump float;
    uniform sampler2D photo; uniform vec2 cover; uniform float t; varying vec2 v;
    void main() {
      vec2 uv = (v - vec2(.5, .68)) * cover + vec2(.5, .68);
      float sea = smoothstep(.605, .66, uv.y);
      float depth = max(uv.y - .6, 0.) / .4;
      float far = 1. / (depth + .12);                 /* waves are small near the horizon, big up close */
      float a = sea * (.25 + depth);
      uv.y += a * (.011 * sin(far * 9. + uv.x * 7. + t * 2.1) + .006 * sin(far * 17. - uv.x * 23. + t * 3.2));
      uv.x += a * (.008 * sin(far * 6. + uv.x * 13. - t * 1.6) + .004 * sin(uv.y * 90. + t * 2.7));
      float glint = sea * .035 * sin(far * 11. + uv.x * 31. + t * 2.6) * sin(uv.x * 17. - t * 1.3);
      gl_FragColor = vec4(texture2D(photo, uv).rgb + glint, 1.);
    }`);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const uCover = gl.getUniformLocation(program, 'cover'), uTime = gl.getUniformLocation(program, 't');

  let seen = false, frame = 0, ready = false;
  const fit = () => {                                  /* same crop as object-fit: cover on the photo */
    const w = box.clientWidth, h = box.clientHeight, scale = Math.min(1, 1400 / w);
    canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const k = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    gl.uniform2f(uCover, w / (img.naturalWidth * k), h / (img.naturalHeight * k));
  };
  const draw = (ms) => {
    gl.uniform1f(uTime, (ms / 1000) % 600);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    frame = seen ? requestAnimationFrame(draw) : 0;
  };
  const start = () => {
    if (ready || !img.complete || !img.naturalWidth) return;
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((k) => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
    [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach((k) => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR));
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); } catch { return; } // opened as a file: keep the photo
    ready = true;
    box.append(canvas);
    fit();
    new ResizeObserver(fit).observe(box);
    if (seen && !frame) frame = requestAnimationFrame(draw);
  };
  img.addEventListener('load', start);
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    start();
    if (seen && ready && !frame) frame = requestAnimationFrame(draw);
  }).observe(box);
})();
