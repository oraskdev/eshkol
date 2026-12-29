import { localePath, type Locale } from "@/lib/i18n/config";
import type { activities } from "@/lib/editorial/news-activities";
import styles from "./NewsEvidence.module.css";

type Activity = (typeof activities)[number];

const lesson = {
  he: {
    title: "מה אפשר להסיק מהמספר בכותרת?",
    intro: "תרגול בנתונים דמיוניים. לפני שמגלים את התשובה, נסחו כותרת מדויקת לכל מקרה.",
    answer: "בדקו את הכותרת שלכם",
    price: "מחיר נסיעה עלה ב־20% והגיע ל־72 שקלים. תלמידה כתבה שהמחיר עלה ב־14.40 שקלים. מאיזה מחיר חישבה את האחוז?",
    priceKey: "היא חישבה חמישית מהמחיר החדש. 72 שקלים הם 120% מהמחיר הישן. מחלקים בשש כדי למצוא 20% ומקבלים 12 שקלים. כותרת אפשרית היא ״מחיר הנסיעה עלה מ־60 ל־72 שקלים״.",
    sites: "למכללת הגבעה שני קמפוסים ולמכללת הים קמפוס אחד. שני קמפוסים נסגרו. האם אפשר לפרסם ששתי מכללות נסגרו?",
    sitesKey: "מכללה נסגרת כשכל הקמפוסים שלה נסגרים. אם שני הקמפוסים שייכים לגבעה, רק הגבעה נסגרת. אם נסגר אחד מכל מכללה, רק הים נסגרת. בשני המקרים אפשר לכתוב ״שני קמפוסים נסגרו ומכללה אחת הפסיקה לפעול״.",
  },
  en: {
    title: "What does the number in a headline tell you?",
    intro: "These examples are fictional. Write an accurate headline for each before you reveal the answer.",
    answer: "Check your headline",
    price: "A fare rose by 20% to 72 shekels. A student says it rose by 14.40 shekels. Which price did she use to calculate the increase?",
    priceKey: "She took a fifth of the new fare. The 72 shekels represent 120% of the old fare. Divide by six to get 20%, or 12 shekels. One possible headline is “Fare rises from 60 to 72 shekels”.",
    sites: "Hill College has two campuses and Sea College has one. Two campuses closed. Can you report that two colleges closed?",
    sitesKey: "A college closes when its last campus closes. If both campuses belonged to Hill, only Hill closed. If one campus closed at each college, only Sea closed. Either way, you can write “Two campuses close and one college shuts down”.",
  },
  ar: {
    title: "ماذا يخبرنا الرقم في عنوان الخبر؟",
    intro: "هذه أمثلة افتراضية. اكتب عنوانًا دقيقًا لكل حالة قبل أن تكشف الإجابة.",
    answer: "تحقّق من عنوانك",
    price: "ارتفعت أجرة رحلة بنسبة 20% فأصبحت 72 شيكلًا. كتبت طالبة أن الزيادة بلغت 14.40 شيكلًا. على أيّ سعر حسبت النسبة؟",
    priceKey: "حسبت خُمس الأجرة الجديدة. يمثّل مبلغ 72 شيكلًا ما نسبته 120% من الأجرة القديمة. نقسمه على ستة لنحصل على 20%، أي 12 شيكلًا. عنوان مقترح «ارتفاع أجرة الرحلة من 60 إلى 72 شيكلًا».",
    sites: "لكلية التل فرعان ولكلية البحر فرع واحد. أُغلق فرعان. هل يصحّ أن نكتب أنّ كليتين أُغلقتا؟",
    sitesKey: "تُغلق الكلية عند إغلاق آخر فرع لها. إذا كان الفرعان تابعين لكلية التل فهي وحدها التي أُغلقت. وإذا أُغلق فرع من كل كلية فإنّ كلية البحر وحدها أُغلقت. في الحالتين يصحّ العنوان «إغلاق فرعين وتوقّف كلية واحدة عن العمل».",
  },
  ru: {
    title: "О чём говорит число в заголовке?",
    intro: "Примеры вымышлены. Придумайте точный заголовок для каждого случая, а затем откройте ответ.",
    answer: "Проверить заголовок",
    price: "Проезд подорожал на 20% и теперь стоит 72 шекеля. Ученица написала, что цена выросла на 14,40 шекеля. От какой цены она взяла процент?",
    priceKey: "Она взяла пятую часть новой цены. 72 шекеля составляют 120% прежней цены. Делим на шесть и получаем 20%, то есть 12 шекелей. Подойдёт заголовок «Проезд подорожал с 60 до 72 шекелей».",
    sites: "У колледжа «Холм» два кампуса, у колледжа «Море» один. Закрылись два кампуса. Можно ли написать, что закрылись два колледжа?",
    sitesKey: "Колледж прекращает работу, когда закрывается его последний кампус. Если оба кампуса принадлежали «Холму», закрылся только «Холм». Если в каждом колледже закрылось по одному кампусу, работу прекратило только «Море». В обоих случаях подходит заголовок «Закрылись два кампуса и один колледж».",
  },
};

export function NewsEvidence({ locale, available }: { locale: Locale; available: Activity[] }) {
  const t = lesson[locale];
  const examples = [
    { anchor: "original-price", question: t.price, answer: t.priceKey },
    { anchor: "campus-lab", question: t.sites, answer: t.sitesKey },
  ];
  return <section aria-labelledby="headline-evidence" className={styles.lesson}>
    <h3 id="headline-evidence">{t.title}</h3>
    <p>{t.intro}</p>
    <ol>
      {examples.map(({ anchor, question, answer }, i) => {
        const activity = available.find(item => item.anchor === anchor);
        return <li key={anchor}>
          <p>{question}</p>
          <details>
            <summary>{t.answer} <bdi>({i+1})</bdi></summary>
            <p>{answer}</p>
          </details>
          {activity && <a href={localePath(locale, "/news/" + activity.slug) + "#" + anchor}>{activity.title[locale]}</a>}
        </li>;
      })}
    </ol>
  </section>;
}
