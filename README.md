# Unveil

Application de rencontre : on se présente et on dit clairement ce qu'on recherche. Le visage vient après, si les deux personnes le souhaitent.

Design d'application mobile : fonds violet foncé, feuilles claires, violet clair pour les actions. Sur ordinateur, l'appli s'affiche dans un cadre de téléphone, au centre de l'écran.

Technique : Next.js (App Router) + Supabase (comptes, base de données, messages en direct) + hébergement Vercel.

## Mise en route

Prérequis : Node.js 20 ou plus récent, et un projet Supabase (voir **DEPLOIEMENT.md**, étapes 1 à 4).

```bash
cp .env.example .env.local   # puis remplir les deux valeurs
npm install
npm run dev
```

Puis ouvrir <http://localhost:3000> (de préférence en mode mobile dans le navigateur).

## Les écrans

| Écran | Adresse |
| --- | --- |
| Bienvenue | `/` |
| Créer mon compte, Me connecter, Mot de passe oublié | `/inscription`, `/connexion`, `/mot-de-passe-oublie` |
| Découvrir (un profil à la fois, confirmation avant envoi) | `/decouvrir` |
| Intérêts (reçues et envoyées) | `/interets` |
| Messages | `/messages` |
| Conversation (en direct, aide facultative, signaler, bloquer) | `/conversation/[id]` |
| Mon espace (questionnaire privé en 4 étapes) | `/mon-espace` |
| Profil (je me présente, ce que je recherche, aperçu en direct) | `/profil` |
| Réglages (confidentialité, sécurité, aide, suppression du compte) | `/reglages/[section]` |
| Conditions et confidentialité (version de travail) | `/conditions` |

## Structure

- `supabase/schema.sql` : tables, règles de sécurité (RLS), fonctions, limite d'âge 18 ans. À exécuter une fois dans Supabase.
- `middleware.ts` : protège les écrans réservés aux personnes connectées et rafraîchit la session.
- `lib/supabase/` : clients Supabase (navigateur et serveur).
- `app/globals.css` : couleurs, typographie, boutons, champs, cartes, listes, barre d'onglets, conversation.
- `app/layout.tsx` : polices (Bricolage Grotesque pour les titres, Plus Jakarta Sans pour le texte) et cadre de l'appli.
- `app/(app)/` : les 5 écrans avec la barre d'onglets en bas.
- `app/conversation/[id]/` : conversation en plein écran, sans barre d'onglets.
- `components/` : composants réutilisables.

## Règles à garder

Pas de visage au départ · pas de faux matching · pas de refus public · pas de conversation sans accord · pas de révélation unilatérale · pas d'IA intrusive · pas de vente des données intimes · pas de dépendance à une animation.

## Pas encore fait

- Échange de photos après accord des deux personnes (stockage privé à prévoir).
- Assistant IA réel (les suggestions de la conversation sont des exemples).
- Utilisation du questionnaire pour classer les profils.
- Notifications par e-mail ou sur le téléphone.
