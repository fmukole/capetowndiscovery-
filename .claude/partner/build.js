// Makes Partner With Us, the registration form and Privacy and Terms, and puts the invitations into the hand-made pages.
// Run: node .claude/partner/build.js   (build-all runs it). Words of the invitations: invite.js. Categories, places and questions: server/types.js.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), at = (f) => path.join(ROOT, f);
const T = require('../../server/types.js'), { invite, form, esc } = require('./invite.js');
const svg = (n) => fs.readFileSync(at(`.claude/out-of-town/icons/${n}.svg`), 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/\s+/g, ' ').trim().replace(/<svg[^>]*>/, '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">');
const MAIL = require('../finish/settings.json').email;
const src = fs.readFileSync(at('tours.html'), 'utf8').replace(/\r\n/g, '\n'), cut = (x, y) => { const i = src.indexOf(x), j = src.indexOf(y, i); if (i < 0 || j < 0) throw Error('missing ' + x); return src.slice(i, j + y.length); };
const NAV = cut('<nav class="nav"', '\n</nav>').replace(/ aria-current="page"/g, '').replace(/class="drop-link active"/g, 'class="drop-link"'), FOOT = cut('<footer class="fx">', '</footer>');
function write(file, { title, desc, body, hidden, js }) {
  let h = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">${hidden ? '\n<meta name="robots" content="noindex, follow">' : ''}
<link rel="icon" href="images/logo-ctd-round.webp" type="image/webp">
${['style', 'footer', 'header', 'pages', 'directory', 'partner'].map((c) => `<link rel="stylesheet" href="css/${c}.css">`).join('\n')}
<title>${esc(title)} | Cape Town Discovery</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
</head>
<body>

${NAV}

<main>
${body}
</main>

${FOOT}
<script src="js/main.js"></script>${js ? `\n<script src="js/${js}"></script>` : ''}
</body>
</html>
`;
  if (file.includes('/')) h = h.replace(/(\s(?:href|src|srcset)=")(?!https?:|mailto:|tel:|#|data:|\/)/g, '$1../');
  fs.mkdirSync(path.dirname(at(file)), { recursive: true }); fs.writeFileSync(at(file), h);
}
const crumbs = (l) => `<nav class="cd-crumbs" aria-label="Breadcrumb"><ol>${l.map(([n, u]) => `<li>${u ? `<a href="${u}">${n}</a>` : `<span aria-current="page">${n}</span>`}</li>`).join('')}</ol></nav>`;
const cats = (short) => `<ul class="pw-cats">${Object.entries(T.CATEGORIES).map(([k, c]) => `<li><a href="${form({ category: k })}">${svg(c.icon)}<b>${esc(c.name)}</b>${short ? '' : `<span>${esc(c.who)}</span>`}</a></li>`).join('')}</ul>`;

/* ---------- 1. Partner With Us ---------- */
const plan = (n, who, price, items, mid) => `<article class="plan${mid ? ' plan--mid' : ''}"><h3>${n}</h3><p class="plan-who">${who}</p><p class="plan-price"><b>${price}</b> per month</p><ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul><a class="btn btn-outline-dark" href="${form({ plan: n, interest: n === 'Starter' ? '' : n === 'Growth' ? 'featured' : 'premium' })}">Register, ${n} plan</a></article>`;
write('partner-with-us.html', { title: 'Partner With Us', desc: 'Register your tourism business with Cape Town Discovery: places to stay, tours, transport, restaurants, attractions, wine farms and events. Every application is checked first.', body: `
<header class="pw-head">
  <div class="container">
    <div>
      ${crumbs([['Home', 'index.html'], ['Partner With Us']])}
      <h1>Let travellers find your business</h1>
      <p class="pw-lead">We connect people planning a trip with the hosts, guides, drivers and cooks who make it. Tell us what you offer, and we’ll place it where the right visitors are already looking.</p>
      <p class="pw-go"><a class="btn btn-primary" href="${form()}">Register your business</a><a href="#membership">See sample costs</a></p>
    </div>
    <img src="images/sw_paternoster_shop.jpg" alt="An old bicycle outside the Oep ve Koep shop in Paternoster, with red shutters and an aloe in flower" width="1100" height="825" fetchpriority="high">
  </div>
</header>

<section class="pw-sec" id="categories">
  <div class="container">
    <h2>What do you offer?</h2>
    <p class="pw-in">Choose the closest one. You can add others in the form.</p>
    ${cats()}
  </div>
</section>

<section class="pw-sec is-sand" id="how">
  <div class="container">
    <h2>How it works</h2>
    <ol class="pw-steps">
      <li><b>You apply</b>It takes about ten minutes. Applying is free.</li>
      <li><b>We check</b>We read every application ourselves. We may ask for a licence or registration.</li>
      <li><b>We agree</b>We talk about the kind of listing you want. Nothing is charged until you agree in writing.</li>
      <li><b>Visitors find you</b>Your listing goes on the pages that fit it, such as <a href="tours.html">Tours</a>, <a href="stays.html">Stays</a> or <a href="cape-town-food.html">Food &amp; Dining</a>.</li>
    </ol>
  </div>
</section>

<section class="pw-sec" id="membership">
  <div class="container">
    <h2 class="sx-h2">Membership</h2>
    <p class="sx-sample"><strong>Sample prices.</strong> These figures are placeholders and are not yet an offer.</p>
    <div class="plans">
      ${plan('Starter', 'For guides and one-vehicle operators', 'R250', ['One listing with 3 photos', 'Enquiries forwarded to you', 'Listed in one category'])}
      ${plan('Growth', 'For guesthouses and small tour companies', 'R650', ['Listing with 12 photos', 'Listed in up to 3 categories', 'One marked feature each quarter', 'Monthly enquiry report'], 1)}
      ${plan('Premium', 'For hotels, fleets and larger operators', 'R1 500', ['Unlimited photos and video', 'Every relevant category', 'Marked feature every month', 'Priority support'])}
    </div>
  </div>
</section>

<section class="section section--tint" id="partnership">
  <div class="container narrow">
    <h2 class="sx-h2">Partnership costs</h2>
    <p class="sx-sample"><strong>Sample figures</strong> in South African rand, to be confirmed.</p>
    <table class="fees">
      <thead><tr><th scope="col">Item</th><th scope="col">Cost</th></tr></thead>
      <tbody>
        <tr><th scope="row">Once-off joining fee</th><td>R500</td></tr>
        <tr><th scope="row">Commission on confirmed bookings</th><td>10%</td></tr>
        <tr><th scope="row">Featured partner placement</th><td>R900 per month</td></tr>
        <tr><th scope="row">Photo and video visit</th><td>R1 800 per visit</td></tr>
        <tr><th scope="row">Annual membership</th><td>Pay 10 months, get 12</td></tr>
      </tbody>
    </table>
    <p class="sx-note">Paid places are always labelled “Featured partner” or “Sponsored”. Would you like to tell a longer story? <a href="${form({ interest: 'editorial' })}">Ask about a sponsored article</a>.</p>
  </div>
</section>

<section class="next-step">
  <img src="images/sw_franschhoek_vineyard.jpg" alt="" loading="lazy">
  <div class="container">
    <h2>Ready to be found?</h2>
    <p>Have your contact details, a short description and a few good photos at hand.</p>
    <a href="${form()}" class="btn btn-primary">Register your business</a>
  </div>
</section>` });

/* ---------- 2. The form ---------- */
const field = ([key, label, type, must, max, auto, hint], wide) => {
  const id = 'r-' + key, tips = [hint && id + '-h', id + '-e'].filter(Boolean).join(' '), all = `id="${id}" name="${key}"${must ? ' required' : ''}${auto ? ` autocomplete="${auto}"` : ''} aria-describedby="${tips}"`;
  const box = Array.isArray(type) ? `<select ${all}><option value="">Choose…</option>${type.map((o) => `<option>${esc(o)}</option>`).join('')}</select>` : type === 'textarea' ? `<textarea ${all} rows="4" maxlength="${max}"></textarea>` : `<input ${all} type="${type === 'url' ? 'text' : type}"${type === 'url' ? ' inputmode="url" placeholder="www.example.co.za"' : ''} maxlength="${max}">`;
  return `<div class="rg-f${wide || type === 'textarea' ? ' rg-wide' : ''}"><label for="${id}">${esc(label)}${must ? '' : ' <i>(if you have one)</i>'}</label>${box}${hint ? `<p class="rg-hint" id="${id}-h">${esc(hint)}</p>` : ''}<p class="rg-e" id="${id}-e" data-error="${key}"></p></div>`;
};
const wide = new Set(['business', 'address']);
write('partner-with-us/register.html', { title: 'Register Your Tourism Business', desc: 'Tell us about your tourism business. We read every application ourselves and publish nothing without your agreement.', hidden: true, js: 'partner.js', body: `
<div class="rg" id="regPage">
  <div class="container">
    ${crumbs([['Home', 'index.html'], ['Partner With Us', 'partner-with-us.html'], ['Register']])}
    <h1>Register your business</h1>
    <p class="pw-lead">About ten minutes. It is free to apply, we read every application ourselves, and nothing appears on the site until we have both agreed.</p>
    <p class="rg-note" data-plan-note hidden>You looked at the <b></b> plan. Its price is a sample, so we will confirm the real cost with you first.</p>
    <noscript><p class="rg-note">This form needs JavaScript. You can email us instead: <a href="mailto:${MAIL}">${MAIL}</a>.</p></noscript>
    <form id="regForm" novalidate data-email="${MAIL}" data-wa="${require('../finish/settings.json').whatsapp.replace(/\D/g, '')}">
      <fieldset>
        <legend>1. What do you offer?</legend>
        <p class="rg-hint" data-came hidden>We chose this from the page you came from. You can change it.</p>
        <div class="rg-cats">${Object.entries(T.CATEGORIES).map(([k, c]) => `<label><input type="radio" name="category" value="${k}" required aria-describedby="r-cat-e" data-offer="${esc(c.offer)}" data-licence="${esc(c.licence)}">${svg(c.icon)}<span>${esc(c.name)}</span></label>`).join('')}</div>
        <p class="rg-e" id="r-cat-e" data-error="category"></p>
      </fieldset>
      <fieldset>
        <legend>2. Your business</legend>
        <div class="rg-grid">
          ${T.FIELDS.business.map((f) => field(f, wide.has(f[0]))).join('\n          ')}
        </div>
      </fieldset>
      <fieldset>
        <legend>3. Contact person</legend>
        <p class="rg-hint">Only we see this. It is never shown on the site.</p>
        <button type="button" class="rg-same" data-same>Use the business email and phone</button>
        <div class="rg-grid">
          ${T.FIELDS.contact.map((f) => field(f)).join('\n          ')}
        </div>
      </fieldset>
      <fieldset>
        <legend>4. Your services</legend>
        <div class="rg-grid">
          ${Object.entries(T.CATEGORIES).flatMap(([k, c]) => c.more.map(([d, label, options]) => `<div class="rg-f" data-for="${k}" hidden><label for="r-${k}-${d}">${esc(label)} <i>(optional)</i></label>${options ? `<select id="r-${k}-${d}" name="detail-${d}" disabled><option value="">Choose…</option>${options.map((o) => `<option>${esc(o)}</option>`).join('')}</select>` : `<input id="r-${k}-${d}" name="detail-${d}" type="text" maxlength="200" disabled>`}</div>`)).join('\n          ')}
          <div class="rg-f rg-wide"><label for="r-services">Services you offer</label><textarea id="r-services" name="services" rows="3" maxlength="1200" required aria-describedby="r-services-h r-services-e"></textarea><p class="rg-hint" id="r-services-h">Put a comma or a new line between them.</p><p class="rg-e" id="r-services-e" data-error="services"></p></div>
        </div>
      </fieldset>
      <fieldset>
        <legend>5. Places where you work</legend>
        ${Object.entries(T.PLACES).map(([g, l]) => `<p class="rg-sub">${esc(g)}</p><div class="rg-ticks">${Object.entries(l).map(([k, n]) => `<label><input type="checkbox" name="places" value="${k}">${esc(n)}</label>`).join('')}</div>`).join('\n        ')}
        <p class="rg-e" data-error="places" role="alert"></p>
        <div class="rg-f"><label for="r-areas">Exact towns or routes <i>(optional)</i></label><input id="r-areas" name="areas" type="text" maxlength="300" placeholder="Hermanus, Gansbaai, airport to City Bowl…"></div>
      </fieldset>
      <fieldset>
        <legend>6. Your listing</legend>
        <p class="rg-t">Does your business also fit here?</p>
        <div class="rg-ticks">${Object.entries(T.CATEGORIES).map(([k, c]) => `<label><input type="checkbox" name="also" value="${k}">${esc(c.name)}</label>`).join('')}</div>
        <div class="rg-grid">
          <div class="rg-f"><label for="r-interest">What would you like?</label><select id="r-interest" name="interest" aria-describedby="r-int-h">${Object.entries(T.INTERESTS).map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select><p class="rg-hint" id="r-int-h">Nothing is charged through this form.</p></div>
          <div class="rg-f"><label for="r-licence"><span data-licence>Licence or registration number</span> <i>(if you have one)</i></label><input id="r-licence" name="licence" type="text" maxlength="200"></div>
          <p class="rg-hint rg-wide" data-direct>Photos or a logo? Attach them to your WhatsApp message or email before you send it. Send only photos you have the right to use.</p>
          <div class="rg-f rg-wide" data-server hidden><label for="r-photos">Photos or logo <i>(up to five)</i></label><input id="r-photos" name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple aria-describedby="r-ph-h r-ph-e"><p class="rg-hint" id="r-ph-h">JPG, PNG or WebP. Send only photos you have the right to use.</p><p class="rg-e" id="r-ph-e" data-error="photos" role="alert"></p><ul class="rg-photos" data-photos></ul></div>
        </div>
      </fieldset>
      <div class="rg-hide" aria-hidden="true"><label>Company fax<input type="text" name="company_fax" tabindex="-1" autocomplete="off"></label></div>
      <fieldset>
        <legend>7. Agree and send</legend>
        <label class="rg-yes"><input type="checkbox" name="truth" required aria-describedby="r-truth-e"><span>These details are true, and I may act for this business.</span></label><p class="rg-e" id="r-truth-e" data-error="truth"></p>
        <label class="rg-yes"><input type="checkbox" name="consent" required aria-describedby="r-consent-e"><span>I agree to the <a href="privacy-and-terms.html#privacy" target="_blank">privacy policy</a> and the <a href="privacy-and-terms.html#terms" target="_blank">terms</a>. You may contact me about this application.</span></label><p class="rg-e" id="r-consent-e" data-error="consent"></p>
        <p class="rg-hint" data-direct>This writes your answers into a WhatsApp message or an email. Nothing reaches us until you press send there.</p>
        <div class="rg-send"><button type="submit" class="btn btn-primary" value="whatsapp" data-direct>Send by WhatsApp</button><button type="submit" class="btn btn-outline-dark" value="email" data-direct>Send by email</button><button type="submit" class="btn btn-primary" value="server" data-server hidden>Send application</button><p role="status" data-status></p></div>
        <button type="button" class="rg-same" data-copy hidden>Copy my application</button>
      </fieldset>
    </form>
  </div>
</div>
<div class="rg-done" id="regDone" hidden>
  <div class="container">
    <h1 tabindex="-1">Thank you, we have your application</h1>
    <p class="pw-lead">Please keep this reference. You will need it if you write to us.</p>
    <p class="rg-ref" data-ref></p>
    <ol class="pw-steps"><li><b>We read it</b>Your details stay private while we check them.</li><li><b>We write to you</b>We reply to <span data-mail></span>, also if we need anything else.</li><li><b>You decide</b>Your listing goes on the site only when we have both agreed.</li></ol>
    <p class="pw-go" style="margin-top:32px"><a class="btn btn-primary" href="index.html">Go to the home page</a><a href="mailto:${MAIL}">Email us</a></p>
  </div>
</div>` });

/* ---------- 3. Privacy and Terms ---------- */
const GA = require('../finish/settings.json').ga; // the analytics wording appears only once an ID is filled in
write('privacy-and-terms.html', { title: 'Privacy Policy and Terms', desc: 'What Cape Town Discovery does with personal information, your rights, and the terms for travellers and for tourism businesses that register.', body: `
<div class="rg"><div class="container pw-text">
  ${crumbs([['Home', 'index.html'], ['Privacy and Terms']])}
  <h1>Privacy policy and terms</h1>
  <p class="pw-lead">In plain words: what we do with your details, and what you can expect from us. Last changed on 1 January 2027.</p>

  <h2 id="privacy">Privacy policy</h2>
  <p>We follow South Africa’s Protection of Personal Information Act (POPIA). Questions and requests go to <a href="mailto:${MAIL}">${MAIL}</a>.</p>
  <h3>If you visit the site</h3>
  <p>You don’t need an account, and ${GA ? 'we don’t use advertising cookies. If you allow it, Google Analytics sets cookies and tells us which pages are visited and which contact buttons are used. Nothing is sent to it unless you allow it. <button type="button" data-cookie-choice>Change your cookie choice</button>.' : 'we don’t use advertising or tracking cookies.'} Your trip plan, your travel dates and your checklist are kept in your own browser. The map on our contact page comes from Google and videos may come from YouTube; both have their own privacy rules.</p>
  <h3>If you register a business</h3>
  <p>The form writes your answers into a WhatsApp message or an email, which you send to us yourself; WhatsApp and your email provider have their own privacy rules. We keep what you send: the business details, the contact person’s name, position, email and phone, any licence number, and your photos. We use them to check your application, to contact you about it and, if we both agree, to publish your listing.</p>
  <h3>What becomes public</h3>
  <p>Nothing, until we have approved the business and agreed it with you. Then visitors see the business name, description, services, town, website and photos. We never publish the contact person’s details, the licence number, the business email or the phone numbers. Visitors ask through us.</p>
  <h3>Who sees it</h3>
  <p>Applications are kept apart from the public site, and only the people who run Cape Town Discovery can open them. We don’t sell your details.</p>
  <h3>Your rights</h3>
  <ul><li>Ask what we hold about you, and get a copy.</li><li>Ask us to correct it.</li><li>Ask us to delete it, or withdraw your agreement at any time.</li><li>Complain to the <a href="https://inforegulator.org.za/" target="_blank" rel="noopener">Information Regulator</a>.</li></ul>

  <h2 id="terms">Terms</h2>
  <h3>For travellers</h3>
  <p>We help you find and compare. We are a go-between: the hotel, guide or driver you choose provides the service, and your agreement is with them. Prices, times and rules change, so confirm them before you pay.</p>
  <h3>For businesses that register</h3>
  <ul>
    <li>Your details must be true, and you must be allowed to act for the business.</li>
    <li>You must hold the licences and insurance your work needs.</li>
    <li>You must have the right to the photos and words you send. You let us show them on this site for as long as you are listed.</li>
    <li>Applying is free and does not promise a listing. We may ask for more, or say no.</li>
    <li>We may shorten or correct your text, and we may take a listing down if something turns out to be wrong.</li>
    <li>We charge nothing unless you have agreed to the cost in writing.</li>
    <li>Paid places are always labelled, so visitors can tell them apart.</li>
    <li>You can ask us to change or remove your listing at any time.</li>
  </ul>
  <p style="margin-top:32px"><a class="btn btn-primary" href="${form()}">Register your business</a></p>
</div></div>` });

/* ---------- 4. The old address ---------- */
fs.writeFileSync(at('partner.html'), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex">
<title>This page has moved | Cape Town Discovery</title>
<script>location.replace(location.hash === '#partner-form' ? 'partner-with-us/register.html' : 'partner-with-us.html' + location.hash);</script>
<noscript><meta http-equiv="refresh" content="0; url=partner-with-us.html"></noscript>
</head>
<body><p>This page has moved. <a href="partner-with-us.html">Go to Partner With Us</a>.</p></body>
</html>
`);

/* ---------- 5. Into the hand-made pages, between <!-- invite --> and <!-- /invite --> ---------- */
const panel = `<div class="pt-form pw-panel"><h3>What do you offer?</h3>${cats(true)}<a class="btn btn-primary btn-block" href="${form()}">Register your business</a></div>`;
let n = 0;
for (const f of ['explore-cape-town', ...['neighbourhoods', 'attractions', 'beaches', 'food', 'culture', 'shopping', 'outdoors', 'whats-on'].map((k) => 'cape-town-' + k), 'events-calendar', 'stories', 'index', 'contact']) {
  const raw = fs.readFileSync(at(f + '.html'), 'utf8'), crlf = raw.includes('\r\n'); let h = raw.replace(/\r\n/g, '\n');
  const i = h.indexOf('<!-- invite -->'), j = h.indexOf('<!-- /invite -->'); if (i < 0 || j < i) throw Error(`${f}.html has no place for the invitation`);
  h = h.slice(0, i) + '<!-- invite -->\n' + (f === 'index' || f === 'contact' ? panel : invite(f)) + '\n' + h.slice(j);
  h = crlf ? h.replace(/\n/g, '\r\n') : h; if (h !== raw) { fs.writeFileSync(at(f + '.html'), h); n++; }
}
/* ---------- 6. The page map in PROVIDERS.md ---------- */
{
  const { LIST } = require('./invite.js'), doc = fs.readFileSync(at('PROVIDERS.md'), 'utf8'), i = doc.indexOf('<!-- map -->'), j = doc.indexOf('<!-- /map -->');
  const where = (k) => /^cape-town-|^out-of-cape-town\//.test(k) ? 'Near the end, after “Where next?”' : k === 'journey' ? 'After “Where to sleep”' : /^beyond-the-cape\//.test(k) ? 'After the places to stay' : /tours/.test(k) ? 'After the tours' : 'After the list of places';
  const rows = Object.entries(LIST).map(([k, x]) => `| ${k === 'journey' ? 'the seven journey pages' : '/' + k} | ${x.category ? T.CATEGORIES[x.category].name : 'Any'}${x.more || x.others ? ', with links to others' : ''} | ${x.title} **${x.button}** | ${x.at || where(k)} | ${x.category || (x.interest ? 'any, interest: ' + x.interest : 'any')}${x.place ? ', ' + x.place : ''} |`);
  fs.writeFileSync(at('PROVIDERS.md'), doc.slice(0, i) + '<!-- map -->\n| Page | Who it is for | Invitation and button | Where it sits | Opens |\n|---|---|---|---|---|\n| / and /contact | All eight categories | What do you offer? **Register your business** | Partner With Us section | the category clicked |\n' + rows.join('\n') + '\n' + doc.slice(j));
}
console.log(`Three partner pages made; invitations written into ${n} hand-made pages.`);
if (!process.env.CTD_ALL) for (const k of ['search', 'finish']) require('child_process').execFileSync(process.execPath, [at(`.claude/${k}/build.js`)], { stdio: 'inherit' });
