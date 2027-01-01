// The website and its business registration, in one small server with nothing to install.
// Run: node server/index.js   -> http://localhost:4290   (PORT changes the number)
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const providers = require('./providers.js');
const root = fs.realpathSync.native(path.resolve(__dirname, '..')), port = Number(process.env.PORT) || 4290;
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
  '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json', '.xml': 'application/xml', '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
};
/* the real file behind an address, or nothing. Working files (.claude, server, notes) are never handed out */
function find(p) {
  if (/[:\\\0]/.test(p)) return null;
  const tries = p.endsWith('/') ? [p + 'index.html', p.slice(0, -1) + '.html'] : path.extname(p) ? [p] : [p + '.html'];
  for (const t of tries) {
    let f; try { f = fs.realpathSync.native(path.join(root, t)); } catch (e) { continue; }
    const parts = path.relative(root, f).split(path.sep), ext = path.extname(f).toLowerCase();
    if (parts[0] === '..' || path.isAbsolute(parts[0]) || parts.some((x) => x.startsWith('.')) || /^(server|node_modules)$/i.test(parts[0]) || !types[ext] || (ext === '.json' && parts[0] !== 'data')) continue;
    const st = fs.statSync(f); if (st.isFile()) return { f, ext, st };
  }
  return null;
}
http.createServer(async (req, res) => {
  let url, p; try { url = new URL(req.url, 'http://x'); p = decodeURIComponent(url.pathname); } catch (e) { res.writeHead(400); return res.end(); }
  if (await providers.handle(req, res, url)) return;
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
  if (/^\/blog\/?$/.test(p)) { res.writeHead(301, { Location: '/stories.html' }); return res.end(); }
  const hit = find(p), always = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin' };
  if (!hit) { const f = path.join(root, '404.html'); res.writeHead(404, { 'Content-Type': types['.html'], ...always }); return res.end(fs.existsSync(f) ? fs.readFileSync(f) : 'Not found'); }
  /* /partner-with-us/ and /partner-with-us are one page; without the slash its links stay right */
  if (p.length > 1 && p.endsWith('/') && !hit.f.endsWith('index.html')) { res.writeHead(301, { Location: '/' + url.pathname.replace(/^\/+|\/+$/g, '') + url.search }); return res.end(); }
  const { f, st } = hit, type = types[hit.ext], range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  if (range && (range[1] || range[2])) {
    const start = range[1] ? Number(range[1]) : Math.max(0, st.size - Number(range[2])), end = range[1] && range[2] ? Math.min(Number(range[2]), st.size - 1) : st.size - 1;
    if (start > end) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); }
    res.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1, ...always });
    return fs.createReadStream(f, { start, end }).pipe(res);
  }
  if (/^text|json|xml|javascript|svg/.test(type) && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) {
    res.writeHead(200, { 'Content-Type': type, 'Content-Encoding': 'gzip', 'Cache-Control': 'no-cache', Vary: 'Accept-Encoding', ...always });
    return req.method === 'HEAD' ? res.end() : fs.createReadStream(f).pipe(zlib.createGzip()).pipe(res);
  }
  res.writeHead(200, { 'Content-Type': type, 'Content-Length': st.size, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache', ...always });
  req.method === 'HEAD' ? res.end() : fs.createReadStream(f).pipe(res);
}).listen(port, () => console.log(`Serving ${root} on http://localhost:${port}`));
