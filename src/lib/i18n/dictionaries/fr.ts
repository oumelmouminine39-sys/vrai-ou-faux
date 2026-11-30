import type { Dictionary } from "./types";

// Note : « \u00A0 » est une espace insécable (règle typographique française
// devant « ? », « ! », « : », « ; »), pour que la ponctuation ne passe jamais seule à la ligne.
const fr: Dictionary = {
  metadata: {
    title: "Vrai ou Faux\u00A0?",
    description:
      "Un quiz éducatif pour distinguer les faits scientifiques des idées reçues sur le climat.",
  },
  brand: {
    name: "Vrai ou Faux\u00A0?",
  },
  navigation: {
    label: "Navigation principale",
    home: "Accueil",
    quiz: "Quiz",
    howItWorks: "Comment ça marche",
    categories: "Catégories",
    mission: "Mission",
    openMenu: "Ouvrir le menu",
    menuTitle: "Menu",
    skipToContent: "Aller au contenu",
  },
  language: {
    label: "Langue",
    frShort: "FR",
    frName: "Français",
    arShort: "AR",
    arName: "العربية",
  },
  footer: {
    description:
      "Un quiz éducatif pour distinguer les faits scientifiques des idées reçues sur le climat.",
    navigationTitle: "Navigation",
    sourcesTitle: "Sources scientifiques",
    educationalProject: "Projet éducatif",
  },
  home: {
    hero: {
      eyebrow: "Quiz climat",
      title: "Démêlez le vrai du faux sur le climat.",
      description:
        "Des affirmations courantes, des réponses expliquées, des sources fiables. Testez vos connaissances en quelques minutes.",
      primaryCta: "Commencer le quiz",
      secondaryCta: "En savoir plus",
    },
    howItWorks: {
      eyebrow: "Comment ça marche",
      title: "Trois étapes, aucune inscription.",
      description:
        "Un format court et clair, pensé pour apprendre en vérifiant plutôt qu'en mémorisant.",
      steps: [
        {
          title: "Lisez l'affirmation",
          description:
            "Une idée courante sur le climat vous est présentée, telle qu'on l'entend souvent.",
        },
        {
          title: "Choisissez Vrai ou Faux",
          description:
            "Répondez en un clic, en vous fiant simplement à ce que vous savez déjà.",
        },
        {
          title: "Découvrez l'explication",
          description:
            "Chaque réponse est expliquée simplement et accompagnée de sa source scientifique.",
        },
      ],
    },
    categories: {
      eyebrow: "Catégories",
      title: "Explorez le climat par thème.",
      description:
        "Six thèmes pour aborder le climat sous des angles différents.",
      comingSoon: "Bientôt disponible",
    },
    mission: {
      eyebrow: "Notre mission",
      title:
        "Comprendre le climat, c'est d'abord savoir distinguer les faits des idées reçues.",
      paragraphs: [
        "Le climat fait l'objet de nombreuses idées reçues. Vrai ou Faux\u00A0? propose de les examiner une à une, en s'appuyant sur des sources scientifiques reconnues\u00A0: les rapports du GIEC, la NASA et le service Copernicus.",
        "Chaque réponse est expliquée et accompagnée de sa source, pour apprendre à vérifier une information plutôt qu'à la croire sur parole.",
      ],
      statsTitle: "Quelques repères chiffrés",
    },
  },
  quiz: {
    metadata: {
      title: "Le quiz",
      description:
        "Une affirmation à la fois sur le climat. Répondez Vrai ou Faux, puis découvrez l'explication et sa source scientifique.",
    },
    eyebrow: "Quiz",
    title: "Le quiz du climat",
    description:
      "Une affirmation à la fois. Répondez, puis découvrez l'explication et sa source scientifique.",
    progress: "Question {current} sur {total}",
    progressLabel: "Progression du quiz",
    categoryLabel: "Catégorie",
    difficultyLabel: "Difficulté",
    difficulty: {
      easy: "Facile",
      medium: "Moyen",
      hard: "Difficile",
    },
    checking: "Vérification…",
    yourChoice: "Votre choix",
    resultCorrect: "Bonne réponse",
    resultIncorrect: "Pas tout à fait",
    verdictIntro: "Cette affirmation est\u00A0:",
    explanation: "Explication",
    next: "Question suivante",
    seeResults: "Voir mon résultat",
    checkError: "Impossible de vérifier votre réponse. Veuillez réessayer.",
    summary: {
      eyebrow: "Quiz terminé",
      score: "Votre score\u00A0: {score} sur {total}",
      correctCount: "Bonnes réponses\u00A0: {count}",
      incorrectCount: "Réponses incorrectes\u00A0: {count}",
      messages: {
        high: "Excellent\u00A0! Vous distinguez très bien les faits des idées reçues.",
        medium: "Bon résultat. Relisez les explications pour aller plus loin.",
        low: "Chaque erreur est une occasion d'apprendre\u00A0: relisez les explications et recommencez.",
      },
      recapTitle: "Récapitulatif",
      yourAnswer: "Votre réponse\u00A0:",
      correctAnswer: "Bonne réponse\u00A0:",
      restart: "Recommencer le quiz",
      backHome: "Retour à l'accueil",
    },
    unavailable: {
      title: "Le quiz est momentanément indisponible",
      description: "Nous n'avons pas pu charger les questions. Veuillez réessayer dans quelques instants.",
      retry: "Réessayer",
    },
    empty: {
      title: "Aucune question pour le moment",
      description: "Les questions du quiz seront bientôt disponibles.",
    },
    noScript:
      "Le quiz a besoin de JavaScript pour fonctionner. Activez-le dans votre navigateur pour jouer.",
  },
  common: {
    close: "Fermer",
    source: "Source",
    sources: "Sources",
    opensInNewTab: "(ouvre un nouvel onglet)",
    verdictTrue: "Vrai",
    verdictFalse: "Faux",
  },
  notFound: {
    title: "Page introuvable",
    description: "La page que vous cherchez n'existe pas ou a été déplacée.",
    backHome: "Retour à l'accueil",
  },
};

export default fr;
