/**
 * Insère des valeurs dans un texte de dictionnaire.
 *
 * Les dictionnaires ne contiennent que des chaînes (ils sont transmis aux
 * composants interactifs) ; les nombres y sont marqués `{nom}`.
 *
 * @example interpolate("Question {current} sur {total}", { current: "2", total: "6" })
 *          // "Question 2 sur 6"
 *
 * Un marqueur sans valeur est laissé tel quel, pour être repéré facilement.
 */
export function interpolate(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (marker: string, name: string) => values[name] ?? marker);
}
