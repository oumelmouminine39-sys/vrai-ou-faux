/**
 * Caractères typographiques utilisés dans les textes français.
 *
 * Écrits avec `String.fromCharCode` (et non en caractères invisibles dans le
 * code) pour rester lisibles et impossibles à confondre avec une espace normale.
 */

/** Espace insécable (U+00A0) : avant « ? ! : ; », entre un nombre et son unité (20 cm, 1,09 °C). */
export const NBSP = String.fromCharCode(0x00a0);

/** Signe moins typographique (U+2212), plus lisible que le trait d'union pour les valeurs négatives. */
export const MINUS = String.fromCharCode(0x2212);
