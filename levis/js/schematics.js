/* ============================================================
   Schémas techniques du jean (dessinés à la main en SVG).
   Classes :  .ln  trait principal (se dessine au scroll)
              .st  surpiqûre (pointillés)   .fd  pli léger
              .rv  rivet   .tab  étiquette rouge   .mk  repère numéroté
   ============================================================ */
(function () {
  'use strict';

  const ln = (d, open) => `<path class="ln draw${open ? ' open' : ''}" pathLength="1" d="${d}"/>`;
  const st = d => `<path class="st" d="${d}"/>`;
  const fd = d => `<path class="fd" d="${d}"/>`;
  const rv = (x, y, r = 2.6) => `<circle class="rv" cx="${x}" cy="${y}" r="${r}"/>`;
  const bigRv = (x, y) => `<circle class="rv" cx="${x}" cy="${y}" r="8"/><circle cx="${x}" cy="${y}" r="3.4" fill="#fff"/><circle class="rv" cx="${x}" cy="${y}" r="1.2"/>`;
  const loop = (x, y = 17, h = 34) => ln(`M${x},${y} h10 v${h} h-10 Z`);
  const mk = (n, x, y, lead) =>
    (lead ? `<path class="ld" d="${lead}"/>` : '') +
    `<g class="mk" transform="translate(${x},${y})"><circle r="9"/><text>${n}</text></g>`;
  const svg = (inner, late, extra = '') =>
    `<svg class="sch" viewBox="0 0 300 530" preserveAspectRatio="xMidYMid meet">${extra}<g>${inner}</g><g class="late">${late}</g></svg>`;

  const OUT_FRONT = 'M38,22 L262,22 L264,46 C268,90 270,130 269,170 L262,508 L164,508 L150,188 L136,508 L38,508 L31,170 C30,130 32,90 36,46 Z';
  const OUT_BACK = 'M38,22 L262,22 L264,46 C268,90 270,130 269,170 L262,508 L164,508 L150,192 L136,508 L38,508 L31,170 C30,130 32,90 36,46 Z';
  const HEMS = st('M38,498 L136,498') + st('M164,498 L262,498');

  /* ---------- FACE ---------- */
  const front = svg(
    ln(OUT_FRONT) +
    ln('M36,46 L264,46', 1) +
    loop(55) + loop(103) + loop(187) + loop(235) +
    ln('M150,46 L150,188', 1) +
    ln('M98,46 C96,84 74,104 32,110', 1) +
    ln('M202,46 C204,84 226,104 268,110', 1) +
    ln('M60,50 L90,50 L88,80 L62,78 Z'),
    `<circle cx="150" cy="34" r="5" fill="#fff" stroke="#111" stroke-width="1.2"/>${rv(150, 34, 1.6)}` +
    st('M140,46 L140,150 Q140,170 150,176') + st('M37,42 L263,42') +
    st('M106,46 C104,90 80,112 32,118') + st('M194,46 C196,90 220,112 268,118') + st('M61,55 L89,55') +
    HEMS +
    rv(63, 53) + rv(87, 53) + rv(98, 50) + rv(202, 50) + rv(33, 110) + rv(267, 110) +
    fd('M128,198 L142,210') + fd('M172,198 L158,210') + fd('M66,300 Q84,307 102,300') + fd('M198,300 Q216,307 234,300') +
    mk(1, 188, 128, 'M153,112 L180,124') +
    mk(2, 14, 76, 'M60,55 L21,71') +
    mk(3, 87, 404)
  );

  /* ---------- DOS ---------- */
  const back = svg(
    ln(OUT_BACK) +
    ln('M36,46 L264,46', 1) +
    loop(55) + loop(145) + loop(235) +
    ln('M33,80 L150,102 L267,80', 1) +
    ln('M150,46 L150,192', 1) +
    ln('M62,112 L134,106 L136,172 L100,192 L66,176 Z') +
    ln('M238,112 L166,106 L164,172 L200,192 L234,176 Z') +
    ln('M184,14 L240,14 L240,54 L184,54 Z'),
    st('M70,124 C82,152 94,144 99,132 C104,144 116,152 128,118') +
    st('M172,118 C184,152 196,144 201,132 C206,144 218,152 230,124') +
    `<rect class="tab" x="158" y="124" width="7" height="15" rx="1"/>` +
    st('M64,118 L134,112') + st('M236,118 L166,112') + st('M154,46 L154,102') + st('M33,86 L150,108 L267,86') +
    st('M190,21 L234,21') + st('M190,47 L234,47') + st('M37,42 L263,42') +
    HEMS +
    fd('M196,30 L228,30') + fd('M196,36 L222,36') +
    fd('M66,300 Q84,307 102,300') + fd('M198,300 Q216,307 234,300') +
    mk(1, 100, 218, 'M100,160 L100,209') +
    mk(2, 186, 220, 'M162,140 L181,212') +
    mk(3, 276, 12, 'M241,26 L268,15')
  );

  /* ---------- PROFIL ---------- */
  const side = svg(
    ln('M112,22 L196,20 L197,46 C204,96 206,150 198,214 L190,508 L114,508 L108,250 C96,190 92,130 104,72 L110,46 Z') +
    ln('M110,46 L197,46', 1) +
    loop(149, 15) +
    ln('M153,46 C155,160 154,300 152,508', 1) +
    ln('M188,46 C186,80 172,100 155,108', 1) +
    ln('M103,94 L127,90 L129,152 L107,166', 1),
    st('M157,50 C159,160 158,300 156,508') + st('M114,498 L190,498') + st('M111,42 L196,42') +
    rv(155, 108) + rv(188, 50) +
    fd('M168,330 C174,345 182,352 192,354') + fd('M118,320 C127,330 135,334 146,334') + fd('M176,190 L191,200') + fd('M120,212 C128,222 136,226 146,226') +
    mk(1, 230, 300, 'M157,300 L221,300') +
    mk(2, 230, 30, 'M160,30 L221,30') +
    mk(3, 230, 500, 'M191,498 L221,500')
  );

  /* ---------- DÉTAIL (loupe sur la poche avant) ---------- */
  const detail = svg(
    `<g clip-path="url(#loupe)">` +
    ln('M-10,128 L310,128 L310,186 L-10,186 Z') +
    ln('M60,110 L88,110 L88,204 L60,204 Z') +
    ln('M98,194 L180,194 L174,262 L104,256 Z') +
    ln('M246,186 C240,262 170,310 44,318', 1) +
    ln('M44,186 C40,250 40,300 42,420', 1) +
    `</g>` +
    ln('M150,112 A138,138 0 1,1 149.99,112 Z', 1),
    `<g clip-path="url(#loupe)">` +
    st('M-10,136 L310,136') + st('M-10,178 L310,178') + st('M66,118 L66,196') + st('M82,118 L82,196') +
    st('M100,204 L178,204') + st('M258,186 C252,272 178,322 44,330') + st('M50,186 C46,250 46,300 48,420') +
    bigRv(105, 201) + bigRv(173, 201) + bigRv(244, 194) + bigRv(52, 316) +
    fd('M120,350 C140,360 168,362 196,354') + fd('M150,376 C170,382 200,382 222,374') + fd('M70,250 C78,262 86,268 96,270') +
    `</g>` +
    mk(1, 58, 404, 'M54,326 L58,395') +
    mk(2, 139, 230) +
    mk(3, 262, 372, 'M222,300 L256,364'),
    '<defs><clipPath id="loupe"><circle cx="150" cy="250" r="137"/></clipPath></defs>'
  );

  const FIGS = [
    { name: 'Face', svg: front, legend: '1 Braguette à boutons · 2 Rivets en cuivre · 3 Jambe droite' },
    { name: 'Dos', svg: back, legend: '1 Surpiqûres arquées · 2 Étiquette rouge · 3 Patch de ceinture' },
    { name: 'Profil', svg: side, legend: '1 Couture latérale · 2 Passant de ceinture · 3 Ourlet' },
    { name: 'Détail', svg: detail, legend: '1 Rivets de renfort · 2 Poche à monnaie · 3 Double surpiqûre' },
  ];

  /* ---------- Boule de tissu froissé (générée, même trait que les schémas) ---------- */
  function crumpledBall(seed = 11) {
    let s = seed;
    const R = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    const n = 17, pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + (R() - 0.5) * 0.25;
      const r = 70 + (R() - 0.5) * 26;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    const outline = 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' L') + ' Z';
    let creases = '';
    for (let i = 0; i < 16; i++) {
      const p = pts[Math.floor(R() * n)];
      const k = 0.15 + R() * 0.5;
      const mx = p[0] * k + (R() - 0.5) * 30, my = p[1] * k + (R() - 0.5) * 30;
      const ex = mx * (0.2 + R() * 0.6) + (R() - 0.5) * 40, ey = my * (0.2 + R() * 0.6) + (R() - 0.5) * 40;
      const dark = R() < 0.45;
      creases += `<path d="M${(p[0] * 0.96).toFixed(1)},${(p[1] * 0.96).toFixed(1)} L${mx.toFixed(1)},${my.toFixed(1)} L${ex.toFixed(1)},${ey.toFixed(1)}" fill="none" stroke="${dark ? '#111' : '#9a9a9a'}" stroke-width="${dark ? 1.3 : 1}" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    return `<svg viewBox="-100 -100 200 200">
      <path d="${outline}" fill="#fff" stroke="#111" stroke-width="2.2" stroke-linejoin="round"/>
      ${creases}
      <path d="M-52,18 C-30,40 10,44 46,22" fill="none" stroke="#111" stroke-width="1" stroke-dasharray="3.5 3"/>
      <path d="M-20,-50 C-6,-30 18,-26 34,-40" fill="none" stroke="#111" stroke-width="1" stroke-dasharray="3.5 3"/>
      <circle cx="-34" cy="-14" r="3.2" fill="#111"/><circle cx="22" cy="6" r="3.2" fill="#111"/>
      <rect x="58" y="-12" width="9" height="18" rx="1" fill="#e1251b" transform="rotate(18 62 -3)"/>
    </svg>`;
  }

  window.SCHEMATICS = { FIGS, crumpledBall };
})();
