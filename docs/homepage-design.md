# Proposition de design — Page d'accueil « Vrai ou Faux ? »

> Statut : **design validé** par le porteur du projet — plan d'implémentation (§14) **en attente d'approbation**.
> Aucun code applicatif n'a encore été écrit ni modifié.
> Dernière mise à jour : 27 novembre 2026

---

## 0. Résumé en une minute

- **Direction** : une page d'accueil éditoriale, calme et lisible, qui ressemble à un magazine scientifique plutôt qu'à un jeu.
- **Couleurs** : vert forêt profond pour l'autorité, ivoire chaud pour la douceur, sauge pour les surfaces secondaires, or discret réservé aux détails (filets, puces, numéros).
- **Typographie** : un serif éditorial pour les titres, un sans-serif très lisible pour le texte ; une paire arabe équivalente pour garder la même personnalité en RTL.
- **Bilingue** : toute la mise en page repose sur des **propriétés logiques** (`start` / `end` au lieu de `left` / `right`), ce qui permet au passage FR → AR de retourner la page automatiquement.
- **Composants** : environ 15 composants réutilisables, en majorité des Server Components ; seuls le sélecteur de langue, le menu mobile et l'animation d'apparition seront des Client Components.
- **Animations** : peu nombreuses, courtes (200–600 ms), en CSS pur, et désactivées si l'utilisateur a demandé `prefers-reduced-motion`.

---

## 1. Analyse du projet existant

### 1.1 Ce qui est en place

| Élément | État actuel | Commentaire |
|---|---|---|
| Next.js | `16.4.6`, App Router, dossier `src/app/` | Conforme à AGENTS.md |
| React | `19.3.0` | Server Components disponibles par défaut |
| TypeScript | `strict: true`, alias `@/*` → `src/*` | Bonne base pour le typage strict |
| Tailwind CSS | `4.3.3`, chargé via `@tailwindcss/turbopack` dans `next.config.ts` | Tailwind v4 : la configuration des tokens se fait **en CSS** (`@theme`), il n'y a pas de `tailwind.config.js` |
| ESLint | `eslint-config-next` (core-web-vitals + typescript) | OK |
| `src/app/layout.tsx` | Polices Geist, `lang="en"`, métadonnées par défaut | Sera à adapter (langue, direction, polices) |
| `src/app/page.tsx` | Page de démonstration de `create-next-app` | Sera entièrement remplacée |
| `src/app/globals.css` | Variables `--background` / `--foreground`, mode sombre automatique, `font-family: Arial` | Sera remplacé par nos design tokens |
| `public/` | SVG de démonstration (next, vercel, globe…) | Pourront être supprimés plus tard |

### 1.2 Ce qui manque encore (prévu par AGENTS.md)

- **shadcn/ui** : pas encore initialisé (pas de `components.json`, pas de `src/components/ui`).
- **Zod, Supabase, Playwright** : non installés — sans impact sur la page d'accueil, qui est statique.
- **Système i18n** : rien n'existe encore. C'est le point d'architecture le plus important (voir §7).

### 1.3 Petites remarques

- Dans `AGENTS.md`, la section **« 10. Visual Identity » est dupliquée**. Sans conséquence, mais vous pourrez la nettoyer.
- `globals.css` active un **mode sombre automatique** hérité du template. ✅ **Décision : pas de mode sombre en V1.** Ce bloc sera supprimé.

---

## 2. Principes de design

1. **Éditorial avant tout** : de grands titres en serif, beaucoup d'air, une grille claire. On s'inspire des sites de revues scientifiques et de musées.
2. **Une idée par section** : chaque bloc a un titre, une phrase d'introduction, puis son contenu. Rien de plus.
3. **La couleur a un rôle** : le vert = action et structure ; la sauge = surfaces ; l'or = ponctuation visuelle (jamais pour du texte courant).
4. **Le contenu fait confiance** : les sources sont visibles, les chiffres sont cités. C'est un argument de crédibilité, donc aussi un élément de design.
5. **Symétrie FR / AR** : chaque décision de mise en page est pensée pour fonctionner retournée.

---

## 3. Structure détaillée de la page d'accueil

### 3.1 Maquette fil de fer — bureau (≥ 1024 px), en français

```
┌──────────────────────────────────────────────────────────────────────┐
│  ◐ Vrai ou Faux ?      Comment ça marche  Catégories  Mission   FR|AR│  ← 1. En-tête (72 px, fixe)
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ── QUIZ CLIMAT                          ┌────────────────────────┐  │
│                                          │   (illustration ligne) │  │
│  Démêlez le vrai                         │  ╭──────────────────╮  │  │
│  du faux sur le climat.                  │  │ « Un hiver froid │  │  │  ← 2. Hero
│                                          │  │ prouve que le    │  │  │     colonne texte 7/12
│  Des affirmations courantes, des         │  │ réchauffement    │  │  │     colonne visuel 5/12
│  réponses expliquées, des sources        │  │ n'existe pas. »  │  │  │
│  fiables. Testez vos connaissances       │  │        [ FAUX ]  │  │  │
│  en quelques minutes.                    │  ╰──────────────────╯  │  │
│                                          └────────────────────────┘  │
│  [ Commencer le quiz → ]  En savoir plus                             │
│                                                                      │
├──────────────────────────────────────────────────────────────────────┤
│  ── COMMENT ÇA MARCHE                                                │
│  Trois étapes, aucune inscription.                                   │  ← 3. Comment ça marche
│                                                                      │
│   01 ─────────────     02 ─────────────     03 ─────────────         │
│   Lisez                Choisissez           Comprenez                │
│   l'affirmation        Vrai ou Faux         l'explication            │
│   texte court…         texte court…         texte court + source     │
├──────────────────────────────────────────────────────────────────────┤
│  ── CATÉGORIES                                       Tout voir →     │
│  Explorez le climat par thème.                                       │  ← 4. Catégories
│                                                                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                │
│  │ ⌁ icône      │  │ ⌁ icône      │  │ ⌁ icône      │                │
│  │ Océans       │  │ Énergie      │  │ Biodiversité │                │
│  │ 2 lignes…    │  │ 2 lignes…    │  │ 2 lignes…    │                │
│  │ 12 questions→│  │ 10 questions→│  │ 8 questions →│                │
│  └──────────────┘  └──────────────┘  └──────────────┘                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                │
│  │ Températures │  │ Alimentation │  │ Quotidien    │                │
│  └──────────────┘  └──────────────┘  └──────────────┘                │
├──────────────────────────────────────────────────────────────────────┤
│░░░░░░░░░░░░░░░░░░░░░ fond sauge très clair ░░░░░░░░░░░░░░░░░░░░░░░░░░│
│░ ── NOTRE MISSION                                                   ░│
│░                                                                    ░│  ← 5. Mission
│░  « Comprendre le climat,          │  Paragraphe explicatif sur     ░│     citation à gauche,
│░    c'est d'abord savoir           │  la désinformation, l'esprit   ░│     texte à droite
│░    distinguer les faits. »        │  critique et les sources.      ░│
│░                                   │  ─ GIEC · NASA · Copernicus    ░│
│░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░│
├──────────────────────────────────────────────────────────────────────┤
│▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ fond vert forêt ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│
│▓ ◐ Vrai ou Faux ?        Navigation        Sources           FR | AR▓│  ← 6. Pied de page
│▓ Une phrase de           Accueil           GIEC (IPCC)              ▓│
│▓ présentation.           Catégories        NASA Climate             ▓│
│▓                         Mission           Copernicus · ADEME …     ▓│
│▓ ─────────────────────────────────────────────────────────────────  ▓│
│▓ © 2026 Vrai ou Faux ? · Projet éducatif                            ▓│
└──────────────────────────────────────────────────────────────────────┘
```

