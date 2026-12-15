/* Перевірка каталогу «Сірники» (labs/matches/) і генерація підказок.
   node _tools/check-matches.js
   Для кожного завдання перебором шукає розв'язки: мають бути рівно за k сірників і не бути за менше.
   Перший знайдений розв'язок записує в labs/matches/hints.js (кнопка «Підказка»).
   Перебір «переклади 4» на великому полі триває до хвилини. */
const path = require('path'), fs = require('fs');
const DIR = path.join(__dirname, '..', 'labs', 'matches');
const E = require(path.join(DIR, 'engine.js'));
const { SECTIONS } = require(path.join(DIR, 'data.js'));

function combos(arr, k, f, st = 0, acc = []){
  if(acc.length === k){ f(acc); return; }
  for(let i = st; i < arr.length; i++){ acc.push(arr[i]); combos(arr, k, f, i + 1, acc); acc.pop(); }
}
function solve(p){
  const b = E.build(p), start = new Set(b.start);
  const on = [...start], off = b.places.map(x => x.key).filter(k => !start.has(k));
  const res = {};
  for(let k = 0; k <= p.k; k++){
    const sols = new Map();
    const test = (s, rem, add) => {
      if(!E.solved(p, b, s)) return;
      const key = [...s].sort().join('|');
      if(!sols.has(key)) sols.set(key, { rem:[...rem], add:[...add], s });
    };
    if(p.mode === 'move') combos(on, k, rem => {
      const base = new Set(start); rem.forEach(r => base.delete(r));
      combos(off, k, add => { const s = new Set(base); add.forEach(a => s.add(a)); test(s, rem, add); });
    });
    if(p.mode === 'remove') combos(on, k, rem => { const s = new Set(start); rem.forEach(r => s.delete(r)); test(s, rem, []); });
    if(p.mode === 'add') combos(off, k, add => { const s = new Set(start); add.forEach(a => s.add(a)); test(s, [], add); });
    res[k] = [...sols.values()];
  }
  return { b, res };
}

module.exports = { solve };
if(require.main === module){
const hints = {}, ids = new Set(); let bad = 0;
for(const s of SECTIONS) for(const p of s.items){
  if(ids.has(p.id)){ console.log('Повторюється id', p.id); bad++; }
  ids.add(p.id);
  const { b, res } = solve(p);
  const fewer = []; for(let k = 0; k < p.k; k++) if(res[k].length) fewer.push(k);
  const n = res[p.k].length, ok = n > 0 && !fewer.length;
  if(!ok) bad++;
  if(n) hints[p.id] = { rem:res[p.k][0].rem, add:res[p.k][0].add };
  const eqs = p.type === 'eq' ? '  ' + res[p.k].map(r => E.readEq(b, r.s)).join(', ') :
              p.type === 'rom' ? '  ' + res[p.k].map(r => E.readRom(b, r.s).rom).join(', ') : '';
  console.log(`${ok ? 'ok ' : 'ПОМИЛКА'} ${p.id.padEnd(4)} ${p.type === 'eq' ? p.eq : p.type} · ${p.mode} ${p.k} → розв'язків: ${n}${fewer.length ? ', є за менше: ' + fewer : ''}${eqs}`);
}
fs.writeFileSync(path.join(DIR, 'hints.js'),
  "/* Сірники — по одному розв'язку кожного завдання для кнопки «Підказка».\n" +
  "   Генерує _tools/check-matches.js (перебір); ключі місць — з engine.js. Вручну не редагувати. */\n" +
  'const HINTS = ' + JSON.stringify(hints).replace(/\},"/g, '},\n"') + ';\n');
console.log(bad ? `Помилок: ${bad}` : `Усі ${ids.size} завдань мають розв'язок; hints.js оновлено.`);
}
