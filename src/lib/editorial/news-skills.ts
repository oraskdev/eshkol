import type { Locale } from "../i18n/config";

type Skill = {
  anchors: string[];
  // A short search term, a fictional problem and a worked answer.
  copy: Record<Locale, [string, string, string]>;
};

export const newsSkills: Skill[] = [
  {
    anchors: ["original-price", "grant-lab", "tour-budget", "rate-lab", "delivery-lab", "grant-years"],
    copy: {
      he: ["אחוזים ותקציב", "תקציב מועדון עלה ב־25% ואז ירד ב־20%. האם נותר יותר כסף מבתחילה?", "נתחיל ב־80 שקלים. נוסיף רבע ונגיע ל־100. כעת נפחית חמישית מ־100 ונחזור ל־80. בכל שלב חישבנו אחוז מסכום אחר."],
      en: ["Percentages and budgets", "A club budget rises by 25% and then falls by 20%. Is there more money than at the start?", "Start with 80. Add a quarter to reach 100. Now take away a fifth of 100 and you are back at 80. The two percentages use different starting amounts."],
      ar: ["النسب المئوية والميزانية", "زادت ميزانية نادٍ بنسبة 25% ثم نقصت بنسبة 20%. هل بقي مال أكثر من المبلغ الأصلي؟", "لنبدأ بمبلغ 80 شيكلًا. نضيف ربعه فيصبح 100. نطرح الآن خُمس المئة فنعود إلى 80. حُسبت كل نسبة من مبلغ مختلف."],
      ru: ["Проценты и бюджет", "Бюджет кружка вырос на 25%, а затем уменьшился на 20%. Стало ли денег больше, чем в начале?", "Начнём с 80 шекелей. Прибавим четверть и получим 100. Теперь вычтем пятую часть от 100 и вернёмся к 80. Каждый раз мы брали проценты от разной суммы."],
    },
  },
  {
    anchors: ["campus-lab", "credential-lab", "audience-lab", "survey-lab", "bird-count", "meal-forecast", "follow-up", "stream-means", "intern-count", "seabed-profile", "monitor-days", "degree-share", "seed-story", "survey-bounds", "reading-rates"],
    copy: {
      he: ["קריאת נתונים", "ספרייה רשמה 24 השאלות. כל קורא שאל ספר אחד או שניים. מה המספר הקטן ביותר והגדול ביותר של קוראים אפשריים?", "אם כולם שאלו שני ספרים, היו 12 קוראים. אם כולם שאלו ספר אחד, היו 24. הנתון על ההשאלות לבדו אינו מגלה כמה אנשים שאלו ספרים."],
      en: ["Reading data", "A library records 24 loans. Each borrower took one or two books. What are the fewest and most borrowers possible?", "If everyone took two books, there were 12 borrowers. If everyone took one, there were 24. The loan count alone cannot tell us how many people borrowed books."],
      ar: ["قراءة البيانات", "سجّلت مكتبة إعارة 24 كتابًا. استعار كل شخص كتابًا أو كتابين. ما أقل عدد ممكن من المستعيرين وما أكبر عدد؟", "إذا استعار كل شخص كتابين فالعدد 12. وإذا استعار كل شخص كتابًا واحدًا فالعدد 24. عدد الكتب المعارة وحده لا يحدّد عدد المستعيرين."],
      ru: ["Чтение данных", "В библиотеке выдали 24 книги. Каждый читатель взял одну или две. Сколько читателей могло быть как минимум и как максимум?", "Если все взяли по две книги, читателей было 12. Если по одной, то 24. По числу выданных книг нельзя узнать точное число читателей."],
    },
  },
  {
    anchors: ["exposure-lab", "study-window-lab", "midnight-lab", "booking-lab", "wait-ranges"],
    copy: {
      he: ["חישוב זמן", "שידור התחיל בשעה 23:48 ונגמר בשעה 00:17 למחרת. באמצע הייתה הפסקה של שש דקות. כמה דקות של תוכן שודרו?", "עד חצות עברו 12 דקות ואחריו עוד 17. מתוך 29 דקות השידור נפחית שש דקות הפסקה. נותרו 23 דקות של תוכן."],
      en: ["Time calculations", "A broadcast runs from 23:48 to 00:17 the next day with a six-minute break. How many minutes of programme content aired?", "Count 12 minutes to midnight and 17 after it. Subtract the six-minute break from those 29 minutes to get 23 minutes of content."],
      ar: ["حساب الوقت", "بدأ بثّ في الساعة 23:48 وانتهى في الساعة 00:17 من اليوم التالي. تخلّله فاصل مدته ست دقائق. كم دقيقة من البرنامج شاهد الجمهور؟", "مرّت 12 دقيقة حتى منتصف الليل و17 دقيقة بعده. المجموع 29 دقيقة. نطرح ست دقائق للفاصل فتتبقى 23 دقيقة من البرنامج."],
      ru: ["Расчёт времени", "Эфир начался в 23:48 и закончился в 00:17 следующего дня. В нём был шестиминутный перерыв. Сколько минут длилась сама передача?", "До полуночи прошло 12 минут, после неё ещё 17. Из 29 минут вычтем 6 минут перерыва. Передача длилась 23 минуты."],
    },
  },
  {
    anchors: ["planting-map", "voice-lab", "archive-lab", "library-lab", "archive-evidence", "map-layers"],
    copy: {
      he: ["בדיקת מקורות", "בפרוטוקול נכתב שההצעה לפתוח חדר קריאה אושרה. בכותרת נכתב שהחדר כבר פתוח. איזה מסמך כדאי לבקש?", "חפשו יומן כניסות מתוארך או דיווח על יום הפתיחה. הפרוטוקול מעיד על החלטה. עד שתימצא ראיה לביצוע, כותרת מדויקת תהיה ״אושרה פתיחת חדר קריאה״."],
      en: ["Checking sources", "Meeting minutes say a proposal to open a reading room passed. A headline says the room is open. What record would you request?", "Look for a dated visitor log or an opening-day report. The minutes document a decision. Until you have evidence it happened, write “Reading room plan approved”."],
      ar: ["التحقق من المصادر", "ورد في محضر اجتماع أن اقتراح فتح قاعة مطالعة حظي بالموافقة. ويقول عنوان الخبر إن القاعة فُتحت. ما الوثيقة التي تطلبها؟", "ابحث عن سجلّ زيارات مؤرّخ أو تقرير عن يوم الافتتاح. يوثّق المحضر قرارًا. إلى أن نجد دليلًا على تنفيذه يمكن أن نكتب «الموافقة على مقترح فتح قاعة مطالعة»."],
      ru: ["Проверка источников", "В протоколе сказано, что предложение открыть читальный зал одобрили. Заголовок сообщает, что зал уже открыт. Какой документ стоит запросить?", "Поищите журнал посещений с датами или отчёт о дне открытия. Протокол подтверждает решение. Пока нет сведений о его исполнении, точнее написать «План открытия читального зала одобрен»."],
    },
  },
  {
    anchors: ["forecast-lab", "energy-shift", "pixel-lab", "dice-lab", "energy-lab", "solar-storage", "bridge-route", "light-energy"],
    copy: {
      he: ["מודלים וחיזוי", "שני מכשירים צורכים 40 ואט כל אחד ופועלים שעה כל אחד. אם נפעיל אותם בזה אחר זה במקום יחד, מה יקרה להספק השיא ולצריכת האנרגיה?", "יחד הם דורשים 80 ואט במשך שעה. בזה אחר זה הם דורשים 40 ואט במשך שעתיים. הספק השיא יורד בחצי, וצריכת האנרגיה נשארת 80 ואט־שעה."],
      en: ["Models and predictions", "Two 40-watt devices each run for one hour. If we run them in turn instead of together, what happens to peak power and total energy?", "Together they draw 80 watts for one hour. In turn they draw 40 watts for two hours. Peak power halves and total energy stays at 80 watt-hours."],
      ar: ["النماذج والتنبؤ", "جهازان قدرة كل منهما 40 واط ويعمل كل منهما ساعة واحدة. إذا شغّلناهما بالتتابع بدلًا من تشغيلهما معًا، فماذا يحدث للقدرة القصوى والطاقة المستهلكة؟", "عند تشغيلهما معًا تبلغ القدرة 80 واط لمدة ساعة. وبالتتابع تبلغ 40 واط لمدة ساعتين. تنخفض القدرة القصوى إلى النصف وتبقى الطاقة المستهلكة 80 واط ساعة."],
      ru: ["Модели и прогнозы", "Два прибора мощностью 40 ватт каждый работают по часу. Как изменятся пиковая мощность и расход энергии, если включать их по очереди, а не одновременно?", "Вместе приборы потребляют 80 ватт в течение часа. По очереди они потребляют 40 ватт в течение двух часов. Пиковая мощность падает вдвое, расход остаётся равным 80 ватт-часам."],
    },
  },
  {
    anchors: ["recipe-scale", "strip-scale", "batch-energy"],
    copy: {
      he: ["יחס וכמויות", "לשלוש כוסות משקה דרושים 90 מ״ל מיץ. כמה מ״ל מיץ צריך לחמש כוסות באותו גודל ובאותו ריכוז?", "מחלקים 90 ב־3 ומקבלים 30 מ״ל מיץ לכוס. לחמש כוסות נצטרך 150 מ״ל מיץ."],
      en: ["Ratios and quantities", "Three glasses of punch use 90 ml of juice. How much juice makes five glasses of the same size and strength?", "Divide 90 by 3 for 30 ml of juice per glass. Five glasses need 150 ml of juice."],
      ar: ["النسب والكميات", "نحتاج إلى 90 مل من العصير لإعداد ثلاثة أكواب من شراب مخفف. كم مل من العصير نحتاج لخمسة أكواب بالحجم والتركيز نفسيهما؟", "نقسم 90 على 3 فنحصل على 30 مل لكل كوب. نحتاج إلى 150 مل من العصير لخمسة أكواب."],
      ru: ["Отношения величин", "Для трёх стаканов напитка нужно 90 мл сока. Сколько сока нужно для пяти таких же стаканов при той же концентрации?", "Делим 90 на 3 и получаем 30 мл сока на стакан. На пять стаканов нужно 150 мл сока."],
    },
  },
];
