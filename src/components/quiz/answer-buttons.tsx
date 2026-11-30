import { Check, LoaderCircle, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type AnswerButtonsProps = {
  /** Identifiant de l'affirmation : nom accessible du groupe de boutons. */
  labelledBy: string;
  labels: { verdictTrue: string; verdictFalse: string; checking: string; yourChoice: string };
  /** Appelé avec `true` (Vrai) ou `false` (Faux). */
  onAnswer: (choice: boolean) => void;
  /** Choix en cours de vérification (`null` si aucun). */
  pendingChoice: boolean | null;
  /** Choix validé par le serveur, et s'il était juste (`null` avant la réponse). */
  answered: { choice: boolean; correct: boolean } | null;
};

/**
 * Boutons « Vrai » / « Faux ».
 *
 * - Neutres avant la réponse (ivoire, filet, texte vert forêt) : le vert et
 *   la terre cuite sont réservés au verdict, pour ne rien suggérer.
 * - Icône + mot : la couleur n'est jamais le seul indice.
 * - Pendant la vérification : le bouton cliqué affiche « Vérification… » ;
 *   les deux boutons sont `aria-disabled` (le focus reste en place, aucun
 *   double envoi possible).
 * - Après la réponse : boutons verrouillés ; le choix est entouré de la
 *   couleur du résultat et porte la mention « Votre choix ».
 * - En arabe, « صحيح » se place automatiquement à droite (début de la ligne).
 */
export function AnswerButtons({ labelledBy, labels, onAnswer, pendingChoice, answered }: AnswerButtonsProps) {
  const busy = pendingChoice !== null;
  const choices = [
    { value: true, label: labels.verdictTrue, Icon: Check },
    { value: false, label: labels.verdictFalse, Icon: X },
  ] as const;

  return (
    <div role="group" aria-labelledby={labelledBy} className="grid grid-cols-2 gap-3">
      {choices.map(({ value, label, Icon }) => {
        const isPending = pendingChoice === value;
        const isChosen = answered?.choice === value;

        return (
          <Button
            key={String(value)}
            type="button"
            variant="outline"
            disabled={answered !== null}
            aria-disabled={busy || undefined}
            onClick={() => {
              if (!busy && answered === null) onAnswer(value);
            }}
            className={cn(
              "h-auto min-h-14 flex-wrap gap-x-2 gap-y-0.5 rounded-lg bg-card px-3 py-2 text-body font-semibold whitespace-normal text-primary hover:bg-muted hover:text-primary [&_svg:not([class*='size-'])]:size-5",
              busy && "cursor-progress",
              answered && !isChosen && "disabled:opacity-60",
              isChosen && "border-2 disabled:opacity-100",
              isChosen && (answered.correct ? "border-verdict-true" : "border-verdict-false"),
            )}
          >
            {isPending ? (
              <>
                <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />
                {labels.checking}
              </>
            ) : (
              <>
                <Icon aria-hidden="true" strokeWidth={2.5} />
                {label}
                {isChosen ? (
                  <span className="basis-full text-small font-normal text-muted-foreground sm:basis-auto">
                    <span className="hidden sm:inline" aria-hidden="true">· </span>
                    {labels.yourChoice}
                  </span>
                ) : null}
              </>
            )}
          </Button>
        );
      })}
    </div>
  );
}
