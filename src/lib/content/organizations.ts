import type { Organization } from "./schemas";

/**
 * Organismes de référence listés dans le pied de page (docs/homepage-design.md §3.3, §12.1).
 * Liens vers les pages d'accueil officielles ; adresses vérifiées le 2026-11-28.
 */
export const organizations: Organization[] = [
  {
    id: "ipcc",
    name: {
      fr: "GIEC (IPCC)",
      ar: "الهيئة الحكومية الدولية المعنية بتغير المناخ (IPCC)",
    },
    url: "https://www.ipcc.ch/",
  },
  {
    id: "nasa-climate",
    name: { fr: "NASA — Climat", ar: "ناسا — المناخ" },
    url: "https://science.nasa.gov/climate-change/",
  },
  {
    id: "copernicus-c3s",
    name: {
      fr: "Copernicus (C3S)",
      ar: "خدمة كوبرنيكوس لتغير المناخ (C3S)",
    },
    url: "https://climate.copernicus.eu/",
  },
  {
    id: "meteo-france",
    name: { fr: "Météo-France", ar: "هيئة الأرصاد الجوية الفرنسية (Météo-France)" },
    url: "https://meteofrance.com/",
  },
  {
    id: "ademe",
    name: {
      fr: "ADEME",
      ar: "الوكالة الفرنسية للانتقال البيئي (ADEME)",
    },
    url: "https://www.ademe.fr/",
  },
];
