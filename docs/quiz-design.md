# Quiz « Vrai ou Faux ? » — décisions, architecture et sécurité

> Rédigé à l'étape 6.8 (30 novembre 2026). Complète `docs/homepage-design.md`, consacré à l'accueil.

---

## 1. Décisions validées

| Sujet | Décision |
|---|---|
| Révélation de la réponse | **Option A** : la réponse, l'explication et la source ne sont révélées **qu'après** la réponse de l'utilisateur, par le serveur. |
| Navigation | Une question à la fois, « Question suivante » après chaque retour. |
| Ordre des questions | **Fixe**, celui de la base (date de création, puis identifiant). |
| Score | Affiché **uniquement à la fin** (écran de résultats). |
| Soumission | **Un clic** sur Vrai ou Faux envoie la réponse (pas de bouton « Valider »). |
| Périmètre | **Un seul quiz** avec toutes les questions publiées ; les cartes de catégories de l'accueil ne sont pas modifiées. |
| Base de données | Supabase en **lecture seule** ; schéma, données et règles RLS inchangés. |
| Clé | Clé **publique** (`sb_publishable_…`, ou ancienne clé « anon ») ; jamais la clé secrète ni `service_role`. |
| Fraîcheur des données | Mise en cache **une heure**. |

## 2. Parcours

1. `/fr/quiz` ou `/ar/quiz` : titre, progression « Question 1 sur N », affirmation (catégorie, difficulté), boutons **Vrai** / **Faux**.
2. Clic : les boutons passent en attente (« Vérification… », `aria-disabled`, le focus reste en place) ; un seul envoi à la fois.
3. Retour : résultat (✓ / ✕ + mot), verdict de l'affirmation, explication, source (nouvel onglet). Le focus va sur le résultat.
4. « Question suivante » : focus sur la nouvelle affirmation. Après la dernière : « Voir mon résultat ».
5. Écran de fin (uniquement si **toutes** les questions ont une réponse vérifiée) : score sur N, bonnes et mauvaises réponses, message selon le score, récapitulatif (votre réponse, bonne réponse), « Recommencer le quiz » et « Retour à l'accueil ».
6. Erreur (réseau, serveur) : message, boutons de nouveau utilisables, nouvel essai possible.

**Message de fin** : ≥ 80 % → « high », ≥ 50 % → « medium », sinon « low » (sur 6 : 5–6, 3–4, 0–2). Seuils proportionnels, valables pour un autre nombre de questions (`src/lib/quiz/score.ts`).

Rien n'est enregistré : les réponses restent dans le navigateur le temps de la partie ; recharger la page recommence le quiz.

## 3. Architecture

```
src/app/[lang]/quiz/
├── page.tsx        Server Component : lit les questions (SANS réponse), métadonnées, états
│                   prêt / vide / indisponible, message <noscript> ; revalidate = 3600
└── actions.ts      "use server" : checkAnswerAction(input) → checkAnswer(...)

src/components/quiz/
├── quiz-player.tsx      seul composant client : état de la partie, focus, appels à l'action
├── quiz-progress.tsx    « Question 2 sur 6 » + barre (role="progressbar")
├── question-card.tsx    affirmation (h2, cible du focus), catégorie, difficulté
├── answer-buttons.tsx   Vrai / Faux, attente, choix indiqué
├── answer-feedback.tsx  résultat, verdict, explication, source, bouton suivant
├── quiz-source-link.tsx lien de source (nouvel onglet, rel="noopener noreferrer")
├── quiz-summary.tsx     écran de fin
├── quiz-message.tsx     états « indisponible » et « aucune question »
└── types.ts             QuizQuestionView (sans réponse), QuizLabels

src/lib/quiz/
├── schemas.ts       schémas Zod des lignes Supabase, types
├── fetch-quiz.ts    lectures (select) — logique pure, testable hors de Next
├── queries.ts       server-only : mêmes lectures mises en cache (unstable_cache, 1 h, étiquette « quiz »)
├── answer-check.ts  validation Zod de la soumission + vérification ; ne lève jamais d'exception
└── score.ts         seuils du message, comptage, une réponse par question

src/lib/supabase/
├── env-schema.ts    validation Zod des variables (logique pure)
├── env.ts           server-only : lecture des variables
└── server.ts        server-only : client Supabase unique, sans session
```

