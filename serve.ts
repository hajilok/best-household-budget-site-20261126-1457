// Local static development server for app/ (Node 22 standard library only).
// Usage: node serve.ts [--port 8080]

import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const appRoot = resolve(fileURLToPath(new URL('./app', import.meta.url)));
const cliArgs = process.argv.slice(2);
const portFlagIndex = cliArgs.indexOf('--port');
const parsedPort = portFlagIndex >= 0 ? Number(cliArgs[portFlagIndex + 1]) : 8080;
const listenPort = Number.isInteger(parsedPort) && parsedPort > 0 && parsedPort < 65536 ? parsedPort : 8080;

const CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
};

const server = createServer((req, res) => {
  const reqUrl = new URL(req.url ?? '/', 'http://127.0.0.1');
  let pathname: string;
  try {
    pathname = decodeURIComponent(reqUrl.pathname);
  } catch {
    res.writeHead(400).end('Bad Request');
    return;
  }
  if (pathname.endsWith('/')) pathname += 'index.html';
  const targetPath = resolve(join(appRoot, normalize(pathname)));
  if (targetPath !== appRoot && !targetPath.startsWith(appRoot + sep)) {
    res.writeHead(403).end('Forbidden');
    return;
  }
  let fileSize = 0;
  try {
    const info = statSync(targetPath);
    if (!info.isFile()) throw new Error('not a regular file');
    fileSize = info.size;
  } catch {
    res.writeHead(404).end('Not Found');
    return;
  }
  const mime = CONTENT_TYPES[extname(targetPath).toLowerCase()] ?? 'application/octet-stream';
  res.writeHead(200, {
    'content-type': mime,
    'content-length': fileSize,
    'cache-control': 'no-store',
  });
  createReadStream(targetPath).pipe(res);
});

server.listen(listenPort, '127.0.0.1', () => {
  console.log(`Serving app/ at http://127.0.0.1:${listenPort}`);
});
