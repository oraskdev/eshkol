const examples = {
  "grade-three-picture-graph-key": {
    kind: "pictures", category: "סוג הספר", title: "השאלות לפי סוג הספר", key: "כל עיגול מייצג שלוש השאלות.",
    labels: ["חיות", "חלל", "מסע"], values: [12, 6, 9], unit: 3, measure: "השאלות",
    question: "בכמה השאלות ספרי חיות עברו את ספרי החלל?",
    answer: "לחיות ארבעה עיגולים ולחלל שניים. ההפרש הוא שני עיגולים, כלומר שש השאלות.",
  },
  "grade-three-scaled-bar-comparison": {
    kind: "bars", category: "יום", title: "הולכים לפי יום", key: "הציר מתחיל באפס. כל מרווח מייצג חמישה הולכים.",
    labels: ["ראשון", "שני", "שלישי"], values: [15, 10, 20], unit: 5, measure: "הולכים",
    question: "בכמה עולה מספר ההולכים בראשון ובשני יחד על המספר בשלישי?",
    answer: "בראשון ובשני יחד עשרים וחמישה הולכים. בשלישי עשרים. ההפרש הוא חמישה הולכים.",
  },
} as const;

export function scaledGraph(slug: string) {
  return Object.hasOwn(examples, slug) ? examples[slug as keyof typeof examples] : undefined;
}

export type GraphExample = (typeof examples)[keyof typeof examples];