Tous les textes sont dans les dictionnaires (`src/lib/i18n/dictionaries/`, groupe `quiz`), avec des marqueurs `{current}`, `{total}`, `{score}`, `{count}` remplis par `interpolate()`.

## 4. Sécurité

- **Réponses absentes de la page** : la page ne reçoit que des `QuizQuestionView` (identifiant, affirmation, catégorie, difficulté), construits champ par champ. Verdicts, explications et sources n'existent qu'en réponse à la Server Action. Vérifié par test dans le HTML initial, les données serveur (RSC) et tous les fichiers JavaScript.
- **Entrées de la Server Action** validées par Zod (`strictObject` : UUID, booléen, langue connue ; champs en trop refusés). Réponse uniquement pour une question **publiée** d'une catégorie **active**.
- **Erreurs** : le navigateur ne reçoit qu'un code (`invalid-input`, `not-found`, `unavailable`) ; le serveur journalise une ligne générique, sans détail de la base.
- **Lecture seule** : uniquement des `select` (un test parcourt le code à la recherche d'appels d'écriture).
- **Variables** : sans préfixe `NEXT_PUBLIC_`, lues dans des modules `server-only` ; clés secrètes et `service_role` refusées ; aucun message d'erreur ne contient de valeur.
- **RLS** : lecture publique seule, configurée dans Supabase (hors de ce dépôt).

## 5. Accessibilité et RTL

- Focus géré à chaque étape (résultat, affirmation suivante, score, affirmation 1 après « Recommencer »).
- `aria-disabled` pendant l'attente (le focus reste sur le bouton), `disabled` après la réponse.
- Progression lisible par les lecteurs d'écran (`progressbar` + préfixe masqué dans le titre de l'affirmation).
- Couleur jamais seule (icônes + mots) ; contrastes AA vérifiés par axe-core sur chaque état.
- Animations douces (`motion-safe`), supprimées en mouvement réduit.
- Arabe : `dir="rtl"`, propriétés logiques, flèches inversées, chiffres occidentaux, titres de sources isolés (`<bdi>`).

## 6. Tests

| Fichier | Contenu |
|---|---|
| `tests/e2e/supabase-env.spec.ts` | Validation des variables (clés refusées, messages sans valeur) |
| `tests/e2e/quiz-data.spec.ts` | Schémas Zod ; lecture réelle de la base (lecture seule) |
| `tests/e2e/answer-check.spec.ts` | Vérification des réponses (entrées invalides, filtres, erreurs) ; aucun appel d'écriture |
| `tests/e2e/quiz-score.spec.ts` | Seuils du message, comptage |
| `tests/e2e/quiz.spec.ts` | Quiz de bout en bout dans le navigateur, FR et AR : affichage, sécurité, envoi unique, erreur réseau, suite, partie complète, recommencer, mobile, axe-core, `<noscript>` |

Aucune bonne réponse ni aucun nombre de questions n'est écrit dans les tests de bout en bout : ils restent valables si les questions changent. Les tests qui lisent la base sont ignorés sans `.env.local`.

## 7. Suivi de réalisation

| # | Étape | État |
|---|---|---|
| 1–5 | Connexion Supabase : `.env.local`, validation des variables, client serveur, lectures en lecture seule | ✅ |
| 6.1 | Textes FR / AR du quiz | ✅ |
| 6.2 | Server Action de vérification | ✅ |
| 6.3 | Page du quiz (questions sans réponse) | ✅ |
| 6.4 | Réponse, attente, retour, erreur et nouvel essai | ✅ |
| 6.5 | Écran de fin et « Recommencer » | ✅ |
| 6.6 | Lien « Quiz » (en-tête, menu mobile, pied de page) et bouton « Commencer le quiz » de l'accueil | ✅ |
| 6.7 | Tests de bout en bout du quiz | ✅ |
| 6.8 | Documentation, contrôle de sécurité final, mesure des performances | ✅ |

## 8. Pistes non réalisées (à décider)

- Cartes de catégories de l'accueil toujours « Bientôt disponible » (non cliquables).
- Lien « Quiz » non mis en évidence quand la page du quiz est ouverte.
- Pas d'actualisation immédiate des questions (jusqu'à une heure de délai).
- Relecture de l'arabe par une personne arabophone.
