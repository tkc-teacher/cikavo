/* Сірники — двигун головоломок: місця для сірників і перевірка, чи досягнуто мети.
   Спільний для гри (index.html) і перевірки каталогу в Node (без DOM).
   Сірник лежить на «місці» — відрізку довжиною 1; ключ місця — координати кінців. */
(function(root){
  const R3 = Math.sqrt(3) / 2;
  const fx = v => (Math.round(v * 1000) / 1000).toString();
  function seg(x1, y1, x2, y2, extra){
    if(x1 > x2 || (x1 === x2 && y1 > y2)) [x1, y1, x2, y2] = [x2, y2, x1, y1];
    return Object.assign({ key:`${fx(x1)},${fx(y1)},${fx(x2)},${fx(y2)}`, x1, y1, x2, y2 }, extra || {});
  }

  /* ---------- Рівності з сірників ----------
     Цифра — 7 місць (a…g), як на електронному годиннику, 1 × 2.
     Знак — 4 місця: верхня й нижня риски «=», середня риска «−»/«+», стовпчик «+». */
  const DIG = {
    '0':'abcdef', '1':'bc', '2':'abged', '3':'abgcd', '4':'fgbc',
    '5':'afgcd', '6':'afgedc', '7':'abc', '8':'abcdefg', '9':'abcdfg'
  };
  const DIG_BY = {};
  for(const d in DIG) DIG_BY[[...DIG[d]].sort().join('')] = d;
  DIG_BY['ef'] = '1';                       // одиничка з лівих паличок — теж одиничка
  const SIGN = { '+':'mv', '-':'m', '=':'tb' };
  // «−» — будь-яка одна риска, «=» — будь-які дві: так «−» ↔ «=» — один сірник
  const SIGN_BY = { 'mv':'+', 'm':'-', 't':'-', 'b':'-', 'bt':'=', 'mt':'=', 'bm':'=' };
  const GAP = 0.55;                          // проміжок між цифрами й знаками

  function digitSegs(ox, slot){
    const s = (n, a, b, c, d) => seg(ox + a, b, ox + c, d, { slot, part:n });
    return [ s('a',0,0,1,0), s('b',1,0,1,1), s('c',1,1,1,2), s('d',0,2,1,2),
             s('e',0,1,0,2), s('f',0,0,0,1), s('g',0,1,1,1) ];
  }
  function signSegs(ox, slot, cy = 1){       // cy — висота середньої риски
    const s = (n, a, b, c, d) => seg(ox + a, b + cy - 1, ox + c, d + cy - 1, { slot, part:n });
    return [ s('t',0,.72,1,.72), s('m',0,1,1,1), s('b',0,1.28,1,1.28), s('v',.5,.5,.5,1.5) ];
  }

  // «6+4=4» → місця й стартові сірники; кожен символ — окрема клітинка
  function buildEq(p){
    const slots = [...p.eq], places = [], start = [];
    let x = 0;
    slots.forEach((ch, i) => {
      const isDig = /\d/.test(ch);
      const segs = isDig ? digitSegs(x, i) : signSegs(x, i);
      const on = isDig ? DIG[ch] : SIGN[ch === '−' ? '-' : ch];
      segs.forEach(sg => { places.push(sg); if(on.includes(sg.part)) start.push(sg.key); });
      x += 1 + GAP;
    });
    return { places, start, slots: slots.map(ch => /\d/.test(ch) ? 'd' : 's') };
  }

  // Прочитати рівність з поточних сірників; null — нечитабельно
  function readEq(board, on){
    const parts = board.slots.map(() => []);
    for(const pl of board.places) if(on.has(pl.key)) parts[pl.slot].push(pl.part);
    let str = '';
    for(let i = 0; i < parts.length; i++){
      const k = parts[i].sort().join('');
      if(!k){ str += '_'; continue; }
      const ch = board.slots[i] === 'd' ? DIG_BY[k] : SIGN_BY[k];
      if(!ch) return null;
      str += ch;
    }
    if(/\d_+\d/.test(str)) return null;      // порожнє місце посеред числа
    return str.replace(/_/g, '');
  }
  function evalSide(s){
    if(!/^\d+([+-]\d+)*$/.test(s)) return null;
    if(/(^|[+-])0\d/.test(s)) return null;   // без «05»
    let sum = 0;
    for(const m of s.matchAll(/([+-]?)(\d+)/g)) sum += (m[1] === '-' ? -1 : 1) * +m[2];
    return sum;
  }
  function eqTrue(str){
    if(!str) return false;
    const sides = str.split('=');
    if(sides.length !== 2) return false;
    const a = evalSide(sides[0]), b = evalSide(sides[1]);
    return a !== null && b !== null && a === b;
  }


  /* ---------- Римські цифри ----------
     Число — «зона» з колонок через RU = 0.6: у колонці i може стояти паличка I (висотою 1),
     похилий «\» від колонки i до i+1 і похилий «/» з колонки i+1 до i (висотою 0.8, довжина теж 1).
     X — «\» і «/» на тих самих колонках, V — «\» на i і «/» на i+1 (сходяться внизу).
     Так V ↔ X — один перекладений сірник, як у справжніх головоломках.
     Зона має запасні колонки (pad) з обох боків, щоб числа могли рости. */
  const RU = 0.6, RH = 0.8, ROM_W = { I:1, X:2, V:3 }, ROM_V = { I:1, V:5, X:10 };
  function buildRom(p){
    const tokens = p.eq.match(/[IVX]+|[+\-=−]/g), pad = p.pad == null ? 1 : p.pad;
    const places = [], start = [], slots = [];
    let x = 0;
    tokens.forEach((t, si) => {
      if(/[IVX]/.test(t)){
        const cols = pad * 2 + [...t].reduce((a, c) => a + ROM_W[c], 0);
        const col = i => x + i * RU;
        const parts = {};
        for(let i = 0; i < cols; i++){
          parts['I' + i] = seg(col(i), -.1, col(i), .9, { slot:si, part:'I' + i });
          if(i < cols - 1){
            parts['b' + i] = seg(col(i), 0, col(i + 1), RH, { slot:si, part:'b' + i });
            parts['f' + i] = seg(col(i + 1), 0, col(i), RH, { slot:si, part:'f' + i });
          }
        }
        Object.values(parts).forEach(pl => places.push(pl));
        let c = pad;
        for(const ch of t){
          const on = ch === 'I' ? ['I' + c] : ch === 'X' ? ['b' + c, 'f' + c] : ['b' + c, 'f' + (c + 1)];
          on.forEach(k => start.push(parts[k].key));
          c += ROM_W[ch];
        }
        slots.push({ kind:'n', cols });
        x += (cols - 1) * RU + GAP;
      } else {
        signSegs(x, si, .4).forEach(sg => { places.push(sg); if(SIGN[t === '−' ? '-' : t].includes(sg.part)) start.push(sg.key); });
        slots.push({ kind:'s' });
        x += 1 + GAP;
      }
    });
    return { places, start, slots };
  }
  function romValue(r){
    if(!/^X{0,3}(IX|IV|V?I{0,3})$/.test(r) || !r) return null;
    let v = 0;
    for(let i = 0; i < r.length; i++){
      const a = ROM_V[r[i]], b = ROM_V[r[i + 1]] || 0;
      v += a < b ? -a : a;
    }
    return v;
  }
  // → { rom:'VI+IV=X', dec:'6+4=10' } або null
  function readRom(board, on){
    const parts = board.slots.map(() => new Set());
    for(const pl of board.places) if(on.has(pl.key)) parts[pl.slot].add(pl.part);
    const toks = [];
    for(let i = 0; i < parts.length; i++){
      const P = parts[i], sl = board.slots[i];
      if(!P.size) continue;
      if(sl.kind === 's'){
        const ch = SIGN_BY[[...P].sort().join('')];
        if(!ch) return null;
        toks.push({ s:ch });
        continue;
      }
      const letters = [], usedF = new Set();
      for(let c = 0; c < sl.cols; c++){
        if(P.has('I' + c)) letters.push({ ch:'I', a:c, b:c });
        if(P.has('b' + c)){
          if(P.has('f' + c)){ letters.push({ ch:'X', a:c, b:c + 1 }); usedF.add(c); }
          else if(P.has('f' + (c + 1))){ letters.push({ ch:'V', a:c, b:c + 2 }); usedF.add(c + 1); }
          else return null;
        }
      }
      for(const k of P) if(k[0] === 'f' && !usedF.has(+k.slice(1))) return null;
      letters.sort((p, q) => p.a - q.a);
      for(let j = 1; j < letters.length; j++) if(letters[j].a !== letters[j - 1].b + 1) return null;  // накладка чи проміжок
      const r = letters.map(l => l.ch).join(''), v = romValue(r);
      if(v === null) return null;
      toks.push({ r, v });
    }
    for(let j = 0; j < toks.length; j++) if(('s' in toks[j]) === (j % 2 === 0)) return null;      // число, знак, число…
    if(!toks.length || toks.length % 2 === 0) return null;
    return { rom: toks.map(t => t.s || t.r).join(''), dec: toks.map(t => t.s || t.v).join('') };
  }

  /* ---------- Квадрати: сітка w × h, ASCII-малюнок ----------
     +-+-+      «-» між «+» — горизонтальний сірник, «|» — вертикальний.
     | | |      Поле може бути більшим за малюнок (w, h у клітинках). */
  function buildSq(p){
    const art = p.art.replace(/^\n+|\s+$/g, '').split('\n');
    const ah = Math.floor(art.length / 2), aw = Math.floor(Math.max(...art.map(r => r.length)) / 2);
    const w = p.w || aw, h = p.h || ah, ox = p.ox || 0, oy = p.oy || 0;
    const places = [], start = [];
    for(let y = 0; y <= h; y++) for(let x = 0; x < w; x++) places.push(seg(x, y, x + 1, y));
    for(let y = 0; y < h; y++) for(let x = 0; x <= w; x++) places.push(seg(x, y, x, y + 1));
    art.forEach((row, r) => [...row].forEach((ch, c) => {
      if(ch === '-' && r % 2 === 0) start.push(seg(c / 2 - .5 + ox, r / 2 + oy, c / 2 + .5 + ox, r / 2 + oy).key);
      if(ch === '|' && r % 2 === 1) start.push(seg(c / 2 + ox, (r - 1) / 2 + oy, c / 2 + ox, (r + 1) / 2 + oy).key);
    }));
    return { places, start, w, h };
  }
  function squares(board, on){
    const list = [];
    const H = (x, y) => on.has(seg(x, y, x + 1, y).key), V = (x, y) => on.has(seg(x, y, x, y + 1).key);
    for(let s = 1; s <= Math.min(board.w, board.h); s++)
      for(let y = 0; y + s <= board.h; y++) for(let x = 0; x + s <= board.w; x++){
        let ok = true;
        for(let i = 0; i < s && ok; i++) ok = H(x + i, y) && H(x + i, y + s) && V(x, y + i) && V(x + s, y + i);
        if(ok){
          const keys = [];
          for(let i = 0; i < s; i++) keys.push(seg(x+i, y, x+i+1, y).key, seg(x+i, y+s, x+i+1, y+s).key, seg(x, y+i, x, y+i+1).key, seg(x+s, y+i, x+s, y+i+1).key);
          list.push({ s, keys });
        }
      }
    return list;
  }

  /* ---------- Трикутники: трикутна сітка ----------
     Вузол (i, j) → x = i + j/2, y = (rows − j)·√3/2. Рядок j — знизу вгору.
     Стартові сірники — список трикутників: «u i j» (вершиною вгору), «d i j» (униз). */
  function tseg(i1, j1, i2, j2, rows){ return seg(i1 + j1 / 2, (rows - j1) * R3, i2 + j2 / 2, (rows - j2) * R3); }
  function triEdges(t, i, j, s, rows){
    const E = [];
    if(t === 'u') for(let k = 0; k < s; k++){
      E.push(tseg(i+k, j, i+k+1, j, rows), tseg(i, j+k, i, j+k+1, rows), tseg(i+s-k, j+k, i+s-k-1, j+k+1, rows));
    } else for(let k = 0; k < s; k++){       // униз: вершини (i+s, j), (i, j+s), (i+s, j+s)
      E.push(tseg(i+k, j+s, i+k+1, j+s, rows), tseg(i+s, j+k, i+s, j+k+1, rows), tseg(i+s-k, j+k, i+s-k-1, j+k+1, rows));
    }
    return E.map(e => e.key);
  }
  function buildTri(p){
    const n = p.n, rows = n, places = [], seen = new Set();
    const add = sg => { if(!seen.has(sg.key)){ seen.add(sg.key); places.push(sg); } };
    for(let j = 0; j < n; j++) for(let i = 0; i + j < n; i++){       // поле — великий трикутник зі стороною n
      add(tseg(i, j, i+1, j, rows)); add(tseg(i, j, i, j+1, rows)); add(tseg(i+1, j, i, j+1, rows));
    }
    const start = new Set();
    p.tris.trim().split(/\s*,\s*|\s+(?=[ud])/).forEach(t => {
      const [k, i, j] = t.trim().split(/\s+/);
      triEdges(k, +i, +j, 1, rows).forEach(key => start.add(key));
    });
    return { places, start:[...start], n, rows };
  }
  function triangles(board, on){
    const list = [], n = board.n;
    for(let s = 1; s <= n; s++) for(let j = 0; j <= n - s; j++) for(let i = 0; i + j <= n - s; i++){
      const up = triEdges('u', i, j, s, board.rows);
      if(up.every(k => on.has(k))) list.push({ s, keys:up });
      if(i + j + 2 * s <= n){
        const dn = triEdges('d', i, j, s, board.rows);
        if(dn.every(k => on.has(k))) list.push({ s, keys:dn });
      }
    }
    return list;
  }

  /* ---------- Фігурки (тваринки): сітка квадратна (lat:'sq') або трикутна з вертикальними паличками (lat:'hex') ----------
     Малюнок — ланцюжки ходів від точки: «x y: R R D», через «;» — наступний ланцюжок.
     sq: R L U D — на 1 праворуч / ліворуч / вгору / вниз; точка (x, y).
     hex: U D — вертикально, NE SE NW SW — навскіс під 30°; точка (a, b) → x = a·√3/2, y = b/2 (a + b парне).
     Мета goal.flip: 'x' — фігурка дивиться в інший бік, 'y' — догори ногами, 'xy' — обернута на 180°;
     положення на полі не важить (порівняння з точністю до зсуву). */
  const MOVES = {
    sq:  { R:[1,0], L:[-1,0], U:[0,-1], D:[0,1] },
    hex: { U:[0,-2], D:[0,2], NE:[1,-1], SE:[1,1], NW:[-1,-1], SW:[-1,1] }
  };
  const latXY = (lat, a, b) => lat === 'hex' ? [a * R3, b / 2] : [a, b];
  function buildPic(p){
    const lat = p.lat || 'sq', M = MOVES[lat], startPts = [], startKeys = new Set();
    p.art.split(';').map(c => c.trim()).filter(Boolean).forEach(chain => {
      const [pt, path] = chain.split(':');
      let [a, b] = pt.trim().split(/\s+/).map(Number);
      startPts.push([a, b]);
      path.trim().split(/\s+/).filter(Boolean).forEach(d => {
        const [da, db] = M[d], [x1, y1] = latXY(lat, a, b);
        a += da; b += db; startPts.push([a, b]);
        const [x2, y2] = latXY(lat, a, b);
        startKeys.add(seg(x1, y1, x2, y2).key);
      });
    });
    // поле — прямокутник довкола малюнка з запасом pad (у кроках сітки) з усіх боків
    const pad = p.pad == null ? 1 : p.pad, padA = lat === 'hex' ? pad * 2 : pad, padB = lat === 'hex' ? pad * 2 : pad;
    const as = startPts.map(q => q[0]), bs = startPts.map(q => q[1]);
    const a0 = Math.min(...as) - padA - (p.extra || 0), a1 = Math.max(...as) + padA + (p.extra || 0), b0 = Math.min(...bs) - padB, b1 = Math.max(...bs) + padB;
    const inside = (a, b) => a >= a0 && a <= a1 && b >= b0 && b <= b1 && (lat !== 'hex' || (((a + b) % 2) + 2) % 2 === 0);
    const places = [], seen = new Set();
    for(let a = a0; a <= a1; a++) for(let b = b0; b <= b1; b++){
      if(!inside(a, b)) continue;
      for(const d in M){
        const [da, db] = M[d], a2 = a + da, b2 = b + db;
        if(!inside(a2, b2)) continue;
        const [x1, y1] = latXY(lat, a, b), [x2, y2] = latXY(lat, a2, b2), sg = seg(x1, y1, x2, y2);
        if(!seen.has(sg.key)){ seen.add(sg.key); places.push(sg); }
      }
    }
    const start = [...startKeys];
    const byKey = Object.fromEntries(places.map(pl => [pl.key, pl]));
    const fl = p.goal.flip, sx = fl.includes('x') ? -1 : 1, sy = fl.includes('y') ? -1 : 1;
    const target = shapeKey(start.map(k => { const q = byKey[k]; return [q.x1 * sx, q.y1 * sy, q.x2 * sx, q.y2 * sy]; }));
    return { places, start, byKey, target };
  }
  // форма без прив'язки до місця: зсуваємо так, щоб найменші x і y були 0
  function shapeKey(segs){
    let mx = Infinity, my = Infinity;
    for(const [x1, y1, x2, y2] of segs){ mx = Math.min(mx, x1, x2); my = Math.min(my, y1, y2); }
    return segs.map(([x1, y1, x2, y2]) => seg(x1 - mx, y1 - my, x2 - mx, y2 - my).key).sort().join('|');
  }

  /* ---------- Спільне ---------- */
  function build(p){
    const b = p.type === 'eq' ? buildEq(p) : p.type === 'rom' ? buildRom(p) : p.type === 'sq' ? buildSq(p) : p.type === 'pic' ? buildPic(p) : buildTri(p);
    b.type = p.type;
    const keys = new Set(b.places.map(pl => pl.key));
    b.start.forEach(k => { if(!keys.has(k)) throw new Error(`${p.id}: сірник поза полем ${k}`); });
    return b;
  }
  // Мета: eq — правильна рівність; sq/tri — рівно count фігур (size 1 — лише одиничні, any — будь-які),
  // і кожен сірник належить хоча б одній із них
  function solved(p, board, on){
    if(p.type === 'eq') return eqTrue(readEq(board, on));
    if(p.type === 'rom'){ const r = readRom(board, on); return !!r && eqTrue(r.dec); }
    if(p.type === 'pic') return shapeKey([...on].map(k => { const q = board.byKey[k]; return [q.x1, q.y1, q.x2, q.y2]; })) === board.target;
    const all = p.type === 'sq' ? squares(board, on) : triangles(board, on);
    const any = p.goal.size === 'any';
    const figs = any ? all : all.filter(f => f.s === 1);
    if(!any && figs.length !== all.length) return false;   // зайвий великий — «рівних» уже не вийшло
    if(figs.length !== p.goal.count) return false;
    const used = new Set(); figs.forEach(f => f.keys.forEach(k => used.add(k)));
    for(const k of on) if(!used.has(k)) return false;
    return true;
  }
  function figures(p, board, on){
    if(p.type === 'eq' || p.type === 'rom' || p.type === 'pic') return [];
    return p.type === 'sq' ? squares(board, on) : triangles(board, on);
  }

  const api = { build, solved, readEq, readRom, romValue, eqTrue, figures, DIG };
  if(typeof module !== 'undefined') module.exports = api; else root.MatchEngine = api;
})(this);
