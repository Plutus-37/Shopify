// Graphe générique : un centre + un anneau d'enfants (+ flux optionnels entre enfants).
const W = 1000, H = 760, CX = W / 2, CY = H / 2;
const SVGNS = 'http://www.w3.org/2000/svg';

function rng(seed) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

function el(tag, attrs = {}, parent) {
  const n = document.createElementNS(SVGNS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (parent) parent.appendChild(n);
  return n;
}

/**
 * @param container  élément hôte
 * @param centre     { nom, sous?: string }
 * @param enfants    [{ id, nom, statut?, kind: 'projet'|'agent' }]
 * @param flux       [{ de, vers }] (ids d'enfants)
 * @param onOpen     callback(enfant | 'centre')
 */
export function renderGraph(container, { centre, enfants, flux = [] }, onOpen) {
  const R = enfants.length > 5 ? 270 : 230;
  const nodes = [{ id: '__centre', nom: centre.nom, type: 'core', x: CX, y: CY, r: 46 }];
  enfants.forEach((e, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / enfants.length;
    nodes.push({ ...e, type: e.kind, a, x: CX + R * Math.cos(a), y: CY + R * Math.sin(a), r: e.kind === 'agent' ? 26 : 32 });
  });
  const byId = Object.fromEntries(nodes.map(n => [n.id, n]));
  const edges = [
    ...enfants.map(e => ({ a: '__centre', b: e.id, kind: 'edge' })),
    ...flux.filter(f => byId[f.de] && byId[f.vers]).map(f => ({ a: f.de, b: f.vers, kind: 'flux' })),
  ];

  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': centre.nom });

  // Rayons décoratifs
  const rays = el('g', {}, svg);
  const rand = rng(7);
  nodes.forEach(n => {
    const count = n.type === 'core' ? 46 : 10;
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      const r0 = n.r + 8 + rand() * 10;
      const r1 = r0 + 18 + rand() * (n.type === 'core' ? 170 : 55);
      el('line', { class: 'g-ray', x1: n.x + r0 * Math.cos(a), y1: n.y + r0 * Math.sin(a), x2: n.x + r1 * Math.cos(a), y2: n.y + r1 * Math.sin(a) }, rays);
    }
  });

  const edgeEls = edges.map(e => {
    const A = byId[e.a], B = byId[e.b];
    let node;
    if (e.kind === 'flux') {
      // Arc qui contourne l'anneau par l'extérieur, sans traverser le centre
      const R2 = R + 62;
      let da = B.a - A.a;
      while (da > Math.PI) da -= 2 * Math.PI;
      while (da < -Math.PI) da += 2 * Math.PI;
      const sweep = da > 0 ? 1 : 0;
      const p1 = [CX + (R + A.r) * Math.cos(A.a), CY + (R + A.r) * Math.sin(A.a)];
      const q1 = [CX + R2 * Math.cos(A.a), CY + R2 * Math.sin(A.a)];
      const q2 = [CX + R2 * Math.cos(B.a), CY + R2 * Math.sin(B.a)];
      const p2 = [CX + (R + B.r) * Math.cos(B.a), CY + (R + B.r) * Math.sin(B.a)];
      node = el('path', { class: 'g-flux', fill: 'none',
        d: `M${p1} L${q1} A${R2},${R2} 0 0 ${sweep} ${q2} L${p2}` }, svg);
    } else {
      node = el('line', { class: 'g-edge', x1: A.x, y1: A.y, x2: B.x, y2: B.y }, svg);
    }
    return { ...e, node };
  });

  const nodeEls = nodes.map(n => {
    const g = el('g', { class: `g-node ${n.type} ${n.statut || ''}`, transform: `translate(${n.x},${n.y})`, tabindex: 0, role: 'link', 'aria-label': n.nom }, svg);
    el('circle', { r: n.r }, g);
    if (n.type === 'core') {
      const t = el('text', { class: 'g-core-label' }, g);
      t.textContent = n.nom;
      if (centre.sous) {
        const s = el('text', { class: 'g-core-sub', y: n.r + 22 }, g);
        s.textContent = centre.sous;
      }
    } else {
      const ini = el('text', { class: 'g-icon' }, g);
      ini.textContent = n.nom.split(/\s+/).filter(w => w.length > 2 || /^[A-Z]/.test(w)).map(w => w[0]).join('').slice(0, 2).toUpperCase();
      const label = el('text', { class: 'g-label', y: n.r + 20 }, g);
      label.textContent = n.nom;
    }
    const open = () => onOpen(n.type === 'core' ? 'centre' : n);
    g.addEventListener('click', open);
    g.addEventListener('keydown', ev => { if (ev.key === 'Enter') open(); });
    g.addEventListener('mouseenter', () => highlight(n.id));
    g.addEventListener('mouseleave', () => highlight(null));
    return { id: n.id, node: g };
  });

  function highlight(id) {
    if (!id || id === '__centre') {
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

  // Recadrage : on garde ce qui est utile, avec de la marge pour les libellés et les rayons
  const pad = 110 + (flux.length ? 62 : 0);
  const xs = nodes.map(n => n.x), ys = nodes.map(n => n.y);
  const x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad;
  svg.setAttribute('viewBox', `${x0} ${y0} ${Math.max(...xs) + pad - x0} ${Math.max(...ys) + pad + 30 - y0}`);
  container.replaceChildren(svg);
}
