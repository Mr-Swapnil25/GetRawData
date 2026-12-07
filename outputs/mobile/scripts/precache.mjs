import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve('dist');
async function files(dir) {
  const entries = await readdir(dir,{withFileTypes:true});
  const nested = await Promise.all(entries.map(e => e.isDirectory() ? files(path.join(dir,e.name)) : path.join(dir,e.name)));
  return nested.flat();
}
const entries=(await files(root)).filter(f => !f.endsWith('.map') && !f.endsWith('sw.js')).sort();
const hash=createHash('sha256');
const urls=[];
for (const file of entries) {
  const url='/'+path.relative(root,file).split(path.sep).join('/');
  urls.push(url);
  hash.update(url).update(await readFile(file));
}
const cache='getrawdata-shell-'+hash.digest('hex').slice(0,16);
await writeFile(path.join(root,'sw.js'),`
const name = ${JSON.stringify(cache)};
const paths = ${JSON.stringify(urls)};
self.addEventListener('install', event => {
  event.waitUntil(caches.open(name).then(cache => cache.addAll(paths.map(p => new Request(p,{cache:'reload'})))));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const old of await caches.keys()) if (old.startsWith('getrawdata-shell-') && old !== name) await caches.delete(old);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  const key = event.request.mode === 'navigate' ? '/index.html' : url.pathname;
  if (paths.includes(key)) event.respondWith(caches.open(name).then(async cache => (await cache.match(key)) || fetch(event.request)));
});
`);
console.log(`Cached ${urls.length} app files in ${cache}.`);
