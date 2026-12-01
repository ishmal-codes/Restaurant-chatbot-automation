// Local server for your laptop:  npm start  ->  http://localhost:3000
// It serves the website from /public and runs the same chat code as Vercel/Netlify.
const http = require('http');
const fs = require('fs');
const path = require('path');

// Load .env (tiny parser, so no extra packages are needed)
try {
  fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split(/\r?\n/).forEach((line) => {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !line.trim().startsWith('#') && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  });
} catch (e) {
  console.warn('No .env file found. Copy .env.example to .env and add your free key.');
}
if (process.env.DEBUG_ERRORS === undefined) process.env.DEBUG_ERRORS = '1'; // show errors while developing

const { handleChat } = require('./lib/chat-core');
const PUBLIC = path.join(__dirname, 'public');
const PORT = Number(process.env.PORT) || 3000;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon' };

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');

  if (url.pathname === '/api/chat') {
    let raw = '';
    req.on('data', (c) => { raw += c; if (raw.length > 100000) req.destroy(); });
    req.on('end', async () => {
      let body = {};
      try { body = raw ? JSON.parse(raw) : {}; } catch (e) { /* ignore */ }
      const out = await handleChat({ method: req.method, body, headers: req.headers, ip: req.socket.remoteAddress });
      res.writeHead(out.status, { 'Content-Type': 'application/json', ...(out.headers || {}) });
      res.end(out.json ? JSON.stringify(out.json) : '');
    });
    return;
  }

  let rel = decodeURIComponent(url.pathname);
  if (rel.endsWith('/')) rel += 'index.html';
  const file = path.join(PUBLIC, rel);
  if (!file.startsWith(PUBLIC)) { res.writeHead(403); return res.end('Forbidden'); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  });
}).listen(PORT, () => console.log(`\n  Open  http://localhost:${PORT}\n`));
