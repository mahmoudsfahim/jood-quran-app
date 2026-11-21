import { Ayah } from '../types';

export const OFFLINE_SURAHS_AYAHS: Record<number, Ayah[]> = {
  // 1. سورة الفاتحة (7 آيات كاملة مع الرسم العثماني الدقيق والتوقيتات)
  1: [
    {
      numberInSurah: 1,
      surahNumber: 1,
      numberInQuran: 1,
      textUthmani: "بِسۡمِ ٱللَّهِ ٱلرَّحۡمَـٰنِ ٱلرَّحِیمِ",
      textSimple: "بسم الله الرحمن الرحيم",
      juz: 1,
      page: 1,
      hizbQuarter: 1,
      sajda: false,
      words: [
        { id: 1, position: 1, textUthmani: "بِسۡمِ", textSimple: "بسم", tajweedRule: "كسر الباء والميم" },
        { id: 2, position: 2, textUthmani: "ٱللَّهِ", textSimple: "الله", tajweedRule: "ترقيق لام لفظ الجلالة" },
        { id: 3, position: 3, textUthmani: "ٱلرَّحۡمَـٰنِ", textSimple: "الرحمن", tajweedRule: "تفخيم الراء وحكم الحاء رخوة" },
        { id: 4, position: 4, textUthmani: "ٱلرَّحِیمِ", textSimple: "الرحيم", tajweedRule: "مد عارض للسكون (2، 4، 6)" }
      ],
      timings: [
        { wordIndex: 0, word: "بِسۡمِ", startMs: 0, endMs: 800 },
        { wordIndex: 1, word: "ٱللَّهِ", startMs: 800, endMs: 1900 },
        { wordIndex: 2, word: "ٱلرَّحۡمَـٰنِ", startMs: 1900, endMs: 3400 },
        { wordIndex: 3, word: "ٱلرَّحِیمِ", startMs: 3400, endMs: 5800 }
      ]
    },
    {
      numberInSurah: 2,
      surahNumber: 1,
      numberInQuran: 2,
      textUthmani: "ٱلۡحَمۡدُ لِلَّهِ رَبِّ ٱلۡعَـٰلَمِینَ",
      textSimple: "الحمد لله رب العالمين",
      juz: 1,
      page: 1,
      hizbQuarter: 1,
      sajda: false,
      words: [
        { id: 5, position: 1, textUthmani: "ٱلۡحَمۡدُ", textSimple: "الحمد", tajweedRule: "إظهار اللام القمرية وهمس الحاء" },
        { id: 6, position: 2, textUthmani: "لِلَّهِ", textSimple: "لله", tajweedRule: "ترقيق لام الجلالة" },
        { id: 7, position: 3, textUthmani: "رَبِّ", textSimple: "رب", tajweedRule: "تفخيم الراء وتشديد الباء" },
        { id: 8, position: 4, textUthmani: "ٱلۡعَـٰلَمِینَ", textSimple: "العالمين", tajweedRule: "مد عارض للسكون" }
      ],
      timings: [
        { wordIndex: 0, word: "ٱلۡحَمۡدُ", startMs: 0, endMs: 1100 },
        { wordIndex: 1, word: "لِلَّهِ", startMs: 1100, endMs: 2100 },
        { wordIndex: 2, word: "رَبِّ", startMs: 2100, endMs: 2800 },
        { wordIndex: 3, word: "ٱلۡعَـٰلَمِینَ", startMs: 2800, endMs: 5200 }
      ]
    },
    {
      numberInSurah: 3,
      surahNumber: 1,
      numberInQuran: 3,
      textUthmani: "ٱلرَّحۡمَـٰنِ ٱلرَّحِیمِ",
      textSimple: "الرحمن الرحيم",
      juz: 1,
      page: 1,
      hizbQuarter: 1,
      sajda: false,
      words: [
        { id: 9, position: 1, textUthmani: "ٱلرَّحۡمَـٰنِ", textSimple: "الرحمن", tajweedRule: "تفخيم الراء المشددة وهمس الحاء" },
        { id: 10, position: 2, textUthmani: "ٱلرَّحِیمِ", textSimple: "الرحيم", tajweedRule: "مد عارض للسكون" }
      ],
      timings: [
        { wordIndex: 0, word: "ٱلرَّحۡمَـٰنِ", startMs: 0, endMs: 1600 },
        { wordIndex: 1, word: "ٱلرَّحِیمِ", startMs: 1600, endMs: 3800 }
      ]
    },
    {
      numberInSurah: 4,
      surahNumber: 1,
      numberInQuran: 4,
      textUthmani: "مَـٰلِكِ یَوۡمِ ٱلدِّینِ",
      textSimple: "مالك يوم الدين",
      juz: 1,
      page: 1,
      hizbQuarter: 1,
      sajda: false,
      words: [
        { id: 11, position: 1, textUthmani: "مَـٰلِكِ", textSimple: "مالك", tajweedRule: "مد طبيعي حركتان وكسر الكاف" },
        { id: 12, position: 2, textUthmani: "یَوۡمِ", textSimple: "يوم", tajweedRule: "واو لين غير مدية" },
        { id: 13, position: 3, textUthmani: "ٱلدِّینِ", textSimple: "الدين", tajweedRule: "إدغام شمسي ومد عارض للسكون" }
      ],
      timings: [
        { wordIndex: 0, word: "مَـٰلِكِ", startMs: 0, endMs: 1000 },
        { wordIndex: 1, word: "یَوۡمِ", startMs: 1000, endMs: 1700 },
        { wordIndex: 2, word: "ٱلدِّینِ", startMs: 1700, endMs: 3900 }
      ]
    },
    {
      numberInSurah: 5,
      surahNumber: 1,
      numberInQuran: 5,
      textUthmani: "إِیَّاكَ نَعۡبُدُ وَإِیَّاكَ نَسۡتَعِینُ",
      textSimple: "إياك نعبد وإياك نستعين",
      juz: 1,
      page: 1,
      hizbQuarter: 1,
      sajda: false,
      words: [
        { id: 14, position: 1, textUthmani: "إِیَّاكَ", textSimple: "إياك", tajweedRule: "تحقيق الهمزة وتشديد الياء" },
        { id: 15, position: 2, textUthmani: "نَعۡبُدُ", textSimple: "نعبد", tajweedRule: "توسط العين وضمة الدال" },
        { id: 16, position: 3, textUthmani: "وَإِیَّاكَ", textSimple: "وإياك", tajweedRule: "تشديد الياء دون مبالغة" },
        { id: 17, position: 4, textUthmani: "نَسۡتَعِینُ", textSimple: "نستعين", tajweedRule: "صفير وهمس السين ومد عارض" }
      ],
      timings: [
        { wordIndex: 0, word: "إِیَّاكَ", startMs: 0, endMs: 1200 },
        { wordIndex: 1, word: "نَعۡبُدُ", startMs: 1200, endMs: 2300 },
        { wordIndex: 2, word: "وَإِیَّاكَ", startMs: 2300, endMs: 3600 },
        { wordIndex: 3, word: "نَسۡتَعِینُ", startMs: 3600, endMs: 5900 }
      ]
    },
    {
      numberInSurah: 6,
      surahNumber: 1,
      numberInQuran: 6,
      textUthmani: "ٱهۡدِنَا ٱلصِّرَ ٰ⁠طَ ٱلۡمُسۡتَقِیمَ",
      textSimple: "اهدنا الصراط المستقيم",
      juz: 1,
      page: 1,
      hizbQuarter: 1,
      sajda: false,
      words: [
        { id: 18, position: 1, textUthmani: "ٱهۡدِنَا", textSimple: "اهدنا", tajweedRule: "همس الهاء ورخاوتها" },
        { id: 19, position: 2, textUthmani: "ٱلصِّرَ ٰ⁠طَ", textSimple: "الصراط", tajweedRule: "تفخيم وإطباق الصاد والطاء وتفخيم الراء" },
        { id: 20, position: 3, textUthmani: "ٱلۡمُسۡتَقِیمَ", textSimple: "المستقيم", tajweedRule: "ترقيق التاء قبل القاف، مد عارض" }
      ],
      timings: [
        { wordIndex: 0, word: "ٱهۡدِنَا", startMs: 0, endMs: 1300 },
        { wordIndex: 1, word: "ٱلصِّرَ ٰ⁠طَ", startMs: 1300, endMs: 2700 },
        { wordIndex: 2, word: "ٱلۡمُسۡتَقِیمَ", startMs: 2700, endMs: 5300 }
      ]
    },
    {
      numberInSurah: 7,
      surahNumber: 1,
      numberInQuran: 7,
      textUthmani: "صِرَ ٰ⁠طَ ٱلَّذِینَ أَنۡعَمۡتَ عَلَیۡهِمۡ غَیۡرِ ٱلۡمَغۡضُوبِ عَلَیۡهِمۡ وَلَا ٱلضَّاۤلِّینَ",
      textSimple: "صراط الذين أنعمت عليهم غير المغضوب عليهم ولا الضالين",
      juz: 1,
      page: 1,
      hizbQuarter: 1,
      sajda: false,
      words: [
        { id: 21, position: 1, textUthmani: "صِرَ ٰ⁠طَ", textSimple: "صراط", tajweedRule: "تفخيم الصاد والطاء" },
        { id: 22, position: 2, textUthmani: "ٱلَّذِینَ", textSimple: "الذين", tajweedRule: "إخراج اللسان في الذال" },
        { id: 23, position: 3, textUthmani: "أَنۡعَمۡتَ", textSimple: "أنعمت", tajweedRule: "إظهار حلقي (نون ساكنة بعدها عين)" },
        { id: 24, position: 4, textUthmani: "عَلَیۡهِمۡ", textSimple: "عليهم", tajweedRule: "إظهار شفوي للميم الساكنة" },
        { id: 25, position: 5, textUthmani: "غَیۡرِ", textSimple: "غير", tajweedRule: "تفخيم الغين وترقيق الراء المكسورة" },
        { id: 26, position: 6, textUthmani: "ٱلۡمَغۡضُوبِ", textSimple: "المغضوب", tajweedRule: "رخاوة الغين وتفخيم واستطالة الضاد" },
        { id: 27, position: 7, textUthmani: "عَلَیۡهِمۡ", textSimple: "عليهم", tajweedRule: "إظهار شفوي للميم الساكنة قبل الواو (احذر الإخفاء)" },
        { id: 28, position: 8, textUthmani: "وَلَا", textSimple: "ولا", tajweedRule: "مد طبيعي حركتان" },
        { id: 29, position: 9, textUthmani: "ٱلضَّاۤلِّینَ", textSimple: "الضالين", tajweedRule: "مد لازم كلمي مثقل 6 حركات حتمًا، ونبر على اللام المشددة" }
      ],
      timings: [
        { wordIndex: 0, word: "صِرَ ٰ⁠طَ", startMs: 0, endMs: 800 },
        { wordIndex: 1, word: "ٱلَّذِینَ", startMs: 800, endMs: 1600 },
        { wordIndex: 2, word: "أَنۡعَمۡتَ", startMs: 1600, endMs: 2500 },
        { wordIndex: 3, word: "عَلَیۡهِمۡ", startMs: 2500, endMs: 3400 },
        { wordIndex: 4, word: "غَیۡرِ", startMs: 3400, endMs: 4200 },
        { wordIndex: 5, word: "ٱلۡمَغۡضُوبِ", startMs: 4200, endMs: 5600 },
        { wordIndex: 6, word: "عَلَیۡهِمۡ", startMs: 5600, endMs: 6600 },
        { wordIndex: 7, word: "وَلَا", startMs: 6600, endMs: 7400 },
        { wordIndex: 8, word: "ٱلضَّاۤلِّینَ", startMs: 7400, endMs: 12200 }
      ]
    }
  ],

  // 112. سورة الإخلاص
  112: [
    {
      numberInSurah: 1,
      surahNumber: 112,
      numberInQuran: 6221,
      textUthmani: "قُلۡ هُوَ ٱللَّهُ أَحَدٌ",
      textSimple: "قل هو الله أحد",
      juz: 30,
      page: 604,
      hizbQuarter: 240,
      sajda: false,
      words: [
        { id: 1, position: 1, textUthmani: "قُلۡ", textSimple: "قل", tajweedRule: "تفخيم القاف وترقيق اللام وسكونها" },
        { id: 2, position: 2, textUthmani: "هُوَ", textSimple: "هو", tajweedRule: "ضم الهاء وفتح الواو" },
        { id: 3, position: 3, textUthmani: "ٱللَّهُ", textSimple: "الله", tajweedRule: "تفخيم لام لفظ الجلالة" },
        { id: 4, position: 4, textUthmani: "أَحَدٌ", textSimple: "أحد", tajweedRule: "قلقلة كبرى عند الوقف على الدال" }
      ]
    },
    {
      numberInSurah: 2,
      surahNumber: 112,
      numberInQuran: 6222,
      textUthmani: "ٱللَّهُ ٱلصَّمَدُ",
      textSimple: "الله الصمد",
      juz: 30,
      page: 604,
      hizbQuarter: 240,
      sajda: false,
      words: [
        { id: 5, position: 1, textUthmani: "ٱللَّهُ", textSimple: "الله", tajweedRule: "تفخيم لام الجلالة" },
        { id: 6, position: 2, textUthmani: "ٱلصَّمَدُ", textSimple: "الصمد", tajweedRule: "تفخيم وإطباق الصاد، قلقلة كبرى عند الوقف على الدال" }
      ]
    },
    {
      numberInSurah: 3,
      surahNumber: 112,
      numberInQuran: 6223,
      textUthmani: "لَمۡ یَلِدۡ وَلَمۡ یُولَدۡ",
      textSimple: "لم يلد ولم يولد",
      juz: 30,
      page: 604,
      hizbQuarter: 240,
      sajda: false,
      words: [
        { id: 7, position: 1, textUthmani: "لَمۡ", textSimple: "لم", tajweedRule: "إظهار شفوي للميم الساكنة" },
        { id: 8, position: 2, textUthmani: "یَلِدۡ", textSimple: "يلد", tajweedRule: "قلقلة صغرى على الدال الساكنة وصلاً" },
        { id: 9, position: 3, textUthmani: "وَلَمۡ", textSimple: "ولم", tajweedRule: "إظهار شفوي للميم الساكنة قبل الياء" },
        { id: 10, position: 4, textUthmani: "یُولَدۡ", textSimple: "يولد", tajweedRule: "قلقلة كبرى عند الوقف على الدال" }
      ]
    },
    {
      numberInSurah: 4,
      surahNumber: 112,
      numberInQuran: 6224,
      textUthmani: "وَلَمۡ یَكُن لَّهُۥ كُفُوًا أَحَدُۢ",
      textSimple: "ولم يكن له كفوا أحد",
      juz: 30,
      page: 604,
      hizbQuarter: 240,
      sajda: false,
      words: [
        { id: 11, position: 1, textUthmani: "وَلَمۡ", textSimple: "ولم", tajweedRule: "إظهار شفوي" },
        { id: 12, position: 2, textUthmani: "یَكُن", textSimple: "يكن", tajweedRule: "إدغام بغير غنة (نون ساكنة بعدها لام)" },
        { id: 13, position: 3, textUthmani: "لَّهُۥ", textSimple: "له", tajweedRule: "مد صلة صغرى حركتان" },
        { id: 14, position: 4, textUthmani: "كُفُوًا", textSimple: "كفوا", tajweedRule: "ضم الفاء مع التنوين، إظهار حلقي بعدها همزة" },
        { id: 15, position: 5, textUthmani: "أَحَدُۢ", textSimple: "أحد", tajweedRule: "قلقلة كبرى عند الوقف على الدال" }
      ]
    }
  ],

  // 113. سورة الفلق
  113: [
    {
      numberInSurah: 1,
      surahNumber: 113,
      numberInQuran: 6225,
      textUthmani: "قُلۡ أَعُوذُ بِرَبِّ ٱلۡفَلَقِ",
      textSimple: "قل أعوذ برب الفلق",
      juz: 30,
      page: 604,
      hizbQuarter: 240,
      sajda: false,
      words: [
        { id: 1, position: 1, textUthmani: "قُلۡ", textSimple: "قل", tajweedRule: "تفخيم القاف" },
        { id: 2, position: 2, textUthmani: "أَعُوذُ", textSimple: "أعوذ", tajweedRule: "إخراج طرف اللسان في الذال المعجمة" },
        { id: 3, position: 3, textUthmani: "بِرَبِّ", textSimple: "برب", tajweedRule: "تفخيم الراء وتشديد الباء" },
        { id: 4, position: 4, textUthmani: "ٱلۡفَلَقِ", textSimple: "الفلق", tajweedRule: "قلقلة كبرى مع تفخيم القاف عند الوقف" }
      ]
    },
    {
      numberInSurah: 2,
      surahNumber: 113,
      numberInQuran: 6226,
      textUthmani: "مِن شَرِّ مَا خَلَقَ",
      textSimple: "من شر ما خلق",
      juz: 30,
      page: 604,
      hizbQuarter: 240,
      sajda: false,
      words: [
        { id: 5, position: 1, textUthmani: "مِن", textSimple: "من", tajweedRule: "إخفاء حقيقي بغنة مرققة (نون ساكنة بعدها شين)" },
        { id: 6, position: 2, textUthmani: "شَرِّ", textSimple: "شر", tajweedRule: "ترقيق الراء المشددة المكسورة" },
        { id: 7, position: 3, textUthmani: "مَا", textSimple: "ما", tajweedRule: "مد طبيعي حركتان" },
        { id: 8, position: 4, textUthmani: "خَلَقَ", textSimple: "خلق", tajweedRule: "تفخيم الخاء وترقيق اللام وتفخيم وقلقلة القاف" }
      ]
    },
    {
      numberInSurah: 3,
      surahNumber: 113,
      numberInQuran: 6227,
      textUthmani: "وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ",
      textSimple: "ومن شر غاسق إذا وقب",
      juz: 30,
      page: 604,
      hizbQuarter: 240,
      sajda: false,
      words: [
        { id: 9, position: 1, textUthmani: "وَمِن", textSimple: "ومن", tajweedRule: "إخفاء حقيقي بغنة مرققة" },
        { id: 10, position: 2, textUthmani: "شَرِّ", textSimple: "شر", tajweedRule: "ترقيق الراء المكسورة" },
        { id: 11, position: 3, textUthmani: "غَاسِقٍ", textSimple: "غاسق", tajweedRule: "تفخيم الغين، تنوين بعده همزة (إظهار حلقي)" },
        { id: 12, position: 4, textUthmani: "إِذَا", textSimple: "إذا", tajweedRule: "إخراج طرف اللسان في الذال" },
        { id: 13, position: 5, textUthmani: "وَقَبَ", textSimple: "وقب", tajweedRule: "قلقلة كبرى على الباء عند الوقف" }
      ]
    },
    {
      numberInSurah: 4,
      surahNumber: 113,
      numberInQuran: 6228,
      textUthmani: "وَمِن شَرِّ ٱلنَّفَّـٰثَـٰتِ فِی ٱلۡعُقَدِ",
      textSimple: "ومن شر النفاثات في العقد",
      juz: 30,
      page: 604,
      hizbQuarter: 240,
      sajda: false,
      words: [
        { id: 14, position: 1, textUthmani: "وَمِن", textSimple: "ومن", tajweedRule: "إخفاء حقيقي بغنة" },
        { id: 15, position: 2, textUthmani: "شَرِّ", textSimple: "شر", tajweedRule: "ترقيق الراء" },
        { id: 16, position: 3, textUthmani: "ٱلنَّفَّـٰثَـٰتِ", textSimple: "النفاثات", tajweedRule: "غنة أكمل ما تكون في النون المشددة وإخراج الثاء" },
        { id: 17, position: 4, textUthmani: "فِی", textSimple: "في", tajweedRule: "مد طبيعي يسقط وصلاً لالتقاء الساكنين" },
        { id: 18, position: 5, textUthmani: "ٱلۡعُقَدِ", textSimple: "العقد", tajweedRule: "تفخيم القاف وقلقلة كبرى على الدال" }
      ]
    },
    {
      numberInSurah: 5,
      surahNumber: 113,
      numberInQuran: 6229,
      textUthmani: "وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ",
      textSimple: "ومن شر حاسد إذا حسد",
      juz: 30,
      page: 604,
      hizbQuarter: 240,
      sajda: false,
      words: [
        { id: 19, position: 1, textUthmani: "وَمِن", textSimple: "ومن", tajweedRule: "إخفاء حقيقي بغنة" },
        { id: 20, position: 2, textUthmani: "شَرِّ", textSimple: "شر", tajweedRule: "ترقيق الراء" },
        { id: 21, position: 3, textUthmani: "حَاسِدٍ", textSimple: "حاسد", tajweedRule: "إظهار حلقي (تنوين بعده همزة)" },
        { id: 22, position: 4, textUthmani: "إِذَا", textSimple: "إذا", tajweedRule: "إخراج اللسان في الذال" },
        { id: 23, position: 5, textUthmani: "حَسَدَ", textSimple: "حسد", tajweedRule: "قلقلة كبرى على الدال عند الوقف" }
      ]
    }
  ],

  // 114. سورة الناس
  114: [
    {
      numberInSurah: 1,
      surahNumber: 114,
      numberInQuran: 6230,
      textUthmani: "قُلۡ أَعُوذُ بِرَبِّ ٱلنَّاسِ",
      textSimple: "قل أعوذ برب الناس",
      juz: 30,
      page: 604,
      hizbQuarter: 240,
      sajda: false,
      words: [
        { id: 1, position: 1, textUthmani: "قُلۡ", textSimple: "قل", tajweedRule: "تفخيم القاف وترقيق اللام" },
        { id: 2, position: 2, textUthmani: "أَعُوذُ", textSimple: "أعوذ", tajweedRule: "إخراج اللسان في الذال" },
        { id: 3, position: 3, textUthmani: "بِرَبِّ", textSimple: "برب", tajweedRule: "تفخيم الراء وتشديد الباء" },
        { id: 4, position: 4, textUthmani: "ٱلنَّاسِ", textSimple: "الناس", tajweedRule: "غنة النون المشددة أكمل ما تكون ومد عارض للسكون" }
      ]
    },
    {
      numberInSurah: 2,
      surahNumber: 114,
      numberInQuran: 6231,
      textUthmani: "مَلِكِ ٱلنَّاسِ",
      textSimple: "ملك الناس",
      juz: 30,
      page: 604,
      hizbQuarter: 240,
      sajda: false,
      words: [
        { id: 5, position: 1, textUthmani: "مَلِكِ", textSimple: "ملك", tajweedRule: "كسر اللام والكاف بلا إشباع" },
        { id: 6, position: 2, textUthmani: "ٱلنَّاسِ", textSimple: "الناس", tajweedRule: "غنة أكمل ما تكون في النون المشددة" }
      ]
    },
    {
      numberInSurah: 3,
      surahNumber: 114,
      numberInQuran: 6232,
      textUthmani: "إِلَـٰهِ ٱلنَّاسِ",
      textSimple: "إله الناس",
      juz: 30,
      page: 604,
      hizbQuarter: 240,
      sajda: false,
      words: [
        { id: 7, position: 1, textUthmani: "إِلَـٰهِ", textSimple: "إله", tajweedRule: "مد طبيعي حركتان وهمس الهاء" },
        { id: 8, position: 2, textUthmani: "ٱلنَّاسِ", textSimple: "الناس", tajweedRule: "غنة أكمل ما تكون ومد عارض" }
      ]
    },
    {
      numberInSurah: 4,
      surahNumber: 114,
      numberInQuran: 6233,
      textUthmani: "مِن شَرِّ ٱلۡوَسۡوَاسِ ٱلۡخَنَّاسِ",
      textSimple: "من شر الوسواس الخناس",
      juz: 30,
      page: 604,
      hizbQuarter: 240,
      sajda: false,
      words: [
        { id: 9, position: 1, textUthmani: "مِن", textSimple: "من", tajweedRule: "إخفاء حقيقي بغنة مرققة" },
        { id: 10, position: 2, textUthmani: "شَرِّ", textSimple: "شر", tajweedRule: "ترقيق الراء المكسورة" },
        { id: 11, position: 3, textUthmani: "ٱلۡوَسۡوَاسِ", textSimple: "الوسواس", tajweedRule: "همس وصفير السين" },
        { id: 12, position: 4, textUthmani: "ٱلۡخَنَّاسِ", textSimple: "الخناس", tajweedRule: "تفخيم الخاء وغنة النون المشددة أكمل ما تكون" }
      ]
    },
    {
      numberInSurah: 5,
      surahNumber: 114,
      numberInQuran: 6234,
      textUthmani: "ٱلَّذِی یُوَسۡوِسُ فِی صُدُورِ ٱلنَّاسِ",
      textSimple: "الذي يوسوس في صدور الناس",
      juz: 30,
      page: 604,
      hizbQuarter: 240,
      sajda: false,
      words: [
        { id: 13, position: 1, textUthmani: "ٱلَّذِی", textSimple: "الذي", tajweedRule: "إخراج اللسان في الذال" },
        { id: 14, position: 2, textUthmani: "یُوَسۡوِسُ", textSimple: "يوسوس", tajweedRule: "بيان همس وصفير السين" },
        { id: 15, position: 3, textUthmani: "فِی", textSimple: "في", tajweedRule: "مد طبيعي حركتان" },
        { id: 16, position: 4, textUthmani: "صُدُورِ", textSimple: "صدور", tajweedRule: "تفخيم الصاد وترقيق الدال والراء المكسورة" },
        { id: 17, position: 5, textUthmani: "ٱلنَّاسِ", textSimple: "الناس", tajweedRule: "غنة أكمل ما تكون ومد عارض" }
      ]
    },
    {
      numberInSurah: 6,
      surahNumber: 114,
      numberInQuran: 6235,
      textUthmani: "مِنَ ٱلۡجِنَّةِ وَٱلنَّاسِ",
      textSimple: "من الجنة والناس",
      juz: 30,
      page: 604,
      hizbQuarter: 240,
      sajda: false,
      words: [
        { id: 18, position: 1, textUthmani: "مِنَ", textSimple: "من", tajweedRule: "فتح النون منعًا لالتقاء الساكنين" },
        { id: 19, position: 2, textUthmani: "ٱلۡجِنَّةِ", textSimple: "الجنة", tajweedRule: "غنة النون المشددة أكمل ما تكون" },
        { id: 20, position: 3, textUthmani: "وَٱلنَّاسِ", textSimple: "والناس", tajweedRule: "غنة النون المشددة ومد عارض عند الوقف" }
      ]
    }
  ],

  // 108. سورة الكوثر
  108: [
    {
      numberInSurah: 1,
      surahNumber: 108,
      numberInQuran: 6205,
      textUthmani: "إِنَّاۤ أَعۡطَیۡنَـٰكَ ٱلۡكَوۡثَرَ",
      textSimple: "إنا أعطيناك الكوثر",
      juz: 30,
      page: 602,
      hizbQuarter: 240,
      sajda: false,
      words: [
        { id: 1, position: 1, textUthmani: "إِنَّاۤ", textSimple: "إنا", tajweedRule: "غنة مشددة أكمل ما تكون + مد جائز منفصل 4 حركات" },
        { id: 2, position: 2, textUthmani: "أَعۡطَیۡنَـٰكَ", textSimple: "أعطيناك", tajweedRule: "ترقيق الهمزة، تفخيم وإطباق الطاء، ترقيق الياء والكاف" },
        { id: 3, position: 3, textUthmani: "ٱلۡكَوۡثَرَ", textSimple: "الكوثر", tajweedRule: "إخراج اللسان في الثاء وتفخيم الراء الموقوف عليها" }
      ]
    },
    {
      numberInSurah: 2,
      surahNumber: 108,
      numberInQuran: 6206,
      textUthmani: "فَصَلِّ لِرَبِّكَ وَٱنۡحَرۡ",
      textSimple: "فصل لربك وانحر",
      juz: 30,
      page: 602,
      hizbQuarter: 240,
      sajda: false,
      words: [
        { id: 4, position: 1, textUthmani: "فَصَلِّ", textSimple: "فصل", tajweedRule: "تفخيم الصاد وترقيق الفاء واللام المشددة" },
        { id: 5, position: 2, textUthmani: "لِرَبِّكَ", textSimple: "لربك", tajweedRule: "تفخيم الراء" },
        { id: 6, position: 3, textUthmani: "وَٱنۡحَرۡ", textSimple: "وانحر", tajweedRule: "إظهار حلقي (نون ساكنة بعدها حاء) وتفخيم الراء ساكنة بعد فتح" }
      ]
    },
    {
      numberInSurah: 3,
      surahNumber: 108,
      numberInQuran: 6207,
      textUthmani: "إِنَّ شَانِئَكَ هُوَ ٱلۡأَبۡتَرُ",
      textSimple: "إن شانئك هو الأبتر",
      juz: 30,
      page: 602,
      hizbQuarter: 240,
      sajda: false,
      words: [
        { id: 7, position: 1, textUthmani: "إِنَّ", textSimple: "إن", tajweedRule: "غنة أكمل ما تكون في النون المشددة" },
        { id: 8, position: 2, textUthmani: "شَانِئَكَ", textSimple: "شانئك", tajweedRule: "تحقيق الهمزة المفتوحة" },
        { id: 9, position: 3, textUthmani: "هُوَ", textSimple: "هو", tajweedRule: "ضم الهاء وفتح الواو" },
        { id: 10, position: 4, textUthmani: "ٱلۡأَبۡتَرُ", textSimple: "الأبتر", tajweedRule: "قلقلة صغرى في الباء، وتفخيم الراء وقفا" }
      ]
    }
  ],

  // 103. سورة العصر
  103: [
    {
      numberInSurah: 1,
      surahNumber: 103,
      numberInQuran: 6177,
      textUthmani: "وَٱلۡعَصۡرِ",
      textSimple: "والعصر",
      juz: 30,
      page: 601,
      hizbQuarter: 240,
      sajda: false,
      words: [
        { id: 1, position: 1, textUthmani: "وَٱلۡعَصۡرِ", textSimple: "والعصر", tajweedRule: "تفخيم وإطباق الصاد الساكنة وترقيق الراء وصلاً وتفخيمها وقفاً بعد ساكن صحيح وقبله فتح" }
      ]
    },
    {
      numberInSurah: 2,
      surahNumber: 103,
      numberInQuran: 6178,
      textUthmani: "إِنَّ ٱلۡإِنسَـٰنَ لَفِی خُسۡرٍ",
      textSimple: "إن الإنسان لفي خسر",
      juz: 30,
      page: 601,
      hizbQuarter: 240,
      sajda: false,
      words: [
        { id: 2, position: 1, textUthmani: "إِنَّ", textSimple: "إن", tajweedRule: "غنة مشددة أكمل ما تكون" },
        { id: 3, position: 2, textUthmani: "ٱلۡإِنسَـٰنَ", textSimple: "الإنسان", tajweedRule: "إخفاء حقيقي بغنة مرققة (نون ساكنة بعدها سين)" },
        { id: 4, position: 3, textUthmani: "لَفِی", textSimple: "لفي", tajweedRule: "مد طبيعي حركتان" },
        { id: 5, position: 4, textUthmani: "خُسۡرٍ", textSimple: "خسر", tajweedRule: "همس السين وتفخيم الراء عند الوقف" }
      ]
    },
    {
      numberInSurah: 3,
      surahNumber: 103,
      numberInQuran: 6179,
      textUthmani: "إِلَّا ٱلَّذِینَ ءَامَنُوا۟ وَعَمِلُوا۟ ٱلصَّـٰلِحَـٰتِ وَتَوَاصَوۡا۟ بِٱلۡحَقِّ وَتَوَاصَوۡا۟ بِٱلصَّبۡرِ",
      textSimple: "إلا الذين آمنوا وعملوا الصالحات وتواصوا بالحق وتواصوا بالصبر",
      juz: 30,
      page: 601,
      hizbQuarter: 240,
      sajda: false,
      words: [
        { id: 6, position: 1, textUthmani: "إِلَّا", textSimple: "إلا", tajweedRule: "تشديد اللام" },
        { id: 7, position: 2, textUthmani: "ٱلَّذِینَ", textSimple: "الذين", tajweedRule: "إخراج اللسان في الذال" },
        { id: 8, position: 3, textUthmani: "ءَامَنُوا۟", textSimple: "آمنوا", tajweedRule: "مد بدل حركتان" },
        { id: 9, position: 4, textUthmani: "وَعَمِلُوا۟", textSimple: "وعملوا", tajweedRule: "كسر الميم وسقوط الواو وصلاً" },
        { id: 10, position: 5, textUthmani: "ٱلصَّـٰلِحَـٰتِ", textSimple: "الصالحات", tajweedRule: "تفخيم وإطباق الصاد وهمس التاء عند الوقف" },
        { id: 11, position: 6, textUthmani: "وَتَوَاصَوۡا۟", textSimple: "وتواصوا", tajweedRule: "واو لين غير مدية" },
        { id: 12, position: 7, textUthmani: "بِٱلۡحَقِّ", textSimple: "بالحق", tajweedRule: "قلقلة أكبر ما تكون عند الوقف على القاف المشددة" },
        { id: 13, position: 8, textUthmani: "وَتَوَاصَوۡا۟", textSimple: "وتواصوا", tajweedRule: "تفخيم الصاد وترقيق الواو" },
        { id: 14, position: 9, textUthmani: "بِٱلصَّبۡرِ", textSimple: "بالصبر", tajweedRule: "قلقلة صغرى في الباء، وتفخيم الراء وقفا بعد ساكن" }
      ]
    }
  ],

  // 110. سورة النصر
  110: [
    {
      numberInSurah: 1,
      surahNumber: 110,
      numberInQuran: 6211,
      textUthmani: "إِذَا جَاۤءَ نَصۡرُ ٱللَّهِ وَٱلۡفَتۡحُ",
      textSimple: "إذا جاء نصر الله والفتح",
      juz: 30,
      page: 603,
      hizbQuarter: 240,
      sajda: false,
      words: [
        { id: 1, position: 1, textUthmani: "إِذَا", textSimple: "إذا", tajweedRule: "إخراج طرف اللسان في الذال" },
        { id: 2, position: 2, textUthmani: "جَاۤءَ", textSimple: "جاء", tajweedRule: "مد واجب متصل 4 أو 5 حركات" },
        { id: 3, position: 3, textUthmani: "نَصۡرُ", textSimple: "نصر", tajweedRule: "ترقيق النون وتفخيم الصاد والراء" },
        { id: 4, position: 4, textUthmani: "ٱللَّهِ", textSimple: "الله", tajweedRule: "تفخيم لام لفظ الجلالة بعد الضم" },
        { id: 5, position: 5, textUthmani: "وَٱلۡفَتۡحُ", textSimple: "والفتح", tajweedRule: "همس التاء ورخاوة الحاء عند الوقف" }
      ]
    },
    {
      numberInSurah: 2,
      surahNumber: 110,
      numberInQuran: 6212,
      textUthmani: "وَرَأَیۡتَ ٱلنَّاسَ یَدۡخُلُونَ فِی دِینِ ٱللَّهِ أَفۡوَاجࣰا",
      textSimple: "ورأيت الناس يدخلون في دين الله أفواجا",
      juz: 30,
      page: 603,
      hizbQuarter: 240,
      sajda: false,
      words: [
        { id: 6, position: 1, textUthmani: "وَرَأَیۡتَ", textSimple: "ورأيت", tajweedRule: "تفخيم الراء وتحقيق الهمزة" },
        { id: 7, position: 2, textUthmani: "ٱلنَّاسَ", textSimple: "الناس", tajweedRule: "غنة أكمل ما تكون في النون المشددة" },
        { id: 8, position: 3, textUthmani: "یَدۡخُلُونَ", textSimple: "يدخلون", tajweedRule: "قلقلة صغرى في الدال وتفخيم الخاء" },
        { id: 9, position: 4, textUthmani: "فِی", textSimple: "في", tajweedRule: "مد طبيعي حركتان" },
        { id: 10, position: 5, textUthmani: "دِینِ", textSimple: "دين", tajweedRule: "ترقيق الدال" },
        { id: 11, position: 6, textUthmani: "ٱللَّهِ", textSimple: "الله", tajweedRule: "ترقيق لام الجلالة بعد الكسر" },
        { id: 12, position: 7, textUthmani: "أَفۡوَاجࣰا", textSimple: "أفواجا", tajweedRule: "مد عوض حركتان عند الوقف، إخفاء بغنة وصلا" }
      ]
    },
    {
      numberInSurah: 3,
      surahNumber: 110,
      numberInQuran: 6213,
      textUthmani: "فَسَبِّحۡ بِحَمۡدِ رَبِّكَ وَٱسۡتَغۡفِرۡهُۚ إِنَّهُۥ كَانَ تَوَّابَۢا",
      textSimple: "فسبح بحمد ربك واستغفره إنه كان توابا",
      juz: 30,
      page: 603,
      hizbQuarter: 240,
      sajda: false,
      words: [
        { id: 13, position: 1, textUthmani: "فَسَبِّحۡ", textSimple: "فسبح", tajweedRule: "تشديد الباء وهمس الحاء" },
        { id: 14, position: 2, textUthmani: "بِحَمۡدِ", textSimple: "بحمد", tajweedRule: "إظهار الميم الساكنة" },
        { id: 15, position: 3, textUthmani: "رَبِّكَ", textSimple: "ربك", tajweedRule: "تفخيم الراء" },
        { id: 16, position: 4, textUthmani: "وَٱسۡتَغۡفِرۡهُۚ", textSimple: "واستغفره", tajweedRule: "ترقيق الراء الساكنة بعد كسر أصلي، همس الهاء وقفا" },
        { id: 17, position: 5, textUthmani: "إِنَّهُۥ", textSimple: "إنه", tajweedRule: "غنة مشددة ومد صلة صغرى" },
        { id: 18, position: 6, textUthmani: "كَانَ", textSimple: "كان", tajweedRule: "مد طبيعي" },
        { id: 19, position: 7, textUthmani: "تَوَّابَۢا", textSimple: "توابا", tajweedRule: "مد عوض حركتان عند الوقف" }
      ]
    }
  ],

  // 97. سورة القدر
  97: [
    {
      numberInSurah: 1,
      surahNumber: 97,
      numberInQuran: 6126,
      textUthmani: "إِنَّاۤ أَنزَلۡنَـٰهُ فِی لَیۡلَةِ ٱلۡقَدۡرِ",
      textSimple: "إنا أنزلناه في ليلة القدر",
      juz: 30,
      page: 598,
      hizbQuarter: 239,
      sajda: false,
      words: [
        { id: 1, position: 1, textUthmani: "إِنَّاۤ", textSimple: "إنا", tajweedRule: "غنة أكمل ما تكون + مد جائز منفصل 4 حركات" },
        { id: 2, position: 2, textUthmani: "أَنزَلۡنَـٰهُ", textSimple: "أنزلناه", tajweedRule: "إخفاء حقيقي بغنة مرققة (نون ساكنة بعدها زاي)" },
        { id: 3, position: 3, textUthmani: "فِی", textSimple: "في", tajweedRule: "مد طبيعي حركتان" },
        { id: 4, position: 4, textUthmani: "لَیۡلَةِ", textSimple: "ليلة", tajweedRule: "ياء لين" },
        { id: 5, position: 5, textUthmani: "ٱلۡقَدۡرِ", textSimple: "القدر", tajweedRule: "قلقلة صغرى في الدال وتفخيم الراء وقفا" }
      ]
    },
    {
      numberInSurah: 2,
      surahNumber: 97,
      numberInQuran: 6127,
      textUthmani: "وَمَاۤ أَدۡرَىٰكَ مَا لَیۡلَةُ ٱلۡقَدۡرِ",
      textSimple: "وما أدراك ما ليلة القدر",
      juz: 30,
      page: 598,
      hizbQuarter: 239,
      sajda: false,
      words: [
        { id: 6, position: 1, textUthmani: "وَمَاۤ", textSimple: "وما", tajweedRule: "مد جائز منفصل 4 حركات" },
        { id: 7, position: 2, textUthmani: "أَدۡرَىٰكَ", textSimple: "أدراك", tajweedRule: "قلقلة صغرى في الدال وتفخيم الراء" },
        { id: 8, position: 3, textUthmani: "مَا", textSimple: "ما", tajweedRule: "مد طبيعي" },
        { id: 9, position: 4, textUthmani: "لَیۡلَةُ", textSimple: "ليلة", tajweedRule: "ياء لين" },
        { id: 10, position: 5, textUthmani: "ٱلۡقَدۡرِ", textSimple: "القدر", tajweedRule: "قلقلة صغرى وتفخيم الراء وقفا" }
      ]
    },
    {
      numberInSurah: 3,
      surahNumber: 97,
      numberInQuran: 6128,
      textUthmani: "لَیۡلَةُ ٱلۡقَدۡرِ خَیۡرࣱ مِّنۡ أَلۡفِ شَهۡرࣲ",
      textSimple: "ليلة القدر خير من ألف شهر",
      juz: 30,
      page: 598,
      hizbQuarter: 239,
      sajda: false,
      words: [
        { id: 11, position: 1, textUthmani: "لَیۡلَةُ", textSimple: "ليلة", tajweedRule: "ياء لين" },
        { id: 12, position: 2, textUthmani: "ٱلۡقَدۡرِ", textSimple: "القدر", tajweedRule: "قلقلة الدال" },
        { id: 13, position: 3, textUthmani: "خَیۡرࣱ", textSimple: "خير", tajweedRule: "تفخيم الخاء، تنوين بعده ميم (إدغام بغنة كامل)" },
        { id: 14, position: 4, textUthmani: "مِّنۡ", textSimple: "من", tajweedRule: "إظهار حلقي للنون الساكنة بعدها همزة" },
        { id: 15, position: 5, textUthmani: "أَلۡفِ", textSimple: "ألف", tajweedRule: "توسط اللام" },
        { id: 16, position: 6, textUthmani: "شَهۡرࣲ", textSimple: "شهر", tajweedRule: "همس الهاء وتفخيم الراء وقفا" }
      ]
    },
    {
      numberInSurah: 4,
      surahNumber: 97,
      numberInQuran: 6129,
      textUthmani: "تَنَزَّلُ ٱلۡمَلَـٰۤىِٕكَةُ وَٱلرُّوحُ فِیهَا بِإِذۡنِ رَبِّهِم مِّن كُلِّ أَمۡرࣲ",
      textSimple: "تنزل الملائكة والروح فيها بإذن ربهم من كل أمر",
      juz: 30,
      page: 598,
      hizbQuarter: 239,
      sajda: false,
      words: [
        { id: 17, position: 1, textUthmani: "تَنَزَّلُ", textSimple: "تنزل", tajweedRule: "تشديد الزاي" },
        { id: 18, position: 2, textUthmani: "ٱلۡمَلَـٰۤىِٕكَةُ", textSimple: "الملائكة", tajweedRule: "مد واجب متصل 4 أو 5 حركات" },
        { id: 19, position: 3, textUthmani: "وَٱلرُّوحُ", textSimple: "والروح", tajweedRule: "تفخيم الراء المشددة المضمومة" },
        { id: 20, position: 4, textUthmani: "فِیهَا", textSimple: "فيها", tajweedRule: "مد طبيعي" },
        { id: 21, position: 5, textUthmani: "بِإِذۡنِ", textSimple: "بإذن", tajweedRule: "إخراج طرف اللسان في الذال" },
        { id: 22, position: 6, textUthmani: "رَبِّهِم", textSimple: "ربهم", tajweedRule: "إدغام متماثلين صغير (ميم ساكنة بعدها ميم) بغنة حركتين" },
        { id: 23, position: 7, textUthmani: "مِّن", textSimple: "من", tajweedRule: "إخفاء حقيقي بغنة مرققة قبل الكاف" },
        { id: 24, position: 8, textUthmani: "كُلِّ", textSimple: "كل", tajweedRule: "تشديد اللام" },
        { id: 25, position: 9, textUthmani: "أَمۡرࣲ", textSimple: "أمر", tajweedRule: "إظهار الميم الساكنة وتفخيم الراء وقفا" }
      ]
    },
    {
      numberInSurah: 5,
      surahNumber: 97,
      numberInQuran: 6130,
      textUthmani: "سَلَـٰمٌ هِیَ حَتَّىٰ مَطۡلَعِ ٱلۡفَجۡرِ",
      textSimple: "سلام هي حتى مطلع الفجر",
      juz: 30,
      page: 598,
      hizbQuarter: 239,
      sajda: false,
      words: [
        { id: 26, position: 1, textUthmani: "سَلَـٰمٌ", textSimple: "سلام", tajweedRule: "إظهار حلقي (تنوين بعده هاء)" },
        { id: 27, position: 2, textUthmani: "هِیَ", textSimple: "هي", tajweedRule: "كسر الهاء وفتح الياء" },
        { id: 28, position: 3, textUthmani: "حَتَّىٰ", textSimple: "حتى", tajweedRule: "تشديد التاء ومد طبيعي" },
        { id: 29, position: 4, textUthmani: "مَطۡلَعِ", textSimple: "مطلع", tajweedRule: "قلقلة صغرى في الطاء وتفخيمها" },
        { id: 30, position: 5, textUthmani: "ٱلۡفَجۡرِ", textSimple: "الفجر", tajweedRule: "قلقلة صغرى في الجيم وتفخيم الراء وقفا بعد ساكن مقلقل" }
      ]
    }
  ]
};
