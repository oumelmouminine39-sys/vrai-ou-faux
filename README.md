# Vrai ou Faux ? — صح أم خطأ؟

Application web éducative et bilingue (**français** / **arabe**) pour apprendre à distinguer les faits scientifiques des idées reçues sur le climat.

Chaque affirmation est accompagnée de sa réponse, d'une explication et d'une **source scientifique traçable** (GIEC, NASA, Copernicus…).

Pages : l'accueil (`/fr`, `/ar`) et le **quiz** (`/fr/quiz`, `/ar/quiz`).

---

## Démarrer

Prérequis : **Node.js 20+** (développé avec Node 24) et npm.

```bash
npm install
cp .env.example .env.local   # puis remplir les valeurs (voir ci-dessous)
npm run dev                  # serveur de développement → http://localhost:3000
```

La racine `/` redirige vers `/fr` (langue par défaut). La version arabe est sur `/ar`.

## Scripts

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement (rechargement à chaud) |
| `npm run build` | Version de production (valide aussi tout le contenu avec Zod) |
| `npm run start` | Sert la version de production |
| `npm run lint` | Vérification ESLint |
| `npm run test:e2e` | Construit le site puis lance les tests Playwright (3 tailles d'écran × 2 langues, accueil et quiz) |
| `npm run test:e2e:report` | Ouvre le rapport des tests (avec captures d'écran) |

Vérification TypeScript : `npx tsc --noEmit`.

## Variables d'environnement

Modèle sans valeurs : `.env.example`. Les vraies valeurs vont dans `.env.local`, **jamais versionné** (règle `.env*` du `.gitignore`).

| Variable | Rôle | Par défaut |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Adresse publique du site (ex. `https://vrai-ou-faux.example`), utilisée pour les liens `hreflang`, l'adresse canonique et Open Graph | `http://localhost:3000` |
| `SUPABASE_URL` | Adresse du projet Supabase (`https://<projet>.supabase.co`) | aucune |
| `SUPABASE_PUBLISHABLE_KEY` | Clé **publique** Supabase (`sb_publishable_…` ou ancienne clé « anon ») | aucune |

- `NEXT_PUBLIC_SITE_URL` est à définir **avant** `npm run build` pour la mise en ligne. Une valeur invalide fait échouer le build (validation Zod dans `src/lib/site.ts`).
- Les deux variables Supabase n'ont **pas** de préfixe `NEXT_PUBLIC_` : elles ne sont lues que côté serveur et n'arrivent jamais dans le navigateur. Elles sont validées par Zod (`src/lib/supabase/env-schema.ts`) ; une clé secrète (`sb_secret_…`) ou `service_role` est **refusée**. Les messages d'erreur ne contiennent jamais les valeurs.
- Sans ces variables, l'accueil fonctionne et la page du quiz affiche « momentanément indisponible ».

## Technologies

- **Next.js 16** (App Router, Turbopack) et **React 19**, TypeScript strict
- **Tailwind CSS 4** (tokens de design dans `src/app/globals.css`) et **shadcn/ui** (Radix)
- **Zod** pour valider le contenu scientifique, les données de la base et les entrées de la Server Action
- **Supabase** (PostgreSQL) pour les questions du quiz, en **lecture seule** (`@supabase/supabase-js`)
- **Server Actions** pour vérifier les réponses côté serveur
- **Playwright** pour les tests de bout en bout (exécutés avec Microsoft Edge installé sur la machine)

## Structure

```
src/
├── app/
│   ├── [lang]/            ← layout racine (lang/dir rendus côté serveur), page d'accueil, 404
│   │   └── quiz/          ← page du quiz (page.tsx) et Server Action de vérification (actions.ts)
│   ├── globals.css        ← tokens de design, typographie FR/AR, animations, focus
│   ├── icon.svg, favicon.ico, apple-icon.png
├── components/
│   ├── ui/                ← composants shadcn/ui (Button, Card, Badge, Sheet…)
│   ├── shared/            ← briques réutilisables (Section, SectionHeading, StatementCard, Reveal…)
│   ├── layout/            ← en-tête, pied de page, sélecteur de langue, menu mobile
│   ├── home/              ← sections de l'accueil (Hero, Comment ça marche, Catégories, Mission)
│   └── quiz/              ← déroulé du quiz (QuizPlayer), question, boutons, retour, écran de fin
├── fonts/                 ← polices auto-hébergées (+ licences SIL OFL)
├── lib/
│   ├── content/           ← affirmations, chiffres clés, sources, schémas Zod
│   ├── i18n/              ← configuration des langues et dictionnaires FR / AR
│   ├── quiz/              ← lecture de la base, schémas Zod, vérification des réponses, score
│   ├── supabase/          ← variables d'environnement validées, client serveur (server-only)
│   ├── fonts.ts, format.ts, navigation.ts, site.ts, utils.ts
└── proxy.ts               ← redirection vers /fr pour les URL sans langue
tests/e2e/                 ← tests Playwright
docs/homepage-design.md    ← proposition de design de l'accueil validée et suivi des étapes
docs/quiz-design.md        ← décisions, architecture et sécurité du quiz
.env.example               ← noms des variables d'environnement, sans valeurs
```

## Quiz

Une seule partie avec toutes les questions publiées, dans l'ordre de la base, une question à la fois :

1. l'utilisateur clique sur **Vrai** ou **Faux** (un clic = une réponse, un seul envoi à la fois) ;
2. la **Server Action** `checkAnswerAction` vérifie la réponse côté serveur et renvoie le résultat, le verdict, l'explication et la source ;
3. « Question suivante », puis après la dernière question « Voir mon résultat » : score, bonnes et mauvaises réponses, message, récapitulatif ;
4. « Recommencer le quiz » repart de la question 1. Rien n'est enregistré : recharger la page recommence la partie.

**Sécurité**

- Les réponses et explications ne sont **jamais** envoyées avec la page : elles n'arrivent qu'en réponse à la Server Action, **après** le clic. Un test le vérifie dans le HTML, les données serveur et le JavaScript.
- La Server Action valide ses entrées avec Zod (identifiant UUID, choix booléen, langue connue) et ne répond que pour une question **publiée** d'une catégorie **active**. Les erreurs de la base ne sont jamais renvoyées au navigateur.
- Accès à la base en **lecture seule** (`select` uniquement), avec la clé publique, sans session (`persistSession: false`).

**Données (Supabase)**

| Table | Contenu |
|---|---|
| `categories` | Catégories (nom et description FR / AR, `is_active`) |
| `questions` | Affirmations FR / AR, difficulté, catégorie, `is_published` |
| `answers` | Verdict et explication, une ligne par question et par langue |
| `sources` | Organisme, titre et URL https de la source |

Le schéma et les règles d'accès (**RLS** : lecture publique seule) sont gérés dans Supabase, pas dans ce dépôt. Les lectures sont mises en cache **une heure** (`unstable_cache`, étiquette `quiz`) : une question modifiée apparaît sur le site en moins d'une heure.

## Bilinguisme et RTL

- Une URL par langue (`/fr`, `/ar`), sans bibliothèque i18n externe ; `lang` et `dir` sont écrits **côté serveur** dans `<html>`.
- Tous les textes d'interface sont dans `src/lib/i18n/dictionaries/` (`fr.ts`, `ar.ts`) ; un type commun empêche toute clé manquante.
- Mise en page en **propriétés logiques** (`ms-`, `ps-`, `start-`, `text-start`…) : l'arabe est inversé automatiquement.
- Chiffres occidentaux (1, 2, 3) dans les deux langues (`src/lib/format.ts`).

## Contenu scientifique et sources

Le contenu vient de deux endroits :

- **les questions du quiz** sont dans **Supabase** (voir « Quiz » ci-dessus), validées par Zod à chaque lecture ;
- **le contenu de l'accueil** (affirmation du hero, chiffres clés, catégories, sources du pied de page) est dans `src/lib/content/` et **validé par Zod à chaque build** :

- chaque affirmation a au moins une source complète (organisme, document, année, **section précise**, URL https, date de consultation, **citation exacte**) ;
- chaque texte existe en français et en arabe ;
- règles typographiques contrôlées (espace insécable en français, pas de plage « 1850-1900 » en arabe — affichée à l'envers en RTL).

Pour ajouter une affirmation : l'écrire dans `statements.ts`, citer un extrait **mot pour mot** du document original dans `sources.ts`, puis lancer `npm run build`.

## Accessibilité

Lien d'évitement, focus clavier visible partout, menu mobile accessible (focus piégé, Échap), contrastes WCAG AA, préférence « réduire les animations » respectée. Un audit automatique **axe-core** fait partie des tests Playwright, sur l'accueil et sur chaque état du quiz.

Dans le quiz, le focus suit la partie (résultat après une réponse, affirmation suivante, score à la fin), la progression est annoncée aux lecteurs d'écran, et la couleur n'est jamais le seul indice (icône + mot).

## Tests

`npm run test:e2e` construit le site et lance la suite Playwright sur un serveur de production local (port 3123, Microsoft Edge). Elle couvre l'accueil, la navigation, l'accessibilité, les données Supabase et le quiz de bout en bout, en français et en arabe.

Les tests qui lisent la base Supabase (lecture seule) sont **ignorés automatiquement** s'il n'y a pas de `.env.local`.

## Polices

Fraunces, Inter, Noto Naskh Arabic et IBM Plex Sans Arabic sont **auto-hébergées** (`src/fonts/`, licence SIL Open Font License 1.1) : aucune requête vers Google Fonts, ni au build ni chez le visiteur.

## Notes pour le développement

- Après chaque `npx shadcn add`, remplacer `import { cn } from "cn"` par `import { cn } from "@/lib/utils"` dans le nouveau composant (sinon les tailles de texte personnalisées comme `text-h3` sont mal fusionnées).
- Si les styles semblent périmés après un build, supprimer `.next/cache`.
- Le code qui lit Supabase est séparé en deux : la logique pure (`fetch-quiz.ts`, `answer-check.ts`, `env-schema.ts`), testable hors de Next, et de fines enveloppes `server-only` (`queries.ts`, `env.ts`, `server.ts`) qui empêchent tout import depuis le navigateur.
