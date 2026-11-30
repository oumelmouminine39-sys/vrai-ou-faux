import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { QuizMessage } from "@/components/quiz/quiz-message";
import { QuizPlayer } from "@/components/quiz/quiz-player";
import type { QuizQuestionView } from "@/components/quiz/types";
import { Section } from "@/components/shared/section";
import { SectionHeading } from "@/components/shared/section-heading";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { MAIN_CONTENT_ID } from "@/lib/navigation";
import { getPublishedQuestions, getQuizCategories } from "@/lib/quiz/queries";
import { languageAlternates } from "@/lib/site";

/**
 * Page du quiz : /fr/quiz et /ar/quiz.
 *
 * - Pré-générée au build, puis régénérée au plus une fois par heure
 *   (mêmes données que le cache des lectures Supabase, `queries.ts`).
 * - Les questions sont envoyées au navigateur SANS réponse ni explication :
 *   seuls les champs de `QuizQuestionView` quittent le serveur. La réponse
 *   n'est obtenue qu'après un choix, via la Server Action (`actions.ts`).
 */
export const revalidate = 3600;

const TITLE_ID = "quiz-title";

export async function generateMetadata({ params }: PageProps<"/[lang]/quiz">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const { quiz } = await getDictionary(lang);

  // Pas de champ `openGraph` ici : Next.js fusionne les métadonnées de façon
  // superficielle, il remplacerait tout le bloc Open Graph défini dans le layout.
  return {
    title: quiz.metadata.title,
    description: quiz.metadata.description,
    alternates: {
      canonical: `/${lang}/quiz`,
      languages: languageAlternates("/quiz"),
    },
  };
}

type QuizData =
  | { status: "ready"; questions: QuizQuestionView[] }
  | { status: "empty" }
  | { status: "unavailable" };

/** Lit les questions et les catégories, et ne garde que ce qui peut être affiché avant la réponse. */
async function loadQuiz(locale: Locale): Promise<QuizData> {
  try {
    const [questions, categories] = await Promise.all([getPublishedQuestions(locale), getQuizCategories(locale)]);
    if (questions.length === 0) return { status: "empty" };

    const categoryNames = new Map(categories.map((category) => [category.id, category.name]));
    return {
      status: "ready",
      // Construction explicite champ par champ : rien d'autre n'est transmis.
      questions: questions.map((question) => ({
        id: question.id,
        statement: question.statement,
        categoryName: categoryNames.get(question.categoryId) ?? "",
        difficulty: question.difficulty,
      })),
    };
  } catch (error) {
    // Journal serveur uniquement (sans détail de la base) ; le visiteur voit un message calme.
    console.error(`[quiz] Chargement des questions impossible : ${error instanceof Error ? error.name : "erreur inconnue"}`);
    return { status: "unavailable" };
  }
}

export default async function QuizPage({ params }: PageProps<"/[lang]/quiz">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const [{ quiz, common }, data] = await Promise.all([getDictionary(lang), loadQuiz(lang)]);
  const backHome = { href: `/${lang}`, label: quiz.summary.backHome };

  return (
    <main id={MAIN_CONTENT_ID} tabIndex={-1} className="flex flex-1 flex-col outline-none">
      <Section aria-labelledby={TITLE_ID} containerClassName="max-w-2xl">
        <SectionHeading
          as="h1"
          id={TITLE_ID}
          eyebrow={quiz.eyebrow}
          title={quiz.title}
          description={quiz.description}
          align="center"
        />

        <div className="mt-stack-lg">
          {data.status === "ready" ? (
            <>
              <noscript>
                <p className="mb-stack-md rounded-lg bg-muted px-4 py-3 text-body text-foreground">
                  {quiz.noScript}
                </p>
              </noscript>
              <QuizPlayer
                questions={data.questions}
                locale={lang}
                labels={{
                  ...quiz,
                  verdictTrue: common.verdictTrue,
                  verdictFalse: common.verdictFalse,
                  source: common.source,
                  sources: common.sources,
                  opensInNewTab: common.opensInNewTab,
                }}
              />
            </>
          ) : data.status === "empty" ? (
            <QuizMessage title={quiz.empty.title} description={quiz.empty.description} backHome={backHome} />
          ) : (
            <QuizMessage
              title={quiz.unavailable.title}
              description={quiz.unavailable.description}
              retry={{ href: `/${lang}/quiz`, label: quiz.unavailable.retry }}
              backHome={backHome}
            />
          )}
        </div>
      </Section>
    </main>
  );
}
