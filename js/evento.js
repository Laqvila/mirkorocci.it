/* Pagine evento di mirkorocci.it (24/12/2026).
   Codice comune a tutte le pagine evento, prima ripetuto dentro ogni pagina.
   Sta in un file a parte perché la politica di sicurezza (CSP) delle pagine
   ammette solo script del sito: niente codice scritto dentro l'HTML.
   1. galleria di foto (se la pagina ha #track)
   2. video YouTube caricato solo al clic (se la pagina ha #yt-diretta)
   3. traduzioni IT/EN/ES/FR: il dizionario sta nella pagina, in
      <script type="application/json" id="i18n-dict">, l'indirizzo base è il canonical. */

/* 1. Galleria */
(function(){
  var track = document.getElementById('track');
  if (!track) return;
  var dots  = document.getElementById('dots');
  var count = document.getElementById('count');
  var slides = Array.prototype.slice.call(track.querySelectorAll('.slide'));
  if (!slides.length) return;
  var current = 0;

  slides.forEach(function(s, i){
    var b = document.createElement('button');
    b.className = 'dot';
    b.type = 'button';
    b.setAttribute('role','tab');
    b.addEventListener('click', function(){ go(i); });
    dots.appendChild(b);
  });
  var dotEls = Array.prototype.slice.call(dots.children);
  var WORDS = { it:['Foto','di'], en:['Photo','of'], es:['Foto','de'], fr:['Photo','sur'] };
  function labelDots(){
    var w = WORDS[document.documentElement.lang] || WORDS.it;
    dotEls.forEach(function(d, i){ d.setAttribute('aria-label', w[0] + ' ' + (i+1) + ' ' + w[1] + ' ' + slides.length); });
  }
  labelDots();
  document.addEventListener('mr-lang', labelDots);

  var calmo = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function go(i){
    current = Math.max(0, Math.min(slides.length - 1, i));
    track.scrollTo({ left: slides[current].offsetLeft - track.offsetLeft, behavior: calmo ? 'auto' : 'smooth' });
    sync();
  }
  function sync(){
    dotEls.forEach(function(d, i){ d.setAttribute('aria-current', i === current ? 'true' : 'false'); });
    count.textContent = (current + 1) + ' / ' + slides.length;
  }
  function nearest(){
    var mid = track.scrollLeft + track.clientWidth / 2, best = 0, bestD = Infinity;
    slides.forEach(function(s, i){
      var c = s.offsetLeft - track.offsetLeft + s.offsetWidth / 2;
      var d = Math.abs(c - mid);
      if (d < bestD){ bestD = d; best = i; }
    });
    return best;
  }

  document.querySelector('.prev').addEventListener('click', function(){ go(current - 1); });
  document.querySelector('.next').addEventListener('click', function(){ go(current + 1); });

  var t;
  track.addEventListener('scroll', function(){
    clearTimeout(t);
    t = setTimeout(function(){ current = nearest(); sync(); }, 90);
  }, { passive: true });

  track.addEventListener('keydown', function(e){
    if (e.key === 'ArrowRight'){ e.preventDefault(); go(current + 1); }
    if (e.key === 'ArrowLeft'){ e.preventDefault(); go(current - 1); }
  });

  sync();
})();

/* 2. Video */
/* Il video YouTube si carica solo quando il visitatore preme play (youtube-nocookie). */
(function(){
  var box = document.getElementById('yt-diretta');
  if (!box) return;
  var btn = box.querySelector('.yt-btn');
  btn.addEventListener('click', function(){
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(box.dataset.yt) + '?start=' + encodeURIComponent(box.dataset.start) + '&autoplay=1&rel=0';
    f.title = box.dataset.title;
    f.setAttribute('allow', 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen');
    f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    f.setAttribute('allowfullscreen', '');
    box.replaceChild(f, btn);
    f.focus();
  });
})();

/* 3. Traduzioni */
(function(){
  var dict = document.getElementById('i18n-dict');
  var T = {};
  try { T = JSON.parse(dict ? dict.textContent : '{}'); } catch (e) {}
  var LANGS = ['it','en','es','fr'], BASE = (function(){ var c = document.querySelector('link[rel="canonical"]'); return (c ? c.href : location.href).split(/[?#]/)[0]; })();
  var els = [].slice.call(document.querySelectorAll('[data-i18n]'));
  var alts = [].slice.call(document.querySelectorAll('[data-i18n-alt]'));
  var arias = [].slice.call(document.querySelectorAll('[data-i18n-aria]'));
  var desc = document.querySelector('meta[name="description"]');
  var orig = { title: document.title, desc: desc ? desc.content : '' };
  els.forEach(function(el){ el.dataset.itHtml = el.innerHTML; });
  alts.forEach(function(el){ el.dataset.itAlt = el.alt; });
  arias.forEach(function(el){ el.dataset.itAria = el.getAttribute('aria-label'); });
  function t(l, k){ return (T[l] && T[l][k] != null) ? T[l][k] : null; }
  function apply(l){
    if (LANGS.indexOf(l) < 0) l = 'it';
    document.documentElement.lang = l;
    els.forEach(function(el){ var v = l === 'it' ? el.dataset.itHtml : t(l, el.dataset.i18n); if (v != null) el.innerHTML = v; });
    alts.forEach(function(el){ var v = l === 'it' ? el.dataset.itAlt : t(l, el.dataset.i18nAlt); if (v != null) el.alt = v; });
    arias.forEach(function(el){ var v = l === 'it' ? el.dataset.itAria : t(l, el.dataset.i18nAria); if (v != null) el.setAttribute('aria-label', v); });
    document.title = l === 'it' ? orig.title : (t(l, 'title') || orig.title);
    if (desc) desc.content = l === 'it' ? orig.desc : (t(l, 'desc') || orig.desc);
    [].forEach.call(document.querySelectorAll('.langs button'), function(b){ b.setAttribute('aria-pressed', String(b.dataset.l === l)); });
    var href = l === 'it' ? BASE : BASE + '?lang=' + l;
    var can = document.querySelector('link[rel="canonical"]'); if (can) can.href = href;
    var og = document.querySelector('meta[property="og:url"]'); if (og) og.content = href;
    try {
      var q = new URLSearchParams(location.search);
      if (l === 'it') q.delete('lang'); else q.set('lang', l);
      var qs = q.toString();
      history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
    } catch (e) {}
    try { localStorage.setItem('mr-lang', l); } catch (e) {}
    document.dispatchEvent(new CustomEvent('mr-lang', { detail: l }));
  }
  var start = 'it';
  try { start = new URLSearchParams(location.search).get('lang') || localStorage.getItem('mr-lang') || 'it'; } catch (e) {}
  apply(start);
  [].forEach.call(document.querySelectorAll('.langs button'), function(b){ b.addEventListener('click', function(){ apply(b.dataset.l); }); });
})();
