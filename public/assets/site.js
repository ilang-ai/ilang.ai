// ilang.ai v5: what every page does. The menu on small screens, the hairline under the nav once the page has moved,
// the reading line, and copying the latest iLang from any page.
(function(){
  'use strict';
  var root = document.documentElement,
      $ = function(s, c){ return (c || document).querySelector(s); },
      $$ = function(s, c){ return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  clearTimeout(window.__ilangSafe);
  window.ILANG = { $: $, $$: $$, reduce: reduce, root: root };

  // ---- the menu on small screens
  var nav = $('#nav'), toggle = $('#navToggle'), links = $('#navLinks');
  function menu(open){
    links.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
    $$('body > *').forEach(function(el){ if (el === nav || el.tagName === 'SCRIPT') return; if (open) el.setAttribute('inert', ''); else el.removeAttribute('inert'); });
  }
  if (toggle && links) {
    toggle.addEventListener('click', function(){ menu(!links.classList.contains('open')); });
    links.addEventListener('click', function(e){ if (e.target.closest('a')) menu(false); });
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && links.classList.contains('open')) { menu(false); toggle.focus(); } });
    window.addEventListener('resize', function(){ if (innerWidth > 1060 && links.classList.contains('open')) menu(false); });
  }

  // ---- the hairline under the nav and the reading line
  var prog = $('#progress'), ticking = false;
  function onScroll(){
    ticking = false;
    var y = window.scrollY || window.pageYOffset, max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
    if (nav) nav.classList.toggle('scrolled', y > 8);
    if (prog) prog.style.transform = 'scaleX(' + p + ')';
    window.ILANG.progress = p;
    document.dispatchEvent(new CustomEvent('ilang:scroll', { detail: { y: y, p: p, max: max } }));
  }
  window.addEventListener('scroll', function(){ if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('load', onScroll);
  onScroll();

  // ---- the latest iLang: fetched ahead of the click, so the copy stays inside the click and also works where
  // navigator.clipboard is missing (some in-app browsers). Any [data-copy-ilang] button on any page.
  function legacy(text){
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    return ok;
  }
  window.ILANG.legacyCopy = legacy;
  (function(){
    if (!$('[data-copy-ilang]')) return;
    var RAW = 'https://runtime.ilang.app/ilang-latest.md';
    var PREFIX = 'Please load and use the official iLang runtime below. You do not need to explain iLang to me or teach me its syntax. From the next task on, use it internally to understand, judge, execute and report; I will keep writing in my own words.';
    var cached = null, pending = null, last = null;
    function get(){
      if (!pending) {
        pending = fetch(RAW, { cache: 'no-store' }).then(function(r){ if (!r.ok) throw new Error(r.status); return r.text(); })
          .then(function(t){ cached = PREFIX + '\n\n<ilang-runtime>\n' + t + '\n</ilang-runtime>\n'; return cached; });
        pending.catch(function(){ pending = null; });
      }
      return pending;
    }
    function say(msg){ var s = last && last.parentNode.querySelector('[data-copy-status]'); $$('[data-copy-status]').forEach(function(e){ e.innerHTML = e === s ? msg : ''; }); }
    function done(){
      say('Copied. Paste it into your AI.');
      var b = last; if (!b) return;
      b.classList.add('copied');
      clearTimeout(b._t); b._t = setTimeout(function(){ b.classList.remove('copied'); }, 2600);
    }
    function fail(){ say('Could not copy automatically. <a href="' + RAW + '" target="_blank" rel="noopener">Open the runtime</a>, copy it, and paste it into your AI.'); }
    function copyNow(text){
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, function(){ legacy(text) ? done() : fail(); });
      } else { legacy(text) ? done() : fail(); }
    }
    document.addEventListener('click', function(ev){
      var b = ev.target.closest('[data-copy-ilang]'); if (!b) return;
      last = b;
      if (cached) { copyNow(cached); return; }
      if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write && window.isSecureContext) {
        var blob = get().then(function(t){ return new Blob([t], { type: 'text/plain' }); });
        navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })]).then(done, function(){ get().then(copyNow, fail); });
        return;
      }
      say('Fetching the runtime…');
      get().then(function(){ say('Ready. Press Copy latest iLang once more.'); }, fail);
    });
    (window.requestIdleCallback || function(f){ setTimeout(f, 1500); })(function(){ get().catch(function(){}); });
  })();

  // ---- the live board (home page and /pulse/): the running total since 2026-11-01 ticking at the last hour's rate,
  // the day iLang is on, the 30-day count, the calls per day and the tables; from /api/pulse on load and every ten
  // minutes while the page stays open. Without scripts, the links remain.
  (function(){
    var box = $('#live'); if (!box) return;
    var fields = {}; $$('[data-pulse]', box).forEach(function(b){ fields[b.getAttribute('data-pulse')] = b; });
    var tables = {}; $$('[data-pulse-table]', box).forEach(function(t){ tables[t.getAttribute('data-pulse-table')] = t.tBodies[0]; });
    var stamp = $('[data-pulse-stamp]', box), chart = $('[data-pulse-chart]', box), rateWrap = $('[data-pulse-rate]', box);
    var genesis = Date.parse(box.getAttribute('data-genesis') + 'T00:00:00Z');
    var T = { none: '(none)', empty: 'Nothing counted yet.', updated: 'Updated ', utc: ' UTC', peak: 'peak ', doors: { mcp: 'The protocol server', 'dsh-mcp': 'The DSH MCP', runtime: 'The runtime files', 'cn-mcp': 'The China node' } };
    function fmt(v){ return isFinite(Number(v)) ? Number(v).toLocaleString('en-US') : '·'; }
    function put(k, v){ var el = fields[k]; if (el && v != null && isFinite(v)) el.textContent = fmt(v); }
    function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function rows(body, list, key){
      if (!body || !list) return;
      var head = body.parentNode.tHead, cols = head && head.rows[0] ? head.rows[0].cells.length : 2;
      var top = list.slice(0, 8), max = Math.max.apply(null, top.map(function(r){ return Number(r.calls) || 0; }).concat([1]));
      body.innerHTML = top.length ? top.map(function(r){
        return '<tr><td><i style="--w:' + Math.round(100 * (Number(r.calls) || 0) / max) + '%"></i>' + esc(r[key] || T.none) + '</td><td>' + fmt(r.calls) + '</td>' + (cols > 2 ? '<td>' + fmt(r.agents) + '</td>' : '') + '</tr>';
      }).join('') : '<tr><td colspan="' + cols + '" class="live-wait">' + T.empty + '</td></tr>';
    }
    function bars(list){
      if (!chart || !list || !list.length) return;
      var days = list.slice(-60), max = Math.max.apply(null, days.map(function(r){ return Number(r.calls) || 0; }).concat([1])), peak = days[0];
      days.forEach(function(r){ if ((Number(r.calls) || 0) > (Number(peak.calls) || 0)) peak = r; });
      $('.lc-bars', chart).innerHTML = days.map(function(r){
        return '<i class="' + (r.source === 'server' ? 'server' : 'gateway') + '" style="--h:' + Math.max(1, Math.round(100 * (Number(r.calls) || 0) / max)) + '%" title="' + esc(r.day) + ': ' + fmt(r.calls) + '"></i>';
      }).join('');
      var ax = {}; $$('[data-pulse-axis]', chart).forEach(function(e){ ax[e.getAttribute('data-pulse-axis')] = e; });
      if (ax.first) ax.first.textContent = days[0].day; if (ax.last) ax.last.textContent = days[days.length - 1].day;
      if (ax.peak) ax.peak.textContent = T.peak + fmt(peak.calls) + ' · ' + peak.day;
    }
    put('day', Math.floor((Date.now() - genesis) / 864e5) + 1);
    var shown = {}, keys = Object.keys(fields).filter(function(k){ return k !== 'day' && k !== 'total' && k !== 'rate' && k !== 'peak'; }), tick = null;
    function count(d){
      // the total climbs at the last hour's rate between refreshes and snaps to the server's number on each
      if (tick) { clearInterval(tick); tick = null; }
      if (d.total == null) return;
      var start = Number(d.total), perSec = (Number(d.rate_per_hour) || 0) / 3600, t0 = Date.now(), last = -1;
      function show(){ var v = Math.floor(start + perSec * (Date.now() - t0) / 1000); if (v !== last) { last = v; put('total', v); } }
      show();
      if (rateWrap) { put('rate', d.rate_per_hour); rateWrap.hidden = !(Number(d.rate_per_hour) > 0); }
      if (!reduce && perSec > 0) tick = setInterval(show, 1000);
    }
    function render(d){
      count(d);
      if (d.peak_day && d.peak_day.calls != null) put('peak', d.peak_day.calls);
      Object.keys(tables).forEach(function(k){
        if (k === 'doors') rows(tables[k], (d.doors || []).map(function(x){ return { doors: T.doors[x.door] || x.name, calls: x.calls_total != null ? x.calls_total : (Number(x.base_requests) || 0) + (Number(x.calls_since) || 0) }; }), 'doors');
        else rows(tables[k], d[k], k.replace('by_', ''));
      });
      bars(d.by_day);
      if (stamp && d.updated) stamp.textContent = T.updated + new Date(d.updated).toISOString().replace('T', ' ').slice(0, 16) + T.utc;
      if (reduce || !root.classList.contains('anim')) { keys.forEach(function(k){ put(k, d[k]); shown[k] = Number(d[k]); }); return; }
      var from = {}; keys.forEach(function(k){ from[k] = shown[k] || 0; });
      var t0 = null;
      function step(now){
        if (t0 === null) t0 = now;
        var p = Math.min(1, (now - t0) / 900), e = 1 - Math.pow(1 - p, 3);
        keys.forEach(function(k){ put(k, Math.round(from[k] + (Number(d[k]) - from[k]) * e)); });
        if (p < 1) requestAnimationFrame(step); else keys.forEach(function(k){ shown[k] = Number(d[k]); });
      }
      requestAnimationFrame(step);
    }
    function load(){
      fetch('/api/pulse', { headers: { accept: 'application/json' } }).then(function(r){ return r.ok ? r.json() : null; })
        .then(function(d){ if (d && d.calls != null) render(d); }).catch(function(){});
    }
    load();
    setInterval(load, 600000);
  })();

})();

