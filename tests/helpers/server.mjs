// Tiny static server that serves site/ with the SAME security headers as vercel.json,
// so tests run under the real Content-Security-Policy.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SITE = path.join(ROOT, 'site');
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.xml': 'application/xml', '.txt': 'text/plain' };

function headersFor(url) {
  const h = {};
  for (const rule of cfg.headers) {
    const re = new RegExp('^' + rule.source.replace(/\(\.\*\)/g, '.*').replace(/\//g, '\\/') + '$');
    if (rule.source === '/(.*)' || re.test(url)) for (const x of rule.headers) h[x.key.toLowerCase()] = x.value;
  }
  return h;
}

export function startServer(port = 0) {
  const server = http.createServer((req, res) => {
    let url = decodeURIComponent(req.url.split('?')[0]);
    for (const r of cfg.redirects || []) if (r.source === url) { res.writeHead(301, { location: r.destination }); return res.end(); }
    const rewritten = url === '/control-room' ? '/admin.html' : url === '/' ? '/index.html' : url;
    const file = path.join(SITE, path.normalize(rewritten));
    let status = 200, target = file;
    if (!file.startsWith(SITE) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { status = 404; target = path.join(SITE, '404.html'); }
    const body = fs.readFileSync(target);
    res.writeHead(status, { 'content-type': TYPES[path.extname(target)] || 'application/octet-stream', ...headersFor(url) });
    res.end(body);
  });
  return new Promise(resolve => server.listen(port, '127.0.0.1', () => resolve({ server, port: server.address().port, base: `http://127.0.0.1:${server.address().port}` })));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) startServer(Number(process.argv[2]) || 8124).then(s => console.log('serving', s.base));
