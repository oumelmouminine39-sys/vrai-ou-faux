import { createCn } from "cn/config";

/**
 * `cn()` — combine des classes Tailwind et résout les conflits
 * (ex. `cn("px-2", "px-4")` → `"px-4"`). Remplace `clsx` + `tailwind-merge`.
 *
 * Pourquoi une version configurée : `cn` ne connaît que les valeurs par défaut
 * de Tailwind. Sans cette configuration, il prend nos tailles de texte
 * personnalisées (`text-h3`) pour des COULEURS et les supprime quand une
 * couleur (`text-primary`) suit. On lui déclare donc les tokens de globals.css.
 *
 * ⚠️ À mettre à jour si on ajoute un token de taille, d'ombre ou d'espacement.
 * ⚠️ Les composants ajoutés avec `npx shadcn add` importent `cn` depuis "cn" :
 *    remplacer cet import par `@/lib/utils` après chaque ajout.
 */
export const cn = createCn({
  extend: {
    theme: {
      text: ["display", "h2", "h3", "lead", "body", "small", "eyebrow"],
      font: ["heading"],
      shadow: ["soft", "lift"],
      spacing: ["section", "gutter", "stack-lg", "stack-md", "stack-sm"],
      container: ["content"],
      ease: ["out-soft"],
    },
  },
});
