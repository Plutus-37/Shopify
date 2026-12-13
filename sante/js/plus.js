/* Mesures, photos, point de la semaine, top 3 des leviers, conseils de charge, argent, mode d'emploi.
   Code public : rien de personnel ici. Les données (et les photos, dans IndexedDB) restent sur le téléphone. */
(function () {
  const A = App, S = A.S, { esc, ic, fmt, $ } = A;
  S.measures = S.measures || []; S.weekly = S.weekly || {}; S.money = S.money || []; S.photos = S.photos || [];

  const month = (t = Date.now()) => A.dayKey(t).slice(0, 7);
  const wkKey = () => A.dayKey(A.startOfWeek());
  const num = (v) => { const n = parseFloat(String(v || '').replace(',', '.')); return isNaN(n) ? null : n; };

  // ---------- Photos (IndexedDB) ----------
  let dbp = null;
  const db = () => dbp || (dbp = new Promise((res, rej) => { const r = indexedDB.open('forme-photos', 1); r.onupgradeneeded = () => r.result.createObjectStore('p'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
  async function pPut(k, v) { const d = await db(); return new Promise((res, rej) => { const t = d.transaction('p', 'readwrite'); t.objectStore('p').put(v, k); t.oncomplete = res; t.onerror = () => rej(t.error); }); }
  async function pGet(k) { const d = await db(); return new Promise((res) => { const r = d.transaction('p').objectStore('p').get(k); r.onsuccess = () => res(r.result || null); r.onerror = () => res(null); }); }
  async function pDel(k) { const d = await db(); return new Promise((res) => { const t = d.transaction('p', 'readwrite'); t.objectStore('p').delete(k); t.oncomplete = res; }); }
  function toJpeg(file, max = 1000, q = 0.8) {
    return new Promise((res, rej) => {
      const u = URL.createObjectURL(file), i = new Image();
      i.onload = () => { const s = Math.min(1, max / Math.max(i.width, i.height)); const c = document.createElement('canvas'); c.width = Math.round(i.width * s); c.height = Math.round(i.height * s); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c.toDataURL('image/jpeg', q)); };
      i.onerror = rej; i.src = u;
    });
  }
  const SLOTS = [['face', 'Corps face'], ['profil', 'Corps profil'], ['dos', 'Dos'], ['contracte', 'Contracté'], ['vface', 'Visage face'], ['vprofil', 'Visage profil']];

  // ---------- Page Mesures ----------
  const FIELDS = [['waist', 'Tour de taille (nombril)', 'cm'], ['shoulders', 'Épaules (au plus large)', 'cm'], ['chest', 'Poitrine', 'cm'], ['arm', 'Bras contracté', 'cm'], ['thigh', 'Cuisse', 'cm'], ['neck', 'Cou', 'cm'], ['pullups', 'Tractions strictes max', 'reps'], ['run5k', '5 km test (mm:ss)', '']];
  const ratio = (m) => (m && m.shoulders && m.waist ? m.shoulders / m.waist : null);
  A.route('mesures', () => {
    const ms = S.measures.slice().sort((a, b) => a.ts - b.ts), last = ms[ms.length - 1], prev = ms[ms.length - 2];
    const pf = S.profile, cur = month();
    const prevMonth = [...new Set(S.photos.map((p) => p.m))].filter((m) => m < cur).sort().pop();
    const r = ratio(last), rp = ratio(prev);
    const delta = (k) => (last && prev && last[k] != null && prev[k] != null && k !== 'run5k' ? ` <span class="xs ${last[k] - prev[k] >= 0 ? '' : 'mute'}">${last[k] - prev[k] >= 0 ? '+' : ''}${fmt(last[k] - prev[k], 1)}</span>` : '');
    return `
      <div class="row between"><button class="icon-btn" data-act="back">${ic('back')}</button><div class="eyebrow">Une fois par mois</div><span style="width:44px"></span></div>
      <h1 class="mt8">Mesures</h1>
      <div class="small mute mt8">Même jour du mois, le matin, à jeun, même lumière. C'est ce qui permet de voir ce que le miroir ne montre pas.</div>
      <div class="card mt16 t-coach"><div class="eyebrow">Ratio épaules / taille</div>
        <div class="row between mt8"><div class="tile-v" style="font-size:34px">${r ? fmt(r, 2) : '—'}</div>${r && rp ? `<span class="pill">${r - rp >= 0 ? '+' : ''}${fmt(r - rp, 2)} depuis la dernière</span>` : ''}</div>
        <div class="xs mute mt8">L'indicateur du V : il monte quand les épaules s'élargissent ou que la taille s'affine. Le « 1,6 » qu'on voit en ligne est un repère esthétique sans base scientifique : regarde surtout si ton ratio monte d'un mois à l'autre.</div></div>
      <h2>Mensurations</h2>
      <div class="card">${last ? `<div class="xs mute">Dernière prise : ${A.dateFR(last.ts, { day: 'numeric', month: 'long' })}</div>
        <div class="q-list mt8">${FIELDS.map(([k, l, u]) => `<div class="q-row"><span class="grow">${l}</span><b class="tnum">${last[k] != null && last[k] !== '' ? esc(String(last[k])) + (u ? ' ' + u : '') : '—'}</b>${delta(k)}</div>`).join('')}</div>` : '<div class="small mute">Aucune mesure pour l\'instant.</div>'}
        <button class="btn block mt16" data-act="ms-new">${last && month(last.ts) === cur ? 'Corriger la mesure du mois' : 'Faire ma mesure du mois'}</button></div>
      <h2>Photos du mois</h2>
      <div class="small mute">Rangées sur ce téléphone uniquement. Touche une case pour prendre ou choisir la photo.</div>
      <div class="ph-grid mt16">${SLOTS.map(([k, l]) => `<label class="ph-slot" for="ph-${k}"><img id="img-${k}" alt=""><span>${l}</span><input type="file" id="ph-${k}" accept="image/*" data-ch="ph-add" data-k="${k}" style="display:none"></label>`).join('')}</div>
      ${prevMonth ? `<button class="btn ghost block mt16" data-act="ph-compare" data-m="${prevMonth}">Comparer avec ${esc(prevMonth)}</button>` : ''}
      <h2>Une seule fois</h2>
      <div class="card"><div class="grid2">
        <div><label class="f" style="margin-top:0">Taille (cm)</label><input inputmode="decimal" value="${esc(pf.height || '')}" data-in="pf1" data-k="height"></div>
        <div><label class="f" style="margin-top:0">Tour de poignet (cm)</label><input inputmode="decimal" value="${esc(pf.wrist || '')}" data-in="pf1" data-k="wrist"></div></div>
        <div class="xs mute mt8">Le poignet donne une idée de l'ossature, utile pour une cible de poids réaliste.</div></div>`;
  });
  A.route('mesures:after', async () => {
    const cur = month();
    for (const [k] of SLOTS) { const v = await pGet(`${cur}:${k}`); const im = document.getElementById('img-' + k); if (im && v) { im.src = v; im.parentNode.classList.add('on'); } }
  });
  A.act({
    'pf1': (el) => { S.profile[el.dataset.k] = el.value; A.save(); },
    'ms-new': () => {
      const cur = S.measures.find((m) => month(m.ts) === month()) || {};
      A.sheet(`<h3 style="font-size:20px">Mesure du mois</h3><div class="small mute mt8">Mètre ruban à plat, sans serrer, muscles relâchés (sauf bras contracté).</div>
        ${FIELDS.map(([k, l, u]) => `<label class="f">${l}${u ? ` (${u})` : ''}</label><input ${k === 'run5k' ? 'placeholder="ex : 24:30"' : 'inputmode="decimal"'} id="ms-${k}" value="${esc(cur[k] != null ? String(cur[k]) : '')}">`).join('')}
        <button class="btn block mt16" data-act="ms-save">Enregistrer</button>`, { full: true });
    },
    'ms-save': () => {
      const m = { ts: Date.now() };
      FIELDS.forEach(([k]) => { const v = $('#ms-' + k).value.trim(); m[k] = k === 'run5k' ? v : num(v); });
      A.S.measures = S.measures.filter((x) => month(x.ts) !== month()); S.measures.push(m); A.save(); A.closeSheet(); A.render(true); A.toast('Mesure enregistrée');
    },
    'ph-add': async (el) => {
      const f = el.files[0]; if (!f) return;
      try { const v = await toJpeg(f); const k = `${month()}:${el.dataset.k}`; await pPut(k, v); if (!S.photos.some((p) => p.m === month() && p.s === el.dataset.k)) S.photos.push({ m: month(), s: el.dataset.k }); A.save(); A.render(true); }
      catch (e) { A.toast('Photo illisible'); }
    },
    'ph-compare': async (el) => {
      const pm = el.dataset.m, cur = month();
      const rows = await Promise.all(SLOTS.map(async ([k, l]) => [l, await pGet(`${pm}:${k}`), await pGet(`${cur}:${k}`)]));
      A.sheet(`<h3 style="font-size:20px">Avant / maintenant</h3>${rows.filter((r) => r[1] || r[2]).map(([l, a, b]) => `<div class="eyebrow mt16">${l}</div><div class="grid2 mt8"><div class="cmp">${a ? `<img src="${a}">` : '—'}<span>${esc(pm)}</span></div><div class="cmp">${b ? `<img src="${b}">` : '—'}<span>${esc(cur)}</span></div></div>`).join('') || '<div class="mute mt16">Pas de photo à comparer.</div>'}`, { full: true });
    },
  });

  // ---------- Point de la semaine ----------
  function weekDone() { const w = S.weekly[wkKey()]; return !!(w && w.done); }
  function weekCard() {
    const wd = new Date().getDay();
    if (weekDone() || !(wd === 0 || wd === 6 || wd === 1)) return '';
    return `<button class="card tap mt16 row t-sleep" style="gap:14px;width:100%;text-align:left" data-act="wk-open"><span class="ic-bubble">${ic('chart')}</span><div class="grow"><div class="eyebrow">Point de la semaine</div><div class="small mt8" style="font-weight:600">Poids, moral, temps d'écran, pas : 1 minute.</div></div>${ic('chev')}</button>`;
  }
  function measureCard() {
    const last = S.measures.slice().sort((a, b) => a.ts - b.ts).pop();
    if (last && Date.now() - last.ts < 28 * 864e5) return '';
    return `<button class="card tap mt16 row" style="gap:14px;width:100%;text-align:left" data-act="nav" data-to="mesures"><span class="ic-bubble">${ic('scale')}</span><div class="grow"><div class="eyebrow">Jour de mesure</div><div class="small mt8" style="font-weight:600">${last ? 'Ça fait un mois : photos et mètre ruban.' : 'Ta première mesure : 6 photos et le mètre ruban.'}</div></div>${ic('chev')}</button>`;
  }
  function backupCard() {
    const lb = S.settings.lastBackup || 0, has = S.workouts.length + S.meals.length + S.sleep.length > 8;
    if (!has || Date.now() - lb < 14 * 864e5) return '';
    return `<button class="card tap mt16 row" style="gap:14px;width:100%;text-align:left" data-act="st-export"><span class="ic-bubble">${ic('up')}</span><div class="grow"><div class="eyebrow">Sauvegarde</div><div class="small mt8" style="font-weight:600">${lb ? 'Ta dernière sauvegarde date de plus de 2 semaines.' : 'Tes données ne sont que sur ce téléphone.'} Touche pour l'envoyer dans Fichiers ou iCloud.</div></div>${ic('chev')}</button>`;
  }
  A.homeExtra = () => weekCard() || measureCard() || backupCard(); // une seule carte à la fois
  A.act({
    'wk-open': () => {
      const w = S.weekly[wkKey()] || {}, lastW = S.weights.slice().sort((a, b) => a.ts - b.ts).pop();
      const sc = (k, l) => `<div class="mt16"><div class="small mute">${l}</div><div class="chips mt8 tm0">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((v) => `<button class="chip" data-act="bd-mv" data-k="${k}" data-v="${v}">${v}</button>`).join('')}</div></div>`;
      A.sheet(`<h3 style="font-size:20px">Point de la semaine</h3>
        <label class="f">Poids ce matin (kg)</label><input id="wk-kg" inputmode="decimal" placeholder="${lastW ? fmt(lastW.kg, 1) : ''}">
        ${sc('e', 'Énergie')}${sc('m', 'Motivation')}${sc('s', 'Stress')}
        <div class="grid2"><div><label class="f">Temps d'écran (h/jour)</label><input id="wk-scr" inputmode="decimal" value="${esc(w.screen || '')}" placeholder="Réglages > Temps d'écran"></div>
          <div><label class="f">Pas (moyenne/jour)</label><input id="wk-steps" inputmode="numeric" value="${esc(w.steps || '')}" placeholder="App Santé"></div></div>
        <button class="btn block mt16" data-act="wk-save">Enregistrer</button>`, { full: true });
    },
    'wk-save': () => {
      const v = (k) => { const c = document.querySelector(`#sheet .chip.on[data-k="${k}"]`); return c ? +c.dataset.v : null; };
      const kg = num($('#wk-kg').value), e = v('e'), m = v('m'), s = v('s');
      if (kg) { const k = A.dayKey(); A.S.weights = S.weights.filter((w) => A.dayKey(w.ts) !== k); S.weights.push({ ts: Date.now(), kg }); }
      if (e && m && s) S.mood.push({ ts: Date.now(), e, m, s, t: '' });
      S.weekly[wkKey()] = { done: true, screen: num($('#wk-scr').value), steps: num($('#wk-steps').value) };
      A.save(); A.closeSheet(); A.render(true); A.toast('Point de la semaine noté');
    },
  });

  // ---------- Top 3 des leviers (selon tes données) ----------
  function top3() {
    const F = window.SAVOIR || [], G = S.settings.goals, pick = [];
    const by = (t) => F.find((x) => x.t === t);
    const d7 = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - i); return A.dayKey(d); });
    const sl = S.sleep.filter((x) => d7.includes(x.day)), avgS = sl.length ? sl.reduce((m, x) => m + x.h, 0) / sl.length : null;
    const kd = d7.map((k) => A.food.dayTotal(k)).filter((t) => t.kcal > 0), avgK = kd.length ? kd.reduce((m, t) => m + t.kcal, 0) / kd.length : null, avgP = kd.length ? kd.reduce((m, t) => m + t.p, 0) / kd.length : null;
    const skin = d7.filter((k) => (S.daily[k] || {}).pm).length, tracked = d7.filter((k) => S.daily[k]).length;
    const w = S.weekly[wkKey()] || {};
    const add = (t, why) => { const f = by(t); if (f && !pick.some((p) => p.f === f) && pick.length < 3) pick.push({ f, why }); };
    if (avgS != null && avgS < 8) add('8-10 h de sommeil à 17 ans', `Ta moyenne : ${fmt(avgS, 1)} h`);
    if (sl.length >= 4) { const ws = sl.filter((x) => x.wake).map((x) => toMin(x.wake)); if (ws.length >= 4 && sd(ws) > 60) add('Mêmes horaires, même le week-end', 'Ton heure de lever bouge de plus d\'une heure'); }
    if (avgP != null && avgP < G.p * 0.9) add('Collations pour boucler 2 840', `Protéines : ${fmt(avgP)} g / ${G.p}`);
    if (avgK != null && avgK < G.kcal * 0.9) add('Cantine : tes leviers', `Calories : ${fmt(avgK)} / ${fmt(G.kcal)}`);
    if (w.screen && w.screen > 4) add('Écrans au lit, lumière bleue surestimée', `${fmt(w.screen, 1)} h d'écran par jour`);
    if (tracked >= 3 && skin / tracked < 0.5) add('Routine peau sèche minimaliste', `Routine du soir : ${skin}/${tracked} j`);
    ['Plans « si-alors » et blocs horaires', 'SPF tous les matins', 'Tête en avant, épaules', 'Créatine monohydrate', 'Lumière du jour le matin'].forEach((t) => add(t, 'Levier de fond'));
    return pick;
  }
  const toMin = (h) => { const [a, b] = String(h).split(':').map(Number); let m = a * 60 + (b || 0); if (m < 12 * 60 && a < 6) m += 24 * 60; return m; };
  const sd = (xs) => { const m = xs.reduce((s, x) => s + x, 0) / xs.length; return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / xs.length); };
  A.sleepStats = (days) => { const sl = S.sleep.filter((x) => days.includes(x.day)); const w = sl.filter((x) => x.wake).map((x) => toMin(x.wake)), b = sl.filter((x) => x.bed).map((x) => toMin(x.bed)); return { wakeSd: w.length >= 3 ? sd(w) : null, bedSd: b.length >= 3 ? sd(b) : null }; };
  const CAT_B = { sommeil: 'sommeil', diete: 'nutrition', macros: 'nutrition', complements: 'nutrition', boissons: 'nutrition', cantine: 'nutrition', cuisine: 'nutrition', entrainement: 'entrainement', course: 'entrainement', recup: 'entrainement', hormones: 'entrainement', visage: 'visage', peau: 'visage', cheveux: 'visage', dents: 'visage', posture: 'style', style: 'style', hygiene: 'style', mental: 'mental', travail: 'travail' };
  A.boardTop = () => {
    const t = top3();
    const sc = (to, icn, l, sub) => `<button class="card tap sc" data-act="nav" data-to="${to}"><span class="ic-bubble">${ic(icn)}</span><b class="mt8">${l}</b><span class="xs mute">${sub}</span></button>`;
    return `<div class="grid2 mt16">
        ${sc('ligne', 'check', 'Ligne du jour', 'Socle et quotas')}
        ${sc('stats', 'chart', 'Bilan', 'Stats et point coach')}
        ${sc('mesures', 'scale', 'Mesures', 'Photos, mètre ruban')}
        ${sc('guide', 'dots', 'Mode d\'emploi', 'Où trouver quoi')}</div>
      ${t.length ? `<h2>Tes 3 leviers de la semaine</h2><div class="col">${t.map((x, i) => `<button class="card tap rule" style="width:100%;text-align:left" data-act="nav" data-to="b/${CAT_B[x.f.cat] || 'sommeil'}"><span class="rule-n">${i + 1}</span><div class="grow"><b>${esc(x.f.t)}</b><div class="small mt8">${esc(x.f.do)}</div><div class="xs mute mt8">${esc(x.why)}</div></div></button>`).join('')}</div>` : ''}`;
  };

  // ---------- Conseils de charge (double progression) ----------
  A.loadHint = (e) => {
    if (!e.target) return '';
    const m = e.target.match(/×\s*(\d+)\s*[-–]\s*(\d+)/); if (!m) return '';
    const lo = +m[1], hi = +m[2];
    const prev = A.train.lastSets(e.id); if (!prev || !prev.length) return '';
    const work = prev.filter((s) => s.t !== 'w' && s.t !== 'd' && +s.w > 0); if (!work.length) return '';
    const top = Math.max(...work.map((s) => +s.w)), atTop = work.filter((s) => +s.w === top);
    const inc = top < 10 ? 1 : top < 30 ? 2 : 2.5;
    if (atTop.every((s) => +s.r >= hi)) return `Monte à ${fmt(top + inc, 1)} kg (${hi} reps ou plus sur chaque série)`;
    if (atTop.some((s) => +s.r < lo)) return `Garde ${fmt(top, 1)} kg, vise ${lo} reps sur chaque série`;
    return `Garde ${fmt(top, 1)} kg, +1 rep sur une série`;
  };
  A.deloadHint = () => {
    // semaines d'affilée avec au moins 3 séances de muscu
    let n = 0; const wk0 = A.startOfWeek();
    for (let i = 1; i < 20; i++) { const s = wk0 - i * 7 * 864e5; if (S.workouts.filter((w) => w.start >= s && w.start < s + 7 * 864e5).length >= 3) n++; else break; }
    return n;
  };

  A.bExtra = A.bExtra || {};
  A.bExtra.entrainement = () => {
    const n = A.deloadHint();
    if (n < 6) return '';
    return `<div class="card mt16 t-sleep"><div class="eyebrow">Semaine allégée conseillée</div><div class="small mt8">${n} semaines d'affilée à 3 séances ou plus. Cette semaine : mêmes exercices, mêmes charges, moitié moins de séries. Tu repars plus fort la suivante.</div></div>`;
  };

  // ---------- Réglage automatique des calories ----------
  function kcalAdvice() {
    const wts = S.weights.filter((w) => w.ts >= Date.now() - 24 * 864e5).sort((a, b) => a.ts - b.ts);
    if (wts.length < 3 || wts[wts.length - 1].ts - wts[0].ts < 14 * 864e5) return { need: true, n: wts.length };
    // pente par moindres carrés (kg / semaine), moins sensible à une pesée isolée
    const xs = wts.map((w) => (w.ts - wts[0].ts) / (7 * 864e5)), ys = wts.map((w) => w.kg);
    const mx = xs.reduce((a, b) => a + b, 0) / xs.length, my = ys.reduce((a, b) => a + b, 0) / ys.length;
    const slope = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / (xs.reduce((a, x) => a + (x - mx) ** 2, 0) || 1);
    const d = slope < 0.15 ? 150 : slope > 0.4 ? -150 : 0;
    return { slope, d };
  }
  A.weightSlope = () => { const a = kcalAdvice(); return a.need ? null : a.slope; };
  A.bExtra.nutrition = () => {
    const a = kcalAdvice(), G = S.settings.goals, last = S.settings.kcalAdj || 0;
    if (a.need) return `<h2>Réglage des calories</h2><div class="card small">Pèse-toi chaque semaine (Point de la semaine) : avec 3 pesées sur au moins 2 semaines, l'appli te dit s'il faut monter ou baisser tes calories. ${a.n ? `Pesées récentes : ${a.n}.` : ''}</div>`;
    const recent = Date.now() - last < 14 * 864e5;
    return `<h2>Réglage des calories</h2><div class="card"><div class="row between"><span class="small">Tendance de ton poids</span><b class="tnum">${a.slope >= 0 ? '+' : ''}${fmt(a.slope, 2)} kg/sem</b></div>
      <div class="small mt8">${a.d > 0 ? `Tu prends moins de 0,15 kg par semaine : le muscle se construit mal. Passe à ${fmt(G.kcal + 150)} kcal.` : a.d < 0 ? `Tu prends plus de 0,4 kg par semaine : une partie part en gras. Passe à ${fmt(G.kcal - 150)} kcal.` : 'Entre 0,15 et 0,4 kg par semaine : c\'est la bonne vitesse. Ne change rien.'}</div>
      ${a.d && !recent ? `<button class="btn sm block mt16" data-act="kc-apply" data-d="${a.d}">Appliquer (${a.d > 0 ? '+' : ''}${a.d} kcal)</button>` : a.d ? '<div class="xs mute mt8">Dernier réglage il y a moins de 2 semaines : on attend de voir l\'effet.</div>' : ''}</div>`;
  };
  A.act({
    'kc-apply': (el) => { const G = S.settings.goals; G.kcal += +el.dataset.d; S.settings.kcalAdj = Date.now(); A.save(); A.render(true); A.toast(`Objectif : ${fmt(G.kcal)} kcal`); },
  });

  // ---------- Argent (local) ----------
  A.bExtra.argent = () => {
    const ms = S.money.slice().sort((a, b) => (a.m < b.m ? 1 : -1)), cur = ms.find((x) => x.m === month());
    const rate = (x) => (x && x.in ? Math.round(((x.in - x.out) / x.in) * 100) : null);
    return `<h2>Ce mois-ci</h2><div class="card"><div class="grid2">
        <div><label class="f" style="margin-top:0">Entrées (€)</label><input inputmode="decimal" id="mo-in" value="${cur ? esc(cur.in) : ''}" placeholder="0"></div>
        <div><label class="f" style="margin-top:0">Sorties (€)</label><input inputmode="decimal" id="mo-out" value="${cur ? esc(cur.out) : ''}" placeholder="0"></div></div>
        <button class="btn sm block mt16" data-act="mo-save">Enregistrer le mois</button>
        <div class="xs mute mt8">Reste sur ce téléphone. Entrées = ce que tu touches (business, autre). Sorties = tes dépenses perso.</div></div>
      ${ms.length ? `<div class="card mt16"><div class="eyebrow">Historique</div><div class="q-list mt8">${ms.slice(0, 12).map((x) => `<div class="q-row"><span class="grow">${esc(x.m)}</span><span class="tnum small">+${fmt(x.in)} / −${fmt(x.out)}</span><b class="tnum" style="margin-left:10px">${rate(x) != null ? rate(x) + ' %' : '—'}</b></div>`).join('')}</div><div class="xs mute mt8">Le % = part de tes entrées que tu gardes.</div></div>` : ''}`;
  };
  A.act({
    'mo-save': () => { const i = num($('#mo-in').value) || 0, o = num($('#mo-out').value) || 0; A.S.money = S.money.filter((x) => x.m !== month()); S.money.push({ m: month(), in: i, out: o }); A.save(); A.render(true); A.toast('Mois enregistré'); },
  });

  // ---------- Données pour le coach ----------
  A.plusData = () => {
    const ms = S.measures.slice().sort((a, b) => a.ts - b.ts).slice(-3);
    const wk = Object.entries(S.weekly).sort().slice(-4).filter(([, w]) => w.screen || w.steps);
    const ss = A.sleepStats(Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - i); return A.dayKey(d); }));
    return `MESURES (mensuelles) : ${ms.map((m) => `${A.dayKey(m.ts)} : taille ${m.waist ?? '?'} cm, épaules ${m.shoulders ?? '?'}, poitrine ${m.chest ?? '?'}, bras ${m.arm ?? '?'}, cuisse ${m.thigh ?? '?'}, cou ${m.neck ?? '?'}, tractions ${m.pullups ?? '?'}, 5 km ${m.run5k || '?'}`).join(' ; ') || 'aucune'}${S.profile.wrist ? `. Poignet ${S.profile.wrist} cm` : ''}
SEMAINE : ${wk.map(([k, w]) => `${k} : écran ${w.screen ?? '?'} h/j, ${w.steps ?? '?'} pas/j`).join(' ; ') || 'pas de point noté'}
RÉGULARITÉ SOMMEIL (14 j, écart type) : lever ${ss.wakeSd != null ? Math.round(ss.wakeSd) + ' min' : '?'}, coucher ${ss.bedSd != null ? Math.round(ss.bedSd) + ' min' : '?'}`;
  };

  // ---------- Mode d'emploi ----------
  A.route('guide', () => {
    const it = (icn, t, d, to) => `<button class="card tap rule" style="width:100%;text-align:left" ${to ? `data-act="nav" data-to="${to}"` : ''}><span class="ic-bubble">${ic(icn)}</span><div class="grow"><b>${t}</b><div class="small mute mt8">${d}</div></div>${to ? ic('chev') : ''}</button>`;
    return `
      <div class="row between"><button class="icon-btn" data-act="back">${ic('back')}</button><div class="eyebrow">Forme</div><span style="width:44px"></span></div>
      <h1 class="mt8">Mode d'emploi</h1>
      <div class="card mt16 t-coach"><b>Chaque jour, 3 gestes</b><ul class="tips"><li>Le matin : note ta nuit sur l'accueil (heure de coucher, heure de lever).</li><li>À chaque repas : photo ou texte dans Nutrition.</li><li>À la salle : lance la séance depuis l'accueil, valide tes séries.</li></ul><div class="small mute mt8">C'est le socle. Le reste se calcule tout seul.</div></div>
      <h2>Les 5 onglets du bas</h2>
      <div class="col">
        ${it('home', 'Accueil', 'Ta série, ta priorité du jour, ta nuit, la séance du jour, tes calories.', 'home')}
        ${it('dumbbell', 'Séance', 'Muscu (avec conseil de charge sur chaque exercice), courses, programme, historique.', 'train')}
        ${it('timer', 'Chrono', 'Minuteur, chrono, EMOM, Tabata.', 'timer')}
        ${it('food', 'Nutrition', 'Tes 4 repas, photo ou texte, note sur 10.', 'food')}
        ${it('chart', 'Board', 'La carte de ta vie : 9 bulles, tes 3 leviers de la semaine, Bilan, Mesures.', 'carte')}
      </div>
      <h2>Le board</h2>
      <div class="col">
        ${it('check', 'Ligne du jour', 'Le socle (3 habitudes), ta série, tes quotas et tes consignes du jour.', 'ligne')}
        ${it('chat', 'Les 9 bulles', 'Chaque bulle : tes chiffres, la ligne à suivre, et des fiches sourcées (onglets À faire, L\'an prochain, Pièges).', 'carte')}
        ${it('scale', 'Mesures', 'Une fois par mois : 6 photos, mètre ruban, tractions. Le ratio épaules/taille suit ton V.', 'mesures')}
        ${it('chart', 'Bilan', 'Courbes de poids, volume, course, calories, records et le point coach sur 14 jours.', 'stats')}
      </div>
      <h2>Les rendez-vous</h2>
      <div class="col">
        ${it('chart', 'Chaque semaine', 'Le week-end, une carte « Point de la semaine » apparaît sur l\'accueil : poids, moral, temps d\'écran, pas.')}
        ${it('scale', 'Chaque mois', 'Une carte « Jour de mesure » apparaît quand ça fait un mois.')}
        ${it('up', 'Sauvegarde', 'Une carte te le rappelle toutes les 2 semaines. Envoie le fichier dans Fichiers ou iCloud.')}
      </div>
      <a class="btn block mt16" href="rappels.ics" target="_blank" rel="noopener">Ajouter les rappels à mon calendrier</a>
      <div class="xs mute mt8">Trois rappels : le soir (note tes repas, écran coupé), le dimanche (point de la semaine), le premier dimanche du mois (mesure). Tu peux les supprimer dans Calendrier.</div>
      <h2>Bon à savoir</h2>
      <div class="card small"><ul class="tips">
        <li>Ouvre toujours l'appli depuis l'icône Forme de ton écran d'accueil (forme-psi-pied.vercel.app). L'aperçu dans Claude est une ancienne copie de démonstration.</li>
        <li>Le coach (bulle ronde en bas à droite) voit toutes tes données et se souvient de ce que tu lui dis.</li>
        <li>Les consignes du jour et l'analyse des repas demandent ta clé API (Réglages).</li></ul></div>`;
  });
  A.act({ 'guide-ok': () => { S.settings.guideSeen = 1; A.save(); A.nav('guide'); } });
  A.guideCard = () => (S.settings.guideSeen ? '' : `<button class="card tap mt16 row t-coach" style="gap:14px;width:100%;text-align:left" data-act="guide-ok"><span class="ic-bubble">${ic('dots')}</span><div class="grow"><div class="eyebrow">Nouveau</div><div class="small mt8" style="font-weight:600">Le board est dans l'onglet du bas à droite. Touche ici pour le mode d'emploi.</div></div>${ic('chev')}</button>`);
})();
