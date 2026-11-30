import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/**
 * Sur-titre de section, précédé d'un court filet doré décoratif.
 * La classe `eyebrow` (globals.css) gère les majuscules et l'interlettrage,
 * automatiquement désactivés en arabe.
 */
export function Eyebrow({
  className,
  children,
  ...props
}: ComponentProps<"p">) {
  return (
    <p className={cn("eyebrow flex items-center gap-3", className)} {...props}>
      <span aria-hidden="true" className="h-px w-8 shrink-0 bg-highlight" />
      {children}
    </p>
  );
}
