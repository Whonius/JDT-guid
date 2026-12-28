/* 오프라인 보기. 연결이 되면 늘 새 내용을 먼저 받고, 안 될 때만 보관한 것을 보여 줌.
   화면 파일(js, css, 글꼴)은 index.html의 ?v= 숫자가 바뀌면 새로 받으므로 이 파일은 배포 때 고치지 않아도 됩니다. */
const CORE = 'jdt-core', IMG = 'jdt-img', MAX = 400; // 사진은 최근에 본 400장까지
const root = new URL('./', self.location).href;

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CORE), r = await fetch(root, { cache: 'no-cache' }); if (!r.ok) throw new Error('index');
  const html = await r.clone().text(); await c.put(root, r);
  await c.addAll([...html.matchAll(/(?:href|src)="((?:css|js|fonts)\/[^"]+)"/g)].map(m => new URL(m[1], root).href));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

async function put(name, req, res) {
  if (!res.ok || res.status !== 200) return; const c = await caches.open(name), url = new URL(req.url || req); await c.put(req, res);
  if (name === CORE && url.search) for (const k of await c.keys()) { const u = new URL(k.url); if (u.pathname === url.pathname && u.search !== url.search) await c.delete(k); } // 지난 버전 정리
  if (name === IMG) { const l = await c.keys(); for (const k of l.slice(0, Math.max(0, l.length - MAX))) await c.delete(k); }
}
const saved = req => caches.match(req);
async function first(req, name, e) { // 보관한 것이 있으면 바로
  const hit = await saved(req);
  if (hit) { // 이름이 그대로 바뀔 수 있는 지도와 배경은 하루가 지나면 뒤에서 새로 받음
    if (/\/(bg\/|img\/map)/.test(req.url) && Date.now() - Date.parse(hit.headers.get('date')) > 864e5) e.waitUntil(fetch(req).then(r => put(name, req, r)).catch(() => { }));
    return hit;
  }
  const r = await fetch(req); e.waitUntil(put(name, req, r.clone()).catch(() => { })); return r;
}
async function fresh(req, key, e) { // 새것 먼저. 4초 안에 답이 없으면 보관한 것
  const net = fetch(req).then(r => { e.waitUntil(put(CORE, key, r.clone()).catch(() => { })); return r; });
  const old = await saved(key); if (!old) return net;
  return Promise.race([net.then(r => r.ok ? r : old).catch(() => old), new Promise(ok => setTimeout(ok, 4000, old))]);
}
self.addEventListener('fetch', e => {
  const { request: q } = e, u = new URL(q.url); if (q.method !== 'GET' || !u.href.startsWith(root) || q.headers.has('range')) return;
  const p = u.href.slice(root.length);
  if (q.mode === 'navigate') { if (/^(index\.html)?(\?|#|$)/.test(p)) e.respondWith(fresh(q, root, e)); }
  else if (/^(img|bg)\//.test(p)) e.respondWith(first(q, IMG, e));
  else if (/^(js|css|fonts)\//.test(p)) e.respondWith(first(q, CORE, e));
  else if (p.startsWith('data/')) e.respondWith(fresh(q, q.url, e));
});
self.addEventListener('message', e => { // 화면이 부탁한 내용과 목록 사진을 미리 보관
  const l = Array.isArray(e.data?.keep) ? e.data.keep.filter(p => /^(data|img)\/[\w-]+\.(js|webp)$/.test(p)) : [];
  e.waitUntil((async () => { for (let i = 0; i < l.length; i += 4) await Promise.all(l.slice(i, i + 4).map(async p => {
    const url = new URL(p, root).href; if (await saved(url)) return; try { await put(p.startsWith('img') ? IMG : CORE, url, await fetch(url)); } catch { }
  })); })());
});
