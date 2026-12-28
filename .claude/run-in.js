// Starts a Vite dev server from inside another project's folder, so that
// project's own Tailwind/PostCSS config is found.
// Usage: node .claude/run-in.js <project folder> <port>
const { spawn } = require('child_process');
const path = require('path');

const dir = process.argv[2];
const port = process.argv[3] || '5173';
const vite = path.join(dir, 'node_modules', 'vite', 'bin', 'vite.js');

const child = spawn(process.execPath, [vite, '--port', port, '--strictPort'], { cwd: dir, stdio: 'inherit' });
child.on('exit', code => process.exit(code ?? 0));
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => child.kill(sig));
