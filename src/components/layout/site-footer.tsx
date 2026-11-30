import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { Logo } from "@/components/layout/logo";
import { Container } from "@/components/shared/container";
import { allOrganizations } from "@/lib/content";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries/types";
import { getPrimaryNavItems } from "@/lib/navigation";

type SiteFooterProps = {
  locale: Locale;
  dictionary: Pick<
    Dictionary,
    "brand" | "navigation" | "language" | "footer" | "common"
  >;
};

/** Organismes affichés dans le pied de page (liste validée à l'étape 6). */
const FOOTER_SOURCE_IDS = ["ipcc", "nasa-climate", "copernicus-c3s", "ademe"];

/** Titre de colonne : style « sur-titre », sans majuscules ni interlettrage en arabe. */
const columnTitleClass =
  "font-sans text-eyebrow font-medium tracking-[0.12em] text-primary-foreground/70 uppercase rtl:tracking-normal rtl:normal-case";

/** Lien sur fond vert : contour de focus ivoire, visible sur le fond sombre. */
const footerLinkClass =
  "rounded-sm text-primary-foreground/80 underline-offset-4 transition-colors duration-(--duration-fast) hover:text-primary-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground";

/**
 * Libellé de lien externe : le dernier mot reste collé à la flèche, pour que
 * celle-ci ne se retrouve jamais seule sur une ligne quand un long nom
 * (ex. le nom arabe du GIEC) passe à la ligne.
 */
function ExternalLinkLabel({ text }: { text: string }) {
  const words = text.split(" ");
  const lastWord = words.pop();

  return (
    <bdi>
      {words.length > 0 ? `${words.join(" ")} ` : null}
      <span className="whitespace-nowrap">
        {lastWord}
        <ArrowUpRight
          aria-hidden="true"
          className="ms-1 inline-block size-3.5 align-[-0.125em] rtl:-scale-x-100"
        />
      </span>
    </bdi>
  );
}

/**
 * Pied de page (Server Component) : présentation, navigation, sources
 * scientifiques (liens externes) et mentions, sur fond vert forêt.
 */
export function SiteFooter({ locale, dictionary }: SiteFooterProps) {
  const { brand, navigation, language, footer, common } = dictionary;
  const navItems = [
    { href: `/${locale}`, label: navigation.home },
    ...getPrimaryNavItems(locale, navigation),
  ];
  const organizations = allOrganizations.filter((organization) =>
    FOOTER_SOURCE_IDS.includes(organization.id),
  );
  const year = new Date().getFullYear();

  return (
    <footer className="bg-primary text-primary-foreground">
      <Container className="grid gap-stack-lg py-stack-lg md:grid-cols-[1.4fr_1fr_1.2fr] md:py-section">
        <div className="flex max-w-sm flex-col gap-stack-sm">
          <Logo locale={locale} name={brand.name} tone="light" />
          <p className="text-small text-primary-foreground/75">
            {footer.description}
          </p>
        </div>

        <nav aria-labelledby="footer-navigation-title">
          <h2
            id="footer-navigation-title"
            className={columnTitleClass}
          >
            {footer.navigationTitle}
          </h2>
          <ul className="mt-stack-sm flex flex-col gap-2">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={footerLinkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2
            id="footer-sources-title"
            className={columnTitleClass}
          >
            {footer.sourcesTitle}
          </h2>
          <ul
            aria-labelledby="footer-sources-title"
            className="mt-stack-sm flex flex-col gap-2"
          >
            {organizations.map((organization) => (
              <li key={organization.id}>
                <a
                  href={organization.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={footerLinkClass}
                >
                  <ExternalLinkLabel text={organization.name[locale]} />
                  <span className="sr-only"> {common.opensInNewTab}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Container>

      <div className="border-t border-primary-foreground/15">
        <Container className="flex flex-col-reverse items-start gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-small text-primary-foreground/70">
            © {year} {brand.name} · {footer.educationalProject}
          </p>
          <LanguageSwitcher
            locale={locale}
            labels={language}
            tone="light"
            landmark={false}
          />
        </Container>
      </div>
    </footer>
  );
}
