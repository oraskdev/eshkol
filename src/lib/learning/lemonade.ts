import type { Locale } from "@/lib/i18n/config";

export const marketPath = "/stock-market-for-kids";
export const chartPath = marketPath + "/charts";
export const prices = [4, 7, 2, 5] as const;
export const candle = { open: prices[0], high: Math.max(...prices), low: Math.min(...prices), close: prices[3] };

export type Challenge = { ask: string; answers: [string, string, string]; correct: number; explanation: string };
type Lesson = {
  title: string; blurb: string; start: string; stand: string; share: string; split: string; cards: string;
  trade: string; deal: string; change: string; risk: string; exercise: Challenge;
  charts: string; intro: string; points: [string,string,string,string]; trace: string;
  candle: string; body: string; labels: [string,string,string,string]; puzzle: Challenge;
  yes: string; retry: string; more: string; back: string; note: string; sources: string;
};

export const lessons: Record<Locale, Lesson> = {
  he: {
    title: "שוק ההון לילדים", blurb: "מהי מניה? הצטרפו לאיתי ולנועה בדוכן הלימונדה, חלקו את הבעלות וקראו גרף מחירים ראשון.",
    start: "למשחק הלימונדה", stand: "היי, אני איתי! נועה ואני פתחנו דוכן לימונדה דמיוני. יש לנו קנקן אחד, ארבעה כרטיסים והרבה לימונים.",
    share: "מהי מניה?", split: "מניה היא חלק קטן בבעלות על חברה. במשחק שלנו הדוכן הוא החברה. חילקנו את הבעלות לארבע מניות שוות. כל כרטיס מייצג מניה אחת.",
    cards: "ארבע מניות שוות בדוכן", trade: "איך נקבע המחיר?",
    deal: "בבורסה אנשים קונים ומוכרים מניות. נועה מוכנה למכור מניה ב־4 אסימונים. אני מסכים לשלם 4. עשינו עסקה! לי יש מניה ולנועה יש עוד 4 אסימונים.",
    change: "ומה אם המחיר ישתנה?", risk: "אם אמכור אותה ב־6 אסימונים, ארוויח 2. אם אמכור ב־3, אפסיד 1. גם כשהמחיר משתנה, המניה שלי עדיין מייצגת רבע מהדוכן.",
    exercise: {ask:"לנועה יש שניים מארבעת הכרטיסים. איזה חלק מהדוכן שייך לה?",answers:["רבע","חצי","כל הדוכן"],correct:1,explanation:"שני כרטיסים לנועה ושניים נשארים לאחרים. אלה שני חצאים שווים."},
    charts: "איך קוראים גרף מניה?", intro: "בכל פעם שמישהו קנה מניה בדוכן, נועה סימנה נקודה. קוראים משמאל לימין. נקודה גבוהה יותר מסמנת מחיר גבוה יותר באסימונים.",
    points: ["פתחנו ב־4","עלינו ל־7","ירדנו ל־2","סיימנו ב־5"], trace:"העבירו אצבע לאורך הקו. המחיר ירד באמצע היום ובכל זאת סיים באסימון אחד מעל מחיר הפתיחה.",
    candle: "יום שלם בנר אחד", body:"בנר הירוק שלנו, גוף הנר מתחיל ב־4 ומסתיים ב־5. קצות הקו הדק מראים את המחיר הגבוה ביותר ואת הנמוך ביותר. מהנר לבדו אי אפשר לדעת איזה משניהם הגיע קודם.",
    labels:["פתיחה","הכי גבוה","הכי נמוך","סגירה"],
    puzzle:{ask:"בכמה אסימונים ירד המחיר מהנקודה הגבוהה לנקודה הנמוכה?",answers:["2","3","5"],correct:2,explanation:"יורדים מ־7 ל־2 בחמישה צעדים. אפשר לספור על האצבעות."},
    yes:"בדיוק!", retry:"כדאי לנסות שוב.", more:"בואו נקרא גרף", back:"בחזרה לדוכן", note:"משחק באסימונים בלבד. אי אפשר לדעת מראש מה יהיה המחיר הבא.", sources:"מקורות למבוגרים",
  },
  en: {
    title:"The stock market for kids", blurb:"What is a share? Join Itai and Noa at their lemonade stand, split ownership and read your first price chart.",
    start:"Play the lemonade game", stand:"Hi, I’m Itai! Noa and I opened a pretend lemonade stand. We have one jug, four cards and lots of lemons.",
    share:"What is a share?", split:"A share is a small piece of ownership in a company. Our stand is the company. We split ownership into four equal shares. Each card stands for one share.",
    cards:"Four equal shares in the stand",trade:"Who sets the price?",
    deal:"People buy and sell shares on a stock exchange. Noa wants 4 tokens for one share. I agree to pay 4. Deal! I get the share and Noa gets 4 tokens.",
    change:"What if the price changes?",risk:"If I sell for 6 tokens, I gain 2. If I sell for 3, I lose 1. Even when the price changes, my share still represents a quarter of our stand.",
    exercise:{ask:"Noa has two of the four cards. How much of the stand does she own?",answers:["A quarter","Half","All of it"],correct:1,explanation:"Noa has two cards and the others have two. Those are two equal halves."},
    charts:"How to read a stock chart",intro:"Noa drew a dot each time someone bought a share in our stand. Read from left to right. A higher dot means a higher price in tokens.",
    points:["Opened at 4","Up to 7","Down to 2","Closed at 5"],trace:"Trace the line with your finger. The price dropped during the day but finished one token above where it started.",
    candle:"One day in a candlestick",body:"The green body starts at 4 and ends at 5. The tips of the thin line mark the highest and lowest prices. The candle alone can’t tell us which came first.",
    labels:["Open","High","Low","Close"],puzzle:{ask:"How many tokens did the price fall from the highest dot to the lowest?",answers:["2","3","5"],correct:2,explanation:"It takes five steps to go from 7 down to 2. Try counting on your fingers."},
    yes:"Exactly!",retry:"Try again.",more:"Explore the chart",back:"Back to the stand",note:"We’re playing with pretend tokens. Nobody knows the next price for sure.",sources:"Sources for adults",
  },
  ar: {
    title:"سوق الأسهم للأطفال",blurb:"ما هو السهم؟ انضموا إلى إيتاي ونوا في كشك الليموناضة، واقتسموا الملكية واقرؤوا أوّل رسم بياني للأسعار.",
    start:"العبوا لعبة الليموناضة",stand:"مرحبًا، أنا إيتاي! فتحتُ أنا ونوا كشكًا خياليًا لبيع الليموناضة. لدينا إبريق واحد وأربع بطاقات والكثير من الليمون.",
    share:"ما هو السهم؟",split:"السهم جزء صغير من ملكية شركة. الكشك هو شركتنا في هذه اللعبة. قسّمنا ملكيته إلى أربعة أسهم متساوية. كل بطاقة تمثّل سهمًا واحدًا.",
    cards:"أربعة أسهم متساوية في الكشك",trade:"كيف نحدّد السعر؟",
    deal:"يشتري الناس الأسهم ويبيعونها في البورصة. تريد نوا بيع سهم مقابل 4 قطع من نقود اللعب. وافقتُ على دفع 4. تمّت الصفقة! أخذتُ السهم وأخذت نوا القطع الأربع.",
    change:"ماذا لو تغيّر السعر؟",risk:"إذا بعتُ السهم مقابل 6 قطع أربح قطعتين، وإذا بعته مقابل 3 قطع أخسر قطعة واحدة. حتى لو تغيّر السعر، يبقى سهمي ربع الكشك.",
    exercise:{ask:"لدى نوا بطاقتان من أصل أربع. كم تملك من الكشك؟",answers:["الربع","النصف","الكشك كلّه"],correct:1,explanation:"لدى نوا بطاقتان ولدى الآخرين بطاقتان. هذان نصفان متساويان."},
    charts:"كيف نقرأ الرسم البياني لسعر السهم؟",intro:"رسمت نوا نقطة كلّما اشترى أحدهم سهمًا في الكشك. نقرأ من اليسار إلى اليمين. كلّما ارتفعت النقطة، زاد السعر بقطع اللعب.",
    points:["بدأنا عند 4","صعدنا إلى 7","هبطنا إلى 2","أنهينا عند 5"],trace:"تتبّعوا الخط بإصبعكم. هبط السعر خلال اليوم، لكنّه انتهى أعلى من سعر البداية بقطعة واحدة.",
    candle:"يوم كامل في شمعة واحدة",body:"يبدأ جسم الشمعة الخضراء عند 4 وينتهي عند 5. يشير طرفا الخط الرفيع إلى أعلى سعر وأدنى سعر. من الشمعة وحدها لا نعرف أيّهما جاء أوّلًا.",
    labels:["الافتتاح","الأعلى","الأدنى","الإغلاق"],puzzle:{ask:"كم قطعة خسر السعر عندما هبط من أعلى نقطة إلى أدنى نقطة؟",answers:["2","3","5"],correct:2,explanation:"نحتاج إلى خمس خطوات للنزول من 7 إلى 2. جرّبوا العدّ على أصابعكم."},
    yes:"أحسنتم!",retry:"حاولوا من جديد.",more:"لنقرأ الرسم البياني",back:"العودة إلى الكشك",note:"نستخدم نقود اللعب فقط. لا أحد يعرف السعر القادم بالتأكيد.",sources:"مصادر للكبار",
  },
  ru: {
    title:"Фондовый рынок для детей",blurb:"Что такое акция? Откройте киоск с лимонадом вместе с Итаем и Ноа, разделите его на доли и научитесь читать график цены.",
    start:"Играть в киоск с лимонадом",stand:"Привет, я Итай! Мы с Ноа придумали игру. У нас есть киоск с лимонадом, один кувшин, четыре карточки и много лимонов.",
    share:"Что такое акция?",split:"Акция даёт право на маленькую долю в компании. В нашей игре компания — это киоск. Мы разделили его на четыре равные доли. Каждая карточка означает одну акцию.",
    cards:"Четыре равные доли в киоске",trade:"Откуда берётся цена?",
    deal:"На бирже люди покупают и продают акции. Ноа хочет продать акцию за 4 жетона. Я согласен заплатить 4. Договорились! Я получаю акцию, а Ноа — четыре жетона.",
    change:"А если цена изменится?",risk:"Если я продам акцию за 6 жетонов, выиграю 2. Если продам за 3, потеряю 1. Цена меняется, а моя акция по-прежнему означает четверть киоска.",
    exercise:{ask:"У Ноа две карточки из четырёх. Какая часть киоска ей принадлежит?",answers:["Четверть","Половина","Весь киоск"],correct:1,explanation:"У Ноа две карточки, и у остальных тоже две. Получаются две равные половины."},
    charts:"Как читать график цены акции",intro:"Ноа ставила точку каждый раз, когда кто-то покупал акцию киоска. Читаем слева направо. Чем выше точка, тем больше жетонов стоила акция.",
    points:["Начали с 4","Рост до 7","Спад до 2","Закончили на 5"],trace:"Проведите пальцем по линии. Днём цена упала, но к концу дня стала на один жетон выше, чем утром.",
    candle:"Весь день в одной свече",body:"Тело зелёной свечи начинается на 4 и заканчивается на 5. Концы тонкой линии отмечают самую высокую и самую низкую цены. По одной свече нельзя узнать, какая из них была раньше.",
    labels:["Открытие","Максимум","Минимум","Закрытие"],puzzle:{ask:"На сколько жетонов упала цена от самой высокой точки до самой низкой?",answers:["2","3","5"],correct:2,explanation:"От 7 до 2 нужно сделать пять шагов вниз. Посчитайте на пальцах."},
    yes:"Верно!",retry:"Попробуйте ещё раз.",more:"Изучить график",back:"Назад к киоску",note:"Мы играем с жетонами. Никто не знает наверняка, какой будет следующая цена.",sources:"Источники для взрослых",
  },
};
