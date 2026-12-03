import "server-only";

import PDFDocument from "pdfkit";
import { studioPrint } from "./studio-print";
import type { Theme } from "./studio";
import QRCode from "qrcode";
import path from "node:path";
import { schoolVacations } from "../school-vacations";
import { SITE } from "../public-site";
import { type Resource } from "./catalog";
import { printable, question } from "./practice";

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
    margin: 48,
    autoFirstPage: false,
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
      width: 144,
      margin: 2,
    },
  );
  const font = path.join(process.cwd(), "assets/learning/DejaVuSans.ttf");
  function page(label: string) {
    pdf.addPage();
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
    pdf.fontSize(22).text(r.title, 48, 108, { width: 500, align: "right" });
    pdf
      .fillColor("#333333")
      .fontSize(14)
      .text(label, 48, 154, { width: 500, align: "right" });
    pdf.image(qr, 48, 724, { width: 64 });
    pdf.fontSize(11).text("kitaalef.com", 122, 753, { lineBreak: false });
  }
  if (studio) {
    studioPrint(pdf, page, studio.slug, studio.theme);
    pdf.end();
    return done;
  }
  if (exercises) {
    page("דף תרגול");
    let nextRow = 200;
    const sheetInstructions = canonicalPath?.startsWith("/worksheets/")
      ? r.method
      : undefined;
    if (sheetInstructions) {
      pdf
        .fontSize(13)
        .text(sheetInstructions, 48, nextRow, { width: 495, align: "right" });
      nextRow = pdf.y + 20;
    }
    exercises.forEach((row, i) => {
      const prompt = i + 1 + ". " + row.prompt;
      const height = pdf.fontSize(13).heightOfString(prompt, { width: 495 });
      const rowHeight = Math.max(61, height + 36);
      if (nextRow + rowHeight > 700) {
        page("דף תרגול · המשך");
        nextRow = 200;
      }
      const y = nextRow;
      nextRow += rowHeight;
      pdf.fontSize(13).text(prompt, 48, y, { align: "right", width: 495 });
      pdf
        .moveTo(56, nextRow - 15)
        .lineTo(535, nextRow - 15)
        .strokeColor("#b1aabf")
        .stroke();
    });
    page("פתרונות ונימוקים");
    let answerY = 200;
    exercises.forEach((row, i) => {
      const solution = i + 1 + ". " + row.answer + " · " + row.why;
      const height = pdf.fontSize(13).heightOfString(solution, { width: 495 });
      if (answerY + height > 700) {
        page("פתרונות ונימוקים · המשך");
        answerY = 200;
      }
      pdf
        .fontSize(13)
        .text(solution, 48, answerY, { align: "right", width: 495 });
      answerY = Math.max(answerY + 60, pdf.y + 14);
    });
    pdf.end();
    return done;
  }
  if (article) {
    page(article.channel === "news" ? "מערכת KitaNews" : "מגזין KitaAlef");
    let y = 195;
    for (const line of [
      r.intro,
      ...article.sections.flatMap((s) => [s.heading, s.text]),
    ]) {
      pdf.fontSize(13);
      const height = pdf.heightOfString(line, { width: 495 });
      if (y + height > 700) {
        page("המשך");
        y = 190;
      }
      pdf.fontSize(13).text(line, 48, y, { width: 495, align: "right" });
      y += height + 12;
    }
    pdf.end();
    return done;
  }
  page("דף עבודה · " + r.band);
  if (r.slug === "school-year") {
    pdf.fontSize(14).text("בתי ספר יסודיים · החינוך העברי · תשפ״ז", 48, 188, {
      align: "right",
      width: 490,
    });
    schoolVacations.forEach((vacation, i) => {
      const y = 228 + i * 53;
      pdf
        .fontSize(14)
        .text(vacation.name, 335, y, { width: 204, align: "right" });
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
    pdf
      .fontSize(10)
      .text("חזרה ללימודים", 48, 205, { width: 90, align: "center" });
    pdf.text("תקופת החופשה", 150, 205, { width: 175, align: "center" });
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
      pdf.fontSize(14).text(name, 420, y, { align: "right", width: 115 });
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
  } else
    printable(r).forEach((line, i) => {
      const y = 215 + i * 122;
      pdf.fontSize(15).text(line, 48, y, { align: "right", width: 494 });
      pdf
        .moveTo(52, y + 71)
        .lineTo(541, y + 71)
        .strokeColor("#918b9a")
        .stroke();
    });
  page("פתרונות והנחיות");
  const q = question(r.slug);
  pdf.fontSize(16).text(q.prompt, 48, 225, { align: "right", width: 500 });
  pdf.text(q.correct + " — " + q.why, 48, 300, { align: "right", width: 500 });
  pdf.text(
    "לשאלות הפתוחות יכולות להיות מספר תשובות. בדקו אם ההסבר מתאים לדוגמה והציעו דרך נוספת.",
    48,
    415,
    { width: 494, align: "right" },
  );
  pdf.end();
  return done;
}
