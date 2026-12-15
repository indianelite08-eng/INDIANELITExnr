// Tiny static server that serves site/ with the SAME security headers as vercel.json,
// so tests run under the real Content-Security-Policy.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SITE = path.join(ROOT, 'site');
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.xml': 'application/xml', '.txt': 'text/plain' };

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
    const hdr = { 'content-type': TYPES[path.extname(target)] || 'application/octet-stream', 'accept-ranges': 'bytes', ...headersFor(url) };
    const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (m && status === 200) { /* audio seeking needs HTTP Range, like the real host */
      const a = m[1] === '' ? Math.max(0, body.length - +m[2]) : +m[1], z = m[1] === '' || m[2] === '' ? body.length - 1 : Math.min(+m[2], body.length - 1);
      res.writeHead(206, { ...hdr, 'content-range': `bytes ${a}-${z}/${body.length}`, 'content-length': z - a + 1 }); return res.end(body.subarray(a, z + 1));
    }
    res.writeHead(status, hdr);
    res.end(body);
  });
  return new Promise(resolve => server.listen(port, '127.0.0.1', () => resolve({ server, port: server.address().port, base: `http://127.0.0.1:${server.address().port}` })));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) startServer(Number(process.argv[2]) || 8124).then(s => console.log('serving', s.base));
