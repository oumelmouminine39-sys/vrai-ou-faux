import type { KeyStat } from "./schemas";
import { sources } from "./sources";

/**
 * Les 3 chiffres clés de la section Mission (docs/homepage-design.md §3.3).
 *
 * Tous proviennent du Résumé pour décideurs du GIEC (AR6, 2021) : des valeurs
 * publiées et figées, vérifiables à l'identique. La valeur est stockée sous
 * forme de nombre ; son affichage (virgule ou point décimal, chiffres
 * occidentaux) est géré par `formatNumber` (src/lib/format.ts).
 */
export const keyStats: KeyStat[] = [
  {
    id: "global-warming-2011-2020",
    value: 1.09,
    showSign: true,
    unit: { fr: "°C", ar: "درجة مئوية" },
    label: {
      fr: "Réchauffement de la surface du globe en 2011-2020 par rapport à 1850-1900.",
      ar: "ارتفاع درجة حرارة سطح الأرض في الفترة من 2011 إلى 2020 مقارنةً بالفترة من 1850 إلى 1900.",
    },
    sources: [sources.ipccA1_2],
  },
  {
    id: "sea-level-rise-1901-2018",
    // Source : 0,20 m — affiché en centimètres pour plus de lisibilité.
    value: 20,
    showSign: false,
    unit: { fr: "cm", ar: "سنتيمترًا" },
    label: {
      fr: "Élévation du niveau moyen des mers entre 1901 et 2018.",
      ar: "ارتفاع متوسط مستوى سطح البحر بين عامَي 1901 و2018.",
    },
    sources: [sources.ipccA1_7],
  },
  {
    id: "co2-concentration-2019",
    value: 410,
    showSign: false,
    unit: { fr: "ppm", ar: "جزءًا في المليون" },
    label: {
      fr: "Concentration moyenne de CO₂ dans l'atmosphère en 2019, la plus élevée depuis au moins 2 millions d'années.",
      ar: "متوسط تركيز ثاني أكسيد الكربون في الغلاف الجوي عام 2019، وهو الأعلى منذ مليونَي عام على الأقل.",
    },
    // 410 ppm : § A.1.1 ; « au moins 2 millions d'années » : § A.2.1.
    sources: [sources.ipccA1_1, sources.ipccA2_1],
  },
];
