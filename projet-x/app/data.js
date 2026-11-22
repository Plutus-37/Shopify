// Source unique de la carte. Ajouter un projet = ajouter un objet dans PROJETS.
// Ajouter un agent à un projet = ajouter un objet dans son tableau `agents`.
// (Plus tard : tables `business` et `agents` dans Supabase.)

export const STATUTS = { actif: 'Actif', construction: 'En construction', dormant: 'Dormant' };

const comptable = nomProjet => ({
  id: 'comptable', nom: 'Comptable',
  role: `Ce que ${nomProjet} a gagné, ce qu’on doit, les abonnements à payer. PDF mensuel.`,
  livrables: ['Encaissé / à payer du mois', 'PDF mensuel', 'Alertes (échéances, anomalies)'],
});

export const PROJETS = [
  {
    id: 'saas', nom: 'SaaS', statut: 'construction', skill: 'saas',
    idee: 'Nos logiciels en ligne : créer vite, à notre façon, et suivre ce qu’ils rapportent.',
    agents: [
      { id: 'createur', nom: 'Créateur', role: 'Transforme une idée en nouveau SaaS selon notre cahier de style.', livrables: ['SaaS déployé', 'Cahier de style mis à jour'] },
      { id: 'portefeuille', nom: 'Portefeuille', role: 'Centralise tous nos SaaS : état, URL, utilisateurs, revenus.', livrables: ['Fiche à jour par SaaS', 'Classement par revenu'] },
      comptable('nos SaaS'),
    ],
  },
  {
    id: 'roblox', nom: 'Jeux Roblox', statut: 'construction', skill: 'roblox',
    idee: 'Nos jeux Roblox : développement, idées, joueurs et revenus.',
    agents: [
      { id: 'dev', nom: 'Développeur', role: 'Écrit et corrige le code Luau, versionné sur GitHub.', livrables: ['Code relu', 'Notes de version'] },
      { id: 'design', nom: 'Game design', role: 'Propose mécaniques, mises à jour et événements.', livrables: ['Idées classées par impact'] },
      { id: 'analyste', nom: 'Analyste', role: 'Suit joueurs, rétention et Robux.', livrables: ['Rapport hebdo'] },
      comptable('Roblox'),
    ],
  },
  {
    id: 'shopify', nom: 'Shopify', statut: 'dormant', skill: 'shopify',
    idee: 'Boutiques en dropshipping. Prêt à démarrer dès la première boutique.',
    agents: [
      { id: 'produits', nom: 'Chercheur produits', role: 'Trouve et justifie les produits à tester.', livrables: ['Liste de produits candidats'] },
      { id: 'boutique', nom: 'Boutique', role: 'Fiches produit, pages, réglages.', livrables: ['Fiches prêtes à publier'] },
      comptable('Shopify'),
    ],
  },
  {
    id: 'vinted', nom: 'Vinted', statut: 'actif', skill: 'vinted',
    idee: 'Revente : ventes suivies automatiquement depuis les e-mails.',
    agents: [
      { id: 'collecteur', nom: 'Collecteur', role: 'Lit les e-mails de vente et enregistre chaque vente.', livrables: ['Ventes à jour'] },
      { id: 'annonces', nom: 'Annonces', role: 'Rédige les annonces et propose les prix.', livrables: ['Annonces prêtes'] },
      comptable('Vinted'),
    ],
  },
  {
    id: 'vetements', nom: 'Marque de vêtements', statut: 'dormant', skill: 'marque-vetements',
    idee: 'Future marque. Tout est prêt pour le jour où on la lance.',
    agents: [
      { id: 'identite', nom: 'Identité', role: 'Nom, univers, logo, ton.', livrables: ['Plateforme de marque'] },
      { id: 'fournisseurs', nom: 'Fournisseurs', role: 'Compare fabricants, coûts, délais.', livrables: ['Comparatif fournisseurs'] },
      comptable('la marque'),
    ],
  },
  {
    id: 'accompagnements', nom: 'Accompagnements', statut: 'actif', skill: 'accompagnements',
    idee: 'Nos deux accompagnements : clients, séances, relances.',
    agents: [
      { id: 'clients', nom: 'Suivi clients', role: 'Fiche par client, progression, prochaines étapes.', livrables: ['Fiches clients'] },
      { id: 'seances', nom: 'Comptes rendus', role: 'Compte rendu après chaque séance.', livrables: ['Compte rendu'] },
      { id: 'relances', nom: 'Relances', role: 'Prépare les relances de la semaine (envoi validé par nous).', livrables: ['Liste de relances'] },
      comptable('les accompagnements'),
    ],
  },
  {
    id: 'clipping', nom: 'Clipping', statut: 'construction', skill: 'clipping-promo',
    idee: 'Vidéos courtes : comptes promo (trafic vers nos projets) et comptes monétisés (vues rémunérées).',
    agents: [
      { id: 'veille', nom: 'Veille', role: 'Repère les tendances de chaque niche.', livrables: ['Idées de la semaine'] },
      { id: 'scripts', nom: 'Scripts', role: 'Écrit accroches et scripts par compte.', livrables: ['Lot hebdo de scripts'] },
      { id: 'production', nom: 'Production', role: 'Génère les vidéos (Higgsfield) et le montage.', livrables: ['Vidéos à valider'] },
      { id: 'analyste', nom: 'Analyste', role: 'Vues, clics, conversions ; dit quoi refaire.', livrables: ['Top 3 formats de la semaine'] },
      comptable('le clipping'),
    ],
  },
  {
    id: 'bourse', nom: 'Bourse', statut: 'dormant', skill: 'bourse',
    idee: 'Ce qui s’est passé sur les marchés, et des pistes adaptées à notre portefeuille. On vérifie et on décide nous-mêmes.',
    lien: { texte: 'Ouvrir notre compte boursier', url: '' },
    agents: [
      { id: 'veille', nom: 'Veille hebdo', role: 'Synthèse des nouvelles de la semaine en 10 lignes.', livrables: ['Résumé du lundi'] },
      { id: 'allocation', nom: 'Allocation', role: 'Propose où placer, selon notre portefeuille actuel, avec arguments et risques.', livrables: ['Pistes d’achat argumentées'] },
      { id: 'arbitrage', nom: 'Arbitrage', role: 'Signale ce qu’il pourrait être pertinent de vendre, et pourquoi.', livrables: ['Pistes de vente argumentées'] },
    ],
  },
];

// Flux de trafic entre projets (pointillés orange sur la carte centrale)
export const FLUX = [
  { de: 'clipping', vers: 'saas' },
  { de: 'clipping', vers: 'roblox' },
  { de: 'clipping', vers: 'accompagnements' },
  { de: 'clipping', vers: 'shopify' },
];
