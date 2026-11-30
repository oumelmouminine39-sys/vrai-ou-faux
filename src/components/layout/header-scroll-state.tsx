"use client";

import { useEffect } from "react";

/** Distance de défilement (px) à partir de laquelle l'en-tête affiche sa bordure. */
const SCROLL_THRESHOLD = 8;

/**
 * Ajoute l'attribut `data-scrolled` sur <html> dès que la page défile de plus
 * de 8 px ; l'en-tête s'en sert (en CSS) pour afficher sa bordure inférieure.
 * Ne rend rien. Écouteur `passive` : n'a aucun effet sur la fluidité du défilement.
 */
export function HeaderScrollState() {
  useEffect(() => {
    const root = document.documentElement;
    const update = () =>
      root.toggleAttribute("data-scrolled", window.scrollY > SCROLL_THRESHOLD);

    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return null;
}
