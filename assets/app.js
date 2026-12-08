/* Застосунок cikavo.me (PWA): встановлення сайту й офлайн-режим — підключається на кожній сторінці.

   Як підключити: нічого не робити — app.js підвантажує assets/footer.js (а його — lesson.js і practice.js).
   Сторінки без футера (повноекранні ігри, result/) підключають його самі: <script src="{шлях до кореня}assets/app.js"></script>.

   Сайт у браузері — звичайний, лише онлайн: тут app.js лише додає маніфест (щоб сайт можна було встановити)
   і пропонує «Встановити». Офлайн-копію робить тільки встановлений застосунок:
   - у вікні застосунку реєструє service worker (sw.js у корені) — він зберігає весь сайт на пристрої
     й на кожному відкритті дозавантажує те, чого бракує чи що змінилось;
   - у вікні застосунку немає кнопки «Назад» браузера — app.js додає свою (крім головної);
   - на головній застосунку на її місці — значок збереження: кільце прогресу, зелена галочка, коли збережено все;
     клацання показує стан словами.
   Chrome і Edge мають спільне сховище для браузера й застосунку: якщо застосунок на пристрої встановлено
   (позначка APP_FLAG), sw.js лишається й у браузері. Інакше колишню офлайн-копію браузера app.js прибирає.

   Події на document для сторінок (картка на головній):
       'cikavo-offline'  → detail {state:'saving'|'ready'|'partial', done, total} — стан офлайн-копії
       'cikavo-install'  → змінилась можливість встановлення (window.cikavoApp.prompt, .install())
   window.cikavoApp: {mode:'app'|'browser', ios, status, prompt, install()}.
   На file:// (перегляд з диска) нічого не робить. */
