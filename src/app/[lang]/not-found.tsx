import Link from "next/link";
import { lang } from "next/root-params";

import { defaultLocale, isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { MAIN_CONTENT_ID } from "@/lib/navigation";

/**
 * Page 404 traduite, affichée À L'INTÉRIEUR du layout [lang] :
 * elle hérite donc des bons attributs `lang` et `dir` de <html>.
 *
 * Un composant not-found ne reçoit pas de props ; on lit donc la langue
 * avec `lang()` de `next/root-params`, qui renvoie le segment [lang] de l'URL.
 */
export default async function NotFound() {
  const value = await lang();
  const locale = isLocale(value) ? value : defaultLocale;
  const dictionary = await getDictionary(locale);

  return (
    <main
      id={MAIN_CONTENT_ID}
      tabIndex={-1}
      className="flex flex-1 flex-col items-start justify-center gap-4 px-6 py-24 outline-none sm:px-16"
    >
      <h1 className="text-4xl font-semibold">{dictionary.notFound.title}</h1>
      <p className="max-w-prose text-lg">{dictionary.notFound.description}</p>
      <Link href={`/${locale}`} className="underline underline-offset-4">
        {dictionary.notFound.backHome}
      </Link>
    </main>
  );
}
