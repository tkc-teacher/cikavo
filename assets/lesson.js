/* Ядро інтерактивного уроку.
   Дає уроку: HUD з лічильником нейрончиків, облік блоків (смужка ліворуч), стандартні механіки,
   фінальний тест з екраном завершення (купка нейрончиків, діаграми), посилання з результатами
   на спільну сторінку result/ і самоперевірку для _tools/check-lessons.py.

   Новий урок — з шаблону _tools/lesson-template/index.html; правила — CLAUDE.md, розділ 3.
   Урок лежить на два рівні нижче кореня сайту ({клас}/{урок}/index.html):
     <link rel="stylesheet" href="../../assets/lesson.css">
     <body data-lesson="lesson7-cloud-services" data-hud="7 клас · Хмарні сервіси">
       ... hero, <div class="container"> секції-кроки з .step-label ... </div>, <footer> ...
       <script src="../../assets/lesson.js"></script>
       <script> makeMatching(...); ...; makeFinalQuiz('finalQuiz', [...], {summary:'…'}); </script>

   Для уроку доступні: addNeurons, stepTask, trackTask, shuffle, loadPic, makeChoices, makeClassify, makeYesNo,
   makeWarmup, makeMatching, makeSortBoard, makeSequence, makeFinalQuiz,
   а також say, sayBtn, addRestart (голос 🔊 і «↻ Почати знову» для молодших класів). Власна вправа уроку підключається через trackTask. */
