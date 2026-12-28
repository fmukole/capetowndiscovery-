/* Blog sidebar: search and topics. */
(() => {
  const tools = document.querySelector('[data-blog-tools]');
  if (!tools) return;
  const posts = [...document.querySelectorAll('.bp')];
  const field = tools.querySelector('input');
  const box = tools.querySelector('.bg-topics');
  const count = document.querySelector('.bg-count');
  const say = count.querySelector('span');
  const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '');
  const words = posts.map((p) => plain(p.textContent + ' ' + (p.dataset.words || '')));
  let topic = '';

  // topics and their numbers come from the articles, so a new article counts itself
  const names = new Map();
  posts.forEach((p) => names.set(p.dataset.topic, p.querySelector('.bp-kind').textContent));
  const add = (key, name, n) => {
    const b = document.createElement('button');
    b.type = 'button';
    if (key) b.dataset.topic = key;
    const s = document.createElement('span');
    s.textContent = n;
    b.append(name, ' ', s);
    b.addEventListener('click', () => { topic = key; show(); });
    box.append(b);
  };
  add('', 'All articles', posts.length);
  names.forEach((name, key) => add(key, name, posts.filter((p) => p.dataset.topic === key).length));

  function show() {
    const ask = plain(field.value).split(/\s+/).filter(Boolean);
    let n = 0;
    posts.forEach((p, i) => {
      p.hidden = !((!topic || p.dataset.topic === topic) && ask.every((w) => words[i].includes(w)));
      if (!p.hidden) n++;
    });
    box.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.topic || '') === topic)));
    count.hidden = !topic && !ask.length;
    say.textContent = n ? `${n} ${n === 1 ? 'article' : 'articles'}` : 'No article about that yet.';
  }
  const all = () => { topic = ''; field.value = ''; show(); };
  field.addEventListener('input', show);
  count.querySelector('button').addEventListener('click', () => { all(); field.focus(); });

  tools.hidden = false;
  show();
  // the sidebar appears after the browser has jumped, so an old link such as #post-3 jumps again
  const linked = /^#post-\d+$/.test(location.hash) && document.querySelector(location.hash);
  if (linked) linked.scrollIntoView();
})();
