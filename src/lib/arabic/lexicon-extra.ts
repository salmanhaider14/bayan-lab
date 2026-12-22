/**
 * Extended classical Arabic root lexicon (merged into CLASSICAL_LEXICON).
 * Covers high-frequency Quranic, poetic, philosophical, grammatical, and Urdu-cognate roots.
 */

import type { LexiconRoot } from "./lexicon";

export const EXTRA_CLASSICAL_LEXICON: LexiconRoot[] = [
  {
    root: "ذكر",
    coreMeaning: "to remember, recall, mention, commemorate",
    semanticField: "Poetry & Aesthetics",
    classicalNote: "In pre-Islamic odes, dhikrā opens memory of the vanished beloved (as in Imruʾ al-Qays).",
    urduCognates: "ذکر (zikr — mention/remembrance), تذکرہ (tazkira — account/biography), مذکور (mazkūr — mentioned)",
    derivatives: [
      { lemma: "ذكرى", voweled: "ذِكْرَى", pattern: "فِعْلَى", pos: "noun", gloss: "memory, remembrance" },
      { lemma: "ذكر", voweled: "ذَكَرَ", pattern: "فَعَلَ", pos: "verb", gloss: "to mention, recall", form: "Form I" },
      { lemma: "مذكور", voweled: "مَذْكُورٌ", pattern: "مَفْعُول", pos: "noun", gloss: "aforementioned" },
    ],
  },
  {
    root: "نزل",
    coreMeaning: "to descend, alight, encamp; revelation",
    semanticField: "Classical Poetry",
    urduCognates: "منزل (manzil — destination/stage), نزول (nuzūl — descent), نازل (nāzil — descending)",
    derivatives: [
      { lemma: "منزل", voweled: "مَنْزِلٌ", pattern: "مَفْعِل", pos: "noun", gloss: "dwelling, encampment, station" },
      { lemma: "نزل", voweled: "نَزَلَ", pattern: "فَعَلَ", pos: "verb", gloss: "to descend, alight", form: "Form I" },
      { lemma: "تنزيل", voweled: "تَنْزِيلٌ", pattern: "تَفْعِيل", pos: "noun", gloss: "sending down, revelation", form: "Form II" },
    ],
  },
  {
    root: "بكي",
    coreMeaning: "to weep, lament, shed tears",
    semanticField: "Poetry & Aesthetics",
    classicalNote: "Defective final root (ناقص يائي): قِفَا نَبْكِ — jussive plural response to the dual imperative قِفَا.",
    derivatives: [
      { lemma: "بكى", voweled: "بَكَى", pattern: "فَعَلَ", pos: "verb", gloss: "to weep", form: "Form I" },
      { lemma: "بكاء", voweled: "بُكَاءٌ", pattern: "فُعَال", pos: "noun", gloss: "weeping, lamentation" },
    ],
  },
  {
    root: "وقف",
    coreMeaning: "to stop, pause, stand still, dedicate",
    semanticField: "Classical Poetry",
    classicalNote: "Assimilated root (مثال واوي): the initial و drops in the command قِفْ / قِفَا ('halt!').",
    urduCognates: "وقف (waqf — endowment), وقوف (wuqūf — standing/awareness), موقف (mawqif — stance), واقف (wāqif — acquainted)",
    derivatives: [
      { lemma: "وقف", voweled: "وَقَفَ", pattern: "فَعَلَ", pos: "verb", gloss: "to stop, stand", form: "Form I" },
      { lemma: "موقف", voweled: "مَوْقِفٌ", pattern: "مَفْعِل", pos: "noun", gloss: "stance, station, situation" },
    ],
  },
  {
    root: "مدن",
    coreMeaning: "to dwell in a city, civilize; urban society",
    semanticField: "Philosophy & Logic",
    classicalNote: "Central to al-Fārābī & Ibn Khaldūn: الْإِنْسَانُ مَدَنِيٌّ بِالطَّبْعِ ('humans are civic/social by nature').",
    urduCognates: "مدنیت / تمدن (tamaddun — civilization), مدنی (madanī — civic/urban)",
    derivatives: [
      { lemma: "مدني", voweled: "مَدَنِيٌّ", pattern: "فَعَلِيّ", pos: "noun", gloss: "civic, social, urban" },
      { lemma: "مدينة", voweled: "مَدِينَةٌ", pattern: "فَعِيلَة", pos: "noun", gloss: "city, polis" },
      { lemma: "تمدن", voweled: "تَمَدُّنٌ", pattern: "تَفَعُّل", pos: "noun", gloss: "civilization", form: "Form V" },
    ],
  },
  {
    root: "طبع",
    coreMeaning: "to stamp, imprint; innate nature, disposition",
    semanticField: "Philosophy & Ethics",
    urduCognates: "طبع / طبیعت (ṭabīʿat — nature/temperament), طباعت (ṭibāʿat — printing)",
    derivatives: [
      { lemma: "طبع", voweled: "طَبْعٌ", pattern: "فَعْل", pos: "noun", gloss: "innate nature, temperament, print" },
      { lemma: "طبيعة", voweled: "طَبِيعَةٌ", pattern: "فَعِيلَة", pos: "noun", gloss: "nature, constitution" },
    ],
  },
  {
    root: "صوب",
    coreMeaning: "to aim straight, hit the mark; correctness, right",
    semanticField: "Knowledge & Logic",
    urduCognates: "صواب (ṣawāb — correctness/reward), مصیبت (muṣībat — calamity that strikes)",
    derivatives: [
      { lemma: "صواب", voweled: "صَوَابٌ", pattern: "فَعَال", pos: "noun", gloss: "what is right, correct judgment" },
      { lemma: "أصاب", voweled: "أَصَابَ", pattern: "أَفْعَلَ", pos: "verb", gloss: "to hit the mark, be right", form: "Form IV" },
    ],
  },
  {
    root: "خطأ",
    coreMeaning: "to miss the mark, err, be mistaken",
    semanticField: "Knowledge & Logic",
    classicalNote: "Symmetric opposite of صَوَاب in classical debate (al-Shāfiʿī's famed maxim on epistemic humility).",
    urduCognates: "خطا (khaṭā — mistake/error)",
    derivatives: [
      { lemma: "خطأ", voweled: "خَطَأٌ", pattern: "فَعَل", pos: "noun", gloss: "error, mistake" },
      { lemma: "مخطئ", voweled: "مُخْطِئٌ", pattern: "مُفْعِل", pos: "noun", gloss: "mistaken, erring", form: "Form IV" },
    ],
  },
  {
    root: "حمل",
    coreMeaning: "to carry, bear; admit/allow a reading (Form VIII)",
    semanticField: "Knowledge & Logic",
    urduCognates: "حمل (ḥaml — carrying), تحمل (taḥammul — endurance), محتمل (muḥtamal — probable/possible), احتمال (iḥtimāl — probability)",
    derivatives: [
      { lemma: "احتمل", voweled: "اِحْتَمَلَ", pattern: "اِفْتَعَلَ", pos: "verb", gloss: "to admit as possible, bear", form: "Form VIII" },
      { lemma: "احتمال", voweled: "اِحْتِمَالٌ", pattern: "اِفْتِعَال", pos: "noun", gloss: "possibility, probability", form: "Form VIII" },
      { lemma: "محمول", voweled: "مَحْمُولٌ", pattern: "مَفْعُول", pos: "noun", gloss: "predicate (in classical logic)" },
    ],
  },
  {
    root: "شرف",
    coreMeaning: "elevation, high ground, nobility, honor",
    semanticField: "Character & Ethics",
    urduCognates: "شرف (sharaf — honor), شریف (sharīf — noble), اشراف (ashrāf — gentry), تشریف (tashrīf — gracing with presence)",
    derivatives: [
      { lemma: "شرف", voweled: "شَرَفٌ", pattern: "فَعَل", pos: "noun", gloss: "honor, eminence, nobility" },
      { lemma: "شريف", voweled: "شَرِيفٌ", pattern: "فَعِيل", pos: "noun", gloss: "noble, exalted" },
      { lemma: "أشرف", voweled: "أَشْرَفُ", pattern: "أَفْعَل", pos: "noun", gloss: "noblest, loftiest" },
    ],
  },
  {
    root: "قنع",
    coreMeaning: "contentment, satisfaction, being convinced",
    semanticField: "Character & Ethics",
    urduCognates: "قناعت (qanāʿat — contentment), قائل (closely related rhetorical persuasion)",
    derivatives: [
      { lemma: "قنع", voweled: "قَنِعَ", pattern: "فَعِلَ", pos: "verb", gloss: "to be content with", form: "Form I" },
      { lemma: "قناعة", voweled: "قَنَاعَةٌ", pattern: "فَعَالَة", pos: "noun", gloss: "contentment, conviction" },
      { lemma: "إقناع", voweled: "إِقْنَاعٌ", pattern: "إِفْعَال", pos: "noun", gloss: "persuasion", form: "Form IV" },
    ],
  },
  {
    root: "نجم",
    coreMeaning: "to emerge, rise; star, celestial body",
    semanticField: "Poetry & Aesthetics",
    urduCognates: "نجوم / منجم (nujūm / munajjim — stars / astronomer)",
    derivatives: [
      { lemma: "نجم", voweled: "نَجْمٌ", pattern: "فَعْل", pos: "noun", gloss: "star" },
      { lemma: "نجوم", voweled: "نُجُومٌ", pattern: "فُعُول", pos: "noun", gloss: "stars (broken plural)" },
    ],
  },
  {
    root: "غمر",
    coreMeaning: "to engulf, plunge deep; venture boldly (Form III)",
    semanticField: "Classical Poetry",
    derivatives: [
      { lemma: "غامر", voweled: "غَامَرَ", pattern: "فَاعَلَ", pos: "verb", gloss: "to venture boldly, plunge in", form: "Form III" },
      { lemma: "مغامرة", voweled: "مُغَامَرَةٌ", pattern: "مُفَاعَلَة", pos: "noun", gloss: "bold venture, adventure", form: "Form III" },
    ],
  },
  {
    root: "روم",
    coreMeaning: "to seek eagerly, aspire after, intend",
    semanticField: "Classical Poetry",
    classicalNote: "Hollow root ر-و-م: passive participle مَرُوم ('sought / desired') drops the medial glide into و.",
    derivatives: [
      { lemma: "مروم", voweled: "مَرُومٌ", pattern: "مَفْعُول", pos: "noun", gloss: "desired, aspired to" },
      { lemma: "مرام", voweled: "مَرَامٌ", pattern: "مَفْعَل", pos: "noun", gloss: "goal, aspiration" },
    ],
  },
  {
    root: "خشى",
    coreMeaning: "reverent fear, awe combined with knowledge",
    semanticField: "Classical Furūq",
    furuqNote: "Abū Hilāl al-ʿAskarī's al-Furūq: خَشْيَة is awe-struck fear grounded in knowledge of greatness, whereas خَوْف is anxious apprehension of harm.",
    urduCognates: "خشیت (khashyat — reverent awe)",
    derivatives: [
      { lemma: "خشية", voweled: "خَشْيَةٌ", pattern: "فَعْلَة", pos: "noun", gloss: "awe, reverent fear" },
      { lemma: "خشي", voweled: "خَشِيَ", pattern: "فَعِلَ", pos: "verb", gloss: "to stand in awe of", form: "Form I" },
    ],
  },
  {
    root: "خوف",
    coreMeaning: "fear, dread, apprehension of danger",
    semanticField: "Classical Furūq",
    furuqNote: "Contrasts with خَشْيَة (reverence/awe) — خَوْف focuses on perceived weakness before approaching harm.",
    urduCognates: "خوف (khawf — fear), خوفناک (khawfnāk — terrifying)",
    derivatives: [
      { lemma: "خوف", voweled: "خَوْفٌ", pattern: "فَعْل", pos: "noun", gloss: "fear, dread" },
      { lemma: "خائف", voweled: "خَائِفٌ", pattern: "فَاعِل", pos: "noun", gloss: "afraid" },
    ],
  },
  {
    root: "شكر",
    coreMeaning: "gratitude, thankful acknowledgment, appreciation",
    semanticField: "Character & Ethics",
    urduCognates: "شکر (shukr — thanks), شکریہ (shukriya — thank you), شکر گزار (shukr-guzār — grateful)",
    derivatives: [
      { lemma: "شكر", voweled: "شُكْرٌ", pattern: "فُعْل", pos: "noun", gloss: "gratitude, thanks" },
      { lemma: "شاكر", voweled: "شَاكِرٌ", pattern: "فَاعِل", pos: "noun", gloss: "grateful" },
      { lemma: "مشكور", voweled: "مَشْكُورٌ", pattern: "مَفْعُول", pos: "noun", gloss: "thanked, praiseworthy" },
    ],
  },
  {
    root: "حمد",
    coreMeaning: "praise, commendation, noble tribute",
    semanticField: "Character & Ethics",
    furuqNote: "حَمْد praises intrinsic excellence & virtue, whereas شُكْر responds specifically to a favor received.",
    urduCognates: "حمد (ḥamd — praise), محمود (maḥmūd — praised), حمید (ḥamīd — praiseworthy)",
    derivatives: [
      { lemma: "حمد", voweled: "حَمْدٌ", pattern: "فَعْل", pos: "noun", gloss: "praise, gratitude" },
      { lemma: "محمود", voweled: "مَحْمُودٌ", pattern: "مَفْعُول", pos: "noun", gloss: "praised, commendable" },
      { lemma: "حميد", voweled: "حَمِيدٌ", pattern: "فَعِيل", pos: "noun", gloss: "praiseworthy" },
    ],
  },
  {
    root: "سأل",
    coreMeaning: "to ask, question, inquire, request",
    semanticField: "Knowledge & Logic",
    urduCognates: "سوال (sawāl — question), مسئلہ (masʾala — issue/problem), سائل (sāʾil — questioner)",
    derivatives: [
      { lemma: "سؤال", voweled: "سُؤَالٌ", pattern: "فُعَال", pos: "noun", gloss: "question, inquiry" },
      { lemma: "مسألة", voweled: "مَسْأَلَةٌ", pattern: "مَفْعَلَة", pos: "noun", gloss: "issue, proposition, problem" },
      { lemma: "تساؤل", voweled: "تَسَاؤُلٌ", pattern: "تَفَاعُل", pos: "noun", gloss: "mutual/open questioning", form: "Form VI" },
    ],
  },
  {
    root: "جوب",
    coreMeaning: "to hollow/traverse; reply, answer, respond",
    semanticField: "Knowledge & Logic",
    urduCognates: "جواب (jawāb — answer), مجیب (mujīb — responder), مستجاب (mustajāb — answered)",
    derivatives: [
      { lemma: "جواب", voweled: "جَوَابٌ", pattern: "فَعَال", pos: "noun", gloss: "answer, reply" },
      { lemma: "إجابة", voweled: "إِجَابَةٌ", pattern: "إِفَالَة", pos: "noun", gloss: "response", form: "Form IV" },
      { lemma: "استجاب", voweled: "اِسْتَجَابَ", pattern: "اِسْتَفْعَلَ", pos: "verb", gloss: "to respond favorably", form: "Form X" },
    ],
  },
  {
    root: "جمع",
    coreMeaning: "to gather, collect, combine, unite",
    semanticField: "Grammar & Structure",
    urduCognates: "جمع (jamʿ — plural/addition), مجمع (majmaʿ — assembly), مجموعہ (majmūʿa — collection), جامع (jāmiʿ — comprehensive)",
    derivatives: [
      { lemma: "جامع", voweled: "جَامِعٌ", pattern: "فَاعِل", pos: "noun", gloss: "comprehensive, uniting" },
      { lemma: "اجتماع", voweled: "اِجْتِمَاعٌ", pattern: "اِفْتِعَال", pos: "noun", gloss: "gathering, society", form: "Form VIII" },
      { lemma: "مجموع", voweled: "مَجْمُوعٌ", pattern: "مَفْعُول", pos: "noun", gloss: "sum, totality" },
    ],
  },
  {
    root: "رسم",
    coreMeaning: "to trace, mark, outline; description (in logic)",
    semanticField: "Knowledge & Logic",
    classicalNote: "In classical manṭiq, رَسْم describes a thing by its accidental properties (khāṣṣa), contrasting with حَدّ (essential definition).",
    urduCognates: "رسم (rasm — custom/drawing), مرسوم (marsūm — decreed/drawn)",
    derivatives: [
      { lemma: "رسم", voweled: "رَسْمٌ", pattern: "فَعْل", pos: "noun", gloss: "trace, sketch, descriptive definition" },
      { lemma: "رسمي", voweled: "رَسْمِيٌّ", pattern: "فَعَلِيّ", pos: "noun", gloss: "formal, official" },
    ],
  },
  {
    root: "صور",
    coreMeaning: "to shape, form, conceptualize, picture",
    semanticField: "Knowledge & Logic",
    classicalNote: "In Ibn Sīnā & al-Ghazālī, taṣawwur (conceptualization) and taṣdīq (judgment/assent) are the two halves of all knowledge.",
    urduCognates: "تصور (taṣawwur — concept/imagination), تصویر (taṣwīr — image), صورت (ṣūrat — form)",
    derivatives: [
      { lemma: "تصور", voweled: "تَصَوُّرٌ", pattern: "تَفَعُّل", pos: "noun", gloss: "conceptualization, mental form", form: "Form V" },
      { lemma: "صورة", voweled: "صُورَةٌ", pattern: "فُعْلَة", pos: "noun", gloss: "form, shape, image" },
    ],
  },
  {
    root: "خبر",
    coreMeaning: "news, report, experience; predicate (in naḥw)",
    semanticField: "Grammar & Structure",
    urduCognates: "خبر (khabar — news), اخبار (akhbār — newspaper), تجربہ (related), خبردار (khabardār — alert)",
    derivatives: [
      { lemma: "خبر", voweled: "خَبَرٌ", pattern: "فَعَل", pos: "noun", gloss: "predicate (grammar), news, report" },
      { lemma: "أخبار", voweled: "أَخْبَارٌ", pattern: "أَفْعَال", pos: "noun", gloss: "reports, chronicles" },
      { lemma: "خبرة", voweled: "خِبْرَةٌ", pattern: "فِعْلَة", pos: "noun", gloss: "experience, mastery" },
    ],
  },
  {
    root: "بدء",
    coreMeaning: "to begin, initiate, start; subject (mubtadaʾ)",
    semanticField: "Grammar & Structure",
    urduCognates: "ابتدا (ibtidā — beginning), مبدا (mabdaʾ — principle/origin)",
    derivatives: [
      { lemma: "مبتدأ", voweled: "مُبْتَدَأٌ", pattern: "مُفْتَعَل", pos: "noun", gloss: "subject of nominal clause", form: "Form VIII" },
      { lemma: "مبدأ", voweled: "مَبْدَأٌ", pattern: "مَفْعَل", pos: "noun", gloss: "principle, starting point" },
      { lemma: "ابتداء", voweled: "اِبْتِدَاءٌ", pattern: "اِفْتِعَال", pos: "noun", gloss: "beginning, outset", form: "Form VIII" },
    ],
  },
  {
    root: "عرب",
    coreMeaning: "to express clearly, decline grammatically (iʿrāb)",
    semanticField: "Grammar & Structure",
    classicalNote: "Form IV أَعْرَبَ literally means 'to make one's speech lucid' — hence iʿrāb (case endings that remove ambiguity!).",
    urduCognates: "اعراب (iʿrāb — diacritics/vowel marks), عربی (ʿarabī — Arabic)",
    derivatives: [
      { lemma: "إعراب", voweled: "إِعْرَابٌ", pattern: "إِفْعَال", pos: "noun", gloss: "grammatical inflection / parsing", form: "Form IV" },
      { lemma: "معرب", voweled: "مُعْرَبٌ", pattern: "مُفْعَل", pos: "noun", gloss: "declinable, inflected", form: "Form IV" },
      { lemma: "عربي", voweled: "عَرَبِيٌّ", pattern: "فَعَلِيّ", pos: "noun", gloss: "Arab, Arabic" },
    ],
  },
  {
    root: "بني",
    coreMeaning: "to build, construct; fixed/indeclinable (mabnī)",
    semanticField: "Grammar & Structure",
    urduCognates: "بنیاد (bunyād — foundation), مبنی (mabnī — based on), تعمیر (related)",
    derivatives: [
      { lemma: "مبني", voweled: "مَبْنِيٌّ", pattern: "مَفْعُول", pos: "noun", gloss: "indeclinable (syntax), built" },
      { lemma: "بناء", voweled: "بِنَاءٌ", pattern: "فِعَال", pos: "noun", gloss: "structure, indeclinability" },
    ],
  },
  {
    root: "قنط",
    coreMeaning: "despair, losing hope",
    semanticField: "Character & Ethics",
    derivatives: [
      { lemma: "قنوط", voweled: "قُنُوطٌ", pattern: "فُعُول", pos: "noun", gloss: "despair" },
    ],
  },
  {
    root: "رجو",
    coreMeaning: "to hope, expect earnestly, anticipate",
    semanticField: "Character & Ethics",
    urduCognates: "رجا (rajā — hope), مرجع (different root r-j-ʿ)",
    derivatives: [
      { lemma: "رجاء", voweled: "رَجَاءٌ", pattern: "فَعَال", pos: "noun", gloss: "hope, request" },
      { lemma: "رجا", voweled: "رَجَا", pattern: "فَعَلَ", pos: "verb", gloss: "to hope for", form: "Form I" },
    ],
  },
  {
    root: "أدب",
    coreMeaning: "refinement, discipline, literature, etiquette",
    semanticField: "Literature & Writing",
    urduCognates: "ادب (adab — literature/respect), ادیب (adīb — writer), مؤدب (muʾaddab — polite)",
    derivatives: [
      { lemma: "أدب", voweled: "أَدَبٌ", pattern: "فَعَل", pos: "noun", gloss: "literature, refinement, ethos" },
      { lemma: "أديب", voweled: "أَدِيبٌ", pattern: "فَعِيل", pos: "noun", gloss: "litterateur, refined scholar" },
      { lemma: "تأديب", voweled: "تَأْدِيبٌ", pattern: "تَفْعِيل", pos: "noun", gloss: "education, discipline", form: "Form II" },
    ],
  },
  {
    root: "وحي",
    coreMeaning: "swift subtle indication, inspiration, revelation",
    semanticField: "Rhetoric & Epistemology",
    urduCognates: "وحی (waḥī — revelation)",
    derivatives: [
      { lemma: "وحي", voweled: "وَحْيٌ", pattern: "فَعْل", pos: "noun", gloss: "revelation, inspiration" },
    ],
  },
  {
    root: "وقت",
    coreMeaning: "appointed time, moment, period",
    semanticField: "Philosophy & Ethics",
    urduCognates: "وقت (waqt — time), اوقات (awqāt — times), مؤقت (muʾaqqat — temporary)",
    derivatives: [
      { lemma: "وقت", voweled: "وَقْتٌ", pattern: "فَعْل", pos: "noun", gloss: "time, moment" },
      { lemma: "أوقات", voweled: "أَوْقَاتٌ", pattern: "أَفْعَال", pos: "noun", gloss: "times, seasons" },
    ],
  },
  {
    root: "سير",
    coreMeaning: "to walk, journey, proceed; conduct, biography",
    semanticField: "Literature & Writing",
    urduCognates: "سیر (sair — stroll/journey), سیرت (sīrat — character/biography), مسافر (different root s-f-r)",
    derivatives: [
      { lemma: "سيرة", voweled: "سِيرَةٌ", pattern: "فِعْلَة", pos: "noun", gloss: "biography, life-course" },
      { lemma: "مسيرة", voweled: "مَسِيرَةٌ", pattern: "مَفْعِلَة", pos: "noun", gloss: "march, trajectory" },
    ],
  },
  {
    root: "سفر",
    coreMeaning: "to uncover, unveil; journey; written tome (sifr)",
    semanticField: "Literature & Writing",
    urduCognates: "سفر (safar — journey), مسافر (musāfir — traveler), سفیر (safīr — ambassador)",
    derivatives: [
      { lemma: "سفر", voweled: "سَفَرٌ", pattern: "فَعَل", pos: "noun", gloss: "journey, travel" },
      { lemma: "سفر", voweled: "سِفْرٌ", pattern: "فِعْل", pos: "noun", gloss: "great book, volume" },
    ],
  },
  {
    root: "قرب",
    coreMeaning: "nearness, proximity, kinship, drawing close",
    semanticField: "Philosophy & Ethics",
    urduCognates: "قریب (qarīb — near), قربت (qurbat — closeness), تقریبا (taqrīban — approximately)",
    derivatives: [
      { lemma: "قريب", voweled: "قَرِيبٌ", pattern: "فَعِيل", pos: "noun", gloss: "near, proximate" },
      { lemma: "تقريب", voweled: "تَقْرِيبٌ", pattern: "تَفْعِيل", pos: "noun", gloss: "approximation, bringing near", form: "Form II" },
    ],
  },
  {
    root: "بعد",
    coreMeaning: "distance, remoteness, dimension",
    semanticField: "Philosophy & Ethics",
    urduCognates: "بعید (baʿīd — far), بعد (baʿd — after), ابعاد (abʿād — dimensions)",
    derivatives: [
      { lemma: "بعيد", voweled: "بَعِيدٌ", pattern: "فَعِيل", pos: "noun", gloss: "distant, far" },
      { lemma: "بعد", voweled: "بُعْدٌ", pattern: "فُعْل", pos: "noun", gloss: "distance, dimension" },
    ],
  },
  {
    root: "خلق",
    coreMeaning: "to create, measure out, shape; character (khuluq)",
    semanticField: "Character & Ethics",
    urduCognates: "اخلاق (akhlāq — ethics/character), مخلوق (makhlūq — creature), خالق (khāliq — Creator)",
    derivatives: [
      { lemma: "خلق", voweled: "خُلُقٌ", pattern: "فُعُل", pos: "noun", gloss: "moral character, disposition" },
      { lemma: "أخلاق", voweled: "أَخْلَاقٌ", pattern: "أَفْعَال", pos: "noun", gloss: "ethics, morals" },
      { lemma: "مخلوق", voweled: "مَخْلُوقٌ", pattern: "مَفْعُول", pos: "noun", gloss: "created being" },
    ],
  },
  {
    root: "حرر",
    coreMeaning: "heat; freedom, nobility, liberation, editing",
    semanticField: "Character & Ethics",
    urduCognates: "حر / حریت (ḥurriyat — freedom), تحریر (taḥrīr — writing/essay/liberation), محرر (muḥarrir — scribe/editor)",
    derivatives: [
      { lemma: "حر", voweled: "حُرٌّ", pattern: "فُعْل", pos: "noun", gloss: "free, noble-born" },
      { lemma: "تحرير", voweled: "تَحْرِيرٌ", pattern: "تَفْعِيل", pos: "noun", gloss: "composition, liberation, editing", form: "Form II" },
    ],
  },
  {
    root: "سرر",
    coreMeaning: "to conceal (secret); to gladden, delight",
    semanticField: "Poetry & Aesthetics",
    urduCognates: "سرور (surūr — joy), اسرار (asrār — secrets), مسرور (masrūr — delighted)",
    derivatives: [
      { lemma: "سر", voweled: "سِرٌّ", pattern: "فِعْل", pos: "noun", gloss: "secret, inner mystery" },
      { lemma: "سرور", voweled: "سُرُورٌ", pattern: "فُعُول", pos: "noun", gloss: "joy, gladness" },
    ],
  },
  {
    root: "فعل",
    coreMeaning: "to do, act, perform; verb (fiʿl)",
    semanticField: "Grammar & Structure",
    classicalNote: "The universal template root of Arabic morphology (ف-ع-ل): faʾ, ʿayn, and lām represent the 1st, 2nd, and 3rd radicals of every word.",
    urduCognates: "فعل (fiʿl — action/verb), فاعل (fāʿil — doer/subject), مفعول (mafʿūl — object), فعال (faʿʿāl — active)",
    derivatives: [
      { lemma: "فعل", voweled: "فِعْلٌ", pattern: "فِعْل", pos: "noun", gloss: "action, deed, verb" },
      { lemma: "فاعل", voweled: "فَاعِلٌ", pattern: "فَاعِل", pos: "noun", gloss: "doer, grammatical subject" },
      { lemma: "مفعول", voweled: "مَفْعُولٌ", pattern: "مَفْعُول", pos: "noun", gloss: "acted upon, direct object" },
    ],
  },
  {
    root: "اسم",
    coreMeaning: "elevation/mark; name, noun",
    semanticField: "Grammar & Structure",
    classicalNote: "Classic Basran vs. Kufan debate: Basrans derive اسم from س-م-و (elevation), Kufans from و-س-م (brand/mark).",
    urduCognates: "اسم (ism — name/noun), اسماء (asmāʾ — names)",
    derivatives: [
      { lemma: "اسم", voweled: "اِسْمٌ", pattern: "فِعْل", pos: "noun", gloss: "name, noun" },
      { lemma: "مسمى", voweled: "مُسَمًّى", pattern: "مُفَعَّل", pos: "noun", gloss: "named thing, referent", form: "Form II" },
    ],
  },
  {
    root: "حرف",
    coreMeaning: "edge, brink, letter, particle",
    semanticField: "Grammar & Structure",
    urduCognates: "حرف (ḥarf — letter/particle), تحریف (taḥrīf — distortion), منحرف (munḥarif — deviating)",
    derivatives: [
      { lemma: "حرف", voweled: "حَرْفٌ", pattern: "فَعْل", pos: "noun", gloss: "letter, edge, grammatical particle" },
      { lemma: "حروف", voweled: "حُرُوفٌ", pattern: "فُعُول", pos: "noun", gloss: "letters, particles" },
    ],
  },
  {
    root: "ملك",
    coreMeaning: "to possess, rule, own",
    semanticField: "Character & Ethics",
    urduCognates: "ملک (mulk/malik), مالک (mālik — owner), مملکت (mamlakat — realm)",
    derivatives: [
      { lemma: "ملك", voweled: "مَلِكٌ", pattern: "فَعِل", pos: "noun", gloss: "king, sovereign" },
      { lemma: "ملك", voweled: "مُلْكٌ", pattern: "فُعْل", pos: "noun", gloss: "dominion, sovereignty" },
    ],
  },
  {
    root: "سلم",
    coreMeaning: "safety, wholeness, peace, soundness",
    semanticField: "Character & Ethics",
    urduCognates: "سلام (salām — peace), سلامت (salāmat — safe), سالم (sālim — intact/sound), تسلیم (taslīm — acceptance)",
    derivatives: [
      { lemma: "سلام", voweled: "سَلَامٌ", pattern: "فَعَال", pos: "noun", gloss: "peace, safety" },
      { lemma: "سالم", voweled: "سَالِمٌ", pattern: "فَاعِل", pos: "noun", gloss: "sound, intact (root/verb)" },
      { lemma: "تسليم", voweled: "تَسْلِيمٌ", pattern: "تَفْعِيل", pos: "noun", gloss: "conceding a premise, yielding", form: "Form II" },
    ],
  },
  {
    root: "فتح",
    coreMeaning: "to open, unlock, conquer, decide",
    semanticField: "Character & Ethics",
    urduCognates: "فتح (fath — victory/opening), مفتاح (miftāḥ — key), افتتاح (iftitāḥ — inauguration)",
    derivatives: [
      { lemma: "فتح", voweled: "فَتَحَ", pattern: "فَعَلَ", pos: "verb", gloss: "to open", form: "Form I" },
      { lemma: "مفتاح", voweled: "مِفْتَاحٌ", pattern: "مِفْعَال", pos: "noun", gloss: "key, opener" },
      { lemma: "فاتحة", voweled: "فَاتِحَةٌ", pattern: "فَاعِلَة", pos: "noun", gloss: "opening, prologue" },
    ],
  },
  {
    root: "نصر",
    coreMeaning: "to aid, support, grant victory",
    semanticField: "Character & Ethics",
    urduCognates: "نصرت (nuṣrat — aid/victory), ناصر (nāṣir — helper), منصور (manṣūr — victorious)",
    derivatives: [
      { lemma: "نصر", voweled: "نَصْرٌ", pattern: "فَعْل", pos: "noun", gloss: "victory, aid" },
      { lemma: "ناصر", voweled: "نَاصِرٌ", pattern: "فَاعِل", pos: "noun", gloss: "helper, defender" },
    ],
  },
  {
    root: "وزن",
    coreMeaning: "to weigh, measure, balance; poetic meter & pattern",
    semanticField: "Poetry & Aesthetics",
    urduCognates: "وزن (wazn — weight/meter), میزان (mīzān — scale), موزون (mawzūn — balanced/metered)",
    derivatives: [
      { lemma: "وزن", voweled: "وَزْنٌ", pattern: "فَعْل", pos: "noun", gloss: "weight, meter, morphological pattern" },
      { lemma: "ميزان", voweled: "مِيزَانٌ", pattern: "مِفْعَال", pos: "noun", gloss: "scale, balance" },
    ],
  },
  {
    root: "حسن",
    coreMeaning: "beauty, goodness, grace, excellence",
    semanticField: "Poetry & Aesthetics",
    urduCognates: "حسن (ḥusn — beauty), احسان (iḥsān — excellence/kindness), تحسین (taḥsīn — praise/applause)",
    derivatives: [
      { lemma: "حسن", voweled: "حُسْنٌ", pattern: "فُعْل", pos: "noun", gloss: "beauty, goodness" },
      { lemma: "أحسن", voweled: "أَحْسَنُ", pattern: "أَفْعَل", pos: "noun", gloss: "best, fairest" },
      { lemma: "إحسان", voweled: "إِحْسَانٌ", pattern: "إِفْعَال", pos: "noun", gloss: "benevolence, mastery", form: "Form IV" },
    ],
  },
  {
    root: "سهل",
    coreMeaning: "flat plain; ease, fluency, smoothness",
    semanticField: "Rhetoric & Epistemology",
    urduCognates: "سہل (sahl — easy), سہولت (sahūlat — ease/facility)",
    derivatives: [
      { lemma: "سهل", voweled: "سَهْلٌ", pattern: "فَعْل", pos: "noun", gloss: "easy, plain, smooth" },
      { lemma: "سهولة", voweled: "سُهُولَةٌ", pattern: "فُعُولَة", pos: "noun", gloss: "ease, fluency" },
    ],
  },
  {
    root: "صعب",
    coreMeaning: "difficulty, hardness, stubbornness",
    semanticField: "Rhetoric & Epistemology",
    urduCognates: "صعوبت (ṣuʿūbat — hardship/difficulty)",
    derivatives: [
      { lemma: "صعب", voweled: "صَعْبٌ", pattern: "فَعْل", pos: "noun", gloss: "difficult, arduous" },
      { lemma: "صعوبة", voweled: "صُعُوبَةٌ", pattern: "فُعُولَة", pos: "noun", gloss: "difficulty" },
    ],
  },
  {
    root: "حفظ",
    coreMeaning: "to guard, preserve, memorize, keep safe",
    semanticField: "Literature & Writing",
    urduCognates: "حفظ (ḥifẓ — memorization), حفاظت (ḥifāẓat — protection), حافظ (ḥāfiẓ — preserver)",
    derivatives: [
      { lemma: "حفظ", voweled: "حِفْظٌ", pattern: "فِعْل", pos: "noun", gloss: "preservation, memorization" },
      { lemma: "حافظ", voweled: "حَافِظٌ", pattern: "فَاعِل", pos: "noun", gloss: "guardian, memorizer" },
    ],
  },
  {
    root: "فصل",
    coreMeaning: "to divide, distinguish; differentia (logic), chapter",
    semanticField: "Knowledge & Logic",
    urduCognates: "فصل (faṣl — season/chapter), فیصلہ (faiṣla — decision), تفصیل (tafṣīl — detail), مفصل (mufaṣṣal — detailed)",
    derivatives: [
      { lemma: "فصل", voweled: "فَصْلٌ", pattern: "فَعْل", pos: "noun", gloss: "differentia (logic), separation, chapter" },
      { lemma: "تفصيل", voweled: "تَفْصِيلٌ", pattern: "تَفْعِيل", pos: "noun", gloss: "elaboration, detail", form: "Form II" },
    ],
  },
  {
    root: "جنس",
    coreMeaning: "kind, genus (logic), homogeneity",
    semanticField: "Knowledge & Logic",
    urduCognates: "جنس (jins — kind/category), تجنیس (tajnīs — pun/jinās)",
    derivatives: [
      { lemma: "جنس", voweled: "جِنْسٌ", pattern: "فِعْل", pos: "noun", gloss: "genus (in logic), kind" },
      { lemma: "جناس", voweled: "جِنَاسٌ", pattern: "فِعَال", pos: "noun", gloss: "paronomasia (rhetoric)" },
    ],
  },
  {
    root: "نوع",
    coreMeaning: "species (logic), sort, variety",
    semanticField: "Knowledge & Logic",
    urduCognates: "نوع (nawʿ — type/species), نوعیت (nawʿiyyat — nature/kind), متنوع (mutanawwiʿ — diverse)",
    derivatives: [
      { lemma: "نوع", voweled: "نَوْعٌ", pattern: "فَعْل", pos: "noun", gloss: "species (logic), type" },
      { lemma: "تنوع", voweled: "تَنَوُّعٌ", pattern: "تَفَعُّل", pos: "noun", gloss: "diversity, variety", form: "Form V" },
    ],
  },
];
