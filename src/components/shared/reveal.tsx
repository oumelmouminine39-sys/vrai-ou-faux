"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { cn } from "@/lib/utils";

type RevealProps = {
  children: ReactNode;
  className?: string;
};

/**
 * Fait apparaître son contenu (fondu + légère montée) quand il entre dans
 * l'écran, une seule fois. Styles : classe `.reveal` dans globals.css.
 *
 * Choix d'accessibilité et de robustesse :
 * - le contenu est VISIBLE dans le HTML envoyé par le serveur ; il n'est
 *   masqué que par JavaScript, et seulement s'il est encore sous l'écran
 *   au chargement — aucun clignotement, et rien ne reste caché si le
 *   JavaScript échoue ;
 * - aucune animation si l'utilisateur a demandé à réduire les animations ;
 * - le contenu reste toujours lisible par les lecteurs d'écran (opacité
 *   seulement, jamais `display: none`).
 */
export function Reveal({ children, className }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    // Déjà visible au chargement : on n'anime pas (évite un clignotement).
    if (element.getBoundingClientRect().top < window.innerHeight) return;

    element.dataset.reveal = "hidden";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          element.dataset.reveal = "shown";
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={cn("reveal", className)}>
      {children}
    </div>
  );
}
