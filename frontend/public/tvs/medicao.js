// Medição das páginas das TVs: o Pixel da Meta liga ao abrir a página; a barra avisa e permite recusar.
// Quem recusa desliga o Pixel na hora (consent revoke) e não é mais medido nas próximas visitas.
// A escolha usa a mesma chave da home ('laduna-consent'): quem já recusou lá não é medido aqui.
(() => {
  const PIXEL = '1941935720302918';
  const KEY = 'laduna-consent';
  const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const choice = read();
  let on = false;

  const start = () => {
    if (on) return;
    on = true;
    const f = window.fbq = function () { f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments); };
    if (!window._fbq) window._fbq = f;
    f.push = f; f.loaded = true; f.version = '2.0'; f.queue = [];
    const s = document.createElement('script');
    s.async = true; s.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.append(s);
    fbq('set', 'autoConfig', false, PIXEL); // sem eventos automáticos: só os que o site envia
    fbq('init', PIXEL);
    fbq('track', 'PageView');
  };

  // Eventos padrão da Meta: Contact, InitiateCheckout, Purchase.
  window.ladunaTrack = (event, params) => {
    if (!on) return;
    if (params) fbq('track', event, params); else fbq('track', event);
  };

  if (choice === 'no') return;
  start();
  if (choice === 'yes') return;

  const ask = () => {
    const bar = document.createElement('div');
    bar.className = 'consent';
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-label', 'Cookies de medição');
    bar.innerHTML = '<p>Usamos cookies de medição para entender como o site é usado e melhorar os anúncios. Se preferir, você pode recusar. <a href="/privacidade/">Saiba mais</a></p>'
      + '<div class="consent-actions"><button class="btn btn-solid" type="button" data-consent="yes">Ok</button>'
      + '<button class="btn btn-outline" type="button" data-consent="no">Recusar</button></div>';
    bar.addEventListener('click', e => {
      const b = e.target.closest('[data-consent]');
      if (!b) return;
      try { localStorage.setItem(KEY, b.dataset.consent); } catch {}
      bar.remove();
      if (b.dataset.consent === 'no') { try { fbq('consent', 'revoke'); } catch {} on = false; }
    });
    document.body.append(bar);
  };
  if (document.body) ask(); else document.addEventListener('DOMContentLoaded', ask);
})();
