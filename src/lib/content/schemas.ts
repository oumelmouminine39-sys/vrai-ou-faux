import { z } from "zod";

/**
 * Schémas Zod du contenu éditorial (affirmations du quiz, chiffres clés, sources).
 *
 * Rôle : garantir, à chaque chargement du contenu, qu'aucune affirmation n'est
 * publiée sans source complète, que chaque texte existe dans les deux langues,
 * et que les conventions typographiques du projet sont respectées.
 *
 * Les types TypeScript sont DÉDUITS des schémas (`z.infer`) : une seule
 * définition sert à la fois à la validation et au typage.
 */

/* -------------------------------------------------------------------------- */
/* Textes bilingues                                                           */
/* -------------------------------------------------------------------------- */

const ARABIC_SCRIPT = /\p{Script=Arabic}/u;
const ANY_DECIMAL_DIGIT = /\p{Nd}/gu;
const WESTERN_DIGIT = /[0-9]/;
/** Espace ordinaire avant « ? ! : ; » ou à l'intérieur de guillemets « … ». */
const FRENCH_SPACE_BEFORE_PUNCTUATION = / [?!:;»]|« /;
/**
 * Plage « nombre-nombre » (ex. 1850-1900) avec trait d'union, tiret demi-cadratin,
 * tiret cadratin, trait d'union insécable ou signe moins. En texte arabe (RTL),
 * l'algorithme bidirectionnel Unicode affiche ces plages À L'ENVERS (« 1900-1850 »).
 */
const NUMBER_RANGE_WITH_DASH = /[0-9] *[–—‐‑−-] *[0-9]/;

/** Vrai si le texte contient des chiffres non occidentaux (ex. ١٢٣ ou ۱۲۳). */
function hasNonWesternDigits(text: string): boolean {
  return [...text.matchAll(ANY_DECIMAL_DIGIT)].some(
    ([digit]) => !WESTERN_DIGIT.test(digit),
  );
}

const frenchText = z
  .string()
  .trim()
  .min(1)
  .refine((text) => !ARABIC_SCRIPT.test(text), {
    message: "Le texte français contient des caractères arabes.",
  })
  .refine((text) => !FRENCH_SPACE_BEFORE_PUNCTUATION.test(text), {
    message:
      "Typographie française : utiliser une espace insécable (NBSP) avant « ? ! : ; » et à l'intérieur des guillemets.",
  });

const arabicText = z
  .string()
  .trim()
  .min(1)
  .refine((text) => ARABIC_SCRIPT.test(text), {
    message: "Le texte arabe ne contient aucun caractère arabe.",
  })
  .refine((text) => !hasNonWesternDigits(text), {
    message:
      "Chiffres occidentaux obligatoires (1, 2, 3) dans les deux langues — décision validée.",
  })
  .refine((text) => !NUMBER_RANGE_WITH_DASH.test(text), {
    message:
      "Plage « nombre-nombre » interdite en arabe (affichée à l'envers en RTL) : écrire « من 1850 إلى 1900 » au lieu de « 1850-1900 ».",
  });

/** Un texte disponible en français (langue par défaut) et en arabe. */
export const LocalizedTextSchema = z.object({
  fr: frenchText,
  ar: arabicText,
});

/* -------------------------------------------------------------------------- */
/* Sources                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Une source traçable (docs/homepage-design.md §12).
 * `section` + `quote` permettent à n'importe qui de retrouver la phrase exacte
 * dans le document original.
 */
export const SourceSchema = z.object({
  /** Organisme, traduit pour l'affichage (ex. « GIEC » / « IPCC »). */
  organization: LocalizedTextSchema,
  /** Titre exact du document, dans sa langue d'origine (non traduit). */
  title: z.string().trim().min(1),
  year: z.number().int().min(1950).max(2100),
  /** Emplacement précis : section, paragraphe, page… (ex. « § A.1.2 · PDF p. 5 »). */
  section: z.string().trim().min(1),
  url: z.url({ protocol: /^https$/ }),
  /** Date à laquelle la source a été consultée et vérifiée (AAAA-MM-JJ). */
  accessedAt: z.iso.date(),
  /** Extrait exact (verbatim) de la source qui appuie l'affirmation, en langue originale. */
  quote: z.string().trim().min(20),
});

/* -------------------------------------------------------------------------- */
/* Catégories                                                                 */
/* -------------------------------------------------------------------------- */

export const CATEGORY_IDS = [
  "temperatures",
  "oceans-ice",
  "energy",
  "biodiversity",
  "food-agriculture",
  "daily-life",
] as const;

export const CategoryIdSchema = z.enum(CATEGORY_IDS);

export const CategorySchema = z.object({
  id: CategoryIdSchema,
  /** Nom du thème. */
  title: LocalizedTextSchema,
  /** Présentation neutre du thème : aucune affirmation chiffrée ici. */
  description: LocalizedTextSchema,
});

