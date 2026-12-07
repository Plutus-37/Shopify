/* Nutrition : journal, analyse photo/texte par Claude, objectifs */
(function () {
  const A = App, S = A.S, { esc, ic, fmt, $ } = A;

  // ---------- Appels Claude ----------
  let sdk = null;
  async function client() {
    const key = S.settings.apiKey.trim();
    if (!key) throw new Error('Ajoute ta clé API Anthropic dans Réglages');
    if (!sdk) sdk = (await import('https://esm.sh/@anthropic-ai/sdk@1.18.0')).default;
    return new sdk({ apiKey: key, dangerouslyAllowBrowser: true });
  }
  async function ask({ system, content, messages, schema, maxTokens = 8000, cache = false }) {
    const c = await client();
    const model = S.settings.model;
    const req = {
      model, max_tokens: maxTokens,
      system: cache ? [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }] : system,
      messages: messages || [{ role: 'user', content }],
      output_config: { format: { type: 'json_schema', schema } },
    };
    let res;
    try {
      if (/opus|sonnet/.test(model)) res = await c.beta.messages.create({ ...req, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' });
      else res = await c.messages.create(req);
    } catch (e) {
      const msg = e?.status === 401 ? 'Clé API invalide' : e?.status === 429 ? 'Trop de requêtes, réessaie dans un instant' : e?.status === 400 && /credit/i.test(e.message) ? 'Crédit API épuisé (console Anthropic)' : (e.message || 'Erreur réseau');
      throw new Error(msg);
    }
    if (res.stop_reason === 'refusal') throw new Error('Requête refusée par le modèle');
    const txt = res.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
    try { return JSON.parse(txt); } catch (e) { const m = txt.match(/\{[\s\S]*\}/); if (m) return JSON.parse(m[0]); throw new Error('Réponse illisible, réessaie'); }
  }

  const FOOD_SCHEMA = {
    type: 'object', additionalProperties: false,
    required: ['meal_name', 'items', 'confidence', 'notes', 'score', 'verdict', 'good', 'improve'],
    properties: {
      meal_name: { type: 'string' },
      items: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['name', 'grams', 'kcal', 'protein', 'carbs', 'fat'],
        properties: { name: { type: 'string' }, grams: { type: 'number' }, kcal: { type: 'number' }, protein: { type: 'number' }, carbs: { type: 'number' }, fat: { type: 'number' } } } },
      confidence: { type: 'string', enum: ['faible', 'moyenne', 'haute'] },
      notes: { type: 'string' },
      score: { type: 'integer' }, verdict: { type: 'string' }, good: { type: 'string' }, improve: { type: 'string' },
    },
  };
  const FOOD_SYS = `Tu es diététicien-nutritionniste. Tu estimes les calories et macronutriments d'un repas à partir d'une photo et/ou d'une description, pour un utilisateur sportif français qui veut des chiffres réalistes, pas optimistes.
Méthode :
1. Identifie chaque aliment séparément (y compris sauces, huile de cuisson, beurre, fromage râpé, boisson s'il y en a). Les matières grasses cachées sont la première source d'erreur : ajoute une ligne dédiée quand une cuisson ou un assaisonnement est probable.
2. Estime le poids de chaque élément en grammes à partir des repères visuels : assiette plate ≈ 26-27 cm, assiette creuse ≈ 22 cm, fourchette ≈ 19 cm, main, verre ≈ 25 cl. Raisonne en volume puis en densité.
3. Calcule avec des valeurs de référence (table CIQUAL / USDA) pour l'aliment tel que consommé (cuit/cru selon le cas).
4. La description de l'utilisateur prime sur la photo. Si un poids, une marque ou une quantité est donné, utilise-le exactement.
5. Noms courts en français. Chiffres arrondis (kcal à l'unité, macros à 1 g).
6. notes : en 1-2 phrases, ce qui est le plus incertain et la question précise qui améliorerait l'estimation (ex : « quelle quantité d'huile ? »).
7. confidence : haute si poids connus ou aliments emballés standards, faible si portion difficile à juger.
JUGEMENT DU REPAS (honnête, sans flatterie ni moralisme) :
- score : 0 à 10, par rapport à SON objectif (prise de masse sèche, sport hybride muscu + course) : protéines du repas, apport énergétique suffisant, qualité (légumes/fruits, féculents, gras raisonnables, ultra-transformé).
- verdict : une phrase directe (ex : « Correct mais trop léger en protéines pour ton objectif »).
- good : ce qui est bien, en une phrase courte.
- improve : l'ajustement le plus utile et RÉALISTE. Il mange souvent au self de l'internat et subit le menu : propose ce qu'il peut faire avec ce qui est servi ou un ajout simple (resservir du féculent, prendre le laitage, ajouter oeufs/fromage blanc/pain/fruit, etc.), pas une recette idéale.`;

  async function analyzeFood(img, text) {
    const content = [];
    if (img) content.push({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: img } });
    const G = S.settings.goals, pf = S.profile || {}, t = dayTotal(A.dayKey());
    content.push({ type: 'text', text: `Profil : homme ${pf.height || '?'} cm, ${S.weights.length ? S.weights[S.weights.length - 1].kg + ' kg' : ''}. Objectif : ${pf.goal || 'prise de muscle'}. Contexte : ${pf.context || ''}
Ce qu'on sait de lui : ${(S.memory || []).map((m) => m.text).join(' ; ') || '-'}
Objectif journalier : ${G.kcal} kcal, ${G.p} g de protéines. Déjà mangé aujourd'hui avant ce repas : ${Math.round(t.kcal)} kcal, ${Math.round(t.p)} g de protéines.
${text ? `Description de l'utilisateur : ${text}` : 'Analyse ce repas.'}` });
    return ask({ system: FOOD_SYS, content, schema: FOOD_SCHEMA });
  }

  const PROG_SCHEMA = {
    type: 'object', additionalProperties: false, required: ['days'],
    properties: { days: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['name', 'items'], properties: {
      name: { type: 'string' },
      items: { type: 'array', items: { type: 'object', additionalProperties: false,
        required: ['exercise_id', 'custom_name', 'muscle', 'sets', 'reps', 'rest_seconds', 'note'],
        properties: { exercise_id: { type: 'string' }, custom_name: { type: 'string' }, muscle: { type: 'string' }, sets: { type: 'integer' }, reps: { type: 'string' }, rest_seconds: { type: 'integer' }, note: { type: 'string' } } } },
    } } } },
  };
  async function parseProgram(text) {
    const cat = A.allEx().map((x) => `${x.id}|${x.n}|${EX.E[x.e]}`).join('\n');
    const sys = `Tu convertis un programme de musculation écrit librement en données structurées.
Pour chaque exercice, choisis l'exercise_id le plus proche dans le catalogue ci-dessous (même mouvement ET même équipement si précisé). Si aucun ne correspond vraiment, mets exercise_id = "custom" et le nom dans custom_name, et le groupe musculaire dans muscle parmi : ${Object.keys(EX.M).join(', ')}. Sinon custom_name = "" et muscle = "".
sets : nombre de séries de travail (entier, 3 si non précisé). reps : texte tel quel (ex "8-10", "AMRAP", "30 s"). rest_seconds : repos en secondes (0 si non précisé). note : tempo, RPE, consignes, sinon "".
Garde l'ordre et les noms de jours/séances du texte.
CATALOGUE (id|nom|équipement) :
${cat}`;
    return ask({ system: sys, content: [{ type: 'text', text }], schema: PROG_SCHEMA, maxTokens: 16000 });
  }
  A.ai = { analyzeFood, parseProgram, ask };

  // ---------- Image : compression ----------
  function loadImg(file) {
    return new Promise((res, rej) => { const u = URL.createObjectURL(file); const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = u; });
  }
  function toJpeg(img, max, q) {
    const s = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', q);
  }

  // ---------- Journal ----------
  let day = A.dayKey();
  const MEALS = [['bk', 'Petit-déjeuner'], ['lu', 'Déjeuner'], ['di', 'Dîner'], ['sn', 'Collation']];
  const MEAL_T = { bk: 't-coach', lu: 't-lift', di: 't-sleep', sn: 't-food' };
  const MEAL_PCT = { bk: 0.25, lu: 0.35, di: 0.3, sn: 0.1 };
  const guessMeal = () => { const h = new Date().getHours(); return h < 11 ? 'bk' : h < 15 ? 'lu' : h < 18 ? 'sn' : 'di'; };
  const sum = (items) => items.reduce((m, i) => ({ kcal: m.kcal + (+i.kcal || 0), p: m.p + (+i.protein || 0), c: m.c + (+i.carbs || 0), f: m.f + (+i.fat || 0) }), { kcal: 0, p: 0, c: 0, f: 0 });
  const dayMeals = (k) => S.meals.filter((m) => A.dayKey(m.ts) === k);
  const dayTotal = (k) => dayMeals(k).reduce((t, m) => { const s = sum(m.items); return { kcal: t.kcal + s.kcal, p: t.p + s.p, c: t.c + s.c, f: t.f + s.f }; }, { kcal: 0, p: 0, c: 0, f: 0 });
  A.food = { dayTotal, sum };

  function ring(v, goal) {
    const r = 64, C = 2 * Math.PI * r, f = Math.min(1, v / (goal || 1));
    return `<div class="ring"><svg viewBox="0 0 150 150"><circle cx="75" cy="75" r="${r}" style="stroke:var(--line)" stroke-width="10" fill="none"/>
      <circle cx="75" cy="75" r="${r}" style="stroke:var(--ring);transition:stroke-dashoffset .6s" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - f)}"/></svg>
      <div class="c"><b>${fmt(Math.abs(goal - v))}</b><span class="mute xs">${v > goal ? 'en trop' : 'restantes'}</span></div></div>`;
  }
  A.ring = ring;
  function macroBar(label, v, g, k = '') {
    return `<div><div class="row between small"><span>${label}</span><span class="tnum"><b>${fmt(v)}</b><span class="mute"> / ${fmt(g)} g</span></span></div>
      <div class="bar mt8 ${k}"><i style="width:${Math.min(100, (v / (g || 1)) * 100)}%"></i></div></div>`;
  }

  A.route('food', () => {
    const G = S.settings.goals, t = dayTotal(day);
    const isToday = day === A.dayKey();
    const ms = dayMeals(day);
    return `
      <div class="row between"><div><div class="eyebrow">Nutrition</div><h1>${isToday ? 'Aujourd\'hui' : A.dateFR(day + 'T12:00', { weekday: 'long', day: 'numeric', month: 'short' })}</h1></div>
        <div class="row gap6"><button class="icon-btn" data-act="fd-day" data-d="-1">${ic('back')}</button><button class="icon-btn" data-act="fd-day" data-d="1" ${isToday ? 'disabled style="opacity:.3"' : ''}>${ic('chev')}</button></div></div>
      <div class="card mt16"><div class="row" style="gap:18px">${ring(t.kcal, G.kcal)}
        <div class="grow col" style="gap:12px">
          <div class="small mute"><b style="color:var(--fg);font-size:18px" class="tnum">${fmt(t.kcal)}</b> / ${fmt(G.kcal)} kcal</div>
          ${macroBar('Protéines', t.p, G.p, 'p')}${macroBar('Glucides', t.c, G.c, 'c')}${macroBar('Lipides', t.f, G.f, 'f')}</div></div></div>
      ${MEALS.map(([k, l]) => {
        const list = ms.filter((m) => m.meal === k);
        const st = list.reduce((a, m) => a + sum(m.items).kcal, 0);
        return `<div class="card mt16 ${MEAL_T[k]}">
          <div class="row between"><div><h3>${l}</h3><div class="xs mute mt8 tnum">${list.length ? `${fmt(st)} kcal` : `Repère ≈ ${fmt(Math.round(G.kcal * MEAL_PCT[k] / 50) * 50)} kcal`}</div></div>
            <div class="row gap6"><button class="icon-btn" data-act="fd-add" data-mode="photo" data-meal="${k}">${ic('camera')}</button><button class="icon-btn" data-act="fd-add" data-mode="text" data-meal="${k}">${ic('plus')}</button></div></div>
          ${list.map((m) => {
            const s = sum(m.items);
            return `<div class="row mt16" data-act="fd-open" data-id="${m.id}"><div class="thumb" style="width:46px;height:46px">${m.thumb ? `<img src="${m.thumb}">` : ic('food')}</div>
            <div class="grow"><b class="ellipsis" style="display:block">${esc(m.name)}</b><div class="mute small tnum">${fmt(s.kcal)} kcal · P ${fmt(s.p)} · G ${fmt(s.c)} · L ${fmt(s.f)}</div></div>${m.eval ? `<span class="score ${m.eval.score < 5 ? 'lo' : ''}">${m.eval.score}</span>` : ''}</div>`;
          }).join('')}</div>`;
      }).join('')}
      ${recentHtml()}`;
  });
  function recentHtml() {
    const seen = new Set(), rec = [];
    for (let i = S.meals.length - 1; i >= 0 && rec.length < 8; i--) { const m = S.meals[i]; const k = m.name.toLowerCase(); if (!seen.has(k)) { seen.add(k); rec.push(m); } }
    if (!rec.length) return '';
    return `<h2>Remanger</h2><div class="chips">${rec.map((m) => `<button class="chip" data-act="fd-again" data-id="${m.id}">${esc(m.name)} · ${fmt(sum(m.items).kcal)}</button>`).join('')}</div>`;
  }

  // ---------- Ajout / édition ----------
  let D = null; // brouillon
  function draftSheet() {
    const s = sum(D.items);
    A.sheet(`
      <div class="row between"><h3>${D.id ? 'Modifier le repas' : 'Ajouter un repas'}</h3>${D.id ? `<button class="icon-btn" data-act="fd-del">${ic('trash')}</button>` : ''}</div>
      <label class="photo-drop mt16" for="fd-file">${D.photo ? `<img src="${D.photo}">` : `${ic('camera')}<span class="small">Prendre / choisir une photo</span>`}</label>
      <input type="file" accept="image/*" capture="environment" id="fd-file" data-ch="fd-file" style="display:none">
      <label class="f">Ce que tu as mangé (optionnel mais ça aide beaucoup)</label>
      <textarea id="fd-text" placeholder="Ex : 200 g de riz cuit, 1 blanc de poulet grillé, 1 c. à soupe d'huile d'olive, sauce soja">${esc(D.text || '')}</textarea>
      <button class="btn block mt8" data-act="fd-analyze" id="fd-an">Analyser le repas</button>
      <div id="fd-res">${D.items.length ? resHtml() : ''}</div>
      <div class="row mt8"><button class="btn sm ghost" data-act="fd-item-add">${ic('plus')} Ligne manuelle</button></div>
      <label class="f">Repas</label>
      <div class="chips" style="margin:0">${MEALS.map(([k, l]) => `<button class="chip ${D.meal === k ? 'on' : ''}" data-act="fd-meal" data-k="${k}">${l}</button>`).join('')}</div>
      <label class="f">Nom</label><input id="fd-name" value="${esc(D.name || '')}" placeholder="Nom du repas">
      <button class="btn block mt16" data-act="fd-save" ${D.items.length ? '' : 'disabled'} id="fd-save">Enregistrer · ${fmt(s.kcal)} kcal</button>`, { full: true });
  }
  function resHtml() {
    const s = sum(D.items);
    const E = D.eval;
    return `${E ? `<div class="card mt16 ${E.score < 5 ? 'lo' : ''}" style="padding:12px 14px"><div class="row between"><b>${esc(E.verdict)}</b><span class="score ${E.score < 5 ? 'lo' : ''}">${E.score}/10</span></div>
      <div class="small mt8"><span class="mute">Bien :</span> ${esc(E.good)}</div><div class="small mt8"><span class="mute">À ajuster :</span> ${esc(E.improve)}</div></div>` : ''}
      <div class="card mt16" style="padding:12px 14px">
      ${D.conf ? `<div class="row between small"><span class="mute">Fiabilité : <b style="color:var(--fg)">${esc(D.conf)}</b></span></div>` : ''}
      ${D.notes ? `<div class="small mute mt8">${esc(D.notes)}</div>` : ''}
      <div class="mt8">${D.items.map((it, i) => `<div class="food-item">
        <div><input value="${esc(it.name)}" data-in="fd-iname" data-i="${i}" style="text-align:left;font-weight:600;padding:6px 8px">
          <div class="xs mute tnum mt8" id="fd-im-${i}">${fmt(it.kcal)} kcal · P ${fmt(it.protein)} · G ${fmt(it.carbs)} · L ${fmt(it.fat)}</div></div>
        <div><input inputmode="decimal" value="${fmt(it.grams)}" data-in="fd-ig" data-i="${i}"><div class="xs mute center mt8">grammes</div></div>
      </div>`).join('')}</div>
      <div class="row between mt8"><b>Total</b><b class="tnum" id="fd-tot">${fmt(s.kcal)} kcal · P ${fmt(s.p)} · G ${fmt(s.c)} · L ${fmt(s.f)}</b></div>
      <div class="xs mute mt8">Corrige les grammes : les calories et macros suivent proportionnellement.</div></div>`;
  }
  function refreshTotals() {
    const s = sum(D.items);
    const t = $('#fd-tot'); if (t) t.textContent = `${fmt(s.kcal)} kcal · P ${fmt(s.p)} · G ${fmt(s.c)} · L ${fmt(s.f)}`;
    const b = $('#fd-save'); if (b) { b.textContent = `Enregistrer · ${fmt(s.kcal)} kcal`; b.disabled = !D.items.length; }
  }
  const keepText = () => { const t = $('#fd-text'); if (t) D.text = t.value; const n = $('#fd-name'); if (n) D.name = n.value; };

  A.act({
    'fd-day': (el) => { const d = new Date(day + 'T12:00'); d.setDate(d.getDate() + +el.dataset.d); const k = A.dayKey(d); if (k <= A.dayKey()) { day = k; A.render(true); } },
    'fd-add': (el) => {
      D = { items: [], meal: el.dataset.meal || guessMeal(), text: '', name: '', photo: null, img: null, ts: day === A.dayKey() ? Date.now() : new Date(day + 'T12:30').getTime() };
      draftSheet();
      if (el.dataset.mode === 'photo') setTimeout(() => $('#fd-file').click(), 50);
      else setTimeout(() => $('#fd-text').focus(), 300);
    },
    'fd-file': async (el) => {
      const f = el.files[0]; if (!f) return; keepText();
      try {
        const img = await loadImg(f);
        D.photo = toJpeg(img, 900, 0.72); // envoyé pour l'analyse
        D.thumb = toJpeg(img, 160, 0.6); // stocké
        draftSheet();
      } catch (e) { A.toast('Image illisible'); }
    },
    'fd-analyze': async () => {
      keepText();
      if (!D.photo && !D.text.trim()) { A.toast('Ajoute une photo ou une description'); return; }
      const b = $('#fd-an'); b.disabled = true; b.innerHTML = '<span class="spinner" style="width:20px;height:20px"></span> Analyse en cours…';
      try {
        const r = await analyzeFood(D.photo ? D.photo.split(',')[1] : null, D.text.trim());
        D.items = r.items.map((i) => ({ ...i, base: { g: i.grams, kcal: i.kcal, protein: i.protein, carbs: i.carbs, fat: i.fat } }));
        D.conf = r.confidence; D.notes = r.notes; if (!D.name) D.name = r.meal_name;
        D.eval = { score: r.score, verdict: r.verdict, good: r.good, improve: r.improve };
        draftSheet();
      } catch (e) { A.toast(e.message, 4000); b.disabled = false; b.textContent = 'Analyser le repas'; }
    },
    'fd-ig': (el) => {
      const it = D.items[+el.dataset.i], g = parseFloat(el.value.replace(',', '.')) || 0;
      const b = it.base || { g: it.grams || 1, kcal: it.kcal, protein: it.protein, carbs: it.carbs, fat: it.fat };
      it.base = b; const f = b.g ? g / b.g : 0;
      Object.assign(it, { grams: g, kcal: b.kcal * f, protein: b.protein * f, carbs: b.carbs * f, fat: b.fat * f });
      const m = $('#fd-im-' + el.dataset.i); if (m) m.textContent = `${fmt(it.kcal)} kcal · P ${fmt(it.protein)} · G ${fmt(it.carbs)} · L ${fmt(it.fat)}`;
      refreshTotals();
    },
    'fd-iname': (el) => { D.items[+el.dataset.i].name = el.value; },
    'fd-item-add': () => {
      keepText();
      A.sheet(`<h3>Ligne manuelle</h3>
        <label class="f">Aliment</label><input id="mi-n" placeholder="Ex : Skyr nature">
        <div class="grid2"><div><label class="f">Grammes</label><input id="mi-g" inputmode="decimal" value="100"></div><div><label class="f">kcal</label><input id="mi-k" inputmode="decimal"></div></div>
        <div class="grid3"><div><label class="f">Prot. (g)</label><input id="mi-p" inputmode="decimal"></div><div><label class="f">Gluc. (g)</label><input id="mi-c" inputmode="decimal"></div><div><label class="f">Lip. (g)</label><input id="mi-f" inputmode="decimal"></div></div>
        <button class="btn block mt16" data-act="mi-ok">Ajouter</button>`);
    },
    'mi-ok': () => {
      const v = (id) => parseFloat(($('#' + id).value || '0').replace(',', '.')) || 0;
      const n = $('#mi-n').value.trim() || 'Aliment';
      const it = { name: n, grams: v('mi-g'), kcal: v('mi-k'), protein: v('mi-p'), carbs: v('mi-c'), fat: v('mi-f') };
      if (!it.kcal) it.kcal = it.protein * 4 + it.carbs * 4 + it.fat * 9;
      it.base = { g: it.grams, kcal: it.kcal, protein: it.protein, carbs: it.carbs, fat: it.fat };
      D.items.push(it); if (!D.name) D.name = n; draftSheet();
    },
    'fd-meal': (el) => { keepText(); D.meal = el.dataset.k; draftSheet(); },
    'fd-save': () => {
      keepText();
      const m = { id: D.id || A.uid(), ts: D.ts, meal: D.meal, name: D.name || D.items.map((i) => i.name).slice(0, 3).join(', '), items: D.items.map(({ base, ...i }) => ({ ...i, kcal: Math.round(i.kcal), protein: Math.round(i.protein), carbs: Math.round(i.carbs), fat: Math.round(i.fat) })), thumb: D.thumb || null, text: D.text, eval: D.eval || null };
      const k = S.meals.findIndex((x) => x.id === m.id);
      if (k >= 0) S.meals[k] = m; else S.meals.push(m);
      A.save(); A.closeSheet(); A.render(true); A.toast(`${fmt(sum(m.items).kcal)} kcal ajoutées`);
    },
    'fd-open': (el) => {
      const m = S.meals.find((x) => x.id === el.dataset.id); if (!m) return;
      D = { ...structuredClone(m), photo: m.thumb, items: m.items.map((i) => ({ ...i, base: { g: i.grams, kcal: i.kcal, protein: i.protein, carbs: i.carbs, fat: i.fat } })) };
      draftSheet();
    },
    'fd-del': async () => { const id = D.id; A.closeSheet(); if (await A.confirmBox('Supprimer ce repas ?', 'Supprimer')) { S.meals.splice(S.meals.findIndex((x) => x.id === id), 1); A.save(); A.render(true); } },
    'fd-again': (el) => {
      const m = S.meals.find((x) => x.id === el.dataset.id); if (!m) return;
      S.meals.push({ ...structuredClone(m), id: A.uid(), ts: day === A.dayKey() ? Date.now() : new Date(day + 'T12:30').getTime(), meal: guessMeal() });
      A.save(); A.render(true); A.toast(`${m.name} ajouté`);
    },
  });
})();