### 3.2 Maquette fil de fer — mobile (< 640 px)

```
┌───────────────────────────┐
│ ◐ Vrai ou Faux ?  FR|AR ☰ │  ← les liens passent dans un panneau latéral
├───────────────────────────┤
│ ── QUIZ CLIMAT            │
│ Démêlez le vrai           │
│ du faux sur le climat.    │
│ Texte court…              │
│ [ Commencer le quiz → ]   │  ← bouton pleine largeur
│ ┌───────────────────────┐ │
│ │ carte affirmation     │ │  ← le visuel passe SOUS le texte
│ └───────────────────────┘ │
├───────────────────────────┤
│ 01 Lisez…                 │  ← étapes empilées
│ 02 Choisissez…            │
│ 03 Comprenez…             │
├───────────────────────────┤
│ [ Océans ]                │  ← catégories en 1 colonne
│ [ Énergie ]               │     (2 colonnes sur tablette)
│ …                         │
├───────────────────────────┤
│ Mission (citation puis    │
│ texte, empilés)           │
├───────────────────────────┤
│ Pied de page empilé       │
└───────────────────────────┘
```

### 3.3 Détail section par section

#### 1. En-tête (navigation)

- **Contenu** : logo (pictogramme + mot-symbole « Vrai ou Faux ? »), 3 liens d'ancre (*Comment ça marche*, *Catégories*, *Mission*), sélecteur **FR | AR**.
- **Comportement** : collant en haut de l'écran (`sticky`). Fond ivoire légèrement translucide avec flou d'arrière-plan ; un filet de bordure n'apparaît qu'après le début du défilement, pour ne pas alourdir le haut de page.
- **Mobile** : les liens sont regroupés dans un panneau latéral (composant `Sheet` de shadcn), le sélecteur de langue reste toujours visible.
- **Logo** : un pictogramme simple — une feuille coupée en deux moitiés (une pleine, une en trait), qui évoque à la fois la nature et le « vrai / faux ». En arabe, le mot-symbole devient « صح أم خطأ؟ ».
- **Accessibilité** : lien d'évitement « Aller au contenu » en tout premier élément focusable.

#### 2. Hero

