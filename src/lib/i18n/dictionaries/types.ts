/**
 * Structure commune à tous les dictionnaires.
 *
 * Chaque fichier de langue est typé avec `Dictionary` : si une clé manque
 * (ou est en trop) dans une langue, TypeScript signale une erreur à la compilation.
 * Ce type grandira au fil des étapes (navigation, sections de l'accueil…).
 */
/** Une étape de la section « Comment ça marche ». */
export type HomeStep = {
  title: string;
  description: string;
};

export type Dictionary = {
  metadata: {
    title: string;
    description: string;
  };
  /** Identité du site (logo, pied de page). */
  brand: {
    name: string;
  };
  navigation: {
    /** Nom accessible du menu principal (lecteurs d'écran). */
    label: string;
    home: string;
    /** Lien vers la page du quiz. */
    quiz: string;
    howItWorks: string;
    categories: string;
    mission: string;
    /** Bouton du menu mobile (nom accessible). */
    openMenu: string;
    /** Titre du panneau de menu mobile. */
    menuTitle: string;
    /** Lien d'évitement, premier élément atteint au clavier. */
    skipToContent: string;
  };
  /** Sélecteur de langue. Les noms de langue s'écrivent dans leur propre langue. */
  language: {
    label: string;
    frShort: string;
    frName: string;
    arShort: string;
    arName: string;
  };
  footer: {
    description: string;
    navigationTitle: string;
    sourcesTitle: string;
    educationalProject: string;
  };
  /** Sections de la page d'accueil (étape 7). */
  home: {
    hero: {
      eyebrow: string;
      title: string;
      description: string;
      primaryCta: string;
      secondaryCta: string;
    };
    howItWorks: {
      eyebrow: string;
      title: string;
      description: string;
      /** Exactement 3 étapes (tuple) : TypeScript refuse un nombre différent. */
      steps: [HomeStep, HomeStep, HomeStep];
    };
    categories: {
      eyebrow: string;
      title: string;
      description: string;
      comingSoon: string;
    };
    mission: {
      eyebrow: string;
      /** Phrase-manifeste, affichée comme titre de la section. */
      title: string;
      paragraphs: [string, string];
      statsTitle: string;
    };
  };
  /**
   * Page du quiz (/fr/quiz, /ar/quiz).
   *
   * Ces textes sont transmis au composant interactif du quiz : ce sont donc
   * uniquement des chaînes (pas de fonctions). Les nombres y sont insérés via
   * des marqueurs `{current}`, `{total}`, `{score}`.
   */
  quiz: {
    metadata: {
      title: string;
      description: string;
    };
    eyebrow: string;
    title: string;
    description: string;
    /** « Question {current} sur {total} ». */
    progress: string;
    /** Nom accessible de la barre de progression. */
    progressLabel: string;
    /** Préfixes lus par les lecteurs d'écran devant les badges. */
    categoryLabel: string;
    difficultyLabel: string;
    difficulty: {
      easy: string;
      medium: string;
      hard: string;
    };
    /** Bouton pendant la vérification de la réponse sur le serveur. */
    checking: string;
    /** Mention ajoutée au bouton choisi. */
    yourChoice: string;
    resultCorrect: string;
    resultIncorrect: string;
    /** « Cette affirmation est : » suivi du verdict. */
    verdictIntro: string;
    explanation: string;
    next: string;
    /** Remplace « Question suivante » après la dernière question. */
    seeResults: string;
    /** Échec de la vérification : les boutons se réactivent. */
    checkError: string;
    summary: {
      eyebrow: string;
      /** « Votre score : {score} sur {total} ». */
      score: string;
      /** « Bonnes réponses : {count} » (forme « étiquette : nombre », sans accord). */
      correctCount: string;
      /** « Réponses incorrectes : {count} ». */
      incorrectCount: string;
      /** Message selon le score : élevé, moyen, faible. */
      messages: {
        high: string;
        medium: string;
        low: string;
      };
      recapTitle: string;
      yourAnswer: string;
      correctAnswer: string;
      restart: string;
      backHome: string;
    };
    /** Les questions n'ont pas pu être chargées. */
    unavailable: {
      title: string;
      description: string;
      retry: string;
    };
    /** Aucune question publiée. */
    empty: {
      title: string;
      description: string;
    };
    /** Affiché si JavaScript est désactivé. */
    noScript: string;
  };
  common: {
    /** Libellé des boutons de fermeture (panneaux, menus). */
    close: string;
    /** Mention de source : singulier / pluriel (« Source : … », « Sources : … »). */
    source: string;
    sources: string;
    /** Texte réservé aux lecteurs d'écran pour les liens externes. */
    opensInNewTab: string;
    /** Étiquettes de verdict du quiz. */
    verdictTrue: string;
    verdictFalse: string;
  };
  notFound: {
    title: string;
    description: string;
    backHome: string;
  };
};
