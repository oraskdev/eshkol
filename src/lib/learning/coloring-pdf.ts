import "server-only";
import path from "node:path";
import sharp from "sharp";
import { type coloringPages, coloringPrompt } from "./coloring";
import { printText } from "./print-text";

export async function drawColoring(pdf: PDFKit.PDFDocument, item: typeof coloringPages[number]) {
  const image = await sharp(path.join(process.cwd(),"assets/coloring",item.code+".svg"),{density:240})
    .resize(1200,1200,{fit:"contain",background:"#ffffff00"}).png().toBuffer();
  pdf.image(image,81,195,{width:432,height:432});
  printText(pdf.fillColor("#252525").fontSize(11),coloringPrompt(item),53,648,{width:487,align:"right"});
  const credit=item.author==="KitaAlef" ? "Original illustration: KitaAlef" : "OpenMoji / "+item.author+" / CC BY-SA 4.0";
  pdf.fontSize(8).text(credit,122,731,{lineBreak:false,link:item.author==="KitaAlef" ? undefined : "https://openmoji.org/library/emoji-"+item.code+"/"});
}
