import { PROJETS, FLUX, STATUTS } from './data.js';
import { renderGraph } from './graph.js';

const $ = sel => document.querySelector(sel);
const view = $('#view');
const DOT = { actif: 'var(--teal)', construction: 'var(--accent)', dormant: 'var(--sleep)' };

function renderNav(hash) {
  const link = (href, label, dot) => `
    <a class="nav-link ${hash === href || hash.startsWith(href + '/') ? 'active' : ''}" href="${href}">
      <span>${label}</span>${dot ? `<span class="nav-dot" style="background:${dot}"></span>` : ''}
    </a>`;
  $('#nav').innerHTML = `
    <div class="nav-section">Pilotage</div>
    ${link('#/carte', 'Carte')}
    ${link('#/chef', 'Le Chef')}
    <div class="nav-section">Projets</div>
    ${PROJETS.map(p => link(`#/projet/${p.id}`, p.nom, DOT[p.statut])).join('')}`;
}

const badge = s => `<span class="badge ${s}">${STATUTS[s]}</span>`;
const nbAgents = PROJETS.reduce((n, p) => n + p.agents.length, 0);

const VUES = {
  carte() {
    return {
      titre: 'Carte',
      html: `
        <p class="eyebrow">Pilotage</p>
        <h1>La carte</h1>
        <p class="lead">Au centre, le Chef. Autour, nos projets. Cliquez sur un projet pour voir ses agents.</p>
        <div class="graph-wrap"><div id="graph"></div>
          <div class="legend"><span><i class="flux"></i>Flux de trafic (survolez Clipping)</span><span><i class="dormant"></i>Projet dormant</span></div>
        </div>`,
      after() {
        renderGraph($('#graph'), {
          centre: { nom: 'Chef', sous: 'Vue d’ensemble' },
          enfants: PROJETS.map(p => ({ id: p.id, nom: p.nom, statut: p.statut, kind: 'projet' })),
          flux: FLUX,
        }, n => { location.hash = n === 'centre' ? '#/chef' : `#/projet/${n.id}`; });
      },
    };
  },

  chef() {
    const actifs = PROJETS.filter(p => p.statut === 'actif').length;
    return {
      titre: 'Le Chef',
      html: `
        <a class="back" href="#/carte">← Carte</a>
        <p class="eyebrow">Centre · Vue d’ensemble</p>
        <h1>Le Chef</h1>
        <p class="lead">Il consolide tous les projets : bilan chaque lundi, PDF global chaque mois, et les 3 priorités de la semaine.</p>
        <div class="grid">
          ${kpi('Chiffre d’affaires du mois', '—', 'Sources à brancher')}
          ${kpi('À payer ce mois', '—', 'Sources à brancher')}
          ${kpi('Projets actifs', `${actifs} / ${PROJETS.length}`, 'Les autres sont en construction ou dormants')}
          ${kpi('Agents', `${nbAgents + 2}`, 'Dans les projets, plus le Chef et le Vérificateur')}
        </div>
        <h2 class="section-title">Bilan de la semaine</h2>
        <div class="card"><p class="empty">Apparaîtra chaque lundi : ce qui avance, ce qui bloque, 3 priorités.</p></div>
        <h2 class="section-title">PDF global</h2>
        <div class="card"><p class="empty">Le premier rapport consolidé apparaîtra le 1er du mois.</p></div>`,
    };
  },

  projet(id, agentId) {
    const p = PROJETS.find(x => x.id === id);
    if (!p) return VUES.introuvable();
    if (agentId) return VUES.agent(p, agentId);
    const lien = p.lien
      ? `<p><a class="btn" href="${p.lien.url || '#'}" target="_blank" rel="noopener" ${p.lien.url ? '' : 'aria-disabled="true"'}>${p.lien.texte}</a></p>
         ${p.lien.url ? '' : '<p class="empty">Lien à configurer dans data.js.</p>'}`
      : '';
    return {
      titre: p.nom,
      html: `
        <a class="back" href="#/carte">← Carte</a>
        <p class="eyebrow">Projet · ${STATUTS[p.statut]}</p>
        <h1>${p.nom}</h1>
        <p class="lead">${p.idee}</p>
        ${lien}
        <div class="graph-wrap"><div id="graph"></div></div>
        <h2 class="section-title">Les agents</h2>
        <div class="grid">
          ${p.agents.map(a => `
            <a class="card" href="#/projet/${p.id}/${a.id}">
              <h3>${a.nom}</h3><p>${a.role}</p>
            </a>`).join('')}
        </div>`,
      after() {
        renderGraph($('#graph'), {
          centre: { nom: p.nom.length > 10 ? p.nom.split(' ')[0] : p.nom },
          enfants: p.agents.map(a => ({ id: a.id, nom: a.nom, kind: 'agent' })),
        }, n => { location.hash = n === 'centre' ? '#/carte' : `#/projet/${p.id}/${n.id}`; });
      },
    };
  },

  agent(p, agentId) {
    const a = p.agents.find(x => x.id === agentId);
    if (!a) return VUES.introuvable();
    return {
      titre: a.nom,
      html: `
        <a class="back" href="#/projet/${p.id}">← ${p.nom}</a>
        <p class="eyebrow">${p.nom} · Agent</p>
        <h1>${a.nom}</h1>
        <p class="lead">${a.role}</p>
        <div class="grid">
          <div class="card"><h3>Livrables</h3><ul class="clean">${a.livrables.map(l => `<li>${l}</li>`).join('')}</ul></div>
          <div class="card"><h3>Dernier travail</h3><p class="empty">Rien pour l’instant.</p></div>
          <div class="card"><h3>Contrôle</h3><p>Chaque livrable est vérifié par le Vérificateur, puis validé par nous.</p></div>
        </div>`,
    };
  },

  introuvable() {
    return { titre: 'Introuvable', html: `<h1>Page introuvable</h1><a class="back" href="#/carte">← Carte</a>` };
  },
};

function kpi(label, value, hint) {
  return `<div class="card kpi"><div class="label">${label}</div><div class="value">${value}</div><div class="hint">${hint}</div></div>`;
}

function route() {
  const hash = location.hash || '#/carte';
  const [, nom, ...params] = hash.split('/');
  const vue = (VUES[nom] && nom !== 'agent' ? VUES[nom] : VUES.introuvable)(...params);
  view.innerHTML = vue.html;
  vue.after?.();
  $('#topTitle').textContent = vue.titre;
  document.title = `${vue.titre} · Projet X`;
  renderNav(hash);
  document.body.classList.remove('nav-open');
  window.scrollTo(0, 0);
}

$('#openNav').addEventListener('click', () => document.body.classList.add('nav-open'));
$('#closeNav').addEventListener('click', () => document.body.classList.remove('nav-open'));
$('#scrim').addEventListener('click', () => document.body.classList.remove('nav-open'));
window.addEventListener('hashchange', route);
route();
