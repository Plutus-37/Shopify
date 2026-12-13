/* Musculation : hub, séance active, bibliothèque, détail exo, programme, historique */
(function () {
  const A = App, S = A.S, { esc, ic, fmt, $, $$ } = A;

  // ---------- Données dérivées ----------
  function sessionsFor(exId) {
    const out = [];
    for (const w of S.workouts) {
      const e = w.ex.find((x) => x.id === exId);
      if (e) {
        const sets = e.sets.filter((s) => s.done && (+s.w || +s.r));
        if (sets.length) out.push({ w, sets });
      }
    }
    return out.sort((a, b) => a.w.start - b.w.start);
  }
  function lastSets(exId) {
    for (let i = S.workouts.length - 1; i >= 0; i--) {
      const e = S.workouts[i].ex.find((x) => x.id === exId);
      if (e) { const d = e.sets.filter((s) => s.done); if (d.length) return d; }
    }
    return null;
  }
  const best = (sets) => sets.reduce((m, s) => Math.max(m, A.e1rm(+s.w, +s.r)), 0);
  const maxW = (sets) => sets.reduce((m, s) => Math.max(m, +s.w || 0), 0);
  const vol = (sets) => sets.reduce((m, s) => m + (+s.w || 0) * (+s.r || 0), 0);
  const wVol = (w) => w.ex.reduce((m, e) => m + vol(e.sets.filter((s) => s.done)), 0);
  const wSets = (w) => w.ex.reduce((m, e) => m + e.sets.filter((s) => s.done).length, 0);
  const setStr = (s) => (+s.w ? `${fmt(+s.w, 1)}×${s.r || 0}` : `${s.r || 0} reps`);
  A.train = { sessionsFor, lastSets, best, maxW, vol, wVol, wSets };

  // ---------- Hub ----------
  A.route('train', () => {
    if (S.active) return workoutView();
    const days = S.program.days;
    const hist = S.workouts.slice().reverse().slice(0, 30);
    return `
      <div class="row between"><div><div class="eyebrow">Musculation</div><h1>Séance</h1></div>
        <button class="icon-btn" data-act="nav" data-to="timer">${ic('timer')}</button></div>
      <div class="grid2 mt16">
        <button class="btn" data-act="w-start">${ic('plus')} Séance libre</button>
        <button class="btn dark" data-act="pg-new">${ic('edit')} Nouvelle séance</button></div>
      <div class="xs mute mt8">Séance libre : tu ajoutes les exos que tu veux et tes perfs sont notées quand même.</div>
      ${weekRecap()}
      <div class="row between"><h2>Mon programme</h2><div class="row gap6"><button class="btn sm ghost" data-act="w-order">${reorder ? 'OK' : 'Ordre'}</button><button class="btn sm ghost" data-act="nav" data-to="program">${ic('edit')} Modifier</button></div></div>
      ${days.length ? `<div class="col">${days.map((d, di) => `
        <div class="card tap t-lift" ${reorder ? '' : `data-act="w-start-day" data-id="${d.id}"`}>
          <div class="row between"><div class="grow"><h3>${esc(d.name)}</h3>
            <div class="mute small ellipsis mt8">${d.items.map((i) => esc(A.ex(i.ex).n)).join(' · ') || 'Vide'}</div></div>
            ${reorder ? `<span class="row gap6"><button class="icon-btn" data-act="w-mv" data-d="${di}" data-v="-1" ${di ? '' : 'disabled style="opacity:.3"'}>${ic('up')}</button><button class="icon-btn" data-act="w-mv" data-d="${di}" data-v="1" ${di < days.length - 1 ? '' : 'disabled style="opacity:.3"'}>${ic('down')}</button></span>` : `<span class="btn sm">${ic('play')} Go</span>`}</div></div>`).join('')}</div>
        ${reorder ? `<button class="btn sm dark block mt16" data-act="nav" data-to="program">Changer quel jour je fais quelle séance</button>` : ''}`
        : `<div class="card empty">Aucun programme.<br><button class="btn sm mt16" data-act="nav" data-to="program">Créer mon programme</button></div>`}
      <div class="card tap mt16" data-act="nav" data-to="run"><div class="row between"><div class="row">${ic('run')}<div><h3>Course</h3><div class="mute small">${S.runs.length ? `Dernière : ${fmt(S.runs[S.runs.length - 1].dist / 1000, 1)} km, ${A.dateFR(S.runs[S.runs.length - 1].start, { weekday: 'short', day: 'numeric' })}` : 'Noter une sortie'}</div></div></div>${ic('chev')}</div></div>
      <div class="row between"><h2>Exercices</h2><button class="btn sm ghost" data-act="nav" data-to="lib">Bibliothèque ${ic('chev')}</button></div>
      <h2>Historique</h2>
      ${hist.length ? `<div class="list">${hist.map((w) => `
        <div class="li" data-act="nav" data-to="session/${w.id}">
          <div class="grow"><h3 class="ellipsis">${esc(w.name)}</h3>
          <div class="mute small">${A.dateFR(w.start, { weekday: 'short', day: 'numeric', month: 'short' })} · ${A.dur((w.end - w.start) / 1000)} · ${fmt(wVol(w) / 1000, 1)} t · ${wSets(w)} séries</div></div>
          <span class="chev">${ic('chev')}</span></div>`).join('')}</div>`
        : `<div class="card empty">Ta première séance apparaîtra ici.</div>`}`;
  });

  let reorder = false;
  // ---------- Récap de la semaine ----------
  function weekRecap() {
    const wk0 = A.startOfWeek(), today = A.dayKey();
    const rows = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(wk0 + i * 864e5 + 12 * 36e5), k = A.dayKey(d), wd = d.getDay(), v = S.program.week[wd];
      const day = v && v !== 'run' && v !== 'rest' ? S.program.days.find((x) => x.id === v) : null;
      const ws = S.workouts.filter((w) => A.dayKey(w.start) === k), rs = S.runs.filter((r) => A.dayKey(r.start) === k);
      const label = day ? day.name : v === 'run' ? 'Course facile' : v === 'rest' ? 'Repos' : '—';
      const done = ws.length || rs.length;
      const past = k < today, isToday = k === today;
      const status = done ? `<span class="score" style="min-width:26px">✓</span>`
        : v === 'rest' || !v ? '' : past ? '<span class="xs mute">manqué</span>'
        : isToday && day ? `<span class="btn sm" data-act="w-start-day" data-id="${day.id}">${ic('play')} Go</span>`
        : isToday && v === 'run' ? `<span class="btn sm" data-act="nav" data-to="run">Noter</span>` : '';
      const did = done ? [...ws.map((w) => `${w.name} · ${fmt(wVol(w) / 1000, 1)} t`), ...rs.map((r) => `Course ${fmt(r.dist / 1000, 1)} km`)].join(' · ') : '';
      return `<div class="row ${isToday ? 'wk-today' : ''}" style="padding:9px 0;border-bottom:1px solid var(--line)">
        <div style="width:44px"><div class="xs mute">${'LMMJVSD'[i]}${['un', 'ar', 'er', 'eu', 'en', 'am', 'im'][i]}</div><b class="tnum">${d.getDate()}</b></div>
        <div class="grow"><div class="ellipsis" style="font-weight:${isToday ? 700 : 500};${v === 'rest' || !v ? 'color:var(--mute)' : ''}">${esc(label)}</div>${did ? `<div class="xs mute ellipsis">${esc(did)}</div>` : ''}</div>${status}</div>`;
    }).join('');
    const planned = Object.values(S.program.week).filter((v) => v && v !== 'rest').length;
    const doneN = Array.from({ length: 7 }, (_, i) => { const k = A.dayKey(new Date(wk0 + i * 864e5 + 12 * 36e5)); return S.workouts.some((w) => A.dayKey(w.start) === k) || S.runs.some((r) => A.dayKey(r.start) === k); }).filter(Boolean).length;
    return `<div class="card mt16" id="week"><div class="row between"><div class="eyebrow">Ma semaine</div><span class="small mute">${doneN} / ${planned} faits · <button class="link" data-act="nav" data-to="program">modifier</button></span></div>
      <div class="mt8">${rows}</div></div>`;
  }
  function newWorkout(name, items = [], dayId = null) {
    S.active = {
      id: A.uid(), start: Date.now(), name, dayId,
      ex: items.map((it) => {
        const prev = lastSets(it.ex);
        const n = +it.sets || (prev ? prev.length : 3);
        return { id: it.ex, target: it.reps ? `${it.sets || n}×${it.reps}` : '', rest: +it.rest || 0, note: it.note || '', sets: Array.from({ length: n }, () => ({ w: '', r: '', done: false })) };
      }),
    };
    A.save(); A.wake(true); A.nav('train');
  }
  A.act({
    'w-start': () => { A.closeSheet(); newWorkout(`Séance du ${A.dateFR(Date.now(), { weekday: 'long' })}`); },
    'w-order': () => { reorder = !reorder; A.render(true); },
    'w-mv': (el) => { const a = S.program.days, i = +el.dataset.d, j = i + +el.dataset.v; if (a[j]) { [a[i], a[j]] = [a[j], a[i]]; A.save(); A.render(true); } },
    'pg-new': () => { const d = { id: A.uid(), name: `Nouvelle séance`, items: [] }; S.program.days.push(d); A.save(); A.nav('program'); setTimeout(() => { const el = document.querySelectorAll('[data-in=pg-dname]'); const last = el[el.length - 1]; if (last) { last.scrollIntoView({ block: 'center' }); last.select(); } }, 350); },
    'w-other': () => {
      if (S.active) { A.nav('train'); return; }
      A.sheet(`<h3>Quelle séance aujourd'hui ?</h3><div class="col mt16">${S.program.days.map((d) => `<button class="btn dark block" style="justify-content:flex-start" data-act="w-start-day" data-id="${d.id}">${esc(d.name)}</button>`).join('')}
        <button class="btn block" data-act="w-start">${ic('plus')} Séance libre (exos au choix)</button></div>
        <div class="xs mute mt16">Pour changer durablement (ex : lundi ↔ mercredi), va dans Séance → Ordre → « Changer quel jour… ».</div>`);
    },
    'w-start-day': (el) => { A.closeSheet(); const d = S.program.days.find((x) => x.id === el.dataset.id); if (d) newWorkout(d.name, d.items, d.id); },
  });

  // ---------- Séance active ----------
  let elapsedIv = null;
  function workoutView() {
    const w = S.active;
    const doneSets = w.ex.reduce((m, e) => m + e.sets.filter((s) => s.done).length, 0);
    const volume = w.ex.reduce((m, e) => m + vol(e.sets.filter((s) => s.done)), 0);
    return `
      <div class="wk-head">
        <div class="row between">
          <button class="icon-btn" data-act="w-menu">${ic('dots')}</button>
          <div class="center grow"><div class="eyebrow ellipsis">${esc(w.name)}</div>
            <div class="tnum" style="font-size:22px;font-weight:800" id="w-elapsed">${A.dur((Date.now() - w.start) / 1000)}</div></div>
          <button class="btn sm" data-act="w-finish">Terminer</button>
        </div>
        <div class="row mt8 small mute" style="justify-content:center;gap:18px"><span><b style="color:var(--fg)">${doneSets}</b> séries</span><span><b style="color:var(--fg)">${fmt(volume)}</b> kg</span>
        <button class="small link" data-act="rest-quick">Repos ${A.dur(S.settings.rest)}</button></div>
      </div>
      ${w.ex.map((e, i) => exCard(e, i)).join('')}
      <button class="btn block dark" data-act="w-add">${ic('plus')} Ajouter un exercice</button>
      <button class="btn block ghost mt8" data-act="nav" data-to="timer">${ic('timer')} Chrono / WOD</button>
      <button class="btn block mt24" data-act="w-finish" style="height:56px">${ic('check')} Terminer et enregistrer</button>
      <button class="small link center" style="display:block;margin:22px auto 0;color:var(--mute)" data-act="w-cancel">Abandonner sans enregistrer</button>`;
  }
  function exCard(e, i) {
    const x = A.ex(e.id);
    const prev = lastSets(e.id) || [];
    const pb = best(sessionsFor(e.id).flatMap((s) => s.sets));
    return `<div class="exc" data-i="${i}">
      <div class="hd">
        <div class="thumb" data-act="nav" data-to="ex/${e.id}">${A.fig(e.id)}</div>
        <div class="grow" data-act="nav" data-to="ex/${e.id}"><h3 class="ellipsis">${esc(x.n)}</h3>
          <div class="target">${e.target ? `Objectif ${esc(e.target)} · ` : ''}${EX.M[x.m] || ''}${pb ? ` · 1RM est. ${fmt(pb)} kg` : ''}</div>
          ${e.note ? `<div class="target" style="color:#ccc">${esc(e.note)}</div>` : ''}
          ${A.loadHint && A.loadHint(e) ? `<div class="target hint">↗ ${esc(A.loadHint(e))}</div>` : ''}</div>
        <button class="icon-btn" data-act="w-ex-menu" data-i="${i}">${ic('dots')}</button>
      </div>
      <table class="sets"><thead><tr><th>#</th><th>Précédent</th><th>kg</th><th>Reps</th><th></th></tr></thead><tbody>
      ${e.sets.map((s, j) => {
        const p = prev[j];
        return `<tr class="${s.done ? 'done' : ''}">
          <td class="n" data-act="w-set-menu" data-i="${i}" data-j="${j}">${s.t === 'w' ? 'É' : s.t === 'd' ? 'D' : j + 1}</td>
          <td class="prev">${p ? setStr(p) : '–'}</td>
          <td><input inputmode="decimal" data-in="w-val" data-i="${i}" data-j="${j}" data-k="w" value="${esc(s.w)}" placeholder="${p ? esc(p.w) : ''}"></td>
          <td><input inputmode="numeric" data-in="w-val" data-i="${i}" data-j="${j}" data-k="r" value="${esc(s.r)}" placeholder="${p ? esc(p.r) : ''}"></td>
          <td><button class="chk" data-act="w-done" data-i="${i}" data-j="${j}">${ic('check')}</button></td></tr>`;
      }).join('')}
      </tbody></table>
      <div class="row mt8"><button class="btn sm dark grow" data-act="w-add-set" data-i="${i}">${ic('plus')} Série</button>
      <button class="btn sm ghost" data-act="w-rest-edit" data-i="${i}">${ic('timer')} ${A.dur(e.rest || S.settings.rest)}</button></div>
    </div>`;
  }
  A.route('train:after', () => {
    clearInterval(elapsedIv);
    if (S.active) elapsedIv = setInterval(() => { const el = $('#w-elapsed'); if (!el || !S.active) return clearInterval(elapsedIv); el.textContent = A.dur((Date.now() - S.active.start) / 1000); }, 1000);
  });
  const rr = () => A.render(true);

  A.act({
    'w-val': (el) => { const s = S.active.ex[+el.dataset.i].sets[+el.dataset.j]; s[el.dataset.k] = el.value.replace(',', '.'); A.save(); },
    'w-done': (el) => {
      const e = S.active.ex[+el.dataset.i], j = +el.dataset.j, s = e.sets[j];
      if (!s.done) {
        const prev = (lastSets(e.id) || [])[j];
        const before = e.sets[j - 1];
        if (s.w === '' ) s.w = prev ? prev.w : before ? before.w : '';
        if (s.r === '') s.r = prev ? prev.r : before ? before.r : '';
        if (!s.r && !s.w) { A.toast('Renseigne au moins les reps'); return; }
        s.done = true; A.restStart(e.rest || S.settings.rest);
        if (navigator.vibrate) navigator.vibrate(30);
      } else s.done = false;
      A.save(); rr();
    },
    'w-add-set': (el) => { const e = S.active.ex[+el.dataset.i]; const l = e.sets[e.sets.length - 1]; e.sets.push({ w: l ? l.w : '', r: l ? l.r : '', done: false }); A.save(); rr(); },
    'rest-quick': () => A.restStart(S.settings.rest),
    'w-rest-edit': (el) => {
      const i = +el.dataset.i, e = S.active.ex[i];
      A.sheet(`<h3>Temps de repos — ${esc(A.ex(e.id).n)}</h3>
        <div class="grid3 mt16">${[30, 45, 60, 75, 90, 120, 150, 180, 240].map((s) => `<button class="btn ${((e.rest || S.settings.rest) === s) ? '' : 'dark'}" data-act="w-rest-set" data-i="${i}" data-s="${s}">${A.dur(s)}</button>`).join('')}</div>`);
    },
    'w-rest-set': (el) => { S.active.ex[+el.dataset.i].rest = +el.dataset.s; A.save(); A.closeSheet(); rr(); },
    'w-set-menu': (el) => {
      const i = +el.dataset.i, j = +el.dataset.j;
      A.sheet(`<h3>Série ${j + 1}</h3><div class="col mt16">
        <button class="btn dark block" data-act="w-set-type" data-i="${i}" data-j="${j}" data-t="">Série normale</button>
        <button class="btn dark block" data-act="w-set-type" data-i="${i}" data-j="${j}" data-t="w">Échauffement (É)</button>
        <button class="btn dark block" data-act="w-set-type" data-i="${i}" data-j="${j}" data-t="d">Dégressive (D)</button>
        <button class="btn danger block" data-act="w-set-del" data-i="${i}" data-j="${j}">${ic('trash')} Supprimer la série</button></div>`);
    },
    'w-set-type': (el) => { S.active.ex[+el.dataset.i].sets[+el.dataset.j].t = el.dataset.t; A.save(); A.closeSheet(); rr(); },
    'w-set-del': (el) => { S.active.ex[+el.dataset.i].sets.splice(+el.dataset.j, 1); A.save(); A.closeSheet(); rr(); },
    'w-ex-menu': (el) => {
      const i = +el.dataset.i, e = S.active.ex[i];
      A.sheet(`<h3>${esc(A.ex(e.id).n)}</h3><div class="col mt16">
        <label class="f">Note</label><input value="${esc(e.note)}" data-in="w-note" data-i="${i}" placeholder="Réglage machine, sensation…">
        <button class="btn dark block" data-act="w-ex-move" data-i="${i}" data-d="-1">${ic('up')} Monter</button>
        <button class="btn dark block" data-act="w-ex-move" data-i="${i}" data-d="1">${ic('down')} Descendre</button>
        <button class="btn dark block" data-act="w-ex-swap" data-i="${i}">${ic('swap')} Remplacer</button>
        <button class="btn danger block" data-act="w-ex-del" data-i="${i}">${ic('trash')} Retirer</button></div>`, { onClose: rr });
    },
    'w-note': (el) => { S.active.ex[+el.dataset.i].note = el.value; A.save(); },
    'w-ex-move': (el) => { const i = +el.dataset.i, d = +el.dataset.d, a = S.active.ex; if (a[i + d]) { [a[i], a[i + d]] = [a[i + d], a[i]]; A.save(); } A.closeSheet(); },
    'w-ex-del': (el) => { S.active.ex.splice(+el.dataset.i, 1); A.save(); A.closeSheet(); },
    'w-ex-swap': (el) => { const i = +el.dataset.i; A.closeSheet(); picker((ids) => { if (ids[0]) { S.active.ex[i].id = ids[0]; A.save(); rr(); } }, true); },
    'w-add': () => picker((ids) => {
      ids.forEach((id) => { const prev = lastSets(id); const n = prev ? prev.length : 3; S.active.ex.push({ id, target: '', rest: 0, note: '', sets: Array.from({ length: n }, () => ({ w: '', r: '', done: false })) }); });
      A.save(); rr();
    }),
    'w-menu': () => A.sheet(`<h3>Séance</h3><label class="f">Nom</label><input value="${esc(S.active.name)}" data-in="w-name">
      <button class="btn block mt16" data-act="sheet-close">OK</button>`, { onClose: rr }),
    'w-name': (el) => { S.active.name = el.value; A.save(); },
    'w-cancel': async () => { if (await A.confirmBox('Abandonner cette séance ? Rien ne sera enregistré.', 'Abandonner')) { S.active = null; A.save(); A.restStop(); A.wake(false); A.render(); } },
    'w-finish': async () => {
      const w = S.active;
      // une série remplie (charge ou reps) compte même si tu n'as pas coché ✓
      const filled = (s) => s.done || (s.r !== '' && s.r != null && +s.r > 0);
      w.ex.forEach((e) => e.sets.forEach((s) => { if (!s.done && filled(s)) { s.done = true; if (s.w === '') s.w = 0; } }));
      const n = w.ex.reduce((m, e) => m + e.sets.filter((s) => s.done).length, 0);
      if (!n) { A.toast('Remplis au moins une série (charge et reps) pour enregistrer.', 3500); return; }
      if (!(await A.confirmBox('Terminer et enregistrer la séance ?', 'Terminer', false))) return;
      // records
      const prs = [];
      for (const e of w.ex) {
        const d = e.sets.filter((s) => s.done); if (!d.length) continue;
        const old = sessionsFor(e.id).flatMap((s) => s.sets);
        if (old.length) {
          if (best(d) > best(old) + 0.01) prs.push(`${A.ex(e.id).n} : 1RM est. ${fmt(best(d))} kg`);
          else if (maxW(d) > maxW(old)) prs.push(`${A.ex(e.id).n} : ${fmt(maxW(d), 1)} kg`);
        }
      }
      w.end = Date.now();
      w.ex = w.ex.map((e) => ({ ...e, sets: e.sets.filter((s) => s.done) })).filter((e) => e.sets.length);
      w.prs = prs;
      S.workouts.push(w); S.active = null; A.save(true); A.restStop(); A.wake(false); A.doneSound();
      A.nav('session/' + w.id);
      if (prs.length) setTimeout(() => A.toast(`🏆 ${prs.length} record${prs.length > 1 ? 's' : ''} !`, 3000), 400);
    },
  });

  // ---------- Sélecteur d'exercices ----------
  const P = { q: '', m: '', sel: [], cb: null, single: false };
  function picker(cb, single = false) {
    Object.assign(P, { q: '', m: '', sel: [], cb, single });
    A.sheet(`<div class="row between"><h3>${single ? 'Choisir un exercice' : 'Ajouter des exercices'}</h3>
      <button class="btn sm" data-act="pk-ok" id="pk-ok" ${single ? 'style="display:none"' : ''}>Ajouter</button></div>
      <input class="mt16" placeholder="Rechercher (ex : développé, poulie, squat…)" data-in="pk-q" id="pk-q" autocomplete="off">
      <div class="chips mt8" id="pk-chips"></div>
      <div id="pk-list" class="mt8"></div>
      <button class="btn ghost block mt16" data-act="pk-custom">${ic('plus')} Créer un exercice perso</button>`, { full: true });
    pkRender();
  }
  A.picker = picker;
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  function filterEx(q, m) {
    const nq = norm(q).split(/\s+/).filter(Boolean);
    return A.allEx().filter((x) => (!m || x.m === m) && nq.every((t) => norm(`${x.n} ${EX.M[x.m]} ${EX.E[x.e]}`).includes(t)));
  }
  function chipsHtml(sel, act) {
    return [['', 'Tous'], ...Object.entries(EX.M)].map(([k, v]) => `<button class="chip ${sel === k ? 'on' : ''}" data-act="${act}" data-m="${k}">${v}</button>`).join('');
  }
  function pkRender() {
    $('#pk-chips').innerHTML = chipsHtml(P.m, 'pk-m');
    const list = filterEx(P.q, P.m);
    // récemment utilisés en premier
    const used = new Map(); S.workouts.forEach((w, i) => w.ex.forEach((e) => used.set(e.id, i)));
    list.sort((a, b) => (used.has(b.id) ? used.get(b.id) : -1) - (used.has(a.id) ? used.get(a.id) : -1));
    $('#pk-list').innerHTML = list.length ? `<div class="list">${list.slice(0, 160).map((x) => {
      const on = P.sel.includes(x.id);
      return `<div class="li" data-act="pk-tog" data-id="${x.id}"><div class="thumb ${on ? 'sel' : ''}">${Figure.render(x.p, x.e)}</div>
        <div class="grow"><h3 class="ellipsis" style="font-size:15.5px">${esc(x.n)}</h3><div class="mute small">${EX.M[x.m]} · ${EX.E[x.e]}${used.has(x.id) ? ' · récent' : ''}</div></div>
        ${on ? `<span class="pill-n">${P.sel.indexOf(x.id) + 1}</span>` : ''}</div>`;
    }).join('')}</div>` : `<div class="empty">Aucun résultat. Crée-le en exercice perso ↓</div>`;
    const b = $('#pk-ok'); if (b) b.textContent = P.sel.length ? `Ajouter (${P.sel.length})` : 'Ajouter';
  }
  A.act({
    'pk-q': (el) => { P.q = el.value; pkRender(); },
    'pk-m': (el) => { P.m = el.dataset.m; pkRender(); },
    'pk-tog': (el) => {
      const id = el.dataset.id;
      if (P.single) { const cb = P.cb; A.closeSheet(); cb([id]); return; }
      P.sel = P.sel.includes(id) ? P.sel.filter((x) => x !== id) : [...P.sel, id]; pkRender();
    },
    'pk-ok': () => { const cb = P.cb, s = P.sel.slice(); A.closeSheet(); cb(s); },
    'pk-custom': () => {
      const cb = P.cb, single = P.single, q = P.q;
      A.sheet(`<h3>Nouvel exercice</h3>
        <label class="f">Nom</label><input id="cx-n" value="${esc(q)}">
        <label class="f">Muscle</label><select id="cx-m">${Object.entries(EX.M).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select>
        <label class="f">Équipement</label><select id="cx-e">${Object.entries(EX.E).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select>
        <label class="f">Illustration (mouvement le plus proche)</label><select id="cx-p">${Figure.poses.map((p) => `<option>${p}</option>`).join('')}</select>
        <button class="btn block mt16" data-act="cx-save">Créer</button>`);
      A.act({ 'cx-save': () => {
        const n = $('#cx-n').value.trim(); if (!n) return;
        const x = { id: 'custom_' + A.uid(), n, m: $('#cx-m').value, e: $('#cx-e').value, p: $('#cx-p').value };
        S.custom.push(x); A.save(); A.closeSheet(); if (cb) cb([x.id]); else A.render(true);
      } });
    },
  });

  // ---------- Bibliothèque ----------
  const LB = { q: '', m: '' };
  A.route('lib', () => `
    <div class="row"><button class="icon-btn" data-act="back">${ic('back')}</button><div><div class="eyebrow">${A.allEx().length} exercices</div><h1 style="margin:0">Bibliothèque</h1></div></div>
    <input class="mt16" placeholder="Rechercher…" data-in="lb-q" value="${esc(LB.q)}" autocomplete="off">
    <div class="chips mt8" id="lb-chips">${chipsHtml(LB.m, 'lb-m')}</div>
    <div id="lb-list" class="mt8">${libList()}</div>
    <button class="btn ghost block mt16" data-act="pk-custom-lib">${ic('plus')} Créer un exercice perso</button>`);
  function libList() {
    const l = filterEx(LB.q, LB.m);
    return `<div class="list">${l.map((x) => {
      const n = sessionsFor(x.id).length;
      return `<div class="li" data-act="nav" data-to="ex/${x.id}"><div class="thumb">${Figure.render(x.p, x.e)}</div>
      <div class="grow"><h3 class="ellipsis" style="font-size:15.5px">${esc(x.n)}</h3><div class="mute small">${EX.M[x.m]} · ${EX.E[x.e]}${n ? ` · ${n} séance${n > 1 ? 's' : ''}` : ''}</div></div><span class="chev">${ic('chev')}</span></div>`;
    }).join('')}</div>`;
  }
  A.act({
    'lb-q': (el) => { LB.q = el.value; $('#lb-list').innerHTML = libList(); },
    'lb-m': (el) => { LB.m = el.dataset.m; $('#lb-chips').innerHTML = chipsHtml(LB.m, 'lb-m'); $('#lb-list').innerHTML = libList(); },
    'pk-custom-lib': () => { P.cb = null; P.q = LB.q; A.closeSheet(); actionsCall('pk-custom'); },
  });
  function actionsCall(name) { const b = document.createElement('button'); b.dataset.act = name; b.style.display = 'none'; document.body.appendChild(b); b.click(); b.remove(); }

  // ---------- Détail d'un exercice ----------
  let exMetric = 'e1rm';
  A.route('ex', (id) => {
    const x = A.ex(id);
    const ss = sessionsFor(id);
    const all = ss.flatMap((s) => s.sets);
    const pts = ss.map((s) => [s.w.start, exMetric === 'e1rm' ? best(s.sets) : exMetric === 'max' ? maxW(s.sets) : vol(s.sets)]);
    const bestSet = all.reduce((b, s) => (A.e1rm(+s.w, +s.r) > A.e1rm(+b?.w, +b?.r) ? s : b), null);
    const maxReps = all.reduce((m, s) => Math.max(m, +s.r || 0), 0);
    return `
      <div class="row"><button class="icon-btn" data-act="back">${ic('back')}</button><div class="grow"><div class="eyebrow">${EX.M[x.m]} · ${EX.E[x.e]}</div></div></div>
      <h1>${esc(x.n)}</h1>
      <div class="figbox mt16">${A.fig(id, { animate: true, cls: 'fig-xl' })}</div>
      <div class="grid3 mt16">
        <div class="card stat"><div class="v">${fmt(best(all))}<span class="u">kg</span></div><div class="l">1RM estimé</div></div>
        <div class="card stat"><div class="v">${fmt(maxW(all), 1)}<span class="u">kg</span></div><div class="l">Charge max</div></div>
        <div class="card stat" style="margin-top:0"><div class="v">${ss.length}</div><div class="l">Séances</div></div>
      </div>
      ${bestSet ? `<div class="mute small mt8">Meilleure série : <b style="color:var(--fg)">${setStr(bestSet)}</b> · reps max ${maxReps}</div>` : ''}
      <h2>Progression</h2>
      <div class="chips">${[['e1rm', '1RM estimé'], ['max', 'Charge max'], ['vol', 'Volume']].map(([k, v]) => `<button class="chip ${exMetric === k ? 'on' : ''}" data-act="ex-metric" data-k="${k}">${v}</button>`).join('')}</div>
      <div class="card mt8">${A.lineChart(pts, { labels: (t) => A.dateFR(t, { day: 'numeric', month: 'short' }) })}</div>
      <h2>Historique</h2>
      ${ss.length ? `<div class="list">${ss.slice().reverse().map((s) => `<div class="li" data-act="nav" data-to="session/${s.w.id}"><div class="grow">
        <div class="mute small">${A.dateFR(s.w.start, { weekday: 'short', day: 'numeric', month: 'short', year: '2-digit' })}</div>
        <div class="tnum" style="margin-top:2px">${s.sets.map(setStr).join('  ·  ')}</div></div></div>`).join('')}</div>` : '<div class="card empty">Jamais fait pour l\'instant.</div>'}`;
  });
  A.act({ 'ex-metric': (el) => { exMetric = el.dataset.k; A.render(true); } });

  // ---------- Détail d'une séance passée ----------
  A.route('session', (id) => {
    const w = S.workouts.find((x) => x.id === id);
    if (!w) return '<div class="empty">Séance introuvable</div>';
    return `
      <div class="row"><button class="icon-btn" data-act="nav" data-to="train">${ic('back')}</button><div class="eyebrow grow">${A.dateFR(w.start)}</div>
      <button class="icon-btn" data-act="s-del" data-id="${w.id}">${ic('trash')}</button></div>
      <h1>${esc(w.name)}</h1>
      <div class="grid3 mt16">
        <div class="card stat"><div class="v">${A.dur((w.end - w.start) / 1000)}</div><div class="l">Durée</div></div>
        <div class="card stat" style="margin-top:0"><div class="v">${fmt(wVol(w))}<span class="u">kg</span></div><div class="l">Volume</div></div>
        <div class="card stat" style="margin-top:0"><div class="v">${wSets(w)}</div><div class="l">Séries</div></div>
      </div>
      ${w.prs && w.prs.length ? `<div class="card mt16"><div class="row">${ic('trophy')}<h3>Records</h3></div>${w.prs.map((p) => `<div class="small mt8">${esc(p)}</div>`).join('')}</div>` : ''}
      <h2>Exercices</h2>
      ${w.ex.map((e) => `<div class="card tap" data-act="nav" data-to="ex/${e.id}"><div class="row"><div class="thumb">${A.fig(e.id)}</div><div class="grow"><h3>${esc(A.ex(e.id).n)}</h3>
        <div class="tnum small mt8">${e.sets.map((s, j) => `<div class="row between"><span class="mute">${s.t === 'w' ? 'Échauff.' : s.t === 'd' ? 'Dégressive' : 'Série ' + (e.sets.slice(0, j + 1).filter((x) => !x.t).length)}</span><span>${setStr(s)}</span></div>`).join('')}</div></div></div></div>`).join('')}`;
  });
  A.act({ 's-del': async (el) => { if (await A.confirmBox('Supprimer cette séance de l\'historique ?', 'Supprimer')) { S.workouts = S.workouts.filter((w) => w.id !== el.dataset.id); A.S.workouts = S.workouts; A.save(); A.nav('train'); } } });

  // ---------- Programme ----------
  A.route('program', () => {
    const days = S.program.days;
    return `
      <div class="row"><button class="icon-btn" data-act="nav" data-to="train">${ic('back')}</button><div class="grow"><div class="eyebrow">Planification</div><h1 style="margin:0">Programme</h1></div></div>
      ${weekHtml()}
      ${S.program.rules && S.program.rules.length ? `<div class="card mt16 coach"><div class="eyebrow">Règles du programme</div><ul>${S.program.rules.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
      ${days.map((d, di) => `
        <div class="card mt16">
          <div class="row"><input value="${esc(d.name)}" data-in="pg-dname" data-d="${di}" style="font-weight:700;font-size:17px">
            <button class="icon-btn" data-act="pg-dmenu" data-d="${di}">${ic('dots')}</button></div>
          ${d.items.map((it, ii) => `
            <div class="row mt16" style="align-items:flex-start">
              <div class="thumb" style="width:44px;height:44px">${A.fig(it.ex)}</div>
              <div class="grow">
                <div class="row between"><b class="ellipsis" style="font-size:15px">${esc(A.ex(it.ex).n)}</b>
                  <span class="row gap6"><button class="chev" data-act="pg-imove" data-d="${di}" data-i="${ii}" data-v="-1">${ic('up')}</button><button class="chev" data-act="pg-imove" data-d="${di}" data-i="${ii}" data-v="1">${ic('down')}</button><button class="chev" data-act="pg-idel" data-d="${di}" data-i="${ii}">${ic('x')}</button></span></div>
                <div class="grid3 mt8" style="gap:6px">
                  <div><div class="xs mute">Séries</div><input inputmode="numeric" value="${esc(it.sets)}" data-in="pg-ival" data-d="${di}" data-i="${ii}" data-k="sets" style="padding:8px"></div>
                  <div><div class="xs mute">Reps</div><input value="${esc(it.reps)}" data-in="pg-ival" data-d="${di}" data-i="${ii}" data-k="reps" placeholder="8-10" style="padding:8px"></div>
                  <div><div class="xs mute">Repos</div><button class="field-t" style="padding:7px 8px;border-radius:12px" data-act="pg-rest" data-d="${di}" data-i="${ii}"><b style="font-size:16px">${it.rest ? A.dur(+it.rest) : '—'}</b></button></div>
                </div>
                <input class="mt8" value="${esc(it.note)}" data-in="pg-ival" data-d="${di}" data-i="${ii}" data-k="note" placeholder="Note (tempo, RPE, réglage…)" style="padding:8px;font-size:14px">
              </div></div>`).join('')}
          <button class="btn sm dark block mt16" data-act="pg-iadd" data-d="${di}">${ic('plus')} Exercice</button>
        </div>`).join('')}
      <button class="btn block mt16" data-act="pg-dadd">${ic('plus')} Ajouter un jour</button>
      <div class="card mt16"><h3>Remplacer par un autre programme</h3>
        <div class="mute small mt8">Colle un programme écrit (texte, notes, copie d'un PDF) : il est rangé en jours, séries, reps et repos, et chaque exo est relié à la bibliothèque.</div>
        <button class="btn sm dark mt16" data-act="pg-ai">Coller un programme</button></div>`;
  });
  const WDS = [[1, 'Lun'], [2, 'Mar'], [3, 'Mer'], [4, 'Jeu'], [5, 'Ven'], [6, 'Sam'], [0, 'Dim']];
  function weekLabel(v) { if (!v) return '—'; if (v === 'run') return 'Course'; if (v === 'rest') return 'Repos'; const d = S.program.days.find((x) => x.id === v); return d ? d.name.replace(/^\w+ — /, '') : '—'; }
  function weekHtml() {
    return `<div class="card mt16"><div class="eyebrow">Ma semaine</div>${WDS.map(([n, l]) => `<div class="row between mt8 tap" data-act="pg-wk" data-n="${n}"><span class="mute" style="width:44px">${l}</span><b class="grow ellipsis small">${esc(weekLabel(S.program.week[n]))}</b>${ic('chev')}</div>`).join('')}
      ${S.program.run ? `<div class="xs mute mt16">${esc(S.program.run.note || '')}</div>` : ''}</div>`;
  }
  A.act({
    'pg-wk': (el) => {
      const n = +el.dataset.n;
      const opts = [...S.program.days.map((d) => [d.id, d.name]), ['run', 'Course'], ['rest', 'Repos'], ['', 'Rien']];
      A.sheet(`<h3>${WDS.find((w) => w[0] === n)[1]}</h3><div class="col mt16">${opts.map(([v, l]) => `<button class="btn ${S.program.week[n] === v || (!v && !S.program.week[n]) ? '' : 'dark'} block" data-act="pg-wk-set" data-n="${n}" data-v="${v}">${esc(l)}</button>`).join('')}</div>`);
    },
    'pg-wk-set': (el) => { const n = +el.dataset.n; if (el.dataset.v) S.program.week[n] = el.dataset.v; else delete S.program.week[n]; A.save(); A.closeSheet(); A.render(true); },
  });
  A.act({
    'pg-dadd': () => { S.program.days.push({ id: A.uid(), name: `Jour ${S.program.days.length + 1}`, items: [] }); A.save(); A.render(true); },
    'pg-dname': (el) => { S.program.days[+el.dataset.d].name = el.value; A.save(); },
    'pg-dmenu': (el) => {
      const d = +el.dataset.d;
      A.sheet(`<h3>${esc(S.program.days[d].name)}</h3><div class="col mt16">
        <button class="btn dark block" data-act="pg-dmove" data-d="${d}" data-v="-1">${ic('up')} Monter</button>
        <button class="btn dark block" data-act="pg-dmove" data-d="${d}" data-v="1">${ic('down')} Descendre</button>
        <button class="btn dark block" data-act="pg-ddup" data-d="${d}">Dupliquer</button>
        <button class="btn danger block" data-act="pg-ddel" data-d="${d}">${ic('trash')} Supprimer le jour</button></div>`);
    },
    'pg-dmove': (el) => { const a = S.program.days, i = +el.dataset.d, j = i + +el.dataset.v; if (a[j]) [a[i], a[j]] = [a[j], a[i]]; A.save(); A.closeSheet(); A.render(true); },
    'pg-ddup': (el) => { const d = structuredClone(S.program.days[+el.dataset.d]); d.id = A.uid(); d.name += ' (copie)'; S.program.days.splice(+el.dataset.d + 1, 0, d); A.save(); A.closeSheet(); A.render(true); },
    'pg-ddel': (el) => { S.program.days.splice(+el.dataset.d, 1); A.save(); A.closeSheet(); A.render(true); },
    'pg-iadd': (el) => { const d = +el.dataset.d; picker((ids) => { ids.forEach((id) => S.program.days[d].items.push({ ex: id, sets: 3, reps: '8-12', rest: '', note: '' })); A.save(); A.render(true); }); },
    'pg-rest': async (el) => { const it = S.program.days[+el.dataset.d].items[+el.dataset.i]; const v = await A.pickTime(+it.rest || S.settings.rest, 'Repos'); if (v) { it.rest = v; A.save(); A.render(true); } },
    'pg-ival': (el) => { S.program.days[+el.dataset.d].items[+el.dataset.i][el.dataset.k] = el.value; A.save(); },
    'pg-imove': (el) => { const a = S.program.days[+el.dataset.d].items, i = +el.dataset.i, j = i + +el.dataset.v; if (a[j]) { [a[i], a[j]] = [a[j], a[i]]; A.save(); A.render(true); } },
    'pg-idel': (el) => { S.program.days[+el.dataset.d].items.splice(+el.dataset.i, 1); A.save(); A.render(true); },
    'pg-ai': () => {
      A.sheet(`<h3>Importer mon programme</h3>
        <div class="mute small mt8">Il remplacera le programme actuel.</div>
        <textarea id="pg-txt" class="mt16" style="min-height:240px" placeholder="Ex :\nLundi — Push\nDéveloppé couché 4x6-8 repos 2min\nDéveloppé incliné haltères 3x10\n…"></textarea>
        <button class="btn block mt16" data-act="pg-ai-go" id="pg-ai-go">Ranger mon programme</button>`, { full: true });
    },
    'pg-ai-go': async () => {
      const txt = $('#pg-txt').value.trim(); if (!txt) return;
      const b = $('#pg-ai-go'); b.disabled = true; b.innerHTML = '<span class="spinner" style="width:20px;height:20px"></span> Analyse…';
      try {
        const res = await A.ai.parseProgram(txt);
        S.program.week = {};
        S.program.days = res.days.map((d) => ({
          id: A.uid(), name: d.name,
          items: d.items.map((it) => {
            let id = it.exercise_id;
            if (!EX.byId[id] && !S.custom.find((c) => c.id === id)) {
              const x = { id: 'custom_' + A.uid(), n: it.custom_name || id, m: it.muscle && EX.M[it.muscle] ? it.muscle : 'fb', e: 'pdc', p: 'stand' };
              S.custom.push(x); id = x.id;
            }
            return { ex: id, sets: it.sets || 3, reps: it.reps || '', rest: it.rest_seconds || '', note: it.note || '' };
          }),
        }));
        A.save(); A.closeSheet(); A.render(); A.toast('Programme importé — vérifie-le');
      } catch (e) { A.toast(e.message, 4000); b.disabled = false; b.textContent = 'Ranger mon programme'; }
    },
  });
})();
