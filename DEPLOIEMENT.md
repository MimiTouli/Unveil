# Mettre Unveil en ligne (Supabase + Vercel)

Compte-rendu simple, dans l'ordre. Compte une heure la première fois.

## 1. Créer le projet Supabase

1. Va sur supabase.com, crée un compte, puis **New project**.
2. Nom : `unveil`. Région : **West EU (Paris)** si elle est proposée, sinon une région d'Europe (tes utilisateurs sont en France : les données restent dans l'Union européenne).
3. Choisis un mot de passe de base de données et garde-le dans un gestionnaire de mots de passe.

## 2. Créer les tables

1. Dans Supabase : **SQL Editor**, **New query**.
2. Copie tout le contenu du fichier `supabase/schema.sql`, colle-le, clique **Run**.
3. Le message « Success » doit apparaître. Tu peux relancer le script sans danger.

## 3. Récupérer les deux clés

Dans Supabase : **Project Settings**, **API** (ou **API Keys**). Note :
- l'adresse du projet (`https://xxxx.supabase.co`) ;
- la clé publique (**publishable key**, ou **anon public** sur un ancien projet).

La clé publique peut être dans l'application. Ne copie **jamais** la clé « service_role » / « secret » dans le projet.

## 4. Régler la connexion par e-mail

Dans Supabase : **Authentication**.
- **Sign In / Providers, Email** : garde « Confirm email » activé, mot de passe de 8 caractères minimum.
- **URL Configuration** : *Site URL* = l'adresse finale du site (étape 6) ; *Redirect URLs* : ajoute `http://localhost:3000/**` et `https://TON-SITE.vercel.app/**`.
- **Important avant d'inviter du monde** : le service d'e-mails fourni par défaut est limité à quelques messages par heure et sert uniquement aux tests. Pour de vrais utilisateurs, branche ton propre service d'envoi (Resend, Brevo, etc.) dans **Authentication, SMTP Settings**.

## 5. Essayer chez toi

```bash
cp .env.example .env.local
```

Ouvre `.env.local` et remplace les deux valeurs par celles de l'étape 3. Puis :

```bash
npm install
npm run dev
```

Ouvre <http://localhost:3000>. Pour tester à deux : un compte dans une fenêtre normale, un autre dans une fenêtre de navigation privée.

Parcours à vérifier : créer deux comptes, remplir les deux profils, envoyer une demande de l'un à l'autre, accepter, s'écrire (les messages arrivent en direct), refuser une demande (l'autre personne ne voit rien), bloquer, supprimer un compte.

## 6. Publier avec Vercel

1. Mets le dossier du projet sur GitHub (nouveau dépôt privé). Le fichier `.env.local` n'est jamais envoyé : il est ignoré.
2. Sur vercel.com : **Add New, Project**, choisis le dépôt.
3. Dans **Environment Variables**, ajoute les deux variables du fichier `.env.example` avec tes valeurs.
4. Clique **Deploy**. Vercel te donne une adresse en `.vercel.app`.
5. Retourne dans Supabase (étape 4) et mets cette adresse dans *Site URL* et *Redirect URLs*.

## 7. Modération au quotidien

- **Signalements** : Supabase, **Table Editor**, table `signalements` (passe la colonne « traite » à vrai une fois le signalement traité). Un signalement « mineur » est à traiter en priorité.
- **Suspendre quelqu'un** : **Authentication, Users**, ouvre la personne, **Ban user**.
- Consulte les signalements au moins une fois par jour pendant le test.

## 8. Avant d'ouvrir à un large public

Ce qui est fait : mots de passe gérés par Supabase, sécurité des données ligne par ligne (testée), refus privés, limite de 30 demandes par jour, suppression du compte, âge 18 ans minimum contrôlé à l'inscription.

À faire :
- **Faire relire les conditions et la confidentialité** (`/conditions`) par un juriste, ajouter les mentions légales et un contact.
- **Âge** : la date de naissance est déclarative. Pour des mineurs motivés, il faudra une vérification plus forte avant de grandir.
- **Passer Supabase en offre payante** (Pro) : sauvegardes quotidiennes, et pas de mise en pause du projet après une semaine d'inactivité.
- **Premier lancement dans une seule ville ou école** : invite peu de monde au départ, pour pouvoir modérer.
- **Photos** : pas encore disponibles. Elles seront ajoutées avec un stockage privé et l'accord des deux personnes.
- **Nom Unveil** : vérifier la disponibilité de la marque et du nom de domaine avant d'investir.
