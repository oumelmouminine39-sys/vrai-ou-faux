import type { Source } from "./schemas";

/**
 * Sources primaires utilisées par le contenu.
 *
 * Chaque citation (`quote`) a été recopiée MOT POUR MOT depuis le document
 * original, consulté à la date indiquée dans `accessedAt`. Pour vérifier :
 * ouvrir `url`, aller à `section`, rechercher la phrase de `quote`.
 *
 * Ne jamais modifier une citation sans relire le document original.
 */

const ACCESSED_AT = "2026-11-28";

/* -------------------------------------------------------------------------- */
/* GIEC — AR6, Groupe de travail I, Résumé pour décideurs (2021)              */
/* -------------------------------------------------------------------------- */

const IPCC_AR6_WG1_SPM = {
  organization: {
    fr: "GIEC (IPCC)",
    ar: "الهيئة الحكومية الدولية المعنية بتغير المناخ (IPCC)",
  },
  title:
    "Climate Change 2021: The Physical Science Basis — Summary for Policymakers (Working Group I contribution to the IPCC Sixth Assessment Report)",
  year: 2021,
  url: "https://www.ipcc.ch/report/ar6/wg1/downloads/report/IPCC_AR6_WGI_SPM.pdf",
  accessedAt: ACCESSED_AT,
} as const;

/** Construit une source pointant vers un paragraphe précis du résumé du GIEC. */
function ipccSpm(section: string, quote: string): Source {
  return { ...IPCC_AR6_WG1_SPM, section, quote };
}

export const sources = {
  /** Énoncé principal A.1 : influence humaine sans équivoque. */
  ipccA1: ipccSpm(
    "§ A.1 · PDF p. 4",
    "It is unequivocal that human influence has warmed the atmosphere, ocean and land.",
  ),

  /** A.1.1 : concentration de CO₂ en 2019. */
  ipccA1_1: ipccSpm(
    "§ A.1.1 · PDF p. 4",
    "Since 2011 (measurements reported in AR5), concentrations have continued to increase in the atmosphere, reaching annual averages of 410 parts per million (ppm) for carbon dioxide (CO2), 1866 parts per billion (ppb) for methane (CH4), and 332 ppb for nitrous oxide (N2O) in 2019.",
  ),

  /** A.1.2 : décennies successivement plus chaudes et réchauffement 2011–2020. */
  ipccA1_2: ipccSpm(
    "§ A.1.2 · PDF p. 5",
    "Each of the last four decades has been successively warmer than any decade that preceded it since 1850. […] Global surface temperature was 1.09 [0.95 to 1.20] °C higher in 2011–2020 than 1850–1900",
  ),

  /** A.1.3 : part humaine vs facteurs naturels. */
  ipccA1_3: ipccSpm(
    "§ A.1.3 · PDF p. 5",
    "The likely range of total human-caused global surface temperature increase from 1850–1900 to 2010–2019 is 0.8°C to 1.3°C, with a best estimate of 1.07°C. […] natural drivers changed global surface temperature by –0.1°C to +0.1°C, and internal variability changed it by –0.2°C to +0.2°C.",
  ),

  /** A.1.7 : élévation du niveau moyen des mers. */
  ipccA1_7: ipccSpm(
    "§ A.1.7 · PDF p. 5",
    "Global mean sea level increased by 0.20 [0.15 to 0.25] m between 1901 and 2018. The average rate of sea level rise was 1.3 [0.6 to 2.1] mm yr–1 between 1901 and 1971, increasing to 1.9 [0.8 to 2.9] mm yr–1 between 1971 and 2006, and further increasing to 3.7 [3.2 to 4.2] mm yr–1 between 2006 and 2018 (high confidence).",
  ),

  /** Légende de la figure SPM.1 : les « facteurs naturels » sont l'activité solaire et volcanique. */
  ipccFigureSpm1: ipccSpm(
    "Figure SPM.1, légende · PDF p. 6",
    "the temperature response to both human and natural drivers (brown) and to only natural drivers (solar and volcanic activity, green)",
  ),

  /** A.2.1 : CO₂ au plus haut depuis au moins 2 millions d'années. */
  ipccA2_1: ipccSpm(
    "§ A.2.1 · PDF p. 8",
    "In 2019, atmospheric CO2 concentrations were higher than at any time in at least 2 million years (high confidence)",
  ),

  /* ------------------------------------------------------------------------ */
  /* NASA — FAQ « Weather vs. climate »                                       */
  /* ------------------------------------------------------------------------ */

  nasaWeatherVsClimate: {
    organization: { fr: "NASA", ar: "ناسا (NASA)" },
    title: "What's the difference between weather and climate?",
    // Page publiée en 2014, dernière mise à jour le 23 octobre 2024 (métadonnées de la page).
    year: 2024,
    section: "NASA Science · Climate Change · FAQ",
    url: "https://science.nasa.gov/climate-change/faq/whats-the-difference-between-weather-and-climate/",
    accessedAt: ACCESSED_AT,
    quote:
      "“Weather” refers to the more local changes in the climate we see around us, on short timescales from minutes to hours, to days to weeks. […] “Climate” refers to longer-term averages (which may be regional or global) and can be thought of as the weather averaged over several decades.",
  },

  /* ------------------------------------------------------------------------ */
  /* Copernicus (C3S) — communiqué du 10 janvier 2025                         */
  /* ------------------------------------------------------------------------ */

  copernicus2024Above1_5: {
    organization: {
      fr: "Copernicus (C3S)",
      ar: "خدمة كوبرنيكوس لتغير المناخ (C3S)",
    },
    title:
      "Copernicus: 2024 is the first year to exceed 1.5°C above pre-industrial level",
    year: 2025,
    // 1re phrase : rubrique « Global surface air temperature highlights » ;
    // 2e phrase : section « Unprecedented global surface air temperatures in 2024 ».
    section:
      "Communiqué du 10 janvier 2025 · « Global surface air temperature highlights » et « Unprecedented global surface air temperatures in 2024 »",
    url: "https://climate.copernicus.eu/copernicus-2024-first-year-exceed-15degc-above-pre-industrial-level",
    accessedAt: ACCESSED_AT,
    quote:
      "This is equivalent to 1.60°C above an estimate of the 1850-1900 temperature designated to be the pre-industrial level. 2024 is the first calendar year that has reached more than 1.5°C above the pre-industrial level. […] While this does not mean we have breached the limit set by the Paris Agreement — this refers to temperature anomalies averaged over at least 20 years — it underscores that global temperatures are rising beyond what modern humans have ever experienced.",
  },
} satisfies Record<string, Source>;
