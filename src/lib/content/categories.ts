import type { Category } from "./schemas";

/**
 * Les 6 catégories validées (docs/homepage-design.md §3.3).
 *
 * Les descriptions PRÉSENTENT un thème ; elles n'affirment aucun fait chiffré,
 * pour ne jamais introduire d'information non sourcée.
 */
export const categories: Category[] = [
  {
    id: "temperatures",
    title: {
      fr: "Températures & réchauffement",
      ar: "درجات الحرارة والاحترار",
    },
    description: {
      fr: "Comprendre comment et pourquoi la température de la planète évolue.",
      ar: "افهم كيف ولماذا تتغير درجة حرارة كوكب الأرض.",
    },
  },
  {
    id: "oceans-ice",
    title: { fr: "Océans & glaces", ar: "المحيطات والجليد" },
    description: {
      fr: "Les mers, les glaciers et les banquises face au changement climatique.",
      ar: "البحار والأنهار الجليدية والجليد البحري في مواجهة تغير المناخ.",
    },
  },
  {
    id: "energy",
    title: { fr: "Énergie", ar: "الطاقة" },
    description: {
      fr: "D'où vient notre énergie et quel est son lien avec le climat.",
      ar: "من أين تأتي طاقتنا وما علاقتها بالمناخ.",
    },
  },
  {
    id: "biodiversity",
    title: { fr: "Biodiversité", ar: "التنوع البيولوجي" },
    description: {
      fr: "Les liens entre le climat, les espèces vivantes et les écosystèmes.",
      ar: "الروابط بين المناخ والكائنات الحية والنظم البيئية.",
    },
  },
  {
    id: "food-agriculture",
    title: {
      fr: "Alimentation & agriculture",
      ar: "الغذاء والزراعة",
    },
    description: {
      fr: "Ce que nous mangeons, comment c'est produit, et l'effet sur le climat.",
      ar: "ما نأكله وكيف يُنتَج وأثره على المناخ.",
    },
  },
  {
    id: "daily-life",
    title: { fr: "Gestes du quotidien", ar: "العادات اليومية" },
    description: {
      fr: "Démêler les idées reçues sur nos habitudes de tous les jours.",
      ar: "التمييز بين الصحيح والخطأ في عاداتنا اليومية.",
    },
  },
];
