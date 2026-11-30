import type { ReactNode } from "react";

import { Eyebrow } from "@/components/shared/eyebrow";
import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  /** Identifiant du titre, à référencer avec `aria-labelledby` sur la section. */
  id?: string;
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** `h2` par défaut ; `h1` uniquement pour le titre principal de la page. */
  as?: "h1" | "h2";
  align?: "start" | "center";
  className?: string;
};

/**
 * En-tête de section : sur-titre + titre + introduction.
 * Garantit une hiérarchie typographique identique sur toutes les sections.
 */
export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  as: Heading = "h2",
  align = "start",
  className,
}: SectionHeadingProps) {
  const centered = align === "center";

  return (
    <div
      className={cn(
        "flex flex-col",
        centered ? "items-center text-center" : "items-start text-start",
        className,
      )}
    >
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}

      <Heading
        id={id}
        className={cn(
          "max-w-3xl",
          Heading === "h1" ? "text-display" : "text-h2",
          eyebrow ? "mt-stack-md" : null,
        )}
      >
        {title}
      </Heading>

      {description ? (
        <p className="mt-stack-md max-w-prose text-lead text-muted-foreground">
          {description}
        </p>
      ) : null}
    </div>
  );
}
