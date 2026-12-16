/* ETS breach ticker: a slim scrolling bar at the very top of every page.
   Reads data/incidents.json (the sourced ETS tally) and links to the live alert box on the homepage. */
(function () {
  if (document.getElementById('ets-tick')) return;
  var css = ''
    + '.ets-tick{position:relative;z-index:60;display:block;background:#7F1D1D;color:#FFF;text-decoration:none;font:500 13px/1 var(--body,system-ui,sans-serif);overflow:hidden;border-bottom:1px solid #991B1B}'
    + '.ets-tick:hover,.ets-tick:focus-visible{background:#991B1B;outline:none}'
    + '.ets-tick-in{display:flex;align-items:center;height:36px}'
    + '.ets-tick-tag{flex:none;display:flex;align-items:center;gap:8px;height:100%;padding:0 14px 0 16px;background:#DC2626;font:600 11px/1 var(--mono,ui-monospace,monospace);letter-spacing:.12em;text-transform:uppercase;position:relative;z-index:1;box-shadow:8px 0 12px -4px #7F1D1D}'
    + '.ets-tick-tag i{width:7px;height:7px;border-radius:50%;background:#FFF;animation:etsPulse 1.6s infinite}'
    + '@keyframes etsPulse{0%{box-shadow:0 0 0 0 rgba(255,255,255,.9)}70%{box-shadow:0 0 0 7px rgba(255,255,255,0)}100%{box-shadow:0 0 0 0 rgba(255,255,255,0)}}'
    + '.ets-tick-view{flex:1;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 3%,#000 95%,transparent);mask-image:linear-gradient(90deg,transparent,#000 3%,#000 95%,transparent)}'
    + '.ets-tick-track{display:inline-flex;white-space:nowrap;will-change:transform;animation:etsRoll var(--ets-dur,40s) linear infinite}'
    + '.ets-tick:hover .ets-tick-track,.ets-tick:focus-visible .ets-tick-track{animation-play-state:paused}'
    + '.ets-tick-seg{display:inline-flex;align-items:center;gap:22px;padding-right:22px}'
    + '.ets-tick-seg b{font-weight:700;font-size:14px}.ets-tick-seg em{font-style:normal;opacity:.75}.ets-tick-dot{opacity:.45}'
    + '.ets-tick-num{display:inline-block;min-width:1.6em;padding:3px 7px;border-radius:6px;background:#FFF;color:#991B1B;font:700 13px/1 var(--mono,ui-monospace,monospace);text-align:center}'
    + '.ets-tick-cta{flex:none;height:100%;display:flex;align-items:center;gap:6px;padding:0 16px;font-weight:600;background:#7F1D1D;position:relative;z-index:1;box-shadow:-10px 0 12px -4px #7F1D1D}'
    + '@keyframes etsRoll{from{transform:translateX(0)}to{transform:translateX(-50%)}}'
    + '@media (prefers-reduced-motion:reduce){.ets-tick-track{animation:none}.ets-tick-tag i{animation:none}}'
    + '@media (max-width:640px){.ets-tick-tag span{display:none}.ets-tick-tag{padding:0 12px}.ets-tick-cta{padding:0 12px;font-size:12px}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var onHome = !!document.getElementById('cw');
  var M = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function md(d) { var p = d.split('-'); return M[Number(p[1]) - 1] + ' ' + Number(p[2]); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  fetch('data/incidents.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (d) {
    var list = (d.incidents || []).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    if (!list.length) return;
    var yr = new Date().getFullYear();
    var thisYear = list.filter(function (i) { return i.year === yr; });
    var lastYear = list.filter(function (i) { return i.year === yr - 1; });

    var a = el('a', 'ets-tick'); a.id = 'ets-tick';
    a.href = onHome ? '#cw' : './#cw';
    var n = thisYear.length;
    a.setAttribute('aria-label', n + ' hospitality data breaches tracked so far in ' + yr + '. Go to the live cyber alert.');
    var inner = el('span', 'ets-tick-in');
    var tag = el('span', 'ets-tick-tag'); tag.appendChild(el('i')); tag.appendChild(el('span', null, 'Breach watch'));
    var view = el('span', 'ets-tick-view'); var track = el('span', 'ets-tick-track');

    function segment() {
      var s = el('span', 'ets-tick-seg'); s.setAttribute('aria-hidden', 'true');
      var c = el('span'); c.appendChild(el('span', 'ets-tick-num', String(n)));
      c.appendChild(document.createTextNode(' hospitality data breaches tracked in ' + yr + ' so far'));
      s.appendChild(c);
      if (lastYear.length && (n < 3)) { s.appendChild(el('span', 'ets-tick-dot', '•')); s.appendChild(el('span', null, yr - 1 + ' total: ' + lastYear.length)); }
      (thisYear.length ? thisYear : list).slice(0, 5).forEach(function (i) {
        s.appendChild(el('span', 'ets-tick-dot', '•'));
        var x = el('span'); x.appendChild(el('b', null, i.org.replace(/ \(.*\)$/, '')));
        x.appendChild(el('em', null, '  ' + (i.topic || '') + ' · ' + md(i.date))); s.appendChild(x);
      });
      s.appendChild(el('span', 'ets-tick-dot', '•'));
      return s;
    }
    track.appendChild(segment()); track.appendChild(segment());
    view.appendChild(track);
    var cta = el('span', 'ets-tick-cta', 'See live alert →');
    inner.appendChild(tag); inner.appendChild(view); inner.appendChild(cta); a.appendChild(inner);
    document.body.insertBefore(a, document.body.firstChild);
    requestAnimationFrame(function () { var w = track.scrollWidth / 2; a.style.setProperty('--ets-dur', Math.max(25, w / 60) + 's'); });

    if (onHome) a.addEventListener('click', function (e) {
      var box = document.getElementById('cw'); if (!box || box.hidden) return;
      e.preventDefault(); box.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
      box.animate && box.animate([{ boxShadow: '0 0 0 0 rgba(220,38,38,.7)' }, { boxShadow: '0 0 0 18px rgba(220,38,38,0)' }], { duration: 900, iterations: 2 });
      history.replaceState(null, '', '#cw');
    });
  }).catch(function () {});
})();
