/* Board perso dans Forme : carte des bulles, une page par bulle, ligne du jour.
   Rien de sensible dans ce fichier (il est public) : tes données restent sur le téléphone.
   Le savoir (fiches sourcées) est dans js/savoir.js. */
(function () {
  const A = App, S = A.S, { esc, ic, fmt, $ } = A;
  S.daily = S.daily || {}; S.mood = S.mood || [];

  const SLEEP = 8.5;
  const TYPES = [['cours', 'Cours'], ['we', 'Week-end'], ['vac', 'Vacances'], ['stage', 'Stage']];
  const WORK = { cours: 60, we: 420, vac: 480, stage: 60 };
  const day = (k = A.dayKey()) => (S.daily[k] = S.daily[k] || {});
  const typeOf = (k = A.dayKey()) => {
    const d = S.daily[k]; if (d && d.type) return d.type;
    const wd = new Date(k + 'T12:00').getDay(); return wd === 0 || wd === 6 ? 'we' : 'cours';
  };
  const hm = (min) => { const h = Math.floor(min / 60), m = min % 60; return h ? `${h} h${m ? ' ' + String(m).padStart(2, '0') : ''}` : `${m} min`; };
  const hs = (h) => String(h).replace('.5', 'h30').replace(/^(\d+)$/, '$1 h');
  const lastDays = (n) => Array.from({ length: n }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (n - 1) + i); return A.dayKey(d); });
  const lvl = (v, ok, mid) => (v == null || isNaN(v) ? 0 : v >= ok ? 2 : v >= mid ? 1 : -1);
  const cls = (lv) => (lv === 2 ? 'ok' : lv === 1 ? 'mid' : lv === -1 ? 'low' : 'none');
  const LVL_TXT = { ok: 'Sur la ligne', mid: 'Presque', low: 'À corriger', none: 'Pas de données' };

  // ---------- État d'un jour ----------
  function status(k = A.dayKey()) {
    const d = S.daily[k] || {}, G = S.settings.goals, t = A.food.dayTotal(k);
    const sl = S.sleep.find((s) => s.day === k);
    const plan = k === A.dayKey() ? A.todayPlan() : null;
    const trained = S.workouts.some((w) => A.dayKey(w.start) === k) || S.runs.some((r) => A.dayKey(r.start) === k);
    const type = typeOf(k), wq = WORK[type];
    const s = {
      type, sleep: sl ? sl.h : null, sleepOk: sl ? sl.h >= SLEEP : null,
      kcal: t.kcal, kcalOk: t.kcal >= G.kcal * 0.95, p: t.p, pOk: t.p >= G.p * 0.95,
      plan, trained, rest: !!(plan && plan.type === 'rest'),
      work: d.work || 0, workQ: wq, workOk: (d.work || 0) >= wq,
      am: !!d.am, pm: !!d.pm,
    };
    s.done = [s.sleepOk, s.kcalOk, s.pOk, s.rest || s.trained, s.workOk, s.am && s.pm].filter(Boolean).length;
    return s;
  }

  // ---------- Socle de discipline (3 habitudes non négociables) ----------
  const planOf = (k) => { const v = (S.program.week || {})[new Date(k + 'T12:00').getDay()]; return v === 'rest' ? 'rest' : v === 'run' ? 'run' : v ? 'lift' : null; };
  function socle(k = A.dayKey()) {
    const sl = S.sleep.find((x) => x.day === k), meals = S.meals.filter((m) => A.dayKey(m.ts) === k).length;
    const trained = S.workouts.some((w) => A.dayKey(w.start) === k) || S.runs.some((r) => A.dayKey(r.start) === k);
    const p = planOf(k);
    const r = { sleep: !!sl && sl.h >= 8, logged: !!sl && meals >= 3, seance: trained || p === 'rest' || !p, meals };
    r.n = [r.sleep, r.logged, r.seance].filter(Boolean).length; r.ok = r.n === 3;
    return r;
  }
  const back = (i) => { const d = new Date(); d.setDate(d.getDate() - i); return A.dayKey(d); };
  function streak() {
    let i = socle(back(0)).ok ? 0 : 1, n = 0;
    while (n < 500 && socle(back(i)).ok) { n++; i++; }
    return n;
  }
  const missedTwice = () => !socle(back(1)).ok && !socle(back(2)).ok && S.sleep.some((x) => x.day <= back(3));
  A.board_socle = socle;

  function qring(v, n, lab = 'quotas') {
    const r = 64, C = 2 * Math.PI * r, f = Math.min(1, v / n);
    return `<div class="ring"><svg viewBox="0 0 150 150"><circle cx="75" cy="75" r="${r}" style="stroke:var(--line)" stroke-width="10" fill="none"/>
      <circle cx="75" cy="75" r="${r}" style="stroke:var(--ring)" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - f)}"/></svg>
      <div class="c"><b>${v}/${n}</b><span class="mute xs">${lab}</span></div></div>`;
  }
  // ---------- Accueil : carte compacte ----------
  function card() {
    const s = status(), d = S.daily[A.dayKey()] || {}, so = socle(), st = streak();
    const focus = missedTwice() ? 'Deux jours ratés : aujourd\'hui, juste le socle. Rien d\'autre.' : d.tips ? d.tips.focus : s.sleep == null ? 'Note ta nuit pour recevoir ta ligne du jour.' : 'Touche pour voir tes quotas.';
    return `<div class="card tap mt16 t-coach row" style="gap:16px" data-act="nav" data-to="ligne" id="ligne-card">
      <div class="ring-sm">${qring(so.n, 3, 'socle')}</div>
      <div class="grow"><div class="eyebrow">Série · ${st} jour${st > 1 ? 's' : ''}</div><div class="mt8" style="font-weight:600;line-height:1.35">${esc(focus)}</div></div>${ic('chev')}</div>
      <button class="card tap mt16 row" style="gap:14px;width:100%;text-align:left" data-act="nav" data-to="carte">
        <span class="mini-map">${miniMap()}</span><div class="grow"><div class="eyebrow">Mon board</div><div class="mute small mt8">9 bulles · ${branches().filter((b) => b.lv === -1).length} à corriger</div></div>${ic('chev')}</button>`;
  }

  // ---------- Page Ligne du jour ----------
  A.route('ligne', () => {
    const k = A.dayKey(), s = status(k), d = S.daily[k] || {}, G = S.settings.goals;
    const tile = (ok, label, big, small, extra = '') => `<div class="card tile ${ok === true ? 'ok' : ok === false ? 'no' : ''}"><div class="row between"><div class="eyebrow">${label}</div><span class="q-dot ${ok ? 'ok' : ok === false ? 'no' : ''}">${ok ? ic('check') : ''}</span></div>
      <div class="tile-v">${big}</div><div class="mute small">${small}</div>${extra}</div>`;
    const seance = s.rest ? 'Repos' : s.trained ? 'Faite' : s.plan ? (s.plan.type === 'run' ? 'Course' : 'Muscu') : 'Libre';
    const seanceSub = s.plan && s.plan.type === 'lift' ? esc(s.plan.day.name) : s.plan && s.plan.type === 'run' ? 'Facile, zone 2' : '';
    return `
      <div class="row between"><button class="icon-btn" data-act="back">${ic('back')}</button><div class="eyebrow">${A.dateFR(Date.now(), { weekday: 'long', day: 'numeric', month: 'long' })}</div><span style="width:44px"></span></div>
      <h1 class="mt8">Ligne du jour</h1>
      ${socleCard()}
      <div class="seg mt16">${TYPES.map(([v, l]) => `<button class="${s.type === v ? 'on' : ''}" data-act="bd-type" data-v="${v}">${l}</button>`).join('')}</div>
      <div class="card mt16 t-coach">
        ${d.tips ? `<div class="eyebrow">La priorité</div><h3 class="mt8" style="font-size:19px;line-height:1.3">${esc(d.tips.focus)}</h3><ul class="tips">${d.tips.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`
          : `<div class="eyebrow">La priorité</div><div class="mute small mt8">${s.sleep == null ? 'Note ta nuit : tes consignes se calculent toutes seules ensuite.' : 'Tes consignes, calculées à partir de ta nuit, de tes repas et de ta dernière séance.'}</div>
             <button class="btn sm block mt16" data-act="bd-tips" id="bd-tips">Calculer mes consignes</button>`}
      </div>
      <div class="grid2 mt16">
        ${tile(s.sleepOk, 'Sommeil', s.sleep != null ? hs(s.sleep) : '—', 'objectif 8h30', s.sleep == null ? `<button class="btn sm ghost block mt8" data-act="nav" data-to="home">Noter</button>` : '')}
        ${tile(s.trained || s.rest || null, 'Séance', seance, seanceSub)}
        ${tile(s.kcalOk || null, 'Calories', fmt(s.kcal), `sur ${fmt(G.kcal)} kcal`)}
        ${tile(s.pOk || null, 'Protéines', fmt(s.p) + ' g', `sur ${G.p} g`)}
        ${tile(s.workOk || null, 'Travail', hm(s.work), `sur ${hm(s.workQ)}`, `<div class="q-step mt8"><button data-act="bd-work" data-d="-30">− 30</button><button data-act="bd-work" data-d="30">+ 30</button></div>`)}
        ${tile(s.am && s.pm || null, 'Peau', `${(s.am ? 1 : 0) + (s.pm ? 1 : 0)}/2`, 'matin et soir', `<div class="q-step mt8"><button class="${s.am ? 'on' : ''}" data-act="bd-skin" data-v="am">Matin</button><button class="${s.pm ? 'on' : ''}" data-act="bd-skin" data-v="pm">Soir</button></div>`)}
      </div>
      <div class="card mt16"><div class="eyebrow">Les deux ancres</div>
        <div class="q-row mt8"><span class="grow">Lever</span><b>${s.type === 'we' ? '8 h max' : '7 h'}</b></div>
        <div class="q-row"><span class="grow">Au lit, écran coupé</span><b>${s.type === 'we' ? '23 h 15' : '22 h 15'}</b></div></div>`;
  });

  function socleCard() {
    const so = socle(), st = streak(), goal = 66;
    const dots = Array.from({ length: 14 }, (_, i) => { const k = back(13 - i), x = socle(k); return `<span class="sd ${x.ok ? 'ok' : x.n ? 'mid' : ''} ${i === 13 ? 'today' : ''}" title="${k}"></span>`; }).join('');
    const row = (ok, t, sub) => `<div class="q-row"><span class="q-dot ${ok ? 'ok' : ''}">${ok ? ic('check') : ''}</span><span class="grow">${t}</span><span class="small mute">${sub}</span></div>`;
    return `<div class="card mt16"><div class="row between"><div class="eyebrow">Le socle · cette année</div><b class="tnum">${st} j</b></div>
      <div class="small mute mt8">3 habitudes, tous les jours. Le reste est du bonus.</div>
      <div class="q-list mt8">
        ${row(so.sleep, 'Dormir 8 h minimum', 'nuit notée')}
        ${row(so.logged, 'Tout noter', `nuit + ${Math.min(so.meals, 3)}/3 repas`)}
        ${row(so.seance, 'Séance du programme', planOf(A.dayKey()) === 'rest' ? 'repos' : '')}
      </div>
      <div class="sdots mt16">${dots}</div><div class="xs mute mt8">14 derniers jours</div>
      <div class="mt16"><div class="row between small"><span>Ancrage de l'habitude</span><b class="tnum">${Math.min(st, goal)}/${goal} j</b></div><div class="bar mt8"><i style="width:${Math.min(100, st / goal * 100)}%"></i></div></div>
      ${missedTwice() ? '<div class="small mt16" style="color:#d9534f">Deux jours ratés de suite : aujourd\'hui, uniquement le socle.</div>' : '<div class="xs mute mt16">Règle : un jour raté ne compte pas. Deux jours ratés de suite, jamais.</div>'}</div>`;
  }

  // ---------- Consignes du jour ----------
  let ligne = null;
  async function loadLigne() {
    if (ligne) return ligne;
    try { ligne = await (await fetch('coach/LIGNE.md')).text(); } catch (e) { ligne = 'Quotas : sommeil 8h30, 2840 kcal, 140 g de protéines, séance du programme, travail selon le jour, routine peau.'; }
    return ligne;
  }
  const TIPS = { type: 'object', additionalProperties: false, required: ['focus', 'items'],
    properties: { focus: { type: 'string' }, items: { type: 'array', items: { type: 'string' } } } };
  let busy = false;
  async function tips(auto) {
    if (busy) return; busy = true;
    const b = $('#bd-tips'); if (b) { b.disabled = true; b.innerHTML = '<span class="spinner" style="width:16px;height:16px"></span> Calcul de ta ligne…'; }
    const k = A.dayKey(), s = status(k);
    try {
      const sys = `Tu es son directeur perso. Tu lui donnes la ligne du jour : ce qu'il doit faire aujourd'hui, ajusté à ses données d'hier et de cette nuit.
${await loadLigne()}

Règles de réponse :
- Tutoiement, phrases courtes, zéro morale, zéro délai, jamais d'horaires heure par heure (seulement les deux ancres si utile).
- Appuie-toi sur ses chiffres réels (nuit, repas d'hier, dernière séance, progression, moral). S'il manque une donnée, ne l'invente pas.
- focus : une phrase, la priorité du jour. items : 2 à 4 consignes concrètes et faisables aujourd'hui (quoi, combien).
- Jamais le mot « IA », pas d'emoji étoile, jamais la tournure « ce n'est pas X, c'est Y ».`;
      const txt = `${A.coachData()}

AUJOURD'HUI : jour de type « ${TYPES.find((t) => t[0] === s.type)[1]} ». Nuit : ${s.sleep != null ? s.sleep + ' h' : 'pas encore notée'}. Séance prévue : ${s.rest ? 'repos' : s.plan ? (s.plan.type === 'run' ? 'course facile' : s.plan.day.name) : 'aucune'}${s.trained ? ' (déjà faite)' : ''}. Quota de travail : ${hm(s.workQ)}.`;
      const r = await A.ai.ask({ system: sys, content: [{ type: 'text', text: txt }], schema: TIPS, maxTokens: 4000 });
      day(k).tips = { ts: Date.now(), focus: r.focus, items: r.items.slice(0, 4) }; A.save();
      if (/^#?(home|ligne)?$/.test(location.hash.replace('#', '')) || location.hash === '#ligne') A.render(true);
    } catch (e) {
      if (!auto) A.toast(e.message, 4000);
      const b2 = $('#bd-tips'); if (b2) { b2.disabled = false; b2.textContent = 'Calculer mes consignes'; }
    }
    busy = false;
  }
  A.route('home:after', () => {
    const k = A.dayKey(), d = S.daily[k] || {};
    if (S.settings.apiKey && !d.tips && !d.tried && S.sleep.some((s) => s.day === k)) { day(k).tried = 1; A.save(); tips(true); }
  });

  A.act({
    'bd-type': (el) => { day().type = el.dataset.v; delete day().tips; delete day().tried; A.save(); A.render(true); },
    'bd-work': (el) => { const d = day(); d.work = Math.max(0, (d.work || 0) + +el.dataset.d); A.save(); A.render(true); },
    'bd-skin': (el) => { const d = day(); d[el.dataset.v] = !d[el.dataset.v]; A.save(); A.render(true); },
    'bd-tips': () => tips(false),
  });

  // ---------- Données pour le coach ----------
  function data() {
    const ds = lastDays(7).filter((k) => S.daily[k]);
    const lines = ds.map((k) => { const s = status(k); return `${k} (${s.type}) : travail ${hm(s.work)} / ${hm(s.workQ)}, peau ${s.am ? 'matin ' : ''}${s.pm ? 'soir' : ''}${!s.am && !s.pm ? 'non' : ''}`; });
    const m = S.mood.slice(-4).map((x) => `${A.dayKey(x.ts)} : énergie ${x.e}/10, motivation ${x.m}/10, stress ${x.s}/10${x.t ? ' — ' + x.t : ''}`);
    const soc = lastDays(7).map((k) => `${k} ${socle(k).n}/3`).join(', ');
    return `SOCLE (sommeil 8 h, tout noter, séance) : ${soc} — série actuelle ${streak()} j
QUOTAS (7 j) : ${lines.join(' ; ') || 'non notés'}
MENTAL (derniers relevés) : ${m.join(' ; ') || 'non noté'}`;
  }

  // ---------- Les 9 bulles ----------
  const POLES = { corps: 'Corps', apparence: 'Apparence', esprit: 'Esprit', avenir: 'Avenir' };
  function branches() {
    const d7 = lastDays(7), G = S.settings.goals;
    const sl = S.sleep.filter((s) => d7.includes(s.day)), avgS = sl.length ? sl.reduce((m, s) => m + s.h, 0) / sl.length : null;
    const good = sl.filter((s) => s.h >= SLEEP).length;
    const kd = d7.map((k) => A.food.dayTotal(k)).filter((t) => t.kcal > 0);
    const avgK = kd.length ? kd.reduce((m, t) => m + t.kcal, 0) / kd.length : null, avgP = kd.length ? kd.reduce((m, t) => m + t.p, 0) / kd.length : null;
    const wts = S.weights.slice().sort((a, b) => a.ts - b.ts), w1 = wts[wts.length - 1], w0 = wts.find((w) => w.ts >= Date.now() - 21 * 864e5);
    const trendRaw = w1 && w0 && w1 !== w0 ? (w1.kg - w0.kg) / Math.max(1, (w1.ts - w0.ts) / (7 * 864e5)) : null;
    const ws = A.weightSlope ? A.weightSlope() : undefined, trend = ws === undefined ? trendRaw : ws;
    const wk0 = A.startOfWeek();
    const lifts = S.workouts.filter((w) => w.start >= wk0), runs = S.runs.filter((r) => r.start >= wk0);
    const planned = Object.values(S.program.week || {}).filter((v) => v && v !== 'rest').length;
    const elapsed = Object.entries(S.program.week || {}).filter(([wd, v]) => v && v !== 'rest' && ((+wd + 6) % 7) <= ((new Date().getDay() + 6) % 7)).length;
    const vol = lifts.reduce((m, w) => m + A.train.wVol(w), 0) / 1000, km = runs.reduce((m, r) => m + r.dist, 0) / 1000;
    const tracked = d7.filter((k) => S.daily[k]);
    const work = tracked.reduce((m, k) => m + (S.daily[k].work || 0), 0), workQ = tracked.reduce((m, k) => m + WORK[typeOf(k)], 0);
    const pm = tracked.filter((k) => S.daily[k].pm).length, am = tracked.filter((k) => S.daily[k].am).length;
    const mood = S.mood[S.mood.length - 1];
    const ss = A.sleepStats ? A.sleepStats(lastDays(14)) : {};
    const rg = (x) => (x == null ? '—' : x < 30 ? '± ' + Math.round(x) + ' min ✓' : '± ' + Math.round(x) + ' min');
    const phm = (S.photos || []).filter((p) => p.m === A.dayKey().slice(0, 7)).length;
    const mo = (S.money || []).slice().sort((a, b) => (a.m < b.m ? 1 : -1))[0];
    return [
      { id: 'sommeil', n: 'Sommeil', p: 'corps', cats: ['sommeil'], lv: lvl(avgS, SLEEP, 7.5),
        m: [['Moyenne 7 j', avgS != null ? hs(Math.round(avgS * 2) / 2) : '—'], ['Nuits à 8h30+', sl.length ? `${good}/${sl.length}` : '—'], ['Régularité lever', rg(ss.wakeSd)], ['Régularité coucher', rg(ss.bedSd)]],
        r: ['8 h 30 minimum par nuit : le levier n°1 cette année, avant une séance de plus.', 'Lever à heure fixe : 7 h en semaine, 8 h maximum le week-end (moins d\'1 h d\'écart).', '10 à 30 min de lumière dehors dans l\'heure qui suit le lever.', 'Plus de caféine après 14 h.', 'Chambre fraîche et noire : masque de nuit et bouchons en mousse à l\'internat. Téléphone hors du lit.'] },
      { id: 'nutrition', n: 'Nutrition', p: 'corps', cats: ['diete', 'macros', 'complements', 'boissons', 'cantine', 'cuisine'], lv: Math.min(lvl(avgK, G.kcal * 0.95, G.kcal * 0.85), avgP == null ? 0 : lvl(avgP, G.p * 0.95, G.p * 0.8)),
        m: [['Calories moy.', avgK != null ? fmt(avgK) : '—'], ['Protéines moy.', avgP != null ? fmt(avgP) + ' g' : '—'], ['Poids', w1 ? fmt(w1.kg, 1) + ' kg' : '—'], ['Tendance', trend != null ? (trend >= 0 ? '+' : '') + fmt(trend, 2) + ' kg/sem' : '—']],
        r: [`${fmt(G.kcal)} kcal et ${G.p} g de protéines, en 4 prises de 30-40 g. Moyenne de poids sous +0,15 kg/sem sur 3 semaines : +150 kcal.`, 'Cantine : double féculent, toute la protéine, le laitage, 1-2 pains. Plus 2 collations (pain + beurre de cacahuète + banane + skyr ; fromage blanc + avoine le soir).', 'Créatine monohydrate 3-5 g par jour (à valider avec tes parents). Vitamine D d\'octobre à mars.', 'L\'an prochain : base méditerranéenne flexible, 80-90 % d\'aliments bruts, batch cooking le dimanche.'] },
      { id: 'entrainement', n: 'Entraînement', p: 'corps', cats: ['entrainement', 'course', 'recup', 'hormones'], lv: elapsed ? lvl((lifts.length + runs.length) / elapsed, 1, 0.6) : 0,
        m: [['Séances semaine', `${lifts.length + runs.length}/${planned}`], ['Volume muscu', fmt(vol, 1) + ' t'], ['Course', fmt(km, 1) + ' km'], ['Programme', 'V3']],
        r: ['Pour le V : 12-16 séries de dos et 8-12 séries d\'élévations latérales par semaine. Garde 10 séries de jambes.', 'Arrête tes séries à 1-3 reps de l\'échec ; l\'échec seulement sur la dernière série d\'isolation.', 'Course facile loin des jambes (autre jour, ou 6 h après). Tu dois pouvoir parler en phrases.', '10-15 min de renfo genoux 2-3 fois par semaine (fentes, squats sur une jambe, Nordic).', 'Pas de bain froid dans les 4 h après la muscu.'] },
      { id: 'visage', n: 'Visage & peau', p: 'apparence', cats: ['visage', 'peau', 'cheveux', 'dents'], lv: tracked.length ? lvl(pm / tracked.length, 0.85, 0.5) : 0,
        m: [['Routine soir', tracked.length ? `${pm}/${tracked.length} j` : '—'], ['Routine matin', tracked.length ? `${am}/${tracked.length} j` : '—']],
        r: ['Matin et soir : nettoyant doux (ou eau le matin) puis crème aux céramides sur peau encore humide.', 'SPF 30 minimum chaque matin, visage, cou, oreilles. C\'est le seul vrai anti-âge.', 'Rasage après la douche, lame neuve, sens du poil, une passe. Ou barbe courte à la tondeuse (2-3 mm).', 'Dents : 2 min deux fois par jour, fluor 1 450 ppm, brossettes le soir. Pas de blanchiment avant 18 ans.'] },
      { id: 'style', n: 'Style & hygiène', p: 'apparence', cats: ['posture', 'style', 'hygiene'], lv: 0,
        m: [['Photos du mois', phm ? `${phm}/6` : '—']],
        r: ['Vêtements ajustés aux épaules (couture sur l\'os), manches au poignet, slim ou droit sans plis à la cheville. Superpose pour donner du volume au buste.', 'Posture : 3 fois par semaine rentrés de menton, face pulls, étirement des pectoraux.', 'Douche après le sport, anti-transpirant le soir, linge propre chaque jour. Parfum : 2 pulvérisations maximum.', 'Coiffeur toutes les 4-6 semaines, du volume sur le dessus.', 'Une photo par mois (face, dos, profil, même lumière).'] },
      { id: 'mental', n: 'Mental', p: 'esprit', cats: ['mental'], mood: true, lv: mood ? lvl(Math.min(mood.e, mood.m, 10 - mood.s), 7, 5) : 0,
        m: mood ? [['Énergie', mood.e + '/10'], ['Motivation', mood.m + '/10'], ['Stress', mood.s + '/10'], ['Relevé', A.dateFR(mood.ts, { day: 'numeric', month: 'short' })]] : [['Dernier relevé', '—']],
        r: ['Énergie basse 2 semaines de suite : on regarde d\'abord le sommeil, puis les calories.', 'Mauvaise journée : moitié du travail, séance courte, rien d\'autre ne saute.', '2-3 moments par semaine avec des amis ou ta famille, sans écran ni business.', 'Pendant le travail, téléphone dans une autre pièce, notifications coupées.'] },
      { id: 'travail', n: 'Travail', p: 'esprit', cats: ['travail'], lv: workQ ? lvl(work / workQ, 0.9, 0.6) : 0,
        m: [['7 derniers jours', workQ ? hm(work) : '—'], ['Quota sur ces jours', workQ ? hm(workQ) : '—'], ['Aujourd\'hui', hm(WORK[typeOf()])]],
        r: ['Quotas en heures réelles, placées quand tu veux : cours 1 h, week-end 7 h, vacances 8 h, stage 1 h.', 'Le travail profond se fait en blocs de 60-90 min, 3-4 h maximum par jour. Le reste, en tâches légères.', 'Démarre avec un « si… alors… » : « si je rentre de cours, alors 1 h de business avant le téléphone ».', 'L\'an prochain : 1 jour off complet par semaine et une heure fixe de fin de journée.', 'Le sommeil passe avant le quota.'] },
      { id: 'argent', n: 'Argent', p: 'avenir', cats: [], lv: 0,
        m: [['Dernier mois', mo ? esc(mo.m) : '—'], ['Gardé', mo && mo.in ? Math.round(((mo.in - mo.out) / mo.in) * 100) + ' %' : '—']],
        r: ['Note tes entrées et sorties une fois par mois, ici. Ça reste sur ton téléphone.', 'Dès qu\'il y a un revenu : une part fixe mise de côté en premier, le reste se dépense.', 'Phase 2 : budget mensuel posé (loyer, courses, transport) avant de quitter la maison.'] },
      { id: 'admin', n: 'Admin', p: 'avenir', cats: [], lv: 0,
        m: [['Bac', 'Fin d\'année'], ['Stage', '2 mois et +'], ['Permis', 'Dès janvier']],
        r: [] },
    ];
  }

  // ---------- Carte ----------
  function layout(B, cx, cy, R) {
    return B.map((b, i) => { const a = (-90 + i * (360 / B.length)) * Math.PI / 180; return { ...b, x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) }; });
  }
  function miniMap() {
    const pos = layout(branches(), 30, 30, 21);
    return `<svg viewBox="0 0 60 60" class="map">${pos.map((p) => `<line x1="30" y1="30" x2="${p.x}" y2="${p.y}" class="m-l"/>`).join('')}<circle cx="30" cy="30" r="7" class="m-c"/>${pos.map((p) => `<circle cx="${p.x}" cy="${p.y}" r="5" class="m-dot ${cls(p.lv)} p-${p.p}"/>`).join('')}</svg>`;
  }
  A.route('carte', () => {
    const B = branches(), cx = 190, cy = 190, R = 138;
    const pos = layout(B, cx, cy, R);
    const label = (n) => { const w = n.split(' '); return w.length > 1 && n.length > 10 ? [w.slice(0, -1).join(' '), w[w.length - 1]] : [n]; };
    return `
      <div class="eyebrow" style="margin-top:8px">Phase 1 · Internat</div>
      <h1 class="mt8">Mon board</h1>
      <div class="small mute mt8">Touche une bulle pour voir tes chiffres, la ligne à suivre et les fiches.</div>
      <div class="map-wrap mt16"><svg viewBox="0 0 380 380" class="map">
        ${pos.map((p) => `<line x1="${cx}" y1="${cy}" x2="${p.x}" y2="${p.y}" class="m-l"/>`).join('')}
        <circle cx="${cx}" cy="${cy}" r="40" class="m-c"/><text x="${cx}" y="${cy + 6}" class="m-ct">Moi</text>
        ${pos.map((p) => { const L = label(p.n); return `<g class="m-n ${cls(p.lv)} p-${p.p}" data-act="nav" data-to="b/${p.id}"><circle cx="${p.x}" cy="${p.y}" r="34"/>${L.map((t, i) => `<text x="${p.x}" y="${p.y + 4 + (i - (L.length - 1) / 2) * 13}">${esc(t)}</text>`).join('')}</g>`; }).join('')}
      </svg></div>
      <div class="row xs mute" style="gap:14px;justify-content:center;flex-wrap:wrap"><span><i class="lg ok"></i>Sur la ligne</span><span><i class="lg mid"></i>Presque</span><span><i class="lg low"></i>À corriger</span><span><i class="lg"></i>Pas de données</span></div>
      ${A.boardTop ? A.boardTop() : ''}
      ${Object.entries(POLES).map(([pk, pn]) => `<h2>${pn}</h2><div class="grid2">${B.filter((b) => b.p === pk).map((b) => `<button class="card tap bub p-${pk}" data-act="nav" data-to="b/${b.id}"><span class="lg ${cls(b.lv)}"></span><h3 class="mt8">${esc(b.n)}</h3><div class="mute small">${esc(b.m[0][1])}</div></button>`).join('')}</div>`).join('')}`;
  });

  // ---------- Page d'une bulle ----------
  const V = { Solide: 'ok', Moyen: 'mid', Faible: 'weak', Mythe: 'myth', Risque: 'low' };
  const savoir = (b) => (window.SAVOIR || []).filter((x) => b.cats.includes(x.cat));
  const filt = {};
  const CAT = { diete: 'Diète', macros: 'Calories et macros', complements: 'Compléments', boissons: 'Boissons', cantine: 'Internat', cuisine: 'Cuisine (l\'an prochain)',
    entrainement: 'Muscu', course: 'Course et agilité', recup: 'Récupération', hormones: 'Hormones', sommeil: 'Sommeil', visage: 'Visage', peau: 'Peau', cheveux: 'Cheveux', dents: 'Dents',
    posture: 'Posture', style: 'Style', hygiene: 'Hygiène', mental: 'Mental', travail: 'Travail' };
  const ORDER = { Risque: 0, Solide: 1, Moyen: 2, Faible: 3, Mythe: 4 };
  function fact(x) {
    return `<details class="fact"><summary><span class="vb ${V[x.v] || 'weak'}">${esc(x.v)}</span><span class="grow">${esc(x.t)}</span>${ic('chev')}</summary>
      <div class="fact-b"><div>${esc(x.do)}</div><div class="small mute mt8">${esc(x.why)}</div>${(x.src || []).length ? `<div class="xs mt8">${x.src.map((u, i) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">Source ${i + 1}</a>`).join(' · ')}</div>` : ''}</div></details>`;
  }
  function groups(list) {
    if (!list.length) return '<div class="card empty mt16">Rien dans ce filtre.</div>';
    const g = {}; list.forEach((x) => (g[x.cat] = g[x.cat] || []).push(x));
    return Object.entries(g).map(([c, xs]) => `<div class="card fgroup mt16"><div class="row between"><div class="eyebrow">${esc(CAT[c] || c)}</div><span class="xs mute">${xs.length}</span></div>
      ${xs.sort((a, b) => ORDER[a.v] - ORDER[b.v]).map(fact).join('')}</div>`).join('');
  }
  A.route('b', (id) => {
    const B = branches(), b = B.find((x) => x.id === id) || B[0];
    const all = savoir(b), f = filt[b.id] || 'now';
    const list = all.filter((x) => (f === 'now' ? x.ph !== '2' && x.v !== 'Mythe' && x.v !== 'Risque' : f === 'p2' ? x.ph === '2' : f === 'myth' ? x.v === 'Mythe' || x.v === 'Risque' : true));
    const k = cls(b.lv);
    return `
      <div class="row between"><button class="icon-btn" data-act="back">${ic('back')}</button><div class="eyebrow">${POLES[b.p]}</div><span style="width:44px"></span></div>
      <div class="bub-head p-${b.p}"><h1>${esc(b.n)}</h1><span class="pill ${k}"><i class="lg ${k}"></i>${LVL_TXT[k]}</span></div>
      <div class="grid2 mt16">${b.m.map((x) => `<div class="card tile"><div class="eyebrow">${esc(x[0])}</div><div class="tile-v">${esc(x[1])}</div></div>`).join('')}</div>
      ${b.mood ? `<button class="btn block mt16" data-act="bd-mood">Noter comment je me sens</button>` : ''}
      ${b.r.length ? `<h2>La ligne</h2><div class="col">${b.r.map((x, i) => `<div class="card rule"><span class="rule-n">${i + 1}</span><div>${esc(x)}</div></div>`).join('')}</div>` : ''}
      ${A.bExtra && A.bExtra[b.id] ? A.bExtra[b.id]() : ''}
      ${all.length ? `<h2>À savoir <span class="mute small">(${all.length} fiches)</span></h2>
        <div class="seg">${[['now', 'À faire'], ['p2', 'L\'an prochain'], ['myth', 'Pièges'], ['all', 'Tout']].map(([v, l]) => `<button class="${f === v ? 'on' : ''}" data-act="bd-f" data-id="${b.id}" data-v="${v}">${l}</button>`).join('')}</div>
        ${groups(list)}` : ''}`;
  });

  A.act({
    'bd-f': (el) => { filt[el.dataset.id] = el.dataset.v; A.render(true); },
    'bd-mood': () => {
      const sc = (k, l) => `<div class="mt16"><div class="small mute">${l}</div><div class="chips mt8 tm0">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((v) => `<button class="chip" data-act="bd-mv" data-k="${k}" data-v="${v}">${v}</button>`).join('')}</div></div>`;
      A.sheet(`<h3 style="font-size:20px">Comment tu te sens cette semaine ?</h3>${sc('e', 'Énergie')}${sc('m', 'Motivation')}${sc('s', 'Stress')}
        <textarea id="bd-mt" rows="2" class="mt16" placeholder="Une phrase (facultatif)"></textarea>
        <button class="btn block mt16" data-act="bd-msave">Enregistrer</button>`);
    },
    'bd-mv': (el) => { el.parentNode.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', c === el)); },
    'bd-msave': () => {
      const v = (k) => { const c = document.querySelector(`#sheet .chip.on[data-k="${k}"]`); return c ? +c.dataset.v : null; };
      const e = v('e'), m = v('m'), s = v('s'); if (!e || !m || !s) return A.toast('Choisis les 3 notes');
      S.mood.push({ ts: Date.now(), e, m, s, t: ($('#bd-mt').value || '').trim() }); A.save();
      A.closeSheet(); A.render(true); A.toast('Noté');
    },
  });

  A.board = { card, data, status };
})();
