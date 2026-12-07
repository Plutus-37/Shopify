/* Course : 3-2-1, GPS, allure, annonces vocales au km, historique */
(function () {
  const A = App, S = A.S, { esc, ic, fmt, $ } = A;

  const toRad = (d) => (d * Math.PI) / 180;
  function hav(a, b) {
    const R = 6371000, dLat = toRad(b[0] - a[0]), dLon = toRad(b[1] - a[1]);
    const x = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(x));
  }
  const paceStr = (secPerKm) => (!secPerKm || !isFinite(secPerKm) || secPerKm > 3600 ? '–:––' : `${Math.floor(secPerKm / 60)}'${A.pad(Math.round(secPerKm % 60))}"`);
  const paceSpeak = (s) => `${Math.floor(s / 60)} minutes ${Math.round(s % 60)}`;
  A.paceStr = paceStr;

  // état de course en cours (persisté dans S.activeRun pour survivre à un rechargement)
  let watchId = null, uiIv = null, gpsAcc = null;
  const run = () => S.activeRun;
  function moving(r) { return r.moving + (r.state === 'running' ? (Date.now() - r.resumeAt) / 1000 : 0); }

  function startWatch() {
    if (!navigator.geolocation) { A.toast('GPS indisponible'); return; }
    stopWatch();
    watchId = navigator.geolocation.watchPosition(onPos, (e) => {
      A.toast(e.code === 1 ? 'Autorise la localisation pour cette appli (Réglages > Safari/Confidentialité)' : 'Signal GPS faible…', 3500);
    }, { enableHighAccuracy: true, maximumAge: 0 });
  }
  function stopWatch() { if (watchId != null) navigator.geolocation.clearWatch(watchId); watchId = null; }

  function onPos(p) {
    gpsAcc = p.coords.accuracy;
    const r = run(); if (!r) return;
    const el = $('#gps-acc'); if (el) el.textContent = `GPS ±${Math.round(gpsAcc)} m`;
    if (r.state !== 'running') return;
    if (p.coords.accuracy > 35) return; // point trop imprécis
    const pt = [p.coords.latitude, p.coords.longitude, p.timestamp];
    const last = r.pts[r.pts.length - 1];
    if (last && !last[3]) {
      const d = hav(last, pt), dt = (pt[2] - last[2]) / 1000;
      if (dt <= 0) return;
      if (d / dt > 9) return; // saut aberrant (> 32 km/h)
      if (d < 2.5) return; // bruit à l'arrêt
      r.dist += d;
    }
    r.pts.push(pt);
    // annonces au km
    const km = Math.floor(r.dist / 1000);
    if (km > r.splits.length) {
      const t = moving(r);
      const prevT = r.splits.reduce((m, s) => m + s, 0);
      const split = t - prevT;
      r.splits.push(split);
      A.beep(1200, 0.2);
      A.speak(`${km} kilomètre${km > 1 ? 's' : ''}. Temps ${Math.floor(t / 60)} minutes. Allure ${paceSpeak(split)} au kilomètre.`);
    }
    if (r.pts.length % 5 === 0) A.save();
  }

  function currentPace(r) {
    const pts = r.pts; if (pts.length < 2) return 0;
    const now = pts[pts.length - 1][2];
    let d = 0, i = pts.length - 1;
    while (i > 0 && now - pts[i - 1][2] < 30000) { if (!pts[i][3] && !pts[i - 1][3]) d += hav(pts[i - 1], pts[i]); i--; }
    const dt = (now - pts[i][2]) / 1000;
    return d > 15 ? dt / (d / 1000) : 0;
  }

  function traceSvg(pts, live) {
    const P = pts.filter((p) => p && p[0]);
    if (P.length < 2) return `<svg class="trace" viewBox="0 0 300 220"><text x="150" y="115" style="fill:var(--mute2)" text-anchor="middle" font-size="12">${live ? 'Le tracé apparaîtra ici' : 'Pas de tracé'}</text></svg>`;
    const lat0 = P[0][0], k = Math.cos(toRad(lat0));
    const xy = P.map((p) => [p[1] * k, -p[0]]);
    const xs = xy.map((p) => p[0]), ys = xy.map((p) => p[1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const sc = Math.min(260 / (maxX - minX || 1e-9), 180 / (maxY - minY || 1e-9));
    const ox = (300 - (maxX - minX) * sc) / 2, oy = (220 - (maxY - minY) * sc) / 2;
    const T = (p) => `${(ox + (p[0] - minX) * sc).toFixed(1)} ${(oy + (p[1] - minY) * sc).toFixed(1)}`;
    let d = '', j = 0, brk = true;
    for (const p of pts) { if (!p[0]) { brk = true; continue; } d += (brk ? 'M' : 'L') + T(xy[j++]) + ' '; brk = false; }
    const e = T(xy[xy.length - 1]).split(' ');
    const s = T(xy[0]).split(' ');
    return `<svg class="trace" viewBox="0 0 300 220"><path d="${d}" fill="none" style="stroke:var(--accent)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
      <circle cx="${s[0]}" cy="${s[1]}" r="4" style="fill:var(--bg);stroke:var(--accent)" stroke-width="2"/><circle cx="${e[0]}" cy="${e[1]}" r="5.5" style="fill:var(--accent)"/></svg>`;
  }

  // ---------- Vue ----------
  A.route('run', () => {
    const r = run();
    if (r) return liveView(r);
    const runs = S.runs.slice().reverse();
    const wk = S.runs.filter((x) => x.start >= A.startOfWeek()).reduce((m, x) => m + x.dist, 0);
    const tot = S.runs.reduce((m, x) => m + x.dist, 0);
    return `
      <div class="row"><button class="icon-btn" data-act="nav" data-to="train">${ic('back')}</button><div class="grow"><div class="eyebrow">Running</div><h1 style="margin:0">Course</h1></div></div>
      <div class="grid2 mt16">
        <div class="card stat"><div class="v">${fmt(wk / 1000, 1)}<span class="u">km</span></div><div class="l">Cette semaine</div></div>
        <div class="card stat" style="margin-top:0"><div class="v">${fmt(tot / 1000, 1)}<span class="u">km</span></div><div class="l">Total</div></div>
      </div>
      ${S.program.run ? `<div class="card mt16"><div class="eyebrow">Ta sortie type</div><h3 class="mt8">${esc(S.program.run.name)}</h3><div class="small mute mt8">${esc(S.program.run.note || '')}</div></div>` : ''}
      <button class="btn block mt16" data-act="run-man">${ic('plus')} Noter une course (Nike Run Club…)</button>
      <button class="gobtn" data-act="run-go" style="width:150px;height:150px;font-size:26px;margin:28px auto 14px">START</button>
      <div class="center mute small">GPS dans l'appli : uniquement écran allumé.<br>Pour courir écran verrouillé, garde Nike Run Club et note la course ici.</div>
      <h2>Mes courses</h2>
      ${runs.length ? `<div class="list">${runs.map((x) => `<div class="li" data-act="nav" data-to="rundetail/${x.id}">
        <div class="grow"><div class="row between"><h3>${fmt(x.dist / 1000, 2)} km</h3><span class="tnum">${A.dur(x.time)}</span></div>
        <div class="mute small">${A.dateFR(x.start, { weekday: 'short', day: 'numeric', month: 'short' })} · ${paceStr(x.time / (x.dist / 1000))} /km${x.hr ? ` · ${x.hr} bpm` : ''}</div></div>
        <span class="chev">${ic('chev')}</span></div>`).join('')}</div>` : '<div class="card empty">Aucune course enregistrée.</div>'}`;
  });

  function liveView(r) {
    const t = moving(r);
    return `
      <div class="row between"><div class="eyebrow">${r.state === 'paused' ? 'En pause' : 'En course'}</div><div class="mute small" id="gps-acc">GPS…</div></div>
      <div class="center mt24"><div class="huge" id="rl-time">${A.dur(t)}</div><div class="eyebrow mt8">Durée</div></div>
      <div class="grid2 mt24">
        <div class="card stat center"><div class="v huge2" id="rl-dist">${fmt(r.dist / 1000, 2)}</div><div class="l">km</div></div>
        <div class="card stat center" style="margin-top:0"><div class="v huge2" id="rl-pace">${paceStr(currentPace(r))}</div><div class="l">Allure /km</div></div>
      </div>
      <div class="card stat center mt8"><div class="row" style="justify-content:space-around">
        <div><div class="v" id="rl-avg">${paceStr(r.dist > 20 ? t / (r.dist / 1000) : 0)}</div><div class="l">Allure moy.</div></div>
        <div><div class="v" id="rl-splits">${r.splits.length}</div><div class="l">km bouclés</div></div></div></div>
      <div class="mt16" id="rl-trace">${traceSvg(r.pts, true)}</div>
      <div class="row mt24" style="justify-content:center;gap:16px">
        ${r.state === 'running'
          ? `<button class="btn" style="height:64px;padding:0 34px" data-act="run-pause">${ic('pause')} Pause</button>`
          : `<button class="btn" style="height:64px;padding:0 30px" data-act="run-resume">${ic('play')} Reprendre</button>
             <button class="btn ghost" style="height:64px;padding:0 26px" data-act="run-stop">${ic('stop')} Terminer</button>`}
      </div>`;
  }
  A.route('run:after', () => {
    clearInterval(uiIv);
    const r = run(); if (!r) return;
    if (watchId == null) startWatch();
    uiIv = setInterval(() => {
      const r = run(); if (!r || A.current.name !== 'run') return clearInterval(uiIv);
      const t = moving(r);
      const set = (id, v) => { const el = $('#' + id); if (el) el.textContent = v; };
      set('rl-time', A.dur(t)); set('rl-dist', fmt(r.dist / 1000, 2)); set('rl-pace', paceStr(currentPace(r)));
      set('rl-avg', paceStr(r.dist > 20 ? t / (r.dist / 1000) : 0)); set('rl-splits', r.splits.length);
      if (Date.now() % 5000 < 500) $('#rl-trace').innerHTML = traceSvg(r.pts, true);
    }, 500);
  });

  async function countdown(n = 3) {
    const el = $('#countdown'); el.classList.add('show');
    el.innerHTML = '<span style="font-size:64px">Prêt ?</span>'; A.speak('Prêt ?'); await new Promise((r) => setTimeout(r, 1200));
    for (let i = n; i > 0; i--) { el.innerHTML = `<span>${i}</span>`; A.tick(); A.speak(String(i)); await new Promise((r) => setTimeout(r, 1000)); }
    el.innerHTML = '<span style="font-size:120px">GO</span>'; A.go(); A.speak('Top');
    await new Promise((r) => setTimeout(r, 600));
    el.classList.remove('show');
  }
  A.countdown = countdown;

  A.act({
    'run-go': async () => {
      A.unlockAudio(); A.wake(true);
      startWatch(); // démarre le GPS pendant le compte à rebours pour avoir un fix
      await countdown(3);
      S.activeRun = { id: A.uid(), start: Date.now(), state: 'running', resumeAt: Date.now(), moving: 0, dist: 0, pts: [], splits: [] };
      A.save(); A.render(); A.speak('C\'est parti');
    },
    'run-pause': () => { const r = run(); r.moving = moving(r); r.state = 'paused'; r.pts.push([0, 0, Date.now(), 1]); A.save(); A.render(true); A.speak('Pause'); },
    'run-resume': () => { const r = run(); r.state = 'running'; r.resumeAt = Date.now(); A.save(); A.render(true); A.speak('Reprise'); },
    'run-stop': async () => {
      const r = run(); if (!(await A.confirmBox('Terminer la course ?', 'Terminer', false))) return;
      if (r.state === 'running') r.moving = moving(r);
      stopWatch(); A.wake(false);
      if (r.dist < 50) { S.activeRun = null; A.save(); A.render(); A.toast('Course trop courte, non enregistrée'); return; }
      const rec = { id: r.id, start: r.start, end: Date.now(), time: r.moving, dist: r.dist, splits: r.splits, pts: r.pts.filter((p) => p[0] || p[3]).map((p) => [+p[0].toFixed(6), +p[1].toFixed(6), p[2], p[3] || 0]) };
      S.runs.push(rec); S.activeRun = null; A.save(true); A.doneSound();
      A.speak(`Bravo. ${fmt(rec.dist / 1000, 2)} kilomètres en ${Math.floor(rec.time / 60)} minutes.`);
      A.nav('rundetail/' + rec.id);
    },
  });

  // ---------- Détail ----------
  A.route('rundetail', (id) => {
    const x = S.runs.find((r) => r.id === id); if (!x) return '<div class="empty">Introuvable</div>';
    const pace = x.time / (x.dist / 1000);
    const best = x.splits.length ? Math.min(...x.splits) : 0;
    return `
      <div class="row"><button class="icon-btn" data-act="nav" data-to="run">${ic('back')}</button><div class="eyebrow grow">${A.dateFR(x.start)} · ${A.timeFR(x.start)}</div>
      <button class="icon-btn" data-act="run-del" data-id="${x.id}">${ic('trash')}</button></div>
      <div class="mt24"><div class="huge">${fmt(x.dist / 1000, 2)}</div><div class="eyebrow mt8">Kilomètres</div></div>
      <div class="grid3 mt24">
        <div class="card stat"><div class="v">${A.dur(x.time)}</div><div class="l">Durée</div></div>
        <div class="card stat" style="margin-top:0"><div class="v">${paceStr(pace)}</div><div class="l">Allure moy.</div></div>
        <div class="card stat" style="margin-top:0"><div class="v">${fmt((x.dist / 1000) / (x.time / 3600), 1)}</div><div class="l">km/h</div></div>
      </div>
      ${x.pts && x.pts.length ? `<div class="mt16">${traceSvg(x.pts)}</div>` : ''}
      ${pace < 345 && x.dist > 3000 ? `<div class="card mt16 small"><b>Zone 2 ?</b> <span class="mute">À ${paceStr(pace)}/km tu es sans doute au-dessus. Pour l'endurance de fond, vise plutôt 6'00–6'40/km, en pouvant parler en phrases.</span></div>` : ''}
      ${x.splits.length ? `<h2>Splits</h2><div class="list">${x.splits.map((s, i) => `<div class="li"><b style="width:44px">km ${i + 1}</b>
        <div class="grow"><div class="bar"><i style="width:${Math.round((best / s) * 100)}%"></i></div></div><span class="tnum" style="width:60px;text-align:right">${paceStr(s)}</span></div>`).join('')}</div>` : ''}`;
  });
  A.act({
    'run-man': () => {
      A.sheet(`<h3>Noter une course</h3>
        <label class="f">Date</label><input type="date" id="rm-d" value="${A.dayKey()}" max="${A.dayKey()}">
        <div class="grid2"><div><label class="f">Distance (km)</label><input id="rm-k" inputmode="decimal" placeholder="5,02"></div>
          <div><label class="f">Durée (min:s)</label><input id="rm-t" inputmode="numeric" placeholder="27:10"></div></div>
        <div class="grid2"><div><label class="f">FC moyenne</label><input id="rm-h" inputmode="numeric" placeholder="facultatif"></div>
          <div><label class="f">Ressenti</label><select id="rm-f"><option value="">—</option><option>facile, je pouvais parler</option><option>moyen</option><option>dur</option></select></div></div>
        <button class="btn block mt16" data-act="rm-ok">Enregistrer</button>`);
    },
    'rm-ok': () => {
      const km = parseFloat(($('#rm-k').value || '').replace(',', '.'));
      const p = ($('#rm-t').value || '').split(/[:'h ]/).map(Number).filter((x) => !isNaN(x));
      const sec = p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p.length === 2 ? p[0] * 60 + p[1] : (p[0] || 0) * 60;
      if (!km || !sec) { A.toast('Distance et durée requises'); return; }
      const start = new Date($('#rm-d').value + 'T18:00').getTime();
      S.runs.push({ id: A.uid(), start, end: start + sec * 1000, time: sec, dist: km * 1000, splits: [], pts: [], src: 'manuel', hr: +$('#rm-h').value || null, feel: $('#rm-f').value || null });
      S.runs.sort((a, b) => a.start - b.start); A.save(); A.closeSheet(); A.render(true);
      A.toast(`${fmt(km, 2)} km · ${paceStr(sec / km)}/km`);
    },
  });
  A.act({ 'run-del': async (el) => { if (await A.confirmBox('Supprimer cette course ?', 'Supprimer')) { S.runs.splice(S.runs.findIndex((r) => r.id === el.dataset.id), 1); A.save(); A.nav('run'); } } });

  // reprise après rechargement
  if (S.activeRun) { A.wake(true); }
})();
