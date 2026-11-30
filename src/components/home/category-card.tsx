import {
  Leaf,
  type LucideIcon,
  Thermometer,
  Waves,
  Wheat,
  Zap,
  House,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import type { Category, CategoryId } from "@/lib/content";
import type { Locale } from "@/lib/i18n/config";

/** Icône au trait associée à chaque thème (choix visuel, hors contenu). */
const CATEGORY_ICONS: Record<CategoryId, LucideIcon> = {
  temperatures: Thermometer,
  "oceans-ice": Waves,
  energy: Zap,
  biodiversity: Leaf,
  "food-agriculture": Wheat,
  "daily-life": House,
};

type CategoryCardProps = {
  category: Category;
  locale: Locale;
  comingSoonLabel: string;
};

/**
 * Carte de catégorie : icône dans un médaillon sauge, titre (h3), description
 * et mention « Bientôt disponible ».
 * Les quiz n'existant pas encore, la carte n'est PAS cliquable et n'a pas
 * d'effet de survol, pour ne pas suggérer une action impossible.
 */
export function CategoryCard({
  category,
  locale,
  comingSoonLabel,
}: CategoryCardProps) {
  const Icon = CATEGORY_ICONS[category.id];

  return (
    <Card
      className="h-full gap-stack-md bg-card py-stack-md text-body shadow-soft ring-border [--card-spacing:--spacing(6)]"
    >
      <CardContent className="flex flex-col gap-stack-sm">
        <span className="flex size-11 items-center justify-center rounded-lg bg-secondary text-primary">
          <Icon aria-hidden="true" className="size-5" strokeWidth={1.5} />
        </span>
        <h3 className="mt-2 text-h3">{category.title[locale]}</h3>
        <p className="text-body text-muted-foreground">
          {category.description[locale]}
        </p>
      </CardContent>
      <CardFooter className="mt-auto border-t-0 bg-transparent pt-0">
        <Badge variant="secondary" className="h-6 px-2.5 text-small">
          {comingSoonLabel}
        </Badge>
      </CardFooter>
    </Card>
  );
}
