/* Сірники — каталог головоломок.
   id — ключ прогресу (localStorage), не міняти; нові — дописувати в кінець розділу з новим id.
   type: 'eq' — рівність (eq — рядок); 'rom' — рівність римськими цифрами I, V, X (eq — рядок, pad — запасні колонки); 'sq' — квадрати (art — ASCII-малюнок, поле w × h, зсув ox/oy);
         'tri' — трикутники (n — сторона поля-трикутника, tris — «u i j» / «d i j»).
   mode: move — переклади, remove — прибери, add — додай; k — скільки сірників.
   goal: { count, size:'any' } — фігур (рівних, якщо size немає); lvl — складність 1–3 (= нейрончики).
   Кожне завдання перевірено перебором: розв'язок є рівно за n сірників і немає за менше. */
(function(root){
  const A = {
    g22:`
+-+-+
| | |
+-+-+
| | |
+-+-+`,
    g33:`
+-+-+-+
| | | |
+-+-+-+
| | | |
+-+-+-+
| | | |
+-+-+-+`,
    g23:`
+-+-+-+
| | | |
+-+-+-+
| | | |
+-+-+-+`,
    two:`
+-+-+
| | |
+-+-+`,
    row3:`
+-+-+-+
| | | |
+-+-+-+`,
    cross:`
  +-+
  | |
+-+-+-+
| | | |
+-+-+-+
  | |
  +-+`,
    t5:`
+-+-+-+
| | | |
+-+-+-+
  | |
  +-+
  | |
  +-+`,
    stair:`
+-+
| |
+-+-+
| | |
+-+-+-+
| | | |
+-+-+-+`,
    l4:`
+-+
| |
+-+
| |
+-+-+-+
| | | |
+-+-+-+`
  };
  const T = {
    trap3: 'u 0 0, u 1 0, d 0 0',
    row5:  'u 0 0, d 0 0, u 1 0, d 1 0, u 2 0',
    tri2:  'u 0 0, u 1 0, d 0 0, u 0 1',
    tri3:  'u 0 0, u 1 0, u 2 0, d 0 0, d 1 0, u 0 1, u 1 1, d 0 1, u 0 2',
    hex:   'u 0 1, u 1 0, d 0 0, d 1 0, d 0 1, u 1 1'
  };
  const eq = (id, s, n, lvl) => ({ id, type:'eq', eq:s, mode:'move', k:n, lvl });
  const rom = (id, s, n, lvl) => ({ id, type:'rom', eq:s, mode:'move', k:n, lvl });

  const SECTIONS = [
    { id:'eq1', title:'Рівності', sub:'Переклади 1 сірник', color:'#E2603A', items:[
      eq('e1', '6+4=4', 1, 1), eq('e2', '5+7=2', 1, 1), eq('e3', '2+3=4', 1, 1), eq('e4', '3+5=7', 1, 1),
      eq('e5', '4-1=2', 1, 1), eq('e6', '5-6=1', 1, 1), eq('e7', '6-1=6', 1, 1), eq('e8', '1+6=8', 1, 1),
      eq('e9', '0+8=0', 1, 1), eq('e10', '3-4=1', 1, 1), eq('e11', '5+1=8', 1, 1), eq('e12', '1-7=8', 1, 1)
    ]},
    { id:'eq2', title:'Великі числа', sub:'Двоцифрові числа, 1 сірник', color:'#C2410C', items:[
      eq('d1', '3+5=10', 1, 2), eq('d2', '0+4=10', 1, 2), eq('d3', '2+8=11', 1, 2), eq('d4', '16-1=9', 1, 2),
      eq('d5', '12-7=6', 1, 2), eq('d6', '11+8=9', 1, 2), eq('d7', '15+6=7', 1, 2), eq('d8', '13+4=3', 1, 2),
      eq('d9', '10+20=80', 1, 2), eq('d10', '11-22=93', 1, 2), eq('d11', '12-48=32', 1, 2)
    ]},
    { id:'eq3', title:'Подвійний хід', sub:'Переклади 2 сірники', color:'#9F1239', items:[
      eq('w1', '2+2=8', 2, 3), eq('w2', '3-6=1', 2, 3), eq('w3', '3+4=2', 2, 3), eq('w4', '2-4=7', 2, 3),
      eq('w5', '0+7=8', 2, 3), eq('w6', '1+3=8', 2, 3), eq('w7', '0+1=2', 2, 3), eq('w8', '2-3=2', 2, 3)
    ]},
    { id:'rom1', title:'Римські цифри', sub:'I — 1, V — 5, X — 10 · переклади 1 сірник', color:'#7C3AED', items:[
      rom('r1', 'III=II-I', 1, 2), rom('r2', 'I-III=II', 1, 2), rom('r3', 'IV=III-I', 1, 2), rom('r4', 'V-I=VI', 1, 2),
      rom('r5', 'V-IV=X', 1, 2), rom('r6', 'V+II=IV', 1, 2), rom('r7', 'VI-X=I', 1, 2), rom('r8', 'III+IV=IX', 1, 2),
      rom('r9', 'IV+VI=VIII', 1, 2), rom('r10', 'III+VII=V', 1, 2), rom('r11', 'VII+VI=II', 1, 2), rom('r12', 'VII-III=XI', 1, 2)
    ]},
    { id:'rom2', title:'Римський подвійний хід', sub:'Римські цифри, 2 сірники', color:'#5B21B6', items:[
      rom('q1', 'III+V=IX', 2, 3), rom('q2', 'I+IX=I', 2, 3), rom('q3', 'II+VII=II', 2, 3), rom('q4', 'III-II=VII', 2, 3),
      rom('q5', 'II+IX=II', 2, 3), rom('q6', 'I-IV=VII', 2, 3), rom('q7', 'III-V=VI', 2, 3), rom('q8', 'II+IV=VII', 2, 3)
    ]},
    { id:'sq', title:'Квадрати', sub:'Кожен сірник — сторона квадрата', color:'#1D6FB8', items:[
      { id:'s1',  type:'sq', art:A.g22,   mode:'remove', k:1, goal:{count:3, size:'any'}, lvl:1 },
      { id:'s2',  type:'sq', art:A.two,   w:3, h:2, mode:'add', k:3, goal:{count:3}, lvl:1 },
      { id:'s3',  type:'sq', art:A.t5,    mode:'remove', k:1, goal:{count:4}, lvl:1 },
      { id:'s4',  type:'sq', art:A.stair, mode:'remove', k:1, goal:{count:5}, lvl:1 },
      { id:'s5',  type:'sq', art:A.g22,   mode:'remove', k:2, goal:{count:2, size:'any'}, lvl:2 },
      { id:'s6',  type:'sq', art:A.row3,  w:3, h:2, mode:'add', k:3, goal:{count:4}, lvl:2 },
      { id:'s7',  type:'sq', art:A.cross, mode:'remove', k:3, goal:{count:4}, lvl:2 },
      { id:'s8',  type:'sq', art:A.l4,    w:3, h:3, mode:'move', k:2, goal:{count:4}, lvl:2 },
      { id:'s9',  type:'sq', art:A.stair, mode:'move', k:2, goal:{count:5}, lvl:2 },
      { id:'s10', type:'sq', art:A.g22,   mode:'remove', k:4, goal:{count:2}, lvl:2 },
      { id:'s11', type:'sq', art:A.g22,   w:3, h:3, mode:'move', k:3, goal:{count:3}, lvl:3 },
      { id:'s12', type:'sq', art:A.cross, w:4, h:4, mode:'move', k:3, goal:{count:4}, lvl:3 },
      { id:'s13', type:'sq', art:A.t5,    mode:'move', k:3, goal:{count:4}, lvl:3 },
      { id:'s14', type:'sq', art:A.g33,   mode:'remove', k:4, goal:{count:5}, lvl:3 },
      { id:'s15', type:'sq', art:A.g23,   mode:'remove', k:5, goal:{count:3}, lvl:3 },
      { id:'s16', type:'sq', art:A.g33,   mode:'remove', k:8, goal:{count:2, size:'any'}, lvl:3 }
    ]},
    { id:'tri', title:'Трикутники', sub:'Кожен сірник — сторона трикутника', color:'#0E7C7A', items:[
      { id:'t1',  type:'tri', n:3, tris:T.trap3, mode:'remove', k:1, goal:{count:2}, lvl:1 },
      { id:'t2',  type:'tri', n:3, tris:T.trap3, mode:'add',    k:2, goal:{count:4}, lvl:1 },
      { id:'t3',  type:'tri', n:3, tris:T.row5,  mode:'remove', k:1, goal:{count:4}, lvl:1 },
      { id:'t4',  type:'tri', n:3, tris:T.hex,   mode:'remove', k:1, goal:{count:5}, lvl:1 },
      { id:'t5',  type:'tri', n:3, tris:T.tri2,  mode:'remove', k:2, goal:{count:3}, lvl:2 },
      { id:'t6',  type:'tri', n:3, tris:T.row5,  mode:'move',   k:2, goal:{count:4}, lvl:2 },
      { id:'t7',  type:'tri', n:3, tris:T.hex,   mode:'remove', k:3, goal:{count:3}, lvl:2 },
      { id:'t8',  type:'tri', n:3, tris:T.tri3,  mode:'remove', k:3, goal:{count:6}, lvl:2 },
      { id:'t9',  type:'tri', n:3, tris:T.row5,  mode:'add',    k:3, goal:{count:6}, lvl:2 },
      { id:'t10', type:'tri', n:3, tris:T.tri2,  mode:'move',   k:2, goal:{count:3}, lvl:3 },
      { id:'t11', type:'tri', n:3, tris:T.hex,   mode:'move',   k:4, goal:{count:4}, lvl:3 },
      { id:'t12', type:'tri', n:4, tris:T.hex,   mode:'move',   k:4, goal:{count:3, size:'any'}, lvl:3 }
    ]}
  ];
  const api = { SECTIONS };
  if(typeof module !== 'undefined') module.exports = api; else Object.assign(root, api);
})(this);