(()=>{
  if(window.cikavoApp) return;
  const src  = document.currentScript ? document.currentScript.src : location.href;
  const root = new URL('../', src);                // корінь сайту: assets/ лежить у корені
  const APP_FLAG = 'cikavo-app-installed';
  const isApp = matchMedia('(display-mode: standalone), (display-mode: fullscreen), (display-mode: minimal-ui)').matches || navigator.standalone === true;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const app = window.cikavoApp = {mode:isApp ? 'app' : 'browser', ios, status:null, prompt:null, install};
  const fire = (name, detail) => document.dispatchEvent(new CustomEvent(name, {detail}));

  if(!/^https?:$/.test(location.protocol) || !('serviceWorker' in navigator)) return;

  const head = document.head;
  const add = (tag, attrs) => { if(!head.querySelector(`${tag}[${Object.keys(attrs)[0]}="${Object.values(attrs)[0]}"]`)) head.appendChild(Object.assign(document.createElement(tag), attrs)); };
  if(!head.querySelector('link[rel="manifest"]')) add('link', {rel:'manifest', href:new URL('manifest.webmanifest', root).href});
  add('link', {rel:'apple-touch-icon', href:new URL('assets/app/apple-touch-icon.png', root).href});
  if(!head.querySelector('meta[name="theme-color"]')) add('meta', {name:'theme-color', content:'#6C5CE7'});

  // «Встановити» — Chrome, Edge, Android: подію зберігаємо, щоб показати свою кнопку
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); app.prompt = e; fire('cikavo-install'); });
  addEventListener('appinstalled', () => { app.prompt = null; remember(); fire('cikavo-install'); });

  async function install(){
    if(!app.prompt) return false;
    app.prompt.prompt();
    const r = await app.prompt.userChoice;
    app.prompt = null;
    if(r.outcome === 'accepted') remember();
    fire('cikavo-install');
    return r.outcome === 'accepted';
  }
  function remember(){ try{ localStorage.setItem(APP_FLAG, '1'); }catch(e){} }
  function installedHere(){ try{ return localStorage.getItem(APP_FLAG) === '1'; }catch(e){ return false; } }

  if(isApp){
    remember();
    navigator.storage?.persist?.();               // попросити не стирати збережені уроки
    backButton();
    saveBadge();
  }

  if(!isApp && !installedHere()){
    // браузер без застосунку — лише онлайн; прибрати офлайн-копію, якщо вона лишилась від попередньої версії сайту
    addEventListener('load', async () => {
      try{
        for(const reg of await navigator.serviceWorker.getRegistrations()) if(reg.scope === root.href) await reg.unregister();
        await caches?.delete('cikavo-offline');
      }catch(e){}
    });
    return;
  }

  navigator.serviceWorker.addEventListener('message', e => {
    if(e.data?.type !== 'cikavo-offline') return;
    app.status = e.data;
    fire('cikavo-offline', e.data);
  });
  navigator.serviceWorker.startMessages?.();

  addEventListener('load', () => {
    navigator.serviceWorker.register(new URL('sw.js', root).href, {scope:root.href}).then(() => {
      const ask = () => navigator.serviceWorker.controller?.postMessage('sync');
      if(navigator.serviceWorker.controller) ask();
      else navigator.serviceWorker.addEventListener('controllerchange', ask, {once:true});
      // браузер може зупинити фонове збереження (обрив зв'язку, ліміт часу) — поки сайт збережено не весь, нагадуємо раз на хвилину
      setInterval(() => { if(document.visibilityState === 'visible' && app.status?.state !== 'ready') ask(); }, 60000);
    }).catch(()=>{});
  });

  // значок збереження на головній застосунку (на місці кнопки «←»): чи працюватимуть уроки без інтернету
  function saveBadge(){
    if(location.pathname.replace(/index\.html$/, '') !== root.pathname) return;
    const css = document.createElement('style');
    css.textContent = `.app-save{position:fixed; z-index:9990; left:calc(12px + env(safe-area-inset-left)); bottom:calc(12px + env(safe-area-inset-bottom)); width:44px; height:44px; border-radius:50%; border:1px solid rgba(27,27,58,.12); background:rgba(255,255,255,.92); box-shadow:0 4px 14px rgba(27,27,58,.18); display:flex; align-items:center; justify-content:center; cursor:pointer; padding:0; color:#6C5CE7; -webkit-tap-highlight-color:transparent;}
.app-save:focus-visible{outline:3px solid #6C5CE7; outline-offset:2px;}
.app-save svg{width:40px; height:40px;}
.app-save .ring-bg{fill:none; stroke:rgba(27,27,58,.1); stroke-width:3;}
.app-save .ring{fill:none; stroke:currentColor; stroke-width:3; stroke-linecap:round; transform:rotate(-90deg); transform-origin:20px 20px; transition:stroke-dashoffset .4s ease;}
.app-save .ico{fill:none; stroke:currentColor; stroke-width:2.4; stroke-linecap:round; stroke-linejoin:round;}
.app-save[data-state="ready"]{color:#1E9E5A;} .app-save[data-state="partial"]{color:#D9822B;}
.app-save[data-state="saving"] .arrow{animation:app-save-drop 1.4s ease-in-out infinite;}
@keyframes app-save-drop{0%,100%{transform:translateY(-1.5px);} 50%{transform:translateY(1.5px);}}
.app-save-tip{position:fixed; z-index:9991; left:calc(64px + env(safe-area-inset-left)); bottom:calc(14px + env(safe-area-inset-bottom)); max-width:min(320px, calc(100vw - 84px)); background:#1B1B3A; color:#fff; font:600 14px/1.4 'Nunito Sans',system-ui,sans-serif; padding:8px 12px; border-radius:12px; box-shadow:0 4px 14px rgba(27,27,58,.25); opacity:0; transform:translateX(-6px); transition:opacity .2s ease, transform .2s ease; pointer-events:none;}
.app-save-tip.show{opacity:1; transform:none;}
@media (prefers-reduced-motion:reduce){.app-save[data-state="saving"] .arrow{animation:none;}}
@media print{.app-save,.app-save-tip{display:none;}}`;
    head.appendChild(css);
    const L = 2 * Math.PI * 17;                    // довжина кільця
    const b = Object.assign(document.createElement('button'), {type:'button', className:'app-save', innerHTML:
      `<svg viewBox="0 0 40 40" aria-hidden="true"><circle class="ring-bg" cx="20" cy="20" r="17"/><circle class="ring" cx="20" cy="20" r="17" stroke-dasharray="${L}" stroke-dashoffset="${L}"/>`
      + `<g class="ico arrow"><path d="M20 12v13M15 20.5l5 5 5-5"/></g><path class="ico check" d="M13.5 20.5l4.5 4.5 8.5-9" style="display:none"/></svg>`});
    const tip = Object.assign(document.createElement('div'), {className:'app-save-tip'});
    tip.setAttribute('role', 'status');
    let text = '', hideT;
    function render(st){
      const state = st ? st.state : 'saving';
      const pct = st && st.total ? Math.floor(st.done / st.total * 100) : 0;
      b.dataset.state = state;
      b.querySelector('.ring').style.strokeDashoffset = L * (1 - (state === 'ready' ? 1 : pct / 100));
      b.querySelector('.arrow').style.display = state === 'ready' ? 'none' : '';
      b.querySelector('.check').style.display = state === 'ready' ? '' : 'none';
      text = state === 'ready' ? 'Усі уроки збережено — працюють без інтернету'
           : state === 'partial' ? `Збережено ${pct} % уроків. Відкрий застосунок з інтернетом — решта докачається`
           : st ? `Зберігаються уроки для роботи без інтернету: ${pct} %` : 'Зберігаються уроки для роботи без інтернету…';
      b.title = text; b.setAttribute('aria-label', text);
      if(tip.classList.contains('show')) tip.textContent = text;
    }
    b.addEventListener('click', () => {
      tip.textContent = text; tip.classList.add('show');
      clearTimeout(hideT); hideT = setTimeout(() => tip.classList.remove('show'), 4000);
    });
    document.addEventListener('cikavo-offline', e => render(e.detail));
    render(app.status);
    const put = () => document.body.append(b, tip);
    document.body ? put() : addEventListener('DOMContentLoaded', put);
  }

  // кругла кнопка «←» унизу ліворуч — у вікні застосунку немає кнопки «Назад» браузера
  function backButton(){
    const here = location.pathname.replace(/index\.html$/, '');
    if(here === root.pathname) return;            // на головній — нікуди
    const css = document.createElement('style');
    css.textContent = `.app-back{position:fixed; z-index:9990; left:calc(12px + env(safe-area-inset-left)); bottom:calc(12px + env(safe-area-inset-bottom)); width:44px; height:44px; border-radius:50%; border:1px solid rgba(27,27,58,.12); background:rgba(255,255,255,.92); color:#5340C9; box-shadow:0 4px 14px rgba(27,27,58,.18); display:flex; align-items:center; justify-content:center; cursor:pointer; padding:0; -webkit-tap-highlight-color:transparent;}
.app-back:hover{background:#fff;} .app-back:focus-visible{outline:3px solid #6C5CE7; outline-offset:2px;}
.app-back svg{width:22px; height:22px; fill:none; stroke:currentColor; stroke-width:2.4; stroke-linecap:round; stroke-linejoin:round;}
@media print{.app-back{display:none;}}`;
    head.appendChild(css);
    const b = Object.assign(document.createElement('button'), {type:'button', className:'app-back', title:'Назад', innerHTML:'<svg viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>'});
    b.setAttribute('aria-label', 'Назад');
    // відкрито з головної чи іншої сторінки — назад в історії; одразу на цій сторінці — на головну
    b.addEventListener('click', () => {
      // в уроці прогрес не зберігається — перепитати, як і посилання в HUD (#neuronCount — лічильник HUD з assets/lesson.js)
      const neurons = Number(document.getElementById('neuronCount')?.textContent) || 0;
      if(document.querySelector('script[src$="assets/lesson.js"]') && neurons > 0 && !confirm(`Ти вже маєш нейрончиків: ${neurons}. Якщо вийдеш з уроку, прогрес не збережеться. Вийти?`)) return;
      history.length > 1 ? history.back() : location.assign(new URL('index.html', root).href);
    });
    const put = () => document.body.appendChild(b);
    document.body ? put() : addEventListener('DOMContentLoaded', put);
  }
})();
