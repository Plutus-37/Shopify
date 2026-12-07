/* Coach : conversation continue avec Claude, nourrie par tes données et une mémoire */
(function () {
  const A = App, S = A.S, { esc, ic, $ } = A;
  S.chat = S.chat || []; S.memory = S.memory || [];

  let skill = null;
  async function loadSkill() {
    if (skill) return skill;
    try { const t = await (await fetch('coach/SKILL.md')).text(); skill = t.replace(/^---[\s\S]*?---\s*/, ''); }
    catch (e) { skill = 'Tu es son coach muscu, course, nutrition et sommeil. Français, tutoiement, direct, honnête, concret.'; }
    return skill;
  }
  const SCHEMA = { type: 'object', additionalProperties: false, required: ['reply', 'remember'],
    properties: { reply: { type: 'string' }, remember: { type: 'array', items: { type: 'string' } } } };

  // mini mise en forme : **gras**, listes « - », paragraphes
  function md(t) {
    const lines = esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').split('\n');
    let out = '', ul = false;
    for (const l of lines) {
      const m = l.match(/^\s*(?:[-•*]|\d+[.)])\s+(.*)/);
      if (m) { if (!ul) { out += '<ul>'; ul = true; } out += `<li>${m[1]}</li>`; continue; }
      if (ul) { out += '</ul>'; ul = false; }
      if (l.trim()) out += `<p>${l}</p>`;
    }
    return out + (ul ? '</ul>' : '');
  }

  const SUGG = ['Comment je me sens aujourd\'hui…', 'J\'ai mal dormi, j\'adapte ma séance ?', 'Ma dernière séance, t\'en penses quoi ?', 'Combien d\'heures je devrais dormir ?'];
  A.route('coach', () => `
    <div class="chat-head row"><button class="icon-btn" data-act="back">${ic('back')}</button>
      <div class="grow"><h3>Coach</h3><div class="xs mute">Connaît tes séances, repas, nuits et courses</div></div>
      <button class="icon-btn" data-act="co-menu">${ic('dots')}</button></div>
    <div id="chat" class="chat">
      ${S.chat.length ? '' : `<div class="bubble them"><p>Salut. Parle-moi de ta séance, de comment tu te sens, de ton sommeil ou de ce que tu manges. Je vois tes données, je te réponds franchement.</p></div>
        <div class="chips mt8" style="flex-wrap:wrap;margin:0;padding:0">${SUGG.map((s) => `<button class="chip" data-act="co-sugg">${esc(s)}</button>`).join('')}</div>`}
      ${S.chat.slice(-120).map((m) => `<div class="bubble ${m.role === 'user' ? 'me' : 'them'}">${m.role === 'user' ? `<p>${esc(m.text).replace(/\n/g, '<br>')}</p>` : md(m.text)}${m.mem && m.mem.length ? `<div class="xs mute mt8">Noté : ${m.mem.map(esc).join(' · ')}</div>` : ''}</div>`).join('')}
    </div>
    <div class="chat-in"><textarea id="co-t" rows="1" placeholder="Écris au coach…"></textarea><button class="send" data-act="co-send" id="co-b">${ic('send')}</button></div>`);
  A.route('coach:after', () => {
    window.scrollTo(0, document.body.scrollHeight);
    const t = $('#co-t'); t.addEventListener('input', () => { t.style.height = 'auto'; t.style.height = Math.min(140, t.scrollHeight) + 'px'; });
  });

  async function send(text) {
    text = text.trim(); if (!text) return;
    const b = $('#co-b'); if (b.disabled) return;
    S.chat.push({ role: 'user', text, ts: Date.now() }); A.save(); A.render(true);
    window.scrollTo(0, document.body.scrollHeight);
    $('#chat').insertAdjacentHTML('beforeend', '<div class="bubble them" id="co-wait"><span class="spinner" style="width:18px;height:18px"></span></div>');
    window.scrollTo(0, document.body.scrollHeight);
    $('#co-b').disabled = true;
    try {
      const sys = `${await loadSkill()}

## Ce que je sais de toi (mémoire)
${S.memory.map((m) => '- ' + m.text).join('\n') || '- (rien encore)'}

## Tes données
${A.coachData()}
${S.coach ? `Dernier bilan (${A.dayKey(S.coach.ts)}) : ${S.coach.r.headline} Priorités : ${S.coach.r.priorities.join(' / ')}` : ''}

Réponds dans "reply" (texte simple, listes avec « - », **gras** permis, 250 mots max sauf s'il demande du détail). "remember" : 0 à 2 faits durables nouveaux, sinon [].`;
      const hist = S.chat.slice(-30).map((m) => ({ role: m.role, content: m.text }));
      while (hist.length && hist[0].role !== 'user') hist.shift();
      const r = await A.ai.ask({ system: sys, messages: hist, schema: SCHEMA, maxTokens: 6000, cache: true });
      const mem = (r.remember || []).filter((x) => x && !S.memory.some((m) => m.text === x)).slice(0, 2);
      mem.forEach((x) => S.memory.push({ ts: Date.now(), text: x }));
      S.chat.push({ role: 'assistant', text: r.reply, ts: Date.now(), mem });
      A.save();
    } catch (e) {
      S.chat.pop(); A.save(); A.toast(e.message, 4000);
      A.render(true); const t = $('#co-t'); if (t) t.value = text; return;
    }
    A.render(true); window.scrollTo(0, document.body.scrollHeight);
  }

  function menu() {
    A.sheet(`<h3>Ce que le coach retient de toi</h3>
        ${S.memory.length ? `<div class="list mt16">${S.memory.map((m, i) => `<div class="li"><div class="grow small">${esc(m.text)}</div><button class="chev" data-act="co-mdel" data-i="${i}">${ic('x')}</button></div>`).join('')}</div>` : '<div class="small mute mt8">Rien pour l\'instant. Il note tout seul ce qui est durable (contraintes, préférences, blessures…).</div>'}
        <div class="row mt8"><input id="co-mi" placeholder="Ajouter un fait (ex : cours de sport le jeudi)"><button class="btn sm" data-act="co-madd">${ic('plus')}</button></div>
        ${S.settings.claudeUrl ? `<button class="btn dark block mt16" data-act="co-ext">Ouvrir mon projet Claude (données copiées)</button>` : ''}
        <button class="btn sm danger block mt16" data-act="co-clear">Effacer la conversation</button>
        <div class="xs mute mt8">La mémoire est gardée si tu effaces la conversation.</div>`);
  }
  A.act({
    'co-send': () => { const t = $('#co-t'); const v = t.value; t.value = ''; send(v); },
    'co-sugg': (el) => { const t = $('#co-t'); t.value = el.textContent.replace(/…$/, ' '); t.focus(); },
    'co-menu': () => menu(),
    'co-mdel': (el) => { S.memory.splice(+el.dataset.i, 1); A.save(); A.closeSheet(); menu(); },
    'co-madd': () => { const v = $('#co-mi').value.trim(); if (!v) return; S.memory.push({ ts: Date.now(), text: v }); A.save(); A.closeSheet(); menu(); },
    'co-clear': async () => { A.closeSheet(); if (await A.confirmBox('Effacer toute la conversation ?', 'Effacer')) { S.chat.length = 0; A.save(); A.render(true); } },
    'co-ext': async () => {
      const txt = `Mémoire :\n${S.memory.map((m) => '- ' + m.text).join('\n')}\n\nMes données :\n${A.coachData()}`;
      try { await navigator.clipboard.writeText(txt); A.toast('Données copiées, colle-les dans Claude'); } catch (e) {}
      if (/^https:\/\/claude\.ai\//.test(S.settings.claudeUrl)) window.open(S.settings.claudeUrl, '_blank', 'noopener'); else A.toast('Le lien doit commencer par https://claude.ai/');
    },
  });
})();
