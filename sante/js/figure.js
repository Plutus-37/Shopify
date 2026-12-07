/* Illustrations d'exercices : bonhomme filaire animé, calculé par cinématique directe.
   Angles absolus en degrés : 0 = vers le bas, 90 = vers l'avant (+x), 180 = vers le haut, -90 = vers l'arrière.
   Une pose = 2 images clés (A -> B), l'animation fait l'aller-retour. */
(function () {
  const L = { torso: 26, neck: 7, thigh: 19, shin: 19, upper: 14, fore: 13 };
  const FLOOR = 90;
  const d = (a) => [Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)];
  const add = (p, a, len) => { const v = d(a); return [p[0] + v[0] * len, p[1] + v[1] * len]; };

  // Calcule toutes les articulations d'une image clé
  function solve(f) {
    const t = f.t ?? 180;
    const l1 = f.l1 || [0, 0], l2 = f.l2 || l1;
    const a1 = f.a1 || [0, 0], a2 = f.a2 || a1;
    const front = !!f.front;
    let P = [0, 0];
    const build = (P) => {
      const N = add(P, t, L.torso - (f.ny || 0));
      const H = add(N, t, L.neck);
      const hipOff = front ? 4 : 0, shOff = front ? 8 : 0;
      const hip1 = [P[0] + hipOff, P[1]], hip2 = [P[0] - hipOff, P[1]];
      const sh1 = [N[0] + shOff, N[1] + (front ? 2 : 0)], sh2 = [N[0] - shOff, N[1] + (front ? 2 : 0)];
      const mir = (a) => (front ? -a : a);
      const K1 = add(hip1, l1[0], L.thigh), F1 = add(K1, l1[1], L.shin);
      const K2 = add(hip2, mir(l2[0]), L.thigh), F2 = add(K2, mir(l2[1]), L.shin);
      const E1 = add(sh1, a1[0], L.upper), W1 = add(E1, a1[1], L.fore);
      const E2 = add(sh2, mir(a2[0]), L.upper), W2 = add(E2, mir(a2[1]), L.fore);
      return { P, N, H, hip1, hip2, sh1, sh2, K1, F1, K2, F2, E1, W1, E2, W2 };
    };
    const j0 = build([0, 0]);
    const anc = f.anchor || 'f1';
    const at = f.at || [50, FLOOR];
    const ref = { f1: j0.F1, f2: j0.F2, w1: j0.W1, p: j0.P, n: j0.N }[anc];
    P = [at[0] - ref[0], at[1] - ref[1]];
    return build(P);
  }

  const R = (n) => Math.round(n * 10) / 10;

  // Poses
  const S = { t: 180, l1: [0, 0], l2: [2, 0], a1: [0, 0], a2: [3, 2], at: [50, FLOOR] };
  const P = {
    stand: { A: S, B: S },
    squat: {
      A: { ...S, a1: [-60, 150], a2: [-58, 150] },
      B: { t: 145, l1: [85, -25], l2: [87, -25], a1: [-95, 115], a2: [-93, 115], at: [52, FLOOR] },
    },
    frontsquat: {
      A: { ...S, a1: [40, 170], a2: [42, 170] },
      B: { t: 160, l1: [88, -30], l2: [90, -30], a1: [60, 150], a2: [62, 150], at: [52, FLOOR] },
    },
    gobletsquat: {
      A: { ...S, a1: [25, 150], a2: [27, 150] },
      B: { t: 160, l1: [88, -30], l2: [90, -30], a1: [45, 140], a2: [47, 140], at: [52, FLOOR] },
    },
    deadlift: {
      A: { t: 120, l1: [70, -15], l2: [72, -15], a1: [5, 5], a2: [7, 7], at: [52, FLOOR] },
      B: S,
    },
    rdl: {
      A: S,
      B: { t: 102, l1: [-6, -8], l2: [-4, -8], a1: [0, 0], a2: [2, 2], at: [50, FLOOR] },
    },
    goodmorning: {
      A: { ...S, a1: [-60, 150], a2: [-58, 150] },
      B: { t: 105, l1: [-6, -8], l2: [-4, -8], a1: [-135, 75], a2: [-133, 75], at: [50, FLOOR] },
    },
    lunge: {
      A: { ...S, l2: [0, 0], at: [44, FLOOR] },
      B: { t: 180, l1: [75, 0], l2: [-25, -95], a1: [0, 0], a2: [2, 2], at: [56, FLOOR] },
    },
    bulgarian: {
      A: { t: 178, l1: [20, 0], l2: [-40, -100], a1: [0, 0], a2: [2, 2], at: [42, FLOOR], prop: 'benchback' },
      B: { t: 165, l1: [75, 0], l2: [-15, -110], a1: [0, 0], a2: [2, 2], at: [42, FLOOR], prop: 'benchback' },
    },
    stepup: {
      A: { t: 175, l1: [80, -5], l2: [0, 0], a1: [0, 0], a2: [2, 2], anchor: 'f2', at: [40, FLOOR], prop: 'box' },
      B: { t: 180, l1: [0, 0], l2: [-30, -60], a1: [0, 0], a2: [2, 2], anchor: 'f1', at: [55, 72], prop: 'box' },
    },
    bench: {
      A: { t: -90, l1: [70, 0], l2: [72, 0], a1: [180, 180], a2: [182, 182], anchor: 'p', at: [46, 63], prop: 'bench' },
      B: { t: -90, l1: [70, 0], l2: [72, 0], a1: [60, 180], a2: [62, 180], anchor: 'p', at: [46, 63], prop: 'bench' },
    },
    incline: {
      A: { t: -135, l1: [90, 0], l2: [92, 0], a1: [165, 165], a2: [167, 167], anchor: 'p', at: [52, 68], prop: 'incline' },
      B: { t: -135, l1: [90, 0], l2: [92, 0], a1: [70, 170], a2: [72, 170], anchor: 'p', at: [52, 68], prop: 'incline' },
    },
    decline: {
      A: { t: -75, l1: [95, 10], l2: [97, 10], a1: [195, 195], a2: [197, 197], anchor: 'p', at: [56, 56], prop: 'decline' },
      B: { t: -75, l1: [95, 10], l2: [97, 10], a1: [75, 195], a2: [77, 195], anchor: 'p', at: [56, 56], prop: 'decline' },
    },
    fly: {
      A: { front: true, t: 180, l1: [0, 0], a1: [95, 100], at: [55, FLOOR] },
      B: { front: true, t: 180, l1: [0, 0], a1: [40, -10], at: [55, FLOOR] },
    },
    pecdeck: {
      A: { front: true, t: 180, l1: [12, 0], a1: [90, 180], anchor: 'p', at: [50, 64], prop: 'seat' },
      B: { front: true, t: 180, l1: [12, 0], a1: [40, 150], anchor: 'p', at: [50, 64], prop: 'seat' },
    },
    pullover: {
      A: { t: -90, l1: [70, 0], l2: [72, 0], a1: [175, 175], a2: [177, 177], anchor: 'p', at: [46, 63], prop: 'bench' },
      B: { t: -90, l1: [70, 0], l2: [72, 0], a1: [-100, -100], a2: [-98, -98], anchor: 'p', at: [46, 63], prop: 'bench' },
    },
    ohp: {
      A: { ...S, a1: [20, 170], a2: [22, 170] },
      B: { ...S, a1: [175, 180], a2: [177, 180] },
    },
    seatedpress: {
      A: { t: 180, l1: [90, 0], l2: [92, 0], a1: [20, 170], a2: [22, 170], anchor: 'p', at: [46, 64], prop: 'seat' },
      B: { t: 180, l1: [90, 0], l2: [92, 0], a1: [175, 180], a2: [177, 180], anchor: 'p', at: [46, 64], prop: 'seat' },
    },
    lateral: {
      A: { front: true, t: 180, l1: [0, 0], a1: [8, 8], at: [55, FLOOR] },
      B: { front: true, t: 180, l1: [0, 0], a1: [85, 88], at: [55, FLOOR] },
    },
    frontraise: {
      A: { ...S },
      B: { ...S, a1: [90, 92], a2: [92, 94] },
    },
    reardelt: {
      A: { t: 110, l1: [15, -10], l2: [17, -10], a1: [0, 0], a2: [2, 2], at: [52, FLOOR] },
      B: { t: 110, l1: [15, -10], l2: [17, -10], a1: [-80, -80], a2: [-78, -78], at: [52, FLOOR] },
    },
    uprightrow: {
      A: { front: true, t: 180, l1: [0, 0], a1: [5, -12], at: [55, FLOOR] },
      B: { front: true, t: 180, l1: [0, 0], a1: [100, -140], at: [55, FLOOR] },
    },
    shrug: {
      A: { front: true, t: 180, l1: [0, 0], a1: [4, 4], at: [55, FLOOR] },
      B: { front: true, t: 180, l1: [0, 0], a1: [4, 4], ny: 3, at: [55, FLOOR] },
    },
    facepull: {
      A: { ...S, a1: [90, 90], a2: [92, 92], cable: [92, 30] },
      B: { ...S, a1: [-80, 120], a2: [-78, 122], cable: [92, 30] },
    },
    row: {
      A: { t: 125, l1: [20, -15], l2: [22, -15], a1: [0, 0], a2: [2, 2], at: [52, FLOOR] },
      B: { t: 125, l1: [20, -15], l2: [22, -15], a1: [-60, 20], a2: [-58, 22], at: [52, FLOOR] },
    },
    onearmrow: {
      A: { t: 100, l1: [15, -5], l2: [60, 0], a1: [0, 0], a2: [80, 0], at: [40, FLOOR], prop: 'benchfront' },
      B: { t: 100, l1: [15, -5], l2: [60, 0], a1: [-70, 20], a2: [80, 0], at: [40, FLOOR], prop: 'benchfront' },
    },
    seatedrow: {
      A: { t: 175, l1: [88, 92], l2: [90, 94], a1: [88, 88], a2: [90, 90], anchor: 'p', at: [36, 84], cable: [96, 74] },
      B: { t: 185, l1: [88, 92], l2: [90, 94], a1: [-100, 80], a2: [-98, 82], anchor: 'p', at: [36, 84], cable: [96, 74] },
    },
    pullup: {
      A: { front: true, t: 180, l1: [3, -3], a1: [160, 175], anchor: 'w1', at: [65, 12], prop: 'bar' },
      B: { front: true, t: 180, l1: [3, -3], a1: [55, 165], anchor: 'w1', at: [65, 12], prop: 'bar' },
    },
    chinup: {
      A: { t: 180, l1: [10, -40], l2: [12, -40], a1: [180, 180], a2: [182, 182], anchor: 'w1', at: [52, 12], prop: 'bar' },
      B: { t: 180, l1: [10, -40], l2: [12, -40], a1: [30, 175], a2: [32, 175], anchor: 'w1', at: [52, 12], prop: 'bar' },
    },
    pulldown: {
      A: { front: true, t: 180, l1: [14, 0], a1: [160, 175], anchor: 'p', at: [50, 66], prop: 'seat', cable: [50, 2] },
      B: { front: true, t: 180, l1: [14, 0], a1: [55, 165], anchor: 'p', at: [50, 66], prop: 'seat', cable: [50, 2] },
    },
    straightarm: {
      A: { t: 170, l1: [0, 0], l2: [2, 0], a1: [150, 150], a2: [152, 152], at: [48, FLOOR], cable: [90, 6] },
      B: { t: 170, l1: [0, 0], l2: [2, 0], a1: [5, 5], a2: [7, 7], at: [48, FLOOR], cable: [90, 6] },
    },
    curl: {
      A: { ...S, a1: [0, 5], a2: [2, 7] },
      B: { ...S, a1: [10, 160], a2: [12, 160] },
    },
    preacher: {
      A: { t: 175, l1: [90, 0], l2: [92, 0], a1: [40, 70], a2: [42, 72], anchor: 'p', at: [42, 66], prop: 'preacher' },
      B: { t: 175, l1: [90, 0], l2: [92, 0], a1: [40, 170], a2: [42, 172], anchor: 'p', at: [42, 66], prop: 'preacher' },
    },
    cablecurl: {
      A: { ...S, a1: [0, 15], a2: [2, 17], cable: [80, 88] },
      B: { ...S, a1: [10, 160], a2: [12, 160], cable: [80, 88] },
    },
    tricepoh: {
      A: { ...S, a1: [170, -10], a2: [172, -8] },
      B: { ...S, a1: [170, 178], a2: [172, 180] },
    },
    pushdown: {
      A: { ...S, a1: [5, 110], a2: [7, 112], cable: [70, 4] },
      B: { ...S, a1: [5, 5], a2: [7, 7], cable: [70, 4] },
    },
    skull: {
      A: { t: -90, l1: [70, 0], l2: [72, 0], a1: [190, 260], a2: [192, 262], anchor: 'p', at: [46, 63], prop: 'bench' },
      B: { t: -90, l1: [70, 0], l2: [72, 0], a1: [185, 185], a2: [187, 187], anchor: 'p', at: [46, 63], prop: 'bench' },
    },
    kickback: {
      A: { t: 110, l1: [15, -10], l2: [17, -10], a1: [-70, 10], a2: [-68, 12], at: [52, FLOOR] },
      B: { t: 110, l1: [15, -10], l2: [17, -10], a1: [-70, -70], a2: [-68, -68], at: [52, FLOOR] },
    },
    dip: {
      A: { t: 175, l1: [20, -60], l2: [22, -60], a1: [0, 0], a2: [2, 2], anchor: 'w1', at: [50, 50], prop: 'dipbar' },
      B: { t: 160, l1: [20, -60], l2: [22, -60], a1: [-80, 0], a2: [-78, 2], anchor: 'w1', at: [50, 50], prop: 'dipbar' },
    },
    benchdip: {
      A: { t: 180, l1: [90, 0], l2: [92, 0], a1: [-10, -10], a2: [-8, -8], anchor: 'w1', at: [30, 66], prop: 'benchback2' },
      B: { t: 180, l1: [70, 20], l2: [72, 20], a1: [-80, 10], a2: [-78, 12], anchor: 'w1', at: [30, 66], prop: 'benchback2' },
    },
    pushup: {
      A: { t: -110, l1: [60, 60], l2: [62, 62], a1: [0, 0], a2: [2, 2], anchor: 'w1', at: [26, FLOOR] },
      B: { t: -96, l1: [62, 62], l2: [64, 64], a1: [50, -20], a2: [52, -18], anchor: 'w1', at: [28, FLOOR] },
    },
    plank: {
      A: { t: -100, l1: [76, 76], l2: [78, 78], a1: [0, -90], a2: [2, -88], anchor: 'w1', at: [16, FLOOR] },
      B: { t: -100, l1: [76, 76], l2: [78, 78], a1: [0, -90], a2: [2, -88], anchor: 'w1', at: [16, FLOOR] },
    },
    sideplank: {
      A: { front: true, t: -105, l1: [75, 75], a1: [0, -90], anchor: 'p', at: [55, 80] },
      B: { front: true, t: -105, l1: [75, 75], a1: [0, -90], anchor: 'p', at: [55, 74] },
    },
    mountain: {
      A: { t: -110, l1: [60, 60], l2: [150, 20], a1: [0, 0], a2: [2, 2], anchor: 'w1', at: [26, FLOOR] },
      B: { t: -110, l1: [150, 20], l2: [62, 62], a1: [0, 0], a2: [2, 2], anchor: 'w1', at: [26, FLOOR] },
    },
    crunch: {
      A: { t: -90, l1: [135, 20], l2: [137, 22], a1: [-150, -10], a2: [-148, -8], anchor: 'p', at: [50, 86] },
      B: { t: -125, l1: [135, 20], l2: [137, 22], a1: [175, -45], a2: [177, -43], anchor: 'p', at: [50, 86] },
    },
    situp: {
      A: { t: -90, l1: [135, 20], l2: [137, 22], a1: [-150, -10], a2: [-148, -8], anchor: 'p', at: [50, 86] },
      B: { t: -170, l1: [135, 20], l2: [137, 22], a1: [100, -5], a2: [102, -3], anchor: 'p', at: [50, 86] },
    },
    legraise: {
      A: { t: -90, l1: [90, 90], l2: [92, 92], a1: [90, 90], a2: [92, 92], anchor: 'p', at: [52, 86] },
      B: { t: -90, l1: [175, 175], l2: [177, 177], a1: [90, 90], a2: [92, 92], anchor: 'p', at: [52, 86] },
    },
    hanglegraise: {
      A: { t: 180, l1: [0, 0], l2: [2, 2], a1: [180, 180], a2: [182, 182], anchor: 'w1', at: [48, 10], prop: 'bar' },
      B: { t: 180, l1: [95, 95], l2: [97, 97], a1: [180, 180], a2: [182, 182], anchor: 'w1', at: [48, 10], prop: 'bar' },
    },
    vsit: {
      A: { t: -160, l1: [115, 80], l2: [117, 82], a1: [100, 100], a2: [102, 102], anchor: 'p', at: [50, 86] },
      B: { t: -160, l1: [115, 80], l2: [117, 82], a1: [60, 60], a2: [62, 62], anchor: 'p', at: [50, 86] },
    },
    rollout: {
      A: { t: 135, l1: [-5, -90], l2: [-3, -88], a1: [70, 70], a2: [72, 72], anchor: 'p', at: [40, 70] },
      B: { t: 102, l1: [-60, -90], l2: [-58, -88], a1: [100, 100], a2: [102, 102], anchor: 'p', at: [30, 78] },
    },
    woodchop: {
      A: { front: true, t: 180, l1: [8, 0], a1: [150, 150], at: [55, FLOOR], cable: [96, 6] },
      B: { front: true, t: 180, l1: [8, 0], a1: [-30, -30], at: [55, FLOOR], cable: [96, 6] },
    },
    hipthrust: {
      A: { t: -70, l1: [125, -20], l2: [127, -20], a1: [-90, -90], a2: [-88, -88], at: [74, FLOOR], prop: 'benchlow', barAt: 'P' },
      B: { t: -92, l1: [90, 0], l2: [92, 0], a1: [-90, -90], a2: [-88, -88], at: [74, FLOOR], prop: 'benchlow', barAt: 'P' },
    },
    glutebridge: {
      A: { t: -90, l1: [125, 20], l2: [127, 22], a1: [90, 90], a2: [92, 92], at: [70, FLOOR], barAt: 'P' },
      B: { t: -110, l1: [105, 0], l2: [107, 0], a1: [70, 70], a2: [72, 72], at: [70, FLOOR] },
    },
    legpress: {
      A: { t: -140, l1: [150, 60], l2: [152, 62], a1: [30, 30], a2: [32, 32], anchor: 'p', at: [38, 76], prop: 'legpress' },
      B: { t: -140, l1: [125, 125], l2: [127, 127], a1: [30, 30], a2: [32, 32], anchor: 'p', at: [38, 76], prop: 'legpress' },
    },
    legext: {
      A: { t: 180, l1: [90, 5], l2: [92, 5], a1: [10, 10], a2: [12, 12], anchor: 'p', at: [44, 62], prop: 'seat' },
      B: { t: 180, l1: [90, 85], l2: [92, 87], a1: [10, 10], a2: [12, 12], anchor: 'p', at: [44, 62], prop: 'seat' },
    },
    legcurl: {
      A: { t: -90, l1: [90, 90], l2: [92, 92], a1: [-150, -150], a2: [-148, -148], anchor: 'p', at: [56, 68], prop: 'benchlong' },
      B: { t: -90, l1: [90, 200], l2: [92, 202], a1: [-150, -150], a2: [-148, -148], anchor: 'p', at: [56, 68], prop: 'benchlong' },
    },
    seatedcurl: {
      A: { t: 180, l1: [90, 85], l2: [92, 87], a1: [10, 10], a2: [12, 12], anchor: 'p', at: [44, 62], prop: 'seat' },
      B: { t: 180, l1: [90, -10], l2: [92, -8], a1: [10, 10], a2: [12, 12], anchor: 'p', at: [44, 62], prop: 'seat' },
    },
    abduction: {
      A: { front: true, t: 180, l1: [70, 0], a1: [10, 10], anchor: 'p', at: [50, 64], prop: 'seat' },
      B: { front: true, t: 180, l1: [100, 20], a1: [10, 10], anchor: 'p', at: [50, 64], prop: 'seat' },
    },
    calf: {
      A: { ...S },
      B: { ...S, at: [50, FLOOR - 4] },
    },
    seatedcalf: {
      A: { t: 180, l1: [90, 0], l2: [92, 0], a1: [40, 90], a2: [42, 92], anchor: 'p', at: [44, 64], prop: 'seat' },
      B: { t: 180, l1: [86, 0], l2: [88, 0], a1: [40, 90], a2: [42, 92], anchor: 'p', at: [44, 61], prop: 'seat' },
    },
    kickbackglute: {
      A: { t: -100, l1: [0, 90], l2: [2, 92], a1: [0, 0], a2: [2, 2], anchor: 'p', at: [62, 71] },
      B: { t: -100, l1: [95, 80], l2: [2, 92], a1: [0, 0], a2: [2, 2], anchor: 'p', at: [62, 71] },
    },
    birddog: {
      A: { t: -100, l1: [0, 90], l2: [2, 92], a1: [0, 0], a2: [2, 2], anchor: 'p', at: [62, 71] },
      B: { t: -100, l1: [92, 92], l2: [2, 92], a1: [-95, -95], a2: [2, 2], anchor: 'p', at: [62, 71] },
    },
    superman: {
      A: { t: -90, l1: [90, 90], l2: [92, 92], a1: [-90, -90], a2: [-88, -88], anchor: 'p', at: [55, 86] },
      B: { t: -100, l1: [80, 80], l2: [82, 82], a1: [-100, -100], a2: [-98, -98], anchor: 'p', at: [55, 86] },
    },
    swing: {
      A: { t: 120, l1: [20, -15], l2: [22, -15], a1: [-20, -20], a2: [-18, -18], at: [52, FLOOR] },
      B: { ...S, a1: [90, 90], a2: [92, 92] },
    },
    clean: {
      A: { t: 120, l1: [70, -15], l2: [72, -15], a1: [5, 5], a2: [7, 7], at: [52, FLOOR] },
      B: { t: 180, l1: [0, 0], l2: [2, 0], a1: [175, 180], a2: [177, 180], at: [52, FLOOR] },
    },
    thruster: {
      A: { t: 150, l1: [85, -25], l2: [87, -25], a1: [50, 160], a2: [52, 160], at: [52, FLOOR] },
      B: { ...S, a1: [175, 180], a2: [177, 180] },
    },
    jump: {
      A: { t: 150, l1: [75, -30], l2: [77, -30], a1: [-45, -30], a2: [-43, -28], at: [50, FLOOR] },
      B: { t: 180, l1: [5, -5], l2: [7, -3], a1: [170, 170], a2: [172, 172], anchor: 'p', at: [50, 38] },
    },
    burpee: {
      A: { t: -110, l1: [60, 60], l2: [62, 62], a1: [0, 0], a2: [2, 2], anchor: 'w1', at: [26, FLOOR] },
      B: { t: 180, l1: [5, -5], l2: [7, -3], a1: [170, 170], a2: [172, 172], anchor: 'p', at: [50, 40] },
    },
    jack: {
      A: { front: true, t: 180, l1: [3, 3], a1: [10, 10], at: [54, FLOOR] },
      B: { front: true, t: 180, l1: [22, 22], a1: [160, 160], at: [61, FLOOR] },
    },
    run: {
      A: { t: 170, l1: [40, -20], l2: [-30, -80], a1: [-40, 60], a2: [40, 130], anchor: 'p', at: [50, 50] },
      B: { t: 170, l1: [-30, -80], l2: [40, -20], a1: [40, 130], a2: [-40, 60], anchor: 'p', at: [50, 50] },
    },
    walk: {
      A: { t: 180, l1: [20, 5], l2: [-18, -25], a1: [0, 0], a2: [2, 2], anchor: 'p', at: [50, 52] },
      B: { t: 180, l1: [-18, -25], l2: [20, 5], a1: [0, 0], a2: [2, 2], anchor: 'p', at: [50, 52] },
    },
    bike: {
      A: { t: 140, l1: [70, -10], l2: [110, 30], a1: [100, 100], a2: [102, 102], anchor: 'p', at: [40, 52], prop: 'bike' },
      B: { t: 140, l1: [110, 30], l2: [70, -10], a1: [100, 100], a2: [102, 102], anchor: 'p', at: [40, 52], prop: 'bike' },
    },
    rower: {
      A: { t: 150, l1: [140, 30], l2: [142, 32], a1: [100, 100], a2: [102, 102], anchor: 'p', at: [40, 82], prop: 'rail' },
      B: { t: 200, l1: [95, 95], l2: [97, 97], a1: [-80, 80], a2: [-78, 82], anchor: 'p', at: [28, 82], prop: 'rail' },
    },
    rope: {
      A: { t: 178, l1: [8, -8], l2: [10, -6], a1: [30, 100], a2: [32, 102], at: [50, FLOOR - 2] },
      B: { t: 178, l1: [3, -3], l2: [5, -1], a1: [30, 70], a2: [32, 72], at: [50, FLOOR - 6] },
    },
    wallsit: {
      A: { t: 180, l1: [90, 0], l2: [92, 0], a1: [0, 0], a2: [2, 2], at: [52, FLOOR], prop: 'wall' },
      B: { t: 180, l1: [90, 0], l2: [92, 0], a1: [0, 0], a2: [2, 2], at: [52, FLOOR], prop: 'wall' },
    },
    stretch: {
      A: { t: 110, l1: [0, 0], l2: [2, 0], a1: [5, 5], a2: [7, 7], at: [50, FLOOR] },
      B: { t: 95, l1: [0, 0], l2: [2, 0], a1: [10, 10], a2: [12, 12], at: [50, FLOOR] },
    },
    farmer: {
      A: { t: 180, l1: [20, 5], l2: [-18, -25], a1: [0, 0], a2: [2, 2], anchor: 'p', at: [50, 52] },
      B: { t: 180, l1: [-18, -25], l2: [20, 5], a1: [0, 0], a2: [2, 2], anchor: 'p', at: [50, 52] },
    },
    russian: {
      A: { front: true, t: 180, l1: [70, 0], a1: [40, 120], anchor: 'p', at: [50, 82] },
      B: { front: true, t: 180, l1: [70, 0], a1: [-20, -100], anchor: 'p', at: [50, 82] },
    },
  };

  // ---------- Rendu ----------
  const FG = 'var(--fg, #fff)';
  const DIM = 'var(--fig-dim, #6b6b6b)';

  function seg(a, b, ka, kb, col, w, anim, dur) {
    const [x1, y1] = a.A[ka], [x2, y2] = a.A[kb];
    if (!anim) return `<line x1="${R(x1)}" y1="${R(y1)}" x2="${R(x2)}" y2="${R(y2)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
    const [X1, Y1] = b[ka], [X2, Y2] = b[kb];
    const v = (p, q) => `${R(p)};${R(q)};${R(p)}`;
    const an = (attr, p, q) => (Math.abs(p - q) < 0.05 ? '' : `<animate attributeName="${attr}" values="${v(p, q)}" dur="${dur}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1"/>`);
    return `<line x1="${R(x1)}" y1="${R(y1)}" x2="${R(x2)}" y2="${R(y2)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round">${an('x1', x1, X1)}${an('y1', y1, Y1)}${an('x2', x2, X2)}${an('y2', y2, Y2)}</line>`;
  }
  function dot(A, B, k, r, fill, stroke, anim, dur, extra = '') {
    const [x, y] = A.A[k];
    if (!anim) return `<circle cx="${R(x)}" cy="${R(y)}" r="${r}" fill="${fill}" stroke="${stroke}" ${extra}/>`;
    const [X, Y] = B[k];
    const an = (attr, p, q) => (Math.abs(p - q) < 0.05 ? '' : `<animate attributeName="${attr}" values="${R(p)};${R(q)};${R(p)}" dur="${dur}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1"/>`);
    return `<circle cx="${R(x)}" cy="${R(y)}" r="${r}" fill="${fill}" stroke="${stroke}" ${extra}>${an('cx', x, X)}${an('cy', y, Y)}</circle>`;
  }
  // point virtuel (ex : sous la main) pour l'équipement
  function withOffset(J, k, dx, dy, name) { J[name] = [J[k][0] + dx, J[k][1] + dy]; }

  function props(type) {
    const st = `stroke="${DIM}" stroke-width="1.6" fill="none" stroke-linecap="round"`;
    switch (type) {
      case 'bench': return `<path d="M14 66 H58 M20 66 V90 M52 66 V90" ${st}/>`;
      case 'benchlong': return `<path d="M14 71 H82 M20 71 V90 M76 71 V90" ${st}/>`;
      case 'benchlow': return `<path d="M8 74 H38 M14 74 V90 M32 74 V90" ${st}/>`;
      case 'benchback': return `<path d="M62 70 H92 M68 70 V90 M86 70 V90" ${st}/>`;
      case 'benchback2': return `<path d="M6 69 H34 M10 69 V90 M30 69 V90" ${st}/>`;
      case 'benchfront': return `<path d="M58 72 H92 M62 72 V90 M88 72 V90" ${st}/>`;
      case 'incline': return `<path d="M30 46 L54 71 H66 M58 71 V90 M40 71 L40 90" ${st}/>`;
      case 'decline': return `<path d="M20 64 L60 56 M40 60 V90 M60 56 L70 70" ${st}/>`;
      case 'seat': return `<path d="M30 66 H62 M46 66 V90 M36 90 H56" ${st}/>`;
      case 'preacher': return `<path d="M30 69 H54 M42 69 V90 M48 50 L60 62 L64 62" ${st}/>`;
      case 'bar': return `<path d="M6 10 H94" ${st} stroke-width="2.2"/>`;
      case 'dipbar': return `<path d="M30 52 H70 M36 52 V90 M64 52 V90" ${st}/>`;
      case 'box': return `<rect x="44" y="72" width="30" height="18" ${st}/>`;
      case 'legpress': return `<path d="M14 80 L40 80 L52 90 M20 62 L36 80" ${st}/>`;
      case 'wall': return `<path d="M30 8 V90" ${st} stroke-width="2.2"/>`;
      case 'bike': return `<circle cx="64" cy="76" r="12" ${st}/><path d="M40 54 L50 76 L64 76 M64 76 L72 40" ${st}/>`;
      case 'rail': return `<path d="M10 86 H90 M84 86 V70" ${st}/>`;
      default: return '';
    }
  }

  function equipment(eq, A, B, anim, dur, pose) {
    const out = [];
    const stroke = FG;
    const hands = ['W1', 'W2'];
    switch (eq) {
      case 'barre': case 'smith': case 'trapbar': {
        const at = pose.barAt || 'W1';
        out.push(dot(A, B, at, 8.5, 'none', stroke, anim, dur, 'stroke-width="2.4"'));
        out.push(dot(A, B, at, 2, stroke, 'none', anim, dur));
        if (eq === 'smith') out.push(`<path d="M86 4 V90 M90 4 V90" stroke="${DIM}" stroke-width="1.4"/>`);
        break;
      }
      case '__old':
        out.push(dot(A, B, 'W1', 8.5, 'none', stroke, anim, dur, 'stroke-width="2.4"'));
        out.push(dot(A, B, 'W1', 2, stroke, 'none', anim, dur));
        if (eq === 'smith') out.push(`<path d="M86 4 V90 M90 4 V90" stroke="${DIM}" stroke-width="1.4"/>`);
        break;
      case 'ez':
        out.push(dot(A, B, 'W1', 6.5, 'none', stroke, anim, dur, 'stroke-width="2.2"'));
        break;
      case 'halteres':
        hands.forEach((h) => out.push(dot(A, B, h, 3.6, h === 'W1' ? stroke : DIM, 'none', anim, dur)));
        break;
      case 'haltere':
        out.push(dot(A, B, 'W1', 3.8, stroke, 'none', anim, dur));
        break;
      case 'kettlebell':
        withOffset(A.A, 'W1', 0, 4.5, 'KB'); withOffset(B, 'W1', 0, 4.5, 'KB');
        out.push(dot(A, B, 'KB', 4.5, stroke, 'none', anim, dur));
        break;
      case 'poulie': {
        const c = pose.cable || [92, 8];
        A.A.CB = c; B.CB = c;
        out.push(`<circle cx="${c[0]}" cy="${c[1]}" r="2.6" fill="none" stroke="${DIM}" stroke-width="1.4"/>`);
        out.push(seg(A, B, 'CB', 'W1', DIM, 1.2, anim, dur));
        break;
      }
      case 'elastique':
        A.A.BF = A.A.F1; B.BF = B.F1;
        out.push(seg(A, B, 'BF', 'W1', DIM, 1.2, anim, dur).replace('<line', '<line stroke-dasharray="2 2"'));
        break;
      case 'disque':
        out.push(dot(A, B, 'W1', 7, 'none', stroke, anim, dur, 'stroke-width="2"'));
        break;
      case 'medecine':
        out.push(dot(A, B, 'W1', 5, 'none', stroke, anim, dur, 'stroke-width="2"'));
        break;
      case 'machine':
        if (!pose.prop) out.push(`<path d="M84 8 V90 M84 8 H64" stroke="${DIM}" stroke-width="1.6" fill="none"/>`);
        out.push(dot(A, B, 'W1', 2.4, stroke, 'none', anim, dur));
        break;
      case 'corde':
        break;
      default: break;
    }
    return out.join('');
  }

  function render(poseKey, eq, opts = {}) {
    const pose = P[poseKey] || P.stand;
    const anim = !!opts.animate;
    const dur = opts.dur || 2.2;
    const A = { A: solve(opts.frame === 'B' ? pose.B : pose.A) };
    const B = solve(pose.B);
    const front = !!pose.A.front;
    const parts = [];
    parts.push(`<line x1="4" y1="${FLOOR + 1.5}" x2="96" y2="${FLOOR + 1.5}" stroke="${DIM}" stroke-width="1" opacity=".5"/>`);
    parts.push(props(pose.A.prop));
    const w = 3.2;
    // membres lointains (gris) d'abord
    const far = [['hip2', 'K2'], ['K2', 'F2'], ['sh2', 'E2'], ['E2', 'W2']];
    const near = [['hip1', 'K1'], ['K1', 'F1'], ['sh1', 'E1'], ['E1', 'W1']];
    if (!front) far.forEach(([a, b]) => parts.push(seg(A, B, a, b, DIM, w, anim, dur)));
    parts.push(seg(A, B, 'P', 'N', FG, w + 0.6, anim, dur));
    if (front) {
      parts.push(seg(A, B, 'sh1', 'sh2', FG, w, anim, dur));
      parts.push(seg(A, B, 'hip1', 'hip2', FG, w, anim, dur));
      far.forEach(([a, b]) => parts.push(seg(A, B, a, b, FG, w, anim, dur)));
    }
    near.forEach(([a, b]) => parts.push(seg(A, B, a, b, FG, w, anim, dur)));
    parts.push(equipment(eq, A, B, anim, dur, pose.A));
    parts.push(dot(A, B, 'H', 5, FG, 'none', anim, dur));
    const cls = opts.cls ? ` class="${opts.cls}"` : '';
    return `<svg viewBox="0 0 100 100"${cls} aria-hidden="true">${parts.join('')}</svg>`;
  }

  window.Figure = { render, poses: Object.keys(P) };
})();
