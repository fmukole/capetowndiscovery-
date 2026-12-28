/* Trip Planner (trip-planner.html)
   Turns the visitor's answers into a day-by-day plan using only places, tours and
   stays that are already on this site. No AI and nothing leaves the visitor's browser.
   To add a day: copy a block in DAYS and give it a new id.
     tags     interests it suits          len      number of days (trips away)
     months   only offered then (1–12)    not      never offered then
     full     a full day out              parts    morning / afternoon / evening text
     car / ride   extra line for people who drive / do not drive */
const TripPlanner = (() => {
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const link = (href, text) => ({ href, text });

  const DAYS = {
    bearings: {
      title: 'The mountain and the harbour', img: 'sw_cable_car.jpg', alt: 'The cable car in front of Table Mountain’s cliffs', base: 50, tags: ['nature', 'city'],
      parts: [['Morning', 'Ride the cable car up Table Mountain, if it is clear and still. If the mountain is closed, swap this with your next clear morning.'], ['Afternoon', 'Walk the V&A Waterfront and look back at where you have just been.'], ['Evening', 'Have dinner at the harbour. It is the safest area to walk at night.']],
      note: 'If you land today, do only the afternoon and keep the mountain for another morning.',
      links: [link('tours/around-cape-town.html#table-mountain-cableway', 'Table Mountain Cableway'), link('cape-town-attractions.html', 'Landmarks')]
    },
    peninsula: {
      title: 'Around the Peninsula to Cape Point', img: 'sw_cape_point_beach.jpg', alt: 'A beach below the cliffs at Cape Point', base: 9, tags: ['nature', 'wildlife', 'beaches'], full: true,
      parts: [['Morning', 'Follow the coast south over Chapman’s Peak to Noordhoek, then on to Cape Point. Allow half a day for Cape Point itself.'], ['Afternoon', 'See the penguins at Boulders Beach, just past Simon’s Town.'], ['Evening', 'Stop in Kalk Bay for fish and chips at the working harbour on the way back.']],
      car: 'Check that Chapman’s Peak is open before you leave. It closes in high wind and after heavy rain.',
      ride: 'Join the full-day tour. Ride apps are not a good way to do this route.',
      links: [link('tours/outside-cape-town.html#cape-peninsula-full-day', 'Cape Peninsula Full Day tour'), link('explore-cape-town.html#peninsula', 'The Peninsula, place by place')]
    },
    oldcity: {
      title: 'Robben Island and the old city', img: 'sw_robben_watchtower.jpg', alt: 'A stone watchtower on Robben Island', base: 6, tags: ['history'],
      parts: [['Morning', 'Take the ferry to Robben Island from the Waterfront. Keep about four hours free.'], ['Afternoon', 'Visit the District Six Museum, then walk through the Company’s Garden.'], ['Evening', 'Try a wine bar or cocktails on Bree Street.']],
      links: [link('tours/around-cape-town.html#robben-island-tour', 'Robben Island Tour'), link('cape-town-culture.html', 'History & Culture')]
    },
    bokaap: {
      title: 'Bo-Kaap cooking and the city markets', img: 'sw_bokaap_row.jpg', alt: 'A row of painted houses in Bo-Kaap', base: 5, tags: ['food', 'history', 'city'],
      parts: [['Morning', 'Walk the painted streets of Bo-Kaap with a local guide, then cook a Cape Malay curry in a family home.'], ['Afternoon', 'Browse the crafts at Greenmarket Square. Haggling is expected and good-natured.'], ['Evening', 'Go and hear some live jazz. It is a real tradition here.']],
      links: [link('tours/around-cape-town.html#bo-kaap-walk-cape-malay-cooking', 'Bo-Kaap Walk & Cape Malay Cooking'), link('blog/greenmarket-square-market.html', 'Blog: a morning at Greenmarket Square')]
    },
    winelands: {
      title: 'A day in the Winelands', img: 'sw_stellenbosch_avenue.jpg', alt: 'A tree-lined road on a wine estate near Stellenbosch', base: 6, tags: ['food', 'nature'], full: true,
      parts: [['Morning', 'Start in Stellenbosch, with its oak-lined streets and old Cape Dutch buildings.'], ['Afternoon', 'Have a long lunch among the vines, then see Franschhoek.'], ['Evening', 'Head back to the city for a light supper.']],
      car: 'Agree on a driver who won’t be tasting, or take the tour instead.',
      ride: 'Take the day tour, so everyone can taste.',
      links: [link('tours/outside-cape-town.html#cape-winelands-day-tour', 'Cape Winelands Day Tour'), link('out-of-cape-town/cape-winelands.html', 'The Winelands, town by town')]
    },
    langa: {
      title: 'Langa, with someone who lives there', img: 'sw_langa_barber.jpg', alt: 'A barber shop and salon in Langa', base: 4, tags: ['history', 'city'],
      parts: [['Morning', 'Visit Langa, the city’s oldest township, with a resident as your guide.'], ['Afternoon', 'See the art at Zeitz MOCAA, in its carved-out grain silo.'], ['Evening', 'Have a quiet dinner on Kloof Street.']],
      links: [link('township-tours.html#langa-heritage-tour', 'Langa Heritage Tour'), link('township-tours.html#respect', 'How to visit respectfully')]
    },
    constantia: {
      title: 'Constantia wine, inside the city', img: 'sw_vineyard_grapes.jpg', alt: 'Grapes in a vineyard', base: 4, tags: ['food', 'nature'],
      parts: [['Morning', 'Walk in Kirstenbosch, the botanical garden on the slopes of the mountain.'], ['Afternoon', 'Taste wine in Constantia, about 20 minutes from the centre. Groot Constantia dates from 1685.'], ['Evening', 'Eat early and rest.']],
      summer: 'On summer Sundays, look for a sunset concert at Kirstenbosch.',
      links: [link('cape-town-food.html#constantia-wine-farms', 'Constantia Wine')]
    },
    beach: {
      title: 'A slow beach day', img: 'sw_camps_bay_from_above.jpg', alt: 'Camps Bay beach and town from above', base: 3, tags: ['beaches'], not: [6, 7, 8], summerBonus: 2, kids: 2,
      parts: [['Morning', 'Go to Clifton or Camps Bay while the sun is still kind. The Atlantic is cold, even in summer.'], ['Afternoon', 'Stay put, or cross to Muizenberg on False Bay.'], ['Evening', 'Watch the sun go down over the sea at Camps Bay.']],
      family: 'With children, choose Fish Hoek. It is a sheltered family beach on False Bay.',
      links: [link('cape-town-beaches.html', 'Beaches & Coast'), link('plan-your-trip/safety.html', 'Staying safe in the sea')]
    },
    hike: {
      title: 'Up Lion’s Head, then the sea', img: 'sw_lions_head.jpg', alt: 'Lion’s Head above Camps Bay', base: 2, tags: ['adventure', 'nature'], kids: -4,
      parts: [['Morning', 'Hike Lion’s Head for views over the city and the ocean. Go in a group and in daylight.'], ['Afternoon', 'Walk the Sea Point promenade and rest your legs.'], ['Evening', 'Have dinner in Sea Point.']],
      links: [link('cape-town-outdoors.html', 'Adventure'), link('plan-your-trip/safety.html', 'Staying safe on the mountain')]
    },
    houtbay: {
      title: 'Hout Bay and the seals', img: 'sw_hout_bay_lookout.jpg', alt: 'Someone looking out over the sea from Chapman’s Peak', base: 1, tags: ['adventure', 'nature', 'wildlife'],
      parts: [['Morning', 'Go to Hout Bay and take the short boat trip to the seal colony.'], ['Afternoon', 'See Chapman’s Peak from the viewpoint near the Hout Bay side, then eat at the harbour.'], ['Evening', 'If it’s a weekend, look in at the Bay Harbour Market. Check its hours first.']],
      links: [link('tours/around-cape-town.html#chapmans-peak-hout-bay', 'Chapman’s Peak & Hout Bay tour'), link('blog/driving-chapmans-peak.html', 'Blog: driving Chapman’s Peak')]
    },
    aquarium: {
      title: 'An easy day by the water', img: 'sw_aquarium_tank.jpg', alt: 'A guide with a microphone in front of the big tank at the Two Oceans Aquarium', base: 0, tags: ['wildlife'], kids: 7,
      parts: [['Morning', 'Visit the Two Oceans Aquarium at the Waterfront. It is a good plan in wet or windy weather.'], ['Afternoon', 'Ride the open-top bus around the city.'], ['Evening', 'Have an early supper at the harbour.']],
      links: [link('tours/around-cape-town.html#two-oceans-aquarium', 'Two Oceans Aquarium'), link('tours/around-cape-town.html#hop-on-hop-off-city-bus', 'Hop-On Hop-Off City Bus')]
    },
    whales: {
      title: 'Whales at Hermanus', img: 'sw_hermanus_from_air.jpg', alt: 'The coast at Hermanus from the air', base: 5, tags: ['wildlife', 'nature'], months: [6, 7, 8, 9, 10, 11], full: true,
      parts: [['Morning', 'Travel out to Hermanus. The drive is part of the day.'], ['Afternoon', 'Walk the cliff path and watch for southern right whales. You don’t need a boat.'], ['Evening', 'Head back to the city.']],
      ride: 'Take the day tour. It is too far for a ride app.',
      links: [link('tours/outside-cape-town.html#hermanus-whale-watching', 'Hermanus Whale Watching tour'), link('blog/hermanus-whale-season.html', 'Blog: whale season from the cliffs')]
    },
    flowers: {
      title: 'Wildflowers on the West Coast', img: 'sw_west_coast_boardwalk.jpg', alt: 'A boardwalk down to the bay in the West Coast National Park', base: 5, tags: ['nature'], months: [8, 9], full: true,
      parts: [['Morning', 'Go up the coast to the West Coast National Park. Choose a sunny day, because the flowers open for the sun.'], ['Afternoon', 'See the flowers at Postberg, then the lagoon at Langebaan.'], ['Evening', 'Head back to the city.']],
      ride: 'Take the day tour. It is too far for a ride app.',
      links: [link('tours/outside-cape-town.html#west-coast-national-park-flowers', 'West Coast National Park & Flowers tour'), link('out-of-cape-town/west-coast.html', 'The West Coast')]
    },
    safari: {
      title: 'A day on safari', img: 'sw_safari_drive.jpg', alt: 'A guide driving an open safari vehicle on a dirt road', base: 0, tags: ['wildlife', 'adventure'], full: true, dear: true, kids: 1,
      parts: [['Morning', 'Leave early for a game reserve about two hours from the city.'], ['Afternoon', 'Have lunch, then a second game drive.'], ['Evening', 'Head back to the city. It is a ten-hour day, so plan nothing else.']],
      links: [link('tours/outside-cape-town.html#game-reserve-day-safari', 'Game Reserve Day Safari')]
    },
    open: {
      title: 'A day with nothing planned', img: 'explore_season.jpg', alt: 'Table Mountain under a cloth of cloud above the city', base: -99, tags: [],
      parts: [['All day', 'Keep this one free. If wind or cloud closed the mountain earlier, this is your second chance. If not, go back to the place you liked best.']],
      links: [link('cape-town-neighbourhoods.html', 'Neighbourhoods to wander')]
    },
    gardenroute: {
      title: 'The Garden Route', len: 5, min: 10, img: 'sw_knysna_heads.jpg', alt: 'A sailing boat between the Knysna Heads', tags: ['nature', 'adventure', 'beaches', 'wildlife'],
      parts: [['Day 1', 'Travel east on the N2 to Mossel Bay or Wilderness.'], ['Day 2', 'Wilderness and Knysna: lagoons, forest and a slow lunch.'], ['Day 3', 'Plettenberg Bay, for the beaches and the Robberg walk.'], ['Day 4', 'Tsitsikamma: the forest and the Storms River bridge.'], ['Day 5', 'The way back. It is a long drive, about 600 km from Tsitsikamma.']],
      car: 'You could hire a car one way and fly home from George. Ask about the one-way fee.',
      ride: 'Take the five-day guided tour.',
      links: [link('tours/outside-cape-town.html#garden-route-5-days', 'Garden Route — 5 Days tour'), link('out-of-cape-town.html#trip-garden-route', 'The route'), link('out-of-cape-town/garden-route.html', 'The towns')]
    },
    route62: {
      title: 'Route 62 and the Karoo', len: 3, min: 8, img: 'sw_karoo_windmill.jpg', alt: 'A windmill and water tank on a dry plain', tags: ['food', 'nature', 'adventure'],
      parts: [['Day 1', 'Take the inland road through Robertson to Montagu, for wine and hot springs.'], ['Day 2', 'Barrydale and Calitzdorp, then on to Oudtshoorn.'], ['Day 3', 'See the Cango Caves, then make the long drive back.']],
      car: 'The Karoo is very hot in summer and cold on winter nights. Pack for both.',
      ride: 'Take the three-day guided tour.',
      links: [link('tours/outside-cape-town.html#route-62-oudtshoorn-3-days', 'Route 62 & Oudtshoorn — 3 Days tour'), link('out-of-cape-town.html#trip-route-62', 'The route'), link('out-of-cape-town/karoo.html', 'The towns')]
    },
    wineweekend: {
      title: 'Two days in the Winelands', len: 2, min: 7, drive: true, clash: 'winelands', img: 'sw_franschhoek_lavender.jpg', alt: 'A white cottage in a lavender field at Franschhoek', tags: ['food'],
      parts: [['Day 1', 'Stellenbosch, then over the Helshoogte Pass to Franschhoek. Sleep there.'], ['Day 2', 'A slow morning in Franschhoek, then home through Paarl.']],
      car: 'Agree on a driver who won’t be tasting.',
      links: [link('out-of-cape-town.html#trip-winelands', 'The route'), link('out-of-cape-town/cape-winelands.html', 'The towns')]
    },
    overberg: {
      title: 'Hermanus and the Overberg', len: 2, min: 7, drive: true, clash: 'whales', img: 'sw_hermanus_sunset.jpg', alt: 'Waves on the rocks at sunset', tags: ['wildlife', 'nature'], months: [6, 7, 8, 9, 10, 11],
      parts: [['Day 1', 'Take Clarence Drive along the coast to Hermanus. Watch for whales from the cliff path and sleep there.'], ['Day 2', 'Visit the village of Stanford, then drive back.']],
      links: [link('out-of-cape-town.html#trip-overberg', 'The route'), link('out-of-cape-town/overberg.html', 'The towns'), link('blog/hermanus-whale-season.html', 'Blog: whale season from the cliffs')]
    }
  };

  const summer = (m) => [11, 12, 1, 2, 3].includes(m);
  const inSeason = (day, m) => {
    // with no month chosen, seasonal days are left out
    if (day.months) return day.months.includes(m);
    return !(day.not && day.not.includes(m));
  };
  const size = (id) => DAYS[id].len || 1;

  const score = (id, a) => {
    const d = DAYS[id];
    let s = (d.base || 0) + 4 * d.tags.filter((t) => a.likes.includes(t)).length;
    if (a.who === 'family') s += d.kids || 0;
    if (d.summerBonus && summer(a.month)) s += d.summerBonus;
    if (d.dear && a.budget === 'budget') s -= 6;
    return s;
  };
  const cityRank = (a) => Object.keys(DAYS).filter((id) => !DAYS[id].len && inSeason(DAYS[id], a.month))
    .map((id, i) => ({ id, i, s: score(id, a) })).sort((x, y) => y.s - x.s || x.i - y.i).map((x) => x.id);
  const awayRank = (a) => Object.keys(DAYS).filter((id) => {
    const d = DAYS[id];
    return d.len && a.days >= d.min && inSeason(d, a.month) && !(d.drive && a.car === 'no');
  }).map((id, i) => ({ id, i, s: score(id, a) + (id === 'gardenroute' ? 5 : 0) })).sort((x, y) => y.s - x.s || x.i - y.i).map((x) => x.id);

  // the first day is the mountain, then long days out take turns with days in the city
  const arrange = (ids) => {
    const rest = ids.filter((id) => id !== 'bearings' && id !== 'open');
    const long = rest.filter((id) => DAYS[id].full);
    const short = rest.filter((id) => !DAYS[id].full);
    const out = ids.includes('bearings') ? ['bearings'] : [];
    while (long.length || short.length) {
      if (long.length) out.push(long.shift());
      if (short.length) out.push(short.shift());
    }
    if (ids.includes('open')) out.splice(Math.ceil(out.length / 2) + 1, 0, 'open');
    return out;
  };

  const build = (a, awayId) => {
    let away = awayId;
    if (away === undefined) {
      const best = awayRank(a)[0];
      // a week or more: leave the city if something suits the answers, or if there is plenty of time
      away = best && (a.days >= 9 || DAYS[best].tags.some((t) => a.likes.includes(t))) ? best : '';
    }
    let need = a.days - (away ? size(away) : 0);
    const picks = [];
    if (need >= (a.pace === 'slow' ? 4 : 6)) { picks.push('open'); need -= 1; }
    cityRank(a).filter((id) => id !== 'open' && !(away && DAYS[away].clash === id)).slice(0, need).forEach((id) => picks.push(id));
    return arrange(picks).concat(away || []);
  };

  // swap one day in the city for the next best one that is not in the plan yet
  const swapDay = (a, list, at) => {
    const away = list.find((id) => DAYS[id].len);
    const rank = cityRank(a);
    const free = rank.filter((id) => !list.includes(id) && !(away && DAYS[away].clash === id));
    if (!free.length) return list;
    const now = rank.indexOf(list[at]);
    const next = free.find((id) => rank.indexOf(id) > now) || free[0];
    return list.map((id, i) => (i === at ? next : id));
  };
  // swap the trip away for another one, and finally for staying in the city
  const swapAway = (a, list) => {
    const options = awayRank(a).concat('');
    const now = options.indexOf(list.find((id) => DAYS[id].len) || '');
    // skip any choice that would leave too few different days to fill the trip
    for (let step = 1; step < options.length; step += 1) {
      const next = build(a, options[(now + step) % options.length]);
      if (valid(a, next)) return next;
    }
    return list;
  };
  const valid = (a, list) => list.length > 0 && list.every((id, i) => Object.prototype.hasOwnProperty.call(DAYS, id) && list.indexOf(id) === i && inSeason(DAYS[id], a.month)) &&
    list.reduce((n, id) => n + size(id), 0) === a.days;

  const stay = (a) => {
    const likes = (t) => a.likes.includes(t);
    const pick = {
      budget: likes('beaches') ? ['Sea Point', 'It is close to the sea, with a long promenade.', true] : ['City Bowl', 'It is the most walkable area for sightseeing and the best value.', true],
      mid: ['City Bowl', 'It is the most walkable area for sightseeing and the best value.', true],
      upper: a.car === 'no' || a.who === 'family' ? ['V&A Waterfront', 'It is the safest area to walk at night, with restaurants on site.', true] : ['City Bowl', 'It is close to the museums and the cable car road.', true],
      luxury: likes('beaches') && a.car !== 'no' ? ['Camps Bay', 'It is for beaches and sunsets, though you will want a car.', true] : ['V&A Waterfront', 'It is the safest area to walk at night, with restaurants on site.', true]
    }[a.budget] || (likes('beaches') && a.car === 'yes' ? ['Camps Bay', 'It is for beaches and sunsets, and you will have a car.'] : ['City Bowl', 'It is the most walkable area for sightseeing and the best value.']);
    // the keys used by js/stays.js
    const area = { 'City Bowl': 'city', 'V&A Waterfront': 'waterfront', 'Sea Point': 'seapoint', 'Camps Bay': 'campsbay' }[pick[0]];
    const level = { budget: 'value', mid: 'comfort', upper: 'comfort', luxury: 'luxury' }[a.budget];
    const href = 'stays.html?area=' + area + (pick[2] && level ? '&budget=' + level : '') + '#listings';
    return { area: pick[0], why: pick[1], href };
  };

  const season = (m) => {
    if ([12, 1, 2].includes(m)) return 'This is peak summer: hot, dry, long evenings and full hotels. Book months ahead.';
    if ([3, 4, 5].includes(m)) return 'This is the local favourite: warm days, calmer wind and thinner crowds.';
    if ([6, 7, 8].includes(m)) return 'This is winter: cold and wet at times, with lower prices and whales along the coast. Keep your days flexible.';
    if ([9, 10, 11].includes(m)) return 'This is spring: milder weather, whales in Walker Bay and prices below the summer peak.';
    return 'You haven’t chosen a month, so this plan leaves out things that only happen in one season, such as whales and wildflowers.';
  };

  const WHO = { solo: 'one person', couple: 'two people', family: 'a family with children', friends: 'a group of friends' };
  const heading = (a) => (a.days === 1 ? 'One day' : a.days + ' days') + ' in Cape Town' + (a.month ? ' in ' + MONTHS[a.month - 1] : '');

  return { MONTHS, DAYS, WHO, build, swapDay, swapAway, awayRank, cityRank, valid, stay, season, heading, size, summer };
})();
if (typeof module !== 'undefined') module.exports = TripPlanner;

