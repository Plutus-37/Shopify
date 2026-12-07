/* Données de départ : ton programme V3, tes dernières courses, ton profil */
window.SEED = {
  profile: { height: 184, age: '', sex: 'h', goal: 'Physique en V, fort et athlétique, explosif (changements de direction). Hybride muscu + course, calisthénie prévue. Premier objectif : 70 kg.', context: "Internat : je subis en partie ce que je mange (self).", photo: null },
  goals: { kcal: 2840, p: 140, c: 390, f: 80 },
  weight: 69,
  runs: [
    { d: '2026-11-03T19:00', km: 3.86, t: '20:51' },
    { d: '2026-11-17T19:00', km: 3.74, t: '19:52' },
    { d: '2026-11-24T19:00', km: 4.83, t: '25:40' },
  ],
  // wd : 0 = dimanche … 6 = samedi
  week: { 1: 'lun', 2: 'run', 3: 'mer', 4: 'jeu', 5: 'rest', 6: 'sam', 0: 'run' },
  run: { name: 'Course facile — 25 min', note: 'Zone 2 : tu dois pouvoir parler en phrases. Vise environ 6\'00 à 6\'40 /km, même si ça paraît trop lent.' },
  rules: [
    'Cardio : mardi + dimanche, 25 min faciles. Si ton genou redevient douloureux, arrête et fais évaluer si ça persiste.',
    'Dos : prise neutre serrée sur le tirage vertical les deux jours. Ressentir davantage le dos est utile, mais ce n\'est pas la seule preuve d\'efficacité.',
    'Abdos : la machine à crunch peut remplacer le crunch poulie du lundi ; elle ne remplace pas le travail des obliques du jeudi.',
    'Progression : note charges et répétitions. Augmente légèrement quand toutes les séries atteignent le haut de la plage avec une technique propre.',
    'Récupération : 1-2 répétitions en réserve sur les mouvements lourds ; peu de courbatures n\'est pas un problème. Pas de drop sets systématiques.',
  ],
  days: [
    { key: 'lun', name: 'Lundi — Bas du corps A (salle)', items: [
      ['leg_press', 3, '5-8', 150, 'Ou hack squat. Contrôle, amplitude sans douleur. Repos 2:30-3:00'],
      ['bulgarian', 2, '8-12 / jambe', 90, 'Sans douleur au genou. Repos 1:30-2:00'],
      ['leg_curl_lying', 2, '8-12', 90, 'Retour contrôlé'],
      ['leg_ext', 2, '10-15', 75, 'Sans douleur au genou'],
      ['calf_db', 3, '10-20', 75, 'Sur marche stable ; pas de barre sur le cou'],
      ['crunch_cable', 2, '10-15', 60, 'Ou machine à abdos : la variante la plus simple à maîtriser'],
    ] },
    { key: 'mer', name: 'Mercredi — Haut du corps A', items: [
      ['bench_db', 3, '6-10', 150, '1-2 reps en réserve, surtout seul. Repos 2:30-3:00'],
      ['lat_pulldown_neutral', 3, '6-10', 120, 'Prise neutre serrée, coudes vers les hanches. Repos 2:00-2:30'],
      ['incline_db', 2, '8-12', 120, 'Contrôle'],
      ['row_cable', 2, '8-12', 120, 'Buste stable ; coudes vers l\'arrière'],
      ['lateral_db', 3, '12-20', 60, 'Sans élan ; baisse la charge si tu triches. Repos 1:00-1:30'],
      ['curl_db', 2, '8-12', 60, 'Sans balancement. Repos 1:00-1:30'],
    ] },
    { key: 'jeu', name: 'Jeudi — Haut du corps B', items: [
      ['incline_bb', 3, '6-10', 120, 'Ou machine. 1-2 reps en réserve ; sécurité si barre. Repos 2:00-2:30'],
      ['lat_pulldown_neutral', 3, '6-10', 120, 'Même prise que mercredi ; progression mesurable'],
      ['row_cable', 2, '8-12', 120, 'Même mouvement que mercredi, sans élan'],
      ['ohp_db', 2, '6-10', 120, 'Charge contrôlable. Repos 2:00-3:00'],
      ['lateral_db', 2, '12-20', 60, 'Technique stricte. Repos 1:00-1:30'],
      ['curl_cable', 2, '10-15', 60, 'Pas de dos penché en arrière'],
      ['oh_ext_cable', 2, '8-12', 60, 'Contrôle des coudes'],
      ['pushdown_rope', 2, '10-15', 60, 'Après les extensions ; sans drop set'],
      ['crunch_oblique', 2, '12-20 / côté', 45, 'Rotation douce du buste, sans tirer la nuque'],
    ] },
    { key: 'sam', name: 'Samedi — Bas du corps B (maison)', items: [
      ['bulgarian', 3, '8-15 / jambe', 90, 'Uniquement sans douleur. Repos 1:30-2:00'],
      ['glute_bridge', 2, '10-20', 90, 'Ou hip thrust. Mouvement contrôlé'],
      ['leg_curl_ball', 2, '8-15', 90, 'Leg curl maison : installation sûre'],
      ['calf_db', 2, '12-20 / jambe', 60, 'Unilatéral. Appui pour l\'équilibre si nécessaire'],
      ['crunch', 2, '10-20', 60, 'Crunch ou reverse crunch : répétitions lentes et propres'],
    ] },
  ],
};
