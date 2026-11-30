import { formatNumber } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import { interpolate } from "@/lib/i18n/interpolate";

type QuizProgressProps = {
  /** Numéro de la question affichée (à partir de 1). */
  current: number;
  total: number;
  locale: Locale;
  labels: { progress: string; progressLabel: string };
};

/** « Question 2 sur 6 » / « السؤال 2 من 6 », chiffres occidentaux. */
export function formatProgress(template: string, current: number, total: number, locale: Locale): string {
  return interpolate(template, {
    current: formatNumber(locale, current),
    total: formatNumber(locale, total),
  });
}

/**
 * Progression : « Question 2 sur 6 » + barre fine (piste sauge, remplissage
 * vert forêt). En arabe, la barre se remplit depuis la droite (sens du texte).
 * La barre a un rôle `progressbar` avec le même texte, pour les lecteurs d'écran.
 */
export function QuizProgress({ current, total, locale, labels }: QuizProgressProps) {
  const text = formatProgress(labels.progress, current, total, locale);
  const percent = total > 0 ? Math.round((current / total) * 100) : 0;

  return (
    <div className="flex flex-col gap-stack-sm">
      <p className="text-small font-medium text-muted-foreground" aria-hidden="true">
        {text}
      </p>
      <div
        role="progressbar"
        aria-label={labels.progressLabel}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={current}
        aria-valuetext={text}
        className="h-1.5 w-full overflow-hidden rounded-full bg-secondary"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-(--duration-base) ease-out-soft"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
