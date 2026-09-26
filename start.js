const { spawn, execSync } = require('child_process');
const http = require('http');
const path = require('path');

const backendDir = path.join(__dirname, 'backend');
const frontendDir = path.join(__dirname, 'frontend');
const BACKEND_PORT = 5000;
const FRONTEND_PORT = 8000;

const freePort = (port) => {
  if (process.platform !== 'win32') return;

  try {
    const output = execSync(`powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort ${port} -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }"`, {
      stdio: 'pipe'
    }).toString();
    if (output) console.log(output.trim());
  } catch (error) {
    // Ignore if no process is listening on the port.
  }
};

const openBrowser = () => {
  const command = process.platform === 'win32'
    ? 'cmd'
    : process.platform === 'darwin'
      ? 'open'
      : 'xdg-open';

  const args = process.platform === 'win32'
    ? ['/c', 'start', '', 'http://localhost:8000']
    : ['http://localhost:8000'];

  try {
    const child = spawn(command, args, { stdio: 'ignore', detached: true });
    child.unref();
  } catch (error) {
    console.warn('Could not open browser automatically:', error.message);
  }
};

const waitForServer = (url, timeoutMs = 30000) => new Promise((resolve, reject) => {
  const start = Date.now();

  const ping = () => {
    const req = http.get(url, (res) => {
      res.resume();
      resolve();
    });

    req.on('error', () => {
      if (Date.now() - start > timeoutMs) {
        reject(new Error(`Server did not become ready at ${url}`));
        return;
      }
      setTimeout(ping, 800);
    });
  };

  ping();
});

const startProcess = (name, command, args, cwd) => {
  const child = spawn(command, args, {
    cwd,
    stdio: 'inherit',
  });

  child.on('error', (error) => {
    console.error(`${name} failed to start:`, error.message);
  });

  return child;
};

console.log('Starting Netflix clone...');
freePort(BACKEND_PORT);
freePort(FRONTEND_PORT);

const backend = startProcess('Backend', 'node', ['server.js'], backendDir);
const frontend = startProcess('Frontend', process.platform === 'win32' ? 'python' : 'python3', ['-m', 'http.server', String(FRONTEND_PORT)], frontendDir);

waitForServer('http://localhost:5000/api/health')
  .then(() => waitForServer('http://localhost:8000'))
  .then(() => {
    console.log('\nApp is ready!');
    console.log('Open: http://localhost:8000');
    openBrowser();
  })
  .catch((error) => {
    console.error('\nStartup failed:', error.message);
    console.error('Make sure Node dependencies are installed and ports 5000 and 8000 are free.');
  });

const shutdown = () => {
  if (backend && !backend.killed) backend.kill();
  if (frontend && !frontend.killed) frontend.kill();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
