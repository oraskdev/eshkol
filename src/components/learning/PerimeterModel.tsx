const models = {
  "grade-three-ribbon-perimeter": {
    sides: [6, 4, 6, 4],
    caption: "מסלול הסרט סביב המלבן, מהצלע העליונה ובכיוון השעון: שישה, ארבעה, שישה וארבעה סנטימטרים.",
    question: "כמה סרט צריך לסיבוב מלא?",
    explanation: "שתי הצלעות הארוכות תופסות יחד שנים עשר סנטימטרים. הקצרות מוסיפות עוד שמונה. אורך הסרט עשרים סנטימטרים.",
  },
  "grade-three-missing-side": {
    sides: [8, 4, 8, "?"],
    caption: "היקף המלבן עשרים וארבעה סנטימטרים. מהצלע העליונה ובכיוון השעון המידות הן שמונה, ארבע, שמונה ומידה חסרה.",
    question: "מה אורך הצלע המכוסה?",
    explanation: "שלוש הצלעות המסומנות תופסות עשרים סנטימטרים. הצלע השמאלית משלימה עוד ארבעה. כך אורכה שווה גם לאורך הצלע שמולה.",
  },
};

export function PerimeterModel({ slug }: { slug: string }) {
  if (!Object.hasOwn(models, slug)) return null;
  const model = models[slug as keyof typeof models];
  return (
    <figure className="perimeter-model" lang="he" dir="rtl">
      <div className="perimeter-sides" data-length={model.sides[0]} aria-hidden="true" dir="ltr">
        {model.sides.map((side, index) => <span key={index}>{side}</span>)}
      </div>
      <figcaption>{model.caption}</figcaption>
      <details>
        <summary>{model.question}</summary>
        <p>{model.explanation}</p>
      </details>
    </figure>
  );
}
