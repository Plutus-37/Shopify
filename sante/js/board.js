/* Board perso dans Forme : ligne du jour (quotas) + carte des branches.
   Rien de sensible dans ce fichier (il est public) : les données restent sur le téléphone. */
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

  // ---------- État du jour ----------
  function status(k = A.dayKey()) {
    const d = S.daily[k] || {}, G = S.settings.goals, t = A.food.dayTotal(k);
    const sl = S.sleep.find((s) => s.day === k);
    const plan = k === A.dayKey() ? A.todayPlan() : null;
    const trained = S.workouts.some((w) => A.dayKey(w.start) === k) || S.runs.some((r) => A.dayKey(r.start) === k);
    const type = typeOf(k), wq = WORK[type];
    return {
      type, sleep: sl ? sl.h : null, sleepOk: sl ? sl.h >= SLEEP : null,
      kcal: t.kcal, kcalOk: t.kcal >= G.kcal * 0.95, p: t.p, pOk: t.p >= G.p * 0.95,
      plan, trained, rest: plan && plan.type === 'rest',
      work: d.work || 0, workQ: wq, workOk: (d.work || 0) >= wq,
      am: !!d.am, pm: !!d.pm,
    };
  }

  // ---------- Carte d'accueil ----------
  function card() {
    const k = A.dayKey(), s = status(k), d = S.daily[k] || {}, G = S.settings.goals;
    const row = (ok, label, val, extra = '') => `<div class="q-row"><span class="q-dot ${ok === true ? 'ok' : ok === false ? 'no' : ''}">${ok ? ic('check') : ''}</span><span class="grow">${label}</span><span class="tnum small">${val}</span>${extra}</div>`;
    const seance = s.rest ? 'Repos' : s.trained ? 'Faite' : s.plan ? (s.plan.type === 'run' ? 'Course facile' : esc(s.plan.day.name)) : 'Au choix';
    const tips = d.tips;
    return `<div class="card mt16 t-coach" id="ligne">
      <div class="row between"><div class="eyebrow">Ligne du jour</div><button class="small link" data-act="nav" data-to="carte">Carte</button></div>
      <div class="chips mt8 tm0">${TYPES.map(([v, l]) => `<button class="chip ${s.type === v ? 'on' : ''}" data-act="bd-type" data-v="${v}">${l}</button>`).join('')}</div>
      <div class="q-list mt8">
        ${row(s.sleepOk, 'Sommeil', `${s.sleep != null ? hs(s.sleep) : '—'} / 8h30`)}
        ${row(s.kcalOk || null, 'Calories', `${fmt(s.kcal)} / ${fmt(G.kcal)}`)}
        ${row(s.pOk || null, 'Protéines', `${fmt(s.p)} / ${G.p} g`)}
        ${row(s.rest || s.trained || null, 'Séance', seance)}
        ${row(s.workOk || null, 'Travail', `${hm(s.work)} / ${hm(s.workQ)}`, `<span class="q-step"><button data-act="bd-work" data-d="-30">−</button><button data-act="bd-work" data-d="30">+</button></span>`)}
        ${row(s.am && s.pm || null, 'Peau', '', `<span class="q-step"><button class="${s.am ? 'on' : ''}" data-act="bd-skin" data-v="am">Matin</button><button class="${s.pm ? 'on' : ''}" data-act="bd-skin" data-v="pm">Soir</button></span>`)}
      </div>
      ${tips ? `<div class="mt16"><b>${esc(tips.focus)}</b><ul class="tips">${tips.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`
        : `<button class="btn sm ghost block mt16" data-act="bd-tips" id="bd-tips">Consignes du jour</button>`}
    </div>`;
  }

  // ---------- Consignes du jour (Claude) ----------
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
- Appuie-toi sur ses chiffres réels (nuit, repas d'hier, dernière séance, progression). S'il manque une donnée, ne l'invente pas.
- focus : une phrase, la priorité du jour. items : 2 à 4 consignes concrètes et faisables aujourd'hui (quoi, combien).
- Jamais le mot « IA », pas d'emoji étoile, jamais la tournure « ce n'est pas X, c'est Y ».`;
      const txt = `${A.coachData()}

AUJOURD'HUI : jour de type « ${TYPES.find((t) => t[0] === s.type)[1]} ». Nuit : ${s.sleep != null ? s.sleep + ' h' : 'pas encore notée'}. Séance prévue : ${s.rest ? 'repos' : s.plan ? (s.plan.type === 'run' ? 'course facile' : s.plan.day.name) : 'aucune'}${s.trained ? ' (déjà faite)' : ''}. Quota de travail : ${hm(s.workQ)}.`;
      const r = await A.ai.ask({ system: sys, content: [{ type: 'text', text: txt }], schema: TIPS, maxTokens: 4000 });
      day(k).tips = { ts: Date.now(), focus: r.focus, items: r.items.slice(0, 4) }; A.save();
      if (location.hash === '' || location.hash === '#home') A.render(true);
    } catch (e) {
      if (!auto) A.toast(e.message, 4000);
      const b2 = $('#bd-tips'); if (b2) { b2.disabled = false; b2.textContent = 'Consignes du jour'; }
    }
    busy = false;
  }
  // Calcul automatique une fois par jour, dès que la nuit est notée
  A.route('home:after', () => {
    const k = A.dayKey(), d = S.daily[k] || {};
    if (S.settings.apiKey && !d.tips && !d.tried && S.sleep.some((s) => s.day === k)) { day(k).tried = 1; A.save(); tips(true); }
  });

  A.act({
    'bd-type': (el) => { day().type = el.dataset.v; delete day().tips; A.save(); A.render(true); },
    'bd-work': (el) => { const d = day(); d.work = Math.max(0, (d.work || 0) + +el.dataset.d); A.save(); A.render(true); },
    'bd-skin': (el) => { const d = day(); d[el.dataset.v] = !d[el.dataset.v]; A.save(); A.render(true); },
    'bd-tips': () => tips(false),
  });

  // ---------- Données pour le coach ----------
  function data() {
    const ds = lastDays(7).filter((k) => S.daily[k]);
    const lines = ds.map((k) => { const s = status(k); return `${k} (${s.type}) : travail ${hm(s.work)} / ${hm(s.workQ)}, peau ${s.am ? 'matin ' : ''}${s.pm ? 'soir' : ''}${!s.am && !s.pm ? 'non' : ''}`; });
    const m = S.mood.slice(-4).map((x) => `${A.dayKey(x.ts)} : énergie ${x.e}/10, motivation ${x.m}/10, stress ${x.s}/10${x.t ? ' — ' + x.t : ''}`);
    return `QUOTAS (7 j) : ${lines.join(' ; ') || 'non notés'}
MENTAL (derniers relevés) : ${m.join(' ; ') || 'non noté'}`;
  }

  // ---------- Carte ----------
  function branches() {
    const days7 = lastDays(7);
    const sl = S.sleep.filter((s) => days7.includes(s.day)), avgS = sl.length ? sl.reduce((m, s) => m + s.h, 0) / sl.length : null;
    const kd = days7.map((k) => A.food.dayTotal(k)).filter((t) => t.kcal > 0);
    const avgK = kd.length ? kd.reduce((m, t) => m + t.kcal, 0) / kd.length : null, avgP = kd.length ? kd.reduce((m, t) => m + t.p, 0) / kd.length : null;
    const wk0 = A.startOfWeek();
    const sess = S.workouts.filter((w) => w.start >= wk0).length + S.runs.filter((r) => r.start >= wk0).length;
    const planned = Object.values(S.program.week || {}).filter((v) => v && v !== 'rest').length;
    const tracked = days7.filter((k) => S.daily[k]);
    const work = tracked.reduce((m, k) => m + (S.daily[k].work || 0), 0), workQ = tracked.reduce((m, k) => m + WORK[typeOf(k)], 0);
    const skin = tracked.filter((k) => S.daily[k].pm).length, skinN = tracked.length;
    const mood = S.mood[S.mood.length - 1];
    const lvl = (v, ok, mid) => (v == null ? 0 : v >= ok ? 2 : v >= mid ? 1 : -1);
    const G = S.settings.goals;
    return [
      { id: 'corps', n: 'Corps', lv: Math.min(lvl(avgS, SLEEP, 7.5), lvl(avgK, G.kcal * 0.95, G.kcal * 0.85)),
        m: [['Sommeil moyen (7 j)', avgS != null ? hs(Math.round(avgS * 2) / 2) : '—'], ['Calories moyennes', avgK != null ? fmt(avgK) + ' kcal' : '—'], ['Protéines moyennes', avgP != null ? fmt(avgP) + ' g' : '—'], ['Séances cette semaine', `${sess} / ${planned}`]],
        r: ['Sommeil 8h30 minimum : c\'est le levier n°1 cette année.', '2 840 kcal, 140 g de protéines. À la cantine : resservir le féculent, tous les laitages, pain en plus.', 'Salle + 2 courses faciles (zone 2) par semaine.', 'Chambre à 16-19 °C pour dormir.'] },
      { id: 'apparence', n: 'Apparence', lv: skinN ? lvl(skin / skinN, 0.85, 0.5) : 0,
        m: [['Routine du soir (7 j)', skinN ? `${skin} / ${skinN} j` : '—']],
        r: ['Soir : nettoyant doux + crème hydratante. Matin : crème (SPF 50 si longtemps dehors).', 'Rasage : lame propre, sens du poil, une passe, crème après.', 'Gua sha : pas prioritaire. La mâchoire suit le taux de graisse.'] },
      { id: 'mental', n: 'Mental', lv: mood ? lvl(Math.min(mood.e, mood.m, 10 - mood.s), 7, 5) : 0, mood: true,
        m: mood ? [['Énergie', mood.e + '/10'], ['Motivation', mood.m + '/10'], ['Stress', mood.s + '/10'], ['Relevé', A.dateFR(mood.ts, { day: 'numeric', month: 'short' })]] : [['Dernier relevé', '—']],
        r: ['Énergie basse 2 semaines de suite : on regarde d\'abord le sommeil, puis les calories.', 'Mauvaise journée : moitié du travail, séance courte, rien d\'autre ne saute.'] },
      { id: 'travail', n: 'Travail', lv: lvl(workQ ? work / workQ : null, 0.9, 0.6),
        m: [['Travail (7 j)', workQ ? `${hm(work)} / ${hm(workQ)}` : '—'], ['Quota aujourd\'hui', hm(WORK[typeOf()])]],
        r: ['Quotas en heures réelles, placées quand tu veux.', 'Cours 1 h · Week-end 7 h · Vacances 8 h · Stage 1 h.', 'Le sommeil passe avant le quota.'] },
      { id: 'argent', n: 'Argent', lv: 0,
        m: [['Suivi', 'Board perso (privé)']],
        r: ['Le détail reste dans ton board perso, hors de l\'appli.'] },
      { id: 'admin', n: 'Admin', lv: 0,
        m: [['Bac', 'Fin d\'année'], ['Stage', '2 mois et plus'], ['Permis', 'Heures dès janvier']],
        r: [] },
    ];
  }
  A.route('carte', () => {
    const B = branches(), cx = 180, cy = 180, R = 122;
    const pos = B.map((b, i) => { const a = (-90 + i * 60) * Math.PI / 180; return { ...b, x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) }; });
    const P = Object.fromEntries(pos.map((p) => [p.id, p]));
    const flow = [['corps', 'apparence'], ['mental', 'travail'], ['travail', 'argent']];
    const cls = (lv) => (lv === 2 ? 'ok' : lv === 1 ? 'mid' : lv === -1 ? 'low' : 'none');
    return `
      <div class="row between"><button class="icon-btn" data-act="back">${ic('back')}</button><div class="eyebrow">Phase 1 · Internat</div><span style="width:44px"></span></div>
      <h1 class="mt8">Carte</h1>
      <div class="card mt16 map-card"><svg viewBox="0 0 360 360" class="map">
        ${pos.map((p) => `<line x1="${cx}" y1="${cy}" x2="${p.x}" y2="${p.y}" class="m-l"/>`).join('')}
        ${flow.map(([a, b]) => `<path d="M${P[a].x},${P[a].y} Q${cx},${cy} ${P[b].x},${P[b].y}" class="m-f"/>`).join('')}
        <g><circle cx="${cx}" cy="${cy}" r="44" class="m-c"/><text x="${cx}" y="${cy + 6}" class="m-ct">Moi</text></g>
        ${pos.map((p) => `<g class="m-n ${cls(p.lv)}" data-act="bd-node" data-id="${p.id}"><circle cx="${p.x}" cy="${p.y}" r="38"/><text x="${p.x}" y="${p.y + 5}">${p.n}</text></g>`).join('')}
      </svg>
      <div class="row mt8 xs mute" style="gap:14px;justify-content:center"><span><i class="lg ok"></i>Sur la ligne</span><span><i class="lg mid"></i>Presque</span><span><i class="lg low"></i>À corriger</span></div></div>
      <div class="list mt16">${pos.map((p) => `<div class="li" data-act="bd-node" data-id="${p.id}"><span class="lg ${cls(p.lv)}"></span><div class="grow"><h3 style="font-size:15px">${p.n}</h3><div class="mute small">${p.m.map((x) => `${x[0]} : ${x[1]}`).slice(0, 2).join(' · ')}</div></div>${ic('chev')}</div>`).join('')}</div>`;
  });
  A.act({
    'bd-node': (el) => {
      const b = branches().find((x) => x.id === el.dataset.id); if (!b) return;
      A.sheet(`<h3 style="font-size:20px">${b.n}</h3>
        <div class="q-list mt16">${b.m.map((x) => `<div class="q-row"><span class="grow mute">${x[0]}</span><b class="tnum">${esc(x[1])}</b></div>`).join('')}</div>
        ${b.mood ? `<button class="btn block mt16" data-act="bd-mood">Noter comment je me sens</button>` : ''}
        ${b.r.length ? `<h2 style="margin-top:22px">Règles actives</h2><ul class="tips">${b.r.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}`);
    },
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
      document.querySelector('#sheet [data-act="sheet-close"]').click(); A.render(true); A.toast('Noté');
    },
  });

  A.board = { card, data, status };
})();
