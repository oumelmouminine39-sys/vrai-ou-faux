import type { HomeStep } from "@/lib/i18n/dictionaries/types";

type StepItemProps = {
  /** Numéro affiché, déjà formaté (« 01 », « 02 »…). */
  number: string;
  step: HomeStep;
};

/**
 * Une étape de « Comment ça marche » : grand numéro en serif doré, filet fin,
 * titre et texte. Rendu comme élément de liste (`<li>`) d'une liste ordonnée :
 * l'ordre est porté par la liste, le numéro visuel est donc masqué aux
 * lecteurs d'écran pour éviter une double lecture.
 * Le doré foncé (gold-700, contraste 4,65:1) est lisible ; l'or clair ne l'est pas.
 */
export function StepItem({ number, step }: StepItemProps) {
  return (
    <li className="flex flex-col">
      <span
        aria-hidden="true"
        className="font-heading text-h2 text-gold-700 tabular-nums"
      >
        {number}
      </span>
      <span aria-hidden="true" className="mt-stack-sm h-px w-full bg-border" />
      <h3 className="mt-stack-md text-h3">{step.title}</h3>
      <p className="mt-stack-sm max-w-[40ch] text-body text-muted-foreground">
        {step.description}
      </p>
    </li>
  );
}
