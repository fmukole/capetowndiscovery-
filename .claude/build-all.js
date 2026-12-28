// Remakes the whole site in the right order. Run after changing any menu, data or layout file: node .claude/build-all.js
const { execFileSync } = require('child_process'), path = require('path');
const order = ['menu', 'beyond', 'menu', 'out-of-town', 'plan', 'tours', 'stays', 'blog', 'partner', 'search', 'finish'];
for (const k of order) { process.stdout.write(`${k}: `); try { console.log(execFileSync(process.execPath, [path.join(__dirname, k, 'build.js')], { env: { ...process.env, CTD_ALL: '1' }, encoding: 'utf8' }).trim().split('\n').slice(-1)[0]); } catch (e) { console.log('FAILED\n' + (e.stderr || e.message)); process.exit(1); } }
