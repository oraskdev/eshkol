import { scaledGraph } from "./scaled-graphs";
import { drawScaledGraph } from "./scaled-graph-pdf";
import { measurementPractice, practiceHeadings } from "./measurement-practice";
import { arithmeticCards } from "./arithmetic-cards";
import { findColoring } from "./coloring";
import { drawColoring } from "./coloring-pdf";
import "server-only";

import { findTeachingSource } from "./teaching-source";
import { findTextSource } from "./text-source";
import { worksheetTable } from "./worksheet-tables";
import { trailIllustrations } from "./path-illustrations";
import { findIndicatorSource } from "./indicator-source";
import { printText } from "./print-text";
import PDFDocument from "pdfkit";
import { studioPrint } from "./studio-print";
import type { Theme } from "./studio";
import QRCode from "qrcode";
import path from "node:path";
import { schoolVacations } from "../school-vacations";
import { SITE } from "../public-site";
import { type Resource } from "./catalog";
import { printable, question } from "./practice";
import { translate, type ContentLang } from "@/lib/i18n/config";
import { ALL_AR, ALL_RU } from "@/lib/i18n/dict";
import { bandLabel } from "@/lib/i18n/grades";

const PRINT_DICT: Record<ContentLang, Record<string, string>> = { ar: ALL_AR, ru: ALL_RU };
/** Where a printed line of text starts: the right margin for Hebrew and Arabic, the left for Russian. */
export const textAlign = (lang: ContentLang | undefined): "left" | "right" => (lang === "ru" ? "left" : "right");

