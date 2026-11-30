import { z } from "zod";

/**
 * Validation des variables d'environnement Supabase (logique pure).
 *
 * Ce fichier ne lit PAS `process.env` : il reçoit les valeurs en paramètre,
 * ce qui permet de le tester. Le site passe toujours par `./env.ts`, protégé
 * par `server-only`.
 *
 * Règle de sécurité : les messages d'erreur citent le NOM de la variable et
 * le problème, jamais sa valeur.
 */

/** Variables lues, avec leur nom exact dans `.env.local`. */
export type SupabaseEnvInput = {
  SUPABASE_URL: string | undefined;
  SUPABASE_PUBLISHABLE_KEY: string | undefined;
};

/** Configuration validée, prête pour le client Supabase. */
export type SupabaseEnv = {
  /** Adresse du projet, réduite à son origine : https://<identifiant>.supabase.co */
  readonly url: string;
  /** Clé publique (publishable, ou ancienne clé anon). */
  readonly publishableKey: string;
};

/** Erreur de configuration : ne contient que des noms de variables et des explications. */
export class SupabaseEnvError extends Error {
  readonly problems: readonly string[];

  constructor(problems: string[]) {
    super(`Configuration Supabase invalide :\n- ${problems.join("\n- ")}`);
    this.name = "SupabaseEnvError";
    this.problems = problems;
  }
}

const missing = (name: keyof SupabaseEnvInput) =>
  `${name} est manquante ou vide : ajoutez-la dans le fichier .env.local, puis redémarrez le serveur.`;

// ── SUPABASE_URL ──────────────────────────────────────────────────────────

const URL_FORMAT =
  "SUPABASE_URL doit être l'adresse du projet Supabase, de la forme https://<identifiant>.supabase.co (Project Settings → API).";

const SUPABASE_HOST = /^[a-z0-9]+\.supabase\.co$/;

/** Lit l'adresse sans jamais laisser passer l'erreur native (qui contient la valeur). */
function tryParseUrl(value: string): URL | null {
  try {
    return new URL(value);
  } catch {
    return null;
  }
}

// Les contrôles s'enchaînent dans un ordre fixe et s'arrêtent au premier
// problème : un seul message clair par variable.
const UrlSchema = z.string({ error: missing("SUPABASE_URL") }).transform((raw, ctx) => {
  const fail = (message: string) => {
    ctx.addIssue({ code: "custom", message });
    return z.NEVER;
  };

  const value = raw.trim();
  if (!value) return fail(missing("SUPABASE_URL"));

  const url = tryParseUrl(value);
  if (!url || url.protocol !== "https:" || !SUPABASE_HOST.test(url.hostname)) return fail(URL_FORMAT);

  if (url.pathname !== "/" || url.search || url.hash || url.port || url.username || url.password) {
    return fail(
      "SUPABASE_URL doit contenir uniquement l'adresse du projet, sans chemin (ex. /rest/v1), port, paramètres ni identifiants.",
    );
  }

  return url.origin;
});

// ── SUPABASE_PUBLISHABLE_KEY ──────────────────────────────────────────────

const PUBLISHABLE_KEY = /^sb_publishable_[A-Za-z0-9_-]{10,}$/;
const JWT = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;

const SECRET_KEY_DETECTED =
  "SUPABASE_PUBLISHABLE_KEY contient une clé SECRÈTE, qui donne un accès complet à la base. " +
  "Ne l'utilisez jamais dans ce projet : remplacez-la par la clé « publishable » (sb_publishable_…) " +
  "et, si elle a pu être partagée, régénérez-la dans le tableau de bord Supabase.";

/** Rôle inscrit dans une ancienne clé JWT de Supabase (`anon`, `service_role`…), ou null. */
function legacyJwtRole(token: string): string | null {
  try {
    const payload = token.split(".")[1] ?? "";
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const json: unknown = JSON.parse(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")));
    return typeof json === "object" && json !== null && "role" in json && typeof json.role === "string"
      ? json.role
      : null;
  } catch {
    return null;
  }
}

const PublishableKeySchema = z
  .string({ error: missing("SUPABASE_PUBLISHABLE_KEY") })
  .transform((raw, ctx) => {
    const fail = (message: string) => {
      ctx.addIssue({ code: "custom", message });
      return z.NEVER;
    };

    const key = raw.trim();
    if (!key) return fail(missing("SUPABASE_PUBLISHABLE_KEY"));
    if (key.startsWith("sb_secret_")) return fail(SECRET_KEY_DETECTED);
    if (PUBLISHABLE_KEY.test(key)) return key;

    if (JWT.test(key)) {
      const role = legacyJwtRole(key);
      if (role === "anon") return key;
      if (role === "service_role") return fail(SECRET_KEY_DETECTED);
      return fail(
        "SUPABASE_PUBLISHABLE_KEY ressemble à une ancienne clé JWT, mais ce n'est pas la clé « anon » attendue.",
      );
    }

    return fail(
      "SUPABASE_PUBLISHABLE_KEY n'a pas un format reconnu : attendu une clé « publishable » (sb_publishable_…) " +
        "ou l'ancienne clé « anon » (Project Settings → API).",
    );
  });

// ── Validation complète ───────────────────────────────────────────────────

const SupabaseEnvSchema = z.object({
  SUPABASE_URL: UrlSchema,
  SUPABASE_PUBLISHABLE_KEY: PublishableKeySchema,
});

/**
 * Valide les deux variables et renvoie la configuration.
 * @throws {SupabaseEnvError} avec la liste des problèmes (sans aucune valeur).
 */
export function parseSupabaseEnv(input: SupabaseEnvInput): SupabaseEnv {
  // Seules les deux variables attendues sont transmises à Zod.
  const result = SupabaseEnvSchema.safeParse({
    SUPABASE_URL: input.SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY: input.SUPABASE_PUBLISHABLE_KEY,
  });

  if (!result.success) {
    throw new SupabaseEnvError(result.error.issues.map((issue) => issue.message));
  }

  return Object.freeze({
    url: result.data.SUPABASE_URL,
    publishableKey: result.data.SUPABASE_PUBLISHABLE_KEY,
  });
}
