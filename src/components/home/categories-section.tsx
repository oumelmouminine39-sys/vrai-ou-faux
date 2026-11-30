import { CategoryCard } from "@/components/home/category-card";
import { Reveal } from "@/components/shared/reveal";
import { Section } from "@/components/shared/section";
import { SectionHeading } from "@/components/shared/section-heading";
import type { Category } from "@/lib/content";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries/types";
import { SECTION_IDS } from "@/lib/navigation";

type CategoriesSectionProps = {
  locale: Locale;
  labels: Dictionary["home"]["categories"];
  categories: Category[];
};

const TITLE_ID = "categories-title";

/** Section « Catégories » : les 6 thèmes validés, en grille 3 → 2 → 1 colonnes. */
export function CategoriesSection({
  locale,
  labels,
  categories,
}: CategoriesSectionProps) {
  return (
    <Section
      id={SECTION_IDS.categories}
      aria-labelledby={TITLE_ID}
      className="scroll-mt-20"
    >
      <Reveal>
        <SectionHeading
          id={TITLE_ID}
          eyebrow={labels.eyebrow}
          title={labels.title}
          description={labels.description}
        />
      </Reveal>

      <Reveal>
        <ul className="mt-stack-lg grid gap-stack-md sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <li key={category.id}>
              <CategoryCard
                category={category}
                locale={locale}
                comingSoonLabel={labels.comingSoon}
              />
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
}
