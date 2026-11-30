"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { locales, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries/types";
import { cn } from "@/lib/utils";

type LanguageSwitcherProps = {
  locale: Locale;
  labels: Dictionary["language"];
  /** `dark` : sur fond clair (en-tête) ; `light` : sur fond vert (pied de page). */
  tone?: "dark" | "light";
  /**
   * `true` (défaut) : rendu comme repère de navigation `<nav>`.
   * `false` : simple groupe nommé — pour le 2e sélecteur de la page (pied de
   * page), afin que deux repères ne portent pas le même nom (règle axe
   * « landmark-unique »).
   */
  landmark?: boolean;
  className?: string;
};

/** Remplace la langue en tête du chemin : /fr/quiz → /ar/quiz. */
function switchLocaleInPath(pathname: string, target: Locale): string {
  const segments = pathname.split("/");
  segments[1] = target;
  return segments.join("/") || `/${target}`;
}

/**
 * Sélecteur FR | AR.
 *
 * Composant client : il a besoin du chemin courant (`usePathname`) pour
 * conserver la page en changeant de langue. Chaque lien annonce sa langue
 * (`lang`, `hrefLang`) ; la langue active porte `aria-current`.
 * Nom accessible : « FR (Français) » — il contient le texte visible « FR ».
 */
export function LanguageSwitcher({
  locale,
  labels,
  tone = "dark",
  landmark = true,
  className,
}: LanguageSwitcherProps) {
  const pathname = usePathname() ?? `/${locale}`;
  const options: Record<Locale, { short: string; name: string }> = {
    fr: { short: labels.frShort, name: labels.frName },
    ar: { short: labels.arShort, name: labels.arName },
  };

  const Wrapper = landmark ? "nav" : "div";

  return (
    <Wrapper
      aria-label={labels.label}
      role={landmark ? undefined : "group"}
      className={className}
    >
      <ul
        className={cn(
          "flex items-center gap-1 rounded-full border p-1",
          tone === "dark" ? "border-border" : "border-primary-foreground/25",
        )}
      >
        {locales.map((target) => {
          const active = target === locale;
          return (
            <li key={target}>
              <Link
                href={switchLocaleInPath(pathname, target)}
                hrefLang={target}
                lang={target}
                aria-current={active ? "true" : undefined}
                prefetch={false}
                className={cn(
                  "flex min-h-8 min-w-10 items-center justify-center rounded-full px-2.5 text-small font-medium transition-colors duration-(--duration-fast)",
                  tone === "dark"
                    ? active
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-primary"
                    : active
                      ? "bg-primary-foreground text-primary"
                      : "text-primary-foreground/75 hover:bg-primary-foreground/10 hover:text-primary-foreground",
                )}
              >
                {options[target].short}
                <span className="sr-only"> ({options[target].name})</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Wrapper>
  );
}
