// Applications from tourism businesses: receive, check, keep private, review, publish. No packages needed.
// Private data (applications, photos, the password) lives OUTSIDE the website folder, so uploading the site can never publish it.
//   CTD_DATA    where private data is kept     (default: a folder beside the website folder)
//   CTD_PUBLIC  where approved listings go     (default: the website folder)
//   CTD_PROXY=1 set this on a host that puts a proxy in front, so visitors are told apart by their real address
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const T = require('./types.js');
const ROOT = path.resolve(__dirname, '..');
const DATA = path.resolve(process.env.CTD_DATA || path.join(ROOT, '..', 'DISCOVERY CAPE TOWN PRIVATE DATA'));
const PUBLIC = path.resolve(process.env.CTD_PUBLIC || ROOT), PROXY = process.env.CTD_PROXY === '1';
if (DATA === ROOT || DATA.startsWith(ROOT + path.sep)) throw Error('CTD_DATA must be outside the website folder');
const APPS = path.join(DATA, 'applications'), FILES = path.join(DATA, 'photos'), KEY = path.join(DATA, 'admin.json');
const now = () => new Date().toISOString(), hex = (n) => crypto.randomBytes(n).toString('hex');
const ready = () => [DATA, APPS, FILES].forEach((d) => fs.mkdirSync(d, { recursive: true, mode: 0o700 }));
/* written to a second file first, so a power cut can never leave half a record */
const save = (file, value) => { fs.mkdirSync(path.dirname(file), { recursive: true }); const t = `${file}.${hex(4)}.tmp`; fs.writeFileSync(t, JSON.stringify(value, null, 2), { mode: 0o600 }); fs.renameSync(t, file); };
const read = (file) => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return null; } };
const okId = (id) => /^[a-f0-9]{24}$/.test(id), one = (id) => okId(id) ? read(path.join(APPS, id + '.json')) : null;
const all = () => fs.existsSync(APPS) ? fs.readdirSync(APPS).filter((f) => /^[a-f0-9]{24}\.json$/.test(f)).map((f) => read(path.join(APPS, f))).filter(Boolean).sort((a, b) => b.createdAt.localeCompare(a.createdAt)) : [];

