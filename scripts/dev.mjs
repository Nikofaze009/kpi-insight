import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const children = [];
let shuttingDown = false;

function stopAll(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    if (!child.killed) child.kill('SIGTERM');
  }
  setTimeout(() => process.exit(code), 250).unref();
}

function start(args, name) {
  const child = spawn(process.execPath, args, { cwd: root, stdio: 'inherit', windowsHide: true });
  children.push(child);
  child.on('error', error => {
    console.error(`${name} could not start: ${error.message}`);
    stopAll(1);
  });
  child.on('exit', code => {
    if (!shuttingDown && code !== 0) {
      console.error(`${name} exited with code ${code ?? 'unknown'}`);
      stopAll(code || 1);
    }
  });
}

process.on('SIGINT', () => stopAll(0));
process.on('SIGTERM', () => stopAll(0));
start(['server/index.js'], 'KPI-Insight API');
start(['node_modules/vite/bin/vite.js', '--host', '0.0.0.0'], 'Vite');

