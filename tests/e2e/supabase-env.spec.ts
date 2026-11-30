import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { loadEnvConfig } from "@next/env";
import { expect, test } from "@playwright/test";

import { parseSupabaseEnv, SupabaseEnvError, type SupabaseEnvInput } from "../../src/lib/supabase/env-schema";

import { isDesktop } from "./helpers";

/**
 * Validation des variables d'environnement Supabase (sans navigateur).
 *
 * Toutes les valeurs ci-dessous sont FICTIVES. On vérifie aussi qu'aucun
 * message d'erreur ne recopie la valeur fautive.
 */
test.beforeEach(({}, testInfo) => {
  test.skip(!isDesktop(testInfo), "Indépendant de la taille d'écran");
});

const VALID_URL = "https://abcdefghijklmnopqrst.supabase.co";
const VALID_PUBLISHABLE = "sb_publishable_FAKEfakeFAKEfake_1234567890";

/** Fabrique une fausse clé JWT au format des anciennes clés Supabase. */
function fakeJwt(payload: object): string {
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  return `${encode({ alg: "HS256", typ: "JWT" })}.${encode(payload)}.ZmFrZS1zaWduYXR1cmU`;
}

function errorFor(input: Partial<SupabaseEnvInput>): SupabaseEnvError {
  try {
    parseSupabaseEnv({ SUPABASE_URL: VALID_URL, SUPABASE_PUBLISHABLE_KEY: VALID_PUBLISHABLE, ...input });
  } catch (error) {
    if (error instanceof SupabaseEnvError) return error;
    throw error;
  }
  throw new Error("Une erreur de configuration était attendue.");
}

test.describe("Supabase — valeurs acceptées", () => {
  test("clé publishable et adresse du projet", () => {
    const env = parseSupabaseEnv({ SUPABASE_URL: VALID_URL, SUPABASE_PUBLISHABLE_KEY: VALID_PUBLISHABLE });
    expect(env).toEqual({ url: VALID_URL, publishableKey: VALID_PUBLISHABLE });
    expect(Object.isFrozen(env)).toBe(true);
  });

  test("ancienne clé anon (JWT)", () => {
    const anon = fakeJwt({ iss: "supabase", role: "anon" });
    expect(parseSupabaseEnv({ SUPABASE_URL: VALID_URL, SUPABASE_PUBLISHABLE_KEY: anon }).publishableKey).toBe(anon);
  });

  test("espaces autour des valeurs et barre oblique finale tolérés", () => {
    const env = parseSupabaseEnv({ SUPABASE_URL: `  ${VALID_URL}/ `, SUPABASE_PUBLISHABLE_KEY: ` ${VALID_PUBLISHABLE} ` });
    expect(env).toEqual({ url: VALID_URL, publishableKey: VALID_PUBLISHABLE });
  });
});

test.describe("Supabase — valeurs manquantes", () => {
  for (const name of ["SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY"] as const) {
    for (const [label, value] of [["absente", undefined], ["vide", ""], ["que des espaces", "   "]] as const) {
      test(`${name} ${label}`, () => {
        const error = errorFor({ [name]: value });
        expect(error.problems).toHaveLength(1);
        expect(error.problems[0]).toContain(name);
        expect(error.problems[0]).toContain("manquante ou vide");
      });
    }
  }

  test("les deux variables absentes : deux problèmes signalés", () => {
    const error = errorFor({ SUPABASE_URL: undefined, SUPABASE_PUBLISHABLE_KEY: undefined });
    expect(error.problems).toHaveLength(2);
    expect(error.message).toContain("SUPABASE_URL");
    expect(error.message).toContain("SUPABASE_PUBLISHABLE_KEY");
  });
});

