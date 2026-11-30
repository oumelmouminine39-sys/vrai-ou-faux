import Link from "next/link";

import { HeaderScrollState } from "@/components/layout/header-scroll-state";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { Logo } from "@/components/layout/logo";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Container } from "@/components/shared/container";
import { getDirection, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries/types";
import { getPrimaryNavItems } from "@/lib/navigation";

type SiteHeaderProps = {
  locale: Locale;
  dictionary: Pick<Dictionary, "brand" | "navigation" | "language" | "common">;
};

/**
 * En-tête du site (Server Component).
 *
 * - Collant en haut de l'écran, fond ivoire translucide avec flou.
 * - ≥ 768 px : liens de navigation visibles + sélecteur de langue.
 * - < 768 px : sélecteur de langue toujours visible + bouton de menu (panneau).
 * Seuls le sélecteur de langue et le menu mobile sont des composants client.
 */
export function SiteHeader({ locale, dictionary }: SiteHeaderProps) {
  const { brand, navigation, language, common } = dictionary;
  const items = getPrimaryNavItems(locale, navigation);

  return (
    // Bordure inférieure transparente en haut de page ; elle apparaît dès que la
    // page défile (attribut data-scrolled posé sur <html> par HeaderScrollState).
    // Fond ivoire à 95 % : même au-dessus du pied de page vert, les textes de
    // l'en-tête gardent un contraste ≥ 4,5:1 (WCAG AA) — vérifié à l'étape 8.
    <header className="sticky top-0 z-40 border-b border-transparent bg-background/95 backdrop-blur-md transition-colors duration-(--duration-base) [[data-scrolled]_&]:border-border/70">
      <HeaderScrollState />
      <Container className="flex h-16 items-center justify-between gap-4 md:h-18">
        <Logo locale={locale} name={brand.name} />

        <div className="flex items-center gap-2 md:gap-8">
          <nav aria-label={navigation.label} className="hidden md:block">
            <ul className="flex items-center gap-8">
              {items.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="link-underline rounded-sm text-small font-medium text-foreground transition-colors duration-(--duration-fast) hover:text-primary"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <LanguageSwitcher locale={locale} labels={language} />

          <div className="md:hidden">
            <MobileNav
              items={items}
              dir={getDirection(locale)}
              labels={{
                openMenu: navigation.openMenu,
                menuTitle: navigation.menuTitle,
                navigation: navigation.label,
                close: common.close,
              }}
            />
          </div>
        </div>
      </Container>
    </header>
  );
}
