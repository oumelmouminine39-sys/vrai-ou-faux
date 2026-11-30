import { StepItem } from "@/components/home/step-item";
import { Reveal } from "@/components/shared/reveal";
import { Section } from "@/components/shared/section";
import { SectionHeading } from "@/components/shared/section-heading";
import { formatNumber } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries/types";
import { SECTION_IDS } from "@/lib/navigation";

type HowItWorksSectionProps = {
  locale: Locale;
  labels: Dictionary["home"]["howItWorks"];
};

const TITLE_ID = "how-it-works-title";

/** Section « Comment ça marche » : les 3 étapes du quiz, sans cartes (rythme visuel varié). */
export function HowItWorksSection({ locale, labels }: HowItWorksSectionProps) {
  return (
    <Section
      id={SECTION_IDS.howItWorks}
      aria-labelledby={TITLE_ID}
      className="scroll-mt-20 border-t border-border/70"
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
        <ol className="mt-stack-lg grid gap-stack-lg md:grid-cols-3 md:gap-10">
          {labels.steps.map((step, index) => (
            <StepItem
              key={step.title}
              number={formatNumber(locale, index + 1, { minimumIntegerDigits: 2 })}
              step={step}
            />
          ))}
        </ol>
      </Reveal>
    </Section>
  );
}
