/* NakGas page dock, 3 Dec 2026: the IAQ Brand Identity Book's dock for NakGas slide pages. See ng-dock.css.
   Use: NgDock({ engine, slides, sections, name, sub, pdf, home }) after the page's own engine is up.
   engine: { go(i), current(), count, zoom(z), getZoom() }; the page fires 'ng:slide' on document after every turn.
   sections: [[label, title, firstIndex, lastIndex], ...] with 0-based indices. */
(function () {
  'use strict';
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  var IC = {
    prev: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
    out: '<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>',
    zin: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    strip: '<svg viewBox="0 0 24 24"><rect x="3.5" y="6.5" width="17" height="11"/><path d="M8.5 6.5v11M15.5 6.5v11"/></svg>',
    grid: '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7" height="7"/><rect x="13.5" y="3.5" width="7" height="7"/><rect x="3.5" y="13.5" width="7" height="7"/><rect x="13.5" y="13.5" width="7" height="7"/></svg>',
    full: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    pdf: '<svg viewBox="0 0 24 24"><path d="M12 4v10.5M7.5 10l4.5 4.5 4.5-4.5"/><path d="M4.5 19.5h15"/></svg>',
    home: '<svg viewBox="0 0 24 24"><path d="M3.5 11 12 3.5l8.5 7.5"/><path d="M6 10v10.5h12V10"/></svg>',
    search: '<svg class="ic" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>'
  };
  var ZOOMS = [1, 1.25, 1.5, 2, 2.5];

  window.NgDock = function (o) {
    var E = o.engine, S = o.slides, N = S.length, SEC = o.sections || [['1', '', 0, N - 1]];
    function secOf(i) { for (var k = 0; k < SEC.length; k++) if (i >= SEC[k][2] && i <= SEC[k][3]) return k; return 0; }
    function titleOf(i) {
      var s = S[i], t = s.getAttribute('data-title');
      if (t) return t;
      var h = s.querySelector('h1,h2'); return h ? h.textContent.replace(/\s+/g, ' ').trim() : 'Page ' + (i + 1);
    }
    var TITLES = S.map(function (s, i) { return titleOf(i); });
    var TEXTS = S.map(function (s) { return s.textContent.replace(/\s+/g, ' ').trim(); });

    /* ---------- the dock ---------- */
    var D = el('div'); D.id = 'ngDock'; D.setAttribute('role', 'toolbar'); D.setAttribute('aria-label', (o.name || '') + ' ' + (o.sub || '') + ' navigation');
    D.appendChild(el('div', 'dn-name', '<b>' + esc(o.name || '') + '</b><span>' + esc(o.sub || '') + '</span>'));
    D.appendChild(el('span', 'dn-sep'));
    var dots = el('div'); dots.id = 'ngDots'; D.appendChild(dots);
    var DOT = [], GRP = [];
    SEC.forEach(function (sec, k) {
      var g = el('span', 'ng-grp'); g.setAttribute('data-sec', k);
      g.appendChild(el('i', 'ng-gl', esc(sec[0])));
      for (var i = sec[2]; i <= sec[3]; i++) {
        var b = el('button', 'ng-dot', '<span class="n">' + (i + 1) + '</span>');
        b.type = 'button'; b.setAttribute('aria-label', (i + 1) + ', ' + TITLES[i]); b.setAttribute('data-i', i);
        b.setAttribute('data-tip', sec[0] + '|' + TITLES[i]);
        g.appendChild(b); DOT[i] = b;
      }
      dots.appendChild(g); GRP.push(g);
    });
    D.appendChild(el('span', 'dn-sep'));
    function btn(id, ic, tip, label) { var b = el('button', 'dk-btn', ic); b.type = 'button'; b.id = id; b.setAttribute('aria-label', label || tip); b.setAttribute('data-tip', '|' + tip); return b; }
    var bPrev = btn('ngPrev', IC.prev, 'Previous page (←)', 'Previous page'); D.appendChild(bPrev);
    var cnt = el('span', 'dk-cnt'); cnt.setAttribute('aria-live', 'polite'); D.appendChild(cnt);
    var bNext = btn('ngNext', IC.next, 'Next page (→)', 'Next page'); D.appendChild(bNext);
    D.appendChild(el('span', 'dn-sep'));

    var sw = el('div'); sw.id = 'ngSearch';
    sw.innerHTML = IC.search + '<input id="ngSearchIn" type="search" autocomplete="off" spellcheck="false" placeholder="Search" aria-label="Search the pages"><button type="button" id="ngSearchClr" aria-label="Clear the search">✕</button>';
    D.appendChild(sw);
    var zw = el('span', 'dk-zoom'); zw.style.cssText = 'display:flex;align-items:center;gap:8px;flex:none';
    var bOut = btn('ngZout', IC.out, 'Zoom out (−)', 'Zoom out'), bPct = el('button', 'dk-pct', '100%'), bIn = btn('ngZin', IC.zin, 'Zoom in (+)', 'Zoom in');
    bPct.type = 'button'; bPct.setAttribute('aria-label', 'Fit the page'); bPct.setAttribute('data-tip', '|Fit the page (0)');
    zw.appendChild(bOut); zw.appendChild(bPct); zw.appendChild(bIn); D.appendChild(zw);
    D.appendChild(el('span', 'dn-sep'));
    var bStrip = btn('ngStripBtn', IC.strip, 'Pages strip (P)', 'Show the pages strip'); D.appendChild(bStrip);
    var bGrid = btn('ngGridBtn', IC.grid, 'Every page (G)', 'Show every page'); D.appendChild(bGrid);
    var bFull = btn('ngFull', IC.full, 'Full screen (F)', 'Full screen'); D.appendChild(bFull);
    D.appendChild(el('span', 'dn-sep'));
    if (o.pdf) { var aPdf = el('a', 'dk-btn', IC.pdf); aPdf.href = o.pdf; aPdf.setAttribute('download', ''); aPdf.setAttribute('aria-label', 'Download the PDF'); aPdf.setAttribute('data-tip', '|Download the PDF'); D.appendChild(aPdf); }
    if (o.home) { var aHome = el('a', 'dk-btn', IC.home); aHome.href = o.home; aHome.target = '_top'; aHome.setAttribute('aria-label', 'Back to the overview'); aHome.setAttribute('data-tip', '|Back to the overview'); D.appendChild(aHome); }

    /* ---------- strip and grid ---------- */
    function thumb(i) {
      var t = el('button', 'ng-thumb'); t.type = 'button'; t.setAttribute('data-i', i); t.setAttribute('aria-label', 'Page ' + (i + 1) + ', ' + TITLES[i]);
      var fr = el('div', 'ng-fr'), cv = el('div', 'ng-cv'), c = S[i].cloneNode(true);
      c.removeAttribute('id'); c.classList.add('on'); c.setAttribute('aria-hidden', 'true');
      [].forEach.call(c.querySelectorAll('[id]'), function (x) { x.removeAttribute('id'); });
      [].forEach.call(c.querySelectorAll('img'), function (x) { x.loading = 'lazy'; });
      cv.appendChild(c); fr.appendChild(cv); t.appendChild(fr);
      t.appendChild(el('div', 'ng-cap', '<b>' + (i + 1) + '</b><span>' + esc(TITLES[i]) + '</span>'));
      return t;
    }
    function scaleThumbs(root) { [].forEach.call(root.querySelectorAll('.ng-fr'), function (fr) { var w = fr.clientWidth; if (w) fr.firstChild.style.transform = 'scale(' + (w / 1920) + ')'; }); }
    var strip = el('div'); strip.id = 'ngStrip'; strip.setAttribute('aria-hidden', 'true');
    strip.innerHTML = '<div class="ng-hd"><span class="t">Pages</span><span class="s">' + N + ' pages, ' + SEC.length + ' sections</span><button type="button" data-act="grid">Every page</button><button type="button" data-act="close">Close</button></div>';
    var row = el('div', 'row'); strip.appendChild(row); var built = false;
    D.appendChild(strip);
    var grid = el('div'); grid.id = 'ngGrid'; grid.setAttribute('role', 'dialog'); grid.setAttribute('aria-label', 'Every page');
    grid.innerHTML = '<div class="ng-hd"><span class="t">' + esc((o.name || '') + ' ' + (o.sub || '')) + '</span><span class="s">' + N + ' pages, ' + SEC.length + ' sections. Choose a page, or press Escape.</span><button type="button" data-act="close">Close</button></div>';
    var sc = el('div', 'sc'); grid.appendChild(sc); var gbuilt = false;
    document.body.appendChild(grid);
    function buildStrip() { if (built) return; built = true; for (var i = 0; i < N; i++) row.appendChild(thumb(i)); }
    function buildGrid() {
      if (gbuilt) return; gbuilt = true;
      SEC.forEach(function (sec) {
        sc.appendChild(el('div', 'ng-sechead', esc(sec[0]) + (sec[1] ? '<span>' + esc(sec[1]) + '</span>' : '')));
        for (var i = sec[2]; i <= sec[3]; i++) sc.appendChild(thumb(i));
      });
    }
    function markThumbs() {
      var c = E.current();
      [].forEach.call(document.querySelectorAll('.ng-thumb'), function (t) { t.classList.toggle('cur', +t.getAttribute('data-i') === c); });
    }
    function openStrip(on) {
      on = on == null ? !strip.classList.contains('open') : on;
      if (on) { buildStrip(); }
      strip.classList.toggle('open', on); strip.setAttribute('aria-hidden', on ? 'false' : 'true'); bStrip.classList.toggle('on', on);
      if (on) { requestAnimationFrame(function () { scaleThumbs(strip); markThumbs(); var cur = row.querySelector('.cur'); if (cur) row.scrollLeft = cur.offsetLeft - row.clientWidth / 2 + cur.offsetWidth / 2; }); }
    }
    function openGrid(on) {
      on = on == null ? !grid.classList.contains('open') : on;
      if (on) { openStrip(false); buildGrid(); }
      grid.classList.toggle('open', on); bGrid.classList.toggle('on', on);
      if (on) requestAnimationFrame(function () { scaleThumbs(grid); markThumbs(); var cur = sc.querySelector('.cur'); if (cur) cur.scrollIntoView({ block: 'center' }); cur && cur.focus({ preventScroll: true }); });
    }
    D.addEventListener('click', function (e) {
      var t = e.target.closest('[data-act],.ng-thumb,.ng-dot'); if (!t) return;
      if (t.classList.contains('ng-dot') || t.classList.contains('ng-thumb')) { E.go(+t.getAttribute('data-i')); return; }
      if (t.getAttribute('data-act') === 'grid') openGrid(true); else openStrip(false);
    });
    grid.addEventListener('click', function (e) {
      var t = e.target.closest('.ng-thumb,[data-act]'); if (!t) return;
      if (t.classList.contains('ng-thumb')) E.go(+t.getAttribute('data-i'));
      openGrid(false);
    });
    bPrev.onclick = function () { E.go(E.current() - 1); };
    bNext.onclick = function () { E.go(E.current() + 1); };
    bStrip.onclick = function () { openStrip(); };
    bGrid.onclick = function () { openGrid(); };
    bFull.onclick = function () { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen(); };
    document.addEventListener('fullscreenchange', function () { bFull.classList.toggle('on', !!document.fullscreenElement); });

    /* ---------- zoom ---------- */
    function setZoom(z) {
      z = Math.max(ZOOMS[0], Math.min(ZOOMS[ZOOMS.length - 1], z)); E.zoom(z);
      bPct.textContent = Math.round(z * 100) + '%'; bOut.disabled = z <= ZOOMS[0]; bIn.disabled = z >= ZOOMS[ZOOMS.length - 1];
    }
    function step(d) { var z = E.getZoom(), k = 0; for (var i = 0; i < ZOOMS.length; i++) if (Math.abs(ZOOMS[i] - z) < .01) k = i; setZoom(ZOOMS[Math.max(0, Math.min(ZOOMS.length - 1, k + d))]); }
    bOut.onclick = function () { step(-1); }; bIn.onclick = function () { step(1); }; bPct.onclick = function () { setZoom(1); };

    /* ---------- search ---------- */
    var sIn = sw.querySelector('input'), sClr = sw.querySelector('#ngSearchClr'), res = el('div'); res.id = 'ngSearchRes'; res.setAttribute('role', 'listbox'); document.body.appendChild(res);
    var hits = [], sel = -1;
    function hi(s, q) { var i = s.toLowerCase().indexOf(q); return i < 0 ? esc(s) : esc(s.slice(0, i)) + '<mark>' + esc(s.slice(i, i + q.length)) + '</mark>' + esc(s.slice(i + q.length)); }
    function snip(s, q) { var i = s.toLowerCase().indexOf(q); if (i < 0) return s.slice(0, 120); var a = Math.max(0, i - 50); return (a ? '…' : '') + s.slice(a, i + q.length + 80); }
    function place() { var r = sw.getBoundingClientRect(); res.style.left = Math.max(12, Math.min(innerWidth - res.offsetWidth - 12, r.left)) + 'px'; res.style.bottom = (innerHeight - r.top + 8) + 'px'; }
    function runSearch() {
      var q = sIn.value.trim().toLowerCase(); sw.classList.toggle('has', !!sIn.value);
      if (q.length < 2) { res.classList.remove('open'); hits = []; return; }
      hits = []; for (var i = 0; i < N; i++) if (TITLES[i].toLowerCase().indexOf(q) > -1 || TEXTS[i].toLowerCase().indexOf(q) > -1) hits.push(i);
      sel = hits.length ? 0 : -1;
      res.innerHTML = '<div class="hd">' + (hits.length ? hits.length + (hits.length === 1 ? ' page' : ' pages') : 'No page') + ' with “' + esc(sIn.value.trim()) + '”</div>' +
        (hits.length ? hits.map(function (i, k) { return '<button type="button" role="option" data-i="' + i + '"' + (k === 0 ? ' class="sel"' : '') + '><span class="n">' + pad(i + 1) + '</span><span class="tx"><span class="t">' + hi(TITLES[i], q) + '</span><span class="s">' + hi(snip(TEXTS[i], q), q) + '</span></span></button>'; }).join('') : '<div class="none">Try another word: a figure, a place or a heading.</div>');
      res.classList.add('open'); place();
    }
    function pick(i) { E.go(i); res.classList.remove('open'); sIn.blur(); }
    sIn.addEventListener('input', runSearch);
    sIn.addEventListener('focus', function () { if (sIn.value.trim().length > 1) runSearch(); });
    sIn.addEventListener('keydown', function (e) {
      e.stopPropagation();
      if (e.key === 'Escape') { sIn.value = ''; runSearch(); sIn.blur(); return; }
      if (!hits.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length; [].forEach.call(res.querySelectorAll('button'), function (b, k) { b.classList.toggle('sel', k === sel); if (k === sel) b.scrollIntoView({ block: 'nearest' }); }); }
      if (e.key === 'Enter') { e.preventDefault(); pick(hits[Math.max(0, sel)]); }
    });
    sClr.onclick = function () { sIn.value = ''; runSearch(); sIn.focus(); };
    res.addEventListener('click', function (e) { var b = e.target.closest('button[data-i]'); if (b) pick(+b.getAttribute('data-i')); });
    document.addEventListener('pointerdown', function (e) { if (!res.contains(e.target) && !sw.contains(e.target)) res.classList.remove('open'); });

    /* ---------- tooltip ---------- */
    var tip = el('div'); tip.id = 'ngTip'; tip.setAttribute('aria-hidden', 'true'); document.body.appendChild(tip);
    function showTip(a) {
      var p = a.getAttribute('data-tip').split('|'); tip.innerHTML = (p[0] ? '<b>' + esc(p[0]) + '</b>' : '') + esc(p[1]);
      tip.classList.add('on'); var r = a.getBoundingClientRect();
      tip.style.left = Math.max(8, Math.min(innerWidth - tip.offsetWidth - 8, r.left + r.width / 2 - tip.offsetWidth / 2)) + 'px';
      tip.style.top = (r.top - tip.offsetHeight - 10) + 'px';
    }
    D.addEventListener('pointerover', function (e) { var a = e.target.closest('[data-tip]'); if (a && D.contains(a)) showTip(a); else tip.classList.remove('on'); });
    D.addEventListener('pointerleave', function () { tip.classList.remove('on'); });
    D.addEventListener('focusin', function (e) { var a = e.target.closest('[data-tip]'); if (a && a.matches(':focus-visible')) showTip(a); });
    D.addEventListener('focusout', function () { tip.classList.remove('on'); });

    /* ---------- keys the deck does not own ---------- */
    document.addEventListener('keydown', function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var tg = e.target; if (tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA')) return;
      var k = e.key;
      if (k === 'Escape') { if (grid.classList.contains('open')) openGrid(false); else openStrip(false); }
      else if (k === 'g' || k === 'G') openGrid();
      else if (k === 'p' || k === 'P') openStrip();
      else if (k === '+' || k === '=') step(1);
      else if (k === '-' || k === '_') step(-1);
      else if (k === '0') setZoom(1);
      else if (k === '/') { e.preventDefault(); sIn.focus(); }
    });

    /* ---------- state ---------- */
    function sync() {
      var c = E.current(), k = secOf(c);
      DOT.forEach(function (d, i) { d.classList.toggle('active', i === c); if (i === c) d.setAttribute('aria-current', 'page'); else d.removeAttribute('aria-current'); });
      GRP.forEach(function (g, i) { g.classList.toggle('cur', i === k); });
      cnt.innerHTML = '<b>' + pad(c + 1) + '</b> / ' + pad(N);
      bPrev.disabled = c <= 0; bNext.disabled = c >= N - 1;
      markThumbs();
    }
    document.addEventListener('ng:slide', sync);
    addEventListener('resize', function () { if (strip.classList.contains('open')) scaleThumbs(strip); if (grid.classList.contains('open')) scaleThumbs(grid); });
    (o.mount || document.body).appendChild(D);
    setZoom(1); sync();
    return { sync: sync, openGrid: openGrid, openStrip: openStrip };
  };
})();
