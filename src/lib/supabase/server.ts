import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { getSupabaseEnv } from "./env";

/**
 * Client Supabase côté serveur, en lecture seule.
 *
 * - `import "server-only"` : utilisable uniquement dans les Server
 *   Components, Server Actions et fichiers serveur. Le navigateur ne
 *   contacte jamais Supabase directement et ne reçoit ni l'adresse ni la clé.
 * - Clé publique (publishable / anon) validée par `env.ts` : les droits sont
 *   ceux des politiques RLS de lecture publique. Aucune clé secrète.
 * - Pas d'authentification dans l'application : aucune session n'est
 *   enregistrée, rafraîchie ni lue dans l'URL.
 * - Créé au premier appel, puis réutilisé (une seule instance par serveur).
 */
let client: SupabaseClient | undefined;

export function getSupabaseServerClient(): SupabaseClient {
  if (!client) {
    const { url, publishableKey } = getSupabaseEnv();
    client = createClient(url, publishableKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
  }
  return client;
}