- **Sur-titre** (« eyebrow ») : « QUIZ CLIMAT », petit, précédé d'un court filet doré.
- **Titre** (h1) : *« Démêlez le vrai du faux sur le climat. »* — en serif, très grand, sur 2 lignes maximum.
- **Description** : 2–3 lignes, largeur limitée à ~60 caractères pour la lisibilité.
- **Actions** : un bouton principal vert « Commencer le quiz » (avec flèche) et un lien secondaire « En savoir plus » qui fait défiler vers *Comment ça marche*.
- **Visuel** : une composition légère en SVG — illustration au trait (feuilles, vague, ligne d'horizon) en sauge et or, sur laquelle repose une **carte d'affirmation** qui montre concrètement le principe du quiz (une idée reçue + l'étiquette « FAUX »).
  - *Pourquoi* : le visiteur comprend le concept en une seconde, sans lire. C'est plus parlant qu'une illustration seule.
  - ✅ **Décision : carte statique en V1** (aucun JavaScript). Une interaction pourra être ajoutée plus tard.
  - La carte affiche une **mention de source** discrète sous le verdict (ex. « Source : NASA »), car l'affirmation est elle-même un contenu climatique (voir §12).
- **Grille** : 12 colonnes, texte sur 7, visuel sur 5. Hauteur ≈ 80 % de l'écran sur bureau, sans forcer le plein écran.

#### 3. Comment ça marche

- **Titre** : « Trois étapes, aucune inscription. »
- **3 étapes** : *Lisez l'affirmation* → *Choisissez Vrai ou Faux* → *Découvrez l'explication et sa source*.
- **Présentation** : pas de cartes encadrées ici (pour varier le rythme visuel) ; chaque étape a un **grand numéro en serif doré** (01, 02, 03), un filet horizontal fin, un titre et deux lignes de texte.
- **Responsive** : 3 colonnes sur bureau, empilées sur mobile.

#### 4. Catégories mises en avant

- **Titre** : « Explorez le climat par thème. » + lien « Tout voir » aligné à la fin de la ligne.
- ✅ **6 catégories validées** :
  1. Températures & réchauffement
  2. Océans & glaces
  3. Énergie
  4. Biodiversité
  5. Alimentation & agriculture
  6. Gestes du quotidien
- **Carte de catégorie** : icône au trait dans un médaillon sauge, titre, description sur 2 lignes, puis pied de carte.
  - Les descriptions restent **générales** (elles présentent un thème, elles n'affirment pas de fait chiffré), pour ne pas introduire d'affirmation non sourcée.
  - Aucune question n'existant encore, le pied de carte affiche **« Bientôt disponible »** au lieu d'un faux nombre de questions ; la carte n'est pas cliquable en V1.
- **Grille** : 3 colonnes (bureau) → 2 (tablette) → 1 (mobile).
- **Remarque de périmètre** : les pages de quiz n'existent pas encore et ne seront pas créées à cette étape. Le bouton « Commencer le quiz » et le lien « Tout voir » pointeront vers `#categories` en attendant.
- **Données** : la liste sera d'abord un tableau typé dans le code, puis viendra de Supabase quand la base existera — le composant `CategoryCard` ne changera pas.

#### 5. Mission éducative

- **Fond** : bande pleine largeur en sauge très clair, pour marquer un changement de ton (on passe de « comment » à « pourquoi »).
- **Disposition** : à gauche une **grande citation** en serif italique ; à droite un paragraphe sur l'esprit critique et la désinformation, puis une ligne « Nos sources : GIEC · NASA · Copernicus… ».
- ✅ **Décision : 3 chiffres clés**, chacun avec sa source traçable affichée sous le chiffre (voir §12 pour la politique de sources) :

| Chiffre | Libellé (FR) | Source primaire |
|---|---|---|
| **+1,09 °C** | Réchauffement de la surface du globe en 2011–2020 par rapport à 1850–1900 | GIEC, AR6 WGI, Résumé pour décideurs (2021), §A.1.2 |
| **20 cm** | Élévation du niveau moyen des mers entre 1901 et 2018 | GIEC, AR6 WGI, Résumé pour décideurs (2021), §A.1.7 |
| **410 ppm** | Concentration de CO₂ dans l'atmosphère en 2019, la plus élevée depuis au moins 2 millions d'années | GIEC, AR6 WGI, Résumé pour décideurs (2021), §A.1.1 (410 ppm) et §A.2.1 (« au moins 2 millions d'années ») |

  > ✏️ Corrigé à l'étape 4 : la valeur « 410 ppm » figure au §A.1.1 et non au §A.2.1, qui contient seulement la comparaison sur 2 millions d'années. Les trois chiffres ont été relus dans le PDF original (voir `src/lib/content/sources.ts`).

  - *Pourquoi ces trois-là* : ils proviennent d'**un seul document de référence**, le plus consensuel qui soit (le rapport du GIEC, validé par les gouvernements), et couvrent trois phénomènes complémentaires : température, océans, cause.
  - *Pourquoi des chiffres « arrêtés » (2019, 2018)* : ce sont des valeurs publiées et figées, donc vérifiables à l'identique par n'importe qui. Des valeurs plus récentes (ex. CO₂ mesuré par la NOAA) existent mais changent chaque année ; on pourra les ajouter plus tard avec leur date.
  - Chaque valeur sera **relue contre le PDF original** au moment de l'implémentation (numéro de paragraphe noté dans le code).

#### 6. Pied de page

- **Fond** : vert forêt, texte ivoire — il « ferme » la page avec élégance.
- **3 colonnes** : présentation courte + logo / navigation / **sources de référence** (liens externes) :
  GIEC (IPCC), NASA Climate, Copernicus Climate Change Service, Météo-France, ADEME.
- **Bas de page** : copyright, mention « Projet éducatif », sélecteur de langue répété.
- Les liens externes ouvrent un nouvel onglet avec `rel="noopener noreferrer"` et une indication pour les lecteurs d'écran.

---

## 4. Hiérarchie visuelle

Ordre de lecture voulu, du plus fort au plus faible :

1. **Titre du hero** — le plus grand élément de la page.
2. **Bouton « Commencer le quiz »** — seul élément vert plein au-dessus de la ligne de flottaison.
3. **Carte d'affirmation du hero** — attire l'œil par le contraste du badge.
4. **Titres de section (h2)** — tous identiques en taille et style, précédés d'un sur-titre.
5. **Titres de cartes / étapes (h3)**.
6. **Texte courant**, puis **métadonnées** (nombre de questions, sources).

Règles qui soutiennent cette hiérarchie :

- **Un seul bouton principal par écran** ; les autres actions sont des liens ou des boutons « contour ».
- **Un seul h1** sur la page ; des h2 pour chaque section ; des h3 dans les cartes (important aussi pour les lecteurs d'écran).
- L'alternance **ivoire → ivoire → ivoire → sauge → vert** crée un rythme qui s'assombrit vers le bas, comme une page qui « se pose ».

---

## 5. Design tokens

> Les tokens sont les « variables de design » du projet. En Tailwind v4, on les déclare dans `globals.css` avec `@theme`, et ils deviennent automatiquement des classes (`bg-primary`, `text-muted-foreground`…). shadcn/ui utilise ses propres noms de variables (`--primary`, `--card`…) : on les fera pointer vers nos couleurs, pour que ses composants héritent de l'identité du projet sans modification.

### 5.1 Couleurs

**Palette de base**

| Nom | Hex | Usage |
|---|---|---|
| `forest-900` | `#14291D` | Survol du bouton principal, pied de page |
| `forest-800` | `#1F3D2B` | **Primaire** : boutons, liens, titres accentués |
| `forest-600` | `#3A5A45` | Icônes, éléments secondaires |
| `sage-400` | `#A9BFA6` | Illustrations, bordures accentuées |
| `sage-200` | `#D9E3D3` | Médaillons d'icônes, badges |
| `sage-100` | `#EBF0E6` | Fond de la section Mission |
| `ivory-50` | `#FAF6EE` | **Fond principal** de la page |
| `ivory-0` | `#FFFDF8` | Fond des cartes (légèrement plus clair que la page) |
| `gold-500` | `#B8925A` | **Accent décoratif** : filets, numéros d'étapes, puces |
| `gold-700` | `#8A6A35` | Or utilisable pour du petit texte si besoin |
| `ink-900` | `#1C2420` | Texte principal (un noir légèrement vert, plus doux que `#000`) |
| `ink-600` | `#5B6660` | Texte secondaire |
| `line` | `#E4DDCF` | Bordures et séparateurs discrets |

**Couleurs sémantiques (pour le quiz)**

| Nom | Hex | Usage |
|---|---|---|
| `true` | `#2F6B47` | Réponse « Vrai » (vert, cohérent avec la palette) |
| `false` | `#A2493A` | Réponse « Faux » (terre cuite, plutôt qu'un rouge vif agressif) |

**Correspondance avec shadcn/ui**

| Variable shadcn | Pointe vers |
|---|---|
| `--background` | `ivory-50` |
| `--foreground` | `ink-900` |
| `--card` | `ivory-0` |
| `--primary` / `--primary-foreground` | `forest-800` / `ivory-50` |
| `--secondary` / `--secondary-foreground` | `sage-200` / `forest-900` |
| `--muted-foreground` | `ink-600` |
| `--accent` | `sage-100` |
| `--border` / `--input` | `line` |
| `--ring` | `forest-800` |

**Contrastes (accessibilité WCAG AA = 4,5:1 minimum pour le texte)**

| Combinaison | Ratio mesuré | Verdict |
|---|---|---|
| `ink-900` sur `ivory-50` | 14,73:1 | ✅ Texte courant |
| `forest-800` sur `ivory-50` | 11,07:1 | ✅ Titres, liens |
| `ivory-50` sur `forest-800` | 11,07:1 | ✅ Bouton, pied de page |
| `forest-800` sur `sage-100` | 10,30:1 | ✅ Titres de la section Mission |
| `ink-600` sur `ivory-50` | 5,54:1 | ✅ Texte secondaire |
| `ink-600` sur `sage-100` | 5,16:1 | ✅ Texte secondaire de la section Mission |
| `verdict-true` / `verdict-false` sur `ivory-50` | 5,88:1 / 5,49:1 | ✅ Badges VRAI / FAUX |
| `gold-700` sur `ivory-50` | 4,65:1 | ✅ Petit texte doré (avec parcimonie) |
| `gold-500` sur `forest-800` | 4,14:1 | ⚠️ Grand texte ou décor uniquement (pied de page) |
| `gold-500` sur `ivory-50` | 2,67:1 | ⚠️ **Décoratif uniquement**, jamais pour du texte |

> Ratios WCAG 2.x calculés à l'étape 2. La règle à retenir : **l'or clair ne porte jamais d'information**.

### 5.2 Typographie — échelle

Tailles fluides avec `clamp()` : elles grandissent doucement entre mobile et bureau, sans paliers brusques.

| Token | Taille (mobile → bureau) | Interligne | Police | Usage |
|---|---|---|---|---|
| `display` | 40 → 72 px | 1,05 | Serif | Titre du hero |
| `h2` | 30 → 44 px | 1,15 | Serif | Titres de section |
| `h3` | 20 → 22 px | 1,3 | Serif | Titres de cartes |
| `lead` | 18 → 20 px | 1,6 | Sans | Introduction de section |
| `body` | 16 → 17 px | 1,65 | Sans | Texte courant |
| `small` | 14 px | 1,5 | Sans | Métadonnées |
| `eyebrow` | 13 px, majuscules, interlettrage 0,12 em | 1,4 | Sans, medium | Sur-titres |

Largeur de lecture : texte courant limité à **~65 caractères** (`max-w-prose`).

### 5.3 Espacements

Échelle basée sur **4 px** (celle de Tailwind), avec des valeurs « nommées » pour la cohérence :

| Token | Valeur | Usage |
|---|---|---|
| `section-y` | 64 px mobile → 112 px bureau | Espace vertical entre sections |
| `container` | largeur max 1200 px | Contenu principal |
| `gutter` | 20 px mobile → 32 px bureau | Marges latérales |
| `stack-lg` | 48 px | Entre titre de section et contenu |
| `stack-md` | 24 px | Entre éléments d'une carte |
| `stack-sm` | 12 px | Entre titre et texte |

### 5.4 Formes, bordures, ombres

| Token | Valeur | Usage |
|---|---|---|
| `radius-sm` | 8 px | Champs, petits éléments |
| `radius-md` | 10 px | — |
| `radius-lg` | 12 px | **Boutons** (classe `rounded-lg` des composants shadcn) |
| `radius-xl` | 20 px | **Cartes**, visuel du hero (classe `rounded-xl` de Card) |
| `radius-4xl` | 40 px | Pilules (badges) |

> Ajusté à l'étape 3 : les noms suivent l'échelle utilisée par les composants shadcn/ui, pour qu'ils prennent nos valeurs sans être modifiés.
| `border` | 1 px `line` | Cartes, séparateurs |
| `shadow-soft` | `0 1px 2px rgb(31 61 43 / 0.04), 0 8px 24px rgb(31 61 43 / 0.06)` | Cartes au repos |
| `shadow-lift` | `0 2px 4px rgb(31 61 43 / 0.05), 0 16px 40px rgb(31 61 43 / 0.10)` | Cartes au survol |

Les ombres sont **teintées de vert** (et non grises), ce qui les rend plus naturelles sur fond ivoire.

### 5.5 Mouvement

| Token | Valeur | Usage |
|---|---|---|
| `duration-fast` | 150 ms | Survol de bouton, couleur de lien |
| `duration-base` | 250 ms | Survol de carte |
| `duration-slow` | 600 ms | Apparition au défilement |
| `ease-out-soft` | `cubic-bezier(0.22, 1, 0.36, 1)` | Courbe par défaut, décélération douce |

---

## 6. Typographie recommandée (français et arabe)

Toutes ces polices sont **gratuites (Google Fonts)** et se chargent avec `next/font/google`, déjà utilisé par le projet : **aucune dépendance à installer**. `next/font` héberge les fichiers localement et évite les décalages de mise en page au chargement.

### 6.1 Français (latin)

| Rôle | Police recommandée | Pourquoi |
|---|---|---|
| Titres | **Fraunces** (variable) | Serif éditorial au caractère affirmé mais sobre ; son axe « optical size » l'affine automatiquement en grande taille. Donne immédiatement le ton « revue scientifique ». |
| Texte | **Inter** (variable) | Extrêmement lisible à l'écran, excellente prise en charge des accents et de la ponctuation française. |

✅ **Décision : Fraunces + Inter** pour le français.

### 6.2 Arabe

| Rôle | Police recommandée | Pourquoi |
|---|---|---|
| Titres | **Noto Naskh Arabic** | Le style *naskh* est l'équivalent arabe d'un serif : calligraphique, élégant, lisible. Il répond naturellement à Fraunces. |
| Texte | **IBM Plex Sans Arabic** | Sans-serif arabe moderne et clair, conçu pour l'écran, avec des proportions proches d'Inter. |

✅ **Décision : Noto Naskh Arabic + IBM Plex Sans Arabic** pour l'arabe.

### 6.3 Règles spécifiques à l'arabe

- **Jamais de majuscules ni d'interlettrage** : l'écriture arabe est liée, espacer les lettres casse les ligatures. Le style `eyebrow` perdra donc `uppercase` et `letter-spacing` en arabe.
- **Interligne plus généreux** (~1,8 au lieu de 1,65) : les lettres arabes ont des hampes et des points qui montent et descendent davantage.
- **Taille légèrement supérieure** (~+6 %) : à taille égale, l'arabe paraît plus petit que le latin.
- **Pas d'italique** : la citation de la section Mission utilisera la graisse ou la couleur à la place.
- ✅ **Chiffres : occidentaux (1, 2, 3) dans les deux langues.**
  - ⚠️ Piège technique : `Intl.NumberFormat("ar")` produit par défaut des chiffres orientaux (١٢٣). Tout formatage de nombre passera donc par un utilitaire unique qui utilise la locale **`ar-u-nu-latn`** (arabe avec chiffres latins) — et `fr-FR` pour le français.
  - Séparateur décimal : virgule en français (« 1,09 »), point en arabe (« 1.09 »), conformément aux conventions de chaque locale.
  - Les valeurs avec unités (« +1,09 °C », « 410 ppm ») sont isolées avec `<bdi>` dans le texte arabe pour que le signe « + » et l'unité restent du bon côté.

### 6.4 Mise en œuvre prévue

Les 4 polices sont exposées comme variables CSS ; un sélecteur `:lang(ar)` (ou `[dir="rtl"]`) bascule les familles :

```
--font-heading : Fraunces          →  en arabe : Noto Naskh Arabic
--font-body    : Inter             →  en arabe : IBM Plex Sans Arabic
```

Les composants écrivent simplement `font-heading` ou `font-body` ; **ils n'ont pas à savoir dans quelle langue ils s'affichent**.

### 6.5 Détail de typographie française

Le nom « Vrai ou Faux ? » contient une **espace avant le point d'interrogation** (règle française). Elle sera une **espace insécable** pour que le « ? » ne se retrouve jamais seul en début de ligne. Même règle pour « : », « ; », « ! » et les guillemets « ».

---

## 7. Adaptation au RTL (arabe)

### 7.1 Principe : les propriétés logiques

Au lieu de dire « marge à **gauche** », on dit « marge au **début** de la ligne ». En français le début est à gauche, en arabe il est à droite : **le navigateur fait l'inversion tout seul**.

| À éviter (physique) | À utiliser (logique) | Signification |
|---|---|---|
| `ml-4` / `mr-4` | `ms-4` / `me-4` | margin-start / margin-end |
| `pl-4` / `pr-4` | `ps-4` / `pe-4` | padding-start / padding-end |
| `left-0` / `right-0` | `start-0` / `end-0` | position |
| `text-left` | `text-start` | alignement |
| `border-l` | `border-s` | bordure |
| `rounded-l-lg` | `rounded-s-lg` | coins arrondis |

Tailwind v4 fournit toutes ces classes nativement. **Règle d'équipe proposée : aucune classe `left`/`right`/`ml`/`mr`/`pl`/`pr` dans le projet.**

### 7.2 Ce qui s'inverse automatiquement

Dès que `<html dir="rtl" lang="ar">` est posé :

- L'ordre des colonnes en **Flexbox et Grid** (le texte du hero passe à droite, le visuel à gauche).
- L'ordre des liens de navigation, des étapes 01 → 03 (qui se lisent de droite à gauche), des cartes.
- L'alignement du texte et la position des puces.

### 7.3 Ce qu'il faut gérer à la main

| Élément | Traitement |
|---|---|
| **Flèches directionnelles** (→ dans « Commencer le quiz ») | Retournées avec la variante `rtl:-scale-x-100` |
| **Icônes non directionnelles** (feuille, goutte, éclair) | **Ne pas** retourner |
| **Illustration du hero** | Retournée en miroir si elle a un « sens » de lecture (ex. une vague qui avance) ; sinon laissée telle quelle |
| **Composants shadcn/ui (Radix)** | Envelopper l'application dans le `DirectionProvider` de Radix pour que les menus et le panneau mobile s'ouvrent du bon côté |
| **Panneau mobile** (`Sheet`) | S'ouvre depuis le côté `end` (droite en FR, gauche en AR) |
| **Contenu mixte** (ex. « GIEC (IPCC) » ou « +1,1 °C » dans une phrase arabe) | Isolé avec `<bdi>` ou `dir="ltr"` local pour éviter les inversions de ponctuation |
| **Animations latérales** | Éviter les glissements horizontaux ; privilégier les apparitions verticales (identiques dans les deux langues) |

### 7.4 Architecture i18n — ✅ validée

Routes `/fr` et `/ar`, dictionnaires maison, **aucune bibliothèque i18n externe** :

- **Routes par langue** : `src/app/[lang]/page.tsx` → URLs `/fr` et `/ar`. La racine `/` redirige vers `/fr` (langue par défaut).
  - *Pourquoi* : chaque langue a sa propre URL (partageable, bien référencée), et le layout peut poser `lang` et `dir` **côté serveur**, donc sans « clignotement » au chargement.
- **Fichiers de traduction** : `src/lib/i18n/dictionaries/fr.ts` et `ar.ts`, avec un **type commun** : TypeScript signalera toute clé manquante dans une langue.
- **Pas de bibliothèque externe** au départ : c'est la méthode recommandée par la documentation officielle de Next.js, suffisante pour deux langues et conforme à « pas de dépendances inutiles ». (Alternative : `next-intl`, plus complète, si les besoins grandissent.)
- **Redirection** : gérée par le fichier `src/proxy.ts` (nom du middleware depuis Next.js 16).
- **Sélecteur FR | AR** : deux liens qui conservent la page courante (`/fr/...` ↔ `/ar/...`), avec `hreflang`, `lang` et `aria-current` sur la langue active.

### 7.5 Architecture du layout racine (revue détaillée)

**Le problème.** Aujourd'hui, `src/app/layout.tsx` est le *layout racine* : c'est lui qui écrit `<html>` et `<body>`. Mais il se trouve **au-dessus** du segment `[lang]`, donc il **ne connaît pas la langue** de la page. S'il gardait `<html>`, on ne pourrait poser `lang` et `dir` qu'avec du JavaScript dans le navigateur — ce qui provoquerait un « flash » de mise en page en LTR avant de basculer en RTL, et un HTML initial faux pour les lecteurs d'écran et les moteurs de recherche.

**La solution retenue** (méthode documentée par Next.js) : **déplacer le layout racine dans le segment de langue**.

```
src/app/
├── layout.tsx            ← SUPPRIMÉ (remplacé par celui ci-dessous)
├── page.tsx              ← SUPPRIMÉ (page de démo ; « / » est redirigé par proxy.ts)
├── globals.css           ← conservé, réécrit avec les tokens
├── favicon.ico           ← conservé
└── [lang]/
    ├── layout.tsx        ← NOUVEAU layout racine : écrit <html lang dir> et <body>
    ├── page.tsx          ← page d'accueil
    └── not-found.tsx     ← page 404 traduite
src/proxy.ts              ← redirige « / » (et toute URL sans langue) vers /fr
```

En Next.js, **un layout racine peut vivre dans un segment dynamique** : il suffit qu'aucun `layout.tsx` n'existe au-dessus. Il reçoit alors `params.lang` et rend directement :

```
<html lang="ar" dir="rtl">   ← calculé sur le serveur, présent dans le HTML initial
```

**Garanties mises en place :**

| Point | Mécanisme |
|---|---|
| `lang`/`dir` corrects dès le HTML serveur | Calculés dans le layout `[lang]` à partir d'une table `{ fr: "ltr", ar: "rtl" }` — aucun JavaScript client |
| Seules `fr` et `ar` sont acceptées | `generateStaticParams()` renvoie `fr` et `ar`, et `dynamicParams = false` : `/en` ou `/xyz` donnent une 404 |
| Typage strict de la langue | Type `Locale = "fr" \| "ar"` + garde de type `isLocale()` ; le paramètre est vérifié avant usage (dans Next.js 16, `params` est une **Promise** qu'on attend avec `await`) |
| Pages générées statiquement | Les deux versions de l'accueil sont pré-rendues au build : rapides et sans coût serveur |
| Dictionnaires jamais envoyés en entier au navigateur | Chargés dans les Server Components avec `import "server-only"` ; les composants client ne reçoivent que les textes dont ils ont besoin |
| Métadonnées traduites | `generateMetadata()` dans le layout : `<title>`, description et `alternates.languages` (balises `hreflang` fr/ar) |
| Polices adaptées à la langue | Les 4 polices sont déclarées avec `next/font` (`src/lib/fonts.ts`). Les deux pages partagent le même layout, donc le préchargement ne peut pas dépendre de la langue : les polices latines (Fraunces, Inter) sont préchargées partout — elles servent aussi aux chiffres et mots latins en arabe — et les polices arabes ont `preload: false`. Le navigateur ne télécharge une police que si la page contient des caractères qu'elle couvre : **la page française ne télécharge jamais les polices arabes** |
| 404 | `not-found.tsx` traduit dans `[lang]` + route attrape-tout `[lang]/[...rest]` qui appelle `notFound()` ; une langue invalide (`/en`) est redirigée par le proxy vers `/fr/en`, puis 404 |

> **Limite connue des 404 — ✅ acceptée pour la V1 (option A, décision du porteur du projet).**
> Avec un layout racine dans un segment dynamique, Next.js 16 renvoie pour une 404 déclenchée par `notFound()` un HTML initial minimal (`<html id="__next_error__">`, sans `lang`/`dir`). Le statut HTTP est bien 404 avec `noindex`, et la page 404 traduite (avec le bon `dir`) s'affiche dès le chargement du JavaScript. Les pages normales (`/fr`, `/ar`) ne sont pas concernées.
> Alternative écartée pour l'instant : `global-not-found.tsx` (fonctionnalité expérimentale, ne couvre que les URL inconnues). À réévaluer si une version de Next.js corrige ce comportement.

**Le rôle de `proxy.ts`** (ex-`middleware.ts`, renommé dans Next.js 16) : pour toute requête dont le chemin ne commence pas par `/fr` ou `/ar` (hors fichiers statiques et `_next`), il redirige vers `/fr` + le chemin demandé. Il **ne lit pas** la langue du navigateur en V1 : le français est la langue par défaut, comme le demande AGENTS.md, et le choix de l'utilisateur passe par le sélecteur.

---

## 8. Composants React réutilisables

Légende : **S** = Server Component (par défaut, aucun JavaScript envoyé au navigateur) · **C** = Client Component (nécessaire pour l'interactivité).

### 8.1 Organisation proposée

```
src/
├── app/
│   └── [lang]/
│       ├── layout.tsx          ← pose lang/dir, polices, en-tête, pied de page
│       └── page.tsx            ← assemble les sections de l'accueil
├── components/
│   ├── ui/                     ← composants shadcn/ui (générés par la CLI)
│   ├── layout/                 ← éléments présents sur toutes les pages
│   ├── home/                   ← sections spécifiques à l'accueil
│   └── shared/                 ← petites briques réutilisables partout
└── lib/
    ├── i18n/                   ← config des langues, dictionnaires, helpers
    └── content/                ← données typées (catégories, étapes, sources)
```

### 8.2 Liste des composants

| Composant | Dossier | Type | Rôle |
|---|---|---|---|
| `Container` | shared | S | Largeur max + marges latérales |
| `Section` | shared | S | Espacement vertical, variante de fond (`default`, `sage`, `forest`), `id` d'ancre |
| `SectionHeading` | shared | S | Sur-titre + h2 + introduction, alignement configurable |
| `Eyebrow` | shared | S | Petit sur-titre avec filet doré |
| `Reveal` | shared | **C** | Fait apparaître son contenu au défilement (voir §9) |
| `Logo` | layout | S | Pictogramme + mot-symbole traduit |
| `SiteHeader` | layout | S | En-tête ; contient les deux composants client ci-dessous |
| `LanguageSwitcher` | layout | **C** | Bascule FR / AR en gardant la page courante |
| `MobileNav` | layout | **C** | Panneau latéral mobile (basé sur `Sheet`) |
| `SiteFooter` | layout | S | Pied de page, navigation, sources |
| `HeroSection` | home | S | Section 2 |
| `HeroIllustration` | home | S | SVG au trait, couleurs via tokens |
| `StatementCard` | shared | S | Carte « affirmation + verdict » — **réutilisée plus tard dans le quiz** |
| `VerdictBadge` | shared | S | Étiquette VRAI / FAUX (couleurs sémantiques) |
| `HowItWorksSection` + `StepItem` | home | S | Section 3 |
| `CategoriesSection` + `CategoryCard` | home | S | Section 4 |
| `MissionSection` | home | S | Section 5 |
| `StatHighlight` | shared | S | Un chiffre clé + libellé + sa source |
| `SourceCitation` | shared | S | Mention de source uniforme (nom, document, année, lien) — utilisée partout où un fait est affirmé |

**Composants shadcn/ui installés (étape 3)** : `button`, `card`, `badge`, `separator`, `sheet`, `direction` — style `radix-nova`, bibliothèque Radix, option RTL activée.

Adaptations projet apportées aux fichiers générés :
- `sheet.tsx` : prop **`closeLabel` obligatoire** (le libellé « Close » était écrit en dur en anglais).
- `button.tsx` : survol du bouton principal vers `forest-900` (token `--primary-hover`).
- Tous les composants importent `cn` depuis **`@/lib/utils`**, configuré avec nos tokens (sinon `text-h3` est confondu avec une couleur et supprimé). ⚠️ Après chaque `npx shadcn add`, remplacer `import { cn } from "cn"` par `import { cn } from "@/lib/utils"`.

### 8.3 Séparation UI / logique

- Les composants **ne contiennent aucun texte en dur** : ils reçoivent leurs textes en *props* depuis le dictionnaire.
- Les **données** (liste des catégories, des sources) vivent dans `src/lib/content/` sous forme typée. Quand Supabase arrivera, seule la source de données changera, pas les composants.
- Les **icônes** proviendront de `lucide-react`, qui est installé automatiquement avec shadcn/ui (pas de dépendance supplémentaire).

---

## 9. Animations et interactions

Philosophie : **une animation doit aider à comprendre, pas décorer.** Toutes sont en **CSS pur** (pas de bibliothèque comme Framer Motion).

| Où | Effet | Détail |
|---|---|---|
| Chargement du hero | Apparition en cascade | Sur-titre → titre → texte → boutons → carte ; fondu + montée de 12 px ; décalage de 80 ms entre éléments ; une seule fois |
| Sections au défilement | Apparition douce | Fondu + montée de 16 px, 600 ms, déclenché une seule fois par `IntersectionObserver` (composant `Reveal`) |
| Bouton principal | Survol | Fond `forest-800` → `forest-900` ; la flèche avance de 3 px vers la fin de ligne (direction inversée en arabe) |
| Cartes de catégorie | Survol / focus | Montée de 2 px, ombre `soft` → `lift`, bordure qui se teinte de sauge, 250 ms |
| Liens | Survol | Soulignement qui se dessine depuis le début de la ligne |
| En-tête | Défilement | Bordure inférieure et fond translucide n'apparaissent qu'après 8 px de défilement |
| Carte d'affirmation (hero) | Discrète | Le badge « FAUX » apparaît en dernier, avec un léger changement d'échelle (0,96 → 1), pour mettre en scène le verdict |
| Ancres | Défilement fluide | `scroll-behavior: smooth`, avec décalage pour l'en-tête fixe |

**Accessibilité du mouvement**

- Avec `prefers-reduced-motion: reduce`, toutes les apparitions sont **désactivées** : le contenu est visible immédiatement.
- Le contenu est **visible par défaut** dans le HTML ; l'animation n'est ajoutée qu'une fois le JavaScript chargé. Si le JS échoue, rien n'est caché.
- **Focus clavier** : anneau de 2 px `forest-800` avec 2 px de décalage, visible sur tous les éléments interactifs (jamais supprimé).
- Zones cliquables d'au moins **44 × 44 px** sur mobile.

---

## 10. Points de responsive

| Point de rupture | Largeur | Changements principaux |
|---|---|---|
| Mobile | < 640 px | Tout en une colonne, visuel du hero sous le texte, bouton pleine largeur, menu dans un panneau |
| Tablette | 640–1023 px | Catégories en 2 colonnes, étapes en 3 colonnes compactes, hero encore empilé |
| Bureau | ≥ 1024 px | Hero en 2 colonnes, navigation complète, catégories en 3 colonnes |
| Large | ≥ 1280 px | Le contenu reste à 1200 px max, seules les marges grandissent |

Approche **mobile-first** : les classes de base décrivent le mobile, les préfixes `sm:`, `md:`, `lg:` ajoutent les variantes plus larges.

---

## 11. Décisions validées

| # | Sujet | Décision |
|---|---|---|
| 1 | Palette | ✅ Palette du §5.1 approuvée telle quelle |
| 2 | Polices | ✅ Fraunces + Inter (FR) · Noto Naskh Arabic + IBM Plex Sans Arabic (AR) |
| 3 | Architecture i18n | ✅ Routes `/fr` et `/ar`, dictionnaires maison, sans bibliothèque externe (§7.4–7.5) |
| 4 | Chiffres | ✅ Chiffres occidentaux (1, 2, 3) dans les deux langues (§6.3) |
| 5 | Catégories | ✅ Les 6 catégories proposées |
| 6 | Carte du hero | ✅ Statique en V1 |
| 7 | Chiffres clés (Mission) | ✅ Inclus, uniquement avec des sources fiables et vérifiables (§3.3-5, §12) |
| 8 | Mode sombre | ✅ Exclu de la V1 |
| 9 | shadcn/ui | ✅ Initialisation approuvée pendant l'implémentation |

**Exigences complémentaires du porteur du projet :**

- Revoir soigneusement l'architecture du layout racine avant les routes dynamiques → **§7.5**.
- `lang` et `dir` rendus côté serveur → **§7.5** et tests au **§13**.
- Tester le français (LTR) et l'arabe (RTL) → **§13**.
- Toute affirmation et tout chiffre climatique doivent avoir une source traçable → **§12**.
- Préserver l'identité visuelle dans les deux langues → tokens communs (§5), polices appariées (§6), tests visuels (§13).

---

## 12. Politique des sources

**Règle : aucune affirmation climatique sans source.** Cela concerne les chiffres de la section Mission, l'affirmation de la carte du hero, et plus tard toutes les questions du quiz.

### 12.1 Ce qui compte comme une source acceptable

- **Sources primaires ou institutionnelles uniquement** : GIEC (IPCC), NASA, NOAA, Copernicus (C3S), Organisation météorologique mondiale (OMM), Météo-France, ADEME.
- Pas de blogs, d'articles de presse ou de Wikipédia comme source finale (ils peuvent servir à trouver la source primaire).

### 12.2 Ce que chaque source doit contenir

Chaque fait est stocké dans `src/lib/content/` avec un objet source typé (et validé par un schéma Zod) :

| Champ | Exemple |
|---|---|
| `organization` | GIEC (IPCC) |
| `title` | AR6 Climate Change 2021: The Physical Science Basis — Summary for Policymakers |
| `year` | 2021 |
| `section` | § A.1.2 · PDF p. 5 (paragraphe, page ou tableau précis) |
| `quote` | Extrait exact (verbatim) de la source qui appuie l'affirmation |
| `url` | lien vers le document officiel |
| `accessedAt` | date de consultation |

Les champs `section` et `quote` rendent la source **traçable** : n'importe qui peut retrouver la phrase exacte dans le document.

### 12.3 Où les sources apparaissent

- **Sous chaque chiffre clé** : mention courte cliquable (« GIEC, 2021 »).
- **Sous la carte du hero** : « Source : NASA » (page officielle expliquant la différence entre météo et climat).
- **Dans le pied de page** : liste des organismes de référence.

### 12.4 Vérification

- Avant d'être intégré, chaque chiffre est **relu dans le document original** ; si une valeur ne peut pas être confirmée, elle n'est pas publiée.
- Un test automatique vérifie que **chaque fait affiché possède une source complète** (le schéma Zod refuse un fait sans `url` ni `locator`).
- La traduction arabe d'un chiffre reprend **la même source** : seule la langue change, pas la donnée.

---

## 13. Plan de test (FR / LTR et AR / RTL)

Playwright fait partie de la stack prévue par AGENTS.md ; il sera installé à l'étape correspondante.

| Test | Ce qui est vérifié |
|---|---|
| **HTML serveur** | Une requête HTTP brute (sans exécuter de JavaScript) sur `/fr` contient `<html lang="fr" dir="ltr">`, et sur `/ar` `<html lang="ar" dir="rtl">` — preuve que c'est bien rendu côté serveur |
| **Redirection** | `/` redirige vers `/fr` |
| **Langue invalide** | `/en` renvoie une 404 |
| **Sélecteur de langue** | Cliquer sur « AR » depuis `/fr` mène à `/ar`, le texte et la direction changent ; et inversement |
| **Traductions complètes** | Le type commun des dictionnaires empêche toute clé manquante (vérifié par `tsc` à la compilation) |
| **Mise en page RTL** | En arabe, le texte du hero est à droite du visuel sur bureau ; la flèche du bouton pointe vers la gauche |
| **Responsive** | Captures d'écran en 375 px, 768 px et 1280 px, dans les deux langues (6 captures), pour une relecture visuelle |
| **Pas de débordement** | Aucune barre de défilement horizontale dans aucune des 6 configurations |
| **Chiffres** | Les chiffres affichés en arabe sont occidentaux (aucun caractère ٠–٩ dans la page) |
| **Sources** | Chaque chiffre clé affiché a un lien de source visible |
| **Accessibilité de base** | Un seul `h1`, ordre des titres cohérent, lien d'évitement fonctionnel, focus visible au clavier |
| **Mouvement réduit** | Avec `prefers-reduced-motion`, tout le contenu est visible sans animation |

En plus des tests automatiques : `npm run lint`, `tsc --noEmit` et `npm run build` doivent passer sans erreur à la fin de chaque étape.

---

## 14. Plan d'implémentation final (✅ réalisé — voir §15)

Chaque étape est petite, expliquée, et se termine par une vérification. Je m'arrête après chaque étape majeure pour que vous puissiez relire.

| # | Étape | Fichiers concernés | Vérification |
|---|---|---|---|
| **1** | **Fondations i18n et layout racine** : type `Locale`, config des langues, dictionnaires `fr.ts`/`ar.ts` (contenu minimal), déplacement du layout racine dans `[lang]`, `generateStaticParams`, `dynamicParams = false`, `proxy.ts`, suppression de la page de démo | `src/lib/i18n/*`, `src/app/[lang]/layout.tsx`, `src/app/[lang]/page.tsx`, `src/proxy.ts` ; suppression de `src/app/layout.tsx` et `src/app/page.tsx` | `/fr` et `/ar` s'affichent, HTML source avec bons `lang`/`dir`, `/` → `/fr`, `/en` → 404, build OK |
| **2** | **Design tokens et polices** : réécriture de `globals.css` (palette, typo, espacements, ombres, mouvement), suppression du mode sombre, 4 polices `next/font` et bascule par langue | `src/app/globals.css`, `src/app/[lang]/layout.tsx`, `src/lib/fonts.ts` | Page témoin dans les 2 langues avec les bonnes polices et couleurs |
| **3** | **Initialisation de shadcn/ui** : `npx shadcn init`, mappage de ses variables sur nos tokens, ajout de `button`, `card`, `badge`, `separator`, `sheet`, `DirectionProvider` de Radix | `components.json`, `src/components/ui/*`, `src/lib/utils.ts`, `package.json` | Un bouton shadcn s'affiche avec l'identité du projet, en LTR et RTL |
| **4** | **Contenu et sources** : schémas Zod (fait, source, catégorie), données des 6 catégories, 3 chiffres clés **vérifiés dans le PDF du GIEC**, affirmation du hero, liste des sources du pied de page, utilitaire `formatNumber` (`fr-FR` / `ar-u-nu-latn`) | `src/lib/content/*`, `src/lib/format.ts` (+ installation de `zod`) | Validation Zod au build, aucun fait sans source |
| **5** | **Composants partagés** : `Container`, `Section`, `SectionHeading`, `Eyebrow`, `SourceCitation`, `VerdictBadge`, `StatementCard`, `StatHighlight` | `src/components/shared/*` | Rendu correct en FR et AR |
| **6** | **En-tête et pied de page** : `Logo`, `SiteHeader`, `LanguageSwitcher`, `MobileNav`, `SiteFooter`, lien d'évitement | `src/components/layout/*` | Navigation clavier, menu mobile qui s'ouvre du bon côté, bascule de langue |
| **7** | **Sections de l'accueil**, une par une : Hero (+ illustration SVG), Comment ça marche, Catégories, Mission | `src/components/home/*`, `src/app/[lang]/page.tsx` | Relecture visuelle FR et AR après chaque section, 3 tailles d'écran |
| **8** | **Animations et accessibilité** : composant `Reveal`, cascade du hero, états de survol/focus, `prefers-reduced-motion`, en-tête au défilement | `src/components/shared/reveal.tsx`, `globals.css` | Animations désactivées en mouvement réduit, focus toujours visible |
| **9** | **Tests Playwright** : installation, configuration, tests du §13 | `playwright.config.ts`, `tests/*` (+ installation de `@playwright/test`) | Tous les tests passent en FR et AR |
| **10** | **Finitions** : métadonnées traduites (`generateMetadata`, `hreflang`), titre et favicon, nettoyage des SVG de démo dans `public/`, mise à jour du README | divers | `lint`, `tsc`, `build` et tests au vert |

**Dépendances ajoutées au total** (toutes prévues par AGENTS.md ou installées par shadcn) : `zod`, `@playwright/test`, et celles de shadcn/ui (`radix-ui`, `lucide-react`, `clsx`, `tailwind-merge`, `class-variance-authority`, `tw-animate-css`). Aucune autre.

**Hors périmètre de cette phase** : pages de quiz, base de données Supabase, mode sombre, carte interactive.

---

## 15. Suivi de réalisation

> Mis à jour à l'étape 10 (28 novembre 2026).

| # | Étape | État |
|---|---|---|
| 1 | Fondations i18n et layout racine `[lang]` | ✅ |
| 2 | Design tokens et polices | ✅ — polices **auto-hébergées** (`next/font/local`) après des échecs réseau vers Google Fonts |
| 3 | shadcn/ui (Radix, style `radix-nova`, RTL) | ✅ |
| 4 | Contenu et sources (Zod) | ✅ — 5 affirmations vérifiées mot pour mot dans les documents originaux |
| 5 | Composants partagés | ✅ |
| 6 | En-tête et pied de page | ✅ |
| 7 | Sections de l'accueil | ✅ — hero réajusté puis validé |
| 8 | Animations et accessibilité | ✅ — 0 violation axe-core |
| 9 | Tests Playwright | ✅ — FR/AR × bureau/tablette/mobile |
| 10 | Finitions et optimisation | ✅ — voir ci-dessous |

### Écarts par rapport à la proposition initiale

- **Polices** : fichiers locaux dans `src/fonts/` au lieu de `next/font/google`.
- **Classes `cn`** : configurées pour nos tokens (`src/lib/utils.ts`), sans quoi `text-h3` était supprimé.
- **Catégories** : pas de lien « Tout voir » ; cartes non cliquables (« Bientôt disponible ») tant que les quiz n'existent pas.
- **Mission** : sources affichées sous chaque chiffre clé (pas de ligne « Nos sources »).
- **Arabe** : plages de dates écrites « من 1850 إلى 1900 » (une plage « 1850-1900 » s'affiche à l'envers en RTL) ; règle Zod ajoutée.
- **Pied de page** : 4 organismes (GIEC, NASA, Copernicus, ADEME) ; Météo-France reste dans le contenu.
- **En-tête** : fond ivoire à 95 % (au lieu de 75–85 %) pour garder un contraste AA au-dessus du pied de page vert.
- **404** : HTML initial minimal pour les 404 déclenchées par `notFound()` (limite de Next.js 16 avec un layout racine dans `[lang]`) ; page traduite affichée après chargement du JavaScript — option A validée.

### Étape 10 — finitions

- Métadonnées traduites : titre (avec gabarit pour les futures pages), description, `hreflang` fr/ar/x-default, adresse canonique, Open Graph, couleur de thème. Adresse du site : variable `NEXT_PUBLIC_SITE_URL` validée par Zod.
- Favicon : la feuille du logo (`icon.svg`, `favicon.ico`, `apple-icon.png`).
- Nettoyage : SVG de démonstration supprimés de `public/` ; README réécrit.
- Optimisation : l'italique de Fraunces n'est plus préchargé (même rendu) → page arabe −80 Ko de polices.

### Après la réalisation du quiz (étape 6.6, 30 novembre 2026)

Le quiz existe désormais (`/fr/quiz`, `/ar/quiz`) — décisions et architecture dans `docs/quiz-design.md`. Seuls changements sur l'accueil :

- **Hero** : « Commencer le quiz » mène à `/{langue}/quiz` (et non plus à la section Catégories).
- **En-tête, menu mobile et pied de page** : lien « Quiz » / « الاختبار » ajouté (en premier dans l'en-tête et le menu, après « Accueil » dans le pied de page).
- Le reste de l'accueil est inchangé. Les **cartes de catégories** restent non cliquables, avec « Bientôt disponible ».

### Pistes non réalisées (à décider)

- Page 404 stylée avec les composants du site.
- `robots.txt`, `sitemap.xml`, image de partage Open Graph.
- ~~Quiz interactif, Supabase et Server Actions~~ — réalisés (voir `docs/quiz-design.md`).
- Cartes de catégories : les garder « Bientôt disponible », les relier au quiz, ou changer leur texte.
- Relecture de l'arabe par une personne arabophone.