/* ---------- Checking what was typed ---------- */
const text = (v, max, lines) => typeof v !== 'string' ? '' : v.normalize('NFC').replace(lines ? /[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g : /[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g, ' ').trim().slice(0, max + 1);
const good = { email: (v) => /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[a-z]{2,}$/i.test(v), tel: (v) => /^\+?[\d\s().-]+$/.test(v) && v.replace(/\D/g, '').length >= 7 && v.replace(/\D/g, '').length <= 15 };
const web = (v) => { try { const u = new URL(/^[a-z][a-z\d+.-]*:/i.test(v) ? v : 'https://' + v); return /^https?:$/.test(u.protocol) && /\.[a-z]{2,}$/i.test(u.hostname) && !u.username && !u.password ? u.href : null; } catch (e) { return null; } };
const list = (v, known) => [...new Set(Array.isArray(v) ? v : [])].filter((k) => typeof k === 'string' && Object.hasOwn(known, k));
const lines = (v) => [...new Set(text(v, 1200, true).split(/[\n,;]+/).map((s) => s.trim().slice(0, 80)).filter(Boolean))].slice(0, 20);
/* the first letters of a real photo; the name a visitor gives a file is never trusted */
const kind = (b) => b.length > 12 && (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff ? 'jpg' : b.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')) ? 'png' : b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP' ? 'webp' : '');

function check(p) {
  const errors = {}, out = { business: {}, contact: {} };
  for (const part of ['business', 'contact']) for (const [key, label, type, must, max] of T.FIELDS[part]) {
    let v = text(p[key], max, type === 'textarea');
    if (!v) { if (must) errors[key] = `Please fill in: ${label.toLowerCase()}.`; out[part][key] = ''; continue; }
    if (v.length > max) errors[key] = `Please keep this under ${max} letters.`;
    else if (Array.isArray(type) && !type.includes(v)) errors[key] = 'Please choose one from the list.';
    else if (type === 'email' && !good.email(v)) errors[key] = 'This email address does not look complete.';
    else if (type === 'tel' && !good.tel(v)) errors[key] = 'Please give a phone number with its area or country code.';
    else if (type === 'url') { const u = web(v); if (u) v = u; else errors[key] = 'This web address does not look right.'; }
    out[part][key] = v;
  }
  if (!errors.description && out.business.description.length < 40) errors.description = 'Please tell us a little more: at least 40 letters.';
  if (!errors.description && (out.business.description.match(/https?:\/\//gi) || []).length > 2) errors.description = 'Please leave links out of the description.';
  const main = Object.hasOwn(T.CATEGORIES, String(p.category)) ? p.category : '';
  if (!main) errors.category = 'Please choose the category that fits best.';
  out.categories = main ? [...new Set([main, ...list(p.also, T.CATEGORIES)])] : [];
  out.places = list(p.places, T.PLACE); if (!out.places.length) errors.places = 'Please choose at least one place where you work.';
  out.services = lines(p.services); if (!out.services.length) errors.services = 'Please list at least one service.';
  out.areas = text(p.areas, 300);
  out.details = {}; if (main) for (const [k, , options] of T.CATEGORIES[main].more) { const v = text(p.details && p.details[k], 200); if (v && (!options || options.includes(v))) out.details[k] = v.slice(0, 200); }
  out.licence = text(p.licence, 200).slice(0, 200); out.plan = ['Starter', 'Growth', 'Premium'].includes(p.plan) ? p.plan : '';
  out.interest = Object.hasOwn(T.INTERESTS, String(p.interest)) ? p.interest : 'free';
  if (p.consent !== true) errors.consent = 'Please agree to the privacy policy and terms so that we may read your application.';
  if (p.truth !== true) errors.truth = 'Please confirm that you may act for this business.';
  const photos = []; const sent = Array.isArray(p.photos) ? p.photos : [];
  if (sent.length > T.PHOTOS.most) errors.photos = `Please send no more than ${T.PHOTOS.most} photos.`;
  else for (const s of sent) { const b = typeof s === 'string' ? Buffer.from(s, 'base64') : Buffer.alloc(0), t = kind(b); if (!t) errors.photos = 'Photos must be JPG, PNG or WebP.'; else if (b.length > T.PHOTOS.bytes) errors.photos = 'One of the photos is too big. Each may be 4 MB.'; else photos.push([b, t]); }
  return { errors, out, photos };
}

/* ---------- Publishing: only approved businesses the owner has switched on, and only these fields ---------- */
const publicId = (a) => crypto.createHash('sha256').update(a.id).digest('hex').slice(0, 12);
function publish() {
  const dir = path.join(PUBLIC, 'images', 'providers'), keep = new Set();
  const shown = all().filter((a) => a.status === 'approved' && a.published).map((a) => {
    const id = publicId(a);
    const photos = a.photos.filter((f) => f.show).map((f, i) => { const name = `${id}-${f.key}.${f.type}`; fs.mkdirSync(dir, { recursive: true }); fs.copyFileSync(path.join(FILES, a.id, `${f.key}.${f.type}`), path.join(dir, name)); keep.add(name); return `images/providers/${name}`; });
    return { id, name: a.business.business, categories: a.categories, kind: a.details.kind || '', places: a.places, city: a.business.city, country: a.business.country, description: a.business.description, services: a.services, areas: a.areas, website: a.business.website, photos, listing: a.listing, featured: a.featured };
  }).sort((a, b) => b.featured - a.featured || a.name.localeCompare(b.name));
  save(path.join(PUBLIC, 'data', 'providers.json'), shown);
  if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir)) if (/^[a-f0-9]{12}-[a-f0-9]{8}\.(jpg|png|webp)$/.test(f) && !keep.has(f)) fs.unlinkSync(path.join(dir, f));
}

/* ---------- Limits, form passes and sessions ---------- */
const hits = new Map(), used = new Map(), sessions = new Map(), HOUR = 36e5; let secret = null;
setInterval(() => { const t = Date.now(); for (const m of [used, sessions]) for (const [k, v] of m) if (v < t) m.delete(k); for (const [k, v] of hits) if (!v.some((x) => x > t - HOUR)) hits.delete(k); }, 6e5).unref();
const recent = (k, span) => (hits.get(k) || []).filter((x) => x > Date.now() - span), mark = (k) => hits.set(k, [...recent(k, HOUR), Date.now()]);
const ip = (q) => PROXY ? String(q.headers['x-forwarded-for'] || '').split(',').pop().trim() || q.socket.remoteAddress : q.socket.remoteAddress;
const sign = (s) => { if (!secret) { ready(); const f = path.join(DATA, 'form.key'); if (!fs.existsSync(f)) fs.writeFileSync(f, hex(32), { mode: 0o600 }); secret = fs.readFileSync(f, 'utf8'); } return crypto.createHmac('sha256', secret).update(s).digest('hex'); };
const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const pass = () => { const s = `${Date.now()}.${hex(8)}`; return `${s}.${sign(s)}`; };
const passAge = (p) => { const [t, r, m] = String(p).split('.'); return m && same(m, sign(`${t}.${r}`)) && !used.has(`${t}.${r}`) ? Date.now() - Number(t) : -1; };
const hash = (pw, salt) => new Promise((ok, no) => crypto.scrypt(pw, salt, 64, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (e, k) => e ? no(e) : ok(k.toString('hex'))));
const cookie = (q) => (/(?:^|;\s*)ctd_admin=([a-f0-9]{64})/.exec(q.headers.cookie || '') || [])[1];
const inside = (q) => { const c = cookie(q); return !!c && (sessions.get(c) || 0) > Date.now(); };
/* the first password can only be chosen on the computer that runs the site, never over the internet */
const home = (q) => /^(127\.0\.0\.1|::1|::ffff:127\.0\.0\.1)$/.test(q.socket.remoteAddress) && /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(q.headers.host || '') && !q.headers['x-forwarded-for'] && !q.headers.forwarded;
const ours = (q) => { const o = q.headers.origin; if (!o) return q.headers['sec-fetch-site'] !== 'cross-site'; try { return new URL(o).host === q.headers.host; } catch (e) { return false; } };

const send = (r, code, value, more = {}) => { r.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...more }); r.end(JSON.stringify(value)); };
const body = (q, max) => new Promise((ok, no) => {
  if (!/^application\/json\b/.test(q.headers['content-type'] || '')) return no({ code: 415, error: 'Not accepted.' });
  if (Number(q.headers['content-length']) > max) return no({ code: 413, error: 'That is too much to send at once. Please use fewer or smaller photos.' });
  let n = 0; const parts = [];
  q.on('data', (c) => { n += c.length; if (n > max) { no({ code: 413, error: 'That is too much to send at once. Please use fewer or smaller photos.' }); q.pause(); } else parts.push(c); });
  q.on('end', () => { try { const v = JSON.parse(Buffer.concat(parts)); if (!v || typeof v !== 'object' || Array.isArray(v)) throw 0; ok(v); } catch (e) { no({ code: 400, error: 'We could not read that.' }); } }); q.on('error', no);
});
const letIn = (q, r) => { const s = hex(32); sessions.set(s, Date.now() + 8 * HOUR); const safe = PROXY && q.headers['x-forwarded-proto'] === 'https'; send(r, 200, { in: true }, { 'Set-Cookie': `ctd_admin=${s}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800${safe ? '; Secure' : ''}` }); };

/* ---------- One application arrives ---------- */
async function apply(q, r) {
  if (recent('try' + ip(q), HOUR).length >= 40 || recent('apply' + ip(q), HOUR).length >= 5) return send(r, 429, { error: 'Several applications have come from this connection. Please try again in an hour.' });
  mark('try' + ip(q));
  const p = await body(q, 30 * 1024 * 1024), age = passAge(p.pass);
  if (p.company_fax) return send(r, 400, { error: 'We could not accept this form. Please email us instead.' }); // a field people never see; only robots fill it in
  if (age < 3000 || age > 12 * HOUR) return send(r, 400, { error: 'This page has been open too long, or was sent too quickly. Please press the button again.', renew: true });
  const { errors, out, photos } = check(p);
  if (Object.keys(errors).length) return send(r, 422, { error: 'Some answers need another look.', errors });
  const again = all().some((a) => a.business.business.toLowerCase() === out.business.business.toLowerCase() && a.business.email.toLowerCase() === out.business.email.toLowerCase() && Date.now() - Date.parse(a.createdAt) < 24 * HOUR);
  if (again) return send(r, 409, { error: 'We already received an application from this business today. There is no need to send it again.' });
  used.set(String(p.pass).split('.').slice(0, 2).join('.'), Date.now() + 13 * HOUR); mark('apply' + ip(q));
  ready(); const id = hex(12), ref = 'CTD-' + Array.from(crypto.randomBytes(6), (b) => '23456789ABCDEFGHJKMNPQRSTUVWXYZ'[b % 31]).join('');
  const kept = photos.map(([b, type]) => { const key = hex(4); fs.mkdirSync(path.join(FILES, id), { recursive: true, mode: 0o700 }); fs.writeFileSync(path.join(FILES, id, `${key}.${type}`), b, { mode: 0o600 }); return { key, type, bytes: b.length, show: true }; });
  /* owner: empty until businesses get their own login, so that part can be added without changing the records */
  save(path.join(APPS, id + '.json'), { id, ref, version: 1, createdAt: now(), updatedAt: now(), status: 'submitted', published: false, listing: 'free', featured: false, owner: null, ...out, photos: kept, consent: { privacyAndTerms: now(), mayActForBusiness: true }, notes: '', history: [{ at: now(), status: 'submitted', by: 'business' }] });
  send(r, 201, { ref });
}

/* ---------- The owner changes an application ---------- */
function change(a, p) {
  const was = a.status, wasOn = a.published;
  if (p.status !== undefined) { if (!Object.hasOwn(T.STATUSES, String(p.status))) return 'Unknown status.'; a.status = p.status; }
  if (p.listing !== undefined) { if (!Object.hasOwn(T.LISTINGS, String(p.listing))) return 'Unknown kind of listing.'; a.listing = p.listing; }
  if (p.featured !== undefined) a.featured = p.featured === true;
  if (p.notes !== undefined) a.notes = text(p.notes, 4000, true).slice(0, 4000);
  if (p.description !== undefined) { const d = text(p.description, 1200, true); if (d.length < 40 || d.length > 1200) return 'The description must be 40 to 1200 letters.'; a.business.description = d; }
  if (p.categories !== undefined) { const c = list(p.categories, T.CATEGORIES); if (!c.length) return 'Choose at least one category.'; a.categories = c; }
  if (p.places !== undefined) { const c = list(p.places, T.PLACE); if (!c.length) return 'Choose at least one place.'; a.places = c; }
  if (p.showPhotos !== undefined) a.photos.forEach((f) => { f.show = Array.isArray(p.showPhotos) && p.showPhotos.includes(f.key); });
  if (p.published !== undefined) { if (p.published === true && a.status !== 'approved') return 'Approve this business before you show it on the site.'; a.published = p.published === true; }
  if (a.status !== 'approved') a.published = false;
  if (was !== a.status) a.history.push({ at: now(), status: a.status, by: 'owner' });
  if (wasOn !== a.published) a.history.push({ at: now(), status: a.published ? 'shown on the site' : 'taken off the site', by: 'owner' });
  a.updatedAt = now(); return '';
}

async function handle(q, r, url) {
  const p = url.pathname, get = q.method === 'GET', post = q.method === 'POST';
  if (get && (p === '/admin' || p === '/admin/')) {
    r.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', 'X-Frame-Options': 'DENY', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Content-Security-Policy': "default-src 'none'; style-src 'self' 'unsafe-inline'; script-src 'self'; font-src 'self'; img-src 'self'; connect-src 'self'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'" });
    fs.createReadStream(path.join(__dirname, 'admin.html')).pipe(r); return true;
  }
  if (get && p === '/admin.js') { r.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-store' }); fs.createReadStream(path.join(__dirname, 'admin.js')).pipe(r); return true; }
  if (!p.startsWith('/api/')) return false;
  try {
    if (!get && !ours(q)) return send(r, 403, { error: 'Not accepted.' }), true;
    if (get && p === '/api/providers/pass') return send(r, 200, { pass: pass() }), true;
    if (post && p === '/api/providers/apply') return await apply(q, r), true;
    if (get && p === '/api/admin/state') return send(r, 200, { in: inside(q), setup: !fs.existsSync(KEY), home: home(q) }), true;
    if (post && p === '/api/admin/setup') {
      if (fs.existsSync(KEY) || !home(q)) return send(r, 403, { error: 'Not allowed.' }), true;
      const { password } = await body(q, 4096); if (typeof password !== 'string' || password.length < 12 || password.length > 200) return send(r, 422, { error: 'Use at least 12 letters. A short sentence works well.' }), true;
      ready(); const salt = hex(16); fs.writeFileSync(KEY, JSON.stringify({ salt, hash: await hash(password, salt) }), { mode: 0o600, flag: 'wx' }); return letIn(q, r), true;
    }
    if (post && p === '/api/admin/login') {
      if (recent('login' + ip(q), 9e5).length >= 6) return send(r, 429, { error: 'Too many tries. Please wait 15 minutes.' }), true;
      mark('login' + ip(q)); const k = read(KEY), { password } = await body(q, 4096);
      if (!k || typeof password !== 'string' || !same(await hash(password.slice(0, 200), k.salt), k.hash)) return send(r, 401, { error: 'That password is not right.' }), true;
      hits.delete('login' + ip(q)); return letIn(q, r), true;
    }
    if (p.startsWith('/api/admin/')) {
      if (!inside(q)) return send(r, 401, { error: 'Please sign in.' }), true;
      if (post && p === '/api/admin/logout') { sessions.delete(cookie(q)); return send(r, 200, { in: false }, { 'Set-Cookie': 'ctd_admin=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0' }), true; }
      if (get && p === '/api/admin/applications') return send(r, 200, { applications: all(), types: { CATEGORIES: T.CATEGORIES, PLACE: T.PLACE, INTERESTS: T.INTERESTS, STATUSES: T.STATUSES, LISTINGS: T.LISTINGS } }), true;
      let m = /^\/api\/admin\/photo\/([a-f0-9]{24})\/([a-f0-9]{8})$/.exec(p);
      if (get && m) { const a = one(m[1]), f = a && a.photos.find((x) => x.key === m[2]); if (!f) return send(r, 404, { error: 'Not found.' }), true; r.writeHead(200, { 'Content-Type': f.type === 'jpg' ? 'image/jpeg' : 'image/' + f.type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); fs.createReadStream(path.join(FILES, a.id, `${f.key}.${f.type}`)).on('error', () => r.destroy()).pipe(r); return true; }
      m = /^\/api\/admin\/applications\/([a-f0-9]{24})$/.exec(p);
      if (m && (post || q.method === 'DELETE')) {
        if (!one(m[1])) return send(r, 404, { error: 'This application no longer exists.' }), true;
        if (post) { const p2 = await body(q, 65536), a = one(m[1]); if (!a) return send(r, 404, { error: 'This application no longer exists.' }), true; const bad = change(a, p2); if (bad) return send(r, 422, { error: bad }), true; save(path.join(APPS, a.id + '.json'), a); publish(); return send(r, 200, { application: a }), true; }
        fs.unlinkSync(path.join(APPS, m[1] + '.json')); fs.rmSync(path.join(FILES, m[1]), { recursive: true, force: true }); publish(); return send(r, 200, { gone: true }), true;
      }
    }
    send(r, 404, { error: 'Not found.' });
  } catch (e) {
    if (e && e.code && e.error) send(r, e.code, { error: e.error }, { Connection: 'close' });
    else { console.error('providers:', e && e.message); if (!r.headersSent) send(r, 500, { error: 'Something went wrong on our side. Nothing was sent. Please try again.' }); }
  }
  return true;
}
module.exports = { handle, check, DATA };
