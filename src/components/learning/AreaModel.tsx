const models = {
  "grade-three-mosaic-area": {
    rows: [4, 4, 3],
    caption: "פסיפס בן שלוש שורות. מלמעלה למטה יש ארבע, ארבע ושלוש משבצות.",
    summary: "בדיקת הספירה לפי שורות",
    result: "שתי שורות מלאות מכסות שמונה משבצות. בשורה הקצרה יש עוד שלוש, ולכן מכוסות אחת עשרה יחידות ריבועיות.",
  },
  "grade-three-divide-a-floor": {
    rows: [5, 5, 2, 2],
    caption: "דגם הרצפה. בשתי השורות העליונות חמש משבצות בכל שורה, ובשתי השורות שמתחתיהן שתי משבצות משמאל.",
    summary: "הצגת חלוקה לשני מלבנים",
    result: "קו החלוקה עובר מתחת לשורה השנייה. במלבן העליון עשר משבצות ובמלבן התחתון ארבע, ובסך הכול ארבע עשרה יחידות ריבועיות.",
  },
};

export function AreaModel({ slug }: { slug: string }) {
  if (!Object.hasOwn(models, slug)) return null;
  const model = models[slug as keyof typeof models];
  return (
    <figure className="area-model" data-model={slug} lang="he" dir="rtl">
      <div className="area-model-grid" dir="ltr" aria-hidden="true">
        {model.rows.map((length, row) => (
          <div className="area-model-row" key={row}>
            {Array.from({ length }, (_, col) => <span key={col} />)}
          </div>
        ))}
      </div>
      <figcaption>{model.caption}</figcaption>
      <details>
        <summary>{model.summary}</summary>
        <p>{model.result}</p>
      </details>
    </figure>
  );
}
