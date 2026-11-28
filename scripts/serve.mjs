import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../dist/', import.meta.url));
const port = Number(process.argv[2] || 4173);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.xml': 'application/xml' };

createServer(async (request, response) => {
  try {
    const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    let file = resolve(root, '.' + path);
    if (relative(root, file).startsWith('..')) throw new Error('Missing file');
    const info = await stat(file);
    if (info.isDirectory()) {
      if (!path.endsWith('/')) {
        response.writeHead(308, { Location: path + '/' }).end();
        return;
      }
      file = resolve(file, 'index.html');
    }
    const entry = await stat(file);
    if (!entry.isFile()) throw new Error('Missing file');
    response.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream', 'Content-Length': entry.size });
    if (request.method === 'HEAD') response.end();
    else createReadStream(file).pipe(response);
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Page not found.');
  }
}).listen(port, '127.0.0.1', () => console.log(`AgroQoru preview: http://127.0.0.1:${port}/`));

