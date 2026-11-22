# Projet X — Système central des business

## Vision
Une application centrale pour tous nos business (2 associés). Chaque business = un **cercle** piloté par un **agent spécialisé** (un skill = une mission précise).
Des **sous-agents contrôleurs** vérifient le travail. Plus on va vers le centre, plus c'est global : le **Chef** (agent Pilotage) consolide tout.
Le perso est EXCLU de ce système.

## Carte (2 niveaux)
- **Centre : le Chef** (skill `pilotage`) → bilan hebdo + PDF global mensuel.
- **Projets** autour du Chef. Chaque projet a ses propres agents (ex. SaaS : Créateur, Portefeuille, Comptable) :
  SaaS · Jeux Roblox · Shopify (dormant) · Vinted · Marque de vêtements (dormant) · Accompagnements · Clipping · Bourse (dormant)
- Chaque projet a un agent **Comptable** (skill `finance`) : ce qu'on a gagné, ce qu'on doit, PDF mensuel.
- La liste à jour des projets et agents est dans `app/data.js`.

## Règles pour tous les agents
1. Un agent = une mission = un livrable mesurable. Utilise le skill du cercle concerné.
2. Avant de dire « fini », fais vérifier par le sous-agent `verificateur`.
3. Mémoire : à la fin d'une session utile, ajoute ce que tu as appris dans `docs/apprentissages/<cercle>.md`.
4. Jamais d'envoi d'argent, de publication ou de déclaration sans validation humaine.
5. Respect des règles des plateformes : API officielles uniquement, pas de faux appareils ni de robots de publication.
6. Réponses courtes et actionnables : l'utilisateur veut des synthèses, pas des pavés.

## Structure
- `.claude/skills/` : un skill par cercle
- `.claude/agents/` : sous-agents (verificateur, chef)
- `modeles/` : modèle pour ajouter un nouveau business en quelques minutes
- `db/` : schéma de la base (Supabase)
- `app/` : tableau de bord (barre latérale + graphe de cercles, PC + mobile)
- `rapports/` : PDF générés
