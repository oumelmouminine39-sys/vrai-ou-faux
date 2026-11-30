import { NextResponse, type NextRequest } from "next/server";

import { defaultLocale, locales } from "@/lib/i18n/config";

/**
 * Proxy (anciennement « middleware » avant Next.js 16).
 *
 * Il s'exécute avant chaque requête correspondant au `matcher` ci-dessous.
 * Si l'URL ne commence pas par une langue supportée (/fr ou /ar),
 * il redirige vers la même URL préfixée par la langue par défaut :
 *   /          → /fr
 *   /quiz      → /fr/quiz
 * Les paramètres de requête (?x=y) sont conservés.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const hasLocale = locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );

  if (hasLocale) return;

  const url = request.nextUrl.clone();
  url.pathname = `/${defaultLocale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Ignore les fichiers internes de Next.js (_next), les routes d'API
  // et tout fichier avec une extension (favicon.ico, images de /public…).
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
