/* Accueil, bilan (coach), chrono, réglages */
(function () {
  const A = App, S = A.S, { esc, ic, fmt, $ } = A;
  const WD = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

  // ---------- Programme du jour ----------
  function todayPlan(offset = 0) {
    const d = new Date(); d.setDate(d.getDate() + offset);
    const v = S.program.week ? S.program.week[d.getDay()] : null;
    if (!v) return null;
    if (v === 'run') return { type: 'run', wd: d.getDay() };
    if (v === 'rest') return { type: 'rest', wd: d.getDay() };
    const day = S.program.days.find((x) => x.id === v);
    return day ? { type: 'lift', day, wd: d.getDay() } : null;
  }
  A.todayPlan = todayPlan;
  const sleepOf = (k) => S.sleep.find((s) => s.day === k);

  // ---------- Accueil ----------
  A.route('home', () => {
    const h = new Date().getHours();
    const hello = h < 5 ? 'Bonne nuit' : h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir';
    const wk0 = A.startOfWeek();
    const wkW = S.workouts.filter((w) => w.start >= wk0);
    const wkKm = S.runs.filter((r) => r.start >= wk0).reduce((m, r) => m + r.dist, 0) / 1000;
    const t = A.food.dayTotal(A.dayKey()), G = S.settings.goals;
    const plan = todayPlan();
    const doneToday = S.workouts.some((w) => A.dayKey(w.start) === A.dayKey()) || S.runs.some((r) => A.dayKey(r.start) === A.dayKey());
    const sl = sleepOf(A.dayKey());
    const dots = Array.from({ length: 7 }, (_, i) => {
      const s = wk0 + i * 864e5, e = s + 864e5;
      const on = S.workouts.some((w) => w.start >= s && w.start < e) || S.runs.some((r) => r.start >= s && r.start < e);
      const today = Date.now() >= s && Date.now() < e;
      return `<div class="center"><div class="xs mute">${'LMMJVSD'[i]}</div><div style="width:30px;height:30px;border-radius:50%;margin:6px auto 0;border:1.5px solid ${today ? 'var(--accent)' : 'var(--line2)'};background:${on ? 'var(--accent)' : 'transparent'}"></div></div>`;
    }).join('');
    const pp = S.profile.photo;
    let planCard = '';
    if (S.active) planCard = `<div class="card tap mt16 hl" data-act="nav" data-to="train"><div class="row between"><div><div class="eyebrow">En cours</div><h3>${esc(S.active.name)}</h3></div>${ic('chev')}</div></div>`;
    else if (plan && plan.type === 'lift') planCard = `<div class="card tap mt16 t-lift" data-act="w-start-day" data-id="${plan.day.id}"><div class="row between"><div class="eyebrow">Aujourd'hui${doneToday ? ' · fait ✓' : ''}</div><button class="small link" data-act="w-other">Autre séance</button></div>
      <div class="row between mt8"><div class="grow"><h3 style="font-size:20px">${esc(plan.day.name.replace(/^\w+ — /, ''))}</h3><div class="mute small mt8">${plan.day.items.length} exercices · ${plan.day.items.slice(0, 3).map((i) => esc(A.ex(i.ex).n)).join(', ')}…</div></div>
      <span class="btn sm">${ic('play')} Go</span></div></div>`;
    else if (plan && plan.type === 'run') planCard = `<div class="card mt16 t-run"><div class="eyebrow">Aujourd'hui${doneToday ? ' · fait ✓' : ''}</div><h3 class="mt8" style="font-size:20px">${esc(S.program.run?.name || 'Course facile')}</h3>
      <div class="mute small mt8">${esc(S.program.run?.note || '')}</div><div class="row mt16"><button class="btn sm" data-act="nav" data-to="run">Noter ma course</button><button class="btn sm ghost" data-act="w-other">Plutôt muscu</button></div></div>`;
    else if (plan && plan.type === 'rest') planCard = `<div class="card mt16 t-sleep"><div class="row between"><div class="eyebrow">Aujourd'hui</div><button class="small link" data-act="w-other">Séance quand même</button></div><h3 class="mt8" style="font-size:20px">Repos</h3><div class="mute small mt8">Marche tranquille facultative. Demain : ${esc(nextLabel())}.</div></div>`;
    else planCard = `<div class="card mt16 t-lift"><div class="eyebrow">Aujourd'hui</div><button class="btn sm mt16" data-act="w-other">Choisir une séance</button></div>`;
    return `
      ${fab()}
      ${S.settings.theme === 'cosy' ? `<div class="row between" style="margin-top:8px"><div><div class="eyebrow">${A.dateFR(Date.now())}</div><h1 style="font-size:38px;margin-top:6px">${hello}${S.settings.name ? ', ' + esc(S.settings.name) : ''}.</h1></div>
        <button class="icon-btn" style="width:48px;height:48px;padding:0;overflow:hidden" data-act="nav" data-to="reglages">${pp ? `<img src="${pp}" class="avatar" style="border:0;width:48px;height:48px">` : ic('gear')}</button></div>`
      : `<div class="hero"><img src="img/hero.jpg" alt="">
        <div class="top"><button class="icon-btn" style="background:rgba(0,0,0,.4);padding:0;overflow:hidden" data-act="nav" data-to="reglages">${pp ? `<img src="${pp}" class="avatar" style="border:0">` : ic('gear')}</button></div>
        <div class="in"><div class="eyebrow" style="color:#bbb">${A.dateFR(Date.now())}</div><h1>${hello}${S.settings.name ? ', ' + esc(S.settings.name) : ''}.</h1></div></div>`}
      ${A.guideCard ? A.guideCard() : ''}
      ${A.board ? A.board.card() : ''}
      ${!sl ? `<div class="card mt16 t-sleep"><div class="eyebrow">Ta nuit</div><div class="small mute mt8">Couché à quelle heure ?</div>
        <div class="chips mt8 tm0" id="sl-bed">${['21:30', '22:00', '22:30', '23:00', '23:30', '00:00', '00:30', '01:00'].map((x) => `<button class="chip" data-act="sl-bed" data-v="${x}">${x.replace(':', 'h')}</button>`).join('')}</div>
        <div class="small mute mt16">Levé à quelle heure ?</div>
        <div class="chips mt8 tm0" style="margin-bottom:-6px">${['06:00', '06:30', '07:00', '07:30', '08:00', '08:30', '09:00', '09:30', '10:00'].map((x) => `<button class="chip" data-act="sl-wake" data-v="${x}">${x.replace(':', 'h')}</button>`).join('')}</div></div>`
        : `<div class="card mt16 row between t-sleep"><div><div class="eyebrow">Ta nuit</div><b class="tnum" style="font-size:20px">${String(sl.h).replace('.5', 'h30').replace(/^(\d+)$/, '$1h')}</b>${sl.bed ? `<span class="small mute"> · ${sl.bed.replace(':', 'h')} → ${sl.wake.replace(':', 'h')}</span>` : ''}</div><button class="btn sm ghost" data-act="sl-del">Modifier</button></div>`}
      ${planCard}
      ${A.homeExtra ? A.homeExtra() : ''}
      <div class="card tap mt16 t-food" data-act="nav" data-to="food"><div class="row" style="gap:16px">
        <div class="ring-sm">${A.ring(t.kcal, G.kcal)}</div>
        <div class="grow"><div class="eyebrow">Nutrition du jour</div><div class="mt8 tnum"><b style="font-size:22px">${fmt(t.kcal)}</b><span class="mute"> / ${fmt(G.kcal)} kcal</span></div>
        <div class="mute small tnum">P ${fmt(t.p)} / ${G.p} g · G ${fmt(t.c)} · L ${fmt(t.f)}</div></div></div></div>
      <div class="card tap mt16" data-act="nav" data-to="train"><div class="row between"><div class="eyebrow">Cette semaine ${ic('chev')}</div><span class="mute small">${wkW.length} séance${wkW.length > 1 ? 's' : ''} · ${fmt(wkKm, 1)} km</span></div>
        <div class="row mt16" style="justify-content:space-between">${dots}</div></div>
      <div class="grid2 mt16">
        <button class="card tap t-food" style="text-align:left" data-act="fd-add" data-mode="photo"><span class="ic-bubble">${ic('camera')}</span><h3 class="mt8">Repas</h3><div class="mute small">Photo ou texte</div></button>
        <button class="card tap t-run" style="text-align:left;margin-top:0" data-act="nav" data-to="run"><span class="ic-bubble">${ic('run')}</span><h3 class="mt8">Course</h3><div class="mute small">Noter une sortie</div></button>
      </div>
      ${S.coach ? `<div class="card tap mt16 t-coach" data-act="nav" data-to="stats"><div class="row between"><div class="grow"><div class="eyebrow">Dernier bilan · ${A.dateFR(S.coach.ts, { day: 'numeric', month: 'short' })}</div><h3 class="mt8">${esc(S.coach.r.headline)}</h3></div><span class="score">${S.coach.r.score}/10</span></div></div>` : ''}`;
  });
  const fab = () => `<button class="fab" data-act="nav" data-to="coach" aria-label="Parler au coach">${ic('chat')}</button>`;
  function nextLabel() { const p = todayPlan(1); return !p ? 'libre' : p.type === 'run' ? 'course facile' : p.type === 'rest' ? 'repos' : p.day.name.replace(/^\w+ — /, ''); }
  A.act({
    'sl-set': (el) => { const k = A.dayKey(); S.sleep = S.sleep.filter((s) => s.day !== k); A.S.sleep = S.sleep; S.sleep.push({ day: k, h: +el.dataset.h }); A.save(); A.render(true); },
    'sl-bed': (el) => { el.parentNode.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', c === el)); },
    'sl-wake': (el) => {
      const b = document.querySelector('#sl-bed .chip.on'); if (!b) { A.toast('Choisis d\'abord l\'heure du coucher'); return; }
      const m = (x) => { const [h, mi] = x.split(':').map(Number); return h * 60 + mi; };
      let d = m(el.dataset.v) - m(b.dataset.v); if (d <= 0) d += 1440;
      const h = Math.round(d / 30) / 2, k = A.dayKey();
      A.S.sleep = S.sleep.filter((s) => s.day !== k); S.sleep.push({ day: k, h, bed: b.dataset.v, wake: el.dataset.v }); A.save(); A.render(true);
    },
    'sl-del': () => { const k = A.dayKey(); A.S.sleep = S.sleep.filter((s) => s.day !== k); A.save(); A.render(true); },
  });

  // ---------- Bilan (coach + stats) ----------
  const COACH_SCHEMA = {
    type: 'object', additionalProperties: false,
    required: ['score', 'headline', 'good', 'bad', 'priorities', 'training', 'running', 'nutrition', 'sleep'],
    properties: {
      score: { type: 'integer' }, headline: { type: 'string' },
      good: { type: 'array', items: { type: 'string' } }, bad: { type: 'array', items: { type: 'string' } },
      priorities: { type: 'array', items: { type: 'string' } },
      training: { type: 'string' }, running: { type: 'string' }, nutrition: { type: 'string' }, sleep: { type: 'string' },
    },
  };
  function coachData() {
    const since = Date.now() - 14 * 864e5, pf = S.profile, G = S.settings.goals;
    const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); return A.dayKey(d); });
    const food = days.map((k) => { const ms = S.meals.filter((m) => A.dayKey(m.ts) === k); if (!ms.length) return null; const t = A.food.dayTotal(k); return `${k} : ${fmt(t.kcal)} kcal, P ${fmt(t.p)} G ${fmt(t.c)} L ${fmt(t.f)} — ${ms.map((m) => `${m.name}${m.eval ? ` (${m.eval.score}/10)` : ''}`).join(' ; ')}`; }).filter(Boolean);
    const sleep = S.sleep.filter((s) => days.includes(s.day)).map((s) => `${s.day} : ${s.h} h${s.bed ? ` (${s.bed} → ${s.wake})` : ''}`);
    const wk = S.workouts.filter((w) => w.start >= since).map((w) => `${A.dayKey(w.start)} ${w.name} (${Math.round((w.end - w.start) / 60000)} min) : ${w.ex.map((e) => {
      const prev = A.train.sessionsFor(e.id).filter((s) => s.w.start < w.start).pop();
      const cur = e.sets.map((s) => `${s.w || 0}×${s.r}`).join(', ');
      return `${A.ex(e.id).n} [${cur}]${prev ? ` (avant : ${prev.sets.map((s) => `${s.w || 0}×${s.r}`).join(', ')})` : ''}`;
    }).join(' | ')}`);
    const runs = S.runs.filter((r) => r.start >= Date.now() - 42 * 864e5).map((r) => `${A.dayKey(r.start)} : ${fmt(r.dist / 1000, 2)} km en ${A.dur(r.time)} (${A.paceStr(r.time / (r.dist / 1000))}/km)${r.hr ? `, FC moy ${r.hr}` : ''}${r.feel ? `, ressenti ${r.feel}` : ''}`);
    const wts = S.weights.slice(-10).map((w) => `${A.dayKey(w.ts)} : ${w.kg} kg`);
    const prog = S.program.days.map((d) => `${d.name} : ${d.items.map((i) => `${A.ex(i.ex).n} ${i.sets}×${i.reps}`).join(', ')}`);
    return `CE QUE JE SAIS DE LUI (mémoire) :
${(S.memory || []).map((m) => '- ' + m.text).join('\n') || '- rien'}
PROFIL : homme, ${pf.height || '?'} cm, ${pf.age ? pf.age + ' ans' : 'âge non précisé'}. Objectif : ${pf.goal || '?'}. Contexte : ${pf.context || '-'}
OBJECTIFS NUTRITION : ${G.kcal} kcal, P ${G.p} g, G ${G.c} g, L ${G.f} g.
POIDS : ${wts.join(' ; ') || 'non noté'}
PROGRAMME : ${prog.join(' || ')}. Course : ${S.program.run?.name || '-'} (mardi et dimanche).
SÉANCES (14 j) : ${wk.join('\n') || 'aucune notée'}
COURSES (6 sem.) : ${runs.join(' ; ') || 'aucune'}
SOMMEIL (14 j) : ${sleep.join(' ; ') || 'non noté'}
NUTRITION (14 j) : ${food.join('\n') || 'non notée'}
${A.board ? A.board.data() : ''}
${A.plusData ? A.plusData() : ''}
Aujourd'hui : ${A.dayKey()}.`;
  }
  A.coachData = coachData;
  const COACH_SYS = `Tu es le coach d'un jeune sportif hybride (musculation + course à pied). Tu fais un bilan honnête de ses 14 derniers jours à partir des données fournies.
Règles :
- Tutoie, sois direct et concret, sans flatterie ni remplissage. Si quelque chose ne va pas, dis-le clairement.
- Appuie-toi sur les chiffres (kcal moyennes vs objectif, protéines, sommeil moyen, régularité, progression des charges, allure de course).
- Signale les données manquantes au lieu de les inventer, et ce que ça empêche de juger.
- Tiens compte de l'internat : propose des leviers réalistes (choix au self, compléments simples type lait, fromage blanc, oeufs, fruits secs, pain).
- Course : pour progresser en endurance, l'essentiel du volume doit être facile (zone 2, allure où l'on peut parler en phrases). Sans fréquence cardiaque, raisonne avec l'allure et le ressenti.
- Muscu : la progression se juge sur charges × reps à technique égale.
- Pas de diagnostic médical ; en cas de douleur, conseille de consulter.
- score : note globale de 0 à 10. headline : une phrase. good / bad : 2 à 4 points chacun. priorities : exactement 3 actions précises pour la semaine. training, running, nutrition, sleep : 1 à 3 phrases chacun.`;

  A.route('stats', () => {
    const wk0 = A.startOfWeek();
    const weeks = Array.from({ length: 8 }, (_, i) => wk0 - (7 - i) * 7 * 864e5);
    const inW = (t, s) => t >= s && t < s + 7 * 864e5;
    const volW = weeks.map((s) => [s, S.workouts.filter((w) => inW(w.start, s)).reduce((m, w) => m + A.train.wVol(w), 0) / 1000]);
    const kmW = weeks.map((s) => [s, S.runs.filter((r) => inW(r.start, s)).reduce((m, r) => m + r.dist, 0) / 1000]);
    const kcal = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); return [d.getTime(), A.food.dayTotal(A.dayKey(d)).kcal]; });
    const kd = kcal.filter((k) => k[1] > 0); const avgK = kd.length ? kd.reduce((m, k) => m + k[1], 0) / kd.length : 0;
    const sl = S.sleep.slice(-14); const avgS = sl.length ? sl.reduce((m, s) => m + s.h, 0) / sl.length : 0;
    const wts = S.weights.slice().sort((a, b) => a.ts - b.ts).map((w) => [w.ts, w.kg]);
    const lastW = wts.length ? wts[wts.length - 1][1] : 0;
    const ids = [...new Set(S.workouts.flatMap((w) => w.ex.map((e) => e.id)))];
    const recs = ids.map((id) => { const all = A.train.sessionsFor(id).flatMap((s) => s.sets); return { id, b: A.train.best(all), m: A.train.maxW(all) }; }).filter((r) => r.b > 0).sort((a, b) => b.b - a.b).slice(0, 10);
    const lab = (t) => A.dateFR(t, { day: 'numeric', month: 'short' });
    const C = S.coach;
    const list = (a) => `<ul>${a.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
    return `
      ${fab()}<div class="row between"><button class="icon-btn" data-act="nav" data-to="carte">${ic('back')}</button><div class="eyebrow">Board</div><span style="width:44px"></span></div>
      <h1 class="mt8">Bilan</h1>
      <div class="grid3 mt16">
        <div class="card stat"><div class="v">${fmt(lastW, 1)}</div><div class="l">kg</div></div>
        <div class="card stat" style="margin-top:0"><div class="v">${avgS ? fmt(avgS, 1) : '–'}</div><div class="l">h de sommeil moy.</div></div>
        <div class="card stat" style="margin-top:0"><div class="v">${avgK ? fmt(avgK) : '–'}</div><div class="l">kcal/j moy.</div></div>
      </div>
      <div class="card mt16 coach t-coach">
        <div class="row between"><div><div class="eyebrow">Le point coach</div>${C ? `<div class="xs mute mt8">${A.dateFR(C.ts, { weekday: 'long', day: 'numeric', month: 'short' })}</div>` : ''}</div>${C ? `<span class="score">${C.r.score}/10</span>` : ''}</div>
        ${C ? `<h3 class="mt16" style="font-size:19px">${esc(C.r.headline)}</h3>
          <div class="mt16"><b>Ce qui va</b>${list(C.r.good)}</div>
          <div class="mt16"><b>Ce qui coince</b>${list(C.r.bad)}</div>
          <div class="mt16"><b>Tes 3 priorités cette semaine</b><ul>${C.r.priorities.map((x, i) => `<li><b>${i + 1}.</b> ${esc(x)}</li>`).join('')}</ul></div>
          <hr><div><b>Muscu</b><p>${esc(C.r.training)}</p></div><div class="mt16"><b>Course</b><p>${esc(C.r.running)}</p></div>
          <div class="mt16"><b>Nutrition</b><p>${esc(C.r.nutrition)}</p></div><div class="mt16"><b>Sommeil</b><p>${esc(C.r.sleep)}</p></div>`
        : `<div class="mute small mt8">Analyse tes 14 derniers jours (repas, sommeil, séances, courses, poids) et te dit honnêtement ce qui va, ce qui coince et quoi changer.</div>`}
        <button class="btn block mt16" data-act="coach-go" id="coach-go">${C ? 'Refaire le point' : 'Faire le point'}</button>
      </div>
      <h2>Poids de corps</h2>
      <div class="card">${A.lineChart(wts, { labels: lab })}
        <div class="row mt16"><input id="bw" inputmode="decimal" placeholder="Poids du jour (kg)"><button class="btn sm" data-act="bw-add">${ic('plus')}</button></div></div>
      <h2>Volume muscu / semaine <span class="mute small">(tonnes)</span></h2>
      <div class="card">${A.lineChart(volW, { bars: true, zero: true, labels: lab })}</div>
      <h2>Course / semaine <span class="mute small">(km)</span></h2>
      <div class="card">${A.lineChart(kmW, { bars: true, zero: true, labels: lab })}</div>
      <h2>Calories — 14 jours</h2>
      <div class="card">${A.lineChart(kcal, { bars: true, zero: true, labels: (t) => new Date(t).getDate() })}<div class="small mute mt8">Objectif ${fmt(S.settings.goals.kcal)} kcal</div></div>
      <h2>Records (1RM estimé)</h2>
      ${recs.length ? `<div class="list">${recs.map((r) => `<div class="li" data-act="nav" data-to="ex/${r.id}"><div class="thumb">${A.fig(r.id)}</div><div class="grow"><h3 class="ellipsis" style="font-size:15px">${esc(A.ex(r.id).n)}</h3><div class="mute small">Charge max ${fmt(r.m, 1)} kg</div></div><b class="tnum">${fmt(r.b)} kg</b></div>`).join('')}</div>` : '<div class="card empty">Tes records apparaîtront après tes premières séances.</div>'}`;
  });
  A.act({
    'bw-add': () => {
      const v = parseFloat(($('#bw').value || '').replace(',', '.')); if (!v) return;
      const k = A.dayKey(); A.S.weights = S.weights.filter((w) => A.dayKey(w.ts) !== k);
      S.weights.push({ ts: Date.now(), kg: v }); A.save(); A.render(true); A.toast(`${fmt(v, 1)} kg noté`);
    },
    'coach-go': async () => {
      const b = $('#coach-go'); b.disabled = true; b.innerHTML = '<span class="spinner" style="width:20px;height:20px"></span> Analyse de tes 14 jours…';
      try {
        const r = await A.ai.ask({ system: COACH_SYS, content: [{ type: 'text', text: coachData() }], schema: COACH_SCHEMA, maxTokens: 12000 });
        S.coach = { ts: Date.now(), r }; A.save(); A.render(true);
      } catch (e) { A.toast(e.message, 4000); b.disabled = false; b.textContent = 'Faire le point'; }
    },
  });

  // ---------- Chrono ----------
  const T = { mode: 'countdown', cap: 90, work: 20, rest: 10, rounds: 8, emom: 60, iv: null, run: null };
  const MODES = [['countdown', 'Minuteur'], ['stopwatch', 'Chrono'], ['emom', 'EMOM'], ['tabata', 'Tabata']];
  const ROUNDS = Array.from({ length: 50 }, (_, i) => i + 1);
  const field = (k, l, round) => `<button class="field-t" data-act="tm-pick" data-k="${k}"><span>${l}</span><b>${round ? T[k] : A.dur(T[k])}</b></button>`;
  A.route('timer', () => {
    const r = T.run;
    const back = S.active ? `<div class="card tap mt16" data-act="nav" data-to="train"><div class="row between"><div class="grow"><div class="eyebrow">Séance en cours</div><div class="small mt8">${esc(S.active.name)}</div></div>${ic('chev')}</div></div>` : '';
    if (r) return `
      <div class="row between"><button class="icon-btn" data-act="tm-stop">${ic('x')}</button><div class="eyebrow">${MODES.find((m) => m[0] === T.mode)[1]}</div><div style="width:40px"></div></div>
      <div class="center" style="margin-top:9vh">
        <div class="eyebrow" id="tm-phase" style="font-size:16px">&nbsp;</div>
        <div class="huge mt16" id="tm-main" style="font-size:110px">0:00</div>
        <div class="mute mt16" id="tm-sub">&nbsp;</div>
      </div>
      <div class="row" style="justify-content:center;gap:14px;margin-top:7vh">
        <button class="btn" style="height:64px;padding:0 34px" data-act="tm-pause" id="tm-pb">${r.paused ? ic('play') + ' Reprendre' : ic('pause') + ' Pause'}</button>
        ${T.mode === 'stopwatch' ? `<button class="btn ghost" style="height:64px" data-act="tm-lap">Tour</button>` : ''}
      </div>
      <div id="tm-laps" class="mt16"></div>${back}`;
    return `
      <div class="tm-wrap"><h1>Chrono</h1>
      <div class="chips tm mt16">${MODES.map(([k, l]) => `<button class="chip ${T.mode === k ? 'on' : ''}" data-act="tm-mode" data-k="${k}">${l}</button>`).join('')}</div>
      <div class="mt16">
        ${T.mode === 'countdown' ? `${field('cap', 'Durée')}
          <div class="chips tm mt16">${[30, 45, 60, 75, 90, 120, 150, 180, 240, 300].map((s) => `<button class="chip ${T.cap === s ? 'on' : ''}" data-act="tm-q" data-s="${s}">${A.dur(s)}</button>`).join('')}</div>` : ''}
        ${T.mode === 'stopwatch' ? '<div class="card mute">Chrono qui monte, avec tours. Petit bip à chaque minute.</div>' : ''}
        ${T.mode === 'emom' ? `<div class="grid2">${field('emom', 'Chaque')}${field('rounds', 'Tours', true)}</div><div class="xs mute mt8">Bip au début de chaque intervalle.</div>` : ''}
        ${T.mode === 'tabata' ? `<div class="grid3">${field('work', 'Travail')}${field('rest', 'Repos')}${field('rounds', 'Tours', true)}</div><div class="xs mute mt8">Total ${A.dur((T.work + T.rest) * T.rounds)}</div>` : ''}
      </div>
      <button class="gobtn" data-act="tm-go" style="margin-top:44px">GO</button>
      ${back}</div>`;
  });
  function tmTotal() {
    if (T.mode === 'countdown') return T.cap;
    if (T.mode === 'emom') return T.emom * T.rounds;
    if (T.mode === 'tabata') return (T.work + T.rest) * T.rounds;
    return Infinity;
  }
  function tmUpdate() {
    const r = T.run; if (!r) return;
    const t = r.paused ? r.acc : r.acc + (Date.now() - r.t0) / 1000;
    let main = 0, phase = '', sub = '', key = '';
    if (T.mode === 'stopwatch') { main = t; phase = 'Temps'; key = Math.floor(t / 60); if (key !== r.k && key > 0) A.beep(1000, 0.2); }
    else if (T.mode === 'countdown') { main = T.cap - t; phase = 'Restant'; key = Math.ceil(main); if (key !== r.k) A.cue(key, T.cap, false); }
    else if (T.mode === 'emom') {
      const i = Math.floor(t / T.emom); main = T.emom - (t % T.emom); phase = `Tour ${Math.min(i + 1, T.rounds)} / ${T.rounds}`; key = Math.ceil(main) + ':' + i;
      if (key !== r.k) { const s = Math.ceil(main); A.cue(s, T.emom, false); if (r.lastI !== i && i > 0 && i < T.rounds) { A.go(); r.lastI = i; } }
    } else if (T.mode === 'tabata') {
      const cyc = T.work + T.rest, i = Math.floor(t / cyc), w = t % cyc, inWork = w < T.work;
      main = inWork ? T.work - w : cyc - w; phase = inWork ? 'TRAVAIL' : 'Repos'; sub = `Tour ${Math.min(i + 1, T.rounds)} / ${T.rounds}`;
      const s = Math.ceil(main); key = s + phase + i;
      if (key !== r.k) { A.cue(s, inWork ? T.work : T.rest, false); const ph = phase + i; if (r.lastPh !== ph) { if (r.lastPh) inWork ? A.go() : A.beep(600, 0.4); r.lastPh = ph; } }
    }
    r.k = key;
    const txt = A.dur(Math.max(0, T.mode === 'stopwatch' ? Math.floor(main) : Math.ceil(main)));
    const set = (id, v) => { const e = $('#' + id); if (e) e.textContent = v; };
    set('tm-main', txt); set('tm-phase', phase || ' '); set('tm-sub', sub || (T.mode === 'emom' ? `Total ${A.dur(t)}` : ' '));
    // barre en haut quand on est ailleurs dans l'appli
    const away = A.current.name !== 'timer';
    $('#tbar').classList.toggle('show', away);
    if (away) { set('tb-t', txt); set('tb-l', `${MODES.find((m) => m[0] === T.mode)[1]}${phase && T.mode !== 'countdown' && T.mode !== 'stopwatch' ? ' · ' + phase : ''}${r.paused ? ' · pause' : ''}`); }
    if (t >= tmTotal()) { A.doneSound(); tmEnd(); A.toast('Terminé'); }
  }
  function tmEnd() { clearInterval(T.iv); T.run = null; $('#tbar').classList.remove('show'); A.wake(false); if (A.current.name === 'timer') A.render(); }
  window.addEventListener('hashchange', () => setTimeout(tmUpdate, 0));
  A.act({
    'tm-mode': (el) => { T.mode = el.dataset.k; A.render(true); },
    'tm-q': (el) => { T.cap = +el.dataset.s; A.render(true); },
    'tm-pick': async (el) => {
      const k = el.dataset.k;
      const v = k === 'rounds' ? await roundsPick() : await A.pickTime(T[k], { cap: 'Durée du minuteur', emom: 'Intervalle', work: 'Travail', rest: 'Repos' }[k]);
      if (v) { T[k] = v; A.render(true); }
    },
    'tm-go': async () => {
      A.unlockAudio(); A.wake(true);
      await A.countdown(3);
      T.run = { t0: Date.now(), acc: 0, paused: false, k: null, laps: [] };
      A.render(); clearInterval(T.iv); T.iv = setInterval(tmUpdate, 100); tmUpdate();
    },
    'tm-pause': () => {
      const r = T.run; if (!r) return;
      if (r.paused) { r.t0 = Date.now(); r.paused = false; } else { r.acc += (Date.now() - r.t0) / 1000; r.paused = true; }
      $('#tm-pb').innerHTML = r.paused ? ic('play') + ' Reprendre' : ic('pause') + ' Pause';
    },
    'tm-lap': () => { const r = T.run; const t = r.paused ? r.acc : r.acc + (Date.now() - r.t0) / 1000; r.laps.unshift(t); A.beep(1200, 0.08); $('#tm-laps').innerHTML = `<div class="list">${r.laps.map((l, i) => `<div class="li"><span class="mute">Tour ${r.laps.length - i}</span><span class="grow"></span><b class="tnum">${A.dur(l)}</b></div>`).join('')}</div>`; },
    'tm-stop': async () => { if (await A.confirmBox('Arrêter le chrono ?', 'Arrêter')) tmEnd(); },
  });
  function roundsPick() {
    return new Promise((res) => {
      A.sheet(`<h3 class="center">Tours</h3><div class="grid3 mt16" style="grid-template-columns:repeat(5,1fr)">${ROUNDS.slice(0, 30).map((n) => `<button class="btn ${T.rounds === n ? '' : 'dark'}" style="padding:0" data-n="${n}">${n}</button>`).join('')}</div>`, { onClose: () => res(null) });
      document.querySelectorAll('#sheet [data-n]').forEach((b) => { b.onclick = () => { const n = +b.dataset.n; A.closeSheet(); res(n); }; });
    });
  }

  // ---------- Réglages ----------
  A.route('reglages', () => {
    const st = S.settings, G = st.goals, pf = S.profile;
    const used = (new Blob([localStorage.getItem('forme.v1') || '']).size / 1024 / 1024);
    return `
      <div class="row"><button class="icon-btn" data-act="back">${ic('back')}</button><h1 style="margin:0">Réglages</h1></div>
      <h2>Apparence</h2>
      <div class="grid2">${[['dark', 'Sombre', '#000', '#fff', '#141414'], ['cosy', 'Cosy', '#F7F0E6', '#FF7A59', '#DDF3E6']].map(([k, l, bg, a, c]) => `<button class="card tap" style="margin:0;text-align:left;${(st.theme || 'dark') === k ? 'outline:2px solid var(--accent);outline-offset:2px' : ''}" data-act="st-theme" data-k="${k}">
        <div style="height:74px;border-radius:14px;background:${bg};padding:10px;display:flex;gap:6px;align-items:flex-end;border:1px solid rgba(128,128,128,.25)"><i style="flex:1;height:40px;border-radius:9px;background:${c}"></i><i style="width:28px;height:28px;border-radius:50%;background:${a}"></i>${k === 'cosy' ? '<i style="width:16px;height:52px;border-radius:8px;background:#E9E3FB"></i>' : ''}</div>
        <b class="mt8" style="display:block">${l}</b></button>`).join('')}</div>
      <h2>Profil</h2>
      <div class="card">
        <div class="row"><label for="pf-ph" style="width:64px;height:64px;border-radius:50%;background:#161616;border:1px solid var(--line2);display:flex;align-items:center;justify-content:center;overflow:hidden;flex:none">${pf.photo ? `<img src="${pf.photo}" style="width:100%;height:100%;object-fit:cover">` : ic('camera')}</label>
          <div class="grow"><b>Photo de profil</b><div class="xs mute">Visible seulement en petit, ici et sur le bouton réglages.</div>${pf.photo ? '<button class="small link mt8" data-act="pf-ph-del">Retirer</button>' : ''}</div></div>
        <input type="file" id="pf-ph" accept="image/*" data-ch="pf-ph" style="display:none">
        <label class="f">Prénom</label><input value="${esc(st.name)}" data-in="st" data-k="name">
        <div class="grid2"><div><label class="f">Taille (cm)</label><input inputmode="numeric" value="${esc(pf.height || '')}" data-in="pf" data-k="height"></div>
          <div><label class="f">Âge</label><input inputmode="numeric" value="${esc(pf.age || '')}" data-in="pf" data-k="age"></div></div>
        <label class="f">Objectif</label><textarea data-in="pf" data-k="goal">${esc(pf.goal || '')}</textarea>
        <label class="f">Contexte (contraintes, blessures…)</label><textarea data-in="pf" data-k="context" style="min-height:60px">${esc(pf.context || '')}</textarea>
        <div class="xs mute mt8">Le coach et l'analyse des repas s'en servent.</div></div>
      <h2>Objectifs nutrition</h2>
      <div class="card"><div class="grid2">
        <div><label class="f" style="margin-top:0">Calories</label><input inputmode="numeric" value="${G.kcal}" data-in="st-goal" data-k="kcal"></div>
        <div><label class="f" style="margin-top:0">Protéines (g)</label><input inputmode="numeric" value="${G.p}" data-in="st-goal" data-k="p"></div>
        <div><label class="f">Glucides (g)</label><input inputmode="numeric" value="${G.c}" data-in="st-goal" data-k="c"></div>
        <div><label class="f">Lipides (g)</label><input inputmode="numeric" value="${G.f}" data-in="st-goal" data-k="f"></div></div>
        <div class="xs mute mt8">Repère : protéines 1,6-2,2 g/kg pour prendre du muscle.</div></div>
      <h2>Analyse des repas & bilan</h2>
      <div class="card">
        <label class="f" style="margin-top:0">Clé API Anthropic</label><input type="password" value="${esc(st.apiKey)}" data-in="st" data-k="apiKey" placeholder="sk-ant-…" autocomplete="off">
        <div class="xs mute mt8">À créer sur console.anthropic.com (payé à l'usage, à part de l'abonnement Claude). Elle reste uniquement sur ce téléphone.</div>
        <label class="f">Modèle</label><select data-ch="st" data-k="model">
          ${[['claude-opus-5-5', 'Claude Opus 5.5 — le plus précis'], ['claude-sonnet-5-5', 'Claude Sonnet 5.5 — équilibré'], ['claude-haiku-5-5', 'Claude Haiku 5.5 — le moins cher']].map(([v, l]) => `<option value="${v}" ${st.model === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
        <button class="btn sm dark mt16" data-act="st-test">Tester la clé</button>
        <div class="xs mute mt8">Conseil sécurité : sur console.anthropic.com, mets une limite de dépense mensuelle (ex : 5 €). Même si la clé fuitait, la casse serait plafonnée.</div>
        <label class="f">Lien de ton projet Claude (facultatif)</label><input value="${esc(st.claudeUrl || '')}" data-in="st" data-k="claudeUrl" placeholder="https://claude.ai/project/…" inputmode="url">
        <div class="xs mute mt8">Pour continuer une discussion dans l'appli Claude avec ton abonnement : le coach copie tes données et ouvre ce lien.</div></div>
      <h2>Séance & sons</h2>
      <div class="card">
        <label class="f" style="margin-top:0">Repos par défaut</label><button class="field-t" data-act="st-rest"><span>Entre deux séries</span><b>${A.dur(st.rest)}</b></button>
        <label class="f">Avec ta musique</label><select data-ch="st" data-k="audio">
          ${[['ambient', 'Par-dessus la musique, sans la couper (recommandé)'], ['transient', 'Baisser la musique pendant le bip'], ['playback', 'Toujours audible, même en silencieux (coupe la musique)']].map(([v, l]) => `<option value="${v}" ${st.audio === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
        <div class="xs mute mt8">Si ton iPhone est en mode silencieux, iOS coupe les bips du premier mode.</div>
        <label class="f">Volume des bips</label><input type="range" min="0.1" max="1" step="0.05" value="${st.volume}" data-ch="st-num" data-k="volume" style="padding:0;background:none;border:0">
        <div class="row between mt16"><div><b>Voix</b><div class="xs mute">« Prêt, 3, 2, 1 » et annonces</div></div><label class="sw"><input type="checkbox" ${st.voice ? 'checked' : ''} data-ch="st-bool" data-k="voice"><span></span></label></div>
        <div class="row between mt16"><div class="grow"><b>Bip écran verrouillé</b> <span class="tag">expérimental</span><div class="xs mute">Peut couper ta musique selon iOS.</div></div><label class="sw"><input type="checkbox" ${st.lockBeep ? 'checked' : ''} data-ch="st-bool" data-k="lockBeep"><span></span></label></div>
        <button class="btn sm dark mt16" data-act="st-sound">Tester le son</button></div>
      <h2>Données</h2>
      <div class="card"><div class="small mute">Tout est stocké sur ce téléphone (${fmt(used, 2)} Mo). Exporte de temps en temps pour ne rien perdre.</div>
        <div class="grid2 mt16"><button class="btn sm dark" data-act="st-export">Exporter</button><label class="btn sm dark" for="st-imp">Importer</label></div>
        <input type="file" id="st-imp" accept="application/json" data-ch="st-import" style="display:none">
        <button class="btn sm danger block mt16" data-act="st-reset">Tout effacer</button></div>
      <div class="center xs mute mt24">Forme · v2</div>`;
  });
  A.act({
    'st': (el) => { S.settings[el.dataset.k] = el.value; A.save(); if (el.dataset.k === 'audio') A.setSession(el.value); },
    'st-theme': (el) => { S.settings.theme = el.dataset.k; A.save(); A.applyTheme(); A.render(true); },
    'pf': (el) => { S.profile[el.dataset.k] = el.value; A.save(); },
    'pf-ph': async (el) => {
      const f = el.files[0]; if (!f) return;
      const img = await new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = URL.createObjectURL(f); });
      const s = Math.min(img.width, img.height), c = document.createElement('canvas'); c.width = c.height = 160;
      c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 160, 160);
      S.profile.photo = c.toDataURL('image/jpeg', 0.75); A.save(); A.render(true);
    },
    'pf-ph-del': () => { S.profile.photo = null; A.save(); A.render(true); },
    'st-rest': async () => { const v = await A.pickTime(S.settings.rest, 'Repos par défaut'); if (v) { S.settings.rest = v; A.save(); A.render(true); } },
    'st-num': (el) => { S.settings[el.dataset.k] = +el.value; A.save(); if (el.dataset.k === 'volume') { A.unlockAudio(); A.beep(1000, 0.12); } },
    'st-bool': (el) => { S.settings[el.dataset.k] = el.checked; A.save(); },
    'st-goal': (el) => { S.settings.goals[el.dataset.k] = +el.value || 0; A.save(); },
    'st-sound': async () => { A.unlockAudio(); for (let i = 3; i > 0; i--) { A.tick(); await new Promise((r) => setTimeout(r, 1000)); } A.go(); },
    'st-test': async (el) => {
      el.disabled = true; el.textContent = 'Test…';
      try {
        await A.ai.ask({ system: 'Réponds en JSON.', content: [{ type: 'text', text: 'Dis ok.' }], schema: { type: 'object', additionalProperties: false, required: ['ok'], properties: { ok: { type: 'boolean' } } }, maxTokens: 2000 });
        A.toast('Clé valide ✓');
      } catch (e) { A.toast(e.message, 4000); }
      el.disabled = false; el.textContent = 'Tester la clé';
    },
    'st-export': async () => {
      const data = { ...S, settings: { ...S.settings, apiKey: '' } };
      const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
      const file = new File([blob], `forme-${A.dayKey()}.json`, { type: 'application/json' });
      S.settings.lastBackup = Date.now(); A.save();
      if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Sauvegarde Forme' }); A.render(true); return; } catch (e) { if (e.name === 'AbortError') return; } }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
    },
    'st-import': async (el) => {
      const f = el.files[0]; if (!f) return;
      try {
        const d = JSON.parse(await f.text());
        if (!d.workouts || !d.settings) throw new Error();
        if (!(await A.confirmBox('Remplacer toutes les données par cette sauvegarde ?', 'Remplacer'))) return;
        const key = S.settings.apiKey;
        Object.keys(S).forEach((k) => delete S[k]); Object.assign(S, d); S.settings.apiKey = S.settings.apiKey || key;
        A.save(true); location.reload();
      } catch (e) { A.toast('Fichier invalide'); }
    },
    'st-reset': async () => {
      if (!(await A.confirmBox('Effacer définitivement toutes les données ?', 'Tout effacer'))) return;
      window.__noSave = true; localStorage.removeItem('forme.v1'); location.reload();
    },
  });
})();
