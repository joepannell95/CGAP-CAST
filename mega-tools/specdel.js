// Spec-photo copy deleter v13 (v12 plus: a confirm dialog that names fewer files than are selected is accepted, since Shopify drops already-deleted files from the count; v11 without the dialog-open check, which never passed; after a modal problem it unselects all so the selection cannot grow) (Joseph approved 20:35Z Nov 29: "Delete specs copies").
// Use the Files tab with a real window (tab 761504337, 1280x665). Navigate it to
//   https://admin.shopify.com/store/ppc1kf-c9/content/files?query=mega-spec&order=id+asc
// then paste this. It selects only mega-spec_<uuid>.jpg / mega-spec2_<uuid>.jpg across up to 20 pages
// (1,000 files), deletes them in one action (Shopify finishes the delete in the background, 2 to 4 min),
// then moves on with Next and never selects a name twice. Never touches the masters (no underscore).
// Progress: window.__specDel (done, batches). Stop: window.__specDel.stop = true
window.__specDel = {done: 0, batches: [], errors: 0, last: '', stop: false, running: false, started: new Date().toISOString(), pages: 10, fails: 0, flips: 0, passDone: 0, seen: new Set()};
// Worker-based timer: page timers get throttled when Chrome is not driving this tab; worker timers do not.
if (!window.__wsleep) { try { const w = new Worker(URL.createObjectURL(new Blob(['self.onmessage=e=>setTimeout(()=>postMessage(e.data.id),e.data.ms)'], {type: 'text/javascript'}))); const pend = new Map(); let seq = 0; w.onmessage = e => { const r = pend.get(e.data); pend.delete(e.data); r && r(); }; window.__wsleep = ms => new Promise(r => { const id = ++seq; pend.set(id, r); w.postMessage({id, ms}); }); } catch (e) { window.__wsleepErr = String(e); } }
(async () => {
  const S = window.__specDel; if (S.running) return; S.running = true;
  const P = S.pages;
  const re = /^mega-spec2?_[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.jpg$/;
  const sleep = window.__wsleep || (ms => new Promise(r => setTimeout(r, ms)));
  const deep = () => { const a = []; const w = r => { for (const e of r.querySelectorAll('*')) { a.push(e); if (e.shadowRoot) w(e.shadowRoot); } }; w(document); return a; };
  const rowsNow = () => [...document.querySelectorAll('.Polaris-Table-TableRow__CheckboxHitState')].map(h => ({name: (h.innerText || '').replace(/^Select\s+/, '').trim(), cb: h.querySelector('input[type=checkbox]')}));
  const selCount = () => { const e = [...document.querySelectorAll('span,div,p')].find(e => /^[\d,]+ selected$/.test((e.innerText || '').trim())); return e ? parseInt(e.innerText.replace(/,/g, '')) : 0; };
  const nextBtn = () => deep().find(e => e.tagName === 'BUTTON' && e.getAttribute('aria-label') === 'Next');
  const goNext = async () => { const nb = nextBtn(); if (!nb || nb.disabled) return false; const first = (rowsNow()[0] || {}).name; nb.click(); for (let i = 0; i < 40; i++) { await sleep(400); const r2 = rowsNow(); if (r2.length && r2[0].name !== first) return true; } return true; };
  const sortBtn = () => [...document.querySelectorAll('button')].find(e => /Sort this table by Date added/.test(e.getAttribute('aria-label') || ''));
  const flip = async () => { const sb = sortBtn(); if (!sb) return false; const before = sb.getAttribute('aria-label'); const first = (rowsNow()[0] || {}).name; sb.click(); for (let i = 0; i < 120; i++) { await sleep(500); const nb = sortBtn(); const r2 = rowsNow(); if (nb && nb.getAttribute('aria-label') !== before && r2.length && r2[0].name !== first) break; } await sleep(3000); return true; };
  let end = false, idle = 0;
  while (!S.stop) {
    if (end) {
      if (S.passDone === 0 && S.flips > 0 && S.passPages >= 3) { S.last = 'a full pass deleted nothing, stopping'; break; }
      if (S.flips >= 60) { S.last = '60 passes done, stopping'; break; }
      S.flips++; S.passDone = 0; S.passPages = 0; end = false; idle = 0;
      if (!(await flip())) { S.last = 'sort button not found, stopping'; break; }
    }
    try {
      let pages = 0, picked = 0;
      while (pages < P && !S.stop) {
        let rows = []; for (let i = 0; i < 30; i++) { rows = rowsNow(); if (rows.length) break; await sleep(1000); }
        let prev = -1; for (let i = 0; i < 10 && rows.length < 50 && rows.length !== prev; i++) { prev = rows.length; await sleep(400); rows = rowsNow(); }
        for (const r of rows) if (re.test(r.name) && !S.seen.has(r.name) && r.cb && !r.cb.checked) { r.cb.click(); picked++; }
        await sleep(400);
        const bad = rowsNow().filter(r => r.cb && r.cb.checked && !re.test(r.name));
        if (bad.length) { S.last = 'STOP non-matching checked: ' + bad[0].name; S.stop = true; break; }
        for (const r of rowsNow()) if (r.cb && r.cb.checked) S.seen.add(r.name);
        pages++; S.passPages = (S.passPages || 0) + 1;
        if (pages >= P) break;
        if (!(await goNext())) { end = true; break; }
      }
      if (S.stop) break;
      const n = selCount();
      if (n > 1000) { S.last = 'selection too big (' + n + '), stopping'; S.stop = true; break; }
      if (!n) { idle++; S.last = 'nothing new selected (' + idle + ')'; if (end) continue; if (idle >= 40) { end = true; continue; } if (!(await goNext())) end = true; continue; }
      idle = 0;
      const bulk = [...document.querySelectorAll('button')].find(b => (b.innerText || '').trim() === 'Delete');
      if (!bulk) { S.last = 'no bulk delete button'; S.errors++; await sleep(2000); continue; }
      bulk.click();
      let inner = null, mn = 0, dm = null;
      for (let i = 0; i < 50 && !inner; i++) { await sleep(300); dm = [...document.querySelectorAll('s-internal-modal')].find(m => /^Delete [\d,]+ items?\?$/.test(m.getAttribute('heading') || '') && /permanently deleted/.test(m.textContent || '')); if (!dm) continue; mn = parseInt(((dm.getAttribute('heading') || '').match(/Delete ([\d,]+) item/) || [, '0'])[1].replace(/,/g, '')); if (!(mn > 0 && mn <= n)) continue; const b = [...dm.querySelectorAll('s-internal-button')].find(e => (e.textContent || '').trim() === 'Delete'); inner = b && b.shadowRoot && b.shadowRoot.querySelector('button'); }
      if (!inner || !(mn > 0 && mn <= n)) { S.last = 'confirm modal problem (' + mn + ' vs ' + n + ')'; S.errors++; const c = dm && [...dm.querySelectorAll('s-internal-button')].find(e => (e.textContent || '').trim() === 'Cancel'); const ci = c && c.shadowRoot && c.shadowRoot.querySelector('button'); ci && ci.click(); await sleep(2000); for (let t = 0; t < 4 && selCount() !== 0; t++) { const sb = [...document.querySelectorAll('button')].find(b => /^[\d,]+ selected$/.test((b.innerText || '').trim())); sb && sb.click(); await sleep(1500); const un = [...document.querySelectorAll('[role=menuitem], [role=option], button')].find(e => (e.innerText || '').trim() === 'Unselect all'); un && un.click(); await sleep(3000); } if (selCount() !== 0) { S.last += ' | could not unselect, stopping'; S.stop = true; break; } if (S.errors > 5) break; continue; }
      inner.click();
      let cleared = false; for (let i = 0; i < 300; i++) { await sleep(1000); if (selCount() === 0) { cleared = true; break; } }
      if (!cleared) {
        S.fails++; S.last = new Date().toISOString().slice(11, 19) + ' FAILED batch of ' + n;
        for (let t = 0; t < 4 && selCount() !== 0; t++) {
          const sb = [...document.querySelectorAll('button')].find(b => /^[\d,]+ selected$/.test((b.innerText || '').trim())); sb && sb.click(); await sleep(1500);
          const un = [...document.querySelectorAll('[role=menuitem], [role=option], button')].find(e => (e.innerText || '').trim() === 'Unselect all'); un && un.click(); await sleep(3000);
        }
        for (let i = 0; i < 120 && selCount() !== 0; i++) await sleep(1000);
        if (selCount() !== 0) { S.last += ' | could not unselect, stopping'; S.stop = true; break; }
        if (S.fails >= 5) { S.last += ' | 5 failures, stopping'; S.stop = true; break; }
        if (!(await goNext())) end = true;
        continue;
      }
      S.done += mn; S.passDone += mn; S.batches.push(new Date().toISOString().slice(11, 19) + ' ' + mn + (mn < n ? ' of ' + n : '')); if (S.batches.length > 60) S.batches.shift(); S.last = S.batches[S.batches.length - 1];
      await sleep(1500);
      if (!(await goNext())) end = true;
    } catch (e) { S.errors++; S.last = 'err ' + e.message; await sleep(3000); }
    if (S.errors > 10) { S.stop = true; S.last += ' | stopped: too many errors'; }
  }
  S.running = false; S.ended = new Date().toISOString(); S.end = end;
})();
'specdel v13 started ' + (window.__wsleep ? 'worker timers' : 'page timers ' + window.__wsleepErr);
