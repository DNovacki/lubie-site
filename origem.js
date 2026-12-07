// ── Origem do lead no WhatsApp ────────────────────────────────────────────────
// Grava a 1ª origem do visitante (UTM / gclid / referrer) e, em todo clique
// num link wa.me, acrescenta ao texto da mensagem uma linha "ref:" com
// origem + campanha + página do clique. Assim a Jéssica vê no WhatsApp de onde veio.
(function () {
  var KEY = 'lubie_first_touch';
  var NUM = '554132057295';

  function hostOf(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } }

  function captura() {
    var p = new URLSearchParams(location.search);
    var ref = hostOf(document.referrer);
    if (ref && ref === location.hostname.replace(/^www\./, '')) ref = ''; // navegação interna
    var gclid = p.get('gclid') || p.get('gbraid') || p.get('wbraid') || '';
    var fbclid = p.get('fbclid') || '';
    var source = p.get('utm_source') || (gclid ? 'google' : fbclid ? 'facebook' : ref || 'direct');
    var medium = p.get('utm_medium') || (gclid ? 'cpc' : fbclid ? 'social' : ref ? 'referral' : 'direct');
    return {
      source: source, medium: medium,
      campaign: p.get('utm_campaign') || p.get('utm_content') || '',
      term: p.get('utm_term') || '',
      gclid: gclid, landing: location.pathname, ts: new Date().toISOString()
    };
  }

  try {
    var t = captura();
    var temSinal = t.gclid || t.source !== 'direct';
    if (!localStorage.getItem(KEY)) localStorage.setItem(KEY, JSON.stringify(t));
    if (temSinal) sessionStorage.setItem('lubie_last_touch', JSON.stringify(t));
  } catch (e) {}

  function rotulo(t) {
    if (!t || !t.source) return 'Direto';
    var s = (t.source || '').toLowerCase(), m = (t.medium || '').toLowerCase();
    if (t.gclid || (s === 'google' && /cpc|ppc|paid|ads/.test(m))) return 'Google Ads';
    if (/google\./.test(s) || s === 'google') return 'Google orgânico';
    if (/instagram|^ig$/.test(s)) return 'Instagram' + (/cpc|paid|ads/.test(m) ? ' Ads' : '');
    if (/facebook|^fb$|meta/.test(s)) return 'Facebook' + (/cpc|paid|ads/.test(m) ? ' Ads' : '');
    if (/bing/.test(s)) return 'Bing';
    if (/youtube/.test(s)) return 'YouTube';
    if (s === 'direct') return 'Direto';
    return t.source;
  }

  window.lubieRef = function () {
    var ft = {}, lt = null;
    try { ft = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
    try { lt = JSON.parse(sessionStorage.getItem('lubie_last_touch')); } catch (e) {}
    var pag = location.pathname.replace(/^\/|\.html$/g, '') || 'inicio';
    var r = rotulo(ft);
    if (ft.campaign) r += ' · ' + ft.campaign;
    if (lt && rotulo(lt) !== rotulo(ft)) r += ' (agora via ' + rotulo(lt) + (lt.campaign ? ' · ' + lt.campaign : '') + ')';
    r += ' · pág. ' + pag;
    return '\n\n📍 ref: ' + r;
  };

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="wa.me/"]');
    if (!a) return;
    try {
      var u = new URL(a.href);
      var texto;
      if (/^\/message\//.test(u.pathname)) { // link curto não aceita texto: troca pelo número
        texto = 'Olá! Quero saber como funciona o teste de 10 dias sem compromisso.';
        u = new URL('https://wa.me/' + NUM);
      } else {
        texto = u.searchParams.get('text') || 'Olá! Gostaria de mais informações.';
      }
      texto = texto.replace(/\n\n📍 ref:[\s\S]*$/, '') + window.lubieRef();
      u.search = '';
      u.searchParams.set('text', texto);
      a.href = u.toString();
    } catch (err) {}
  }, true);
})();
