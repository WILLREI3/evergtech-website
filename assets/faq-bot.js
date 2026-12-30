/* "Ask ETS" FAQ helper. Answers common questions from a fixed list written by ETS.
   No AI service, no data stored, nothing sent anywhere except an anonymous
   Google Analytics event naming which question was asked (never the typed text). */
(function () {
  if (window.__etsFaq) return; window.__etsFaq = true;
  var base = (document.querySelector('a.logo') || {}).getAttribute ? document.querySelector('a.logo').getAttribute('href') : './';
  if (!base || base === '/') base = './';
  var home = function (hash) { return base + (hash || ''); };
  var CALL = '<a href="tel:+12012280411">(201) 228-0411</a>';
  var MAIL = '<a href="mailto:hello@evergtech.com">hello@evergtech.com</a>';

  var FAQ = [
    { id: 'what', q: 'What does ETS do?', k: 'ets services service offer company business provide',
      a: 'We\'re a hospitality technology partner: managed IT, 24/7 network and Wi-Fi monitoring, cybersecurity, systems integration and practical AI for independent and franchise hotels, management companies and event venues. We work on the owner\'s side.' },
    { id: 'who', q: 'Who do you work with?', k: 'work with clients customers hotel hotels boutique independent franchise franchised branded flagged brand owner owners management company group venue venues event industry',
      a: 'Independent hotels (including boutique), franchise hotels, owners with several properties, management companies and event venues. Independents get the IT team they don\'t have; franchise owners get an advocate who keeps them on brand standards and PCI while controlling costs.' },
    { id: 'price', q: 'How much does it cost?', k: 'cost price pricing how much plan plans fee fees monthly quote rate rates budget',
      a: 'Our managed service plans are monthly and quoted after your free assessment, so the price fits your property instead of a generic package. <a href="' + home('#plans') + '">See the three plans</a>.' },
    { id: 'plans', q: 'What\'s the difference between plans?', k: 'difference plans tiers tier essentials growth premier compare which plan',
      a: '<b>Essentials</b>: 24/7 monitoring, help desk, cybersecurity and vendor management. <b>Growth</b>: adds systems integration, AI request routing, a digital guest concierge and quarterly reviews. <b>Premier</b>: adds AI demand forecasting, event technology support and a dedicated strategic advisor. Every plan includes a named ETS advisor.' },
    { id: 'free', q: 'Is the assessment really free?', k: 'free assessment cost catch obligation really included includes what do i get',
      a: 'Yes. It includes a 10-minute questionnaire, a 45-minute video call, a written report with risk ratings and your top three AI opportunities, and a 20-minute review call. No obligation and no follow-up sequences. <a href="' + home('#assessment') + '">Request it here</a>.' },
    { id: 'how', q: 'How does the assessment work?', k: 'how assessment work process steps long time take minutes questionnaire call report',
      a: 'Five steps, under 90 minutes of your time: request (2 min), questionnaire (10 min), video call (45 min), written report within five business days, and a 20-minute review call. <a href="' + home('#how-assessment') + '">See the walkthrough</a>.' },
    { id: 'remote', q: 'Do you come on-site?', k: 'onsite on-site site visit visits in person remote remotely video come',
      a: 'The free assessment is done entirely remotely, by video. On-site work is a paid service, quoted only if you ask for it.' },
    { id: 'notincl', q: 'What isn\'t included in the free assessment?', k: 'not included exclude excluded penetration pentest audit redesign fix configure contract',
      a: 'On-site visits, fixing or configuring anything, penetration testing or a full security audit, detailed network redesign, vendor contract review, and ongoing monitoring. These are paid services, quoted separately only if you ask.' },
    { id: 'passwords', q: 'Will you ask for our passwords?', k: 'password passwords login logins credentials access safe secure data confidential',
      a: 'Never. The questionnaire is multiple choice and answered from memory, and your answers stay confidential to you and ETS.' },
    { id: 'reply', q: 'How quickly will I hear back?', k: 'how quickly soon hear back reply response respond wait when days',
      a: 'Your questionnaire link arrives by email right away. Once you complete it, an ETS advisor replies within two business days to schedule your call, and your report arrives within five business days of the call.' },
    { id: 'area', q: 'Where are you located?', k: 'where located location area areas serve service new york nyc nj jersey city nationwide local',
      a: 'We\'re based in Jersey City, NJ, and serve the New York metro area. Assessments are remote, so we can help properties across the US.' },
    { id: 'support', q: 'Do you offer 24/7 support?', k: '24/7 24 7 support hours open monitoring night weekend after hours always',
      a: 'Our managed plans include 24/7 network, Wi-Fi and security monitoring. To talk with us directly, call ' + CALL + ' during weekday business hours.' },
    { id: 'urgent', q: 'I have an urgent IT or security problem', k: 'urgent emergency now hacked breach down outage problem broken help asap attack',
      a: 'Call us at ' + CALL + ' during weekday business hours, or email ' + MAIL + '. If card or guest data may be at risk, say so at the start of your message so we see it first.' },
    { id: 'security', q: 'How do you protect a hotel from cyberattacks?', k: 'cyber cybersecurity security phishing hack hacking ransomware protect threat threats',
      a: 'We lock down payment systems, guest data and staff inboxes, train staff to spot phishing, and watch for threats 24/7. Read <a href="' + home('hotel-cybersecurity-front-desk') + '">why the front desk is your biggest risk</a>.' },
    { id: 'news', q: 'What cyber threats are hitting hotels right now?', k: 'news recent latest current breach breaches attack attacks hitting happening incidents watch threats',
      a: 'See our <a href="' + home('cyber-watch') + '">Hotel Cyber Watch</a>: recent breaches, ransomware and scams affecting hotels, refreshed every morning.' },
    { id: 'franchise', q: 'Do you work with franchise (branded) hotels?', k: 'franchise franchised branded brand flag flagged standards pip pci marriott hilton ihg hyatt wyndham choice approved vendor',
      a: 'Yes. We work for the owner alongside the brand: keeping your network, security and systems on brand standards and PCI, managing vendors and costs, and handling what the brand help desk doesn\'t cover. <a href="' + home('#assessment') + '">Book a free assessment</a>.' },
    { id: 'ai', q: 'How can AI help my hotel?', k: 'ai artificial intelligence automation automate chatbot concierge forecast forecasting',
      a: 'The uses that pay off: a multilingual digital concierge for routine guest questions, automatic request routing between departments, and staffing and demand forecasts from your occupancy data. Read <a href="' + home('ai-for-independent-and-franchise-hotels') + '">where AI actually pays off</a>.' },
    { id: 'wifi', q: 'Can you help with Wi-Fi or event Wi-Fi?', k: 'wifi wi-fi wireless internet network slow event events conference ballroom bandwidth',
      a: 'Yes. We monitor and improve guest and staff Wi-Fi, and support event and conference technology. Planning an event? Use our <a href="' + home('event-wifi-checklist') + '">venue Wi-Fi checklist</a>.' },
    { id: 'systems', q: 'Do you work with our PMS and POS?', k: 'pms pos opera mews cloudbeds toast simphony square booking integration integrate vendor vendors systems',
      a: 'Yes. We manage vendors for PMS, POS and telecom, and connect your property management, point-of-sale and booking systems so staff stop re-typing data.' },
    { id: 'experience', q: 'How experienced is ETS?', k: 'experience experienced years history track record references reference trust',
      a: '30+ years in hospitality and events, including a 10-year continuous enterprise partnership with a New York hotel ownership group. <a href="' + home('#proof') + '">Read what they said</a>.' },
    { id: 'contact', q: 'How do I contact you?', k: 'contact phone call email reach talk speak number address',
      a: 'Call ' + CALL + ', email ' + MAIL + ', or <a href="' + home('#assessment') + '">request a free assessment</a>.' },
    { id: 'vendor', q: 'I want to sell a product or service to ETS', k: 'sell vendor partner partnership marketing pitch sales agency offer',
      a: 'Thanks, but this site is for hotels and venues, and we don\'t take vendor or marketing pitches here. If we\'re looking for a partner, we\'ll reach out on LinkedIn.' },
    { id: 'privacy', q: 'What do you do with my information?', k: 'privacy information data personal cookies policy share sell',
      a: 'We use your details only to run your assessment and never sell them. See our <a href="' + home('privacy-policy') + '">privacy policy</a>.' }
  ];
  var CHIPS = ['how', 'price', 'free', 'remote', 'reply'];

  function words(s) { return (s.toLowerCase().match(/[a-z0-9\/-]+/g) || []).filter(function (w) { return w.length > 1; }); }
  var STOP = { the: 1, and: 1, you: 1, your: 1, for: 1, our: 1, can: 1, are: 1, is: 1, do: 1, does: 1, we: 1, my: 1, me: 1, to: 1, of: 1, a: 1, an: 1, in: 1, on: 1, it: 1, with: 1, what: 1, how: 1, who: 1, where: 1, when: 1, why: 1, which: 1, any: 1, there: 1, have: 1, has: 1, will: 1, would: 1, about: 1, this: 1, that: 1, be: 1, get: 1, if: 1, or: 1, much: 0 };
  function match(text) {
    var ws = words(text).filter(function (w) { return !STOP[w]; });
    var best = null, bestScore = 0;
    FAQ.forEach(function (f) {
      var keys = (f.k + ' ' + f.q).toLowerCase();
      var s = 0;
      ws.forEach(function (w) { if ((' ' + keys + ' ').indexOf(' ' + w + ' ') >= 0) s += 2; else if (w.length > 3 && keys.indexOf(w.slice(0, 4)) >= 0) s += 1; });
      if (s > bestScore) { bestScore = s; best = f; }
    });
    return bestScore >= 2 ? best : null;
  }
  function track(id) { try { if (window.gtag) window.gtag('event', 'faq_question', { faq_id: id }); } catch (e) {} }

  var css = ''
    + '.ets-faq-btn.mini{padding:15px}.ets-faq-btn.mini .ets-faq-lbl{display:none}.ets-faq-btn{position:fixed;right:20px;bottom:20px;z-index:9998;display:flex;align-items:center;gap:8px;border:0;border-radius:999px;padding:14px 18px;background:#0E8FC4;color:#03111D;font:600 15px/1 Figtree,system-ui,sans-serif;box-shadow:0 8px 24px rgba(3,17,29,.3);cursor:pointer}'
    + '.ets-faq-btn:focus-visible{outline:3px solid #EAF1FB;outline-offset:3px}'
    + '.ets-faq{position:fixed;right:20px;bottom:84px;z-index:9999;width:min(380px,calc(100vw - 32px));max-height:min(560px,calc(100vh - 120px));display:flex;flex-direction:column;background:#FFFFFF;color:#0B1626;border:1px solid #D8E0EB;border-radius:18px;box-shadow:0 18px 48px rgba(3,17,29,.28);font:400 15px/1.5 Figtree,system-ui,sans-serif;overflow:hidden;padding:0;margin:0}.ets-faq *{box-sizing:border-box}.ets-faq p{margin:0}'
    + '.ets-faq[hidden]{display:none}'
    + '.ets-faq header{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:14px 16px;background:#081A36;color:#EAF1FB}'
    + '.ets-faq header b{font:600 16px/1.2 "Bricolage Grotesque",Figtree,system-ui,sans-serif}.ets-faq header span{display:block;font-size:12px;color:#9FB3D1}'
    + '.ets-faq header button{background:none;border:0;color:#EAF1FB;font-size:22px;line-height:1;cursor:pointer;padding:4px 8px;border-radius:8px}'
    + '.ets-faq .log{flex:1;overflow-y:auto;padding:14px 16px;display:flex;flex-direction:column;gap:10px}'
    + '.ets-faq .m{max-width:88%;padding:10px 12px;border-radius:14px}.ets-faq .bot{background:#F4F7FB;border:1px solid #D8E0EB;align-self:flex-start}.ets-faq .me{background:#1F5FE0;color:#FFFFFF;align-self:flex-end}'
    + '.ets-faq .m a{color:#1F5FE0;font-weight:600}.ets-faq .chips{display:flex;flex-wrap:wrap;gap:6px}'
    + '.ets-faq .chips button{border:1px solid #0E8FC4;background:#E1F3FB;color:#03111D;border-radius:999px;padding:6px 10px;font:500 13px Figtree,system-ui,sans-serif;cursor:pointer;text-align:left}'
    + '.ets-faq form{display:flex;gap:8px;padding:12px;border-top:1px solid #D8E0EB}'
    + '.ets-faq input{flex:1;min-width:0;border:1px solid #D8E0EB;border-radius:10px;padding:10px 12px;font:400 15px Figtree,system-ui,sans-serif;color:#0B1626;background:#FFFFFF}'
    + '.ets-faq form button{border:0;border-radius:10px;padding:10px 14px;background:#0E8FC4;color:#03111D;font:600 14px Figtree,system-ui,sans-serif;cursor:pointer}'
    + '.ets-faq .note{font-size:11.5px;color:#556275;padding:0 16px 10px}'
    + '@media (prefers-color-scheme:dark){.ets-faq{background:#0E1A2E;color:#E4ECF7;border-color:#1E2E47}.ets-faq .bot{background:#070F1C;border-color:#1E2E47}.ets-faq .m a{color:#38C6F4}.ets-faq input{background:#070F1C;color:#E4ECF7;border-color:#1E2E47}.ets-faq form{border-color:#1E2E47}.ets-faq .chips button{background:#0C2A3A;color:#E4ECF7;border-color:#38C6F4}.ets-faq .note{color:#93A5BF}}'
    + '@media (prefers-reduced-motion:no-preference){.ets-faq{animation:etsfaq .18s ease-out}@keyframes etsfaq{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var btn = document.createElement('button');
  btn.className = 'ets-faq-btn'; btn.type = 'button'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'ets-faq');
  btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg><span class="ets-faq-lbl">Questions?</span>';
  btn.setAttribute('aria-label', 'Questions? Ask ETS');
  // on phones, shrink to an icon once the visitor scrolls, so it never covers the text they're reading
  var mq = matchMedia('(max-width: 760px)');
  function sizeBtn(){ btn.classList.toggle('mini', mq.matches && scrollY > 400); }
  addEventListener('scroll', sizeBtn, {passive: true}); sizeBtn();
  var box = document.createElement('section');
  box.className = 'ets-faq'; box.id = 'ets-faq'; box.hidden = true; box.setAttribute('aria-label', 'Ask ETS: common questions');
  box.innerHTML = '<header><div><b>Ask ETS</b><span>Quick answers to common questions</span></div><button type="button" aria-label="Close">×</button></header>'
    + '<div class="log" aria-live="polite"></div>'
    + '<form><label class="sr" for="ets-faq-q" style="position:absolute;left:-9999px">Your question</label><input id="ets-faq-q" autocomplete="off" maxlength="200" placeholder="Type a question…"><button type="submit">Ask</button></form>'
    + '<p class="note">Automated answers to common questions. For anything else, call (201) 228-0411.</p>';
  document.body.appendChild(btn); document.body.appendChild(box);
  var log = box.querySelector('.log'), input = box.querySelector('input');

  function say(html, who) { var d = document.createElement('div'); d.className = 'm ' + (who || 'bot'); d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; }
  function chips(ids) {
    var d = document.createElement('div'); d.className = 'chips';
    ids.forEach(function (id) { var f = FAQ.filter(function (x) { return x.id === id; })[0]; if (!f) return;
      var b = document.createElement('button'); b.type = 'button'; b.textContent = f.q; b.onclick = function () { ask(f.q, f); }; d.appendChild(b); });
    log.appendChild(d); log.scrollTop = log.scrollHeight;
  }
  function ask(text, f) {
    var me = say('', 'me'); me.textContent = text;
    f = f || match(text);
    if (f) { say(f.a); track(f.id); }
    else { say('I\'m a simple helper and don\'t have an answer for that one. Call ' + CALL + ', email ' + MAIL + ', or try one of these:'); chips(['how', 'price', 'contact']); track('no_match'); }
  }
  var started = false;
  function open(v) {
    box.hidden = !v; btn.setAttribute('aria-expanded', String(v));
    if (v && !started) { started = true; say('Hi! I can answer common questions about ETS and the free technology assessment. Pick one or type your own:'); chips(CHIPS); }
    if (v) setTimeout(function () { input.focus(); }, 50); else btn.focus();
  }
  btn.onclick = function () { open(box.hidden); };
  // Any element with data-open-faq on the page opens the helper (e.g. the "Ask a quick question" button)
  document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-open-faq]'); if (t) { e.preventDefault(); open(true); } });
  box.querySelector('header button').onclick = function () { open(false); };
  box.addEventListener('keydown', function (e) { if (e.key === 'Escape') open(false); });
  box.querySelector('form').onsubmit = function (e) { e.preventDefault(); var t = input.value.trim(); if (!t) return; input.value = ''; ask(t); };
})();
