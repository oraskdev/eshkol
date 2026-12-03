import "server-only";
import pptxgen from "pptxgenjs";
import sharp from "sharp";
import QRCode from "qrcode";
import { readFile } from "node:fs/promises";
import { SITE } from "../public-site";
import { schoolVacations } from "../school-vacations";
import type { Resource } from "./catalog";
import { question } from "./practice";

export function annualICS() {
  const date = (v: string) => v.replaceAll("-", "");
  const after = (v: string) =>
    new Date(Date.parse(v) + 86400000).toISOString().slice(0, 10);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//KitaAlef//School Calendar//HE",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:KitaAlef - חופשות",
  ];
  for (const v of schoolVacations)
    lines.push(
      "BEGIN:VEVENT",
      "UID:school-" + v.start + "@kitaalef.com",
      "DTSTAMP:20261203T000000Z",
      "DTSTART;VALUE=DATE:" + date(v.start),
      "DTEND;VALUE=DATE:" + date(after(v.end)),
      "SUMMARY:" + v.name,
      "URL:" + SITE + "/calendars",
      "END:VEVENT",
    );
  return lines.concat("END:VCALENDAR", "").join("\r\n");
}
export async function teachingExport(r: Resource, format: "pptx" | "png") {
  const url = SITE + "/learn/" + r.slug,
    qr = await QRCode.toDataURL(url, { width: 180, margin: 3 });
  const icon = await readFile("public/icons/icon-192.png");
  const q = question(r.slug);
  if (format === "pptx") {
    const deck = new pptxgen();
    deck.layout = "LAYOUT_WIDE";
    deck.author = "KitaAlef";
    deck.title = r.title;
    deck.rtlMode = true;
    for (const [heading, body] of [
      [r.title, r.intro],
      ["מתנסים יחד", r.example],
      ["בדיקת הבנה", q.prompt],
      ["פתרון", q.correct + " · " + q.why],
    ]) {
      const slide = deck.addSlide();
      slide.background = { color: "F7F2FF" };
      slide.addImage({
        data: "image/png;base64," + icon.toString("base64"),
        x: 0.5,
        y: 0.3,
        w: 0.75,
        h: 0.75,
      });
      slide.addImage({
        data: "image/png;base64," + icon.toString("base64"),
        x: 5.1,
        y: 2.2,
        w: 3,
        h: 3,
        transparency: 93,
      });
      slide.addText(heading, {
        x: 1.4,
        y: 1.1,
        w: 11.1,
        h: 1.0,
        fontSize: 34,
        color: "382451",
        bold: true,
        align: "right",
        rtlMode: true,
        lang: "he-IL",
      });
      slide.addText(body, {
        x: 1.3,
        y: 2.7,
        w: 11.2,
        h: 2.6,
        fontSize: 26,
        color: "262539",
        align: "right",
        rtlMode: true,
        lang: "he-IL",
      });
      slide.addImage({ data: qr, x: 0.5, y: 6.1, w: 0.95, h: 0.95 });
      slide.addText("kitaalef.com", {
        x: 1.6,
        y: 6.4,
        w: 3,
        h: 0.4,
        fontSize: 15,
        hyperlink: { url },
      });
    }
    return Buffer.from(
      (await deck.write({ outputType: "nodebuffer" })) as Buffer,
    );
  }
  const escape = (s: string) =>
    s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const label = (s: string, size: number) =>
    sharp({
      text: {
        text: escape(s),
        font: "DejaVu Sans " + size,
        fontfile: "assets/learning/DejaVuSans.ttf",
        width: 945,
        align: "right",
        rgba: true,
      },
    })
      .png()
      .toBuffer();
  const watermark = await sharp(icon)
    .resize(360)
    .ensureAlpha(0.07)
    .png()
    .toBuffer();
  return sharp({
    create: { width: 1120, height: 1400, channels: 3, background: "#fffaf2" },
  })
    .composite([
      { input: icon, top: 45, left: 55 },
      { input: watermark, top: 610, left: 380 },
      { input: await label(r.title, 44), top: 282, left: 80 },
      { input: await label(r.intro, 32), top: 492, left: 80 },
      { input: await label(r.example, 32), top: 870, left: 80 },
      { input: Buffer.from(qr.split(",")[1], "base64"), left: 60, top: 1160 },
      { input: await label("kitaalef.com", 23), top: 1230, left: 80 },
    ])
    .png()
    .toBuffer();
}
