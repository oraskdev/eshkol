import { PDFiumLibrary } from "@hyzyla/pdfium";
import sharp from "sharp";
let engine: Promise<PDFiumLibrary> | undefined;
export async function firstPage(pdf: Buffer) {
  engine ??= PDFiumLibrary.init().catch((error) => { engine = undefined; throw error; });
  const document = await (await engine).loadDocument(pdf);
  try {
    const page = document.getPage(0);
    try {
      const image = await page.render({ scale: 840 / page.getOriginalSize().originalWidth, colorSpace: "RGBA" });
      return await sharp(Buffer.from(image.data), {
        raw: { width: image.width, height: image.height, channels: 4 },
      }).webp({ quality: 83 }).toBuffer();
    } finally {
      page.close();
    }
  } finally {
    document.destroy();
  }
}

