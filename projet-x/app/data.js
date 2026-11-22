// Source unique des cercles. Ajouter un business = ajouter un objet ici
// (plus tard : une ligne dans la table `business` de Supabase).

export const DOMAINES = [
  { id: 'produits', nom: 'Produits digitaux' },
  { id: 'commerce', nom: 'Commerce' },
  { id: 'services', nom: 'Services' },
  { id: 'media', nom: 'Média' },
  { id: 'transverse', nom: 'Transverse' },
];

// statut : actif | construction | dormant
export const CERCLES = [
  { id: 'saas', nom: 'SaaS', domaine: 'produits', statut: 'construction', skill: 'saas',
    mission: 'Passer d’une idée à un SaaS fonctionnel, vite et à notre façon.',
    livrables: ['SaaS déployé', 'Fiche dans la base (nom, URL, revenus)', 'Cahier de style mis à jour'] },
  { id: 'roblox', nom: 'Roblox', domaine: 'produits', statut: 'construction', skill: 'roblox',
    mission: 'Produire et améliorer nos jeux Roblox.',
    livrables: ['Code Luau versionné', 'Notes de version', 'Suivi joueurs et revenus'] },
  { id: 'shopify', nom: 'Shopify', domaine: 'commerce', statut: 'dormant', skill: 'shopify',
    mission: 'Boutiques en dropshipping : produits, fiches, ventes.',
    livrables: ['Produits candidats', 'Fiches produit', 'Ventes via API'] },
  { id: 'vinted', nom: 'Vinted', domaine: 'commerce', statut: 'actif', skill: 'vinted',
    mission: 'Suivre nos ventes à partir des e-mails de vente.',
    livrables: ['Ventes à jour', 'Résumé mensuel pour la finance'] },
  { id: 'vetements', nom: 'Marque vêtements', domaine: 'commerce', statut: 'dormant', skill: 'marque-vetements',
    mission: 'Cercle prêt, à activer le jour où la marque démarre.',
    livrables: ['Identité', 'Fournisseurs', 'Boutique'] },
  { id: 'accomp-1', nom: 'Accompagnement 1', domaine: 'services', statut: 'actif', skill: 'accompagnements',
    mission: 'Suivi des clients : fiches, comptes rendus, relances.',
    livrables: ['Fiches clients', 'Comptes rendus', 'Relances de la semaine'] },
  { id: 'accomp-2', nom: 'Accompagnement 2', domaine: 'services', statut: 'actif', skill: 'accompagnements',
    mission: 'Suivi des clients : fiches, comptes rendus, relances.',
    livrables: ['Fiches clients', 'Comptes rendus', 'Relances de la semaine'] },
  { id: 'clip-promo', nom: 'Clipping promo', domaine: 'media', statut: 'construction', skill: 'clipping-promo',
    mission: 'Vidéos courtes qui envoient du trafic vers nos projets.',
    livrables: ['Lot hebdo de scripts', 'Rapport stats (vues, clics, conversions)'] },
  { id: 'clip-monet', nom: 'Clipping monétisé', domaine: 'media', statut: 'construction', skill: 'clipping-monetise',
    mission: 'Clips viraux rémunérés aux vues.',
    livrables: ['Lot hebdo de clips', 'Revenus par compte'] },
  { id: 'finance', nom: 'Finance', domaine: 'transverse', statut: 'construction', skill: 'finance',
    mission: 'PDF mensuel par cercle, puis le consolidé.',
    livrables: ['PDF par cercle', 'PDF global'] },
  { id: 'bourse', nom: 'Bourse', domaine: 'transverse', statut: 'dormant', skill: 'bourse',
    mission: 'Veille hebdo des marchés, lien vers notre compte. Information uniquement.',
    livrables: ['Résumé du lundi (10 lignes)'], lien: { texte: 'Ouvrir le compte boursier', url: '' } },
];

// Flux réels entre cercles (trafic, argent)
export const FLUX = [
  { de: 'clip-promo', vers: 'saas' },
  { de: 'clip-promo', vers: 'roblox' },
  { de: 'clip-promo', vers: 'accomp-1' },
  { de: 'clip-promo', vers: 'accomp-2' },
];

export const STATUTS = {
  actif: 'Actif',
  construction: 'En construction',
  dormant: 'Dormant',
};
