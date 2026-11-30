import "server-only";

import { parseSupabaseEnv, type SupabaseEnv } from "./env-schema";

export { SupabaseEnvError, type SupabaseEnv } from "./env-schema";

/**
 * Configuration Supabase du site, lue depuis `.env.local`.
 *
 * - `import "server-only"` : le build échoue si ce fichier est importé dans
 *   un Client Component. La clé ne peut donc pas partir dans le JavaScript
 *   envoyé au navigateur.
 * - Les variables n'ont pas le préfixe `NEXT_PUBLIC_` : Next.js ne les
 *   transmet jamais au navigateur.
 * - Validation au premier appel, puis mise en cache : les pages qui
 *   n'utilisent pas Supabase (l'accueil) fonctionnent même sans ces variables.
 *
 * Seule la clé publique (publishable, ou ancienne clé anon) est acceptée ;
 * une clé secrète ou `service_role` est refusée (voir `env-schema.ts`).
 */
let cached: SupabaseEnv | undefined;

export function getSupabaseEnv(): SupabaseEnv {
  cached ??= parseSupabaseEnv({
    SUPABASE_URL: process.env.SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY: process.env.SUPABASE_PUBLISHABLE_KEY,
  });
  return cached;
}
