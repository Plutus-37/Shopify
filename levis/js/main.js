/* ============================================================
   PLI — Levi's 501 Blanc (concept) — moteur de scroll
   ------------------------------------------------------------
   Tout est piloté par une seule valeur : t = défilement / hauteur d'écran.
   Chaque scène est une fonction pure de t (on peut remonter, tout se rejoue
   à l'envers). Aucune vidéo : uniquement des images + transformations CSS.
   Pour régler le rythme, modifier l'objet T ci-dessous.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- Outils ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const P = (t, a, b) => clamp((t - a) / (b - a));
  const E = {
    inQ: x => x * x,
    outQ: x => 1 - (1 - x) * (1 - x),
    inC: x => x * x * x,
    outC: x => 1 - Math.pow(1 - x, 3),
    inOut: x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
    outBack: x => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
  };
  function rng(seed) {
    return () => {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let r = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }
  const show = (el, on) => { const v = on ? 'visible' : 'hidden'; if (el.style.visibility !== v) el.style.visibility = v; };

  /* ---------- Chronologie (en hauteurs d'écran) ---------- */
  const T = {
    shake: [0.45, 1.2],      // la slide 1 tremble
    crack: [0.7, 1.2],       // les fissures se propagent
    fall: 1.2,               // la slide s'effondre
    jeansIn: [1.45, 2.2],    // le jean tombe du ciel
    handIn: [1.96, 2.2],     // la main plonge
    catch: 2.2,              // ... et l'attrape
    lift: [3.35, 3.85],      // la main remonte le jean
    release: 3.85,
    handOut: [3.85, 4.3],
    drop: [3.9, 4.3],        // le jean tombe sur la mascotte
    reveal: [4.22, 4.75],    // la mascotte apparaît autour du jean
    run: [5.4, 7.35],        // la mascotte court
    cam: [5.55, 7.2],        // la caméra file vers la droite (plus vite)
    figs: 6.05,              // les schémas se dessinent
    merge: [7.7, 8.4],       // les 4 schémas se froissent en boule
    ball: [8.24, 8.46],
    globeIn: [8.2, 8.95],
    windup: [8.42, 8.95],
    strike: [8.95, 9.35],    // la boule part comme une météorite
    impact: 9.35,
    beam: [9.42, 9.95],      // le point rouge monte dans le ciel
    outro: [10.7, 11.05],
    end: 11.8,
  };
  // fenêtres des textes : [apparition début, fin, disparition début, fin]
  const TXT = {
    t2: [2.3, 2.62, 3.25, 3.45],
    t3: [4.5, 4.85, 5.3, 5.5],
    t5: [9.6, 9.95, 10.6, 10.8],
    t6: [11.0, 11.35, 1e9, 1e9],
  };
  const CHAPTERS = [
    [0, '01', 'Ouverture'], [T.fall, '02', 'La chute'], [T.lift[0], '03', "L'enfilage"],
    [T.run[0], '04', 'Sous tous les angles'], [T.merge[0], '05', 'Origine'], [T.outro[0], '06', 'Fin'],
  ];

  /* ---------- Éléments ---------- */
  const el = {
    hero: $('#hero'), shards: $('#shards'), cracks: $('#cracks'),
    jeans: $('#jeans'), hand: $('#hand'), cowboy: $('#cowboy'), cowboyEnd: $('#cowboy-end'),
    runner: $('#runner'), runA: $('#runner img:nth-of-type(1)'), runB: $('#runner img:nth-of-type(2)'),
    speed: $('#runner .speedlines'), puffs: $('#puffs'),
    panel: $('#panel'), panelHead: $('#panel .panel-head'), figs: $('#figs'),
    ball: $('#ball'), globe: $('#globe'), tail: $('#tail'), tailLines: $('#tail-lines'),
    ring1: $('#ring1'), ring2: $('#ring2'), beam: $('#beam'), pin: $('#pin'), pinLabel: $('#pin-label'),
    progress: $('#progress i'), chapNum: $('#chap-num'), chapName: $('#chap-name'),
    space: $('#scroll-space'),
  };
  const texts = Object.keys(TXT).map(id => ({ id, el: $('#' + id), win: TXT[id], kids: [...$('#' + id).children] }));

  // dimensions natives des images
  const IMG = { jeans: [825, 1800], hand: [812, 1224], cowboy: [842, 2455], run: [1083, 1420] };
  const PINCH = [0.53, 0.715];              // point de pince dans l'image de la main
  const COW_JEANS = { top: 1080 / 2455, h: 1160 / 2455, w: 428 / 842, cx: 419 / 842 }; // jean dessiné sur la mascotte

  let vw = innerWidth, vh = innerHeight;
  const L = {};
  let shards = [], crackSegs = [], figEls = [], figRest = [], puffEls = [];

  /* ---------- Construction ---------- */
  function buildFigs() {
    const { FIGS, crumpledBall } = window.SCHEMATICS;
    el.figs.innerHTML = FIGS.map((f, i) =>
      `<figure class="fig"><div class="fig-art">${f.svg}</div><figcaption><b>0${i + 1} — ${f.name}</b><span>${f.legend}</span></figcaption></figure>`
    ).join('');
    figEls = [...el.figs.querySelectorAll('.fig')].map(f => ({
      root: f, svg: f.querySelector('svg'), cap: f.querySelector('figcaption'),
      rot: 0,
    }));
    const R = rng(3);
    figEls.forEach((f, i) => { f.rot = (i % 2 ? 1 : -1) * (140 + R() * 140); });
    el.ball.innerHTML = crumpledBall(11);
    // nuages de poussière
    el.puffs.innerHTML = '<i></i>'.repeat(12);
    puffEls = [...el.puffs.children];
  }

  function buildShards() {
    el.shards.innerHTML = '';
    el.cracks.innerHTML = '';
    el.cracks.setAttribute('viewBox', `0 0 ${vw} ${vh}`);
    const R = rng(7);
    const cols = 6, rows = 4;
    const pts = [];
    for (let j = 0; j <= rows; j++) {
      pts[j] = [];
      for (let i = 0; i <= cols; i++) {
        let x = i / cols, y = j / rows;
        if (i > 0 && i < cols) x += (R() - 0.5) * 0.6 / cols;
        if (j > 0 && j < rows) y += (R() - 0.5) * 0.6 / rows;
        pts[j][i] = [x * vw, y * vh];
      }
    }
    // chaque arête intérieure devient une ligne brisée (fissure), partagée par les deux éclats voisins
    const onBorder = (a, b) => (a[0] === b[0] && (a[0] === 0 || a[0] === vw)) || (a[1] === b[1] && (a[1] === 0 || a[1] === vh));
    const edges = new Map(), segs = [];
    const key = p => p[0].toFixed(1) + ',' + p[1].toFixed(1);
    function edge(a, b) {
      const k1 = key(a) + '|' + key(b), k2 = key(b) + '|' + key(a);
      if (edges.has(k1)) return edges.get(k1);
      if (edges.has(k2)) return edges.get(k2).slice().reverse();
      let line = [a, b];
      if (!onBorder(a, b)) {
        line = [a];
        const n = 4, len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
        for (let k = 1; k < n; k++) {
          const off = (R() - 0.5) * len * 0.13;
          line.push([lerp(a[0], b[0], k / n) + nx * off, lerp(a[1], b[1], k / n) + ny * off]);
        }
        line.push(b);
        segs.push(line);
      }
      edges.set(k1, line);
      return line;
    }
    const ring = corners => {
      const out = [];
      corners.forEach((c, i) => { const l = edge(c, corners[(i + 1) % corners.length]); out.push(...l.slice(0, -1)); });
      return out;
    };
    const polys = [];
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const a = pts[j][i], b = pts[j][i + 1], c = pts[j + 1][i + 1], d = pts[j + 1][i];
        if (R() < 0.45) {
          if (R() < 0.5) polys.push(ring([a, b, c]), ring([a, c, d]));
          else polys.push(ring([a, b, d]), ring([b, c, d]));
        } else polys.push(ring([a, b, c, d]));
      }
    }
    // fissures : propagation depuis le centre du titre
    const O = [0.33 * vw, 0.5 * vh];
    const maxD = Math.hypot(vw, vh) * 0.75;
    crackSegs = segs.map(line => {
      const a = line[0], b = line[line.length - 1];
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', 'M' + line.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' L'));
      p.setAttribute('pathLength', '1');
      p.style.strokeDasharray = '1 1';
      p.style.strokeDashoffset = '1';
      el.cracks.appendChild(p);
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      return { p, d: Math.hypot(m[0] - O[0], m[1] - O[1]) / maxD + R() * 0.12, last: -1 };
    });

    const frag = document.createDocumentFragment();
    shards = polys.map(poly => {
      const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]);
      const minx = Math.min(...xs), miny = Math.min(...ys), maxx = Math.max(...xs), maxy = Math.max(...ys);
      const w = maxx - minx, h = maxy - miny;
      const cx = xs.reduce((s, v) => s + v, 0) / poly.length, cy = ys.reduce((s, v) => s + v, 0) / poly.length;
      const local = poly.map(p => [p[0] - minx, p[1] - miny]);
      const s = document.createElement('div');
      s.className = 'shard';
      s.style.cssText = `left:${minx}px;top:${miny}px;width:${w}px;height:${h}px;` +
        `clip-path:polygon(${local.map(p => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(',')});` +
        `transform-origin:${cx - minx}px ${cy - miny}px`;
      const inner = el.hero.cloneNode(true);
      inner.removeAttribute('id');
      inner.className = 'shard-inner';
      inner.style.left = -minx + 'px';
      inner.style.top = -miny + 'px';
      s.appendChild(inner);
      s.insertAdjacentHTML('beforeend',
        `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><path d="M${local.map(p => p.map(v => v.toFixed(1)).join(',')).join(' L')} Z"/></svg>`);
      frag.appendChild(s);
      return {
        el: s,
        delay: (cy / vh > 0.5 ? 0 : 0.06) + (1 - cy / vh) * 0.16 + R() * 0.08,
        vx: ((cx / vw - 0.5) * 0.16 + (R() - 0.5) * 0.08) * vw,
        vr: (R() - 0.5) * 190,
        g: (4.2 + R() * 1.2) * vh,
      };
    });
    el.shards.appendChild(frag);
  }

  function buildGlobe() {
    const g = el.globe;
    const R = L.R, pad = 4, size = 2 * (R + pad);
    g.setAttribute('width', size);
    g.setAttribute('height', size);
    g.setAttribute('viewBox', `0 0 ${size} ${size}`);
    g.innerHTML = `<defs><radialGradient id="globeShade" cx="36%" cy="30%" r="78%">
        <stop offset="62%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".075"/>
      </radialGradient></defs>
      <path class="sphere"/><path class="grat"/><path class="borders"/><circle class="shade" cx="${R + pad}" cy="${R + pad}" r="${R}"/>`;
    L.proj = d3.geoOrthographic().scale(R).translate([R + pad, R + pad]).clipAngle(90).precision(0.5);
    L.path = d3.geoPath(L.proj);
    L.gEls = { sphere: g.querySelector('.sphere'), grat: g.querySelector('.grat'), borders: g.querySelector('.borders') };
    L.lastRot = null;
    L.globeOrigin = [L.gx - R - pad, L.gy - R - pad];
  }
  const MESH = window.WORLD_MESH;
  const GRAT = d3.geoGraticule10();
  const SF = [-122.42, 37.77];
  const ROT_FINAL = [98, -27];

  function drawGlobe(lambda) {
    const key = lambda.toFixed(2);
    if (key === L.lastRot) return;
    L.lastRot = key;
    L.proj.rotate([lambda, ROT_FINAL[1]]);
    L.gEls.sphere.setAttribute('d', L.path({ type: 'Sphere' }));
    L.gEls.grat.setAttribute('d', L.path(GRAT));
    L.gEls.borders.setAttribute('d', L.path(MESH));
  }

  /* ---------- Mise en page (au chargement et au redimensionnement) ---------- */
  function layout() {
    vw = innerWidth; vh = innerHeight;
    // téléphone en portrait : texte en haut, personnages en bas, centrés
    const port = vw / vh < 0.8;
    el.space.style.height = (T.end + 1) * vh + 'px';

    // jean (photo)
    L.cx = (port ? 0.5 : 0.665) * vw;
    L.JH = (port ? 0.44 : 0.70) * vh; L.JW = L.JH * IMG.jeans[0] / IMG.jeans[1];
    L.catchTop = (port ? 0.5 : 0.14) * vh;
    L.liftDist = (port ? 0.12 : 0.2) * vh;
    size(el.jeans, L.JW, L.JH);
    el.jeans.style.transformOrigin = `${L.JW / 2}px ${0.02 * L.JH}px`;
    // main
    L.HH = 0.82 * L.JH; L.HW = L.HH * IMG.hand[0] / IMG.hand[1];
    L.pinchInset = 0.045 * L.JH;
    size(el.hand, L.HW, L.HH);
    el.hand.style.transformOrigin = `${PINCH[0] * L.HW}px ${PINCH[1] * L.HH}px`;
    // mascotte debout
    L.CH = (port ? 0.54 : 0.86) * vh; L.CW = L.CH * IMG.cowboy[0] / IMG.cowboy[1];
    L.cowTop = (port ? 0.42 : 0.085) * vh; L.feetY = L.cowTop + L.CH;
    size(el.cowboy, L.CW, L.CH); size(el.cowboyEnd, L.CW, L.CH);
    el.cowboy.style.transformOrigin = el.cowboyEnd.style.transformOrigin = `${L.CW / 2}px ${L.CH}px`;
    // cible du jean sur la mascotte
    L.dropTop = L.cowTop + COW_JEANS.top * L.CH;
    L.dropSy = (COW_JEANS.h * L.CH) / L.JH;
    L.dropSx = (COW_JEANS.w * L.CW) / L.JW;
    L.dropCx = L.cx - L.CW / 2 + COW_JEANS.cx * L.CW;
    // course
    L.RH = (port ? 0.34 : 0.61) * vh; L.RW = L.RH * IMG.run[0] / IMG.run[1];
    size(el.runner, L.RW, L.RH);
    el.runner.style.transformOrigin = `${L.RW / 2}px ${L.RH}px`;
    L.runDist = 0.5 * vw;
    L.camDist = 1.32 * vw;
    L.stride = 0.06 * vw;
    // schémas : position de repos (panneau à l'arrêt)
    el.panel.style.transform = 'none';
    figEls.forEach(f => { f.root.style.transform = 'none'; });
    figRest = figEls.map(f => {
      const r = f.root.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height * 0.45];
    });
    L.merge = [0.5 * vw, 0.47 * vh];
    // globe
    L.R = port ? Math.min(0.42 * vw, 0.22 * vh) : Math.min(0.33 * vh, 0.24 * vw);
    L.gx = (port ? 0.5 : 0.665) * vw; L.gy = (port ? 0.68 : 0.6) * vh;
    buildGlobe();
    drawGlobe(ROT_FINAL[0]);
    const sf = L.proj(SF);
    L.sf = [L.globeOrigin[0] + sf[0], L.globeOrigin[1] + sf[1]];
    L.windup = port ? [0.2 * vw, 0.42 * vh] : [0.22 * vw, 0.17 * vh];
    L.ballSize = Math.min(0.24 * vh, 220, port ? 0.34 * vw : 1e9);
    el.ball.style.width = el.ball.style.height = L.ballSize + 'px';
    el.ball.style.margin = `${-L.ballSize / 2}px 0 0 ${-L.ballSize / 2}px`;
    el.fxSvg = el.fxSvg || $('#fx');
    el.fxSvg.setAttribute('viewBox', `0 0 ${vw} ${vh}`);

    buildShards();
    render(true);
  }
  function size(node, w, h) { node.style.width = w + 'px'; node.style.height = h + 'px'; }
  const tf = (node, x, y, r = 0, sx = 1, sy = sx) => {
    node.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${r.toFixed(3)}deg) scale(${sx.toFixed(4)},${sy.toFixed(4)})`;
  };

  /* ---------- Scènes ---------- */
  let now = 0;

  function sceneHero(t) {
    const amp = E.inQ(P(t, T.shake[0], T.shake[1])) * (1 - P(t, T.fall + 0.25, T.fall + 0.45));
    const sx = amp * (Math.sin(now * 0.061) * 6 + Math.sin(now * 0.137) * 4);
    const sy = amp * (Math.cos(now * 0.083) * 4 + Math.sin(now * 0.171) * 3);
    const sr = amp * Math.sin(now * 0.047) * 0.35;
    const shakeTf = amp > 0 ? `translate3d(${sx.toFixed(2)}px,${sy.toFixed(2)}px,0) rotate(${sr.toFixed(3)}deg)` : 'none';

    const broken = t >= T.fall;
    show(el.hero, !broken);
    if (!broken) el.hero.style.transform = shakeTf;

    // fissures
    const cOn = t > T.crack[0] && t < T.fall + 0.06;
    show(el.cracks, cOn);
    if (cOn) {
      el.cracks.style.transform = shakeTf;
      el.cracks.style.opacity = 1 - P(t, T.fall, T.fall + 0.06);
      const cp = P(t, T.crack[0], T.crack[1]) * 1.25;
      for (const c of crackSegs) {
        const v = clamp((cp - c.d) / 0.18);
        if (v !== c.last) { c.p.style.strokeDashoffset = 1 - v; c.last = v; }
      }
    }

    // éclats
    const sOn = broken && t < T.fall + 1.3;
    show(el.shards, sOn);
    if (sOn) {
      el.shards.style.transform = shakeTf;
      for (const s of shards) {
        const dt = Math.max(0, t - T.fall - s.delay);
        if (dt === 0) { s.el.style.transform = 'none'; continue; }
        const y = 0.5 * s.g * dt * dt;
        tf(s.el, s.vx * dt, y, s.vr * dt * (0.6 + dt));
      }
    }
  }

  function sceneJeansHand(t) {
    const on = t > T.jeansIn[0] && t < T.reveal[1] + 0.05;
    show(el.jeans, on);
    const handOn = t > T.handIn[0] && t < T.handOut[1];
    show(el.hand, handOn);
    if (!on && !handOn) return;

    let top, r = 0, sx = 1, sy = 1, cx = L.cx, o = 1;
    if (t < T.catch) {
      const p = P(t, T.jeansIn[0], T.catch);
      top = lerp(-L.JH * 1.2, L.catchTop, E.inQ(p));
      r = Math.sin(p * Math.PI * 2.2) * 6 * (1 - p);
    } else {
      const dt = t - T.catch;
      top = L.catchTop + 0.035 * vh * Math.exp(-dt * 6) * Math.sin(dt * 26);
      r = -7 * Math.exp(-dt * 4.2) * Math.sin(dt * 15) + Math.sin(now * 0.0013) * 0.7 * clamp(dt * 3) * (1 - P(t, T.lift[0], T.release));
      top -= L.liftDist * E.inOut(P(t, T.lift[0], T.lift[1]));
    }
    // relâchement puis chute sur la mascotte
    const pd = P(t, T.drop[0], T.drop[1]);
    if (pd > 0) {
      const from = L.catchTop - L.liftDist;
      const e = E.inQ(pd);
      sx = lerp(1, L.dropSx, E.outQ(pd));
      sy = lerp(1, L.dropSy, E.outQ(pd));
      top = lerp(from, L.dropTop - 0.02 * L.JH * (1 - sy), e);
      cx = lerp(L.cx, L.dropCx, e);
      r = lerp(r, 0, E.outQ(pd));
      o = 1 - P(t, T.reveal[0] + 0.08, T.reveal[0] + 0.3);
    }
    if (on) {
      tf(el.jeans, cx - L.JW / 2, top, r, sx, sy);
      el.jeans.style.opacity = o;
    }

    if (handOn) {
      let py, hr = r * 0.35, hx = L.cx + 0.01 * L.JW;
      if (t < T.catch) {
        // la main plonge en diagonale depuis le haut à droite et attend le jean une fraction de seconde
        const ph = E.outC(P(t, T.handIn[0], T.catch - 0.03));
        py = lerp(-(1 - PINCH[1]) * L.HH - 0.12 * vh, L.catchTop + L.pinchInset, ph);
        hx += (1 - ph) * 0.22 * vw;
        hr = (1 - ph) * -14;
      } else if (t < T.release) {
        py = top + L.pinchInset;
      } else {
        const ph = P(t, T.handOut[0], T.handOut[1]);
        py = L.catchTop - L.liftDist + L.pinchInset - E.inQ(ph) * (L.HH * 1.1);
        hr = -10 * E.inQ(ph);
        hx += 0.04 * vw * E.inQ(ph);
      }
      tf(el.hand, hx - PINCH[0] * L.HW, py - PINCH[1] * L.HH, hr);
    }
  }

  function sceneCowboy(t) {
    const pr = P(t, T.reveal[0], T.reveal[1]);
    const runFade = P(t, T.run[0], T.run[0] + 0.05);
    const on = pr > 0 && runFade < 1;
    show(el.cowboy, on);
    if (!on) return;
    const mr = E.outC(pr) * 135;
    const mask = `radial-gradient(circle at 50% 66%, #000 ${mr.toFixed(1)}%, transparent ${(mr + 9).toFixed(1)}%)`;
    el.cowboy.style.webkitMaskImage = el.cowboy.style.maskImage = pr < 1 ? mask : 'none';
    // petit tassement à l'arrivée du jean
    const dt = t - T.drop[1];
    const squash = dt > 0 ? 0.03 * Math.exp(-dt * 9) * Math.cos(dt * 24) : 0;
    tf(el.cowboy, L.cx - L.CW / 2, L.cowTop, 0, 1 + squash * 0.5, 1 - squash);
    el.cowboy.style.opacity = 1 - runFade;
  }

  function sceneRun(t) {
    const pr = P(t, T.run[0], T.run[1]);
    const cam = L.camDist * E.inOut(P(t, T.cam[0], T.cam[1]));
    const dist = L.runDist * Math.pow(pr, 1.2);
    const rx = L.cx + dist - cam;
    const runOn = t > T.run[0] && rx > -L.RW && t < T.run[1] + 0.2;
    show(el.runner, runOn);
    if (runOn) {
      const phase = dist / L.stride;
      const frameB = Math.floor(phase) % 2 === 1;
      el.runA.style.opacity = frameB ? 0 : 1;
      el.runB.style.opacity = frameB ? 1 : 0;
      const bob = Math.abs(Math.sin(phase * Math.PI)) * 0.014 * vh;
      const kick = Math.sin(P(t, T.run[0], T.run[0] + 0.22) * Math.PI); // étirement « cartoon » au départ
      tf(el.runner, rx - L.RW / 2, L.feetY - L.RH + 0.005 * vh - bob, 0, 1 + kick * 0.12, 1 - kick * 0.06);
      el.runner.style.opacity = P(t, T.run[0], T.run[0] + 0.05);
      el.speed.style.opacity = clamp(P(t, T.run[0] + 0.05, T.run[0] + 0.2) - P(t, T.run[1] - 0.2, T.run[1]));
    }
    // poussière : un nuage par foulée, à des positions fixes du « monde »
    const puffsOn = runOn && pr > 0;
    show(el.puffs, puffsOn);
    if (puffsOn) {
      puffEls.forEach((p, k) => {
        const wx = k * L.stride * 0.9;
        const age = (dist - wx) / (L.stride * 2.4);
        if (age <= 0 || age >= 1 || wx > L.runDist) { p.style.opacity = 0; return; }
        const x = L.cx + wx - cam - L.RW * 0.18;
        const y = L.feetY - 0.012 * vh - age * 0.03 * vh;
        const sc = 0.35 + age * (k % 2 ? 1.1 : 1.5);
        p.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${sc.toFixed(3)})`;
        p.style.opacity = ((1 - age) * 0.9).toFixed(3);
      });
    }

    // panneau des schémas
    const panelOn = t > T.cam[0] && t < T.merge[1] + 0.1;
    show(el.panel, panelOn);
    if (!panelOn) return;
    el.panel.style.transform = `translate3d(${(L.camDist - cam).toFixed(2)}px,0,0)`;
    const headIn = E.outC(P(t, T.figs - 0.05, T.figs + 0.35));
    const headOut = P(t, T.merge[0], T.merge[0] + 0.15);
    el.panelHead.style.opacity = headIn * (1 - headOut);
    el.panelHead.style.transform = `translate3d(0,${((1 - headIn) * 24).toFixed(1)}px,0)`;

    const pm = P(t, T.ball[0] + 0.04, T.ball[0] + 0.16);
    figEls.forEach((f, i) => {
      const s = T.figs + i * 0.17;
      const d = E.inOut(P(t, s, s + 0.5));
      const l = P(t, s + 0.35, s + 0.55);
      f.svg.style.setProperty('--d', d.toFixed(4));
      f.svg.style.setProperty('--l', l.toFixed(3));
      f.cap.style.opacity = l * (1 - P(t, T.merge[0], T.merge[0] + 0.1));
      // fusion en boule
      const p = E.inOut(P(t, T.merge[0] + i * 0.05, T.merge[1] - 0.15 + i * 0.05));
      if (p > 0) {
        const [x0, y0] = figRest[i];
        const dx = (L.merge[0] - x0) * p, dy = (L.merge[1] - y0) * p;
        f.root.style.transform = `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0) rotate(${(f.rot * E.inQ(p)).toFixed(2)}deg) scale(${lerp(1, 0.22, E.inQ(p)).toFixed(4)})`;
      } else f.root.style.transform = 'none';
      f.root.style.opacity = 1 - pm;
    });
  }

  function sceneGlobe(t) {
    // --- globe ---
    const gp = P(t, T.globeIn[0], T.globeIn[1]);
    const out = P(t, T.outro[0], T.outro[1]);
    const gOn = gp > 0 && out < 1;
    show(el.globe, gOn);
    let jx = 0, jy = 0;
    const di = t - T.impact;
    if (di > 0 && di < 0.3) { const k = 7 * Math.exp(-di * 14); jx = k * Math.sin(di * 70); jy = k * Math.cos(di * 55); }
    if (gOn) {
      drawGlobe(ROT_FINAL[0] + 150 * (1 - E.outC(gp)));
      const rise = (1 - E.outC(gp)) * 0.75 * vh + E.inC(out) * 0.25 * vh;
      const sc = 1 - out * 0.08;
      el.globe.style.transformOrigin = `${L.R}px ${L.R}px`;
      tf(el.globe, L.globeOrigin[0] + jx, L.globeOrigin[1] + rise + jy, 0, sc);
      el.globe.style.opacity = P(t, T.globeIn[0], T.globeIn[0] + 0.18) * (1 - out);
    }

    // --- boule ---
    const b0 = P(t, T.ball[0], T.ball[1]);
    const ps = P(t, T.strike[0], T.strike[1]);
    const ballOn = b0 > 0 && ps < 1;
    show(el.ball, ballOn);
    let bx = L.merge[0], by = L.merge[1], bs = lerp(0.25, 1, E.outBack(b0)), br = -200 * (1 - b0);
    const pw = E.inOut(P(t, T.windup[0], T.windup[1]));
    bx = lerp(bx, L.windup[0], pw); by = lerp(by, L.windup[1], pw);
    bs *= lerp(1, 0.85, pw); br += 260 * pw;
    const S = [L.sf[0], L.sf[1]];
    const C = [lerp(L.windup[0], S[0], 0.55), L.windup[1] - 0.08 * vh];
    const bez = (u) => {
      const a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, c = u * u;
      return [a * L.windup[0] + b * C[0] + c * S[0], a * L.windup[1] + b * C[1] + c * S[1]];
    };
    let su = 0;
    if (ps > 0) {
      su = E.inQ(ps);
      [bx, by] = bez(su);
      bs = lerp(0.85, 0.26, su);
      br += 720 * su;
    }
    if (ballOn) {
      el.ball.style.transform = `translate3d(${bx.toFixed(1)}px,${by.toFixed(1)}px,0) rotate(${br.toFixed(1)}deg) scale(${bs.toFixed(3)})`;
      el.ball.style.opacity = 1 - P(su, 0.93, 1);
    }

    // --- traînée de météorite ---
    const tailOn = ps > 0 && ps < 1;
    show(el.tail, tailOn); show(el.tailLines, tailOn);
    if (tailOn) {
      const u0 = Math.max(0, su - 0.42), n = 16;
      const left = [], right = [], center = [];
      for (let k = 0; k <= n; k++) {
        const u = lerp(u0, su, k / n);
        const p = bez(u), q = bez(Math.min(1, u + 0.01));
        let nx = -(q[1] - p[1]), ny = q[0] - p[0];
        const len = Math.hypot(nx, ny) || 1; nx /= len; ny /= len;
        const w = (L.ballSize / 2) * bs * 0.9 * Math.pow(k / n, 0.8);
        left.push([p[0] + nx * w, p[1] + ny * w]);
        right.push([p[0] - nx * w, p[1] - ny * w]);
        center.push(p);
      }
      const poly = left.concat(right.reverse());
      el.tail.setAttribute('d', 'M' + poly.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' L') + ' Z');
      const g = el.fxSvg.querySelector('#tailGrad');
      g.setAttribute('x1', center[0][0]); g.setAttribute('y1', center[0][1]);
      g.setAttribute('x2', center[n][0]); g.setAttribute('y2', center[n][1]);
      // trois traits de vitesse
      let dl = '';
      [-0.55, 0, 0.55].forEach((off, j) => {
        const a = left[Math.floor(n * (0.25 + j * 0.15))], b = left[n - 2];
        const c = right[right.length - 1 - Math.floor(n * (0.25 + j * 0.15))];
        const m = [lerp(a[0], c[0], 0.5 + off * 0.5), lerp(a[1], c[1], 0.5 + off * 0.5)];
        const e = center[n - 3];
        dl += `M${m[0].toFixed(1)},${m[1].toFixed(1)} L${lerp(m[0], e[0], 0.55).toFixed(1)},${lerp(m[1], e[1], 0.55).toFixed(1)} `;
        void b;
      });
      el.tailLines.setAttribute('d', dl);
      el.tailLines.style.opacity = 0.7;
    }

    // --- impact : ondes, point rouge, faisceau ---
    const sf = [L.sf[0] + jx, L.sf[1] + jy + E.inC(out) * 0.25 * vh];
    [[el.ring1, 0, 0.16], [el.ring2, 0.07, 0.27]].forEach(([ring, d, rMax]) => {
      const p = P(t, T.impact + d, T.impact + d + 0.38);
      const vis = p > 0 && p < 1;
      show(ring, vis);
      if (vis) {
        ring.setAttribute('cx', sf[0]); ring.setAttribute('cy', sf[1]);
        ring.setAttribute('r', (E.outC(p) * rMax * vh).toFixed(1));
        ring.style.opacity = (1 - p).toFixed(3);
      }
    });
    const pin = P(t, T.impact, T.impact + 0.12);
    const pinOn = pin > 0 && out < 1;
    show(el.pin, pinOn);
    if (pinOn) {
      el.pin.style.transform = `translate3d(${sf[0].toFixed(1)}px,${sf[1].toFixed(1)}px,0) scale(${E.outBack(pin).toFixed(3)})`;
      el.pin.style.opacity = 1 - out;
    }
    const pb = P(t, T.beam[0], T.beam[1]);
    const beamOn = pb > 0 && out < 1;
    show(el.beam, beamOn);
    if (beamOn) {
      const h = (sf[1] + 20) * E.outC(pb);
      el.beam.style.height = h.toFixed(1) + 'px';
      el.beam.style.transform = `translate3d(${sf[0].toFixed(1)}px,${(sf[1] - h).toFixed(1)}px,0)`;
      el.beam.style.opacity = 1 - out;
    }
    const pl = E.outC(P(t, T.beam[1] - 0.12, T.beam[1] + 0.12));
    const plOn = pl > 0 && out < 1;
    show(el.pinLabel, plOn);
    if (plOn) {
      el.pinLabel.style.transform = `translate3d(${(sf[0] + 18).toFixed(1)}px,${(0.15 * vh + (1 - pl) * 14).toFixed(1)}px,0)`;
      el.pinLabel.style.opacity = pl * (1 - out);
    }
  }

  function sceneOutro(t) {
    const p = E.outC(P(t, T.outro[1] - 0.05, T.outro[1] + 0.4));
    show(el.cowboyEnd, p > 0);
    if (p > 0) {
      tf(el.cowboyEnd, L.cx - L.CW / 2, L.cowTop + (1 - p) * 0.12 * vh);
      el.cowboyEnd.style.opacity = p;
    }
  }

  function sceneTexts(t) {
    for (const x of texts) {
      const [a, b, c, d] = x.win;
      const on = t > a - 0.02 && t < d + 0.02;
      show(x.el, on);
      if (!on) continue;
      x.el.style.opacity = 1;
      x.kids.forEach((k, i) => {
        const pin = E.outC(P(t, a + i * 0.05, b + i * 0.05));
        const pout = E.inQ(P(t, c, d));
        k.style.opacity = (pin * (1 - pout)).toFixed(3);
        k.style.transform = `translate3d(0,${((1 - pin) * 30 - pout * 20).toFixed(1)}px,0)`;
      });
    }
  }

  let lastChap = -1;
  function hud(t) {
    el.progress.style.transform = `scaleX(${clamp(t / T.end).toFixed(4)})`;
    let c = 0;
    CHAPTERS.forEach((ch, i) => { if (t >= ch[0]) c = i; });
    if (c !== lastChap) {
      lastChap = c;
      el.chapNum.textContent = CHAPTERS[c][1];
      el.chapName.textContent = CHAPTERS[c][2];
    }
  }

  /* ---------- Boucle ----------
     Défilement natif + lissage maison : la position affichée (smoothY)
     rattrape la vraie position (scrollY) de façon exponentielle. */
  let smoothY = 0, lastT = -1, lastNow = 0, rewind = null;
  function currentT() { return Math.max(0, smoothY / vh); }
  function render(force) {
    const t = currentT();
    const timeDriven = (t > T.shake[0] && t < T.fall + 0.5) || (t > T.catch && t < T.drop[0]);
    if (!force && t === lastT && !timeDriven) return;
    lastT = t;
    sceneHero(t);
    sceneJeansHand(t);
    sceneCowboy(t);
    sceneRun(t);
    sceneGlobe(t);
    sceneOutro(t);
    sceneTexts(t);
    hud(t);
  }
  function loop(time) {
    const dt = Math.min(64, time - (lastNow || time));
    lastNow = now = time;
    if (rewind) {
      const k = clamp((time - rewind.t0) / rewind.dur);
      window.scrollTo(0, rewind.from * (1 - (1 - Math.pow(1 - k, 3))));
      if (k >= 1) rewind = null;
    }
    const target = window.scrollY;
    smoothY += (target - smoothY) * (1 - Math.exp(-dt / 110));
    if (Math.abs(target - smoothY) < 0.4) smoothY = target;
    render(false);
    requestAnimationFrame(loop);
  }
  const stopRewind = () => { rewind = null; };

  /* ---------- Démarrage ---------- */
  function preload() {
    const imgs = [...document.images];
    let done = 0;
    const pct = $('#loader-pct');
    const tick = () => { done++; pct.textContent = Math.round((done / (imgs.length + 1)) * 100); };
    const waits = imgs.map(img => (img.complete && img.naturalWidth ? Promise.resolve() : new Promise(r => { img.onload = img.onerror = r; })).then(tick));
    waits.push((document.fonts ? document.fonts.ready : Promise.resolve()).then(tick));
    return Promise.all(waits);
  }

  function start() {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    buildFigs();
    layout();
    smoothY = window.scrollY;
    document.querySelectorAll('[data-top]').forEach(b => b.addEventListener('click', e => {
      e.preventDefault();
      const from = window.scrollY;
      if (from > 0) rewind = { from, t0: performance.now(), dur: Math.min(4200, 900 + from / vh * 300) };
    }));
    addEventListener('wheel', stopRewind, { passive: true });
    addEventListener('touchstart', stopRewind, { passive: true });
    addEventListener('keydown', stopRewind);
    let rt;
    addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { const t = currentT(); layout(); window.scrollTo(0, t * vh); smoothY = t * vh; render(true); }, 120); });
    document.body.classList.add('ready');
    requestAnimationFrame(loop);

    // écran trop petit : prévenir (le site est pensé pour PC)
    const small = matchMedia('(max-width: 599px)').matches;
    const gate = $('#desktop-only');
    if (small) {
      gate.hidden = false;
      $('#desktop-only-continue').addEventListener('click', () => { gate.hidden = true; });
    }
  }

  // API de débogage : PLI.go(4.5) saute à un instant précis de la chronologie
  window.PLI = {
    T,
    go(t) { const y = t * vh; rewind = null; window.scrollTo(0, y); smoothY = y; render(true); },
  };

  preload().then(start);
})();
