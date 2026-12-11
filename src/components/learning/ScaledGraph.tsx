const examples = {
  "grade-three-picture-graph-key": {
    kind: "pictures", title: "השאלות לפי סוג הספר", key: "כל עיגול מייצג שלוש השאלות.",
    labels: ["חיות", "חלל", "מסע"], values: [12, 6, 9], unit: 3, measure: "השאלות",
    question: "בכמה השאלות ספרי חיות עברו את ספרי החלל?",
    answer: "לחיות ארבעה עיגולים ולחלל שניים. ההפרש הוא שני עיגולים, כלומר שש השאלות.",
  },
  "grade-three-scaled-bar-comparison": {
    kind: "bars", title: "הולכים לפי יום", key: "הציר מתחיל באפס. כל מרווח מייצג חמישה הולכים.",
    labels: ["ראשון", "שני", "שלישי"], values: [15, 10, 20], unit: 5, measure: "הולכים",
    question: "בכמה עולה מספר ההולכים בראשון ובשני יחד על המספר בשלישי?",
    answer: "בראשון ובשני יחד עשרים וחמישה הולכים. בשלישי עשרים. ההפרש הוא חמישה הולכים.",
  },
} as const;

export function ScaledGraph({ slug }: { slug: string }) {
  if (!Object.hasOwn(examples, slug)) return null;
  const graph = examples[slug as keyof typeof examples];
  const bars = graph.kind === "bars";
  const maximum = Math.max(...graph.values);
  return (
    <figure className="scaled-graph" dir="rtl">
      <figcaption><strong>{graph.title}</strong><br />{graph.key}</figcaption>
      {graph.labels.map((label, index) => {
        const value = graph.values[index];
        return (
          <div className="scaled-graph-row" key={label}>
            <span>{label}<span className="sr-only">, {value} {graph.measure}</span></span>
            <div className="scaled-graph-track" dir="ltr" aria-hidden="true">
              {bars
                ? <span className="scaled-graph-bar" style={{ width: (100 * value / maximum) + "%" }} />
                : Array.from({ length: value / graph.unit }, (_, n) => <i className="scaled-graph-dot" key={n} />)}
            </div>
          </div>
        );
      })}
      {bars && <div className="scaled-graph-row" aria-hidden="true">
        <span />
        <div className="scaled-graph-axis" dir="ltr">
          {Array.from({length: maximum / graph.unit + 1}, (_, n) => <span key={n}>{n * graph.unit}</span>)}
        </div>
      </div>}
      <details><summary>{graph.question}</summary><p>{graph.answer}</p></details>
    </figure>
  );
}
