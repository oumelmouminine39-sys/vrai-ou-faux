import { Check, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type VerdictBadgeProps = {
  isTrue: boolean;
  /** Libellés traduits, issus du dictionnaire (`common.verdictTrue` / `verdictFalse`). */
  labels: { true: string; false: string };
  className?: string;
};

/**
 * Étiquette de verdict « VRAI » / « FAUX ».
 * Accessibilité : la couleur n'est jamais le seul indice — une icône
 * (✓ ou ✕) et le mot lui-même accompagnent toujours la couleur.
 */
export function VerdictBadge({ isTrue, labels, className }: VerdictBadgeProps) {
  const Icon = isTrue ? Check : X;

  return (
    <Badge
      variant="outline"
      className={cn(
        "h-7 gap-1.5 px-3 text-small font-semibold tracking-wide uppercase",
        "[&>svg]:size-3.5! rtl:tracking-normal rtl:normal-case",
        isTrue
          ? "border-verdict-true/30 bg-verdict-true/10 text-verdict-true"
          : "border-verdict-false/30 bg-verdict-false/10 text-verdict-false",
        className,
      )}
    >
      <Icon aria-hidden="true" strokeWidth={2.5} />
      {isTrue ? labels.true : labels.false}
    </Badge>
  );
}
