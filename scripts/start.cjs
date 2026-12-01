const fs = require('fs');
const path = require('path');
const { spawn, spawnSync } = require('child_process');

const root = path.resolve(__dirname, '..');
const frontend = path.join(root, 'frontend');
const envFile = path.join(root, '.env');
const env = { ...process.env };

if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!match || env[match[1]] !== undefined) continue;
    let value = match[2];
    if ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    } else {
      value = value.replace(/\s+#.*$/, '');
    }
    env[match[1]] = value;
  }
}

const windows = process.platform === 'win32';
function command(program, args, cwd, sync = false) {
  const executable = windows ? 'cmd.exe' : program;
  const commandArgs = windows ? ['/d', '/s', '/c', [program, ...args].join(' ')] : args;
  const options = { cwd, env, stdio: 'inherit', windowsHide: true, detached: !windows && !sync };
  return sync ? spawnSync(executable, commandArgs, options) : spawn(executable, commandArgs, options);
}

if (!fs.existsSync(path.join(frontend, 'node_modules', '.bin', windows ? 'vite.cmd' : 'vite'))) {
  console.log('Installing frontend dependencies...');
  const install = command('npm', ['install', '--no-audit', '--no-fund'], frontend, true);
  if (install.error || install.status !== 0) {
    console.error('Could not install frontend dependencies:', install.error?.message || `exit code ${install.status}`);
    process.exit(1);
  }
}

const children = [];
let stopping = false;
function stop(code) {
  if (stopping) return;
  stopping = true;
  for (const child of children) {
    if (!child.pid || child.exitCode !== null) continue;
    try {
      if (windows) {
        spawnSync('taskkill', ['/pid', String(child.pid), '/t', '/f'], { stdio: 'ignore', windowsHide: true });
      } else {
        process.kill(-child.pid, 'SIGTERM');
      }
    } catch (_) { /* The process may already have exited. */ }
  }
  process.exit(code);
}

console.log('Starting backend and frontend. Press Ctrl+C to stop both.');
for (const [name, program, args, cwd] of [
  ['Backend', 'mvn', ['spring-boot:run'], path.join(root, 'backend')],
  ['Frontend', 'npm', ['run', 'dev', '--', '--host', 'localhost', '--strictPort'], frontend],
]) {
  const child = command(program, args, cwd);
  children.push(child);
  child.on('error', error => {
    console.error(`${name} could not start: ${error.message}`);
    stop(1);
  });
  child.on('exit', (code, signal) => {
    if (stopping) return;
    console.error(`${name} stopped (${signal || `exit code ${code}`}). Stopping the other service.`);
    stop(code || 1);
  });
}
process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));
