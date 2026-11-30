import localFont from "next/font/local";

/**
 * Polices de l'application, servies depuis le projet (`src/fonts/`).
 *
 * Pourquoi des fichiers locaux plutôt que `next/font/google` : avec Google Fonts,
 * le serveur de développement et le build téléchargent les polices à chaque
 * compilation ; quand la connexion échoue, les pages perdent leurs polices ou
 * renvoient une erreur 500. Les fichiers locaux suppriment cette dépendance.
 *
 * Les fichiers sont exactement ceux que Google Fonts servait pour notre
 * configuration (mêmes familles, axes, graisses, styles et sous-ensembles).
 * Licences : SIL Open Font License 1.1, voir `src/fonts/licenses/`.
 *
 * Chaque police expose une variable CSS (ex. `--font-fraunces`). C'est
 * `globals.css` qui choisit la police selon la langue (`[lang="ar"]`), pour que
 * les composants n'aient jamais à s'en soucier.
 */

/*
 * À propos des plages `unicode-range` ci-dessous :
 * - Elles sont reprises de Google Fonts (sous-ensembles « latin » et « arabic »).
 * - Les polices arabes sont limitées aux caractères arabes : les chiffres et
 *   mots latins d'une page arabe restent affichés en Inter, comme auparavant.
 * - Elles sont répétées en toutes lettres dans chaque appel car Next.js exige
 *   des valeurs littérales (il lit ces options à la compilation, pas à l'exécution).
 */

/**
 * Titres en français — serif éditorial variable (axes opsz 9–144 et wght 100–900).
 * Style droit uniquement : il est préchargé car le titre principal l'utilise.
 */
export const fraunces = localFont({
  src: "../fonts/fraunces-latin-normal-variable.woff2",
  weight: "100 900",
  style: "normal",
  variable: "--font-fraunces",
  display: "swap",
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
  adjustFontFallback: "Times New Roman",
});

/**
 * Italique de Fraunces (titre de la section Mission, en bas de page).
 *
 * Optimisation (étape 10) : déclarée à part pour NE PAS être préchargée.
 * Elle porte le même nom de famille (« fraunces ») que la police ci-dessus :
 * le navigateur réunit les deux en une seule famille, droite + italique.
 * Rendu identique ; seule la priorité de téléchargement change — et la page
 * arabe, qui n'utilise pas Fraunces, ne la télécharge plus du tout.
 */
export const frauncesItalic = localFont({
  src: "../fonts/fraunces-latin-italic-variable.woff2",
  weight: "100 900",
  style: "italic",
  // Variable non utilisée : sert seulement à inclure ce @font-face dans le CSS.
  variable: "--font-fraunces-italic",
  display: "swap",
  preload: false,
  declarations: [
    { prop: "font-family", value: "fraunces" },
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
  // Pas de police de secours propre : celle de « fraunces » (droit) s'applique déjà.
  adjustFontFallback: false,
});

/** Texte courant en français (et chiffres / mots latins dans les pages arabes). Variable wght 100–900. */
export const inter = localFont({
  src: "../fonts/inter-latin-variable.woff2",
  weight: "100 900",
  style: "normal",
  variable: "--font-inter",
  display: "swap",
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
  adjustFontFallback: "Arial",
});

/**
 * Titres en arabe — style naskh, variable wght 400–700.
 * `preload: false` : la page française ne télécharge pas les polices arabes.
 * Sur la page arabe, le navigateur les charge dès qu'il rencontre du texte arabe.
 */
export const notoNaskhArabic = localFont({
  src: "../fonts/noto-naskh-arabic-arabic-variable.woff2",
  weight: "400 700",
  style: "normal",
  variable: "--font-noto-naskh-arabic",
  display: "swap",
  preload: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0600-06FF, U+0750-077F, U+0870-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC, U+102E0-102FB, U+10E60-10E7E, U+10EC2-10EC7, U+10EC9-10EEE, U+10EF0-10EFF, U+1EE00-1EE03, U+1EE05-1EE1F, U+1EE21-1EE22, U+1EE24, U+1EE27, U+1EE29-1EE32, U+1EE34-1EE37, U+1EE39, U+1EE3B, U+1EE42, U+1EE47, U+1EE49, U+1EE4B, U+1EE4D-1EE4F, U+1EE51-1EE52, U+1EE54, U+1EE57, U+1EE59, U+1EE5B, U+1EE5D, U+1EE5F, U+1EE61-1EE62, U+1EE64, U+1EE67-1EE6A, U+1EE6C-1EE72, U+1EE74-1EE77, U+1EE79-1EE7C, U+1EE7E, U+1EE80-1EE89, U+1EE8B-1EE9B, U+1EEA1-1EEA3, U+1EEA5-1EEA9, U+1EEAB-1EEBB, U+1EEF0-1EEF1",
    },
  ],
  adjustFontFallback: "Times New Roman",
});

/** Texte courant en arabe. Police non variable : uniquement les graisses utilisées (400, 500, 600). */
export const ibmPlexSansArabic = localFont({
  src: [
    { path: "../fonts/ibm-plex-sans-arabic-arabic-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/ibm-plex-sans-arabic-arabic-500.woff2", weight: "500", style: "normal" },
    { path: "../fonts/ibm-plex-sans-arabic-arabic-600.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-ibm-plex-sans-arabic",
  display: "swap",
  preload: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0600-06FF, U+0750-077F, U+0870-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC, U+102E0-102FB, U+10E60-10E7E, U+10EC2-10EC7, U+10EC9-10EEE, U+10EF0-10EFF, U+1EE00-1EE03, U+1EE05-1EE1F, U+1EE21-1EE22, U+1EE24, U+1EE27, U+1EE29-1EE32, U+1EE34-1EE37, U+1EE39, U+1EE3B, U+1EE42, U+1EE47, U+1EE49, U+1EE4B, U+1EE4D-1EE4F, U+1EE51-1EE52, U+1EE54, U+1EE57, U+1EE59, U+1EE5B, U+1EE5D, U+1EE5F, U+1EE61-1EE62, U+1EE64, U+1EE67-1EE6A, U+1EE6C-1EE72, U+1EE74-1EE77, U+1EE79-1EE7C, U+1EE7E, U+1EE80-1EE89, U+1EE8B-1EE9B, U+1EEA1-1EEA3, U+1EEA5-1EEA9, U+1EEAB-1EEBB, U+1EEF0-1EEF1",
    },
  ],
  adjustFontFallback: "Arial",
});

/** Classes à poser sur <html> pour déclarer les 4 variables de police. */
export const fontVariables = [
  fraunces.variable,
  frauncesItalic.variable,
  inter.variable,
  notoNaskhArabic.variable,
  ibmPlexSansArabic.variable,
].join(" ");
