/* Accueil, statistiques, chrono/WOD, réglages */
(function () {
  const A = App, S = A.S, { esc, ic, fmt, $ } = A;

  // ---------- Accueil ----------
  A.route('home', () => {
    const h = new Date().getHours();
    const hello = h < 5 ? 'Bonne nuit' : h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir';
    const wk0 = A.startOfWeek();
    const wkW = S.workouts.filter((w) => w.start >= wk0);
    const wkKm = S.runs.filter((r) => r.start >= wk0).reduce((m, r) => m + r.dist, 0) / 1000;
    const t = A.food.dayTotal(A.dayKey()), G = S.settings.goals;
    // prochain jour de programme : celui qui suit le dernier fait
    const days = S.program.days;
    let next = null;
    if (days.length) {
      const last = S.workouts.slice().reverse().find((w) => w.dayId && days.some((d) => d.id === w.dayId));
      const i = last ? days.findIndex((d) => d.id === last.dayId) : -1;
      next = days[(i + 1) % days.length];
    }
    // jours actifs de la semaine
    const dots = Array.from({ length: 7 }, (_, i) => {
      const s = wk0 + i * 864e5, e = s + 864e5;
      const on = S.workouts.some((w) => w.start >= s && w.start < e) || S.runs.some((r) => r.start >= s && r.start < e);
      const today = Date.now() >= s && Date.now() < e;
      return `<div class="center"><div class="xs mute">${'LMMJVSD'[i]}</div><div style="width:30px;height:30px;border-radius:50%;margin:6px auto 0;border:1.5px solid ${today ? '#fff' : '#2a2a2a'};background:${on ? '#fff' : 'transparent'}"></div></div>`;
    }).join('');
    return `
      <div class="hero"><img src="img/hero.jpg" alt="">
        <div class="top"><button class="icon-btn" style="background:rgba(0,0,0,.4)" data-act="nav" data-to="timer">${ic('timer')}</button><button class="icon-btn" style="background:rgba(0,0,0,.4)" data-act="nav" data-to="settings">${ic('gear')}</button></div>
        <div class="in"><div class="eyebrow" style="color:#bbb">${A.dateFR(Date.now())}</div><h1>${hello}${S.settings.name ? ', ' + esc(S.settings.name) : ''}.</h1></div></div>
      ${S.active ? `<div class="card tap mt16" data-act="nav" data-to="train" style="background:#fff;color:#000"><div class="row between"><div><div class="eyebrow" style="color:#555">En cours</div><h3>${esc(S.active.name)}</h3></div>${ic('chev')}</div></div>` : ''}
      ${S.activeRun ? `<div class="card tap mt16" data-act="nav" data-to="run" style="background:#fff;color:#000"><div class="row between"><div><div class="eyebrow" style="color:#555">Course en cours</div><h3>${fmt(S.activeRun.dist / 1000, 2)} km</h3></div>${ic('chev')}</div></div>` : ''}
      <div class="card mt16"><div class="row between"><div class="eyebrow">Cette semaine</div><span class="mute small">${wkW.length} séance${wkW.length > 1 ? 's' : ''} · ${fmt(wkKm, 1)} km</span></div>
        <div class="row mt16" style="justify-content:space-between">${dots}</div></div>
      ${next && !S.active ? `<div class="card tap mt8" data-act="w-start-day" data-id="${next.id}"><div class="eyebrow">Prochaine séance</div>
        <div class="row between mt8"><div class="grow"><h3 style="font-size:20px">${esc(next.name)}</h3><div class="mute small ellipsis mt8">${next.items.length} exercices · ${next.items.slice(0, 3).map((i) => esc(A.ex(i.ex).n)).join(', ')}${next.items.length > 3 ? '…' : ''}</div></div>
        <span class="btn sm">${ic('play')} Go</span></div></div>` : ''}
      <div class="card tap mt8" data-act="nav" data-to="food"><div class="row" style="gap:16px">
        <div style="width:86px;height:86px;flex:none">${A.ring(t.kcal, G.kcal).replace('class="ring"', 'class="ring" style="width:86px;height:86px"').replace('<b>', '<b style="font-size:18px">')}</div>
        <div class="grow"><div class="eyebrow">Nutrition du jour</div><div class="mt8 tnum"><b style="font-size:22px">${fmt(t.kcal)}</b><span class="mute"> / ${fmt(G.kcal)} kcal</span></div>
        <div class="mute small tnum">P ${fmt(t.p)} · G ${fmt(t.c)} · L ${fmt(t.f)}</div></div></div></div>
      <div class="grid2 mt8">
        <button class="card tap" style="text-align:left" data-act="${S.active ? 'nav' : 'w-start'}" data-to="train">${ic('dumbbell')}<h3 class="mt8">${S.active ? 'Reprendre' : 'Séance libre'}</h3><div class="mute small">Musculation</div></button>
        <button class="card tap" style="text-align:left;margin-top:0" data-act="nav" data-to="run">${ic('run')}<h3 class="mt8">Courir</h3><div class="mute small">3, 2, 1… GPS</div></button>
        <button class="card tap" style="text-align:left;margin-top:0" data-act="fd-add" data-mode="photo">${ic('camera')}<h3 class="mt8">Repas</h3><div class="mute small">Photo → macros</div></button>
        <button class="card tap" style="text-align:left;margin-top:0" data-act="nav" data-to="timer">${ic('timer')}<h3 class="mt8">Chrono</h3><div class="mute small">Repos · EMOM · Tabata</div></button>
      </div>
      ${!S.settings.apiKey ? `<div class="card mt16"><div class="row">${ic('sparkle')}<h3>Active l'IA nutrition</h3></div><div class="mute small mt8">Ajoute ta clé API Anthropic dans les réglages pour analyser tes repas en photo.</div><button class="btn sm mt16" data-act="nav" data-to="settings">Réglages</button></div>` : ''}`;
  });

  // ---------- Stats ----------
  A.route('stats', () => {
    const wk0 = A.startOfWeek();
    const weeks = Array.from({ length: 8 }, (_, i) => wk0 - (7 - i) * 7 * 864e5);
    const inW = (t, s) => t >= s && t < s + 7 * 864e5;
    const volW = weeks.map((s) => [s, S.workouts.filter((w) => inW(w.start, s)).reduce((m, w) => m + A.train.wVol(w), 0) / 1000]);
    const kmW = weeks.map((s) => [s, S.runs.filter((r) => inW(r.start, s)).reduce((m, r) => m + r.dist, 0) / 1000]);
    const sesW = weeks.map((s) => [s, S.workouts.filter((w) => inW(w.start, s)).length]);
    const kcal = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); const k = A.dayKey(d); return [d.getTime(), A.food.dayTotal(k).kcal]; });
    const kcalDays = kcal.filter((k) => k[1] > 0);
    const avgK = kcalDays.length ? kcalDays.reduce((m, k) => m + k[1], 0) / kcalDays.length : 0;
    const wts = S.weights.slice().sort((a, b) => a.ts - b.ts).map((w) => [w.ts, w.kg]);
    // records
    const ids = [...new Set(S.workouts.flatMap((w) => w.ex.map((e) => e.id)))];
    const recs = ids.map((id) => { const all = A.train.sessionsFor(id).flatMap((s) => s.sets); return { id, b: A.train.best(all), m: A.train.maxW(all) }; }).filter((r) => r.b > 0).sort((a, b) => b.b - a.b).slice(0, 10);
    const lab = (t) => A.dateFR(t, { day: 'numeric', month: 'short' });
    return `
      <div class="eyebrow">Analyse</div><h1>Stats</h1>
      <div class="grid3 mt16">
        <div class="card stat"><div class="v">${S.workouts.length}</div><div class="l">Séances</div></div>
        <div class="card stat" style="margin-top:0"><div class="v">${fmt(S.runs.reduce((m, r) => m + r.dist, 0) / 1000, 0)}</div><div class="l">km courus</div></div>
        <div class="card stat" style="margin-top:0"><div class="v">${fmt(avgK)}</div><div class="l">kcal/j moy.</div></div>
      </div>
      <h2>Poids de corps</h2>
      <div class="card">${A.lineChart(wts, { labels: lab })}
        <div class="row mt16"><input id="bw" inputmode="decimal" placeholder="Poids du jour (kg)"><button class="btn sm" data-act="bw-add">${ic('plus')}</button></div></div>
      <h2>Volume muscu / semaine <span class="mute small">(tonnes)</span></h2>
      <div class="card">${A.lineChart(volW, { bars: true, zero: true, labels: lab })}</div>
      <h2>Séances / semaine</h2>
      <div class="card">${A.lineChart(sesW, { bars: true, zero: true, labels: lab })}</div>
      <h2>Course / semaine <span class="mute small">(km)</span></h2>
      <div class="card">${A.lineChart(kmW, { bars: true, zero: true, labels: lab })}</div>
      <h2>Calories — 14 jours</h2>
      <div class="card">${A.lineChart(kcal, { bars: true, zero: true, labels: (t) => new Date(t).getDate() })}
        <div class="small mute mt8">Objectif ${fmt(S.settings.goals.kcal)} kcal</div></div>
      <h2>Records (1RM estimé)</h2>
      ${recs.length ? `<div class="list">${recs.map((r) => `<div class="li" data-act="nav" data-to="ex/${r.id}"><div class="thumb">${A.fig(r.id)}</div><div class="grow"><h3 class="ellipsis" style="font-size:15px">${esc(A.ex(r.id).n)}</h3><div class="mute small">Charge max ${fmt(r.m, 1)} kg</div></div><b class="tnum">${fmt(r.b)} kg</b></div>`).join('')}</div>` : '<div class="card empty">Tes records apparaîtront après tes premières séances.</div>'}`;
  });
  A.act({
    'bw-add': () => {
      const v = parseFloat(($('#bw').value || '').replace(',', '.')); if (!v) return;
      const k = A.dayKey(); S.weights = S.weights.filter((w) => A.dayKey(w.ts) !== k); A.S.weights = S.weights;
      S.weights.push({ ts: Date.now(), kg: v }); A.save(); A.render(true); A.toast(`${fmt(v, 1)} kg noté`);
    },
  });

  // ---------- Chrono / WOD ----------
  const T = { mode: 'stopwatch', work: 20, rest: 10, rounds: 8, emom: 60, cap: 600, iv: null, run: null };
  const MODES = [['stopwatch', 'Chrono'], ['countdown', 'Minuteur'], ['emom', 'EMOM'], ['tabata', 'Intervalles'], ['rest', 'Repos']];
  A.route('timer', () => {
    const r = T.run;
    if (r) return `
      <div class="row between"><button class="icon-btn" data-act="tm-stop">${ic('x')}</button><div class="eyebrow">${MODES.find((m) => m[0] === T.mode)[1]}</div><div style="width:40px"></div></div>
      <div class="center" style="margin-top:12vh">
        <div class="eyebrow" id="tm-phase" style="font-size:16px">&nbsp;</div>
        <div class="huge mt16" id="tm-main" style="font-size:110px">0:00</div>
        <div class="mute mt16" id="tm-sub">&nbsp;</div>
      </div>
      <div class="row mt24" style="justify-content:center;gap:14px;margin-top:10vh">
        <button class="btn" style="height:64px;padding:0 34px" data-act="tm-pause" id="tm-pb">${r.paused ? ic('play') + ' Reprendre' : ic('pause') + ' Pause'}</button>
        ${T.mode === 'stopwatch' ? `<button class="btn ghost" style="height:64px" data-act="tm-lap">Tour</button>` : ''}
      </div>
      <div id="tm-laps" class="mt16"></div>`;
    const inp = (k, l, u) => `<div><label class="f">${l}</label><div class="row"><input inputmode="numeric" value="${T[k]}" data-in="tm-set" data-k="${k}"><span class="mute small">${u}</span></div></div>`;
    return `
      <div class="row"><button class="icon-btn" data-act="back">${ic('back')}</button><div><div class="eyebrow">Minuteurs</div><h1 style="margin:0">Chrono</h1></div></div>
      <div class="chips mt16">${MODES.map(([k, l]) => `<button class="chip ${T.mode === k ? 'on' : ''}" data-act="tm-mode" data-k="${k}">${l}</button>`).join('')}</div>
      <div class="card mt8">
        ${T.mode === 'stopwatch' ? '<div class="mute">Chrono simple avec tours. Bip toutes les minutes.</div>' : ''}
        ${T.mode === 'countdown' ? `<div class="mute">Compte à rebours (AMRAP, time cap…).</div>${inp('cap', 'Durée', 'secondes')}` : ''}
        ${T.mode === 'emom' ? `<div class="mute">Every Minute On the Minute : bip au début de chaque intervalle.</div><div class="grid2">${inp('emom', 'Intervalle', 's')}${inp('rounds', 'Tours', '')}</div>` : ''}
        ${T.mode === 'tabata' ? `<div class="mute">Travail / repos en boucle (Tabata = 20/10 × 8).</div><div class="grid3">${inp('work', 'Travail', 's')}${inp('rest', 'Repos', 's')}${inp('rounds', 'Tours', '')}</div>` : ''}
        ${T.mode === 'rest' ? `<div class="mute">Minuteur de repos entre deux séries. Il s'affiche en bas de l'écran partout dans l'appli.</div>
          <div class="grid3 mt16">${[45, 60, 90, 120, 150, 180].map((s) => `<button class="btn dark" data-act="tm-rest" data-s="${s}">${A.dur(s)}</button>`).join('')}</div>` : ''}
      </div>
      ${T.mode !== 'rest' ? `<button class="gobtn" data-act="tm-go">GO</button>` : ''}
      <div class="small mute center">Les bips passent dans tes écouteurs par-dessus la musique. Garde l'écran allumé (l'appli le maintient éveillé pendant un chrono).</div>`;
  });
  function tmTotal() {
    if (T.mode === 'countdown') return T.cap;
    if (T.mode === 'emom') return T.emom * T.rounds;
    if (T.mode === 'tabata') return (T.work + T.rest) * T.rounds;
    return Infinity;
  }
  function tmUpdate() {
    const r = T.run; if (!r) return;
    const el = (id) => $('#' + id);
    const t = r.paused ? r.acc : r.acc + (Date.now() - r.t0) / 1000;
    let main = 0, phase = '', sub = '', key = '';
    if (T.mode === 'stopwatch') { main = t; phase = 'Temps'; key = Math.floor(t / 60); if (key !== r.k && key > 0) A.beep(1000, 0.2); }
    else if (T.mode === 'countdown') { main = T.cap - t; phase = 'Restant'; key = Math.ceil(main); if (key !== r.k && key <= 3 && key >= 1) A.tick(); }
    else if (T.mode === 'emom') {
      const i = Math.floor(t / T.emom); main = T.emom - (t % T.emom); phase = `Tour ${Math.min(i + 1, T.rounds)} / ${T.rounds}`; key = Math.ceil(main) + ':' + i;
      if (key !== r.k) { const s = Math.ceil(main); if (s <= 3 && s >= 1) A.tick(); if (r.lastI !== i && i > 0 && i < T.rounds) { A.go(); r.lastI = i; } }
    } else if (T.mode === 'tabata') {
      const cyc = T.work + T.rest, i = Math.floor(t / cyc), w = t % cyc, inWork = w < T.work;
      main = inWork ? T.work - w : cyc - w; phase = inWork ? 'TRAVAIL' : 'Repos'; sub = `Tour ${Math.min(i + 1, T.rounds)} / ${T.rounds}`;
      const s = Math.ceil(main); key = s + phase + i;
      if (key !== r.k) { if (s <= 3 && s >= 1) A.tick(); const ph = phase + i; if (r.lastPh !== ph) { if (r.lastPh) inWork ? A.go() : A.beep(600, 0.4); r.lastPh = ph; } }
      document.body.style.background = inWork ? '#000' : '#0e0e0e';
    }
    r.k = key;
    if (el('tm-main')) el('tm-main').textContent = A.dur(Math.max(0, Math.ceil(T.mode === 'stopwatch' ? Math.floor(main) : main)));
    if (el('tm-phase')) el('tm-phase').textContent = phase || ' ';
    if (el('tm-sub')) el('tm-sub').textContent = sub || (T.mode === 'emom' ? `Total ${A.dur(t)}` : ' ');
    if (t >= tmTotal()) { A.doneSound(); A.speak('Terminé'); tmEnd(); A.toast('Terminé 💪'); }
  }
  function tmEnd() { clearInterval(T.iv); T.run = null; document.body.style.background = ''; A.wake(false); A.render(); }
  A.act({
    'tm-mode': (el) => { T.mode = el.dataset.k; A.render(true); },
    'tm-set': (el) => { T[el.dataset.k] = Math.max(1, parseInt(el.value, 10) || 1); },
    'tm-rest': (el) => { A.restStart(+el.dataset.s); },
    'tm-go': async () => {
      A.unlockAudio(); A.wake(true);
      await A.countdown(T.mode === 'stopwatch' ? 3 : 3);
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

  // ---------- Réglages ----------
  A.route('settings', () => {
    const st = S.settings, G = st.goals;
    const used = (new Blob([localStorage.getItem('forme.v1') || '']).size / 1024 / 1024);
    return `
      <div class="row"><button class="icon-btn" data-act="back">${ic('back')}</button><h1 style="margin:0">Réglages</h1></div>
      <h2>Profil</h2>
      <div class="card"><label class="f" style="margin-top:0">Prénom</label><input value="${esc(st.name)}" data-in="st" data-k="name"></div>
      <h2>Objectifs nutrition</h2>
      <div class="card"><div class="grid2">
        <div><label class="f" style="margin-top:0">Calories</label><input inputmode="numeric" value="${G.kcal}" data-in="st-goal" data-k="kcal"></div>
        <div><label class="f" style="margin-top:0">Protéines (g)</label><input inputmode="numeric" value="${G.p}" data-in="st-goal" data-k="p"></div>
        <div><label class="f">Glucides (g)</label><input inputmode="numeric" value="${G.c}" data-in="st-goal" data-k="c"></div>
        <div><label class="f">Lipides (g)</label><input inputmode="numeric" value="${G.f}" data-in="st-goal" data-k="f"></div></div>
        <div class="xs mute mt8">Repère : protéines 1,6-2,2 g/kg pour la prise de muscle.</div></div>
      <h2>IA (analyse repas & import programme)</h2>
      <div class="card">
        <label class="f" style="margin-top:0">Clé API Anthropic</label><input type="password" value="${esc(st.apiKey)}" data-in="st" data-k="apiKey" placeholder="sk-ant-…" autocomplete="off">
        <div class="xs mute mt8">Crée-la sur console.anthropic.com (compte séparé de l'abonnement Claude, facturé à l'usage). Elle reste uniquement sur ce téléphone.</div>
        <label class="f">Modèle</label><select data-ch="st" data-k="model">
          ${[['claude-opus-5-5', 'Claude Opus 5.5 — le plus précis'], ['claude-sonnet-5-5', 'Claude Sonnet 5.5 — équilibré'], ['claude-haiku-5-5', 'Claude Haiku 5.5 — le moins cher']].map(([v, l]) => `<option value="${v}" ${st.model === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
        <button class="btn sm dark mt16" data-act="st-test">Tester la clé</button></div>
      <h2>Séance & sons</h2>
      <div class="card">
        <label class="f" style="margin-top:0">Repos par défaut</label><select data-ch="st-num" data-k="rest">${[45, 60, 75, 90, 120, 150, 180, 240].map((s) => `<option value="${s}" ${st.rest === s ? 'selected' : ''}>${A.dur(s)}</option>`).join('')}</select>
        <label class="f">Comportement avec ta musique</label><select data-ch="st" data-k="audio">
          ${[['transient', 'Baisser la musique pendant le bip (recommandé)'], ['ambient', 'Mixer sans baisser (muet si iPhone en silencieux)'], ['playback', 'Prioritaire (coupe la musique)']].map(([v, l]) => `<option value="${v}" ${st.audio === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
        <label class="f">Volume des bips</label><input type="range" min="0.1" max="1" step="0.05" value="${st.volume}" data-ch="st-num" data-k="volume" style="padding:0;background:none;border:0">
        <div class="row between mt16"><div><b>Annonces vocales</b><div class="xs mute">Km en course, 3-2-1</div></div><label class="sw"><input type="checkbox" ${st.voice ? 'checked' : ''} data-ch="st-bool" data-k="voice"><span></span></label></div>
        <div class="row between mt16"><div class="grow"><b>Bip écran verrouillé</b> <span class="tag">expérimental</span><div class="xs mute">Joue un fichier audio pendant le repos pour biper même téléphone verrouillé. Peut interrompre ta musique selon iOS.</div></div><label class="sw"><input type="checkbox" ${st.lockBeep ? 'checked' : ''} data-ch="st-bool" data-k="lockBeep"><span></span></label></div>
        <button class="btn sm dark mt16" data-act="st-sound">Tester le son</button></div>
      <h2>Données</h2>
      <div class="card"><div class="small mute">Tout est stocké sur ce téléphone (${fmt(used, 2)} Mo). Exporte régulièrement pour ne rien perdre.</div>
        <div class="grid2 mt16"><button class="btn sm dark" data-act="st-export">Exporter</button><label class="btn sm dark" for="st-imp">Importer</label></div>
        <input type="file" id="st-imp" accept="application/json" data-ch="st-import" style="display:none">
        <button class="btn sm danger block mt16" data-act="st-reset">Tout effacer</button></div>
      <div class="center xs mute mt24">Forme · v1</div>`;
  });
  A.act({
    'st': (el) => { S.settings[el.dataset.k] = el.value; A.save(); if (el.dataset.k === 'audio') A.setSession(el.value); },
    'st-num': (el) => { S.settings[el.dataset.k] = +el.value; A.save(); if (el.dataset.k === 'volume') { A.unlockAudio(); A.beep(1000, 0.12); } },
    'st-bool': (el) => { S.settings[el.dataset.k] = el.checked; A.save(); },
    'st-goal': (el) => { S.settings.goals[el.dataset.k] = +el.value || 0; A.save(); },
    'st-sound': async () => { A.unlockAudio(); for (let i = 3; i > 0; i--) { A.tick(); await new Promise((r) => setTimeout(r, 1000)); } A.go(); A.speak('Ça marche'); },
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
      if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Sauvegarde Forme' }); return; } catch (e) { if (e.name === 'AbortError') return; } }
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
