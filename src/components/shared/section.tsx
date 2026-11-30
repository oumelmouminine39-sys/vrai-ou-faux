import type { ComponentProps } from "react";

import { Container } from "@/components/shared/container";
import { cn } from "@/lib/utils";

/** Fond de section (docs/homepage-design.md §4 : ivoire → sauge → vert forêt). */
export type SectionVariant = "default" | "sage" | "forest";

const variantClasses: Record<SectionVariant, string> = {
  default: "bg-background text-foreground",
  sage: "bg-muted text-foreground",
  // Sur fond vert, les titres (verts par défaut, cf. globals.css) passent en ivoire.
  forest:
    "bg-primary text-primary-foreground [&_:is(h1,h2,h3,h4)]:text-primary-foreground",
};

type SectionProps = ComponentProps<"section"> & {
  variant?: SectionVariant;
  /** Classes appliquées au conteneur intérieur. */
  containerClassName?: string;
};

/**
 * Section de page : espacement vertical commun (token `py-section`), fond,
 * et conteneur centré. Passer `id` pour les ancres (ex. `#categories`) et
 * `aria-labelledby` avec l'id du titre pour l'accessibilité.
 */
export function Section({
  variant = "default",
  className,
  containerClassName,
  children,
  ...props
}: SectionProps) {
  return (
    <section
      className={cn("py-section", variantClasses[variant], className)}
      {...props}
    >
      <Container className={containerClassName}>{children}</Container>
    </section>
  );
}
