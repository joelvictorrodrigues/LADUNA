// Medição das páginas das TVs: Pixel da Meta, só depois que a pessoa aceita os cookies de medição.
// A escolha usa a mesma chave da home ('laduna-consent'), então quem já aceitou ou recusou lá não vê a barra de novo.
(() => {
  const PIXEL = '1941935720302918';
  const KEY = 'laduna-consent';
  const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const pending = [];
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
    fbq('init', PIXEL);
    fbq('track', 'PageView');
    pending.splice(0).forEach(args => fbq(...args));
  };

  // Eventos padrão da Meta: Contact, InitiateCheckout, Purchase. Antes do aceite, ficam guardados e só saem se ele vier.
  window.ladunaTrack = (event, params) => {
    const args = params ? ['track', event, params] : ['track', event];
    if (on) fbq(...args); else if (read() !== 'no') pending.push(args);
  };

  const choice = read();
  if (choice === 'yes') { start(); return; }
  if (choice === 'no') return;

  const ask = () => {
    const bar = document.createElement('div');
    bar.className = 'consent';
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-label', 'Cookies de medição');
    bar.innerHTML = '<p>Usamos cookies de medição para entender como o site é usado e melhorar os anúncios. Você escolhe. <a href="/privacidade/">Saiba mais</a></p>'
      + '<div class="consent-actions"><button class="btn btn-solid" type="button" data-consent="yes">Aceitar</button>'
      + '<button class="btn btn-outline" type="button" data-consent="no">Recusar</button></div>';
    bar.addEventListener('click', e => {
      const b = e.target.closest('[data-consent]');
      if (!b) return;
      try { localStorage.setItem(KEY, b.dataset.consent); } catch {}
      bar.remove();
      if (b.dataset.consent === 'yes') start(); else pending.length = 0;
    });
    document.body.append(bar);
  };
  if (document.body) ask(); else document.addEventListener('DOMContentLoaded', ask);
})();
