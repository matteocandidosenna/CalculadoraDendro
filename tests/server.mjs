// Local-only test fixture for deterministic network failures during SW installation.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';

const root = resolve('dist');
let scenario = { revision: '', failIcon: false };
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const server = createServer(async (request, response) => {
  const url = new URL(request.url, 'http://127.0.0.1:4173');
  if (url.pathname === '/__test__/shutdown' && request.method === 'POST') {
    response.writeHead(204).end();
    response.on('finish', () => {
      server.closeAllConnections();
      server.close(() => process.exit(0));
    });
    return;
  }
  if (url.pathname === '/__test__/scenario' && request.method === 'POST') {
    scenario = { revision: url.searchParams.get('revision') || '', failIcon: url.searchParams.get('failIcon') === 'true' };
    response.writeHead(204).end(); return;
  }
  if (scenario.failIcon && url.pathname === '/icon-512.png') {
    response.writeHead(503).end('Simulated interrupted download'); return;
  }
  const path = resolve(root, '.' + (url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname)));
  if (!path.startsWith(root + sep)) { response.writeHead(404).end(); return; }
  try {
    let bytes = await readFile(path);
    if (url.pathname === '/sw.js' && scenario.revision) {
      bytes = Buffer.from(bytes.toString().replace(/const VERSION = "([^"]+)";/, (_match, version) =>
        'const VERSION = "' + version + '-' + scenario.revision + '";'));
    }
    response.writeHead(200, { 'Content-Type': types[extname(path)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    response.end(bytes);
  } catch { response.writeHead(404).end(); }
}).listen(4173, '127.0.0.1');
