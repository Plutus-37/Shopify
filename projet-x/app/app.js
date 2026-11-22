import { DOMAINES, CERCLES, STATUTS } from './data.js';
import { renderGraph } from './graph.js';

const $ = sel => document.querySelector(sel);
const view = $('#view');
const DOT = { actif: 'var(--ok)', construction: 'var(--wip)', dormant: 'var(--sleep)' };

const NAV = [
  { section: 'Pilotage', items: [
    { href: '#/aujourdhui', label: 'Aujourd’hui' },
    { href: '#/ecosysteme', label: 'Écosystème' },
    { href: '#/equipe', label: 'Équipe d’agents' },
  ]},
  { section: 'Cercles', items: CERCLES.filter(c => c.domaine !== 'transverse')
      .map(c => ({ href: `#/cercle/${c.id}`, label: c.nom, dot: DOT[c.statut] })) },
  { section: 'Finances', items: [
    { href: '#/cercle/finance', label: 'Rapports PDF' },
    { href: '#/cercle/bourse', label: 'Bourse' },
  ]},
];

function renderNav(hash) {
  $('#nav').innerHTML = NAV.map(s => `
    <div class="nav-section">${s.section}</div>
    ${s.items.map(i => `
      <a class="nav-link ${hash === i.href ? 'active' : ''}" href="${i.href}">
        <span>${i.label}</span>
        ${i.dot ? `<span class="nav-dot" style="background:${i.dot}"></span>` : ''}
      </a>`).join('')}
  `).join('');
}

const badge = s => `<span class="badge ${s}">${STATUTS[s]}</span>`;
const nomDomaine = id => DOMAINES.find(d => d.id === id)?.nom ?? '';

