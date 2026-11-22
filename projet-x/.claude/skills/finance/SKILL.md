---
name: finance
description: Produire les PDF financiers mensuels par cercle et le consolidé. Utiliser pour toute question de ventes, dépenses, marges.
---
# Finance
**Mission** : PDF mensuel clair par cercle (ventes, dépenses, marge, évolution vs mois précédent), puis consolidé.
**Sources** : Supabase ; Vinted via e-mails de vente (Gmail) ; Shopify via API.
**Règle** : l'agent prépare, l'humain envoie. Rien n'est transmis à l'administration automatiquement.
**Contrôle** : totaux recroisés par `verificateur`.
