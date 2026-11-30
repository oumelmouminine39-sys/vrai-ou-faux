import { notFound } from "next/navigation";

/**
 * Route « attrape-tout » : toute URL inconnue sous /fr/... ou /ar/...
 * arrive ici et déclenche `notFound()`.
 *
 * Pourquoi : sans elle, une URL inconnue affiche la 404 générique de Next.js
 * (en anglais, hors de notre layout). Avec elle, la 404 passe par le layout
 * [lang] et affiche [lang]/not-found.tsx, traduit et avec les bons `lang`/`dir`.
 *
 * Limite connue (Next.js 16) : pour une 404 déclenchée par `notFound()`, le HTML
 * initial est une coquille minimale ; la page 404 traduite s'affiche dès que le
 * JavaScript est chargé. Les pages normales (/fr, /ar) ne sont pas concernées.
 */

// Le layout [lang] fixe `dynamicParams = false` (seules /fr et /ar existent).
// Ce réglage serait hérité ici et rejetterait l'URL avant même d'atteindre
// cette page ; on l'autorise donc pour ce segment, qui ne fait qu'appeler notFound().
export const dynamicParams = true;

export default function CatchAllNotFound() {
  notFound();
}
