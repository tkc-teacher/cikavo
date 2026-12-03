/* Офлайн-режим і встановлення сайту як застосунку (PWA) — підключається на кожній сторінці.

   Як підключити: нічого не робити — app.js підвантажує assets/footer.js (а його — lesson.js і practice.js).
   Сторінки без футера (повноекранні ігри, result/) підключають його самі: <script src="{шлях до кореня}assets/app.js"></script>.

   Що робить:
   - додає в <head> маніфест, колір і іконку для iPhone (якщо сторінка не має їх сама);
   - реєструє service worker (sw.js у корені) — він зберігає весь сайт на пристрої;
   - на кожному відкритті просить sw.js дозавантажити те, чого бракує;
   - повідомляє сторінку про стан подіями на document:
       'cikavo-offline'  → detail {state:'saving'|'ready'|'partial', done, total}
       'cikavo-install'  → можна показати кнопку «Встановити» (window.cikavoApp.install())
   На file:// (перегляд з диска) нічого не робить. */
(()=>{
  if(window.cikavoApp) return;
  const src  = document.currentScript ? document.currentScript.src : location.href;
  const root = new URL('../', src);                // корінь сайту: assets/ лежить у корені
  const app  = window.cikavoApp = {status:null, prompt:null, install};

  if(!/^https?:$/.test(location.protocol) || !('serviceWorker' in navigator)) return;

  const head = document.head;
  const add = (tag, attrs) => { if(!head.querySelector(`${tag}[${Object.keys(attrs)[0]}="${Object.values(attrs)[0]}"]`)) head.appendChild(Object.assign(document.createElement(tag), attrs)); };
  if(!head.querySelector('link[rel="manifest"]')) add('link', {rel:'manifest', href:new URL('manifest.webmanifest', root).href});
  add('link', {rel:'apple-touch-icon', href:new URL('assets/app/apple-touch-icon.png', root).href});
  if(!head.querySelector('meta[name="theme-color"]')) add('meta', {name:'theme-color', content:'#6C5CE7'});

  // «Встановити» — Chrome, Edge, Android: подію зберігаємо, щоб показати свою кнопку
  addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    app.prompt = e;
    document.dispatchEvent(new CustomEvent('cikavo-install'));
  });
  addEventListener('appinstalled', () => { app.prompt = null; document.dispatchEvent(new CustomEvent('cikavo-install')); });

  async function install(){
    navigator.storage?.persist?.();               // попросити браузер не стирати збережений сайт
    if(!app.prompt) return false;
    app.prompt.prompt();
    const r = await app.prompt.userChoice;
    app.prompt = null;
    document.dispatchEvent(new CustomEvent('cikavo-install'));
    return r.outcome === 'accepted';
  }

  navigator.serviceWorker.addEventListener('message', e => {
    if(e.data?.type !== 'cikavo-offline') return;
    app.status = e.data;
    document.dispatchEvent(new CustomEvent('cikavo-offline', {detail:e.data}));
  });
  navigator.serviceWorker.startMessages?.();

  addEventListener('load', () => {
    navigator.serviceWorker.register(new URL('sw.js', root).href, {scope:root.href}).then(reg => {
      const ask = () => navigator.serviceWorker.controller?.postMessage('sync');
      if(navigator.serviceWorker.controller) ask();
      else navigator.serviceWorker.addEventListener('controllerchange', ask, {once:true});
    }).catch(()=>{});
  });
})();
