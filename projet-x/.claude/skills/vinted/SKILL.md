---
name: vinted
description: Branche Vinted : ventes, stock, marge, vues, articles qui dorment, colis à envoyer. Utilisée par le CFO.
---
# Vinted

## Données
- **Ventes** : e-mails de vente lus via Gmail → table `transactions` (source `vinted_email`). Pas de scraping (interdit).
- **Prix d'achat** : photo du ticket ou de l'article envoyée par un associé → lue et enregistrée.
- **Vues** : capture d'écran hebdomadaire → chiffres extraits (pas d'API publique).

## Tableau (page Vinted du site Board)
- Chiffre d'affaires par jour (30 j), avec moyenne en pointillés
- Vues par jour, avec moyenne
- Classement des comptes sur 14 j : ventes, CA, marge (bascule Marge / CA)
- Stock : articles en ligne, valeur, taux de vente, délai moyen de vente
- Articles qui dorment (> 30 j) avec proposition de baisse de prix
- Colis à envoyer aujourd'hui
- Meilleures marques et catégories par marge

## Livrables
- Chaque lundi : résumé en 5 lignes + 3 actions (baisses de prix, articles à relister).
- Le 1er du mois : données pour le PDF du CFO.

## Point à vérifier
Les règles Vinted sur le nombre de comptes par personne, avant d'en gérer plusieurs.
