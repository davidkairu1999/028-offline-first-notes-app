import { readdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import path from 'node:path'
import { log } from 'node:console'

const root = path.resolve('dist')
const files = ['index.html', ...(await readdir(path.join(root, 'assets'))).filter(name => /\.(js|css)$/.test(name)).map(name => `assets/${name}`)]
const hash = createHash('sha256')
for (const file of files) hash.update(await readFile(path.join(root, file)))
const cacheName = `project100-028-shell-${hash.digest('hex').slice(0, 16)}`
const worker = `/* Generated from this production build. Never cache unrelated project resources. */
const CACHE = ${JSON.stringify(cacheName)};
const PREFIX = 'project100-028-shell-';
const SCOPE = self.registration.scope;
const FILES = ${JSON.stringify(files)}.map(file => new URL(file, SCOPE).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  const scope = new URL(SCOPE);
  if (event.request.method !== 'GET' || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(caches.open(CACHE).then(cache => cache.match(new URL('index.html', SCOPE).href)).then(cached => cached || fetch(event.request)));
  } else if (FILES.includes(url.href)) {
    event.respondWith(caches.open(CACHE).then(cache => cache.match(url.href, { ignoreVary: true })).then(cached => cached || fetch(event.request)));
  }
});
`
await writeFile(path.join(root, 'sw.js'), worker)
log(`Offline shell: ${files.length} own static resources, cache ${cacheName}`)
