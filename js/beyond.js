// Out of Town page: destination search. Towns come from the .ot-town entries on the page, so new entries are found automatically.
(() => {
  const form = document.getElementById('bcSearch');
  if (!form) return;
  const input = document.getElementById('bcSearchInput');
  const msg = document.getElementById('bcSearchMsg');
  const peninsula = [['Kalk Bay', 'kalk-bay'], ['Fish Hoek', 'fish-hoek'], ['Simon’s Town', 'simons-town'], ['Boulders Beach', 'boulders-beach', 'penguins'], ['Cape Point', 'cape-point'], ['Noordhoek', 'noordhoek'], ['Kommetjie', 'kommetjie']];
  // [name, link, extra words]
  const places = [
    ['Cape Winelands', '#winelands'], ['West Coast', '#west-coast'], ['Overberg', '#overberg'], ['Garden Route', '#garden-route'], ['Karoo', '#karoo'],
    ...[...document.querySelectorAll('.ot-town')].map((t) => [t.dataset.name, '#' + t.id, t.dataset.k]),
    ['Road trips', '#road-trips', 'itinerary drive route'], ['Festivals and events', '#whats-on', 'festival'],
    ...peninsula.map(([n, id, k]) => [n, 'explore-cape-town.html#' + id, k])
  ];
  document.getElementById('bcPlaces').innerHTML = places.map(([n]) => '<option value="' + n + '"></option>').join('');
  const norm = (s) => s.toLowerCase().replace(/[’']/g, '').trim();
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = norm(input.value);
    if (!q) { msg.textContent = 'Type a town, region or activity.'; return; }
    const hit = places.find(([n]) => norm(n) === q)
      || places.find(([n]) => norm(n).startsWith(q))
      || places.find(([n, , k = '']) => (norm(n) + ' ' + k).includes(q));
    if (!hit) { msg.textContent = 'We don’t cover “' + input.value.trim() + '” yet. Try a town or region name.'; return; }
    msg.textContent = '';
    if (!hit[1].startsWith('#')) { location.href = hit[1]; return; }
    const target = document.querySelector(hit[1]);
    document.querySelectorAll('.bc-hit').forEach((el) => el.classList.remove('bc-hit'));
    target.classList.add('bc-hit');
    history.replaceState(null, '', hit[1]);
    target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });
})();
