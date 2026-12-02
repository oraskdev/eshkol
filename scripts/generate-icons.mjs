// The same outlined letterform is used in the public wordmark and app icons.
import sharp from "sharp";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const source = await readFile("src/app/icon.svg", "utf8");
const mask = source.replace('rx="15"', 'rx="0"').replace('<path', '<g transform="translate(6.4 6.4) scale(.8)"><path').replace('</svg>', '</g></svg>');
await mkdir("public/icons", { recursive: true });
await writeFile("public/icons/icon.svg", source);
for (const [image, size, name] of [
  [source, 192, "public/icons/icon-192.png"], [source, 512, "public/icons/icon-512.png"],
  [mask, 512, "public/icons/maskable-512.png"], [mask, 180, "src/app/apple-icon.png"], [source, 48, "public/favicon.png"],
]) {
  await sharp(Buffer.from(image), {density: 600}).resize(size, size).png().toFile(name);
}
// ICO supports embedded PNG entries, including small browser-tab sizes.
const entries = await Promise.all([16,32,48].map(size => sharp(Buffer.from(source), {density:600}).resize(size).png().toBuffer()));
const header = Buffer.alloc(6 + 16 * entries.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(entries.length, 4);
let offset = header.length;
entries.forEach((entry, i) => {
  const pos = 6 + 16 * i;
  header[pos] = header[pos + 1] = [16,32,48][i];
  header.writeUInt16LE(1, pos + 4);
  header.writeUInt16LE(32, pos + 6);
  header.writeUInt32LE(entry.length, pos + 8);
  header.writeUInt32LE(offset, pos + 12);
  offset += entry.length;
});
await writeFile("src/app/favicon.ico", Buffer.concat([header, ...entries]));