export async function worksheetPDF(
  r: Resource,
  article?: {
    channel: string;
    slug: string;
    sections: { heading: string; text: string }[];
  },
  exercises?: { prompt: string; answer: string | number; why: string }[],
  canonicalPath?: string,
  studio?: { slug: string; theme: Theme },
): Promise<Buffer> {
  const pdf = new PDFDocument({
    size: "A4",
    margins: { top: 48, right: 48, bottom: 136, left: 48 },
    autoFirstPage: false,
    bufferPages: true,
    info: { Title: r.title, Author: "KitaAlef" },
  });
  const chunks: Buffer[] = [];
  const done = new Promise<Buffer>((resolve, reject) => {
    pdf.on("data", (chunk) => chunks.push(chunk));
    pdf.on("end", () => resolve(Buffer.concat(chunks)));
    pdf.on("error", reject);
  });
  const qr = await QRCode.toBuffer(
    SITE +
      (canonicalPath ??
        (article
          ? "/" + article.channel + "/" + article.slug
          : "/learn/" + r.slug)),
    {
      scale: 8,
      margin: 4,
    },
  );
  const font = path.join(process.cwd(), "assets/learning/DejaVuSans.ttf");
  // Arabic and Russian lessons and worksheets print with labels in their own language.
  const L = (he: string) => (r.lang ? translate(PRINT_DICT[r.lang], he) : he);
  // Russian reads left to right, so its lines start at the left margin.
  const align = textAlign(r.lang);
  const teaching = findTeachingSource(
    canonicalPath?.replace(/^\/worksheets\//, "") ?? r.slug,
    r.subject,
  );
  const literary = findTextSource(
    canonicalPath?.replace(/^\/worksheets\//, "") ?? r.slug,
    r.subject,
  );
  const source = findIndicatorSource(
    canonicalPath?.replace(/^\/worksheets\//, "") ?? r.slug,
  );
  const brandedPages = new Set<number>();
  // PDFKit may create additional pages during text wrapping. Explicit pages
  // have the full header/footer; stamp any implicit overflow page as well.
  function finish() {
    const range = pdf.bufferedPageRange();
    for (let i = range.start; i < range.start + range.count; i++) {
      if (brandedPages.has(i)) continue;
      pdf.switchToPage(i);
      pdf.font(font);
      pdf.save().opacity(0.075)
        .rotate(-28, { origin: [300, 420] })
        .fillColor("#1763db").fontSize(70)
        .text("KitaAlef", 126, 365, { lineBreak: false })
        .restore();
      pdf.image(path.join(process.cwd(), "public/icons/icon-192.png"), 48, 12, { width: 27 });
      pdf.image(qr, 515, 804, { width: 28 });
      pdf.fillColor("#342556").fontSize(9)
        .text("KitaAlef · kitaalef.com", 48, 809, { lineBreak: false });
    }
    pdf.end();
    return done;
  }
  function page(label: string) {
    pdf.addPage();
    const range = pdf.bufferedPageRange();
    brandedPages.add(range.start + range.count - 1);
    pdf.font(font);
    pdf
      .save()
      .fillColor("#eeeeee")
      .rotate(-28, { origin: [300, 420] })
      .fontSize(76)
      .text("KitaAlef", 120, 360, { lineBreak: false })
      .restore();
    const icon = path.join(process.cwd(), "public/icons/icon-192.png");
    pdf
      .save()
      .opacity(0.09)
      .image(
        path.join(process.cwd(), "public/icons/print-mark.png"),
        199,
        320,
        { width: 180 },
      )
      .restore();
    pdf.image(icon, 48, 42, { width: 38 });
    pdf
      .fillColor("#342556")
      .fontSize(16)
      .text("KitaAlef", 95, 52, { lineBreak: false });
    printText(pdf.fontSize(22), r.title, 48, 108, {
      width: 500,
      align,
    });
    // A title that wraps to two lines pushes the label down instead of overlapping it.
    const titleBottom = 108 + pdf.fontSize(22).heightOfString(r.title, { width: 500 });
    printText(pdf.fillColor("#333333").fontSize(14), label, 48, Math.max(154, titleBottom + 6), {
      width: 500,
      align,
    });
    if (source) {
      pdf
        .fontSize(9)
        .fillColor("#342556")
        .text(
          source.issuer + " / World Bank WDI · " + source.code + " · Israel",
          122,
          732,
          { lineBreak: false, link: source.url },
        );
      pdf
        .fontSize(8)
        .text(
          "CC BY 4.0 · Rounded data; original teaching examples by KitaAlef",
          122,
          771,
          { lineBreak: false, link: source.licenseUrl },
        );
    }
    if (teaching)
      pdf
        .fontSize(8)
        .fillColor("#342556")
        .text(teaching.printLabel, 122, 732, {
          link: teaching.url,
          lineBreak: false,
        });
    if (literary) {
      pdf
        .fontSize(9)
        .fillColor("#342556")
        .text(
          "Open Scriptures Hebrew Bible / WLC · " + literary.osis.join(", "),
          122,
          732,
          { lineBreak: false, link: literary.url },
        );
      pdf
        .fontSize(8)
        .text(
          "Public domain Hebrew text; original learning activity by KitaAlef",
          122,
          771,
          { lineBreak: false, link: literary.licenseUrl },
        );
    }
    pdf.image(qr, 46, 721, { width: 72 });
    pdf.fontSize(11).text("kitaalef.com", 122, 753, { lineBreak: false });
  }
  const coloring = findColoring(r.slug);
  if (coloring) {
    page(L("דף צביעה לגן"));
    await drawColoring(pdf, coloring);
    return finish();
  }
  if (studio) {
    studioPrint(pdf, page, studio.slug, studio.theme);
    return finish();
  }
  if (exercises) {
    page(L("דף תרגול"));
    let nextRow = 200;
    const sheetInstructions = canonicalPath?.startsWith("/worksheets/")
      ? r.method
      : undefined;
    if (sheetInstructions) {
      printText(pdf.fontSize(13), sheetInstructions, 48, nextRow, {
        width: 495,
        align,
      });
      nextRow = pdf.y + 20;
    }
    const cards = arithmeticCards[canonicalPath?.replace(/^\/worksheets\//, "") ?? ""];
    if (cards) {
      const gap = 5;
      const width = (494 - (cards.cells.length - 1) * gap) / cards.cells.length;
      cards.cells.forEach((value, index) => {
        const x = 48 + index * (width + gap);
        pdf.roundedRect(x, nextRow, width, 44, 6).lineWidth(1).stroke("#737e90");
        pdf.fillColor("#152441").fontSize(24).text(value, x, nextRow + 6, { width, align: "center", lineBreak: false });
      });
      printText(pdf.fontSize(11), cards.label, 48, nextRow + 51, { width: 494, align });
      nextRow = pdf.y + 14;
    }
    const table = worksheetTable(
      canonicalPath?.replace(/^\/worksheets\//, "") ?? "",
    );
    if (table) {
      printText(pdf.fontSize(12), table.caption, 48, nextRow, {
        width: 495,
        align,
      });
      nextRow = pdf.y + 7;
      // Keep the blank student grid beside its data. Both axes count from
      // the top left, independent of the reading direction of the table.
      const grid = table.mapGrid;
      const tableTop = nextRow;
      if (grid) {
        const left = 62, side = 120, step = side / grid;
        pdf.save().fontSize(10).fillColor("#182244").lineWidth(0.7);
        for (let i = 0; i <= grid; i++) {
          const x = left + i * step, y = tableTop + i * step;
          pdf.moveTo(x, tableTop).lineTo(x, tableTop + side).stroke("#718296");
          pdf.moveTo(left, y).lineTo(left + side, y).stroke("#718296");
          const label = { width: 12, align: "center" as const, lineBreak: false };
          pdf.text(String(i), x - 6, tableTop - 14, label);
          pdf.text(String(i), left - 14, y - 6, label);
        }
        pdf.restore();
      }
      const width = (grid ? 340 : 495) / table.headers.length,
        height = 25;
      for (const [index, row] of [table.headers, ...table.rows].entries()) {
        for (const [col, value] of row.entries()) {
          const x = 543 - (col + 1) * width;
          pdf
            .rect(x, nextRow, width, height)
            .fillAndStroke(index === 0 ? "#edf2f7" : "#ffffff", "#64748b");
          printText(
            pdf.fillColor("#182244").fontSize(11),
            value,
            x + 3,
            nextRow + 5,
            { width: width - 6, align: "center" },
          );
        }
        nextRow += height;
      }
      if (grid) nextRow = Math.max(nextRow, tableTop + 120);
      nextRow += 14;
    }
    const trails =
      trailIllustrations[canonicalPath?.replace(/^\/worksheets\//, "") ?? ""];
    if (trails) {
      for (const [i, points] of trails.entries()) {
        const left = 367 - i * 151;
        pdf
          .save()
          .roundedRect(left, nextRow, 142, 85, 5)
          .strokeColor("#a2a7b0")
          .stroke();
        pdf
          .fontSize(11)
          .fillColor("#182244")
          .text(String(i + 1), left + 113, nextRow + 6, { width: 18 });
        pdf
          .lineWidth(2.5)
          .strokeColor("#182244")
          .moveTo(left + points[0][0], nextRow + points[0][1]);
        for (const [x, y] of points.slice(1)) pdf.lineTo(left + x, nextRow + y);
        pdf
          .stroke()
          .circle(left + points[0][0], nextRow + points[0][1], 3.5)
          .fill("#182244")
          .restore();
      }
      nextRow += 102;
    }
    exercises.forEach((row, i) => {
      const prompt = i + 1 + ". " + row.prompt;
      const height = pdf.fontSize(13).heightOfString(prompt, { width: 495 });
      const rowHeight = Math.max(61, height + 36);
      if (nextRow + rowHeight > 700) {
        page(L("דף תרגול") + " · " + L("המשך"));
        nextRow = 200;
      }
      const y = nextRow;
      nextRow += rowHeight;
      printText(pdf.fontSize(13), prompt, 48, y, {
        align,
        width: 495,
      });
      pdf
        .moveTo(56, nextRow - 15)
        .lineTo(535, nextRow - 15)
        .strokeColor("#b1aabf")
        .stroke();
    });
    if (cards?.diagram) {
      // Leave the QR footer clear even when the instructions wrap to another line.
      const diagramHeight = cards.diagram === "hundred-grids" ? 109 : 47;
      if (nextRow + diagramHeight > 713) {
        page(L("דף תרגול") + " · " + L("המשך"));
        nextRow = 200;
      }
      pdf.save().strokeColor("#334155").fillColor("#152441");
      if (cards.diagram === "hundred-grids") {
        for (let exercise = 0; exercise < 4; exercise++) {
          const left = 433 - exercise * 124;
          const top = nextRow + 15;
          pdf.fontSize(10).text(String(exercise + 1), left, nextRow, {
            width: 90, align: "center", lineBreak: false,
          });
          for (let tick = 0; tick <= 10; tick++) {
            const distance = tick * 9;
            pdf.lineWidth(tick % 5 === 0 ? 1 : 0.5);
            pdf.moveTo(left + distance, top).lineTo(left + distance, top + 90).stroke();
            pdf.moveTo(left, top + distance).lineTo(left + 90, top + distance).stroke();
          }
        }
      } else {
        const left = 106, right = 436, y = nextRow + 12;
        pdf.lineWidth(1).moveTo(left - 40, y).lineTo(right + 85, y).stroke();
        for (let tick = 0; tick <= 10; tick++) {
          const x = left + tick * (right - left) / 10;
          const height = tick % 5 === 0 ? 7 : 4;
          pdf.moveTo(x, y - height).lineTo(x, y + height).stroke();
        }
        for (const [x, label] of [[left, "2.30"], [right, "2.40"]] as const) {
          pdf.fontSize(11).text(label, x - 20, y + 10, {
            width: 40, align: "center", lineBreak: false,
          });
        }
      }
      pdf.restore();
    }
    page(L("פתרונות ונימוקים"));
    let answerY = 200;
    exercises.forEach((row, i) => {
      const solution = i + 1 + ". " + row.answer + " · " + row.why;
      const height = pdf.fontSize(13).heightOfString(solution, { width: 495 });
      if (answerY + height > 700) {
        page(L("פתרונות ונימוקים") + " · " + L("המשך"));
        answerY = 200;
      }
      printText(pdf.fontSize(13), solution, 48, answerY, {
        align,
        width: 495,
      });
      answerY = Math.max(answerY + 60, pdf.y + 14);
    });
    return finish();
  }
  if (article) {
    page(article.channel === "news" ? "מערכת KitaNews" : L("מגזין KitaAlef"));
    let y = 195;
    for (const line of [
      r.intro,
      ...article.sections.flatMap((s) => [s.heading, s.text]),
    ]) {
      pdf.fontSize(13);
      const height = pdf.heightOfString(line, { width: 495 });
      if (y + height > 700) {
        page(L("המשך"));
        y = 190;
      }
      printText(pdf.fontSize(13), line, 48, y, { width: 495, align });
      y = Math.max(y + height, pdf.y) + 12;
    }
    return finish();
  }
  page(L("דף עבודה") + " · " + (r.lang ? bandLabel(r.band, r.lang) : r.band));
  const graph = scaledGraph(r.slug);
  if (graph) {
    drawScaledGraph(pdf, graph);
  } else if (r.slug === "school-year") {
    printText(
      pdf.fontSize(14),
      "בתי ספר יסודיים · החינוך העברי · תשפ״ז",
      48,
      188,
      {
        align,
        width: 490,
      },
    );
    schoolVacations.forEach((vacation, i) => {
      const y = 228 + i * 53;
      printText(pdf.fontSize(14), vacation.name, 335, y, {
        width: 204,
        align,
      });
      pdf.fontSize(11).text(vacation.start + " – " + vacation.end, 148, y, {
        width: 175,
        align: "center",
      });
      pdf.text(vacation.back, 49, y, { width: 86, align: "center" });
      pdf
        .moveTo(50, y + 25)
        .lineTo(540, y + 25)
        .strokeColor("#cabfde")
        .stroke();
    });
    printText(pdf.fontSize(10), "חזרה ללימודים", 48, 205, {
      width: 90,
      align: "center",
    });
    printText(pdf, "תקופת החופשה", 150, 205, { width: 175, align: "center" });
  } else if (r.slug === "garden-labels") {
    for (let i = 0; i < 8; i++) {
      const x = 54 + (i % 2) * 248,
        y = 215 + Math.floor(i / 2) * 117;
      pdf.roundedRect(x, y, 232, 98, 12).strokeColor("#998ca1").stroke();
      pdf.circle(x + 47, y + 44, 27).stroke();
      pdf
        .moveTo(x + 85, y + 65)
        .lineTo(x + 213, y + 65)
        .stroke();
    }
  } else if (r.slug === "garden-week") {
    ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי"].forEach((name, i) => {
      const y = 220 + i * 76;
      printText(pdf.fontSize(14), name, 420, y, { align, width: 115 });
      pdf
        .moveTo(54, y + 28)
        .lineTo(540, y + 28)
        .strokeColor("#948ba8")
        .stroke();
    });
  } else if (r.slug === "garden-shapes" || r.slug === "line-trails") {
    for (let row = 0; row < 3; row++) {
      const y = 250 + row * 145;
      if (r.slug === "garden-shapes") {
        pdf.circle(420, y, 45).stroke();
        pdf.rect(226, y - 40, 80, 80).stroke();
        pdf.polygon([70, y + 40], [116, y - 40], [162, y + 40]).stroke();
      } else {
        pdf.save().lineWidth(2).dash(4, { space: 6 }).moveTo(55, y);
        for (let j = 0; j < 6; j++) {
          const x = 55 + j * 78;
          pdf.bezierCurveTo(
            x + 25,
            y - 25 * row,
            x + 50,
            y + 25 * row,
            x + 78,
            y,
          );
        }
        pdf.stroke().restore();
      }
    }
  } else {
    // A long example pushes the questions down instead of running through the first answer line.
    const [example, ...tasks] = printable(r);
    printText(pdf.fontSize(15), example, 48, 215, { align, width: 494 });
    let y = Math.max(337, pdf.y + 28);
    for (const task of tasks) {
      if (y + 71 > 712) {
        page(L("דף עבודה") + " · " + L("המשך"));
        y = 215;
      }
      printText(pdf.fontSize(15), task, 48, y, { align, width: 494 });
      const line = Math.max(y + 71, pdf.y + 22);
      pdf.moveTo(52, line).lineTo(541, line).strokeColor("#918b9a").stroke();
      y = line + 32;
    }
  }
  page(L("פתרונות והנחיות"));
  const q = question(r.slug);
  printText(pdf.fontSize(16), q.prompt, 48, 225, {
    align,
    width: 500,
  });
  printText(pdf, q.correct + " — " + q.why, 48, 300, {
    align,
    width: 500,
  });
  printText(
    pdf,
    L("לשאלות הפתוחות יכולות להיות מספר תשובות. בדקו אם ההסבר מתאים לדוגמה והציעו דרך נוספת."),
    48,
    415,
    { width: 494, align },
  );
  if (graph) {
    printText(pdf.fontSize(15), graph.question, 48, 490, { width: 494, align });
    printText(pdf.fontSize(14), graph.answer, 48, 555, { width: 494, align });
  }
  const practice = measurementPractice(r.slug);
  const rowsPerPage = 4;
  for (let start = 0; start < practice.length; start += rowsPerPage) {
    page(practiceHeadings(r.slug, !!graph).questions);
    practice.slice(start, start + rowsPerPage).forEach(({ prompt }, row) => {
      const y = 208 + row * 120;
      printText(pdf.fontSize(14), (start + row + 1) + ". " + prompt, 48, y, { width: 494, align });
      pdf.moveTo(52, y + 85).lineTo(541, y + 85).strokeColor("#918b9a").stroke();
    });
  }
  for (let start = 0; start < practice.length; start += rowsPerPage) {
    page(practiceHeadings(r.slug, !!graph).solutions);
    practice.slice(start, start + rowsPerPage).forEach(({ answer, why }, row) => {
      const y = 208 + row * 120;
      printText(pdf.fontSize(16), (start + row + 1) + ". " + answer, 48, y, { width: 494, align });
      printText(pdf.fontSize(13), why, 48, y + 32, { width: 494, align });
    });
  }
  return finish();
}
