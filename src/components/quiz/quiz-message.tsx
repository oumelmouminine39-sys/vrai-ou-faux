import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type QuizMessageProps = {
  title: string;
  description: string;
  /** Lien « Réessayer » (recharge la page du quiz) ; absent pour l'état vide. */
  retry?: { href: string; label: string };
  backHome: { href: string; label: string };
};

/**
 * Message à la place du quiz : questions indisponibles ou aucune question.
 * Ton calme, sans détail technique. Liens simples : fonctionne sans JavaScript.
 */
export function QuizMessage({ title, description, retry, backHome }: QuizMessageProps) {
  return (
    <Card className="gap-stack-md bg-card py-stack-md text-body shadow-soft ring-border [--card-spacing:--spacing(6)] md:[--card-spacing:--spacing(8)]">
      <CardContent className="flex flex-col items-start gap-stack-sm">
        <h2 className="text-h3">{title}</h2>
        <p className="text-muted-foreground">{description}</p>
        <div className="mt-stack-sm flex flex-col gap-3 sm:flex-row sm:items-center">
          {retry ? (
            <Button asChild size="lg" className="h-12 px-6 text-body">
              <a href={retry.href}>{retry.label}</a>
            </Button>
          ) : null}
          <Button asChild size="lg" variant="ghost" className="h-12 px-6 text-body text-primary hover:bg-muted">
            <Link href={backHome.href}>{backHome.label}</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
