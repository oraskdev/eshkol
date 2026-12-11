import { printText } from "./print-text";
import type { GraphExample } from "./scaled-graphs";

export function drawScaledGraph(pdf: PDFKit.PDFDocument, graph: GraphExample) {
  const label = (text: string, y: number, x = 48, width = 494) =>
    printText(pdf.fontSize(14), text, x, y, { width, align: "right" });

  pdf.save().fillColor("#182244").strokeColor("#182244");
  label(graph.title, 200);
  label(graph.key, 231);
  const left = 86;
  const step = 58;
  graph.labels.forEach((name, index) => {
    const y = 293 + index * 44;
    label(name, y - 3, 393, 147);
    const count = graph.values[index] / graph.unit;
    if (graph.kind === "pictures") {
      for (let n = 0; n < count; n++) pdf.circle(left + 12 + n * 32, y + 8, 8).fill();
    } else {
      pdf.rect(left, y, step * count, 16).fill();
    }
  });
  if (graph.kind === "bars") {
    const axisY = 418;
    const intervals = Math.max(...graph.values) / graph.unit;
    pdf.moveTo(left, axisY).lineTo(left + intervals * step, axisY).stroke();
    for (let n = 0; n <= intervals; n++) {
      const x = left + n * step;
      pdf.moveTo(x, axisY).lineTo(x, axisY + 6).stroke();
      pdf.fontSize(12).text(String(n * graph.unit), x - 16, axisY + 9, { width: 32, align: "center" });
    }
  }
  label(graph.question, 485);
  for (const y of [565, 616]) pdf.moveTo(52, y).lineTo(540, y).stroke();
  pdf.restore();
}
