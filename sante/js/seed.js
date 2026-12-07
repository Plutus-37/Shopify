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

/* Mise à jour 2 : séance du lundi 7 déc. (Hevy), repas du jour, mémoire du coach, lundi ↔ mercredi */
window.SEED2 = {
  swap: true, // il fait la séance du mercredi le lundi et inversement
  workout: {
    key: 'seed-2026-12-07', start: '2026-12-07T18:48', min: 70, day: 'mer', name: 'Haut du corps A (fait lundi)',
    ex: [
      ['lateral_db', [[9, 20], [9, 20], [9, 20]]],
      ['bench_db', [[28, 8], [26, 7], [26, 7], [14, 7, 'd']]],
      ['lat_pulldown_neutral', [[62.5, 12], [62.5, 10], [62.5, 8], [55, 5, 'd']]],
      ['incline_db', [[20, 9], [20, 6], [14, 5, 'd']]],
      ['row_cable', [[55, 8], [52.5, 6], [45, 4, 'd']], 'Prise en V. La première est moyenne.'],
      ['curl_incline', [[12, 12], [12, 5, 'd'], [10, 10], [10, 5, 'd']]],
    ],
  },
  // estimations (corrigeables dans Nutrition)
  meals: [
    { at: '2026-12-07T07:30', meal: 'bk', name: 'Flocons d\'avoine, Kinder Bueno, Danao', text: '100 g de flocons d\'avoine à l\'eau, 1 Kinder Bueno, un peu de Danao',
      items: [['Flocons d\'avoine', 100, 372, 13, 59, 7], ['Kinder Bueno (2 barres)', 43, 245, 4, 21, 16], ['Danao (~10 cl)', 100, 48, 1, 10, 0]],
      eval: { score: 5, verdict: 'Bonne base d\'avoine, mais très peu de protéines pour démarrer la journée.', good: 'L\'avoine : énergie durable et pas chère.', improve: 'Ajoute une source de protéines : un grand verre de lait, 2 oeufs ou un yaourt / fromage blanc du self (+15-20 g).' } },
    { at: '2026-12-07T12:30', meal: 'lu', name: 'Gros tacos cordon bleu, nuggets (cheat meal)', text: 'Cheat meal : tacos viande, cordon bleu, nuggets, sauce brésilienne, sauce blanche, frites',
      items: [['Galette(s) de blé', 160, 480, 13, 80, 12], ['Viande hachée + cordon bleu + nuggets', 250, 640, 45, 30, 38], ['Frites', 120, 300, 4, 38, 15], ['Sauces (brésilienne, blanche)', 60, 300, 1, 6, 31], ['Fromage fondu', 30, 90, 4, 1, 8]],
      eval: { score: 3, verdict: 'Cheat meal assumé : environ 1800 kcal, très gras, mais prévu dans ta semaine.', good: 'Beaucoup de protéines (~65 g) et ça aide ta prise de poids.', improve: 'Garde ce repas à 2 fois par semaine max et prends une seule sauce : ça retire facilement 150-250 kcal de gras.' } },
    { at: '2026-12-07T16:30', meal: 'sn', name: 'Banane', text: '1 banane',
      items: [['Banane', 120, 107, 1, 27, 0]],
      eval: { score: 7, verdict: 'Bonne collation avant la séance.', good: 'Glucides faciles à digérer juste avant l\'entraînement.', improve: 'Ajoute un laitage ou une poignée d\'amandes pour avoir aussi des protéines.' } },
    { at: '2026-12-07T20:15', meal: 'di', name: 'Tenders, pommes de terre, tarte au citron, pain', text: 'Internat : petits tenders, patates, tarte au citron, 3 morceaux de pain',
      items: [['Tenders panés', 150, 390, 26, 22, 22], ['Pommes de terre', 250, 290, 5, 45, 9], ['Tarte au citron (1 part)', 100, 330, 4, 42, 16], ['Pain (3 morceaux)', 90, 245, 8, 50, 2]],
      eval: { score: 5, verdict: 'Repas correct après la séance, mais plus de glucides et de dessert que de protéines.', good: 'Féculents + pain : bon pour recharger après l\'entraînement.', improve: 'Reprends des tenders ou prends le laitage à la place d\'un morceau de pain pour monter à 35-40 g de protéines.' } },
  ],
  memory: [
    'Je préfère des réponses directes et honnêtes, sans flatterie. Ne jamais utiliser le mot « IA » ni d\'étoiles.',
    'Je suis en internat : le midi et le soir je mange au self, je subis en partie le menu.',
    'Je fais 2 cheat meals par semaine (souvent un gros tacos).',
    'Le lundi est ma journée la plus dure : j\'y fais la séance Haut du corps A et le mercredi le Bas du corps A.',
    'Je cours avec Nike Run Club (écran verrouillé) et je note mes courses ici.',
    'Je pense viser entre 7h30 et 9h de sommeil ; à discuter avec le coach.',
    'Je finis souvent mes exos par une série dégressive (drop set).',
  ],
};
