/* Pagina mirkorocci.it/laquilive/evento/?id=... : apre l'evento nell'app L'AquiLive.
   Spostato qui dall'HTML il 24/12/2026 per la politica di sicurezza (CSP) della pagina. */
(function () {
  var PLAY = 'https://play.google.com/store/apps/details?id=it.aqlive99.app';
  var SB = 'https://kdgytiribodwqccvwzvc.supabase.co';
  // chiave PUBBLICA (la stessa dentro l'app): legge solo ciò che le regole del database espongono a tutti
  var CHIAVE = 'sb_publishable_-tudt_coGbSiMfFxTWZ9yQ_YYxUtBid';

  var id = (new URLSearchParams(location.search).get('id') || '').trim();
  var valido = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
  var ua = navigator.userAgent || '';
  var android = /Android/i.test(ua);
  var ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var apri = document.getElementById('apri');

  // il tocco si conta nello Studio come «condivisione»: niente IP, niente identificativi
  try {
    fetch(SB + '/rest/v1/rpc/registra_click_link', {
      method: 'POST', keepalive: true,
      headers: { 'Content-Type': 'application/json', apikey: CHIAVE, Authorization: 'Bearer ' + CHIAVE },
      body: JSON.stringify({ p_canale: 'condivisione', p_destinazione: 'evento', p_piattaforma: ios ? 'ios' : android ? 'android' : 'altro' })
    }).catch(function () {});
  } catch (e) { /* il conteggio non deve mai fermare l'apertura */ }

  // senza un id valido resta la pagina degli store, senza il tasto «Apri»
  if (!valido) { apri.className += ' nascosto'; return; }

  var schema = 'aqlive99://evento/' + id;
  // su Android l'intent fa tutto da solo: apre l'app se c'è, altrimenti Google Play
  var intent = 'intent://evento/' + id + '#Intent;scheme=aqlive99;package=it.aqlive99.app;' +
               'S.browser_fallback_url=' + encodeURIComponent(PLAY) + ';end';
  apri.href = android ? intent : schema;

  if (android) {
    document.getElementById('apple').className += ' nascosto';
    location.href = intent;
  } else if (ios) {
    document.getElementById('play').className += ' nascosto';
    // se l'app c'è iOS chiede «Aprire in L'AquiLive?»; se non c'è resta questa pagina col tasto dell'App Store
    setTimeout(function () { location.href = schema; }, 250);
  } else {
    // da computer non c'è niente da aprire: si mostrano l'evento e i due store
    apri.className += ' nascosto';
    document.getElementById('senza').textContent = "L'app è gratuita, per Android e iPhone.";
  }

  // l'anteprima dell'evento: titolo, quando e dove
  fetch(SB + '/rest/v1/event_canonical?select=title,start_at,venue_name,comune,image_url&id=eq.' + id + '&limit=1',
        { headers: { apikey: CHIAVE, Authorization: 'Bearer ' + CHIAVE } })
    .then(function (r) { return r.ok ? r.json() : []; })
    .then(function (righe) {
      var e = righe && righe[0];
      if (!e) return;
      document.getElementById('titolo').textContent = e.title || "Un evento su L'AquiLive";
      document.title = (e.title ? e.title + ' — ' : '') + "L'AquiLive";
      if (e.start_at) {
        var d = new Date(e.start_at);
        document.getElementById('quando').textContent = '📅 ' + d.toLocaleDateString('it-IT',
          { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Rome' }) + ', ' +
          d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Rome' });
      }
      var dove = [e.venue_name, e.comune].filter(function (x, i, a) { return x && a.indexOf(x) === i; }).join(', ');
      if (dove) document.getElementById('dove').textContent = '📍 ' + dove;
      if (e.image_url && /^https:\/\//i.test(e.image_url)) {
        var foto = document.getElementById('foto');
        foto.onload = function () { foto.className = ''; };
        foto.src = e.image_url;
      }
    })
    .catch(function () { /* la pagina funziona anche senza anteprima */ });
})();