/* -------------------------------------------------------------------------- */
/* Affirmations du quiz                                                       */
/* -------------------------------------------------------------------------- */

/** Identifiant lisible et stable (ex. « cold-winter-disproves-warming »). */
const SlugSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Identifiant attendu en kebab-case.");

/**
 * État de vérification d'une affirmation :
 * - `verified`     : chaque élément factuel a été retrouvé dans la source citée ;
 * - `needs-review` : doute ou vérification incomplète → ne doit PAS être publiée.
 */
export const ReviewStatusSchema = z.enum(["verified", "needs-review"]);

export const StatementSchema = z.object({
  id: SlugSchema,
  categoryId: CategoryIdSchema,
  /** L'affirmation présentée au joueur. */
  statement: LocalizedTextSchema,
  /** Bonne réponse : `true` = « Vrai », `false` = « Faux ». */
  isTrue: z.boolean(),
  /** Explication affichée après la réponse. */
  explanation: LocalizedTextSchema,
  /** Au moins une source complète par affirmation. */
  sources: z.array(SourceSchema).min(1),
  review: z.object({
    status: ReviewStatusSchema,
    /** Note interne (non affichée) : comment la vérification a été faite. */
    note: z.string().trim().min(1),
  }),
});

/* -------------------------------------------------------------------------- */
/* Chiffres clés (section Mission)                                            */
/* -------------------------------------------------------------------------- */

export const KeyStatSchema = z.object({
  id: SlugSchema,
  /** Valeur numérique brute ; le formatage dépend de la langue (src/lib/format.ts). */
  value: z.number(),
  /** Afficher le signe « + » devant la valeur (ex. +1,09 °C). */
  showSign: z.boolean(),
  /** Unité affichée après la valeur (ex. « °C », « cm », « ppm »). */
  unit: LocalizedTextSchema,
  /** Phrase qui explique le chiffre. */
  label: LocalizedTextSchema,
  sources: z.array(SourceSchema).min(1),
});

/* -------------------------------------------------------------------------- */
/* Organismes de référence (pied de page)                                     */
/* -------------------------------------------------------------------------- */

export const OrganizationSchema = z.object({
  id: SlugSchema,
  name: LocalizedTextSchema,
  url: z.url({ protocol: /^https$/ }),
});

/* -------------------------------------------------------------------------- */
/* Ensemble du contenu + vérifications croisées                               */
/* -------------------------------------------------------------------------- */

function findDuplicates(ids: readonly string[]): string[] {
  return ids.filter((id, index) => ids.indexOf(id) !== index);
}

export const ContentSchema = z
  .object({
    categories: z.array(CategorySchema).length(CATEGORY_IDS.length),
    statements: z.array(StatementSchema).min(1),
    keyStats: z.array(KeyStatSchema),
    organizations: z.array(OrganizationSchema).min(1),
    /** Affirmation montrée en exemple dans le hero de l'accueil. */
    heroStatementId: SlugSchema,
  })
  .superRefine((content, ctx) => {
    const groups = {
      categories: content.categories.map((c) => c.id),
      statements: content.statements.map((s) => s.id),
      keyStats: content.keyStats.map((k) => k.id),
      organizations: content.organizations.map((o) => o.id),
    };
    for (const [path, ids] of Object.entries(groups)) {
      for (const duplicate of findDuplicates(ids)) {
        ctx.addIssue({
          code: "custom",
          path: [path],
          message: `Identifiant en double : « ${duplicate} ».`,
        });
      }
    }

    const hero = content.statements.find(
      (s) => s.id === content.heroStatementId,
    );
    if (!hero) {
      ctx.addIssue({
        code: "custom",
        path: ["heroStatementId"],
        message: `Affirmation du hero introuvable : « ${content.heroStatementId} ».`,
      });
    } else if (hero.review.status !== "verified") {
      ctx.addIssue({
        code: "custom",
        path: ["heroStatementId"],
        message: "L'affirmation du hero doit être vérifiée.",
      });
    }
  });

/* -------------------------------------------------------------------------- */
/* Types déduits                                                              */
/* -------------------------------------------------------------------------- */

export type LocalizedText = z.infer<typeof LocalizedTextSchema>;
export type Source = z.infer<typeof SourceSchema>;
export type CategoryId = z.infer<typeof CategoryIdSchema>;
export type Category = z.infer<typeof CategorySchema>;
export type ReviewStatus = z.infer<typeof ReviewStatusSchema>;
export type Statement = z.infer<typeof StatementSchema>;
export type KeyStat = z.infer<typeof KeyStatSchema>;
export type Organization = z.infer<typeof OrganizationSchema>;
export type Content = z.infer<typeof ContentSchema>;
