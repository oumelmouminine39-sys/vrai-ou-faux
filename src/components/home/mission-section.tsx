import { Eyebrow } from "@/components/shared/eyebrow";
import { Reveal } from "@/components/shared/reveal";
import { Section } from "@/components/shared/section";
import type { SourceCitationLabels } from "@/components/shared/source-citation";
import { StatHighlight } from "@/components/shared/stat-highlight";
import type { KeyStat } from "@/lib/content";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries/types";
import { SECTION_IDS } from "@/lib/navigation";

type MissionSectionProps = {
  locale: Locale;
  labels: Dictionary["home"]["mission"];
  stats: KeyStat[];
  citationLabels: SourceCitationLabels;
};

const TITLE_ID = "mission-title";
const STATS_TITLE_ID = "mission-stats-title";

/**
 * Section « Mission » (fond sauge) : la phrase-manifeste en grand (h2),
 * le propos éducatif, puis les 3 chiffres clés vérifiés, chacun avec sa source.
 * Les chiffres viennent tels quels du contenu validé (src/lib/content).
 */
export function MissionSection({
  locale,
  labels,
  stats,
  citationLabels,
}: MissionSectionProps) {
  return (
    <Section
      id={SECTION_IDS.mission}
      variant="sage"
      aria-labelledby={TITLE_ID}
      className="scroll-mt-20"
    >
      <Reveal>
        <div className="grid gap-stack-lg lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <Eyebrow>{labels.eyebrow}</Eyebrow>
            {/* Italique en français uniquement : l'arabe n'a pas d'italique (§6.3). */}
            <h2
              id={TITLE_ID}
              className="mt-stack-md max-w-[22ch] text-h2 italic rtl:not-italic"
            >
              {labels.title}
            </h2>
          </div>
          <div className="flex flex-col gap-stack-sm lg:col-span-5 lg:pt-12">
            {labels.paragraphs.map((paragraph) => (
              <p key={paragraph} className="text-lead text-foreground">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </Reveal>

      <Reveal>
        <div className="mt-section border-t border-sage-400/50 pt-stack-lg">
          <h3 id={STATS_TITLE_ID} className="text-h3">
            {labels.statsTitle}
          </h3>
          <ul
            aria-labelledby={STATS_TITLE_ID}
            className="mt-stack-lg grid gap-stack-lg md:grid-cols-3 md:gap-10"
          >
            {stats.map((stat) => (
              <li key={stat.id}>
                <StatHighlight stat={stat} locale={locale} labels={citationLabels} />
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </Section>
  );
}
