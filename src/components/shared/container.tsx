import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/**
 * Conteneur de mise en page : largeur maximale du contenu (1200 px, token
 * `max-w-content`) et marges latérales fluides (token `px-gutter`).
 * Utilisé par toutes les sections pour un alignement identique.
 */
export function Container({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("mx-auto w-full max-w-content px-gutter", className)}
      {...props}
    />
  );
}
