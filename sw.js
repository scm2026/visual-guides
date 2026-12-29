/* The app's offline layer (engine update 38, 2026-12-10). A service worker: every request the guides make comes here first.
   - A downloaded guide (the library's "Download for offline") lives in the cache "vg-g-<slug>": its page, clips.json and packs.
     Its requests are answered from there, so the app works in airplane mode.
   - /<slug>/clip/<id>: one film's narration, cut out of its pack (the phone's copy if downloaded, else a range request to the
     site). The audio player's own range requests get 206 answers, which iPhone Safari needs to play audio a worker serves.
   - The library page comes from the device at once, always; a newer one is fetched behind it and shows the next time. Never wait for the
     network first: on a Wi-Fi without internet a request gets no answer for a minute or more, and the app stood still (29 Dec 2026, Sid). */
const SHELL = 'vg-shell-4', SHELL_FILES = ['/', '/index.html', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/apple-touch-icon.png'];
// Cloudflare Pages answers /index.html with a redirect to /, and a browser refuses a saved redirected answer when it opens a page
// (28 Dec 2026: the app did not open offline after the first visit). So every saved page is stored as a plain copy.
async function plain(r) { return r.redirected ? new Response(await r.blob(), {status: 200, headers: {'Content-Type': r.headers.get('Content-Type') || 'text/html; charset=utf-8'}}) : r; }
const late = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('no answer')), ms))]);
async function shell() { const c = await caches.open(SHELL); for (const u of SHELL_FILES) { try { const r = await fetch(u, {cache: 'no-store'}); if (r.ok) await c.put(u, await plain(r)); } catch (e) {} }
  if (!(await c.match('/index.html'))) throw new Error('the library page is not saved: keep the old offline layer'); }   // else the old copy would be deleted and nothing would open offline
self.addEventListener('install', e => { e.waitUntil(shell().then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('vg-shell-') && x !== SHELL).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
const page = (t, body, status) => new Response(`<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t}</title><style>body{margin:0;background:#F5F6FA;color:#1E2433;font:18px/1.5 -apple-system,"Segoe UI",sans-serif}main{max-width:560px;margin:12vh auto;padding:0 24px}a{display:block;margin:14px 0;padding:16px 20px;border-radius:12px;background:#0E1D45;color:#fff;font-weight:700;text-decoration:none}</style><main><h1>${t}</h1>${body}</main></html>`, {status: status || 200, headers: {'Content-Type': 'text/html; charset=utf-8'}});
async function library(e) {
  const c = await caches.open(SHELL), hit = await c.match('/index.html');
  const fresh = fetch('/', {cache: 'no-store'}).then(async r => { if (r.ok && r.type === 'basic') await c.put('/index.html', await plain(r.clone())); return r; });
  if (hit) { e.waitUntil(fresh.catch(() => {})); return hit; }
  try { return await late(fresh, 8000); } catch (x) {   // the page itself is lost: list what is on the device
    const G = (await caches.keys()).filter(k => k.startsWith('vg-g-')).map(k => k.slice(5));
    return page('Your guides', G.map(g => `<a href="/${g}/">${g.toUpperCase()}</a>`).join('') || '<p>No internet, and no guide is saved on this device yet.</p>'); }
}

const norm = p => p.endsWith('/') ? p + 'index.html' : p;
async function fromGuides(path) {   // a file of a downloaded guide
  const m = path.match(/^\/([a-z0-9-]+)\//); if (!m) return null;
  const c = await caches.open('vg-g-' + m[1]); return c.match(path);
}
async function cacheFirst(req, path) {
  const hit = (await fromGuides(path)) || (await caches.match(path)); if (hit) return hit;
  try { return req.mode === 'navigate' ? await late(fetch(req), 12000) : await fetch(req); }
  catch (e) {
    if (req.mode === 'navigate') return page('This guide is not on your device yet', '<p>There is no internet right now. Open the app once with internet and tap Download for this guide. Then it works offline.</p><a href="/">‹ All guides</a>');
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
  if (p === '/' || p === '/index.html') { e.respondWith(library(e)); return; }
  if (p === '/sw.js') return;
  if (u.searchParams.has('fresh')) return;                              // an update asks the site itself, never the saved old copy (28 Dec 2026)
  e.respondWith(cacheFirst(req, norm(p)));
});
// the library tells the worker a guide was downloaded or removed: forget what it holds in memory
self.addEventListener('message', e => { if (e.data && e.data.forget) { const s = e.data.forget; delete IDX[s]; for (const k in PACKS) if (k.startsWith('/' + s + '/')) delete PACKS[k]; RECENT.clear(); } });
