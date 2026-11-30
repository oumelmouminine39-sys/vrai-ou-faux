import { MAIN_CONTENT_ID } from "@/lib/navigation";

/**
 * Lien d'évitement : premier élément atteint avec la touche Tab.
 * Invisible tant qu'il n'a pas le focus ; il permet aux utilisateurs du
 * clavier et des lecteurs d'écran de sauter directement au contenu principal.
 */
export function SkipLink({ label }: { label: string }) {
  return (
    <a
      href={`#${MAIN_CONTENT_ID}`}
      className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-small focus:font-medium focus:text-primary-foreground focus:shadow-lift"
    >
      {label}
    </a>
  );
}
