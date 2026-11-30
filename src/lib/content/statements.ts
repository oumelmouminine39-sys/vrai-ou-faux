import type { Statement } from "./schemas";
import { sources } from "./sources";
import { MINUS, NBSP } from "./typography";

/**
 * Jeu initial de 5 affirmations du quiz.
 *
 * Règles de rédaction :
 * - chaque élément factuel de l'affirmation ET de l'explication doit se
 *   retrouver dans la citation (`quote`) d'au moins une source listée ;
 * - les chiffres repris sont ceux de la source, sans arrondi abusif ;
 * - en arabe, les signes « + » et « − » sont écrits en toutes lettres pour
 *   éviter les inversions d'affichage en écriture de droite à gauche (RTL).
 */
export const statements: Statement[] = [
  {
    id: "human-influence-warming",
    categoryId: "temperatures",
    statement: {
      fr: "Les activités humaines ont réchauffé l'atmosphère, les océans et les terres.",
      ar: "أدّت الأنشطة البشرية إلى احترار الغلاف الجوي والمحيطات واليابسة.",
    },
    isTrue: true,
    explanation: {
      fr: `C'est la conclusion du GIEC dans son rapport de 2021${NBSP}: il est «${NBSP}sans équivoque${NBSP}» que l'influence humaine a réchauffé l'atmosphère, l'océan et les terres.`,
      ar: "هذا ما خلصت إليه الهيئة الحكومية الدولية المعنية بتغير المناخ في تقريرها لعام 2021: من المؤكد بلا لبس أن التأثير البشري أدّى إلى احترار الغلاف الجوي والمحيطات واليابسة.",
    },
    sources: [sources.ipccA1],
    review: {
      status: "verified",
      note: "Énoncé principal A.1 du résumé du GIEC, repris presque mot pour mot.",
    },
  },
  {
    id: "cold-winter-disproves-warming",
    categoryId: "temperatures",
    statement: {
      fr: "Un hiver très froid prouve que le réchauffement climatique n'existe pas.",
      ar: "يُثبت شتاءٌ شديد البرودة أن الاحترار المناخي غير موجود.",
    },
    isTrue: false,
    explanation: {
      fr: "Un hiver froid relève de la météo, qui décrit des variations sur quelques heures à quelques semaines. Le climat correspond à la météo moyennée sur plusieurs décennies. Or, selon le GIEC, chacune des quatre dernières décennies a été plus chaude que toutes celles qui l'ont précédée depuis 1850.",
      ar: "الشتاء البارد ظاهرة تتعلق بالطقس، والطقس يصف تغيّرات تمتد من ساعات إلى أسابيع. أما المناخ فهو متوسط الطقس على مدى عدة عقود. وبحسب الهيئة الحكومية الدولية المعنية بتغير المناخ، كان كل عقد من العقود الأربعة الأخيرة أكثر حرارة من جميع العقود التي سبقته منذ عام 1850.",
    },
    sources: [sources.nasaWeatherVsClimate, sources.ipccA1_2],
    review: {
      status: "verified",
      note: "INFÉRENCE, PAS UNE CITATION DIRECTE. La conclusion « un hiver froid ne prouve pas l'absence de réchauffement » est déduite de deux sources : (1) les définitions de la NASA (météo = de quelques minutes à quelques semaines ; climat = météo moyennée sur plusieurs décennies) et (2) le constat du GIEC (§ A.1.2) selon lequel chacune des quatre dernières décennies a été plus chaude que toutes les précédentes depuis 1850. Chaque phrase de l'explication est directement appuyée par ces sources, mais aucune des deux ne mentionne explicitement un « hiver froid ».",
    },
  },
  {
    id: "sea-level-rise-since-1901",
    categoryId: "oceans-ice",
    statement: {
      fr: `Le niveau moyen des mers s'est élevé d'environ 20${NBSP}cm entre 1901 et 2018.`,
      ar: "ارتفع متوسط مستوى سطح البحر بنحو 20 سنتيمترًا بين عامَي 1901 و2018.",
    },
    isTrue: true,
    explanation: {
      fr: `Selon le GIEC, le niveau moyen des mers a augmenté de 0,20${NBSP}m (fourchette de 0,15 à 0,25${NBSP}m) entre 1901 et 2018. Et la hausse s'est accélérée${NBSP}: environ 1,3${NBSP}mm par an entre 1901 et 1971, contre 3,7${NBSP}mm par an entre 2006 et 2018.`,
      ar: "بحسب الهيئة الحكومية الدولية المعنية بتغير المناخ، ارتفع متوسط مستوى سطح البحر بمقدار 0.20 متر (بين 0.15 و0.25 متر) بين عامَي 1901 و2018. وقد تسارع هذا الارتفاع: نحو 1.3 مليمتر سنويًا بين 1901 و1971، مقابل 3.7 مليمتر سنويًا بين 2006 و2018.",
    },
    sources: [sources.ipccA1_7],
    review: {
      status: "verified",
      note: "GIEC A.1.7 : 0,20 m [0,15 à 0,25] ; taux 1,3 mm/an (1901-1971) et 3,7 mm/an (2006-2018). « 20 cm » = conversion de 0,20 m.",
    },
  },
  {
    id: "warming-mostly-natural-causes",
    categoryId: "temperatures",
    statement: {
      fr: "Le réchauffement observé depuis l'ère préindustrielle s'explique surtout par des causes naturelles, comme l'activité du Soleil.",
      ar: "يُعزى الاحترار المُلاحَظ منذ ما قبل الثورة الصناعية أساسًا إلى أسباب طبيعية، مثل نشاط الشمس.",
    },
    isTrue: false,
    explanation: {
      fr: `Le GIEC estime que les activités humaines expliquent environ 1,07${NBSP}°C de réchauffement entre 1850-1900 et 2010-2019. Sur la même période, les facteurs naturels (activité solaire et volcanique) n'ont fait varier la température mondiale que de ${MINUS}0,1 à +0,1${NBSP}°C.`,
      ar: "تُقدّر الهيئة الحكومية الدولية المعنية بتغير المناخ أن الأنشطة البشرية مسؤولة عن نحو 1.07 درجة مئوية من الاحترار بين الفترة الممتدة من 1850 إلى 1900 والفترة الممتدة من 2010 إلى 2019. وخلال الفترة نفسها، لم تُغيّر العوامل الطبيعية (النشاط الشمسي والبركاني) درجة الحرارة العالمية إلا بمقدار يتراوح بين سالب 0.1 وموجب 0.1 درجة مئوية.",
    },
    sources: [sources.ipccA1_3, sources.ipccFigureSpm1],
    review: {
      status: "verified",
      note: "GIEC A.1.3 (meilleure estimation humaine 1,07 °C ; facteurs naturels –0,1 à +0,1 °C) + légende de la figure SPM.1 qui définit les facteurs naturels comme « solar and volcanic activity ».",
    },
  },
  {
    id: "single-year-above-1-5-breaches-paris",
    categoryId: "temperatures",
    statement: {
      fr: `Une seule année au-dessus de 1,5${NBSP}°C suffit pour dire que la limite de l'Accord de Paris est franchie.`,
      ar: "يكفي أن تتجاوز سنة واحدة عتبة 1.5 درجة مئوية للقول إن الحدّ الذي وضعه اتفاق باريس قد تم تجاوزه.",
    },
    isTrue: false,
    explanation: {
      fr: `En 2024, la température moyenne mondiale a dépassé de 1,60${NBSP}°C le niveau préindustriel, une première pour une année civile selon Copernicus. Mais la limite de l'Accord de Paris porte sur des moyennes calculées sur au moins 20${NBSP}ans${NBSP}: une seule année ne suffit donc pas à la franchir.`,
      ar: "في عام 2024، تجاوز متوسط درجة الحرارة العالمية مستوى ما قبل الثورة الصناعية بمقدار 1.60 درجة مئوية، وهي المرة الأولى لسنة تقويمية كاملة بحسب كوبرنيكوس. لكن حدّ اتفاق باريس يتعلق بمتوسطات محسوبة على مدى 20 عامًا على الأقل، لذلك لا تكفي سنة واحدة لتجاوزه.",
    },
    sources: [sources.copernicus2024Above1_5],
    review: {
      status: "verified",
      note: "Copernicus, communiqué du 10/01/2025 : 1,60 °C, première année civile > 1,5 °C, et « does not mean we have breached the limit set by the Paris Agreement — this refers to temperature anomalies averaged over at least 20 years ».",
    },
  },
];

/** Affirmation présentée en exemple dans le hero de la page d'accueil (§3.3). */
export const heroStatementId = "cold-winter-disproves-warming";