/* ---------- The page ---------- */
if (typeof document !== 'undefined') (() => {
  const form = document.getElementById('plannerForm');
  const out = document.getElementById('plan');
  if (!form || !out) return;
  const T = TripPlanner;
  const KEY = 'ctd-trip-plan';
  let answers, list;

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const anchor = (href, text, cls) => { const a = el('a', cls, text); a.href = href; return a; };
  const button = (text, cls, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };

  const daysInput = form.elements.d;
  const daysOut = document.getElementById('daysOut');
  const showDays = () => { daysOut.textContent = daysInput.value + (daysInput.value === '1' ? ' day' : ' days'); };
  daysInput.addEventListener('input', showDays);

  const read = () => ({
    month: Number(form.elements.m.value) || 0,
    days: Number(daysInput.value),
    who: form.elements.w.value,
    budget: form.elements.b.value,
    car: form.elements.c.value,
    pace: form.elements.p.value,
    likes: Array.from(form.querySelectorAll('[name="i"]:checked')).map((n) => n.value)
  });

  const whenLabel = (from, len) => (len > 1 ? 'Days ' + from + '–' + (from + len - 1) : 'Day ' + from);
  const extras = (day) => [day.note, answers.car === 'no' ? day.ride : day.car, answers.who === 'family' && day.family, T.summer(answers.month) && day.summer].filter(Boolean);
  const partsOf = (day) => (answers.pace === 'slow' && !day.len && !day.full ? day.parts.filter(([when]) => when !== 'Evening') : day.parts);

  const asText = () => {
    let n = 1;
    const lines = [T.heading(answers) + ', for ' + T.WHO[answers.who] + '.'];
    list.forEach((id) => { lines.push(whenLabel(n, T.size(id)) + ': ' + T.DAYS[id].title); n += T.size(id); });
    lines.push('Suggested area to stay: ' + T.stay(answers).area + '.');
    lines.push('Getting around: ' + { yes: 'I will hire a car.', no: 'I will not be driving.', unsure: 'I am not sure about driving yet.' }[answers.car]);
    return lines.join('\n');
  };

  // kept after the # so the answers are never sent to the web host
  const save = () => {
    const q = new URLSearchParams({ m: answers.month, d: answers.days, w: answers.who, b: answers.budget, c: answers.car, p: answers.pace });
    if (answers.likes.length) q.set('i', answers.likes.join('.'));
    q.set('o', list.join('.'));
    history.replaceState(null, '', '#' + q);
  };

  const render = (focusOn) => {
    out.hidden = false;
    out.replaceChildren();
    const box = el('div', 'container tp-plan');
    const head = el('div', 'tp-head');
    const h = el('h2', '', T.heading(answers));
    h.tabIndex = -1;
    head.append(h, el('p', '', T.season(answers.month)));
    if (answers.month) head.append(anchor('events-calendar.html#' + T.MONTHS[answers.month - 1].toLowerCase(), 'What’s on in ' + T.MONTHS[answers.month - 1] + ' →', 'text-link'));
    box.append(head);

    const ol = el('ol', 'tp-days');
    let n = 1;
    list.forEach((id, at) => {
      const day = T.DAYS[id];
      const len = T.size(id);
      const label = whenLabel(n, len);
      const li = el('li', 'tp-day');
      const img = el('img');
      img.src = 'images/' + day.img; img.alt = day.alt; img.loading = 'lazy';
      const body = el('div', 'tp-body');
      body.append(el('p', 'tp-when', label), el('h3', '', day.title));
      const dl = el('dl', 'tp-parts');
      partsOf(day).forEach(([when, text]) => {
        const row = el('div');
        row.append(el('dt', '', len > 1 ? 'Day ' + (n + Number(when.slice(4)) - 1) : when), el('dd', '', text));
        dl.append(row);
      });
      body.append(dl);
      extras(day).forEach((text) => body.append(el('p', 'tp-note', text)));
      const links = el('p', 'tp-links');
      day.links.forEach((l) => links.append(anchor(l.href, l.text)));
      body.append(links);
      const canSwap = (day.len ? T.swapAway(answers, list) : T.swapDay(answers, list, at)).join() !== list.join();
      const swap = button(day.len ? 'Swap this trip' : 'Swap this day', 'tp-swap', () => {
        list = day.len ? T.swapAway(answers, list) : T.swapDay(answers, list, at);
        save();
        render(at);
      });
      swap.setAttribute('aria-label', swap.textContent + ': ' + label + ', ' + day.title);
      if (canSwap) body.append(swap);
      li.append(img, body);
      ol.append(li);
      n += len;
    });
    box.append(ol);

    if (!list.some((id) => T.DAYS[id].len) && T.awayRank(answers).length) {
      const add = el('p', 'tp-add', 'You have time to leave the city for a night or more. ');
      add.append(button('Add a trip away', 'tp-swap', () => { list = T.swapAway(answers, list); save(); render(list.length - 1); }));
      box.append(add);
    }

    const s = T.stay(answers);
    const stay = el('div', 'tp-stay');
    stay.append(el('h3', '', 'Where to stay: ' + s.area), el('p', '', s.why), anchor(s.href, 'See stays in ' + s.area + ' →', 'text-link'));
    box.append(stay);

    const send = el('div', 'tp-send');
    send.append(el('h3', '', 'Happy with it?'), el('p', '', 'Send it to us as an enquiry and we’ll come back with options. Or keep the link and return to it later.'));
    const row = el('div', 'tp-actions');
    const ask = anchor('contact.html?about=trip&item=' + encodeURIComponent(T.heading(answers)) + '#contactForm', 'Send this plan', 'btn btn-primary');
    ask.addEventListener('click', () => {
      try { sessionStorage.setItem(KEY, JSON.stringify({ text: asText(), dates: (answers.month ? T.MONTHS[answers.month - 1] + ', ' : '') + answers.days + (answers.days === 1 ? ' day' : ' days'), people: { solo: '1 adult', couple: '2 adults', family: 'Family with children', friends: 'Group of friends' }[answers.who] })); } catch (e) { /* the enquiry form still opens, just without the plan */ }
    });
    const status = el('span', 'tp-status');
    status.setAttribute('role', 'status');
    row.append(ask,
      button('Copy link', 'btn btn-outline-dark', async () => {
        try { await navigator.clipboard.writeText(location.href); status.textContent = 'Link copied.'; } catch (e) { status.textContent = 'Copy the address from the top of your browser.'; }
      }),
      button('Print', 'btn btn-outline-dark', () => window.print()),
      button('Change my answers', 'tp-swap', () => { form.scrollIntoView(); form.elements.m.focus({ preventScroll: true }); }),
      status);
    send.append(row, el('p', 'tp-small', 'This plan is a starting point made from the places on this site. Check opening times, prices and the weather before you set out.'));
    box.append(send);
    out.append(box);

    if (focusOn === 'top') { out.scrollIntoView(); h.focus({ preventScroll: true }); }
    else if (typeof focusOn === 'number') {
      const target = ol.children[Math.min(focusOn, ol.children.length - 1)];
      target.classList.add('is-new');
      const next = target.querySelector('.tp-swap');
      if (next) next.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'nearest' });
    }
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    answers = read();
    list = T.build(answers);
    save();
    render('top');
  });

  // a saved or shared link brings the answers and the plan back
  const q = new URLSearchParams(location.hash.slice(1));
  if (q.has('d')) {
    const set = (name, value) => {
      const field = form.elements[name];
      if (!field || value === null) return;
      if (field instanceof RadioNodeList) { if (Array.from(field).some((r) => r.value === value)) field.value = value; } else if (field.tagName !== 'SELECT' || Array.from(field.options).some((o) => o.value === value)) field.value = value;
    };
    ['m', 'd', 'w', 'b', 'c', 'p'].forEach((k) => set(k, q.get(k)));
    const likes = (q.get('i') || '').split('.');
    form.querySelectorAll('[name="i"]').forEach((n) => { n.checked = likes.includes(n.value); });
    showDays();
    answers = read();
    const saved = (q.get('o') || '').split('.');
    list = T.valid(answers, saved) ? saved : T.build(answers);
    render('top');
  }
  showDays();
})();
