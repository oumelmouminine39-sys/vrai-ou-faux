import { cn } from "@/lib/utils";

/**
 * Illustration décorative du hero : paysage au trait (soleil, horizon,
 * collines, vagues, feuilles) en sauge et or, inspiré de la nature.
 *
 * - Affichée EN ENTIER (proportions conservées) : le cadrage `viewBox` retire
 *   seulement les marges vides, du haut de l'anneau du soleil (y = 34) au bas
 *   de la dernière vague (y = 308).
 * - Purement décorative : `aria-hidden`, aucune information portée.
 * - Couleurs issues des tokens (variables CSS), cohérentes avec le thème.
 * - Non retournée en arabe : un paysage n'a pas de sens de lecture.
 */
export function HeroIllustration({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 20 480 300"
      preserveAspectRatio="xMidYMid meet"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("block h-auto w-full", className)}
    >
      {/* Soleil */}
      <circle cx="356" cy="92" r="40" stroke="var(--highlight)" strokeWidth="1.5" />
      <circle cx="356" cy="92" r="58" stroke="var(--highlight)" strokeWidth="1" strokeDasharray="2 7" opacity="0.7" />

      {/* Collines */}
      <path
        d="M0 196C58 160 118 150 178 170 230 188 268 160 318 150 376 138 428 158 480 182"
        stroke="var(--color-sage-400)"
        strokeWidth="1.5"
      />
      <path
        d="M0 224C70 204 132 206 196 220 262 234 318 214 380 206 418 201 452 206 480 214"
        stroke="var(--color-sage-400)"
        strokeWidth="1.25"
        opacity="0.75"
      />

      {/* Ligne d'horizon */}
      <path d="M24 248H456" stroke="var(--color-forest-600)" strokeWidth="1" opacity="0.35" />

      {/* Vagues */}
      <path
        d="M40 274C64 264 88 264 112 274S160 284 184 274 232 264 256 274"
        stroke="var(--color-sage-400)"
        strokeWidth="1.25"
      />
      <path
        d="M232 298C256 288 280 288 304 298S352 308 376 298 424 288 448 298"
        stroke="var(--color-sage-400)"
        strokeWidth="1.25"
        opacity="0.75"
      />

      {/* Feuilles */}
      <g stroke="var(--color-forest-600)" strokeWidth="1.25" opacity="0.7">
        <path d="M70 150C70 118 92 98 122 96 122 126 100 148 70 150Z" />
        <path d="M70 150 112 106" />
        <path d="M88 128C80 104 88 82 110 70" opacity="0.6" />
      </g>
      <g stroke="var(--highlight)" strokeWidth="1.25">
        <path d="M150 122C156 100 174 90 194 92 188 114 170 124 150 122Z" />
        <path d="M150 122 186 98" />
      </g>
    </svg>
  );
}
