/* Noyau : stockage, sons, minuterie de repos, routeur, helpers UI */
(function () {
  const KEY = 'forme.v1';
  const DEF = {
    workouts: [], active: null, runs: [], activeRun: null, meals: [], weights: [],
    program: { days: [], week: {}, run: null, rules: [] }, custom: [], sleep: [], profile: {}, coach: null, chat: [], memory: [], seeded: 0,
    settings: {
      apiKey: '', model: 'claude-opus-5-5', rest: 90, goals: { kcal: 2840, p: 140, c: 390, f: 80 },
      theme: 'dark', audio: 'ambient', lockBeep: false, voice: true, volume: 0.9, name: '',
    },
  };
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  S = Object.assign(structuredClone(DEF), S);
  S.settings = Object.assign(structuredClone(DEF.settings), S.settings || {});
  S.settings.goals = Object.assign({}, DEF.settings.goals, S.settings.goals || {});
  S.program = Object.assign({ days: [], week: {}, run: null, rules: [] }, S.program || {});

  // Données de départ (une seule fois)
  if (!S.seeded && window.SEED) {
    const D = window.SEED, uid0 = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    S.profile = Object.assign({}, D.profile, S.profile);
    const g = S.settings.goals;
    if (g.kcal === 2500 && g.p === 160) S.settings.goals = { ...D.goals };
    if (!S.weights.length) S.weights.push({ ts: Date.now(), kg: D.weight });
    if (!S.runs.length) D.runs.forEach((r) => { const [m, sec] = r.t.split(':').map(Number); S.runs.push({ id: uid0(), start: new Date(r.d).getTime(), time: m * 60 + sec, dist: r.km * 1000, splits: [], pts: [], src: 'nrc' }); });
    if (!S.program.days.length) {
      const ids = {};
      S.program.days = D.days.map((d) => { const id = uid0(); ids[d.key] = id; return { id, name: d.name, items: d.items.map(([ex, sets, reps, rest, note]) => ({ ex, sets, reps, rest, note })) }; });
      S.program.week = Object.fromEntries(Object.entries(D.week).map(([wd, k]) => [wd, ids[k] || k]));
      S.program.run = D.run; S.program.rules = D.rules;
    }
    S.seeded = 1;
  }
  if ((S.seeded || 0) < 2 && window.SEED2) {
    const D = window.SEED2, uid0 = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    const lun = S.program.days.find((d) => /^Lundi/.test(d.name)), mer = S.program.days.find((d) => /^Mercredi/.test(d.name));
    if (D.swap && lun && mer && S.program.week[1] === lun.id && S.program.week[3] === mer.id) { S.program.week[1] = mer.id; S.program.week[3] = lun.id; }
    const W = D.workout;
    if (!S.workouts.some((w) => w.seed === W.key)) {
      const start = new Date(W.start).getTime();
      S.workouts.push({ id: uid0(), seed: W.key, start, end: start + W.min * 60000, name: mer ? mer.name.replace(/^Mercredi — /, '') : W.name, dayId: mer ? mer.id : null, prs: [],
        ex: W.ex.map(([id, sets, note]) => ({ id, note: note || '', target: '', rest: 0, sets: sets.map(([w, r, t]) => ({ w, r, done: true, ...(t ? { t } : {}) })) })) });
      S.workouts.sort((a, b) => a.start - b.start);
    }
    D.meals.forEach((m) => {
      const ts = new Date(m.at).getTime();
      if (S.meals.some((x) => x.ts === ts && x.name === m.name)) return;
      S.meals.push({ id: uid0(), ts, meal: m.meal, name: m.name, text: m.text, thumb: null, eval: m.eval,
        items: m.items.map(([name, grams, kcal, protein, carbs, fat]) => ({ name, grams, kcal, protein, carbs, fat })) });
    });
    S.program.days.forEach((d) => { d.name = d.name.replace(/^(Lundi|Mardi|Mercredi|Jeudi|Vendredi|Samedi|Dimanche) — /, ''); });
    S.memory = S.memory || [];
    D.memory.forEach((t) => { if (!S.memory.some((m) => m.text === t)) S.memory.push({ ts: Date.now(), text: t }); });
    S.seeded = 2;
  }
  if ((S.seeded || 0) < 3) {
    S.profile.age = S.profile.age || 17;
    S.profile.goal = "Hybrid athlete : plus gros sans look bodybuilder, sec, fort, meilleur en course sans perdre de muscle, physique en V, agile. Paliers : 72 → 75 → 78 kg en restant sec.";
    S.profile.context = "Terminale bac pro animation. Internat en semaine (lever 7 h, cantine), week-end chez sa mère (repas peu sains). Salle accessible.";
    S.memory = S.memory || [];
    ["Peau sèche mais douce, peu d'acné ; les boutons actuels viennent probablement du rasage.",
     "Ses deux freins cette année : pas assez de sommeil et pas assez de calories (internat).",
     "Déteste les emplois du temps heure par heure : il veut des quotas par jour, placés quand il veut.",
     "Pas de morale, pas de dates ni de délais dans les conseils.",
     "Après le bac : glow up à plein temps (cuisine maison, WHOOP, calisthénie). Décision prise, ne pas en discuter.",
     "Cette année : stage de 2 mois et plus, heures de permis à partir de janvier."]
      .forEach((t) => { if (!S.memory.some((m) => m.text === t)) S.memory.push({ ts: Date.now(), text: t }); });
    S.seeded = 3;
  }
  function applyTheme(t = S.settings.theme || 'dark') {
    document.documentElement.dataset.theme = t;
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t === 'cosy' ? '#F7F0E6' : '#000000';
  }
  applyTheme();

  let saveT = null;
  function save(now) {
    clearTimeout(saveT);
    const w = () => {
      if (window.__noSave) return;
      try { localStorage.setItem(KEY, JSON.stringify(S)); }
      catch (e) { toast('Stockage plein : supprime des photos ou exporte tes données'); }
    };
    if (now) w(); else saveT = setTimeout(w, 250);
  }
  window.addEventListener('pagehide', () => save(true));
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(true); });

  // stockage persistant (évite l'éviction iOS)
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fmt = (n, d = 0) => (n == null || isNaN(n) ? '–' : Number(n).toLocaleString('fr-FR', { maximumFractionDigits: d, minimumFractionDigits: 0 }));
  const pad = (n) => String(n).padStart(2, '0');
  function dur(sec, long) {
    sec = Math.max(0, Math.round(sec));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    if (h || long) return `${h}:${pad(m)}:${pad(s)}`;
    return `${m}:${pad(s)}`;
  }
  const dayKey = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const dateFR = (t, o = { weekday: 'long', day: 'numeric', month: 'long' }) => new Date(t).toLocaleDateString('fr-FR', o);
  const timeFR = (t) => new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  const e1rm = (w, r) => (w > 0 && r > 0 ? (r === 1 ? w : w * (1 + r / 30)) : 0);
  const startOfWeek = (t = Date.now()) => { const d = new Date(t); const k = (d.getDay() + 6) % 7; d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - k); return d.getTime(); };

  // ---------- Icônes ----------
  const I = {
    home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h14V10"/>',
    dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
    run: '<circle cx="14" cy="4.5" r="1.8"/><path d="M8 21l3-6 3 2v5M6 11l3-3h5l2 4 3 1M11 15l-1-4"/>',
    food: '<path d="M5 3v8a3 3 0 0 0 3 3v7M8 3v6M11 3v8a3 3 0 0 1-3 3M17 21V3c-2 1-3 4-3 8h3"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    chev: '<path d="M9 5l7 7-7 7"/>',
    chat: '<path d="M20.5 11.5a8.5 8.5 0 0 1-12.3 7.6L3.5 20.5l1.3-4.4A8.5 8.5 0 1 1 20.5 11.5z"/><path d="M8.5 10.5h7M8.5 13.5h4.5"/>',
    send: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    dots: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    camera: '<path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13" r="4"/>',

    up: '<path d="M6 15l6-6 6 6"/>', down: '<path d="M6 9l6 6 6-6"/>',
    play: '<path d="M7 4l13 8-13 8z"/>', pause: '<path d="M8 5v14M16 5v14"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="1"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    flame: '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-7 1 1 2 2 3 4 .5-2 0-5 0-7z"/>',
    scale: '<path d="M4 20h16l-2-12H6z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v4a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',
    swap: '<path d="M7 7h13l-4-4M17 17H4l4 4"/>',
  };
  const ic = (n, cls = 'i') => `<svg class="${cls}" viewBox="0 0 24 24">${I[n] || ''}</svg>`;

  // ---------- Toast ----------
  let tT;
  function toast(msg, ms = 2200) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(tT); tT = setTimeout(() => t.classList.remove('show'), ms);
  }

  // ---------- Feuille modale ----------
  let sheetClose = null;
  function sheet(html, opts = {}) {
    const el = $('#sheet');
    el.className = 'show' + (opts.full ? ' full' : '');
    el.innerHTML = `<div class="bd" data-act="sheet-close"></div><div class="pn"><div class="grab"></div>${html}</div>`;
    sheetClose = opts.onClose || null;
    document.body.style.overflow = 'hidden';
    return el.querySelector('.pn');
  }
  function closeSheet() {
    const el = $('#sheet'); el.className = ''; el.innerHTML = ''; document.body.style.overflow = '';
    const f = sheetClose; sheetClose = null; if (f) f();
  }
  function confirmBox(msg, okLabel = 'Confirmer', danger = true) {
    return new Promise((res) => {
      sheet(`<h3 style="margin:6px 0 18px;font-size:19px">${esc(msg)}</h3>
        <button class="btn block ${danger ? 'danger' : ''}" data-act="cf-ok">${esc(okLabel)}</button>
        <button class="btn ghost block mt8" data-act="sheet-close">Annuler</button>`, { onClose: () => res(false) });
      $('#sheet [data-act="cf-ok"]').onclick = () => { sheetClose = null; closeSheet(); res(true); };
    });
  }

  // ---------- Audio ----------
  let AC = null, master = null;
  function setSession(type) {
    try { if (navigator.audioSession) navigator.audioSession.type = type || S.settings.audio || 'ambient'; } catch (e) {}
  }
  function unlockAudio() {
    setSession();
    if (!AC) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      AC = new C(); master = AC.createGain(); master.connect(AC.destination);
    }
    if (AC.state === 'suspended') AC.resume();
    master.gain.value = S.settings.volume;
    // buffer silencieux pour "réveiller" la sortie sur iOS
    const b = AC.createBuffer(1, 1, 22050); const s = AC.createBufferSource(); s.buffer = b; s.connect(master); s.start(0);
  }
  ['touchend', 'click'].forEach((ev) => document.addEventListener(ev, unlockAudio, { passive: true }));
  // Après les bips, on relâche la sortie audio pour que la musique reste intacte
  let suspT = null;
  function beep(freq = 880, len = 0.15, when = 0, vol = 1) {
    if (!AC) unlockAudio();
    if (!AC) return;
    setSession();
    if (AC.state === 'suspended') AC.resume();
    clearTimeout(suspT);
    suspT = setTimeout(() => { try { AC.suspend(); } catch (e) {} }, (when + len) * 1000 + 1500);
    const t = AC.currentTime + when;
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.9 * vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + len + 0.05);
  }
  const tick = () => beep(1000, 0.12);
  const go = () => { beep(1400, 0.45); beep(1400 * 1.5, 0.45, 0, 0.35); };
  const half = () => beep(660, 0.18, 0, 0.7);
  const ten = () => { beep(880, 0.1, 0, 0.8); beep(880, 0.1, 0.16, 0.8); };
  // Signaux d'un compte à rebours : moitié, 10 s, 3-2-1, 0
  function cue(s, total, zero = true) {
    if (s === 0) { if (zero) go(); return; }
    if (s >= 1 && s <= 3) return tick();
    if (s === 10 && total > 15) return ten();
    const h = Math.round(total / 2);
    if (s === h && total >= 24 && h !== 10) return half();
  }
  const cueTimes = (total) => { const o = []; const h = Math.round(total / 2); if (total >= 24 && h !== 10) o.push([total - h, 0.18, 660]); if (total > 15) o.push([total - 10, 0.1, 880], [total - 9.84, 0.1, 880]); [3, 2, 1].forEach((k) => total > k && o.push([total - k, 0.12, 1000])); o.push([total, 0.5, 1400]); return o; };
  const doneSound = () => { beep(880, 0.15); beep(1175, 0.15, 0.17); beep(1568, 0.35, 0.34); };
  function speak(text) {
    if (!S.settings.voice || !window.speechSynthesis) return;
    try {
      const u = new SpeechSynthesisUtterance(text); u.lang = 'fr-FR'; u.rate = 1.02;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    } catch (e) {}
  }

  // Bip même écran verrouillé : fichier WAV (silence + bips) joué par un <audio>
  let lockAudio = null;
  function wavBlob(seconds) {
    const sr = 8000, n = Math.ceil(sr * (seconds + 1));
    const buf = new ArrayBuffer(44 + n), v = new DataView(buf);
    const w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVE'); w(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
    w(36, 'data'); v.setUint32(40, n, true);
    const bips = cueTimes(seconds);
    for (let i = 0; i < n; i++) {
      const t = i / sr; let s = 0;
      for (const [st, l, f] of bips) if (t >= st && t < st + l) s = Math.sin(2 * Math.PI * f * t) * 0.8 * Math.min(1, (st + l - t) * 20);
      v.setUint8(44 + i, 128 + Math.round(s * 120));
    }
    return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
  }
  function startLockAudio(sec) {
    stopLockAudio();
    if (!S.settings.lockBeep || sec < 4) return;
    try {
      lockAudio = new Audio(wavBlob(sec)); lockAudio.volume = 1;
      lockAudio.play().catch(() => {});
    } catch (e) {}
  }
  function stopLockAudio() { if (lockAudio) { try { lockAudio.pause(); URL.revokeObjectURL(lockAudio.src); } catch (e) {} lockAudio = null; } }

  // ---------- Écran allumé ----------
  let wl = null, wlWant = 0;
  async function wake(on) {
    wlWant = Math.max(0, wlWant + (on ? 1 : -1));
    try {
      if (wlWant > 0 && !wl && navigator.wakeLock) { wl = await navigator.wakeLock.request('screen'); wl.addEventListener('release', () => { wl = null; }); }
      if (wlWant === 0 && wl) { await wl.release(); wl = null; }
    } catch (e) {}
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && wlWant > 0 && !wl) { wlWant--; wake(true); } });

  // ---------- Minuterie de repos (globale) ----------
  const R = { end: 0, total: 0, last: -1, iv: null };
  function restStart(sec) {
    sec = Math.max(5, Math.round(sec || S.settings.rest));
    R.total = sec; R.end = Date.now() + sec * 1000; R.last = -1;
    $('#restbar').classList.add('show');
    startLockAudio(sec);
    if (!R.iv) R.iv = setInterval(restTick, 150);
    restTick();
  }
  function restAdd(d) {
    if (!R.end) return;
    R.end += d * 1000; R.total = Math.max(5, R.total + d);
    if (R.end < Date.now()) R.end = Date.now() + 1000;
    startLockAudio(Math.round((R.end - Date.now()) / 1000));
    restTick();
  }
  function restStop(silent) {
    R.end = 0; clearInterval(R.iv); R.iv = null; stopLockAudio();
    $('#restbar').classList.remove('show');
    if (!silent) {}
  }
  function restTick() {
    if (!R.end) return;
    const left = (R.end - Date.now()) / 1000;
    const s = Math.ceil(left);
    $('#rb-t').textContent = dur(Math.max(0, s));
    $('#rb-p').style.width = `${Math.max(0, Math.min(100, (1 - left / R.total) * 100))}%`;
    if (s !== R.last) {
      R.last = s;
      if (!lockAudio && s >= 0) cue(s, R.total);
    }
    if (left <= -0.6) { restStop(); toast('Repos terminé — c\'est reparti'); }
  }
  // Si l'app revient au premier plan après la fin
  document.addEventListener('visibilitychange', () => { if (!document.hidden) restTick(); });

  // ---------- Routeur ----------
  const routes = {};
  const actions = {};
  let current = { name: 'home', args: [] };
  function route(name, fn) { routes[name] = fn; }
  function act(map) { Object.assign(actions, map); }
  function parseHash() {
    const h = (location.hash || '#home').slice(1).split('/');
    return { name: h[0] || 'home', args: h.slice(1).map(decodeURIComponent) };
  }
  function render(keepScroll) {
    current = parseHash();
    const fn = routes[current.name] || routes.home;
    const y = window.scrollY;
    const v = $('#view');
    v.innerHTML = fn(...current.args) || '';
    if (!keepScroll) { v.classList.remove('view-enter'); void v.offsetWidth; v.classList.add('view-enter'); window.scrollTo(0, 0); }
    else window.scrollTo(0, y);
    const tab = { home: 'home', train: 'train', workout: 'train', ex: 'train', lib: 'train', program: 'train', session: 'train', run: 'train', runs: 'train', rundetail: 'train', food: 'food', stats: 'carte', reglages: 'home', coach: 'home', carte: 'carte', ligne: 'carte', b: 'carte', mesures: 'carte', guide: 'carte', timer: 'timer' }[current.name] || 'home';
    $$('#tabs a').forEach((a) => a.classList.toggle('on', a.dataset.tab === tab));
    const after = routes[current.name + ':after']; if (after) after(...current.args);
  }
  const nav = (h) => { if (location.hash === '#' + h) render(); else location.hash = h; };
  window.addEventListener('hashchange', () => render());

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const a = el.dataset.act;
    if (a === 'sheet-close') return closeSheet();
    if (a === 'nav') return nav(el.dataset.to);
    if (a === 'back') return history.length > 1 ? history.back() : nav('home');
    if (actions[a]) { e.preventDefault(); actions[a](el, e); }
  });
  document.addEventListener('input', (e) => { const el = e.target.closest('[data-in]'); if (el && actions[el.dataset.in]) actions[el.dataset.in](el, e); });
  document.addEventListener('change', (e) => { const el = e.target.closest('[data-ch]'); if (el && actions[el.dataset.ch]) actions[el.dataset.ch](el, e); });

  act({
    'rest-add': (el) => restAdd(+el.dataset.d),
    'rest-skip': () => restStop(),
  });

  // ---------- Sélecteur de durée à roulette ----------
  const WHEEL = (() => { const v = []; for (let x = 5; x <= 60; x += 5) v.push(x); for (let x = 70; x <= 300; x += 10) v.push(x); for (let x = 330; x <= 600; x += 30) v.push(x); for (let x = 720; x <= 3600; x += 60) v.push(x); return v; })();
  const wheelLabel = (s) => (s < 60 ? `${s} secondes` : s % 60 === 0 && s < 3600 ? `${s / 60} minute${s > 60 ? 's' : ''}` : s === 3600 ? '1 heure' : `${pad(Math.floor(s / 60))}:${pad(s % 60)} minutes`);
  function pickTime(cur, title = 'Durée', values = WHEEL) {
    return new Promise((res) => {
      const vals = values.includes(cur) ? values : values.concat(cur).sort((a, b) => a - b);
      const pn = sheet(`<h3 class="center">${esc(title)}</h3>
        <div class="wheel mt16"><div class="wheel-hl"></div><div class="wheel-sc" id="wh">${vals.map((v) => `<div class="wheel-it" data-v="${v}">${wheelLabel(v)}</div>`).join('')}</div></div>
        <button class="link center small mt16" style="display:block;margin:14px auto 0" data-act="wh-perso">Temps perso</button>
        <div id="wh-p" style="display:none" class="row mt8"><input id="wh-m" inputmode="numeric" placeholder="min" class="center"><span>:</span><input id="wh-s" inputmode="numeric" placeholder="sec" class="center"></div>
        <button class="btn block mt16" data-act="wh-ok">OK</button>`, { onClose: () => res(null) });
      const sc = pn.querySelector('#wh'), H = 52;
      const idx = () => Math.max(0, Math.min(vals.length - 1, Math.round(sc.scrollTop / H)));
      const paint = () => { const i = idx(); sc.querySelectorAll('.wheel-it').forEach((e, k) => { const d = Math.abs(k - i); e.style.opacity = d === 0 ? 1 : d === 1 ? 0.55 : 0.25; e.style.transform = `scale(${d === 0 ? 1 : d === 1 ? 0.9 : 0.8})`; }); };
      requestAnimationFrame(() => { sc.scrollTop = vals.indexOf(cur) * H; paint(); });
      let lt = -1; sc.addEventListener('scroll', () => { paint(); const i = idx(); if (i !== lt) { lt = i; } }, { passive: true });
      sc.addEventListener('click', (e) => { const it = e.target.closest('.wheel-it'); if (it) sc.scrollTo({ top: vals.indexOf(+it.dataset.v) * H, behavior: 'smooth' }); });
      pn.querySelector('[data-act=wh-perso]').onclick = () => { pn.querySelector('#wh-p').style.display = 'flex'; pn.querySelector('#wh-m').focus(); };
      pn.querySelector('[data-act=wh-ok]').onclick = () => {
        let v = vals[idx()];
        const m = pn.querySelector('#wh-m').value, se = pn.querySelector('#wh-s').value;
        if (pn.querySelector('#wh-p').style.display !== 'none' && (m || se)) v = (parseInt(m, 10) || 0) * 60 + (parseInt(se, 10) || 0);
        sheetClose = null; closeSheet(); res(Math.max(1, v));
      };
    });
  }

  // ---------- Graphique en ligne ----------
  function lineChart(pts, opts = {}) {
    const W = 340, H = opts.h || 150, pl = 30, pr = 10, pt = 12, pb = 22;
    if (!pts.length) return `<div class="empty small">Pas encore de données</div>`;
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    let y0 = Math.min(...ys), y1 = Math.max(...ys);
    if (opts.zero) y0 = 0;
    if (y0 === y1) { y0 -= 1; y1 += 1; }
    const padY = (y1 - y0) * 0.12; y0 = opts.zero ? 0 : y0 - padY; y1 += padY;
    const x0 = Math.min(...xs), x1 = Math.max(...xs) || 1;
    const X = (x) => pl + (x1 === x0 ? (W - pl - pr) / 2 : ((x - x0) / (x1 - x0)) * (W - pl - pr));
    const Y = (y) => pt + (1 - (y - y0) / (y1 - y0)) * (H - pt - pb);
    const grid = [0, 0.5, 1].map((f) => { const v = y0 + (y1 - y0) * f; return `<line x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}" style="stroke:var(--line)"/><text x="${pl - 6}" y="${Y(v) + 3}" text-anchor="end">${fmt(v, v < 10 ? 1 : 0)}</text>`; }).join('');
    if (opts.bars) {
      const bw = Math.max(4, ((W - pl - pr) / pts.length) * 0.6);
      const bx = (i) => pl + ((i + 0.5) * (W - pl - pr)) / pts.length;
      const bars = pts.map((p, i) => `<rect x="${bx(i) - bw / 2}" y="${Y(p[1])}" width="${bw}" height="${Math.max(0, Y(y0) - Y(p[1]))}" rx="3" style="fill:${i === pts.length - 1 ? 'var(--accent)' : 'var(--mute2)'}"/>`).join('');
      const labels = pts.map((p, i) => (opts.labels && (pts.length < 10 || i % 2 === pts.length % 2 - 1 || i === pts.length - 1) ? `<text x="${bx(i)}" y="${H - 6}" text-anchor="middle">${opts.labels(p[0])}</text>` : '')).join('');
      return `<svg class="chart" viewBox="0 0 ${W} ${H}">${grid}${bars}${labels}</svg>`;
    }
    const d = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join(' ');
    const area = `${d} L${X(xs[xs.length - 1])} ${Y(y0)} L${X(xs[0])} ${Y(y0)} Z`;
    const dots = pts.map((p, i) => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="${i === pts.length - 1 ? 4 : 2.4}" style="fill:${i === pts.length - 1 ? 'var(--accent)' : 'var(--bg)'};stroke:var(--accent)" stroke-width="1.5"/>`).join('');
    const lab = opts.labels && xs.length > 1 ? `<text x="${X(xs[0])}" y="${H - 6}" text-anchor="start">${opts.labels(xs[0])}</text><text x="${X(xs[xs.length - 1])}" y="${H - 6}" text-anchor="end">${opts.labels(xs[xs.length - 1])}</text>` : '';
    return `<svg class="chart" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--accent);stop-opacity:.2"/><stop offset="1" style="stop-color:var(--accent);stop-opacity:0"/></linearGradient></defs>${grid}<path d="${area}" fill="url(#ga)"/><path d="${d}" fill="none" style="stroke:var(--accent)" stroke-width="2" stroke-linejoin="round"/>${dots}${lab}</svg>`;
  }

  // ---------- Exercices (base + perso) ----------
  function ex(id) {
    return EX.byId[id] || S.custom.find((c) => c.id === id) || { id, n: id.replace(/^custom_/, '').replace(/_/g, ' '), m: 'fb', e: 'pdc', p: 'stand' };
  }
  const allEx = () => EX.list.concat(S.custom);
  const fig = (id, opts) => { const x = ex(id); return Figure.render(x.p, x.e, opts); };

  window.App = {
    S, save, uid, esc, $, $$, fmt, dur, pad, dayKey, dateFR, timeFR, e1rm, startOfWeek, ic, toast, sheet, closeSheet, confirmBox,
    beep, tick, go, cue, doneSound, speak, unlockAudio, setSession, wake, restStart, restStop, restAdd, R,
    route, act, render, nav, lineChart, applyTheme, pickTime, wheelLabel, ex, allEx, fig, get current() { return current; },
  };
})();
