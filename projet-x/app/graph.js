import { DOMAINES, CERCLES, FLUX } from './data.js';

const W = 1000, H = 820, CX = W / 2, CY = H / 2;
const R_DOMAINE = 175, R_CERCLE = 330;
const SVGNS = 'http://www.w3.org/2000/svg';

// Générateur pseudo-aléatoire déterministe : les rayons décoratifs restent identiques à chaque rendu.
function rng(seed) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

function el(tag, attrs = {}, parent) {
  const n = document.createElementNS(SVGNS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
}

function layout() {
  const nodes = [{ id: 'centre', nom: 'Chef', type: 'core', x: CX, y: CY, r: 34 }];
  const edges = [];
  const step = (2 * Math.PI) / DOMAINES.length;

  DOMAINES.forEach((d, i) => {
    const a = -Math.PI / 2 + i * step;
    nodes.push({ id: d.id, nom: d.nom, type: 'domaine', x: CX + R_DOMAINE * Math.cos(a), y: CY + R_DOMAINE * Math.sin(a), r: 20 });
    edges.push({ a: 'centre', b: d.id, kind: 'edge' });

    const enfants = CERCLES.filter(c => c.domaine === d.id);
    const spread = Math.min(step * 0.8, 0.32 * enfants.length);
    enfants.forEach((c, j) => {
      const t = enfants.length === 1 ? 0 : j / (enfants.length - 1) - 0.5;
      const ac = a + t * spread;
      nodes.push({ ...c, type: 'cercle', x: CX + R_CERCLE * Math.cos(ac), y: CY + R_CERCLE * Math.sin(ac), r: 15 });
      edges.push({ a: d.id, b: c.id, kind: 'edge' });
    });
  });
  FLUX.forEach(f => edges.push({ a: f.de, b: f.vers, kind: 'flux' }));
  return { nodes, edges };
}

function initials(nom) {
  return nom.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
}

export function renderGraph(container, onOpen) {
  const { nodes, edges } = layout();
  const byId = Object.fromEntries(nodes.map(n => [n.id, n]));
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Écosystème des cercles' });

  // Rayons décoratifs autour de chaque nœud
  const rays = el('g', {}, svg);
  const rand = rng(42);
  nodes.forEach(n => {
    const count = n.type === 'core' ? 40 : n.type === 'domaine' ? 14 : 8;
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      const r0 = n.r + 6 + rand() * 10;
      const r1 = r0 + 20 + rand() * (n.type === 'core' ? 140 : 60);
      el('line', {
        class: 'g-ray',
        x1: n.x + r0 * Math.cos(a), y1: n.y + r0 * Math.sin(a),
        x2: n.x + r1 * Math.cos(a), y2: n.y + r1 * Math.sin(a),
      }, rays);
    }
  });

  const edgeEls = edges.map(e => {
    const A = byId[e.a], B = byId[e.b];
    const path = e.kind === 'flux'
      ? el('line', { class: 'g-flux', x1: A.x, y1: A.y, x2: B.x, y2: B.y }, svg)
      : el('line', { class: 'g-edge', x1: A.x, y1: A.y, x2: B.x, y2: B.y }, svg);
    return { ...e, node: path };
  });

  const nodeEls = nodes.map(n => {
    const g = el('g', {
      class: `g-node ${n.type} ${n.statut || ''}`,
      transform: `translate(${n.x},${n.y})`,
      tabindex: 0, role: 'link', 'aria-label': n.nom,
    }, svg);
    el('circle', { r: n.r }, g);
    const icon = el('text', { class: 'g-icon' }, g);
    icon.textContent = n.type === 'core' ? 'CHEF' : initials(n.nom);
    if (n.type !== 'core') {
      const label = el('text', { class: 'g-label', y: n.r + 14 }, g);
      label.textContent = n.nom;
    }
    const open = () => onOpen(n);
    g.addEventListener('click', open);
    g.addEventListener('keydown', ev => { if (ev.key === 'Enter') open(); });
    g.addEventListener('mouseenter', () => highlight(n.id));
    g.addEventListener('mouseleave', () => highlight(null));
    return { id: n.id, node: g };
  });

  function highlight(id) {
    if (!id) {
      [...nodeEls, ...edgeEls].forEach(x => x.node.classList.remove('g-dim', 'on'));
      return;
    }
    const linked = new Set([id]);
    edgeEls.forEach(e => {
      const on = e.a === id || e.b === id;
      if (on) { linked.add(e.a); linked.add(e.b); }
      e.node.classList.toggle('g-dim', !on);
      e.node.classList.toggle('on', on && e.kind === 'flux');
    });
    nodeEls.forEach(x => x.node.classList.toggle('g-dim', !linked.has(x.id)));
  }

  container.replaceChildren(svg);
}