(()=>{
'use strict';

const body = document.body;
const LESSON_ID = body.dataset.lesson || location.pathname;
const STORAGE_KEY = LESSON_ID + '-neurons';
const SALT = 'cikavo·131';            // має збігатися з result/index.html
const SVGNS = 'http://www.w3.org/2000/svg';

// спільний футер (© · CC · Про проєкт) — assets/footer.js, підвантажується поруч із цим файлом
document.head.appendChild(Object.assign(document.createElement('script'), {src:new URL('footer.js', document.currentScript.src).href}));

// Іконка нейрончика (жовта, як у лічильнику HUD) — розмітка однакова в усіх уроках
const NEURON_SVG = `
  <line x1="16.2" y1="12" x2="20.3" y2="12" stroke="#FFC93C" stroke-width="1.6" stroke-linecap="round"/><circle cx="20.3" cy="12" r="1.2" fill="#FFC93C"/>
  <line x1="14.1" y1="15.6" x2="16.6" y2="20" stroke="#FFC93C" stroke-width="1.6" stroke-linecap="round"/><circle cx="16.6" cy="20" r="1.2" fill="#FFC93C"/>
  <line x1="9.9" y1="15.6" x2="7.4" y2="20" stroke="#FFC93C" stroke-width="1.6" stroke-linecap="round"/><circle cx="7.4" cy="20" r="1.2" fill="#FFC93C"/>
  <line x1="7.8" y1="12" x2="3.7" y2="12" stroke="#FFC93C" stroke-width="1.6" stroke-linecap="round"/><circle cx="3.7" cy="12" r="1.2" fill="#FFC93C"/>
  <line x1="9.9" y1="8.4" x2="7.4" y2="4" stroke="#FFC93C" stroke-width="1.6" stroke-linecap="round"/><circle cx="7.4" cy="4" r="1.2" fill="#FFC93C"/>
  <line x1="14.1" y1="8.4" x2="16.6" y2="4" stroke="#FFC93C" stroke-width="1.6" stroke-linecap="round"/><circle cx="16.6" cy="4" r="1.2" fill="#FFC93C"/>
  <circle cx="12" cy="12" r="4.4" fill="#FFC93C"/><circle cx="12" cy="12" r="1.6" fill="#E0A800" opacity="0.6"/>`;
const LINK_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
  <path d="M10 7.5H7a4.5 4.5 0 0 0 0 9h3"/><path d="M14 7.5h3a4.5 4.5 0 0 1 0 9h-3"/><path d="M8.5 12h7"/></svg>`;
const CHECK_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;

const pct = (a, b)=>b ? Math.min(100, Math.round(a / b * 100)) : 0;
// текст підпису з пробілами між частинами (<span>Крок 1</span>Назва → «Крок 1 Назва»)
const label = el=>el ? [...el.childNodes].map(n=>n.textContent).join(' ').replace(/\s+/g, ' ').trim() : '';
const shuffle = arr=>[...arr].sort(()=>Math.random() - 0.5);


/* ---------- ЗНАК СЕСІЇ ----------
   Під час кожного відкриття уроку учень отримує випадковий знак-емодзі — мордочку тваринки (лише емодзі не новіші за 2018 рік, щоб показувались і на старих системах). Він видний у HUD біля нейрончиків (клацання — інша тваринка)
   і потрапляє в посилання з результатами: вчитель бачить знак на сторінці результатів, тож однакові знаки
   у двох учнів одразу помітні (тоді варто звірити час завершення). Ніде не зберігається. */
const MARKS = [
  ['🐶','Песик'],['🐱','Котик'],['🐭','Мишка'],['🐹','Хом\'ячок'],['🐰','Зайчик'],['🦊','Лисичка'],['🐻','Ведмедик'],['🐼','Панда'],
  ['🐨','Коала'],['🐯','Тигреня'],['🦁','Левеня'],['🐵','Мавпочка']
];
let MARK = MARKS[Math.floor(Math.random() * MARKS.length)];
// Прізвище та ім'я учня — лише в тематичних роботах (makeFinalQuiz з askName:true): вводиться перед першим запитанням,
// потім не змінюється, потрапляє в посилання з результатами (під контрольну суму). Ніде не зберігається.
let STUDENT = '';
const NAME_RE = /^[A-Za-zА-Яа-яЄєІіЇїҐґЁё'’ʼ-]{2,}(?: [A-Za-zА-Яа-яЄєІіЇїҐґЁё'’ʼ-]{2,})+$/;
const cleanName = s=>s.replace(/\s+/g, ' ').trim();


/* ---------- HUD І НЕЙРОНЧИКИ ---------- */
body.insertAdjacentHTML('afterbegin', `
  <div class="hud">
    <div class="hud-bar"><div class="hud-bar-fill"></div></div>
    <div class="hud-row">
      <span class="hud-title"></span>
      <div class="hud-right">
      <span class="session-name" hidden></span>
      <button class="session-mark" type="button"></button>
      <div class="neuron-counter"><svg viewBox="0 0 24 24" fill="none">${NEURON_SVG}</svg><span id="neuronCount">0</span></div>
      </div>
    </div>
  </div>`);
const hud = body.querySelector('.hud');
// Підпис HUD: перша частина до « · » (клас, курс) — посилання на список уроків, решта — назва уроку
{
  const [head, ...rest] = (body.dataset.hud || '').split(' · ');
  const title = hud.querySelector('.hud-title'), link = document.createElement('a');
  link.className = 'hud-link'; link.href = '../index.html'; link.title = 'До списку уроків'; link.textContent = head;
  title.append(link, rest.length ? ' · ' + rest.join(' · ') : '');
}
// Прогрес уроку на сайті ще не зберігається (розділ 6 гайду), тож перед виходом — попередження
hud.querySelector('.hud-link').addEventListener('click', e=>{
  if(neurons > 0 && !confirm(`Ти вже маєш нейрончиків: ${neurons}. Якщо вийдеш до списку уроків, прогрес цього уроку не збережеться. Вийти?`)) e.preventDefault();
});
const markEl = hud.querySelector('.session-mark');
function showMark(){ markEl.textContent = MARK[0]; markEl.title = MARK[1]; markEl.setAttribute('aria-label', `Знак уроку: ${MARK[1]}. Змінити`); }
showMark();
// клацання — інша випадкова тваринка (не та сама)
markEl.addEventListener('click', ()=>{
  const rest = MARKS.filter(m=>m !== MARK);
  MARK = rest[Math.floor(Math.random() * rest.length)];
  showMark();
  markEl.classList.remove('mark-spin'); markEl.offsetWidth; markEl.classList.add('mark-spin');  // не «spin»: такий клас мають крутилки в уроках
});
const hudFill = hud.querySelector('.hud-bar-fill');
const counterEl = hud.querySelector('.neuron-counter');
const neuronEl = hud.querySelector('#neuronCount');

let neurons = 0;
function addNeurons(n){
  neurons += n;
  neuronEl.textContent = neurons;
  neuronEl.classList.add('pop');
  setTimeout(()=>neuronEl.classList.remove('pop'), 250);
  saveProgress();
  summary();
}
// Технічний борг (CLAUDE.md, розділ 10): window.storage є лише в артефактах Claude, на сайті прогрес не зберігається
async function saveProgress(){
  try{ await window.storage?.set(STORAGE_KEY, JSON.stringify({neurons}), false); }catch(e){}
}
async function loadProgress(){
  try{
    const res = await window.storage?.get(STORAGE_KEY, false);
    if(res?.value){ const d = JSON.parse(res.value); if(typeof d.neurons === 'number'){ neurons = d.neurons; neuronEl.textContent = neurons; } }
  }catch(e){}
}
loadProgress();

// Смужка прогресу в HUD прив'язана до прокрутки сторінки
addEventListener('scroll', ()=>{
  const h = document.documentElement;
  hudFill.style.width = Math.min(100, Math.max(0, h.scrollTop / (h.scrollHeight - h.clientHeight) * 100)) + '%';
}, {passive:true});


/* ---------- ОБЛІК БЛОКІВ ----------
   Вправа реєструється через stepTask(елемент, скільки нейрончиків можна отримати, скільки в ній елементів
   [, true — для підсумкового тесту]) і викликає повернуту функцію done(), коли завершена;
   про кожен правильно виконаний елемент (картку, пару, крок) повідомляє через done.item().
   Блок — секція з .step-label; він пройдений, коли завершено всі його вправи (хоча б одна має бути).
   Секція без вправ («Гід», «Цікаво знати») позначається <section data-guide> — вона не рахується як блок. */
const blocks = [...document.querySelectorAll('section')].filter(s=>s.querySelector('.step-label') && !s.hasAttribute('data-guide'));
const tasks = blocks.map(()=>({ total:0, done:0, max:0, items:0, ok:0, quiz:false, finished:false }));

// Смужка ліворуч: висота екрана ділиться на блоки; сірий — не пройдено, зелений — пройдено
const rail = document.createElement('nav');
rail.className = 'lesson-rail';
rail.setAttribute('aria-label', 'Блоки уроку');
blocks.forEach(b=>{
  const btn = document.createElement('button');
  const name = label(b.querySelector('.step-label'));
  btn.setAttribute('aria-label', name);
  btn.innerHTML = '<span class="rail-tip"><span></span><small>ще не пройдено</small></span>';
  btn.querySelector('.rail-tip span').textContent = name;
  btn.addEventListener('click', ()=>b.scrollIntoView({behavior:'smooth'}));
  rail.appendChild(btn);
});
body.appendChild(rail);
const segs = [...rail.children];
const placeRail = ()=>{ rail.style.top = hud.offsetHeight + 'px'; };
addEventListener('resize', placeRail);

function finish(i){
  if(tasks[i].finished) return;
  tasks[i].finished = true;
  segs[i].classList.add('done');
  segs[i].querySelector('small').textContent = 'пройдено ✓';
  summary();
}
function markCurrent(){
  let cur = -1;
  blocks.forEach((b, i)=>{ if(b.getBoundingClientRect().top < innerHeight * 0.4) cur = i; });
  segs.forEach((s, i)=>s.classList.toggle('current', i === cur));
}
addEventListener('scroll', markCurrent, {passive:true});
// після скрипта уроку (DOMContentLoaded настає, коли виконано всі скрипти сторінки)
addEventListener('DOMContentLoaded', ()=>{
  placeRail(); markCurrent();
  tasks.forEach((x, i)=>{ if(!x.total) console.warn('Блок без завдання:', label(blocks[i].querySelector('.step-label'))); });
});

function stepTask(el, max, items, quiz){
  const i = blocks.indexOf(el.closest('section'));
  if(i < 0){ const noop = ()=>{}; noop.item = noop; return noop; }
  const T = tasks[i];
  T.total++; T.max += max; T.items += items;
  if(quiz) T.quiz = true;
  let called = false;
  const done = ()=>{
    if(called) return;
    called = true;
    if(++T.done === T.total) finish(i);
  };
  done.item = ()=>{ T.ok++; };
  return done;
}

// Скорочення для власної вправи уроку: const hit = trackTask(елемент, скільки елементів, максимум нейрончиків);
// hit() — на кожен правильно виконаний елемент; після останнього вправа сама завершується.
// Нейрончики вправа нараховує сама, як і раніше (addNeurons).
function trackTask(el, items, maxNeurons = items){
  const done = stepTask(el, maxNeurons, items);
  let n = 0;
  return ()=>{ if(n >= items) return; done.item(); if(++n === items) done(); };
}


/* ---------- ТОЧНІСТЬ І ЧАС ---------- */
const WRONG = ['wrong','wrong-try','wrong-flash','miss','bad','shake'];
const errs = blocks.map(()=>0);            // помилкові спроби на кожен блок
let quizScore = null, t0 = 0, t1 = 0, action = 0, counted = -1;

// Час рахується від першої дії учня в будь-якому блоці уроку
const touch = e=>{
  action++;
  if(!t0 && blocks.includes(e.target.closest?.('section'))) t0 = Date.now();
};
['pointerdown','keydown','drop'].forEach(t=>document.addEventListener(t, touch, true));

// Помилка — елемент отримав клас на кшталт .wrong; рахуємо одну на дію, у блоці, де вона сталася
new MutationObserver(list=>{
  if(counted === action) return;
  for(const m of list){
    const cl = m.target.classList, was = m.oldValue || '';
    const i = blocks.indexOf(m.target.closest?.('section'));
    if(i >= 0 && WRONG.some(c=>cl?.contains(c) && !was.split(' ').includes(c))){ errs[i]++; counted = action; return; }
  }
}).observe(body, {subtree:true, attributes:true, attributeFilter:['class'], attributeOldValue:true});

// Точність блоку: тест — найкращий результат (не здано — 0%);
// вправи — виконані елементи / (усі елементи + помилкові спроби), тож невиконане рахується як помилка.
// Загальна точність — середнє по всіх блоках.
function accuracy(){
  const per = tasks.map((T, i)=>{
    if(T.quiz) return quizScore ? pct(quizScore[0], quizScore[1]) : 0;
    return T.items ? pct(T.finished ? T.items : Math.min(T.ok, T.items), T.items + errs[i]) : null;
  });
  const vals = per.filter(v=>v !== null);
  return { per, avg: vals.length ? Math.round(vals.reduce((a, b)=>a + b, 0) / vals.length) : 0 };
}


/* ---------- УНІВЕРСАЛЬНІ МЕХАНІКИ ---------- */

// Фото з images/ уроку в контейнер .pic (id або сам елемент); якщо файлу ще немає — емодзі-заглушка
function loadPic(container, file, fallbackEmoji){
  const el = typeof container === 'string' ? document.getElementById(container) : container;
  if(!el) return;
  const img = document.createElement('img');
  img.src = `images/${file}`;
  img.alt = '';
  img.addEventListener('error', ()=>{ el.innerHTML = `<div class="fallback">${fallbackEmoji}</div>`; });
  el.innerHTML = '';
  el.appendChild(img);
}

// Картки з варіантами відповіді: items — [{text, opts:[...], correct, why?, hint?, logo?, pre?}]
// logo — файл .svg з images/ уроку або емодзі; pre (або snippet) — розмітка над запитанням (напр. фрагмент листа);
// hint — підказка після хибної відповіді; {col:true} — варіанти стовпчиком (клас .choice-row.col задає урок)
function makeChoices(containerId, items, {col = false} = {}){
  const list = document.getElementById(containerId);
  const done = stepTask(list, items.length, items.length);
  let left = items.length;
  items.forEach(item=>{
    const card = document.createElement('div');
    card.className = 'classify-card';
    const pic = item.logo ? (item.logo.endsWith('.svg') ? `<img class="q-logo" src="images/${item.logo}" alt="">` : `<span class="q-emoji">${item.logo}</span>`) : '';
    card.innerHTML = (item.pre || item.snippet || '') + (pic ? `<div class="q-head">${pic}<p class="q">${item.text}</p></div>` : `<p class="q">${item.text}</p>`) + `<div class="choice-row${col ? ' col' : ''}"></div><div class="choice-feedback"></div>`;
    const row = card.querySelector('.choice-row');
    const fb = card.querySelector('.choice-feedback');
    let answered = false;
    item.opts.forEach((opt, i)=>{
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.innerHTML = opt;
      btn.addEventListener('click', ()=>{
        if(answered) return;
        if(i === item.correct){
          btn.classList.add('correct');
          answered = true;
          fb.textContent = 'Правильно ✓ ' + (item.why || '');
          addNeurons(1);
          done.item();
          if(--left === 0) done();
        } else {
          btn.classList.add('wrong');
          fb.textContent = item.hint || 'Ще раз подумай';
        }
      });
      row.appendChild(btn);
    });
    list.appendChild(card);
  });
}

// Однакові варіанти для всіх карток: items — [{text, correct, why?}], opts — [...]
function makeClassify(containerId, items, opts){
  makeChoices(containerId, items.map(it=>({...it, opts: it.opts || opts})));
}

// Так / Ні: items — [{text, correct:true|false, why?}]
function makeYesNo(containerId, items, optYes = 'Так', optNo = 'Ні'){
  makeChoices(containerId, items.map(it=>({...it, opts:[optYes, optNo], correct: it.correct ? 0 : 1})));
}

// Сіре місце замість картки, що пішла з лотка: решта карток не зсувається.
// Лоток із власною логікою (data-nodrag) сам вирішує, що лишити.
function leaveSlot(el){
  const pool = el.parentNode;
  if(!pool || 'nodrag' in (pool.dataset || {})) return null;
  const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
  const slot = document.createElement('div');
  slot.className = 'chip-slot';
  Object.assign(slot.style, {width:r.width + 'px', height:r.height + 'px', borderRadius:cs.borderRadius, margin:cs.margin});
  el.before(slot);
  return slot;
}

// Усе розкладено — сірі місця більше не потрібні
function clearSlots(pool){ pool.querySelectorAll(':scope > .chip-slot').forEach(s=>s.remove()); }

// Перетягування мишею чи пальцем: el — що тягнемо, findTarget(x, y) → елемент-ціль або null,
// onDrop(ціль) — що зробити, коли відпустили над ціллю. Клацання (без руху) працює як і раніше.
function dragTo(el, findTarget, onDrop){
  el.classList.add('draggable');
  el.addEventListener('pointerdown', e=>{
    if(e.button > 0 || el.classList.contains('placed')) return;
    const sx = e.clientX, sy = e.clientY;
    let ghost = null, hole = null, over = null, dx = 0, dy = 0;
    const setOver = t=>{ if(t === over) return; over?.classList.remove('drop-over'); over = t; over?.classList.add('drop-over'); };
    const move = ev=>{
      if(!ghost){
        if(Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return;
        const r = el.getBoundingClientRect();
        dx = sx - r.left; dy = sy - r.top;
        ghost = el.cloneNode(true);
        ghost.classList.add('drag-ghost');
        ghost.classList.remove('selected');
        // привид поза своїм контейнером не бачить стилів уроку на кшталт «#pool .chip» — переносимо вигляд явно
        const cs = getComputedStyle(el);
        ['display','alignItems','justifyContent','gap','whiteSpace','textAlign','fontSize','fontWeight','lineHeight','padding','borderRadius'].forEach(k=>ghost.style[k] = cs[k]);
        Object.assign(ghost.style, {boxSizing:'border-box', width:r.width + 'px', height:r.height + 'px', overflow:'hidden'});
        document.body.appendChild(ghost);
        hole = leaveSlot(el);
        if(hole) el.style.display = 'none'; else el.classList.add('dragging');
        document.documentElement.classList.add('is-dragging');
      }
      ev.preventDefault();
      ghost.style.left = (ev.clientX - dx) + 'px';
      ghost.style.top = (ev.clientY - dy) + 'px';
      setOver(findTarget(ev.clientX, ev.clientY));
    };
    const end = ev=>{
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', end);
      removeEventListener('pointercancel', end);
      if(!ghost) return;
      ghost.remove(); el.classList.remove('dragging');
      if(hole){ hole.remove(); el.style.display = ''; }
      document.documentElement.classList.remove('is-dragging');
      const t = ev.type === 'pointerup' ? findTarget(ev.clientX, ev.clientY) : null;
      setOver(null);
      if(t) onDrop(t);
    };
    addEventListener('pointermove', move, {passive:false});
    addEventListener('pointerup', end);
    addEventListener('pointercancel', end);
  });
}

// Зіставлення «термін ↔ пояснення»: pairs — [{name, desc, icon?}] (desc можна назвати func або def);
// progressId — необов'язковий рядок «Зіставлено: N з M»; onDone — що зробити, коли всі пари знайдено
// (можна передати замість bonus: makeMatching(pool, list, pairs, progress, ()=>…))
function makeMatching(poolId, listId, pairs, progressId, bonus = 2, onDone){
  if(typeof bonus === 'function'){ onDone = bonus; bonus = 2; }
  pairs = pairs.map(p=>({...p, desc: p.desc ?? p.func ?? p.def}));
  const pool = document.getElementById(poolId);
  const list = document.getElementById(listId);
  const progress = progressId ? document.getElementById(progressId) : null;
  const done = stepTask(list, pairs.length + bonus, pairs.length);
  let selected = null, matched = 0;

  function updateProgress(){
    if(progress) progress.textContent = (matched === pairs.length) ? 'Усі пари знайдено ✓' : `Зіставлено: ${matched} з ${pairs.length}`;
  }
  shuffle(pairs).forEach(p=>{
    const chip = document.createElement('div');
    chip.className = 'match-chip';
    chip.innerHTML = (p.icon || '') + p.name;
    chip.dataset.name = p.name;
    chip.addEventListener('click', ()=>{
      if(chip.classList.contains('placed')) return;
      pool.querySelectorAll('.match-chip').forEach(c=>c.classList.remove('selected'));
      chip.classList.add('selected');
      selected = p.name;
    });
    // або перетягнути термін на пояснення
    dragTo(chip, (x, y)=>{ const c = document.elementFromPoint(x, y)?.closest('.desc-card'); return c && list.contains(c) && !c.classList.contains('matched') ? c : null; },
      card=>{
        chip.click(); card.click();
        // не туди — картка не лишається вибраною, інакше наступне клацання поставить її деінде
        if(!chip.classList.contains('placed')){ chip.classList.remove('selected'); selected = null; }
      });
    pool.appendChild(chip);
  });
  shuffle(pairs).forEach(p=>{
    const card = document.createElement('div');
    card.className = 'desc-card';
    card.innerHTML = `<div class="desc-text">${p.desc}</div><div class="desc-slot">?</div>`;
    card.addEventListener('click', ()=>{
      if(card.classList.contains('matched') || !selected) return;
      const slot = card.querySelector('.desc-slot');
      if(selected === p.name){
        slot.innerHTML = (p.icon || '') + p.name;
        slot.classList.add('filled');
        card.classList.add('matched');
        const chip = [...pool.children].find(c=>c.dataset.name === p.name);
        if(chip){ leaveSlot(chip); chip.classList.add('placed'); chip.classList.remove('selected'); }
        selected = null;
        matched++; done.item();
        addNeurons(1);
        updateProgress();
        if(matched === pairs.length){ clearSlots(pool); addNeurons(bonus); done(); onDone?.(); }
      } else {
        card.classList.add('shake');
        setTimeout(()=>card.classList.remove('shake'), 350);
      }
    });
    list.appendChild(card);
  });
  updateProgress();
}

// Розкласти по кошиках: bucketMap — {ключ: id кошика або сам елемент}, items — [{text, bucket:ключ}]
// (ключ можна назвати zone); progressId — необов'язковий рядок «Розкладено: N з M»
function makeSortBoard(poolId, bucketMap, items, progressId, bonus = 2){
  items = items.map(it=>({...it, bucket: it.bucket ?? it.zone}));
  const pool = document.getElementById(poolId);
  const progress = progressId ? document.getElementById(progressId) : null;
  const done = stepTask(pool, items.length + bonus, items.length);
  let selected = null, placed = 0;
  const buckets = [];

  function updateProgress(){
    if(progress) progress.textContent = (placed === items.length) ? 'Усе розкладено ✓' : `Розкладено: ${placed} з ${items.length}`;
  }
  shuffle(items).forEach(item=>{
    const chip = document.createElement('div');
    chip.className = 'sort-chip';
    chip.textContent = item.text;
    if(item.icon) chip.insertAdjacentHTML('afterbegin', item.icon);
    chip.dataset.bucket = item.bucket;
    chip.addEventListener('click', ()=>{
      if(chip.classList.contains('placed')) return;
      pool.querySelectorAll('.sort-chip').forEach(c=>c.classList.remove('selected'));
      chip.classList.add('selected');
      selected = chip;
    });
    // або перетягнути картку в кошик (урок із власним перетягуванням ставить пулу data-nodrag)
    if(!('nodrag' in pool.dataset)) dragTo(chip, (x, y)=>{
      const t = document.elementFromPoint(x, y);
      return buckets.find(b=>b.contains(t)) || null;
    }, b=>{
      chip.click(); b.click();
      if(!chip.classList.contains('placed')){ chip.classList.remove('selected'); selected = null; }
    });
    pool.appendChild(chip);
  });
  Object.entries(bucketMap).forEach(([key, target])=>{
    const el = typeof target === 'string' ? document.getElementById(target) : target;
    buckets.push(el);
    el.addEventListener('click', ()=>{
      if(!selected) return;
      if(selected.dataset.bucket === key){
        leaveSlot(selected);
        selected.classList.add('placed');
        selected.classList.remove('selected');
        el.querySelector('.bucket-items').appendChild(selected);
        selected = null;
        placed++; done.item();
        addNeurons(1);
        updateProgress();
        if(placed === items.length){ addNeurons(bonus); done(); clearSlots(pool); }
      } else {
        el.classList.add('wrong');
        setTimeout(()=>el.classList.remove('wrong'), 350);
      }
    });
  });
  updateProgress();
}

// Розминка: запитання по одному з кружечками прогресу (зелений — з першої спроби, оранжевий — з помилкою),
// після правильної відповіді — пояснення й «Далі →», наприкінці — підсумок.
// items — [{pre?, text, opts, correct, why?}]; pre — розмітка над запитанням (напр. pyCode(...)); text, opts, why — HTML
function makeWarmup(containerId, items){
  const box = document.getElementById(containerId);
  const hit = trackTask(box, items.length, items.length);
  const res = [];            // true — з першої спроби
  box.classList.add('warmup');
  box.innerHTML = `<div class="wu-head"><span class="wu-count"></span><span class="wu-dots">${items.map(()=>'<i class="wu-dot"></i>').join('')}</span></div><div class="wu-card"></div>`;
  const count = box.querySelector('.wu-count'), dots = [...box.querySelectorAll('.wu-dot')], card = box.querySelector('.wu-card');
  const slide = ()=>{ card.classList.remove('in'); void card.offsetWidth; card.classList.add('in'); };
  function show(n){
    dots.forEach((d, i)=>d.classList.toggle('cur', i === n));
    if(n === items.length){ finish(); return; }
    const it = items[n];
    count.textContent = `Запитання ${n + 1} з ${items.length}`;
    card.innerHTML = (it.pre || '') + `<p class="q">${it.text}</p><div class="choice-row"></div><div class="choice-feedback"></div>`;
    slide();
    const row = card.querySelector('.choice-row'), fb = card.querySelector('.choice-feedback');
    let done = false, missed = false;
    it.opts.forEach((o, i)=>{
      const b = document.createElement('button');
      b.className = 'choice-btn'; b.type = 'button'; b.innerHTML = o;
      b.addEventListener('click', ()=>{
        if(done) return;
        if(i !== it.correct){ b.classList.add('wrong'); missed = true; fb.textContent = 'Ні, подумай ще.'; return; }
        done = true;
        b.classList.add('correct');
        fb.innerHTML = 'Правильно ✓ ' + (it.why || '');
        res[n] = !missed;
        dots[n].classList.add(missed ? 'retry' : 'ok');
        addNeurons(1); hit();
        const next = document.createElement('button');
        next.className = 'btn-primary wu-next'; next.type = 'button';
        next.textContent = n + 1 < items.length ? 'Далі →' : 'Завершити розминку';
        next.addEventListener('click', ()=>show(n + 1));
        card.appendChild(next);
        next.focus({preventScroll:true});
      });
      row.appendChild(b);
    });
  }
  function finish(){
    const first = res.filter(Boolean).length, all = items.length;
    count.textContent = 'Розминку завершено ✓';
    const [em, title] = first === all ? ['🏆', 'Усе з першої спроби!'] : first >= all * .75 ? ['💪', 'Чудова форма!'] : ['🙂', 'Пам’ять розім’ято!'];
    card.innerHTML = `<div class="wu-end"><div class="big">${em}</div><h3>${title}</h3><p>З першої спроби: ${first} з ${all}.${first < all ? ' Оранжеві кружечки — запитання, до яких варто повернутися.' : ''}</p></div>`;
    slide();
  }
  show(0);
}

// Покроковий вибір: «Що робиш ПЕРШИМ?» → «ДРУГИМ?»…; steps — правильний порядок; onDone — після останнього кроку
function makeSequence(doneId, qId, optsId, fbId, steps, finalText, onDone){
  const doneEl = document.getElementById(doneId);
  const qEl = document.getElementById(qId);
  const optsEl = document.getElementById(optsId);
  const fb = document.getElementById(fbId);
  const done = stepTask(optsEl, steps.length + 3, steps.length);
  const ordinals = ['ПЕРШИМ','ДРУГИМ','ТРЕТІМ','ЧЕТВЕРТИМ','П’ЯТИМ','ШОСТИМ','СЬОМИМ'];
  let pos = 0;
  function render(){
    optsEl.innerHTML = '';
    if(pos === steps.length){ qEl.textContent = ''; fb.textContent = finalText; addNeurons(3); done(); onDone?.(); return; }
    qEl.innerHTML = `Що робиш <b>${ordinals[pos]}</b>?`;
    shuffle(steps.slice(pos)).forEach(s=>{
      const b = document.createElement('button');
      b.className = 'choice-btn';
      b.textContent = s;
      b.addEventListener('click', ()=>{
        if(s === steps[pos]){
          doneEl.insertAdjacentHTML('beforeend', `<li>${s}</li>`);
          fb.textContent = '';
          pos++; addNeurons(1); done.item();
          render();
        } else { b.classList.add('wrong'); fb.textContent = 'Не зараз — спершу потрібно інше.'; }
      });
      optsEl.appendChild(b);
    });
  }
  render();
}


/* ---------- ФІНАЛЬНИЙ ТЕСТ І ЕКРАН ЗАВЕРШЕННЯ ----------
   makeFinalQuiz(id порожнього div, questions — [{q, opts:[...], correct, why?}], {summary, perCorrect = 2, html = false})
   html:true — q, opts і why вставляються як розмітка (код у <code> тощо), інакше — як звичайний текст.
   будує тест, а після нього — екран завершення. Тест можна перездати після «Повернутися до уроку»:
   нейрончики даються лише за відповіді понад найкращий результат, бонус +3 — лише за першу спробу.
   Урок без тесту (напр. завершується творчим проєктом): questions = [] — замість тесту кнопка «Завершити урок».
   Тематична робота (оцінювання): {perCorrect:1, bonus:0, reveal:false, retake:false, title:'Роботу завершено!'} —
   правильну відповідь не підсвічено (обрану можна змінити до «Далі»), бонусу за завершення й перездачі немає,
   а на екрані завершення — «Правильних відповідей: X з Y».
   Завдання з кількома елементами (лише з reveal:false; кожен правильний елемент — окремий бал perCorrect, «Далі» — коли все заповнено):
     «Поєднай»   {q, pairs:[{pic:'розмітка картинки', name:'Назва'}]} — клацнути назву, потім картинку (або навпаки);
     «Розклади»  {q, buckets:['Кошик А', 'Кошик Б'], items:[{html, bucket:індекс}]} — клацнути картку, потім кошик;
     «По порядку» {q, order:['перший крок', 'другий', …]} — клацати кроки в потрібному порядку (клац у списку — повернути);
     «Правда чи ні» {q, tf:[{text, correct:true|false}], labels?:['Правда', 'Неправда']};
     Власне завдання {q, points:N, mount(el, ready, solved)} — сторінка сама малює його в el і викликає ready(бали)
       після кожної дії (ready(null) — ще не все зроблено); solved:true — показати розв'язаним (для ?preview). */
let fin = null;                             // елементи екрана завершення, коли тест побудовано

const donutFig = (cls, title, sub)=>`
  <figure class="donut ${cls}">
    <div class="donut-ring"><svg viewBox="0 0 100 100"><circle class="trk" cx="50" cy="50" r="42"/><circle class="val" cx="50" cy="50" r="42"/></svg><b></b></div>
    <figcaption>${title}<small>${sub}</small></figcaption>
  </figure>`;

// Перегляд для вчителя (?preview, лише file://): усі завдання підряд, правильні відповіді позначено
const isPreview = ()=>location.protocol === 'file:' && /[?&]preview\b/.test(location.search);
const groupOf = q=>q.mount ? {length:q.points || 1} : q.pairs || q.items || q.order || q.tf;   // завдання з кількома елементами
const pointsOf = q=>groupOf(q) ? groupOf(q).length : 1;      // балів за запитання (у групі — по одному за елемент)
function previewQuiz(root, questions, html, perCorrect){
  const esc = t=>html ? t : String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const total = questions.reduce((t, q)=>t + pointsOf(q), 0);
  root.innerHTML = `<p class="qp-head">Перегляд для вчителя: ${questions.length} ${plural(questions.length, 'завдання', 'завдання', 'завдань')}, найбільше ${total * perCorrect} нейрончиків. Учні бачать завдання по одному й без відповідей.</p>`;
  questions.forEach((q, n)=>{
    const card = document.createElement('div'); card.className = 'qp-card';
    const k = pointsOf(q) * perCorrect;
    let body = '';
    if(q.pairs) body = `<div class="qp-pairs">${q.pairs.map(p=>`<div><span class="qp-pic">${p.pic}</span><b>${esc(p.name)}</b></div>`).join('')}</div>`;
    else if(q.items) body = `<div class="qp-buckets">${q.buckets.map((b, bi)=>`<div><b>${esc(b)}</b>${q.items.filter(it=>it.bucket === bi).map(it=>`<span>${esc(it.html)}</span>`).join('')}</div>`).join('')}</div>`;
    else if(q.order) body = `<ol class="qp-order">${q.order.map(o=>`<li>${esc(o)}</li>`).join('')}</ol>`;
    else if(q.tf) body = `<ul class="qp-tf">${q.tf.map(t=>`<li><b class="${t.correct ? 'ok' : 'no'}">${(q.labels || ['Правда', 'Неправда'])[t.correct ? 0 : 1]}</b> ${esc(t.text)}</li>`).join('')}</ul>`;
    else if(!q.mount) body = `<div class="quiz-options">${q.opts.map((o, i)=>`<div class="quiz-opt${i === q.correct ? ' correct' : ''}">${esc(o)}</div>`).join('')}</div>` + (q.why ? `<p class="qp-why">${esc(q.why)}</p>` : '');
    card.innerHTML = `<div class="quiz-progress">Завдання ${n + 1} · ${k} ${plural(k, 'нейрончик', 'нейрончики', 'нейрончиків')}</div><div class="quiz-q">${esc(q.q)}</div>${body}`;
    root.appendChild(card);
    if(q.mount){ const el = document.createElement('div'); el.className = 'quiz-options'; card.appendChild(el); q.mount(el, ()=>{}, true); }
  });
}

function makeFinalQuiz(containerId, questions, {summary:text = '', perCorrect = 2, html = false, bonus = 3, reveal = true, retake = true, title = 'Урок пройдено!', askName = false} = {}){
  const put = html ? 'innerHTML' : 'textContent';     // html:true — у питаннях і варіантах можна розмітку (напр. <code>)
  const root = document.getElementById(containerId);
  const noQuiz = !questions.length;
  // На живому сайті (https) режим не вмикається, щоб учні не бачили ключів
  if(!noQuiz && isPreview()){ previewQuiz(root, questions, html, perCorrect); return; }
  root.innerHTML = (noQuiz ? `
    <div class="finish-box"><button class="btn-primary finish-btn">Завершити урок ✓</button></div>` : `
    <div class="quiz-box">
      <div class="quiz-progress"></div>
      <div class="quiz-q"></div>
      <div class="quiz-options"></div>
      <div class="quiz-why"></div>
      <div class="quiz-nav"><button class="btn-next">Далі</button></div>
    </div>`) + `
    <div class="completion">
      <div class="done-top">
        <h3>${title}</h3>
        ${text ? `<p>${text}</p>` : ''}
        ${askName ? '<p class="done-name"></p>' : ''}
        ${reveal ? '' : '<p class="quiz-score"></p>'}
        <div class="pile" aria-hidden="true"></div>
        <div class="pile-total"><b class="pile-count">0</b><span class="pile-word">нейрончиків</span></div>
      </div>
      <div class="done-bottom">
        <div class="donuts">${donutFig('dn-passed', 'Пройдено', '')}${donutFig('dn-accuracy', 'Точність', 'з урахуванням помилок')}</div>
        <div class="done-actions">
          <button class="rs-btn">${LINK_ICON}Поділитися результатами</button>
          ${retake ? '<button class="btn-sun">← Повернутися до уроку</button>' : ''}
        </div>
      </div>
    </div>`;
  const $ = s=>root.querySelector(s);
  const box = $(noQuiz ? '.finish-box' : '.quiz-box'), qEl = $('.quiz-q'), optsEl = $('.quiz-options'), progEl = $('.quiz-progress'), whyEl = $('.quiz-why'), nextBtn = $('.btn-next');
  fin = { root, box, el:$('.completion'), pile:$('.pile'), count:$('.pile-count'), word:$('.pile-word'),
          passed:$('.dn-passed'), acc:$('.dn-accuracy'), share:$('.rs-btn'), section:root.closest('section') };

  if(noQuiz){
    $('.finish-btn').addEventListener('click', ()=>{ t1 = Date.now(); showCompletion(); summary(); });
  }
  const group = groupOf, pts = pointsOf;
  const total = questions.reduce((t, q)=>t + pts(q), 0);
  const done = noQuiz ? null : stepTask(qEl, total * perCorrect + bonus, total, true);
  let qi = 0, answered = false, score = 0, best = 0, attempt = 0, picked = -1, matchScore = null;

  function render(){
    answered = false; picked = -1; matchScore = null;
    nextBtn.classList.remove('active');
    const item = questions[qi];
    progEl.textContent = `Запитання ${qi + 1} з ${questions.length}`;
    qEl[put] = item.q;
    if(VOICE) qEl.innerHTML = sayBtn(qEl.textContent.trim()) + `<span>${qEl.innerHTML}</span>`;
    whyEl.textContent = '';
    optsEl.innerHTML = '';
    if(item.mount){   // свій контейнер і свій ready: обробники попереднього завдання не впливають на наступне
      const el = optsEl.appendChild(document.createElement('div'));
      item.mount(el, v=>{ if(el.isConnected) ready(v); }, false);
      return;
    }
    if(item.pairs){ renderPairs(item); return; }
    if(item.items){ renderSort(item); return; }
    if(item.order){ renderOrder(item); return; }
    if(item.tf){ renderTF(item); return; }
    item.opts.forEach((opt, i)=>{
      const b = document.createElement('button');
      b.className = 'quiz-opt';
      b[put] = opt;
      b.addEventListener('click', ()=>{
        if(!reveal){   // оцінювання: лише позначаємо вибір, його можна змінити до «Далі»
          picked = i;
          optsEl.querySelectorAll('.quiz-opt').forEach((ob, oi)=>ob.classList.toggle('picked', oi === i));
          nextBtn.classList.add('active');
          nextBtn.textContent = (qi === questions.length - 1) ? 'Завершити' : 'Далі';
          return;
        }
        if(answered) return;
        answered = true;
        optsEl.querySelectorAll('.quiz-opt').forEach((ob, oi)=>{
          if(oi === item.correct) ob.classList.add('correct');
          else if(oi === i) ob.classList.add('wrong');
        });
        if(i === item.correct){ score++; if(score > best) addNeurons(perCorrect); }
        if(item.why) whyEl[put] = (i === item.correct ? '✓ ' : 'Правильну відповідь підсвічено. ') + item.why;
        nextBtn.classList.add('active');
        nextBtn.textContent = (qi === questions.length - 1) ? 'Завершити' : 'Далі';
      });
      optsEl.appendChild(b);
    });
  }
  // «Поєднай»: назви-чипи зверху, картки з картинкою й слотом знизу; вибір можна змінювати до «Далі»
  function renderPairs(item){
    const at = {};                                           // індекс картки → назва
    let chip = null, card = null;
    optsEl.innerHTML = `<div class="mq-names"></div><div class="mq-cards"></div>`;
    const namesEl = optsEl.querySelector('.mq-names'), cardsEl = optsEl.querySelector('.mq-cards');
    const chips = shuffle(item.pairs.map(p=>p.name)).map(n=>{
      const b = document.createElement('button');
      b.className = 'mq-chip'; b.textContent = n;
      b.addEventListener('click', ()=>{ chip = n; if(card !== null) place(); else paint(); });
      namesEl.appendChild(b); return b;
    });
    const cards = shuffle(item.pairs.map((p, i)=>i)).map(i=>{
      const b = document.createElement('button');
      b.className = 'mq-card';
      b.innerHTML = `<span class="mq-pic">${item.pairs[i].pic}</span><span class="mq-slot"></span>`;
      b.dataset.i = i;
      b.addEventListener('click', ()=>{
        if(chip === null && at[i] !== undefined){ delete at[i]; card = null; paint(); return; }   // клац по заповненій — звільнити
        card = i; if(chip !== null) place(); else paint();
      });
      cardsEl.appendChild(b); return b;
    });
    function place(){
      for(const k in at) if(at[k] === chip) delete at[k];      // назва може стояти лише на одній картці
      at[card] = chip; chip = null; card = null; paint();
    }
    function paint(){
      const used = Object.values(at);
      chips.forEach(b=>{ b.classList.toggle('used', used.includes(b.textContent)); b.classList.toggle('selected', b.textContent === chip); });
      cards.forEach(b=>{
        const i = +b.dataset.i, n = at[i];
        b.querySelector('.mq-slot').textContent = n ?? '?';
        b.classList.toggle('filled', n !== undefined);
        b.classList.toggle('selected', card === i);
      });
      const full = used.length === item.pairs.length;
      matchScore = full ? item.pairs.filter((p, i)=>at[i] === p.name).length : null;
      nextBtn.classList.toggle('active', full);
      nextBtn.textContent = (qi === questions.length - 1) ? 'Завершити' : 'Далі';
    }
    paint();
  }

  // спільне для групових завдань: результат (null — ще не все заповнено) і кнопка «Далі»
  function ready(val){
    matchScore = val;
    nextBtn.classList.toggle('active', val !== null);
    nextBtn.textContent = (qi === questions.length - 1) ? 'Завершити' : 'Далі';
  }
  const btn = (cls, html, fn)=>{ const b = document.createElement('button'); b.className = cls; b.innerHTML = html; b.addEventListener('click', fn); return b; };

  // «Розклади»: картки зверху, кошики знизу; клац по картці в кошику — повернути її нагору
  function renderSort(item){
    const at = {};                                           // індекс картки → індекс кошика
    let sel = null;
    optsEl.innerHTML = `<div class="ms-pool"></div><div class="ms-buckets" style="--n:${item.buckets.length}"></div>`;
    const poolEl = optsEl.querySelector('.ms-pool'), bEl = optsEl.querySelector('.ms-buckets');
    const cards = shuffle(item.items.map((x, i)=>i)).map(i=>{
      const b = btn('ms-card', item.items[i].html, e=>{
        e.stopPropagation();
        if(at[i] !== undefined){ delete at[i]; sel = null; } else sel = sel === i ? null : i;
        paint();
      });
      b.dataset.i = i; return b;
    });
    const buckets = item.buckets.map((name, k)=>{
      const b = document.createElement('div');
      b.className = 'ms-bucket';
      b.innerHTML = `<div class="ms-title">${name}</div><div class="ms-items"></div>`;
      b.addEventListener('click', ()=>{ if(sel === null) return; at[sel] = k; sel = null; paint(); });
      bEl.appendChild(b); return b;
    });
    function paint(){
      cards.forEach(c=>{
        const i = +c.dataset.i;
        (at[i] === undefined ? poolEl : buckets[at[i]].querySelector('.ms-items')).appendChild(c);
        c.classList.toggle('selected', sel === i);
      });
      bEl.classList.toggle('armed', sel !== null);
      poolEl.classList.toggle('empty', Object.keys(at).length === item.items.length);
      const full = Object.keys(at).length === item.items.length;
      ready(full ? item.items.filter((x, i)=>at[i] === x.bucket).length : null);
    }
    paint();
  }

  // «По порядку»: клацнуті кроки стають у нумерований список; клац у списку — повернути крок назад
  function renderOrder(item){
    const chosen = [];
    optsEl.innerHTML = `<ol class="mo-list"></ol><div class="mo-pool"></div>`;
    const listEl = optsEl.querySelector('.mo-list'), poolEl = optsEl.querySelector('.mo-pool');
    const steps = shuffle(item.order.map((x, i)=>i)).map(i=>{
      const b = btn('mo-step', item.order[i], ()=>{
        const k = chosen.indexOf(i);
        if(k >= 0) chosen.splice(k, 1); else chosen.push(i);
        paint();
      });
      b.dataset.i = i; return b;
    });
    function paint(){
      listEl.innerHTML = '';
      chosen.forEach(i=>{ const li = document.createElement('li'); li.appendChild(steps.find(b=>+b.dataset.i === i)); listEl.appendChild(li); });
      for(let k = chosen.length; k < item.order.length; k++) listEl.insertAdjacentHTML('beforeend', '<li class="mo-empty"><span></span></li>');
      steps.filter(b=>!chosen.includes(+b.dataset.i)).forEach(b=>poolEl.appendChild(b));
      ready(chosen.length === item.order.length ? chosen.filter((i, k)=>i === k).length : null);
    }
    paint();
  }

  // «Правда чи ні»: біля кожного твердження — дві кнопки
  function renderTF(item){
    const [yes, no] = item.labels || ['Правда', 'Неправда'];
    const ans = {};
    optsEl.innerHTML = '<div class="mt-list"></div>';
    const listEl = optsEl.querySelector('.mt-list');
    item.tf.forEach((x, i)=>{
      const row = document.createElement('div');
      row.className = 'mt-row';
      row.innerHTML = `<div class="mt-text">${x.text}</div><div class="mt-btns"></div>`;
      [[true, yes], [false, no]].forEach(([v, l])=>{
        row.querySelector('.mt-btns').appendChild(btn('mt-btn' + (v ? ' yes' : ' no'), l, ()=>{
          ans[i] = v;
          row.querySelectorAll('.mt-btn').forEach(b=>b.classList.toggle('picked', b.textContent === l));
          const full = Object.keys(ans).length === item.tf.length;
          ready(full ? item.tf.filter((t, k)=>ans[k] === t.correct).length : null);
        }));
      });
      listEl.appendChild(row);
    });
  }

  if(!noQuiz) nextBtn.addEventListener('click', ()=>{
    if(!nextBtn.classList.contains('active')) return;
    if(group(questions[qi])){ score += matchScore; addNeurons(matchScore * perCorrect); }
    else if(!reveal && picked === questions[qi].correct){ score++; addNeurons(perCorrect); }
    qi++;
    if(qi < questions.length){ render(); return; }
    best = Math.max(best, score); attempt++;
    quizScore = [best, total]; t1 = Date.now();
    done();
    showCompletion();
    // тематична робота завершена: правила «Перед стартом» і кнопка «Почати» вже не потрібні
    if(!retake){ document.body.classList.add('test-done'); fin.section.scrollIntoView(); }
    if(attempt === 1 && bonus) addNeurons(bonus);
    if(!reveal) $('.quiz-score').innerHTML = `Правильних відповідей: <b>${score} з ${total}</b>`;
    summary();
  });

  // Повернення до уроку: тест знову доступний, переходимо до першого непройденого блоку (або до тесту)
  if(retake) $('.btn-sun').addEventListener('click', ()=>{
    fin.el.classList.remove('show');
    showCounter();
    box.style.display = '';
    if(!noQuiz){ qi = 0; score = 0; render(); }
    const i = tasks.findIndex(x=>!x.finished);
    (i >= 0 ? blocks[i] : fin.section).scrollIntoView({behavior:'smooth'});
  });

  fin.share.addEventListener('click', async ()=>{
    if(!await copyLink()) return;
    fin.share.classList.add('done'); fin.share.innerHTML = CHECK_ICON + 'Посилання скопійоване';
    setTimeout(()=>{ fin.share.classList.remove('done'); fin.share.innerHTML = LINK_ICON + 'Поділитися результатами'; }, 1600);
  });

  // askName — спершу прізвище та ім'я, лише потім перше запитання
  if(!noQuiz && askName){
    box.style.display = 'none';
    const gate = document.createElement('form');
    gate.className = 'name-gate';
    gate.innerHTML = `<label for="studentName">Твої прізвище та ім'я</label>
      <div class="ng-row"><input id="studentName" type="text" maxlength="40" autocomplete="off" spellcheck="false" placeholder="Наприклад: Коваленко Олена">
      <button class="btn-primary" type="submit" disabled>Почати роботу</button></div>`;
    box.before(gate);
    // Файл відкрито з комп'ютера вчителя — посилання на перегляд усіх завдань (на сайті його немає)
    if(location.protocol === 'file:') gate.insertAdjacentHTML('beforeend', '<a class="ng-preview" href="?preview">Переглянути всі завдання з відповідями</a>');
    const inp = gate.querySelector('input'), go = gate.querySelector('button');
    inp.addEventListener('input', ()=>{ go.disabled = !NAME_RE.test(cleanName(inp.value)); });
    gate.addEventListener('submit', e=>{
      e.preventDefault();
      const v = cleanName(inp.value);
      if(!NAME_RE.test(v)) return;
      STUDENT = v;
      const tag = hud.querySelector('.session-name');
      tag.textContent = v; tag.title = v; tag.hidden = false;
      $('.done-name').textContent = v;
      gate.remove();
      box.style.display = '';
      render();
      box.scrollIntoView({behavior:'smooth', block:'center'});
    });
  }
  else if(!noQuiz) render();
  summary();
}

function showCompletion(){
  fin.box.style.display = 'none';
  fin.el.classList.add('show');
}
const showing = ()=>!!fin && fin.el.classList.contains('show');

// Колір від червоного (0%) до зеленого (100%)
const heat = v=>`hsl(${Math.round(v * 1.2)}, 68%, 42%)`;
function setDonut(fig, v, caption){
  const c = fig.querySelector('.val'), C = 2 * Math.PI * 42;
  c.style.strokeDasharray = C;
  c.style.strokeDashoffset = C * (1 - v / 100);
  c.style.stroke = heat(v);
  c.style.opacity = v ? 1 : 0;
  const b = fig.querySelector('b');
  b.textContent = v + '%';
  b.style.color = heat(v);
  if(caption !== undefined) fig.querySelector('small').textContent = caption;
}

// Підсумок на екрані завершення: пройдено, точність, купка
function summary(){
  if(!fin) return;
  const passed = tasks.filter(x=>x.finished).length;
  setDonut(fin.passed, pct(passed, blocks.length), `${passed} з ${blocks.length} блоків`);
  setDonut(fin.acc, accuracy().avg);
  if(showing()) renderPile();
}


/* ---------- КУПКА НЕЙРОНЧИКІВ ----------
   Кожен зароблений нейрончик лягає у випадкове місце, скочується вбік, поки поруч є нижче місце,
   і частково накладається на сусідів — так складається горбик не більший за діаграму (130×130).
   Нові нейрончики вилітають з лічильника в HUD і по прямій летять на своє місце; лічильник при цьому
   зменшується, а після останнього ховається. Після повернення до уроку лічильник з'являється знову, без анімації. */
const PILE_W = 130, PILE_MAX = 130, ICON = 18, COL = 2, SLOPE = 10;
let pileH = [], pileN = 0, landed = 0, flying = 0;
const plural = (n, one, few, many)=>{
  const a = n % 10, b = n % 100;
  return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 10 || b >= 20) ? few : many;
};
function setPileCount(){
  fin.count.textContent = landed;
  fin.word.textContent = plural(landed, 'нейрончик', 'нейрончики', 'нейрончиків');
}
function hideCounter(){ if(showing() && !flying) counterEl.classList.add('gone'); }
function showCounter(){
  counterEl.style.transition = 'none';
  counterEl.classList.remove('gone');
  neuronEl.textContent = neurons;
  counterEl.offsetWidth;                 // застосувати без анімації
  counterEl.style.transition = '';
}
const icon = cls=>{
  const svg = document.createElementNS(SVGNS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.innerHTML = NEURON_SVG;
  if(cls) svg.classList.add(cls);
  return svg;
};

function renderPile(){
  const pileEl = fin.pile;
  const n = Math.max(0, neurons);
  if(n < pileN){ pileEl.innerHTML = ''; pileH = []; pileN = 0; landed = 0; }
  const span = Math.ceil(ICON / COL), half = Math.ceil(span / 2), cols = Math.floor(PILE_W / COL) - span;
  if(!pileH.length) pileH = Array(cols + span).fill(0);
  // нейрончик лягає на середню висоту під собою — частково западає між сусідами
  const top = c=>pileH.slice(c, c + span).reduce((t, h)=>t + h, 0) / span;
  // чим більше нейрончиків, тим щільніше вони лягають, щоб купка лишалась у межах
  const layer = Math.max(2.5, Math.min(8, PILE_W * (PILE_MAX - ICON) * .55 / (Math.max(1, n) * ICON)));
  const fresh = [];
  for(let k = pileN; k < n; k++){
    // ближче до центру падає частіше
    let c = Math.round((Math.random() + Math.random()) / 2 * cols);
    // скочується на пів нейрончика в нижчий бік, поки перепад висот більший за SLOPE
    for(let guard = 0; guard < cols; guard++){
      const here = top(c), l = c - half >= 0 ? top(c - half) : Infinity, r = c + half <= cols ? top(c + half) : Infinity;
      if(here - Math.min(l, r) < SLOPE) break;
      c += (l < r ? -1 : r < l ? 1 : (Math.random() < .5 ? -1 : 1)) * half;
    }
    const y = Math.min(top(c), PILE_MAX - ICON);
    for(let j = c; j < c + span; j++) pileH[j] = Math.max(pileH[j], y + layer);
    const svg = icon();
    svg.style.left = (c * COL / PILE_W * 100) + '%';
    svg.style.bottom = y + 'px';
    svg.style.setProperty('--r', Math.round(Math.random() * 360) + 'deg');
    svg.style.opacity = 0;               // з'явиться, коли долетить
    pileEl.appendChild(svg);
    fresh.push(svg);
  }
  pileN = n;
  pileEl.style.height = Math.min(PILE_MAX, Math.max(40, Math.max(...pileH) + ICON)) + 'px';
  if(!fresh.length){ setPileCount(); hideCounter(); return; }

  if(matchMedia('(prefers-reduced-motion: reduce)').matches){
    fresh.forEach(s=>s.style.opacity = '');
    landed += fresh.length; setPileCount(); hideCounter();
    return;
  }
  flying += fresh.length;
  // купка має бути на екрані, щоб було видно, куди летять нейрончики
  const r = pileEl.getBoundingClientRect();
  const visible = r.top >= hud.offsetHeight && r.bottom <= innerHeight;
  if(!visible) pileEl.scrollIntoView({behavior:'smooth', block:'center'});
  setTimeout(()=>{
    const step = Math.min(45, 2200 / fresh.length);
    fresh.forEach((svg, k)=>setTimeout(()=>fly(svg), k * step));
  }, visible ? 200 : 750);
}
function land(svg){
  svg.style.opacity = '';
  landed++; flying--;
  setPileCount(); hideCounter();
}
function fly(svg){
  // якщо учень уже повернувся до уроку — без польоту
  if(!showing()) return land(svg);
  const from = counterEl.querySelector('svg').getBoundingClientRect();
  const to = svg.getBoundingClientRect();
  const sx = from.left + from.width / 2 - ICON / 2, sy = from.top + from.height / 2 - ICON / 2;
  const tx = to.left + to.width / 2 - ICON / 2, ty = to.top + to.height / 2 - ICON / 2;
  neuronEl.textContent = Math.max(0, (+neuronEl.textContent || 0) - 1);
  const f = icon('flyer');
  body.appendChild(f);
  f.animate([
    {transform:`translate(${sx}px, ${sy}px) scale(1.2) rotate(0deg)`},
    {transform:`translate(${tx}px, ${ty}px) scale(1) rotate(${svg.style.getPropertyValue('--r')})`}
  ], {duration:650 + Math.random() * 200, easing:'cubic-bezier(.5,0,.5,1)'}).onfinish = ()=>{ f.remove(); land(svg); };
}


/* ---------- РЕЗУЛЬТАТ ЗА ПОСИЛАННЯМ ----------
   Учень копіює посилання на спільну сторінку result/, де після «#» закодовано все потрібне:
   назва уроку, клас, блоки з точністю, нейрончики, час. Вчитель відкриває його й бачить картку з результатами —
   сам урок для цього не потрібен. Контрольна сума не дає непомітно змінити числа вручну. */
function sign(str){   // cyrb53
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for(const ch of SALT + str){ const c = ch.codePointAt(0); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}
function b64url(bytes){
  let bin = '';
  bytes.forEach(b=>bin += String.fromCharCode(b));
  return btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
// Стискаємо вбудованим у браузер deflate (як gzip, але без заголовків — коротше): «z=…»;
// браузер без CompressionStream передає дані без стиснення: «j=…»
async function pack(str){
  const bytes = new TextEncoder().encode(str);
  if(typeof CompressionStream === 'undefined') return 'j=' + b64url(bytes);
  const z = await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer();
  return 'z=' + b64url(new Uint8Array(z));
}

// Формат даних (v:1) — його ж читає result/index.html:
// e — знак сесії [емодзі, назва], s — прізвище та ім'я (лише в тематичних роботах), c — клас і тема, t — назва уроку, d — час завершення (секунди), m — хвилин на урок,
// n — [нейрончики, максимум], a — загальна точність,
// b — блоки: [назва, пройдено (1/0), точність або -1, якщо в блоці нічого рахувати], h — контрольна сума
async function makeLink(){
  const end = t1 || Date.now(), A = accuracy();
  const d = {
    v:1,
    e:MARK,
    ...(STUDENT ? {s:STUDENT} : {}),
    c:body.dataset.hud || '',
    t:label(document.querySelector('.hero h1')) || document.title,
    d:Math.round(end / 1000),
    m:t0 ? Math.max(1, Math.round((end - t0) / 60000)) : 0,
    n:[neurons, tasks.reduce((t, x)=>t + x.max, 0)],
    a:A.avg,
    b:blocks.map((sec, i)=>[label(sec.querySelector('.step-label')), tasks[i].finished ? 1 : 0, A.per[i] ?? -1])
  };
  d.h = sign(JSON.stringify(d));
  // урок лежить на два рівні нижче кореня ({клас}/{урок}/), тож спільна сторінка — ../../result/
  const page = new URL('../../result/' + (location.protocol === 'file:' ? 'index.html' : ''), location.href).href;
  return page + '#' + await pack(JSON.stringify(d));
}
async function copyLink(){
  const link = makeLink();
  // ClipboardItem з обіцянкою — щоб Safari не відхилив копіювання через паузу на стиснення
  try{
    await navigator.clipboard.write([new ClipboardItem({'text/plain': link.then(s=>new Blob([s], {type:'text/plain'}))})]);
    return true;
  }catch(e){}
  const str = await link;
  let ok = false;
  try{ await navigator.clipboard.writeText(str); ok = true; }catch(e){}
  if(!ok){   // запасний спосіб — через тимчасове поле
    const ta = document.createElement('textarea');
    ta.value = str; ta.style.cssText = 'position:fixed; opacity:0;';
    body.appendChild(ta); ta.select();
    try{ ok = document.execCommand('copy'); }catch(e){}
    ta.remove();
  }
  if(!ok) prompt('Скопіюй посилання:', str);
  return ok;
}


/* ---------- ВИПАДКОВІ РЕЗУЛЬТАТИ (для самоперевірки) ----------
   Випадково позначає блоки пройденими, нараховує нейрончики й показує екран завершення. */
function simulate(){
  const r = (a, b)=>a + Math.floor(Math.random() * (b - a + 1));
  let target = 0;
  tasks.forEach((T, i)=>{
    const done = T.finished || Math.random() < .7;
    errs[i] = r(0, 3);
    T.ok = done ? T.items : r(0, T.items);
    if(T.quiz) quizScore = done ? [r(Math.ceil(T.items / 2), T.items), T.items] : null;
    target += done ? r(Math.round(T.max * .7), T.max) : r(0, Math.floor(T.max / 2));
    if(done) finish(i);
  });
  t1 = Date.now(); t0 = t1 - r(8, 40) * 60000;
  if(fin) showCompletion();
  addNeurons(target - neurons);         // купка сама прокрутиться на екран і прийме нейрончики
}


/* ---------- ГОЛОС І «ПОЧАТИ ЗНОВУ» (уроки для молодших класів) ----------
   say(текст, кнопка?) читає текст українським голосом браузера; sayBtn(текст) — розмітка кнопки 🔊.
   Елементи з data-say отримують 🔊 зліва; <body data-voice> — ще й 🔊 біля кожного запитання тесту.
   Кнопки 🔊 видно, лише якщо в системі є український голос (клас .can-say на <body>).
   addRestart(елементУВправі, fn) — кнопка «↻ Почати знову» під .exercise праворуч (як у Лабораторії). */
const SPEAK_ICON = '<svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
const VOICE = body.hasAttribute('data-voice');
let ukVoice = null, sayingBtn = null;
function pickVoice(){
  ukVoice = speechSynthesis.getVoices().find(v=>/^uk/i.test(v.lang)) || null;
  body.classList.toggle('can-say', !!ukVoice);
}
if('speechSynthesis' in window){ pickVoice(); speechSynthesis.addEventListener?.('voiceschanged', pickVoice); }
function say(text, btn){
  if(!ukVoice) return;
  speechSynthesis.cancel();
  sayingBtn?.classList.remove('talking');
  const u = new SpeechSynthesisUtterance(text);
  u.voice = ukVoice; u.lang = ukVoice.lang; u.rate = .92;
  sayingBtn = btn || null;
  btn?.classList.add('talking');
  u.onend = u.onerror = ()=>btn?.classList.remove('talking');
  speechSynthesis.speak(u);
}
function sayBtn(text){ return `<button class="say" type="button" aria-label="Послухати" data-text="${text.replace(/"/g, '&quot;')}">${SPEAK_ICON}</button>`; }
document.addEventListener('click', e=>{
  const b = e.target.closest('button.say');
  if(b) say(b.dataset.text, b);
});
document.querySelectorAll('[data-say]').forEach(el=>{
  el.innerHTML = sayBtn(el.textContent.trim()) + `<span>${el.innerHTML}</span>`;
});
function addRestart(el, fn){
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'restart'; b.textContent = '↻ Почати знову';
  b.addEventListener('click', ()=>{ if('speechSynthesis' in window) speechSynthesis.cancel(); fn(); });
  (el.closest('.exercise') || el).after(b);
}

