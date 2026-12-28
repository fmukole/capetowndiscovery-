// Makes lighter WebP copies of the photos in images/w/ (400, 720, 1200 and full width). Run after adding photos:
//   node .claude/finish/images.js      It needs the sharp package. New or changed photos only.
const fs = require('fs'), path = require('path'), ROOT = path.resolve(__dirname, '../..'), DIR = path.join(ROOT, 'images'), OUT = path.join(DIR, 'w');
let sharp; try { sharp = require('sharp'); } catch { sharp = require('C:/Users/Administrator/Desktop/AKUNA MATATA/node_modules/sharp'); }
sharp.concurrency(1); fs.mkdirSync(OUT, { recursive: true });
const FILE = path.join(__dirname, 'sizes.json'), S = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {};
const list = fs.readdirSync(DIR).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)), stop = Date.now() + 100000; let i = 0, made = 0, left = 0;
Promise.all(Array.from({ length: 6 }, async () => {
  while (i < list.length) {
    const f = list[i++], p = path.join(DIR, f), st = fs.statSync(p);
    if (S[f] && S[f].at === Math.round(st.mtimeMs)) continue;
    if (Date.now() > stop) { left++; continue; }
    try {
      const m = await sharp(p).metadata(), turn = m.orientation >= 5, w = turn ? m.height : m.width, h = turn ? m.width : m.height;
      const v = w >= 600 && !/^(logo|frame)/.test(f) ? [400, 720, 1200].filter((x) => x < w - 60).concat(Math.min(w, 1920)) : [];
      const buf = await fs.promises.readFile(p);
      for (const x of v) await sharp(buf).rotate().resize(x).webp({ quality: x > 1200 ? 58 : 60, effort: 5, smartSubsample: true }).toFile(path.join(OUT, `${f.replace(/\.\w+$/, '')}-${x}.webp`));
      S[f] = { at: Math.round(st.mtimeMs), w, h, v }; made++;
    } catch (e) { console.log(f, e.message); }
  }
})).then(() => { for (const f of Object.keys(S)) if (!list.includes(f)) delete S[f]; fs.writeFileSync(FILE, JSON.stringify(S)); console.log(`${made} photos done, ${left} left${left ? ': run it again' : ''}`); });