// ---------- Vues ----------
const VUES = {
  aujourdhui() {
    const actifs = CERCLES.filter(c => c.statut === 'actif').length;
    return {
      titre: 'Aujourd’hui',
      html: `
        <p class="eyebrow">Pilotage · Vue du jour</p>
        <h1>Aujourd’hui</h1>
        <p class="lead">Le Chef consolide ici l’état de tous les cercles. Les chiffres apparaîtront dès que les sources de données seront branchées.</p>
        <div class="grid">
          ${kpi('Chiffre d’affaires du mois', '—', 'À brancher : Vinted, Shopify, Stripe')}
          ${kpi('Vidéos publiées (7 j)', '—', 'À brancher : planificateur')}
          ${kpi('Cercles actifs', `${actifs} / ${CERCLES.length}`, 'Les autres sont en construction ou dormants')}
          ${kpi('Agents', `${CERCLES.length + 2}`, 'Un par cercle + Chef + Vérificateur')}
        </div>
        <h2 class="section-title">Bilan du Chef</h2>
        <div class="card"><p class="empty">Le bilan hebdomadaire apparaîtra ici chaque lundi : ce qui avance, ce qui bloque, 3 priorités.</p></div>
        <h2 class="section-title">Feuille de route</h2>
        <div class="card"><ul class="clean">
          <li>✅ Phase 0 — Structure, compétences des agents, schéma de base</li>
          <li>🟡 Phase 1 — Clipping v0 : comptes, tableur, cahiers des agents</li>
          <li>⚪ Phase 2 — Données et finance : Vinted via Gmail, premier PDF mensuel</li>
          <li>🟡 Phase 3 — Tableau de bord (cette application)</li>
          <li>⚪ Phase 4 — Agents métier : SaaS, Roblox, accompagnements, Shopify</li>
          <li>⚪ Phase 5 — Montée en charge</li>
        </ul></div>`,
    };
  },

  ecosysteme() {
    return {
      titre: 'Écosystème',
      html: `
        <p class="eyebrow">Pilotage · L’écosystème</p>
        <h1>Écosystème</h1>
        <p class="lead">Au centre, le Chef. Premier anneau : les grands domaines. Deuxième anneau : chaque business et son agent. Les pointillés orange sont les flux de trafic. Cliquez sur un cercle pour l’ouvrir.</p>
        <div class="graph-wrap">
          <div id="graph"></div>
          <div class="legend">
            <span><i></i>Rattachement</span>
            <span><i class="flux"></i>Flux de trafic</span>
            <span>Contour pointillé : cercle dormant</span>
          </div>
        </div>`,
      after() {
        renderGraph($('#graph'), n => {
          if (n.type === 'core') location.hash = '#/aujourdhui';
          else if (n.type === 'domaine') location.hash = `#/domaine/${n.id}`;
          else location.hash = `#/cercle/${n.id}`;
        });
      },
    };
  },

  equipe() {
    const agents = [
      { nom: 'Chef (Pilotage)', role: 'Bilan hebdo, priorités, PDF global', href: '#/aujourdhui', statut: 'construction' },
      { nom: 'Vérificateur', role: 'Contrôle le travail des autres agents avant validation', href: '#/equipe', statut: 'actif' },
      ...CERCLES.map(c => ({ nom: c.nom, role: c.mission, href: `#/cercle/${c.id}`, statut: c.statut })),
    ];
    return {
      titre: 'Équipe d’agents',
      html: `
        <p class="eyebrow">Pilotage · L’équipe</p>
        <h1>Équipe d’agents</h1>
        <p class="lead">Un agent par cercle, chacun avec une compétence précise et un livrable mesurable. Le Vérificateur contrôle, le Chef consolide.</p>
        <div class="grid">
          ${agents.map(a => `
            <a class="card" href="${a.href}">
              <h3>${a.nom}</h3>
              <p>${a.role}</p>
              <div style="margin-top:12px">${badge(a.statut)}</div>
            </a>`).join('')}
        </div>`,
    };
  },

  domaine(id) {
    const d = DOMAINES.find(x => x.id === id);
    if (!d) return VUES.introuvable();
    const enfants = CERCLES.filter(c => c.domaine === id);
    return {
      titre: d.nom,
      html: `
        <a class="back" href="#/ecosysteme">← Écosystème</a>
        <p class="eyebrow">Domaine</p>
        <h1>${d.nom}</h1>
        <p class="lead">Vue consolidée des cercles de ce domaine.</p>
        <div class="grid">
          ${enfants.map(c => `
            <a class="card" href="#/cercle/${c.id}">
              <h3>${c.nom}</h3><p>${c.mission}</p>
              <div style="margin-top:12px">${badge(c.statut)}</div>
            </a>`).join('')}
        </div>`,
    };
  },

  cercle(id) {
    const c = CERCLES.find(x => x.id === id);
    if (!c) return VUES.introuvable();
    const lien = c.lien
      ? `<a class="btn" href="${c.lien.url || '#'}" target="_blank" rel="noopener" ${c.lien.url ? '' : 'aria-disabled="true"'}>${c.lien.texte}</a>
         ${c.lien.url ? '' : '<p class="empty" style="margin-top:8px">Lien à configurer dans data.js.</p>'}`
      : '';
    return {
      titre: c.nom,
      html: `
        <a class="back" href="#/domaine/${c.domaine}">← ${nomDomaine(c.domaine)}</a>
        <p class="eyebrow">${nomDomaine(c.domaine)} · Agent ${c.skill}</p>
        <h1>${c.nom}</h1>
        <p class="lead">${c.mission}</p>
        <div style="margin-bottom:24px">${badge(c.statut)}</div>
        ${lien}
        <div class="grid" style="margin-top:20px">
          <div class="card"><h3>Livrables de l’agent</h3><ul class="clean">${c.livrables.map(l => `<li>${l}</li>`).join('')}</ul></div>
          <div class="card"><h3>Chantiers en cours</h3><p class="empty">Aucun chantier enregistré.</p></div>
          <div class="card"><h3>Rapports PDF</h3><p class="empty">Le premier rapport mensuel apparaîtra ici.</p></div>
        </div>`,
    };
  },

  introuvable() {
    return { titre: 'Introuvable', html: `<h1>Page introuvable</h1><a class="back" href="#/aujourdhui">← Retour</a>` };
  },
};

function kpi(label, value, hint) {
  return `<div class="card kpi"><div class="label">${label}</div><div class="value">${value}</div><div class="hint">${hint}</div></div>`;
}

// ---------- Routeur ----------
function route() {
  const hash = location.hash || '#/aujourdhui';
  const [, nom, param] = hash.split('/');
  const vue = (VUES[nom] || VUES.introuvable)(param);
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
