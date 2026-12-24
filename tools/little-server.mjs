// Serves the repo folder on this machine, for looking at the game and photographing it.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';

const KINDS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png', '.txt': 'text/plain; charset=utf-8' };
export function serveFolder(root, port = 0, extra = {}) {
  const home = resolve(root);
  const server = createServer(async (ask, answer) => {
    let path = decodeURIComponent(new URL(ask.url, 'http://here').pathname);
    if (path.endsWith('/')) path += 'index.html';
    const file = extra[path] ?? join(home, normalize(path));
    if (!extra[path] && file !== home && !file.startsWith(home + sep)) { answer.writeHead(403).end(); return; }
    try { const body = await readFile(file); answer.writeHead(200, { 'content-type': KINDS[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' }).end(body); }
    catch { answer.writeHead(404).end('not here'); }
  });
  return new Promise((done) => server.listen(port, '127.0.0.1', () => done({ server, at: `http://127.0.0.1:${server.address().port}` })));
}
