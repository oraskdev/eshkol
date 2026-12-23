import { isolateMath } from "./math-direction";
import bidiFactory from "bidi-js";

const bidi = bidiFactory();
const graphemes = new Intl.Segmenter("he", { granularity: "grapheme" });

function wrappedLines(pdf: PDFKit.PDFDocument, value: string, width: number) {
  return value.split(/\r?\n/).flatMap((paragraph) => {
    const lines: string[] = [];
    let line = "";
    // A sequence of spaces inside an example string is part of its input.
    // Keep equations on one line when they fit. Strip temporary isolates before
    // measuring or writing ActualText. Visual direction is applied after wrapping.
    const chunks = isolateMath(paragraph.trim()).match(/(?:\u2066[^\u2069]*\u2069|[^\s\u2066])+|\s+/gu) ?? [];
    const parts = chunks.flatMap(chunk => {
      if (!chunk.includes("\u2066")) return [chunk];
      const raw = chunk.replace(/[\u2066\u2069]/gu, "").replace(/\u00a0/gu, " ");
      return pdf.widthOfString(raw) <= width ? [raw] : raw.match(/\S+|\s+/g) ?? [];
    });
    for (const part of parts) {
      if (/\S/u.test(part) && line && pdf.widthOfString(line + part) > width) {
        lines.push(line.trimEnd());
        line = "";
      }
      line += part;
    }
    lines.push(line);
    return lines;
  });
}

// Place grapheme clusters in visual order. PDFKit's default word-by-word shaping
// reverses Hebrew letters inside each word but leaves the words in English order.
export function printText(
  pdf: PDFKit.PDFDocument,
  value: string,
  x: number,
  y: number,
  options: { width: number; align: "center" | "right" | "left" },
) {
  if (!/[\p{Script=Hebrew}\p{Script=Arabic}]/u.test(value))
    return pdf.text(value, x, y, options);
  if (value.includes("\n")) {
    for (const paragraph of value.split("\n")) {
      if (/[\p{Script=Hebrew}\p{Script=Arabic}]/u.test(paragraph)) {
        printText(pdf, paragraph, x, y, options);
      } else {
        pdf.text(paragraph, x, y, { width: options.width, align: "left" });
      }
      y = pdf.y;
    }
    return pdf;
  }
  const height = pdf.currentLineHeight(true);
  for (const line of wrappedLines(pdf, value, options.width)) {
    const display = isolateMath(line).replace(/\u00a0/gu, " ");
    const levels = bidi.getEmbeddingLevels(display, "rtl");
    const clusters = [...graphemes.segment(display)];
    const starts: number[] = [];
    for (const { index, segment } of clusters) {
      for (let i = 0; i < segment.length; i++) starts[index + i] = index;
    }
    const byStart = new Map(clusters.map((c) => [c.index, c.segment]));
    const visual = [
      ...new Set(bidi.getReorderedIndices(display, levels).map((i) => starts[i])),
    ].map((i) => {
      const cluster = byStart.get(i)!;
      return (
        (levels.levels[i] % 2 && bidi.getMirroredCharacter(cluster)) || cluster
      );
    });
    // Arabic shaping needs the whole word in logical order so adjacent letters
    // can join. The surrounding runs have already been positioned by the bidi algorithm.
    const runs: string[] = [];
    for (const glyph of visual) {
      if (glyph === "\u2066" || glyph === "\u2069") continue;
      if (
        /^\p{Script=Arabic}/u.test(glyph) &&
        runs.length &&
        /^\p{Script=Arabic}/u.test(runs[runs.length - 1])
      )
        runs[runs.length - 1] = glyph + runs[runs.length - 1];
      else runs.push(glyph);
    }
    const widths = runs.map((glyph) => pdf.widthOfString(glyph));
    const remaining = options.width - widths.reduce((sum, w) => sum + w, 0);
    let left = x + (options.align === "center" ? remaining / 2 : options.align === "left" ? 0 : remaining);
    pdf.markContent("Span", { actual: line });
    for (const [i, glyph] of runs.entries()) {
      if (glyph !== " ") pdf.text(glyph, left, y, { lineBreak: false });
      left += widths[i];
    }
    pdf.endMarkedContent();
    y += height;
  }
  pdf.x = x;
  pdf.y = y;
  return pdf;
}