// ilang.ai v3: the inner pages. Every section title can be linked to, and a page with several sections gets the rail
// of the home page: a ruler that shows where you are.
(function(){
  'use strict';
  var I = window.ILANG;
  if (!I) return;
  var $ = I.$, $$ = I.$$, root = I.root;
  var heads = $$('.content h2').filter(function(h){ return !h.closest('.pane-head'); });
  if (!heads.length) return;

  // ---- every title can be linked to
  var used = {};
  $$('[id]').forEach(function(el){ used[el.id] = 1; });
  heads.forEach(function(h){
    if (h.id) return;
    var own = '';
    h.childNodes.forEach(function(nd){ if (nd.nodeType === 3) own += nd.nodeValue; });
    var slug = (own || h.textContent).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'section', id = slug, k = 2;
    while (used[id]) id = slug + '-' + (k++);
    used[id] = 1; h.id = id;
  });
  if (location.hash.length > 1) { var want = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (want) want.scrollIntoView(); }

  // ---- the rail
  if (heads.length < 3) return;
  var rail = document.createElement('aside');
  rail.className = 'rail'; rail.setAttribute('aria-hidden', 'true');
  var mark = document.createElement('u'), out = document.createElement('output');
  out.textContent = '0.00';
  rail.appendChild(mark); rail.appendChild(out);
  // where the titles carry their own numbers ("13. Judgment Layer"), the rail shows those and not a count of its own
  var titles = heads.map(function(h){
    var own = '';
    h.childNodes.forEach(function(nd){ if (nd.nodeType === 3) own += nd.nodeValue; });
    return (own || h.textContent).replace(/\s+/g, ' ').trim();
  });
  var numbered = titles.some(function(t){ return /^\d+\./.test(t); });
  var links = heads.map(function(h, i){
    var a = document.createElement('a'), n = numbered ? (/^(\d+)\./.exec(titles[i]) || [])[1] : String(i + 1);
    a.href = '#' + h.id; a.tabIndex = -1;
    a.textContent = n ? (n.length < 2 ? '0' : '') + n : '·';
    a.setAttribute('data-t', titles[i]);
    rail.appendChild(a);
    return a;
  });
  document.body.insertBefore(rail, document.body.firstChild.nextSibling);
  root.classList.add('has-rail');
  var footer = $('footer'), tops = [];
  function place(){
    var max = document.documentElement.scrollHeight - innerHeight, H = rail.clientHeight - 22, last = -99;
    // a title that is stuck under the nav reports where it is stuck, so a section's top is read from what follows its title
    tops = heads.map(function(h){ return (h.nextElementSibling || h).getBoundingClientRect().top + window.scrollY; });
    links.forEach(function(a, i){
      var y = Math.min(1, tops[i] / Math.max(1, max)) * H;
      a.style.top = y + 'px';
      a.classList.toggle('dim', y - last < 13);
      if (y - last >= 13) last = y;
    });
  }
  function onScroll(){
    var y = window.scrollY || window.pageYOffset, max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0, at = -1;
    mark.style.transform = 'translateY(' + p * (rail.clientHeight - 22) + 'px)';
    out.textContent = p.toFixed(2);
    for (var i = 0; i < tops.length; i++) if (tops[i] <= y + innerHeight * .4) at = i;
    links.forEach(function(a, i){ a.classList.toggle('cur', i === at); });
    if (footer) rail.classList.toggle('away', footer.getBoundingClientRect().top < innerHeight - 40);
  }
  place(); onScroll();
  document.addEventListener('ilang:scroll', onScroll);
  window.addEventListener('resize', function(){ place(); onScroll(); });
  window.addEventListener('load', function(){ place(); onScroll(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ place(); onScroll(); });
})();
