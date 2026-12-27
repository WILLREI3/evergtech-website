/* ETS visitor-action tracking: sends Google Analytics events for every way a visitor can
   reach ETS or engage with content. Sends only what was clicked, never anything typed. */
(function () {
  function send(name, params) { try { if (window.gtag) window.gtag('event', name, params || {}); } catch (e) {} }
  var page = location.pathname.replace(/^\/evergtech-website/, '') || '/';

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a, button');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var where = a.closest('#ets-tick') ? 'breach_ticker' : a.closest('.ets-faq') ? 'faq_helper' : a.closest('footer') ? 'footer' : a.closest('header, nav') ? 'header' : 'page';
    if (/^tel:/i.test(href)) return send('contact_click', { method: 'phone', location: where, page_path: page });
    if (/^mailto:/i.test(href)) return send('contact_click', { method: 'email', location: where, page_path: page });
    if (a.id === 'ets-tick') return send('breach_ticker_click', { page_path: page });
    if (a.hasAttribute('data-open-faq')) return send('faq_open', { location: 'contact_us', page_path: page });
    if (/#assessment\b/.test(href)) return send('assessment_cta_click', { cta_text: (a.textContent || '').trim().slice(0, 60), location: where, page_path: page });
    if (/#plans\b/.test(href)) return send('plans_click', { location: where, page_path: page });
    if (/forms\.gle|docs\.google\.com\/forms/.test(href)) return send('questionnaire_open', { page_path: page });
    if (a.closest('#news, #cw-list, .btally-list') && /^https?:/i.test(href)) {
      var src = '';
      var s = a.querySelector('.src, .cw-meta, small');
      if (s) { var c = s.cloneNode(true); c.querySelectorAll('.topic, .cw-topic').forEach(function (t) { t.remove(); }); src = (c.textContent || '').split('·')[0].trim().slice(0, 60); }
      return send('cyber_news_click', { news_source: src, location: a.closest('#cw-list') ? 'homepage_alert' : 'cyber_watch', page_path: page });
    }
    if (/^https?:/i.test(href) && a.hostname && a.hostname !== location.hostname) send('outbound_click', { link_domain: a.hostname, page_path: page });
  }, true);

  // Article reading depth: one event at 50% and one at 90% of the article.
  var art = document.querySelector('link[href*="article.css"]') && document.querySelector('main article');
  if (art) {
    var sent = {};
    var check = function () {
      var r = art.getBoundingClientRect();
      var seen = Math.min(1, Math.max(0, (innerHeight - r.top) / r.height));
      [50, 90].forEach(function (p) {
        if (!sent[p] && seen * 100 >= p) { sent[p] = 1; send('article_read', { percent: p, page_path: page, article_title: document.title.split('|')[0].trim() }); }
      });
      if (sent[90]) removeEventListener('scroll', check);
    };
    addEventListener('scroll', check, { passive: true });
  }
})();
