/* Етикетки сірникових коробок для головного екрана гри «Сірники».
   Власні малюнки в дусі українських етикеток: друк 2–3 фарбами на кремовому папері; дитячі, без зброї.
   Кожна етикетка — SVG 150 × 104 (пропорції верхньої кришки коробки): MATCH_ART[малюнок](підпис).
   Яка коробка з яким малюнком — поле art розділу в data.js. Зараз не використовуються (запас):
   konyk, kubyky, vedmedyk, glechyk, sonyashnyk, kalyna, bandura, leleka. */
(function(){
  const INK = '#2A1E16', PAPER = '#F6ECD4', RED = '#C8372D', BLUE = '#2B56A0', OCHRE = '#E0A526', GREEN = '#2E7A4A', SKIN = '#F1CDA2';
  const DISPLAY = "font-family:Oswald,'Baloo 2',sans-serif; font-weight:700";

  // назва на смужці: коротка — розріджена, довга — стиснута до ширини смужки
  function titleText(t, ink){
    const n = [...t].length, fs = Math.min(13.5, 190 / n), ls = n > 12 ? 1 : 2.6;
    const fit = n > 12 ? ' textLength="124" lengthAdjust="spacingAndGlyphs"' : '';
    return `<text x="75" y="${88.2 + fs * .35}" text-anchor="middle"${fit} style="${DISPLAY}; font-size:${fs.toFixed(1)}px; letter-spacing:${ls}px" fill="${ink}">${t}</text>`;
  }
  const mk = (bg, frame, art, opt) => title => label(bg, frame, art, title, opt);

  // тло, подвійна рамка, «СІРНИКИ» вгорі й назва на смужці внизу
  function label(bg, frame, art, title, opt = {}){
    const band = opt.band || PAPER, ink = opt.titleInk || bg;
    return `<svg viewBox="0 0 150 104" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="150" height="104" fill="${bg}"/>
      <rect x="4.5" y="4.5" width="141" height="95" fill="none" stroke="${frame}" stroke-width="1.6"/>
      <rect x="7.5" y="7.5" width="135" height="89" fill="none" stroke="${frame}" stroke-width=".6"/>
      ${art}
      <rect x="7.5" y="80" width="135" height="16.5" fill="${band}"/>
      ${titleText(title.toUpperCase(), ink)}
      <text x="75" y="17" text-anchor="middle" style="${DISPLAY}; font-size:6.4px; letter-spacing:2.2px" fill="${opt.small || frame}">СІРНИКИ</text>
    </svg>`;
  }

  // Козак за народною картиною «Козак Мамай»: сидить по-турецьки й грає на кобзі; оселедець, довгі вуса,
  // біла сорочка з червоною стрічкою, вохристий жупан, сині шаровари, червоні чоботи; збоку сонечко (без зброї)
  const kozak = mk(RED, PAPER, `
    <circle cx="36" cy="34" r="6.5" fill="${OCHRE}" stroke="${INK}" stroke-width="1.2"/>
    ${Array.from({length:8}, (_, k) => { const a = k * Math.PI / 4; return `<path d="M${(36 + 9 * Math.cos(a)).toFixed(1)} ${(34 + 9 * Math.sin(a)).toFixed(1)} L${(36 + 12 * Math.cos(a)).toFixed(1)} ${(34 + 12 * Math.sin(a)).toFixed(1)}" stroke="${OCHRE}" stroke-width="1.8" stroke-linecap="round"/>`; }).join('')}
    <path d="M30 60 q3 -6 6 0 q3 -6 6 0" fill="none" stroke="${PAPER}" stroke-width="1.3" opacity=".8"/>
    <path d="M48 79.5 C48 68 60 62.5 75 62.5 C90 62.5 102 68 102 79.5 Z" fill="${BLUE}" stroke="${INK}" stroke-width="1.6"/>
    <path d="M60 70 Q75 77 90 70" fill="none" stroke="${INK}" stroke-width="1"/>
    <path d="M63 72.5 L80 75 Q87 76 85.5 79.5 L63 79.5 Z" fill="#E4573F" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M87 72.5 L70 75 Q63 76 64.5 79.5 L87 79.5 Z" fill="#E4573F" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M58 66 C58 51.5 62 45 75 44 C88 45 92 51.5 92 66 Z" fill="${OCHRE}" stroke="${INK}" stroke-width="1.6"/>
    <path d="M70 44.6 L80 44.6 L79 66 L71 66 Z" fill="${PAPER}" stroke="${INK}" stroke-width="1"/>
    <path d="M69.6 45 L71 66 M80.4 45 L79 66" stroke="${INK}" stroke-width="2.4"/>
    <path d="M75 46.5 l-2.6 6.5 M75 46.5 l2.6 6.5" stroke="${RED}" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M61.5 49 Q57.5 59 68 62" fill="none" stroke="${INK}" stroke-width="7.4" stroke-linecap="round"/>
    <path d="M61.5 49 Q57.5 59 68 62" fill="none" stroke="${OCHRE}" stroke-width="5" stroke-linecap="round"/>
    <path d="M80 59 L105.5 37.5" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/>
    <path d="M80 59 L105.5 37.5" stroke="#B9783A" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="107" cy="36" r="2.8" fill="#B9783A" stroke="${INK}" stroke-width="1.2"/>
    <circle cx="78" cy="61" r="9.5" fill="#D9A45A" stroke="${INK}" stroke-width="1.5"/>
    <circle cx="76.5" cy="62.5" r="2.4" fill="${INK}"/>
    <path d="M73 66 L101 42 M75 67 L102.5 43.5" stroke="${PAPER}" stroke-width=".5"/>
    <path d="M88.5 49 Q93 55 97.5 46.5" fill="none" stroke="${INK}" stroke-width="7.4" stroke-linecap="round"/>
    <path d="M88.5 49 Q93 55 97.5 46.5" fill="none" stroke="${OCHRE}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="69.5" cy="61.5" r="2.7" fill="${SKIN}" stroke="${INK}" stroke-width="1.1"/>
    <circle cx="98.5" cy="45.5" r="2.7" fill="${SKIN}" stroke="${INK}" stroke-width="1.1"/>
    <rect x="72" y="38.5" width="6" height="6.5" fill="${SKIN}" stroke="${INK}" stroke-width="1.1"/>
    <ellipse cx="67" cy="32" rx="1.7" ry="2.5" fill="${SKIN}" stroke="${INK}" stroke-width="1.1"/>
    <ellipse cx="83" cy="32" rx="1.7" ry="2.5" fill="${SKIN}" stroke="${INK}" stroke-width="1.1"/>
    <ellipse cx="75" cy="31.5" rx="8" ry="9.5" fill="${SKIN}" stroke="${INK}" stroke-width="1.5"/>
    <circle cx="70.6" cy="34.4" r="1.6" fill="#E8857A" opacity=".75"/><circle cx="79.4" cy="34.4" r="1.6" fill="#E8857A" opacity=".75"/>
    <path d="M75.5 22.6 C72 19.4 66 19.8 63.6 24.6 C61.6 28.8 63.4 33 62.6 37.6 C62 41 60.6 43 59.2 44.6" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><path d="M75.5 22.6 q-2.6 .6 -4 2.4" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <path d="M70.6 28.2 q1.8 -1.2 3.4 0 M76 28.2 q1.6 -1.2 3.4 0" fill="none" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/>
    <circle cx="72.2" cy="30.8" r="1" fill="${INK}"/><circle cx="77.8" cy="30.8" r="1" fill="${INK}"/>
    <path d="M73.2 38.6 q1.8 1.4 3.6 0" fill="none" stroke="${INK}" stroke-width=".9" stroke-linecap="round"/>
    <path d="M75 35 C71 34 66.5 35.2 61.5 39.2 C66 37.6 70.5 37.2 75 37 C79.5 37.2 84 37.6 88.5 39.2 C83.5 35.2 79 34 75 35 Z" fill="${INK}"/>
  `);

  // Бандура
  const strings = Array.from({length:9}, (_, i) => `<path d="M${66 + i * 2.4} ${30 + Math.abs(i - 4) * 1.2} L${70 + i * 1.3} 72" stroke="${PAPER}" stroke-width=".55"/>`).join('');
  const bandura = mk(GREEN, PAPER, `<g transform="translate(0 4)">
    <path d="M75 72 C54 72 50 54 56 40 C60 31 66 27 70 26 L70 22 L80 22 L80 26 C88 27 96 34 96 48 C96 62 90 72 75 72 Z" fill="#C88A3E" stroke="${INK}" stroke-width="1.8"/>
    <path d="M70 24 L71.5 19 L78.5 19 L80 24" fill="#8C5A26" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="80" cy="48" r="5" fill="${INK}"/>
    ${strings}
    <path d="M58 62 q4 -2 8 0 q4 2 8 0" fill="none" stroke="${RED}" stroke-width="1.6"/>
    <path d="M30 36 l4 8 l-8 -3 Z M120 36 l-4 8 l8 -3 Z" fill="${OCHRE}"/>
    <circle cx="28" cy="60" r="3" fill="${RED}"/><circle cx="122" cy="60" r="3" fill="${RED}"/>
  </g>`, { titleInk: GREEN });

  // Соняшник
  const petals = Array.from({length:16}, (_, i) => `<ellipse cx="75" cy="25.5" rx="4" ry="10" fill="${OCHRE}" stroke="${INK}" stroke-width="1" transform="rotate(${i * 22.5} 75 42)"/>`).join('');
  const seeds = Array.from({length:12}, (_, i) => { const a = i * 2.4, r = 2 + i * .55; return `<circle cx="${(75 + r * Math.cos(a)).toFixed(1)}" cy="${(42 + r * Math.sin(a)).toFixed(1)}" r=".9" fill="${OCHRE}"/>`; }).join('');
  const sonyashnyk = mk(BLUE, PAPER, `
    <path d="M75 52 Q73 66 76 80" stroke="${GREEN}" stroke-width="3.4" fill="none"/>
    <path d="M75 66 C86 58 98 62 100 66 C92 72 82 70 75 66 Z" fill="${GREEN}" stroke="${INK}" stroke-width="1.2"/>
    ${petals}
    <circle cx="75" cy="42" r="10" fill="#6B3A1E" stroke="${INK}" stroke-width="1.4"/>${seeds}
  `, { titleInk: BLUE });

  // Калина
  const berry = (x, y) => `<circle cx="${x}" cy="${y}" r="5" fill="${RED}" stroke="${INK}" stroke-width="1.3"/><circle cx="${x - 1.6}" cy="${y - 1.6}" r="1.3" fill="${PAPER}" opacity=".8"/>`;
  const leaf = (x, y, r) => `<path d="M0 0 C6 -10 16 -10 22 -4 C18 -2 20 4 14 6 C10 4 6 6 0 0 Z" fill="${GREEN}" stroke="${INK}" stroke-width="1.2" transform="translate(${x} ${y}) rotate(${r})"/>`;
  const kalyna = mk(PAPER, RED, `<g transform="translate(0 5)">
    <path d="M75 22 Q72 34 66 42 M75 22 Q78 34 86 44 M75 22 L76 40" fill="none" stroke="${INK}" stroke-width="1.4"/>
    ${leaf(77, 26, -20)}${leaf(72, 30, 200)}
    ${[[62,46],[70,44],[78,44],[86,48],[66,54],[74,52],[82,55],[70,62],[78,61],[90,57],[60,55]].map(p => berry(...p)).join('')}
  </g>`, { band: RED, titleInk: PAPER });

  // Лелека на гнізді
  const leleka = mk('#1B86B8', PAPER, `
    <circle cx="110" cy="30" r="9" fill="${OCHRE}"/>
    <path d="M48 76 Q75 66 102 76 Z" fill="#8C5A26" stroke="${INK}" stroke-width="1.4"/>
    <path d="M52 74 l8 -6 M62 72 l10 -5 M78 70 l10 5 M90 71 l8 4" stroke="${INK}" stroke-width="1"/>
    <path d="M73 70 L75 58 M79 70 L78 58" stroke="${RED}" stroke-width="1.8"/>
    <path d="M62 50 C64 40 80 38 88 44 C92 48 90 58 80 59 C72 60 64 56 62 50 Z" fill="${PAPER}" stroke="${INK}" stroke-width="1.6"/>
    <path d="M66 49 C72 46 82 50 88 52 C84 58 74 58 68 55 Z" fill="${INK}"/>
    <path d="M84 45 C86 36 84 28 80 24" fill="none" stroke="${PAPER}" stroke-width="4.4" stroke-linecap="round"/>
    <circle cx="80" cy="24" r="4.6" fill="${PAPER}" stroke="${INK}" stroke-width="1.4"/>
    <circle cx="81" cy="23" r=".9" fill="${INK}"/>
    <path d="M77 25 L60 30 L77 27 Z" fill="${RED}" stroke="${INK}" stroke-width=".8"/>
  `, { titleInk: '#1B86B8' });

  // Писанка
  const pysanka = mk('#7B2D5E', PAPER, `
    <defs><clipPath id="pys-clip"><ellipse cx="75" cy="47" rx="17" ry="22.5"/></clipPath></defs>
    <path d="M38 36 l3 -6 l3 6 l-3 6 Z M106 36 l3 -6 l3 6 l-3 6 Z" fill="${OCHRE}"/>
    <circle cx="41" cy="58" r="2.6" fill="${PAPER}"/><circle cx="109" cy="58" r="2.6" fill="${PAPER}"/>
    <g clip-path="url(#pys-clip)">
      <rect x="55" y="20" width="40" height="60" fill="${RED}"/>
      <rect x="55" y="41" width="40" height="12" fill="${INK}"/>
      <path d="M56 50 l4 -6 l4 6 l4 -6 l4 6 l4 -6 l4 6 l4 -6 l4 6 l4 -6 l4 6" fill="none" stroke="${OCHRE}" stroke-width="1.6"/>
      <path d="M55 38 H95 M55 56 H95" stroke="${PAPER}" stroke-width="1.2"/>
      <path d="M75 26 l3.5 5 l-3.5 5 l-3.5 -5 Z M75 59 l3.5 5 l-3.5 5 l-3.5 -5 Z" fill="${OCHRE}" stroke="${INK}" stroke-width=".8"/>
      <circle cx="65" cy="32" r="1.4" fill="${PAPER}"/><circle cx="85" cy="32" r="1.4" fill="${PAPER}"/><circle cx="65" cy="63" r="1.4" fill="${PAPER}"/><circle cx="85" cy="63" r="1.4" fill="${PAPER}"/>
    </g>
    <ellipse cx="75" cy="47" rx="17" ry="22.5" fill="none" stroke="${INK}" stroke-width="1.8"/>
  `, { titleInk: '#7B2D5E' });

  // Римські цифри: I V X, складені із сірників, з лавровими гілочками з боків
  const stick = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <path d="M${x1} ${y1} L${x2} ${y2}" stroke="#ECC584" stroke-width="3.6" stroke-linecap="round"/>
    <circle cx="${x1}" cy="${y1}" r="3.6" fill="${RED}" stroke="${INK}" stroke-width="1.3"/>`;
  const laurel = flip => `<g transform="${flip ? 'translate(150 0) scale(-1 1)' : ''}">
    <path d="M26 74 Q18 52 26 30" fill="none" stroke="${GREEN}" stroke-width="1.6"/>
    ${[[24,68,-30],[21,58,-10],[21,48,10],[23,38,30]].map(([x, y, r]) => `<ellipse cx="${x - 4}" cy="${y}" rx="2.4" ry="5" fill="${GREEN}" stroke="${INK}" stroke-width=".8" transform="rotate(${r - 40} ${x - 4} ${y})"/><ellipse cx="${x + 4}" cy="${y - 3}" rx="2.4" ry="5" fill="${GREEN}" stroke="${INK}" stroke-width=".8" transform="rotate(${r + 40} ${x + 4} ${y - 3})"/>`).join('')}
  </g>`;
  const romanArt = mk(OCHRE, INK, `
    ${laurel(false)}${laurel(true)}
    ${stick(42, 30, 42, 72)}
    ${stick(54, 30, 64, 72)}${stick(74, 30, 64, 72)}
    ${stick(89, 30, 109, 72)}${stick(109, 30, 89, 72)}
  `, { titleInk: INK, small: INK });

  // Півник у дусі петриківського розпису: хвіст з трьох пір'їн, гребінець, сережки
  const pivnyk = mk('#17766E', PAPER, `
    <path d="M67 58 C53 57 46 45 51 31 C56 42 62 48 71 50 Z" fill="${RED}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M66 61 C51 63 41 53 42 40 C48 51 57 55 68 55 Z" fill="${OCHRE}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M67 64 C55 70 44 67 39 58 C49 62 58 62 69 60 Z" fill="${BLUE}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M77 68 L75 77 M83 68 L84 77 M71 77.5 h8 M80 77.5 h8" stroke="${OCHRE}" stroke-width="2" stroke-linecap="round"/>
    <path d="M64 60 C64 50 72 46 82 47 C84 40 84 36 88 33 C94 31 97 36 95 41 C93 46 94 52 92 58 C89 67 80 71 73 70 C67 69 64 65 64 60 Z" fill="${PAPER}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M70 56 C74 52 82 52 86 57 C82 64 74 64 70 56 Z" fill="${OCHRE}" stroke="${INK}" stroke-width="1.1"/>
    <path d="M74 57 q4 3 8 0" fill="none" stroke="${RED}" stroke-width="1.1"/>
    <circle cx="87.5" cy="29.6" r="2.4" fill="${RED}" stroke="${INK}" stroke-width=".9"/><circle cx="91" cy="28.4" r="2.6" fill="${RED}" stroke="${INK}" stroke-width=".9"/><circle cx="94.4" cy="30.2" r="2.3" fill="${RED}" stroke="${INK}" stroke-width=".9"/>
    <path d="M95.4 36 L101.5 38 L95.4 40 Z" fill="${OCHRE}" stroke="${INK}" stroke-width=".9" stroke-linejoin="round"/>
    <path d="M94 41 q1.6 4.6 -1 5.4 q-2.2 -1.4 -.4 -5.4 Z" fill="${RED}" stroke="${INK}" stroke-width=".8"/>
    <circle cx="91.4" cy="35.6" r="1.2" fill="${INK}"/>
    <circle cx="108" cy="58" r="2" fill="${OCHRE}"/><circle cx="114" cy="52" r="1.4" fill="${PAPER}"/><circle cx="112" cy="64" r="1.4" fill="${RED}"/>
  `, { titleInk: '#17766E' });

  // Глечик з петриківською квіткою
  const glechyk = mk('#3A3F7A', PAPER, `
    <path d="M86 35 C97 33 99 45 90 51" fill="none" stroke="${INK}" stroke-width="4.6" stroke-linecap="round"/>
    <path d="M86 35 C97 33 99 45 90 51" fill="none" stroke="#C8743A" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M68.5 25 L81.5 25 L80.6 31.5 C91 37 95 47 91.5 59 C88.6 68.5 82 74 75 74 C68 74 61.4 68.5 58.5 59 C55 47 59 37 69.4 31.5 Z" fill="#C8743A" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <ellipse cx="75" cy="25" rx="8.4" ry="2.2" fill="#9A5226" stroke="${INK}" stroke-width="1.3"/>
    <path d="M60 46 Q75 42 90 46" fill="none" stroke="${OCHRE}" stroke-width="2.2"/>
    ${Array.from({length:6}, (_, i) => { const a = i * 60 * Math.PI / 180; return `<ellipse cx="${(75 + 4.6 * Math.cos(a)).toFixed(1)}" cy="${(57 + 4.6 * Math.sin(a)).toFixed(1)}" rx="3" ry="2" fill="${RED}" stroke="${INK}" stroke-width=".7" transform="rotate(${i * 60} ${(75 + 4.6 * Math.cos(a)).toFixed(1)} ${(57 + 4.6 * Math.sin(a)).toFixed(1)})"/>`; }).join('')}
    <circle cx="75" cy="57" r="2.4" fill="${OCHRE}" stroke="${INK}" stroke-width=".7"/>
    <path d="M66 62 q-4 -2 -5 -6 q4 1 5 6 Z M84 62 q4 -2 5 -6 q-4 1 -5 6 Z" fill="#3E9A4A" stroke="${INK}" stroke-width=".6"/>
    <circle cx="64" cy="51" r="1" fill="${PAPER}"/><circle cx="86" cy="51" r="1" fill="${PAPER}"/><circle cx="75" cy="66.5" r="1" fill="${PAPER}"/>
    <path d="M46 70 q4 -10 0 -18 M104 70 q-4 -10 0 -18" fill="none" stroke="${OCHRE}" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="46" cy="50" r="2.6" fill="${RED}"/><circle cx="104" cy="50" r="2.6" fill="${RED}"/>
  `, { titleInk: '#3A3F7A' });

  // Рибка в дусі петриківського розпису: луска дужками, червоні плавці й хвіст, бульбашки й хвилі
  const rybka = mk('#3A3F7A', PAPER, `
    <path d="M38 74 q5 -4 10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0" fill="none" stroke="${PAPER}" stroke-width="1.3" opacity=".7"/>
    <path d="M66 37 Q75 25 86 36 Z" fill="${RED}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M70 62 Q76 71 84 62 Z" fill="${RED}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M95 50 L113 36 Q107 50 113 64 Z" fill="${RED}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M100 50 L109 43 M100 50 L109 57" stroke="${OCHRE}" stroke-width="1.2"/>
    <path d="M44 50 C54 33 84 31 98 50 C84 67 54 67 44 50 Z" fill="${OCHRE}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M62 38 Q58 50 62 62" fill="none" stroke="${INK}" stroke-width="1.2"/>
    ${[[70,42],[70,50],[70,58],[78,46],[78,54],[86,50]].map(([x, y]) => `<path d="M${x} ${y - 4} q4 4 0 8" fill="none" stroke="${RED}" stroke-width="1.5" stroke-linecap="round"/>`).join('')}
    <circle cx="54" cy="47" r="3.4" fill="${PAPER}" stroke="${INK}" stroke-width="1.1"/><circle cx="53.4" cy="47" r="1.6" fill="${INK}"/>
    <path d="M45.5 52.5 q3 1.4 5 -.4" fill="none" stroke="${INK}" stroke-width="1" stroke-linecap="round"/>
    <circle cx="36" cy="42" r="2.6" fill="none" stroke="${PAPER}" stroke-width="1.1"/><circle cx="31" cy="34" r="1.8" fill="none" stroke="${PAPER}" stroke-width="1.1"/><circle cx="35" cy="27" r="1.2" fill="none" stroke="${PAPER}" stroke-width="1"/>
  `, { titleInk: '#3A3F7A' });

  // Новорічна ялинка з кульками й зіркою
  const ball = (x, y, c) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${c}" stroke="${INK}" stroke-width=".8"/><circle cx="${x - .8}" cy="${y - .8}" r=".7" fill="#fff" opacity=".8"/>`;
  const yalynka = mk('#2E7A4A', PAPER, `
    ${[[30,30],[40,60],[118,28],[112,56],[24,48],[126,44],[50,24],[100,22]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="${PAPER}"/>`).join('')}
    <g transform="translate(75 79) scale(.86) translate(-75 -79)">
    <rect x="71.5" y="69" width="7" height="10" fill="#8C5A26" stroke="${INK}" stroke-width="1.2"/>
    <path d="M75 46 L96 71 L54 71 Z" fill="#1F5E36" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M75 35 L91 56 L59 56 Z" fill="#2F8A4E" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M75 24 L86 41 L64 41 Z" fill="#3FA25E" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M63 50 Q75 55 87 49 M58 65 Q75 70 92 63" fill="none" stroke="${OCHRE}" stroke-width="1.3"/>
    ${ball(70, 38, RED)}${ball(81, 37, BLUE)}${ball(66, 51, OCHRE)}${ball(84, 53, RED)}${ball(62, 66, BLUE)}${ball(75, 61, PAPER)}${ball(89, 67, OCHRE)}
    <path d="M75 15.5 l2.2 4.6 l5 .6 l-3.7 3.4 l1 5 l-4.5 -2.5 l-4.5 2.5 l1 -5 l-3.7 -3.4 l5 -.6 Z" fill="${OCHRE}" stroke="${INK}" stroke-width="1"/>
    </g>
    <rect x="96" y="70" width="11" height="9" fill="${RED}" stroke="${INK}" stroke-width="1.1"/><path d="M101.5 70 v9 M96 74.5 h11" stroke="${OCHRE}" stroke-width="1.4"/>
    <rect x="43" y="72" width="9" height="7" fill="${BLUE}" stroke="${INK}" stroke-width="1.1"/><path d="M47.5 72 v7" stroke="${PAPER}" stroke-width="1.3"/>
  `, { titleInk: '#2E7A4A' });

  // Іграшкові кубики з літерами й м'ячик
  const cube = (x, y, c, t) => `<rect x="${x}" y="${y}" width="20" height="20" rx="2" fill="${c}" stroke="${INK}" stroke-width="1.5"/>
    <rect x="${x + 3}" y="${y + 3}" width="14" height="14" rx="1.5" fill="none" stroke="${PAPER}" stroke-width="1" opacity=".8"/>
    <text x="${x + 10}" y="${y + 15}" text-anchor="middle" style="${DISPLAY}; font-size:12px" fill="${PAPER}">${t}</text>`;
  const kubyky = mk('#1B86B8', PAPER, `
    ${cube(54, 58, RED, 'А')}${cube(76, 58, GREEN, 'Б')}${cube(65, 37, OCHRE, 'В')}
    <circle cx="107" cy="70" r="8.6" fill="${PAPER}" stroke="${INK}" stroke-width="1.4"/>
    <path d="M98.6 68 Q107 64 115.4 68 M99 74 Q107 78 115 74" fill="none" stroke="${RED}" stroke-width="2.2"/>
    <path d="M100 70 Q107 66.4 114 70" fill="none" stroke="${BLUE}" stroke-width="2"/>
    <path d="M38 52 l3 -6 l3 6 l-3 6 Z M110 34 l2.4 -5 l2.4 5 l-2.4 5 Z" fill="${OCHRE}"/>
    <circle cx="40" cy="70" r="2" fill="${PAPER}"/><circle cx="46" cy="36" r="1.6" fill="${PAPER}"/>
  `, { titleInk: '#1B86B8' });

  // Ведмедик-іграшка з бантиком
  const BEAR = '#A8692F', BEAR2 = '#E6B77A';
  const vedmedyk = mk('#D2691E', PAPER, `
    <ellipse cx="63" cy="73" rx="7" ry="5.4" fill="${BEAR}" stroke="${INK}" stroke-width="1.4"/><ellipse cx="87" cy="73" rx="7" ry="5.4" fill="${BEAR}" stroke="${INK}" stroke-width="1.4"/>
    <ellipse cx="63" cy="73.6" rx="3.6" ry="3" fill="${BEAR2}"/><ellipse cx="87" cy="73.6" rx="3.6" ry="3" fill="${BEAR2}"/>
    <ellipse cx="75" cy="62" rx="13" ry="13" fill="${BEAR}" stroke="${INK}" stroke-width="1.5"/>
    <ellipse cx="75" cy="64" rx="7.5" ry="8" fill="${BEAR2}"/>
    <ellipse cx="60" cy="58" rx="4.6" ry="7" fill="${BEAR}" stroke="${INK}" stroke-width="1.4" transform="rotate(25 60 58)"/>
    <ellipse cx="90" cy="58" rx="4.6" ry="7" fill="${BEAR}" stroke="${INK}" stroke-width="1.4" transform="rotate(-25 90 58)"/>
    <circle cx="63.5" cy="26" r="5" fill="${BEAR}" stroke="${INK}" stroke-width="1.4"/><circle cx="86.5" cy="26" r="5" fill="${BEAR}" stroke="${INK}" stroke-width="1.4"/>
    <circle cx="63.5" cy="26" r="2.4" fill="${BEAR2}"/><circle cx="86.5" cy="26" r="2.4" fill="${BEAR2}"/>
    <circle cx="75" cy="36" r="12" fill="${BEAR}" stroke="${INK}" stroke-width="1.5"/>
    <ellipse cx="75" cy="40.5" rx="6" ry="4.6" fill="${BEAR2}" stroke="${INK}" stroke-width="1"/>
    <ellipse cx="75" cy="38.6" rx="2.2" ry="1.6" fill="${INK}"/>
    <path d="M75 40 v2 M72.6 43 q2.4 1.8 4.8 0" fill="none" stroke="${INK}" stroke-width="1" stroke-linecap="round"/>
    <circle cx="70" cy="33" r="1.5" fill="${INK}"/><circle cx="80" cy="33" r="1.5" fill="${INK}"/>
    <circle cx="68" cy="38" r="1.6" fill="#E8857A" opacity=".7"/><circle cx="82" cy="38" r="1.6" fill="#E8857A" opacity=".7"/>
    <path d="M75 49 L67 45 L67 53 Z M75 49 L83 45 L83 53 Z" fill="${BLUE}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>
    <circle cx="75" cy="49" r="2" fill="${BLUE}" stroke="${INK}" stroke-width="1"/>
    <path d="M36 40 q3 -5 6 0 q-3 4 -6 0 Z M110 30 q3 -5 6 0 q-3 4 -6 0 Z M114 62 q3 -5 6 0 q-3 4 -6 0 Z" fill="${PAPER}" opacity=".85"/>
  `, { titleInk: '#D2691E' });

  // Петриківський букет на темному тлі: червона квітка, жовті бутони, листя-«зернятка»
  const leafP = (x, y, r, c) => `<path d="M0 0 C3 -5 9 -6 13 -4 C10 0 5 2 0 0 Z" fill="${c}" transform="translate(${x} ${y}) rotate(${r})"/>`;
  const petal = (cx, cy, a, c) => `<path d="M0 0 C-4 -6 -3 -13 0 -15 C3 -13 4 -6 0 0 Z" fill="${c}" stroke="${INK}" stroke-width=".6" transform="translate(${cx} ${cy}) rotate(${a})"/>`;
  const bud = (x, y, c) => `<circle cx="${x}" cy="${y}" r="5" fill="${c}"/><path d="M${x - 3} ${y} q3 -5 6 0" fill="none" stroke="${PAPER}" stroke-width="1"/><circle cx="${x}" cy="${y + .6}" r="1.2" fill="${RED}"/>`;
  const petrykivka = mk('#2A2420', PAPER, `
    <path d="M75 76 Q74 62 75 50 M75 70 Q62 60 54 46 M75 70 Q88 60 96 46 M75 66 Q60 66 44 62 M75 66 Q90 66 106 62" fill="none" stroke="#3E9A4A" stroke-width="1.4"/>
    ${leafP(60, 62, -150, '#3E9A4A')}${leafP(90, 62, -30, '#3E9A4A')}${leafP(66, 70, 160, '#7BC05A')}${leafP(84, 70, 20, '#7BC05A')}${leafP(50, 56, -120, '#7BC05A')}${leafP(100, 56, -60, '#7BC05A')}
    ${bud(54, 44, OCHRE)}${bud(96, 44, OCHRE)}${bud(43, 60, '#E4573F')}${bud(107, 60, '#E4573F')}
    ${[-60, -30, 0, 30, 60].map(a => petal(75, 48, a, RED)).join('')}
    ${[-45, -15, 15, 45].map(a => `<path d="M0 0 C-2 -4 -1.6 -8 0 -9 C1.6 -8 2 -4 0 0 Z" fill="${OCHRE}" transform="translate(75 48) rotate(${a})"/>`).join('')}
    <circle cx="75" cy="48" r="4.6" fill="${OCHRE}" stroke="${INK}" stroke-width=".8"/>
    ${[[72,46],[75,45],[78,46.5],[74,49.5],[77,49.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".8" fill="${RED}"/>`).join('')}
    ${[[36,30],[114,30],[40,76],[110,76]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="${OCHRE}"/><circle cx="${x + 4}" cy="${y + 1}" r="1" fill="${OCHRE}"/><circle cx="${x - 4}" cy="${y + 1}" r="1" fill="${OCHRE}"/>`).join('')}
  `, { titleInk: '#2A2420', small: OCHRE });

  // Хатка-мазанка з квадратними віконцями, солом'яним дахом, комином і мальвами
  const win = x => `<rect x="${x}" y="55" width="11" height="11" fill="#9FD3F0" stroke="${BLUE}" stroke-width="1.8"/><path d="M${x + 5.5} 55 v11 M${x} 60.5 h11" stroke="${BLUE}" stroke-width="1.2"/>
    <rect x="${x - 1.5}" y="66" width="14" height="2.4" fill="${RED}" stroke="${INK}" stroke-width=".7"/>`;
  const mallow = (x, h, c) => `<path d="M${x} 79 V${79 - h}" stroke="#3E9A4A" stroke-width="1.3"/>${[0, 1, 2].map(k => `<circle cx="${x + (k % 2 ? 1.6 : -1.6)}" cy="${79 - h + k * 5}" r="2.4" fill="${c}" stroke="${INK}" stroke-width=".6"/>`).join('')}`;
  const khatka = mk('#1B86B8', PAPER, `
    <path d="M30 34 q4 -6 10 -3 q5 -5 10 1 q5 0 4 5 h-26 q-2 -3 2 -3 Z" fill="${PAPER}" opacity=".9"/>
    <circle cx="117" cy="30" r="6" fill="${OCHRE}"/>
    <rect x="89" y="26" width="6" height="12" fill="#C8743A" stroke="${INK}" stroke-width="1.1"/>
    <path d="M93 24 q2 -4 6 -4 q4 0 6 -4" fill="none" stroke="${PAPER}" stroke-width="1.4" stroke-linecap="round" opacity=".85"/>
    <rect x="50" y="48" width="50" height="30" fill="${PAPER}" stroke="${INK}" stroke-width="1.5"/>
    <path d="M50 75 h50" stroke="#C8743A" stroke-width="3"/>
    <path d="M42 50 L58 32 L92 32 L108 50 Z" fill="${OCHRE}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M48 46 l4 -5 M56 46 l3 -9 M64 46 l2 -11 M72 46 l1 -12 M80 46 l-1 -12 M88 46 l-2 -11 M96 46 l-3 -9 M103 46 l-4 -5" stroke="#B9791A" stroke-width="1"/>
    ${win(55)}${win(84)}
    <rect x="70.5" y="56" width="10" height="21.5" fill="#8C5A26" stroke="${INK}" stroke-width="1.2"/><circle cx="78" cy="67" r=".9" fill="${OCHRE}"/>
    ${mallow(44, 20, '#E4573F')}${mallow(110, 16, '#E87AA0')}${mallow(116, 22, '#E4573F')}
  `, { titleInk: '#1B86B8' });

  // Дві вишеньки на гілочці — «подвійний» хід
  const cherry = (x, y) => `<circle cx="${x}" cy="${y}" r="10" fill="${RED}" stroke="${INK}" stroke-width="1.5"/>
    <ellipse cx="${x - 3.6}" cy="${y - 3.6}" rx="2.6" ry="1.6" fill="#fff" opacity=".75" transform="rotate(-35 ${x - 3.6} ${y - 3.6})"/>`;
  const vyshni = mk('#D2691E', PAPER, `
    <g transform="translate(75 77) scale(.92) translate(-75 -74)">
    <path d="M78 24 Q68 38 63 56 M78 24 Q84 40 89 58" fill="none" stroke="#5B3A1E" stroke-width="2" stroke-linecap="round"/>
    <path d="M78 24 C84 18 98 18 104 25 C96 30 86 30 78 24 Z" fill="#3E9A4A" stroke="${INK}" stroke-width="1.3"/>
    <path d="M80 24 Q92 22 102 24" fill="none" stroke="#7BC05A" stroke-width="1"/>
    ${cherry(62, 63)}${cherry(90, 65)}
    </g>
    ${[[36,32],[40,62],[114,40],[118,66],[46,44],[108,30]].map(([x, y], k) => `<circle cx="${x}" cy="${y}" r="${k % 2 ? 1.4 : 2}" fill="${PAPER}" opacity=".85"/>`).join('')}
  `, { titleInk: '#D2691E' });

  // Глиняний коник-свистунець з народним розписом
  const CLAY = '#F3DFC1';
  const leg = x => `<path d="M${x} 58 L${x - 1} 73 Q${x + 2.5} 76 ${x + 6} 73 L${x + 5} 58 Z" fill="${CLAY}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`;
  const konyk = mk('#7B2D5E', PAPER, `
    <path d="M95 50 C104 48 108 40 106 32" fill="none" stroke="${INK}" stroke-width="4.6" stroke-linecap="round"/>
    <path d="M95 50 C104 48 108 40 106 32" fill="none" stroke="${RED}" stroke-width="2.6" stroke-linecap="round"/>
    ${leg(64)}${leg(72)}${leg(84)}${leg(91)}
    <ellipse cx="79" cy="53" rx="18" ry="9.5" fill="${CLAY}" stroke="${INK}" stroke-width="1.5"/>
    <path d="M60 52 L55 36 L64 32 L70 47 Z" fill="${CLAY}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
    <ellipse cx="54" cy="33" rx="8.5" ry="5.4" fill="${CLAY}" stroke="${INK}" stroke-width="1.5" transform="rotate(-18 54 33)"/>
    <path d="M58 28 l2 -6 l3 6 Z" fill="${CLAY}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>
    <circle cx="55" cy="31.5" r="1.2" fill="${INK}"/>
    <path d="M63 30 q3 4 2 8 M65.5 34 q3 4 2 8 M67.5 39 q3 4 2 7" fill="none" stroke="${RED}" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M66 52 q6 -6 12 0 q6 6 12 0" fill="none" stroke="#3E9A4A" stroke-width="1.6"/>
    ${[[70,49],[79,47],[88,49],[74,57],[84,57]].map(([x, y], k) => `<circle cx="${x}" cy="${y}" r="1.6" fill="${k % 2 ? BLUE : RED}"/>`).join('')}
    ${[66, 74, 86, 93].map(x => `<path d="M${x - .5} 66 h4" stroke="${RED}" stroke-width="1.4"/>`).join('')}
    ${[[36,34],[40,62],[116,60],[112,26]].map(([x, y]) => `<path d="M${x} ${y - 3} l2 3 l-2 3 l-2 -3 Z" fill="${OCHRE}"/>`).join('')}
  `, { titleInk: '#7B2D5E' });

  // MATCH_ART[назва](підпис) → SVG етикетки
  window.MATCH_ART = {
    kozak, pivnyk, yalynka, khatka, rybka, petrykivka, roman: romanArt, vyshni, pysanka,       // на коробках
    konyk, kubyky, vedmedyk, glechyk, sonyashnyk, kalyna, bandura, leleka                       // запас
  };
})();
