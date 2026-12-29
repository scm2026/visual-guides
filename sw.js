/* The app's offline layer (engine update 38, 2026-12-10). A service worker: every request the guides make comes here first.
   - A downloaded guide (the library's "Download for offline") lives in the cache "vg-g-<slug>": its page, clips.json and packs.
     Its requests are answered from there, so the app works in airplane mode.
   - /<slug>/clip/<id>: one film's narration, cut out of its pack (the phone's copy if downloaded, else a range request to the
     site). The audio player's own range requests get 206 answers, which iPhone Safari needs to play audio a worker serves.
   - The library page and versions.json come from the network when there is one, so updates show; offline, the saved copy. */
const SHELL = 'vg-shell-2', SHELL_FILES = ['/', '/index.html', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/apple-touch-icon.png'];
// Cloudflare Pages answers /index.html with a redirect to /, and a browser refuses a saved redirected answer when it opens a page
// (28 Dec 2026: the app did not open offline after the first visit). So every saved page is stored as a plain copy.
async function plain(r) { return r.redirected ? new Response(await r.blob(), {status: 200, headers: {'Content-Type': r.headers.get('Content-Type') || 'text/html; charset=utf-8'}}) : r; }
async function shell() { const c = await caches.open(SHELL); for (const u of SHELL_FILES) { try { const r = await fetch(u, {cache: 'no-store'}); if (r.ok) await c.put(u, await plain(r)); } catch (e) {} } }
self.addEventListener('install', e => { e.waitUntil(shell().then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('vg-shell-') && x !== SHELL).map(x => caches.delete(x)))).then(() => self.clients.claim())); });

const norm = p => p.endsWith('/') ? p + 'index.html' : p;
async function fromGuides(path) {   // a file of a downloaded guide
  const m = path.match(/^\/([a-z0-9-]+)\//); if (!m) return null;
  const c = await caches.open('vg-g-' + m[1]); return c.match(path);
}
async function netFirst(req, key) {
  try { const r = await fetch(req, {cache: 'no-store'}); if (r.ok && r.type === 'basic') { const c = await caches.open(SHELL); c.put(key, await plain(r.clone())); } return r; }
  catch (e) { const c = await caches.open(SHELL); return (await c.match(key)) || new Response('Offline, and this page is not saved yet.', {status: 503, headers: {'Content-Type': 'text/plain'}}); }
}
async function cacheFirst(req, path) {
  const hit = (await fromGuides(path)) || (await caches.match(path)); if (hit) return hit;
  try { return await fetch(req); }
  catch (e) {
    if (req.mode === 'navigate') { const c = await caches.open(SHELL); const lib = await c.match('/index.html'); if (lib) return lib; }
    return new Response('', {status: 504});
  }
}

// ---- clips ----
const IDX = {}, PACKS = {}, RECENT = new Map();
async function index(slug) {
  if (IDX[slug]) return IDX[slug];
  let r = await fromGuides(`/${slug}/clips.json`); if (!r) r = await fetch(`/${slug}/clips.json`);
  const j = await r.json(); IDX[slug] = j.clips; return j.clips;
}
async function clipBlob(slug, id) {
  const k = slug + '/' + id; if (RECENT.has(k)) return RECENT.get(k);
  const I = await index(slug), c = I[id]; if (!c) return null;
  const [pack, off, len, type] = c, url = `/${slug}/m/${pack}`;
  let blob = null;
  const hit = await fromGuides(url);
  if (hit) { if (!PACKS[url]) PACKS[url] = await hit.blob(); blob = PACKS[url].slice(off, off + len, type); }   // a Blob slice: the pack is not read into memory
  else {
    const r = await fetch(url, {headers: {Range: `bytes=${off}-${off + len - 1}`}});
    const b = await r.blob(); blob = r.status === 206 ? new Blob([b], {type}) : b.slice(off, off + len, type);
  }
  RECENT.set(k, blob); if (RECENT.size > 6) RECENT.delete(RECENT.keys().next().value);
  return blob;
}
async function clip(slug, id, req) {
  let blob; try { blob = await clipBlob(slug, decodeURIComponent(id)); } catch (e) { return new Response('', {status: 504}); }
  if (!blob) return new Response('', {status: 404});
  const size = blob.size, rg = /bytes=(\d*)-(\d*)/.exec(req.headers.get('Range') || '');
  const head = {'Content-Type': blob.type || 'audio/mp4', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store'};
  if (!rg) return new Response(blob, {status: 200, headers: Object.assign(head, {'Content-Length': String(size)})});
  let a = rg[1] === '' ? size - Number(rg[2]) : Number(rg[1]), z = rg[1] === '' || rg[2] === '' ? size - 1 : Math.min(size - 1, Number(rg[2]));
  if (a < 0) a = 0;
  if (a >= size) return new Response('', {status: 416, headers: {'Content-Range': `bytes */${size}`}});
  return new Response(blob.slice(a, z + 1, blob.type), {status: 206, headers: Object.assign(head, {'Content-Length': String(z - a + 1), 'Content-Range': `bytes ${a}-${z}/${size}`})});
}

self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const u = new URL(req.url); if (u.origin !== self.location.origin) return;
  const p = u.pathname;
  const cm = p.match(/^\/([a-z0-9-]+)\/clip\/([^/]+)$/); if (cm) { e.respondWith(clip(cm[1], cm[2], req)); return; }
  if (p === '/versions.json') return;                                   // the library asks the network itself
  if (p === '/' || p === '/index.html') { e.respondWith(netFirst(req, '/index.html')); return; }
  if (p === '/sw.js') return;
  if (u.searchParams.has('fresh')) return;                              // an update asks the site itself, never the saved old copy (28 Dec 2026)
  e.respondWith(cacheFirst(req, norm(p)));
});
// the library tells the worker a guide was downloaded or removed: forget what it holds in memory
self.addEventListener('message', e => { if (e.data && e.data.forget) { const s = e.data.forget; delete IDX[s]; for (const k in PACKS) if (k.startsWith('/' + s + '/')) delete PACKS[k]; RECENT.clear(); } });
