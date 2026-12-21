"use client";

import { useEffect, useId, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import styles from "./ComparisonLab.module.css";

const copy = {
  he: {
    source: "איך קובץ PNG שומר מספרי צבעים (באנגלית)",
    heading: "כמה מקום תופסים הפיקסלים של סמל ישן?",
    intro: "דמיינו שמצאתם סמל ריבועי על תקליטון של בית הספר. בתרגיל הזה שומרים לכל פיקסל מספר שמפנה לצבע בטבלה. סופרים רק את המספרים, בלי דחיסה, בלי טבלת הצבעים עצמה ובלי מידע על הקובץ.",
    rule: "סיבית יכולה להיות אפס או אחת. שתי סיביות מאפשרות ארבעה קודים שונים. לכל הפיקסלים מקצים אותו מספר סיביות, גם אם הסמל משתמש רק בחלק מהצבעים. שמונה סיביות הן בית אחד.",
    side: "פיקסלים בכל צלע", colors: "צבעים בטבלה", pixels: "פיקסלים", depth: "סיביות לפיקסל", bytes: "בתים",
    task: "מתחילים בסמל של 16 על 16 פיקסלים ובארבעה צבעים. מה דורש יותר מקום, הכפלת אורך כל צלע או מעבר ל־16 צבעים בלבד? בדקו כל שינוי בנפרד.",
    reveal: "השוו את שתי הדרכים", area: "כשמכפילים את שתי הצלעות מקבלים פי ארבעה פיקסלים.",
    palette: "בטבלה של 16 צבעים צריך ארבע סיביות במקום שתיים. הנפח רק מוכפל.",
    record: "בארכיון נשארו 64 בתים. האם אפשר לשחזר מהם את הצבעים המקוריים? בלי הטבלה לא נדע אם הקוד 01 סימן למשל אדום או ירוק.",
  },
  en: {
    source: "How PNG stores palette indices",
    heading: "How much space do the pixels in an old icon take?",
    intro: "Imagine finding a square icon on a school floppy disk. In this model each pixel stores a number pointing to a color in a table. Count only these numbers, with no compression. Leave out the table itself and file metadata.",
    rule: "A bit can be zero or one. Two bits give four distinct codes. Every pixel gets the same number of bits, even if the icon uses only some of the colors. Eight bits make one byte.",
    side: "Pixels per side", colors: "Colors in the table", pixels: "Pixels", depth: "Bits per pixel", bytes: "Bytes",
    task: "Start with a 16 by 16 icon and four colors. Which takes more space, doubling both sides or switching to 16 colors? Try each change separately.",
    reveal: "Compare both solutions", area: "Doubling both sides gives four times as many pixels.",
    palette: "A table of 16 colors needs four bits per pixel instead of two. Storage only doubles.",
    record: "The archive still has the original 64 bytes. Can we recover the colors? Without the table we cannot tell whether code 01 meant red or green, for example.",
  },
  ar: {
    source: "كيف يخزّن ملف PNG أرقام الألوان (بالإنجليزية)",
    heading: "ما المساحة التي تشغلها بكسلات أيقونة قديمة؟",
    intro: "تخيّلوا أنكم وجدتم أيقونة مربّعة على قرص مرن في المدرسة. في هذا النموذج نخزّن لكل بكسل رقمًا يشير إلى لون في جدول. نحسب حجم الأرقام وحدها دون ضغط، ونستبعد الجدول نفسه وبيانات وصف الملف.",
    rule: "تأخذ البتّة قيمة صفر أو واحد. ببتّتين نحصل على أربعة رموز مختلفة. نخصّص لكل بكسل العدد نفسه من البتّات حتى لو استعملت الأيقونة بعض الألوان فقط. كل ثماني بتّات تساوي بايتًا واحدًا.",
    side: "عدد البكسلات في كل ضلع", colors: "عدد الألوان في الجدول", pixels: "عدد البكسلات", depth: "عدد البتّات لكل بكسل", bytes: "عدد البايتات",
    task: "ابدؤوا بأيقونة أبعادها 16 في 16 بكسل وبأربعة ألوان. أيهما يتطلب مساحة أكبر، مضاعفة طول كل ضلع أم الانتقال إلى 16 لونًا؟ جرّبوا كل تغيير على حدة.",
    reveal: "قارنوا الحلّين", area: "عند مضاعفة الطول والعرض يصبح عدد البكسلات أربعة أمثال العدد الأصلي.",
    palette: "عند اختيار 16 لونًا نحتاج إلى أربع بتّات لكل بكسل بدلًا من اثنتين. تصبح المساحة ضعف المساحة الأصلية فقط.",
    record: "بقي في الأرشيف 64 بايتًا من الأيقونة الأصلية. هل يمكن استعادة ألوانها؟ من دون الجدول لا نعرف مثلًا هل كان الرمز 01 يعني الأحمر أم الأخضر.",
  },
  ru: {
    source: "Как PNG хранит номера цветов (на английском)",
    heading: "Сколько места занимают пиксели старого значка?",
    intro: "Представьте, что на школьной дискете нашли квадратный значок. В нашей модели для каждого пикселя записан номер цвета в таблице. Считаем только объём этих номеров без сжатия. Саму таблицу и сведения о файле не учитываем.",
    rule: "Бит принимает значение ноль или один. Два бита дают четыре разных кода. На каждый пиксель отводится одинаковое число битов, даже если на рисунке есть лишь часть цветов. В одном байте восемь битов.",
    side: "Пикселей на стороне", colors: "Цветов в таблице", pixels: "Число пикселей", depth: "Битов на пиксель", bytes: "Объём в байтах",
    task: "Начните со значка размером 16 на 16 пикселей и четырёх цветов. Что займёт больше места, удвоение длины каждой стороны или переход на 16 цветов? Проверьте каждое изменение отдельно.",
    reveal: "Сравнить решения", area: "Если удвоить ширину и высоту, пикселей станет в четыре раза больше.",
    palette: "Для таблицы из 16 цветов на каждый пиксель нужно четыре бита вместо двух. Объём вырастет лишь вдвое.",
    record: "В архиве сохранились исходные 64 байта. Удастся ли восстановить цвета? Без таблицы неизвестно, означал ли код 01 красный цвет или, например, зелёный.",
  },
};

export function PixelLab({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const id = useId();
  const [ready, setReady] = useState(false);
  const [side, setSide] = useState(16);
  const [bits, setBits] = useState(2);
  useEffect(() => setReady(true), []);
  const pixels = side * side;
  return <section id="pixel-lab" className={styles.lab} tabIndex={-1} aria-labelledby={id}>
    <h2 id={id}>{t.heading}</h2>
    <p>{t.intro}</p>
    <p>{t.rule}</p>
    <div className={styles.codes} dir="ltr">
      {["00","01","10","11"].map(code => <bdi key={code}>{code}</bdi>)}
    </div>
    <p>{t.task}</p>
    <div className={styles.controls}>
      <label>{t.side}
        <select id={id+"-side"} disabled={!ready} value={side} onChange={e => setSide(Number(e.target.value))}>
          {[8,16,32,64].map(n => <option key={n}>{n}</option>)}
        </select>
      </label>
      <label>{t.colors}
        <select id={id+"-colors"} disabled={!ready} value={bits} onChange={e => setBits(Number(e.target.value))}>
          {[1,2,4,8].map(n => <option key={n} value={n}>{2 ** n}</option>)}
        </select>
      </label>
    </div>
    <output htmlFor={id+"-side "+id+"-colors"} aria-live="polite" aria-atomic="true">
      <span>{t.pixels}<bdi dir="ltr">{side} × {side} = {pixels}</bdi></span>
      <span>{t.depth}<bdi dir="ltr">{bits} (2<sup>{bits}</sup> = {2 ** bits})</bdi></span>
      <span>{t.bytes}<bdi dir="ltr">{pixels} × {bits} ÷ 8 = {pixels * bits / 8}</bdi></span>
    </output>
    <details>
      <summary>{t.reveal}</summary>
      <p>{t.area}</p><bdi dir="ltr">32 × 32 × 2 ÷ 8 = 256</bdi>
      <p>{t.palette}</p><bdi dir="ltr">16 × 16 × 4 ÷ 8 = 128</bdi>
      <p>{t.record}</p>
    </details>
    <p><a href="https://www.w3.org/TR/png-3/#7Scanline" hrefLang="en">{t.source} · W3C</a></p>
  </section>;
}
