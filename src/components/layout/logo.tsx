import Link from "next/link";

import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

type LogoProps = {
  locale: Locale;
  /** Nom du site traduit (dictionnaire `brand.name`). */
  name: string;
  /** `dark` : sur fond clair (en-tête) ; `light` : sur fond vert (pied de page). */
  tone?: "dark" | "light";
  className?: string;
};

/**
 * Logo : pictogramme « feuille coupée en deux » (une moitié pleine, une moitié
 * au trait — la nature, et le vrai / faux) suivi du nom du site.
 * Un logo ne se retourne pas en arabe : le pictogramme garde son orientation.
 */
export function Logo({ locale, name, tone = "dark", className }: LogoProps) {
  return (
    <Link
      href={`/${locale}`}
      className={cn(
        "inline-flex items-center gap-2.5 rounded-md font-heading text-lg font-medium",
        tone === "dark" ? "text-primary" : "text-primary-foreground",
        className,
      )}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-7 shrink-0"
        fill="none"
      >
        {/* Moitié pleine de la feuille */}
        <path d="M12 2.5C7 6.5 5.5 12 6.5 16.5 7.3 19.6 9.4 21.3 12 21.5Z" fill="currentColor" />
        {/* Moitié au trait */}
        <path
          d="M12 2.5C17 6.5 18.5 12 17.5 16.5 16.7 19.6 14.6 21.3 12 21.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Nervure dorée */}
        <path d="M12 6v15.5" stroke="var(--highlight)" strokeWidth="1.25" strokeLinecap="round" />
      </svg>
      <span>{name}</span>
    </Link>
  );
}