test.describe("Supabase — valeurs invalides", () => {
  const invalidUrls = [
    "pas-une-url",
    "http://abcdefghijklmnopqrst.supabase.co", // pas https
    "https://exemple.com", // pas un projet Supabase
    "https://abcdefghijklmnopqrst.supabase.co.attaquant.com",
    "https://abcdefghijklmnopqrst.supabase.co/rest/v1", // chemin en trop
    "https://abcdefghijklmnopqrst.supabase.co?x=1",
    "https://abcdefghijklmnopqrst.supabase.co:8443",
    "https://utilisateur:motdepasse@abcdefghijklmnopqrst.supabase.co",
  ];
  for (const url of invalidUrls) {
    test(`SUPABASE_URL refusée : ${url}`, () => {
      const error = errorFor({ SUPABASE_URL: url });
      expect(error.problems).toHaveLength(1);
      expect(error.problems[0]).toMatch(/^SUPABASE_URL /);
    });
  }

  const secretKeys = {
    "clé secrète (sb_secret_)": "sb_secret_FAKEfakeFAKEfake_1234567890",
    "ancienne clé service_role (JWT)": fakeJwt({ iss: "supabase", role: "service_role" }),
  };
  for (const [label, key] of Object.entries(secretKeys)) {
    test(`clé dangereuse refusée : ${label}`, () => {
      const error = errorFor({ SUPABASE_PUBLISHABLE_KEY: key });
      expect(error.problems).toHaveLength(1);
      expect(error.problems[0]).toContain("clé SECRÈTE");
    });
  }

  const unknownKeys = {
    "texte quelconque": "ma-cle",
    "préfixe publishable trop court": "sb_publishable_123",
    "JWT sans rôle anon": fakeJwt({ iss: "supabase", role: "authenticated" }),
    "JWT illisible": "aaaa.bbbb.cccc",
  };
  for (const [label, key] of Object.entries(unknownKeys)) {
    test(`SUPABASE_PUBLISHABLE_KEY refusée : ${label}`, () => {
      const error = errorFor({ SUPABASE_PUBLISHABLE_KEY: key });
      expect(error.problems).toHaveLength(1);
      expect(error.problems[0]).toMatch(/^SUPABASE_PUBLISHABLE_KEY /);
    });
  }
});

test.describe("Supabase — confidentialité", () => {
  test("aucun message d'erreur ne contient la valeur fautive", () => {
    const leakedValues = [
      "https://valeur-a-ne-pas-afficher.example",
      "sb_secret_VALEURaNEPASafficher_123456",
      "valeur-a-ne-pas-afficher",
      fakeJwt({ role: "service_role", marker: "VALEURaNEPASafficher" }),
    ];
    for (const value of leakedValues) {
      for (const name of ["SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY"] as const) {
        const { message, problems } = errorFor({ [name]: value });
        for (const text of [message, ...problems]) {
          expect(text).not.toContain(value);
          expect(text).not.toContain("VALEURaNEPASafficher");
          expect(text).not.toContain("valeur-a-ne-pas-afficher");
        }
      }
    }
  });

  test("env.ts est protégé par server-only et n'utilise pas NEXT_PUBLIC_", () => {
    const source = readFileSync(path.join(process.cwd(), "src", "lib", "supabase", "env.ts"), "utf8");
    expect(source.trimStart().startsWith('import "server-only";')).toBe(true);
    expect(source).not.toMatch(/process\.env\.NEXT_PUBLIC_/);
  });
});

test("le fichier .env.local de la machine est valide (sans afficher les valeurs)", () => {
  test.skip(!existsSync(path.join(process.cwd(), ".env.local")), "Pas de .env.local sur cette machine");
  loadEnvConfig(process.cwd(), false, { info: () => {}, error: () => {} });
  // En cas d'échec, seul le message de SupabaseEnvError (sans valeurs) est affiché.
  expect(() =>
    parseSupabaseEnv({
      SUPABASE_URL: process.env.SUPABASE_URL,
      SUPABASE_PUBLISHABLE_KEY: process.env.SUPABASE_PUBLISHABLE_KEY,
    }),
  ).not.toThrow();
});
