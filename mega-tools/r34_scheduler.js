// R34 scheduler (Nov 29 2026). Joseph: "Give the specs photo back to every sign on the website from the one shared copy."
// Tested 23:47Z Nov 29: an overwrite CSV import that lists existing Shopify CDN image URLs REUSES those files
// (same media IDs, no new files), including the shared specs photo mega-spec2.jpg (MediaImage 47525457068276).
// Run in the Shopify admin products tab (761504310) AFTER evaluating:
//   CAST 951be5a mega-out/shopify_r33_driver.js  and  CAST 86e93a1 mega-out/imgfix2.js
// Then paste this file and call window.__r34Run().
// Jobs, one import at a time:
//   new  = next R33C file (files 10-25) with its specs rows pointed at the shared specs photo (no new storage)
//   spec = overwrite chunk of existing signs (created Nov 1 or later) that have no specs photo: their current
//          photos (copies of the specs photo dropped) + the shared specs photo last.
// Order: new, spec, spec, new, spec, spec, ... then spec chunks until the catalog end.
// State survives reloads: localStorage cgap_r33_next (next file index) and cgap_spec_state (Storefront cursor).
// Stop: window.__r34Stop = true (takes effect between steps). Log: window.__r34.log
// v3.2 (Nov 30 18:50Z): chunk 5 stalled at 17:46Z with no log line (a Storefront request that never answered, or a
// thrown 'no file input' that ended the run silently). Now: worker timers (no background throttling), 90 s timeout on every
// Storefront request, Import open errors are retried like "already in progress", any error in the main loop is logged and
// retried after 5 min (stops after 6 in a row), and window.__r34.phase / beat show what it is doing.
if (!window.__wsleep) { try { const w = new Worker(URL.createObjectURL(new Blob(['self.onmessage=e=>setTimeout(()=>postMessage(e.data.id),e.data.ms)'], {type: 'text/javascript'}))); const pend = new Map(); let seq = 0; w.onmessage = e => { const r = pend.get(e.data); pend.delete(e.data); r && r(); }; window.__wsleep = ms => new Promise(r => { const id = ++seq; pend.set(id, r); w.postMessage({id, ms}); }); } catch (e) { window.__wsleepErr = String(e); } }
window.__r34 = window.__r34 || { state: 'idle', log: (() => { try { return JSON.parse(localStorage.getItem('cgap_r34_log') || '[]'); } catch (e) { return []; } })() };
window.__r33Sleep = ms => (window.__wsleep ? window.__wsleep(ms) : new Promise(r => setTimeout(r, ms))).then(() => { window.__r34.beat = new Date().toISOString(); });
window.__r34P = ph => { window.__r34.phase = ph; window.__r34.beat = new Date().toISOString(); };
window.__M_URL = 'https://cdn.shopify.com/s/files/1/0788/2771/6852/files/mega-spec2.jpg?v=1795106915';
window.__M_ALT = 'CGAP Safety 8x12 Heavy-Gauge Aluminum sign specs';
window.__M_IDS = ['gid://shopify/MediaImage/47525457068276', 'gid://shopify/MediaImage/47457296318708', 'gid://shopify/MediaImage/47165356343540'];
// v3 (Nov 30 15:20Z): Shopify allows at most 10,000 references to one file ("Cannot add more than 10000 references to a file").
// The first shared specs photo (47525457068276) hit 10,000 at 03:07Z, which is why chunk 1 stopped and later imports did nothing.
// 40 more copies of the same photo (cgap-specs-photo-02 to -41, about 110 KB each) each take up to 9,700 signs.
window.__POOL = [{"n": 2, "id": "gid://shopify/MediaImage/48028902195444", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-02.jpg?v=1796051542"}, {"n": 3, "id": "gid://shopify/MediaImage/48029000040692", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-03.jpg?v=1796051571"}, {"n": 4, "id": "gid://shopify/MediaImage/48029000073460", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-04.jpg?v=1796051570"}, {"n": 5, "id": "gid://shopify/MediaImage/48029000106228", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-05.jpg?v=1796051570"}, {"n": 6, "id": "gid://shopify/MediaImage/48029000138996", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-06.jpg?v=1796051571"}, {"n": 7, "id": "gid://shopify/MediaImage/48029000171764", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-07.jpg?v=1796051570"}, {"n": 8, "id": "gid://shopify/MediaImage/48029000204532", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-08.jpg?v=1796051571"}, {"n": 9, "id": "gid://shopify/MediaImage/48029000237300", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-09.jpg?v=1796051570"}, {"n": 10, "id": "gid://shopify/MediaImage/48029000270068", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-10.jpg?v=1796051571"}, {"n": 11, "id": "gid://shopify/MediaImage/48029000302836", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-11.jpg?v=1796051571"}, {"n": 12, "id": "gid://shopify/MediaImage/48029000335604", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-12.jpg?v=1796051570"}, {"n": 13, "id": "gid://shopify/MediaImage/48029000368372", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-13.jpg?v=1796051570"}, {"n": 14, "id": "gid://shopify/MediaImage/48029000401140", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-14.jpg?v=1796051571"}, {"n": 15, "id": "gid://shopify/MediaImage/48029000433908", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-15.jpg?v=1796051571"}, {"n": 16, "id": "gid://shopify/MediaImage/48029000466676", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-16.jpg?v=1796051570"}, {"n": 17, "id": "gid://shopify/MediaImage/48029000499444", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-17.jpg?v=1796051570"}, {"n": 18, "id": "gid://shopify/MediaImage/48029000532212", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-18.jpg?v=1796051571"}, {"n": 19, "id": "gid://shopify/MediaImage/48029000564980", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-19.jpg?v=1796051570"}, {"n": 20, "id": "gid://shopify/MediaImage/48029000597748", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-20.jpg?v=1796051570"}, {"n": 21, "id": "gid://shopify/MediaImage/48029000630516", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-21.jpg?v=1796051570"}, {"n": 22, "id": "gid://shopify/MediaImage/48029000663284", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-22.jpg?v=1796051570"}, {"n": 23, "id": "gid://shopify/MediaImage/48029013442804", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-23.jpg?v=1796051589"}, {"n": 24, "id": "gid://shopify/MediaImage/48029013475572", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-24.jpg?v=1796051589"}, {"n": 25, "id": "gid://shopify/MediaImage/48029013508340", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-25.jpg?v=1796051589"}, {"n": 26, "id": "gid://shopify/MediaImage/48029013541108", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-26.jpg?v=1796051589"}, {"n": 27, "id": "gid://shopify/MediaImage/48029013573876", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-27.jpg?v=1796051589"}, {"n": 28, "id": "gid://shopify/MediaImage/48029013606644", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-28.jpg?v=1796051589"}, {"n": 29, "id": "gid://shopify/MediaImage/48029013639412", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-29.jpg?v=1796051589"}, {"n": 30, "id": "gid://shopify/MediaImage/48029013672180", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-30.jpg?v=1796051589"}, {"n": 31, "id": "gid://shopify/MediaImage/48029013704948", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-31.jpg?v=1796051589"}, {"n": 32, "id": "gid://shopify/MediaImage/48029013737716", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-32.jpg?v=1796051589"}, {"n": 33, "id": "gid://shopify/MediaImage/48029013770484", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-33.jpg?v=1796051589"}, {"n": 34, "id": "gid://shopify/MediaImage/48029013803252", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-34.jpg?v=1796051589"}, {"n": 35, "id": "gid://shopify/MediaImage/48029013836020", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-35.jpg?v=1796051589"}, {"n": 36, "id": "gid://shopify/MediaImage/48029013868788", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-36.jpg?v=1796051589"}, {"n": 37, "id": "gid://shopify/MediaImage/48029013901556", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-37.jpg?v=1796051589"}, {"n": 38, "id": "gid://shopify/MediaImage/48029013934324", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-38.jpg?v=1796051589"}, {"n": 39, "id": "gid://shopify/MediaImage/48029013967092", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-39.jpg?v=1796051589"}, {"n": 40, "id": "gid://shopify/MediaImage/48029013999860", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-40.jpg?v=1796051589"}, {"n": 41, "id": "gid://shopify/MediaImage/48029014032628", "url": "https://cdn.shopify.com/s/files/1/0788/2771/6852/files/cgap-specs-photo-41.jpg?v=1796051589"}];
window.__M_IDS = window.__M_IDS.concat(window.__POOL.map(m => m.id));
window.__poolUsed = () => { try { return JSON.parse(localStorage.getItem('cgap_pool_used') || '{}'); } catch (e) { return {}; } };
window.__poolPick = n => { const u = window.__poolUsed(); const m = window.__POOL.find(m => (u[m.id] || 0) + n <= 9700); if (!m) return null; window.__M_URL = m.url; window.__M_CUR_ID = m.id; return m; };
window.__poolAdd = (m, n) => { const u = window.__poolUsed(); u[m.id] = (u[m.id] || 0) + n; localStorage.setItem('cgap_pool_used', JSON.stringify(u)); };
window.__importBusy = () => { let busy = false; const w = r => { for (const e of r.querySelectorAll('*')) { if (busy) return; if (e.shadowRoot) w(e.shadowRoot); if (e.childElementCount === 0 && /Product import in progress/i.test(e.textContent || '')) busy = true; } }; w(document); return busy; };
window.__closeImport = async () => { const b = window.__r33Btn('Cancel'); if (b) b.click(); await window.__r33Sleep(2000); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await window.__r33Sleep(1500); };
window.__openRetry = async (fn) => { let pv = ''; for (let t = 0; t < 40; t++) { try { pv = await fn(); } catch (e) { pv = 'open failed: ' + e; } if (!/already in progress|^open failed/i.test(pv)) return pv; window.__r34L(/^open failed/.test(pv) ? `could not open Import (${pv.slice(0, 60)}); trying again in 3 min` : 'another import is still running on Shopify; trying again in 3 min'); try { await window.__closeImport(); } catch (e) { } await window.__r33Sleep(180000); } return pv; };
window.__waitIdle = async () => { for (let k = 0; k < 120 && window.__importBusy(); k++) await window.__r33Sleep(60000); return !window.__importBusy(); };
window.__SFq = async q => { for (let t = 0; t < 6; t++) { const ac = new AbortController(); let live = true; window.__r33Sleep(90000).then(() => { if (live) ac.abort(); }); try { const r = await fetch('https://cgapindustries.com/api/2026-10/graphql.json', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: q }), signal: ac.signal }); const j = await r.json(); live = false; if (j && j.data) return j; } catch (e) { live = false; } await window.__r33Sleep(3000 * (t + 1)); } throw 'storefront failed'; };
window.__r34L = m => { const s = new Date().toISOString().slice(5, 19) + 'Z ' + m; window.__r34.log.push(s); if (window.__r34.log.length > 300) window.__r34.log.shift(); try { localStorage.setItem('cgap_r34_log', JSON.stringify(window.__r34.log.slice(-200))); } catch (e) { } return s; };
const esc = s => /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
// new-file open: same as the driver's, but every specs row points at the shared specs photo
window.__r33Open = async i => {
  const m = window.__r33Meta[i], S = window.__r33Sleep;
  let inp = window.__deep().find(e => e.tagName === 'INPUT' && e.type === 'file');
  for (let a = 0; a < 2 && !inp; a++) { window.__r33Btn('Import')?.click(); for (let k = 0; k < 25 && !inp; k++) { await S(800); inp = window.__deep().find(e => e.tagName === 'INPUT' && e.type === 'file') } }
  if (!inp) throw 'no file input';
  const r0 = await fetch(`https://raw.githubusercontent.com/joepannell95/CGAP-CAST/0e2165c/mega-out/${m.f}`); if (!r0.ok) throw 'csv fetch ' + r0.status;
  let swapped = 0;
  const lines = (await r0.text()).split('\n').map(l => { if (!l.includes('mega-spec')) return l; const f = l.split(','); if (f.length !== 28) throw 'odd specs row'; f[19] = window.__M_URL; f[21] = window.__M_ALT; swapped++; return f.join(','); });
  window.__r33Stripped = { f: m.f, swapped };
  const dt = new DataTransfer(); dt.items.add(new File([lines.join('\n')], m.f, { type: 'text/csv' }));
  inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true })); inp.dispatchEvent(new Event('input', { bubbles: true }));
  await S(3000);
  const cb = window.__deep().filter(e => e.tagName === 'INPUT' && e.type === 'checkbox');
  const ov = cb.find(c => /Overwrite/i.test(c.closest('label')?.innerText || '')), pub = cb.find(c => /Publish new/i.test(c.closest('label')?.innerText || ''));
  if (ov && ov.checked) ov.click(); if (pub && !pub.checked) pub.click();
  window.__r33Btn('Upload file')?.click();
  for (let k = 0; k < 60; k++) { await S(3000); const t = window.__spreview(); if (/approximately\s+[\d,]+/i.test(t)) return t }
  return window.__spreview();
};
// spec chunk builder (Storefront API, sorted by ID, resumes from the saved cursor)
window.__specState = JSON.parse(localStorage.getItem('cgap_spec_state') || '{"cursor":null,"done":0,"chunks":0,"scanned":0,"end":false}');
// v3.3 (Nov 30 18:55Z): the Storefront API stops cursor paging 25,000 items deep ("Platform limit for pagination (25000 items)
// exceeded"), which is exactly where chunk 5 stalled (21,250 + 3,750). Each page is now a fresh query "id:>LAST" sorted by ID
// (same products, same order, tested), so there is no depth limit. State keeps lastId; an old cursor is converted once.
window.__specBuild = async N => {
  const st = window.__specState; const out = []; let lastId = st.lastId || null, scanned = 0, end = false;
  if (!lastId && st.cursor) { try { lastId = JSON.parse(atob(st.cursor)).last_id || null; } catch (e) { } }
  while (out.length < N) {
    const j = await window.__SFq(`{ products(first: 250, sortKey: ID${lastId ? `, query: "id:>${lastId}"` : ''}) { pageInfo { hasNextPage } nodes { id handle title productType createdAt media(first: 20) { nodes { ... on MediaImage { id alt image { url } } } } } } }`);
    const pr = j.data.products;
    for (const p of pr.nodes) {
      scanned++;
      if (p.media.nodes.length >= 20) continue;
      if (p.productType !== 'Safety Sign' || !/sign/i.test(p.title || '')) continue; // v2: type check; v1's kit/bundle title regex skipped real signs like Tube Bundle Sign
      const imgs = p.media.nodes.filter(n => n && n.id && n.image);
      if (imgs.some(n => window.__M_IDS.includes(n.id))) continue;
      if (p.createdAt < '2026-11-01') continue;
      const keep = imgs.filter(n => !/\/mega-spec2?_/.test(n.image.url));
      if (!keep.length) continue;
      out.push({ h: p.handle, t: p.title, imgs: keep.map(n => [n.image.url, n.alt || '']) });
    }
    if (pr.nodes.length) lastId = +pr.nodes[pr.nodes.length - 1].id.split('/').pop();
    window.__r34P(`building spec chunk: scanned ${scanned}, found ${out.length}`);
    if (!pr.pageInfo.hasNextPage || !pr.nodes.length) { end = true; break; }
  }
  const rows = ['Handle,Title,Image Src,Image Position,Image Alt Text'];
  for (const p of out) { p.imgs.forEach(([u, a], k) => rows.push([esc(p.h), k === 0 ? esc(p.t) : '', esc(u), String(k + 1), esc(a)].join(','))); rows.push([esc(p.h), '', esc(window.__M_URL), String(p.imgs.length + 1), esc(window.__M_ALT)].join(',')); }
  return { csv: rows.join('\n') + '\n', n: out.length, hs: out.map(p => p.h), last: out.length ? out[out.length - 1].h : null, first: out.length ? out[0].h : null, cursor: null, lastId, scanned, end };
};
window.__hasSpec = async h => { const j = await window.__SFq(`{ p: product(handle: ${JSON.stringify(h)}) { media(first: 15) { nodes { ... on MediaImage { id } } } } }`); return !!(j.data.p && j.data.p.media.nodes.some(n => n && window.__M_IDS.includes(n.id))); };
window.__r34Spec = async () => {
  const L = window.__r34L, S = window.__r33Sleep, st = window.__specState;
  if (st.end) return 'end';
  const NN = window.__SPEC_N || 4000;
  const pm = window.__poolPick(NN + 260); if (!pm) { L('STOP: every specs photo copy is full; make more (cgap-specs-photo-42 and up) and add them to __POOL'); return 'stop'; }
  window.__r34P(`spec chunk ${st.chunks + 1}: waiting for no import`);
  if (!(await window.__waitIdle())) { L('STOP: an import has been in progress for 2 h'); return 'stop'; }
  window.__r34P(`spec chunk ${st.chunks + 1}: building`);
  const b = await window.__specBuild(NN);
  if (!b.n) { st.cursor = null; st.lastId = b.lastId; st.scanned += b.scanned; st.end = b.end; localStorage.setItem('cgap_spec_state', JSON.stringify(st)); L(`spec chunk empty (scanned ${b.scanned})`); return b.end ? 'end' : 'empty'; }
  window.__fx = { state: 'built', n: b.n, csv: b.csv };
  window.__r34P(`spec chunk ${st.chunks + 1}: opening Import (${b.n} signs)`);
  const pv = await window.__openRetry(() => window.__fxOpen(`SPEC_${String(st.chunks + 1).padStart(3, '0')}.csv`));
  const n = +((pv.match(/approximately\s+([\d,]+)/i) || [])[1] || '0').replace(/,/g, '');
  if (!window.__fx.overwrite || !n || Math.abs(n - b.n) > b.n * 0.01) { L(`STOP: spec preview problem (overwrite ${window.__fx.overwrite}, preview ${n}, built ${b.n}): ${pv.slice(0, 160)}`); return 'stop'; }
  const after = await window.__r33Go();
  window.__poolAdd(pm, b.n);
  L(`spec chunk ${st.chunks + 1} started: ${b.n} signs (scanned ${b.scanned}) using specs photo copy ${pm.n} ${after.slice(0, 40)}`);
  // v2: poll every 2 min. Done when the last sign has the shared photo. If a sample of the chunk stops gaining the photo for 16 min,
  // the import ended early (chunk 1 on Nov 30 stopped at 3,690 of 8,107): keep the cursor so the next build rescans this range
  // (signs that already have the photo are skipped) and carry on.
  const smp = []; const step = Math.max(1, Math.floor(b.hs.length / 40)); for (let q = 0; q < b.hs.length; q += step) smp.push(b.hs[q]);
  const doneCount = async () => { const al = smp.map((h, q) => `a${q}: product(handle: ${JSON.stringify(h)}) { media(first: 20) { nodes { ... on MediaImage { id } } } }`).join(' '); const j = await window.__SFq(`{ ${al} }`); return Object.values(j.data || {}).filter(p => p && p.media.nodes.some(n => n && window.__M_IDS.includes(n.id))).length; };
  let best = -1, still = 0, fin = false;
  for (let k = 0; k < 180; k++) {
    window.__r34P(`spec chunk ${st.chunks + 1}: importing, poll ${k + 1}, sample ${best} of ${smp.length}`);
    await S(120000);
    try { if (await window.__hasSpec(b.last)) { fin = true; break; } } catch (e) { }
    let c = -1; try { c = await doneCount(); } catch (e) { }
    if (c > best) { best = c; still = 0; } else if (c >= 0) still++;
    if (still >= (best > 0 ? 8 : 15)) break;
  }
  if (!fin) { st.early = (st.early || 0) + 1; st.streak = (st.streak || 0) + 1; localStorage.setItem('cgap_spec_state', JSON.stringify(st)); if (st.streak >= 3) { L(`STOP: spec chunk ended early 3 times in a row (${best} of ${smp.length} sampled)`); return 'stop'; } L(`spec chunk ${st.chunks + 1} ended early (${best} of ${smp.length} sampled signs have the photo); rebuilding from the same start`); await S(60000); return 'early'; }
  st.cursor = null; st.lastId = b.lastId; st.done += b.n; st.chunks++; st.scanned += b.scanned; st.end = b.end; st.streak = 0; localStorage.setItem('cgap_spec_state', JSON.stringify(st));
  L(`spec chunk ${st.chunks} done (${st.done} signs so far)`);
  await S(60000);
  return 'ok';
};
window.__r34New = async i => {
  const L = window.__r34L, S = window.__r33Sleep, m = window.__r33Meta[i];
  if (!m) return 'nofile';
  let ok = false; for (let k = 0; k < 72 && !ok; k++) { ok = await window.__r33ImgOk(m.img); if (!ok) await S(300000); }
  if (!ok) { L(`STOP: images never appeared for ${m.f}`); return 'stop'; }
  const have = await window.__r33Have(m.last).catch(() => [false]);
  if (!have.every(Boolean)) {
    const pv = await window.__openRetry(() => window.__r33Open(i));
    const n = +((pv.match(/approximately\s+([\d,]+)/i) || [])[1] || '0').replace(/,/g, '');
    if (!n || Math.abs(n - m.n) > m.n * 0.01) { L(`STOP: preview mismatch ${m.f} expected ${m.n}: ${pv.slice(0, 160)}`); return 'stop'; }
    const after = await window.__r33Go();
    L(`started ${m.f} (preview ${n}, ${window.__r33Stripped.swapped} specs rows use the shared photo) ${after.slice(0, 30)}`);
    // safety: the first new signs must use the shared specs photo, not a fresh copy
    await S(240000);
    const r0 = await fetch(`https://raw.githubusercontent.com/joepannell95/CGAP-CAST/0e2165c/mega-out/${m.f}`); const firstH = (await r0.text()).split('\n')[1].split(',')[0];
    let shared = null; for (let k = 0; k < 10 && shared === null; k++) { const j = await window.__SFq(`{ p: product(handle: ${JSON.stringify(firstH)}) { media(first: 5) { nodes { ... on MediaImage { id image { url } } } } } }`); const md = j.data.p ? j.data.p.media.nodes.filter(x => x && x.id) : []; if (md.length >= 2) shared = md.some(x => x.id === (window.__M_CUR_ID || window.__M_IDS[0])); else await S(60000); }
    if (shared === false) { L(`STOP: ${m.f} created its own specs copy instead of the shared photo`); return 'stop'; }
    L(`${m.f}: first sign uses the shared specs photo (${shared === null ? 'not checked yet' : 'yes'})`);
  } else L(`skip ${m.f}: already live`);
  const w = await window.__r33Wait(i);
  if (w !== 'done') { L(`STOP: ${m.f} ${w}`); return 'stop'; }
  localStorage.setItem('cgap_r33_next', String(i + 1));
  L(`file done ${m.f}`);
  await S(90000);
  return 'ok';
};
// Joseph 00:06Z Nov 30: specs photo batches first; new files wait until every spec chunk is done.
// Controlled by localStorage cgap_spec_first = '1' (set it to '0' to go back to the 2-chunks-per-file mix).
window.__r34NewOrig = window.__r34NewOrig || window.__r34New;
window.__r34New = async i => {
  if (localStorage.getItem('cgap_spec_first') === '1') {
    while (!window.__r34Stop && !window.__specState.end) {
      const s = await window.__r34Spec();
      if (s === 'stop') { window.__r34Stop = true; return 'stop'; }
      if (s === 'end') break;
    }
    if (window.__r34Stop) return 'stop';
    if (window.__specState.end) window.__r34L('all spec chunks done; new files resume');
  }
  const mm = window.__r33Meta[i]; const pmN = mm ? window.__poolPick(mm.n + 50) : null;
  if (mm && !pmN) { window.__r34L('STOP: every specs photo copy is full'); return 'stop'; }
  if (!(await window.__waitIdle())) { window.__r34L('STOP: an import has been in progress for 2 h'); return 'stop'; }
  const res = await window.__r34NewOrig(i);
  if (mm && pmN) window.__poolAdd(pmN, mm.n);
  return res;
};
window.__r34Run = async () => {
  const L = window.__r34L; window.__r34Stop = false; window.__r33Stop = false; window.__r34.state = 'running'; let errs = 0;
  L('r34 start (v3.3)');
  while (!window.__r34Stop) {
    try {
      const next = +(localStorage.getItem('cgap_r33_next') || '9');
      if (next <= 24) {
        const r = await window.__r34New(next); if (r === 'stop') break;
        let brk = false; for (let k = 0; k < 2 && !window.__r34Stop; k++) { const s = await window.__r34Spec(); if (s === 'stop') { window.__r34Stop = true; brk = true; break; } if (s === 'end') break; }
        if (brk) break;
      } else {
        const s = await window.__r34Spec(); if (s === 'stop' || s === 'end') break;
      }
      errs = 0;
    } catch (e) {
      errs++; L(`error: ${String(e && e.message || e).slice(0, 120)}; trying again in 5 min (${errs} in a row)`);
      if (errs >= 6) { L('STOP: 6 errors in a row'); break; }
      try { await window.__closeImport(); } catch (x) { }
      window.__r34P('waiting 5 min after an error'); await window.__r33Sleep(300000);
    }
  }
  window.__r34.state = 'finished'; window.__r34P('finished'); L('r34 finished'); return 'finished';
};
// imgfix2's Import opener, with worker timers and two tries at opening Import
window.__fxOpen = async (name) => {
  const S = window.__r33Sleep;
  let inp = window.__deep().find(e => e.tagName === 'INPUT' && e.type === 'file');
  for (let a = 0; a < 2 && !inp; a++) { window.__r33Btn('Import')?.click(); for (let k = 0; k < 25 && !inp; k++) { await S(800); inp = window.__deep().find(e => e.tagName === 'INPUT' && e.type === 'file'); } }
  if (!inp) throw 'no file input';
  const dt = new DataTransfer(); dt.items.add(new File([window.__fx.csv], name, { type: 'text/csv' }));
  inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true })); inp.dispatchEvent(new Event('input', { bubbles: true }));
  await S(3000);
  const cb = window.__deep().filter(e => e.tagName === 'INPUT' && e.type === 'checkbox');
  const ov = cb.find(c => /Overwrite/i.test(c.closest('label')?.innerText || ''));
  if (!ov) throw 'no overwrite checkbox';
  if (!ov.checked) ov.click();
  await S(500);
  window.__fx.overwrite = ov.checked;
  window.__r33Btn('Upload file')?.click();
  for (let k = 0; k < 20; k++) { await S(3000); const t = window.__spreview(); if (/approximately\s+[\d,]+/i.test(t)) return t; }
  return window.__spreview();
};
'r34 scheduler v3.3 loaded';
