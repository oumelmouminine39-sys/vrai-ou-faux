import type { Dictionary } from "./types";

// Note : en arabe, le point d'interrogation est « ؟ » et s'écrit sans espace.
const ar: Dictionary = {
  metadata: {
    title: "صح أم خطأ؟",
    description:
      "اختبار تعليمي للتمييز بين الحقائق العلمية والمفاهيم الخاطئة حول المناخ.",
  },
  brand: {
    name: "صح أم خطأ؟",
  },
  navigation: {
    label: "التنقل الرئيسي",
    home: "الرئيسية",
    quiz: "الاختبار",
    howItWorks: "طريقة العمل",
    categories: "الفئات",
    mission: "مهمتنا",
    openMenu: "فتح القائمة",
    menuTitle: "القائمة",
    skipToContent: "الانتقال إلى المحتوى",
  },
  language: {
    label: "اللغة",
    frShort: "FR",
    frName: "Français",
    arShort: "AR",
    arName: "العربية",
  },
  footer: {
    description:
      "اختبار تعليمي للتمييز بين الحقائق العلمية والمفاهيم الخاطئة حول المناخ.",
    navigationTitle: "روابط الموقع",
    sourcesTitle: "المصادر العلمية",
    educationalProject: "مشروع تعليمي",
  },
  home: {
    hero: {
      eyebrow: "اختبار المناخ",
      title: "ميّز الصحيح من الخطأ في قضايا المناخ.",
      description:
        "عبارات شائعة، وإجابات مشروحة، ومصادر موثوقة. اختبر معلوماتك في بضع دقائق.",
      primaryCta: "ابدأ الاختبار",
      secondaryCta: "اعرف المزيد",
    },
    howItWorks: {
      eyebrow: "طريقة العمل",
      title: "ثلاث خطوات، دون تسجيل.",
      description: "صيغة قصيرة وواضحة، صُمّمت للتعلّم عبر التحقق لا عبر الحفظ.",
      steps: [
        {
          title: "اقرأ العبارة",
          description: "تُعرض عليك فكرة شائعة عن المناخ كما نسمعها عادةً.",
        },
        {
          title: "اختر صحيح أو خطأ",
          description: "أجب بنقرة واحدة، معتمدًا ببساطة على ما تعرفه.",
        },
        {
          title: "اكتشف الشرح",
          description: "كل إجابة مشروحة ببساطة ومرفقة بمصدرها العلمي.",
        },
      ],
    },
    categories: {
      eyebrow: "الفئات",
      title: "استكشف المناخ حسب الموضوع.",
      description: "ستة مواضيع لتناول المناخ من زوايا مختلفة.",
      comingSoon: "قريبًا",
    },
    mission: {
      eyebrow: "مهمتنا",
      title: "فهم المناخ يبدأ بالتمييز بين الحقائق والمفاهيم الخاطئة.",
      paragraphs: [
        "تكثر المفاهيم الخاطئة حول المناخ. يقترح «صح أم خطأ؟» فحصها واحدةً تلو الأخرى، استنادًا إلى مصادر علمية معترف بها: تقارير الهيئة الحكومية الدولية المعنية بتغير المناخ، ووكالة ناسا، وخدمة كوبرنيكوس.",
        "كل إجابة مشروحة ومرفقة بمصدرها، لنتعلّم التحقق من المعلومة بدل تصديقها دون دليل.",
      ],
      statsTitle: "بعض الأرقام المرجعية",
    },
  },
  quiz: {
    metadata: {
      title: "الاختبار",
      description:
        "عبارة واحدة عن المناخ في كل مرة. أجب بصحيح أو خطأ، ثم اكتشف الشرح ومصدره العلمي.",
    },
    eyebrow: "الاختبار",
    title: "اختبار المناخ",
    description: "عبارة واحدة في كل مرة. أجب، ثم اكتشف الشرح ومصدره العلمي.",
    progress: "السؤال {current} من {total}",
    progressLabel: "تقدّم الاختبار",
    categoryLabel: "الفئة",
    difficultyLabel: "الصعوبة",
    difficulty: {
      easy: "سهل",
      medium: "متوسط",
      hard: "صعب",
    },
    checking: "جارٍ التحقق…",
    yourChoice: "اختيارك",
    resultCorrect: "إجابة صحيحة",
    resultIncorrect: "ليس تمامًا",
    verdictIntro: "هذه العبارة:",
    explanation: "الشرح",
    next: "السؤال التالي",
    seeResults: "عرض نتيجتي",
    checkError: "تعذّر التحقق من إجابتك. يُرجى إعادة المحاولة.",
    summary: {
      eyebrow: "انتهى الاختبار",
      score: "نتيجتك: {score} من {total}",
      correctCount: "الإجابات الصحيحة: {count}",
      incorrectCount: "الإجابات الخاطئة: {count}",
      messages: {
        high: "أحسنت! أنت تميّز بوضوح بين الحقائق العلمية والمفاهيم الخاطئة.",
        medium: "نتيجة جيدة. أعد قراءة الشروح لتتعمّق أكثر.",
        low: "كل خطأ فرصة للتعلّم: أعد قراءة الشروح وحاول مرة أخرى.",
      },
      recapTitle: "ملخّص النتائج",
      yourAnswer: "إجابتك:",
      correctAnswer: "الإجابة الصحيحة:",
      restart: "أعد الاختبار",
      backHome: "العودة إلى الصفحة الرئيسية",
    },
    unavailable: {
      title: "الاختبار غير متاح مؤقتًا",
      description: "تعذّر تحميل الأسئلة. يُرجى إعادة المحاولة بعد قليل.",
      retry: "إعادة المحاولة",
    },
    empty: {
      title: "لا توجد أسئلة حاليًا",
      description: "ستتوفر أسئلة الاختبار قريبًا.",
    },
    noScript: "يحتاج الاختبار إلى JavaScript ليعمل. فعّله في متصفحك لتتمكّن من اللعب.",
  },
  common: {
    close: "إغلاق",
    source: "المصدر",
    sources: "المصادر",
    opensInNewTab: "(يُفتح في علامة تبويب جديدة)",
    verdictTrue: "صحيح",
    verdictFalse: "خطأ",
  },
  notFound: {
    title: "الصفحة غير موجودة",
    description: "الصفحة التي تبحث عنها غير موجودة أو تم نقلها.",
    backHome: "العودة إلى الصفحة الرئيسية",
  },
};

export default ar;