/* ---------- САМОПЕРЕВІРКА ----------
   Для _tools/check-lessons.py: з ?selftest урок ловить помилки й попередження, сам «проходить» урок випадково,
   будує посилання з результатами й пише підсумок у document.title («SELFTEST {...}»). */
if(/[?&]selftest\b/.test(location.search)){
  const report = { errors:[], warnings:[] };
  addEventListener('error', e=>report.errors.push(`${e.message} (${(e.filename || '').split('/').pop()}:${e.lineno})`));
  const warn = console.warn;
  console.warn = (...a)=>{ report.warnings.push(a.join(' ')); warn(...a); };
  addEventListener('load', ()=>setTimeout(async ()=>{
    try{ simulate(); }catch(e){ report.errors.push('simulate: ' + e.message); }
    report.blocks = tasks.length;
    report.finished = tasks.filter(x=>x.finished).length;
    report.finalQuiz = !!fin;
    report.neurons = neurons;
    try{ report.link = (await makeLink()).length; }catch(e){ report.errors.push('makeLink: ' + e.message); }
    document.title = 'SELFTEST ' + JSON.stringify(report);
  }, 300));
}


Object.assign(window, { say, sayBtn, addRestart, addNeurons, stepTask, trackTask, shuffle, loadPic, dragTo, leaveSlot, clearSlots, makeChoices, makeClassify, makeYesNo, makeWarmup, makeMatching, makeSortBoard, makeSequence, makeFinalQuiz });
})();
