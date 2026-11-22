# Projet X — Système central des business

## Vision
Une application centrale pour tous nos business (2 associés). Chaque business = un **cercle** piloté par un **agent spécialisé** (un skill = une mission précise).
Des **sous-agents contrôleurs** vérifient le travail. Plus on va vers le centre, plus c'est global : le **Chef** (agent Pilotage) consolide tout.
Le perso est EXCLU de ce système.

## Carte des cercles
- CENTRE : Pilotage (chef) → bilan hebdo + PDF global mensuel
- Produits digitaux : SaaS (n), Jeux Roblox (n)
- Commerce : Shopify (n, dropshipping), Vinted, Marque de vêtements (dormant)
- Services : Accompagnements (2)
- Média : Clipping promo (vers nos projets), Clipping monétisé (GTA 6, etc.)
- Transverse : Finance (PDF), Bourse (veille hebdo, dormant)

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
