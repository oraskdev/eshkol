import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";

const original = "assets/kitaalef-logo-pencil.png";
// The original has a near-white photographic matte. Preserve hue and recover alpha
// only on near-white neutral pixels and their antialiased fringe.
const { data, info } = await sharp(original)
  .removeAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
const rgba = Buffer.alloc(info.width * info.height * 4);
for (let i = 0; i < info.width * info.height; i++) {
  const rgb = [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]],
    low = Math.min(...rgb),
    saturation = Math.max(...rgb) - low;
  const alpha = Math.max(
    0,
    Math.min(1, Math.max((246 - low) / 35, (saturation - 11) / 38)),
  );
  for (let c = 0; c < 3; c++)
    rgba[i * 4 + c] = alpha
      ? Math.max(
          0,
          Math.min(255, Math.round((rgb[c] - (1 - alpha) * 252) / alpha)),
        )
      : 0;
  rgba[i * 4 + 3] = Math.round(alpha * 255);
}
const transparent = await sharp(rgba, {
  raw: { width: info.width, height: info.height, channels: 4 },
})
  .png()
  .toBuffer();
const icon = await sharp(transparent)
  .extract({ left: 355, top: 6, width: 710, height: 710 })
  .png()
  .toBuffer();
const wordmark = await sharp(transparent)
  .extract({ left: 186, top: 712, width: 1072, height: 221 })
  .resize({ width: 560 })
  .png()
  .toBuffer();
await mkdir("public/icons", { recursive: true });
await sharp(transparent)
  .trim({ threshold: 12 })
  .png()
  .toFile("public/icons/full-logo.png");
await sharp("public/icons/full-logo.png")
  .resize({ width: 720 })
  .webp({ quality: 92 })
  .toFile("public/icons/kitaalef.webp");
const printMaster = await sharp({
  create: { width: 710, height: 710, channels: 3, background: "#142746" },
})
  .joinChannel(await sharp(icon).extractChannel("alpha").png().toBuffer())
  .png()
  .toBuffer();
await sharp(printMaster)
  .resize(180, 180)
  .png()
  .toFile("public/icons/print-mark.png");
const mark = await sharp(icon).resize(110).png().toBuffer();
const lockup = await sharp({
  create: { width: 512, height: 120, channels: 4, background: "#0000" },
})
  .composite([
    { input: mark, left: 2, top: 5 },
    {
      input: await sharp(wordmark).resize(378).png().toBuffer(),
      left: 123,
      top: 20,
    },
  ])
  .png()
  .toBuffer();
await sharp(lockup).webp({ quality: 95 }).toFile("public/icons/lockup.webp");
await sharp({
  create: { width: 512, height: 120, channels: 3, background: "white" },
})
  .joinChannel(await sharp(lockup).extractChannel("alpha").png().toBuffer())
  .webp()
  .toFile("public/icons/lockup-light.webp");
await sharp({
  create: { width: 1200, height: 630, channels: 3, background: "#eaf3fa" },
})
  .composite([
    {
      input: await sharp(lockup).resize(840).png().toBuffer(),
      gravity: "center",
    },
  ])
  .webp({ quality: 92 })
  .toFile("public/icons/social-card.webp");
for (const size of [192, 512]) {
  const inset = Math.floor(size * 0.16),
    inner = size - 2 * inset;
  await sharp(icon)
    .resize(size)
    .png()
    .toFile("public/icons/icon-" + size + ".png");
  await sharp(icon)
    .resize(inner)
    .extend({
      left: inset,
      right: inset,
      top: inset,
      bottom: inset,
      background: "white",
    })
    .png()
    .toFile("public/icons/maskable-" + size + ".png");
}
await sharp(icon).resize(180).png().toFile("src/app/apple-icon.png");
await sharp(icon).resize(48).png().toFile("public/favicon.png");
// Keep existing SVG URLs as raster containers, without tracing the artwork.
const small = await sharp(icon).resize(128).png().toBuffer();
const svg =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><image width="128" height="128" href="data:image/png;base64,' +
  small.toString("base64") +
  '"/></svg>';
for (const path of ["src/app/icon.svg", "public/icons/icon.svg"])
  await writeFile(path, svg);
const sizes = [16, 32, 48],
  entries = await Promise.all(
    sizes.map((s) => sharp(icon).resize(s).ensureAlpha().png().toBuffer()),
  );
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
entries.forEach((entry, i) => {
  const pos = 6 + 16 * i;
  header[pos] = header[pos + 1] = sizes[i];
  header.writeUInt16LE(1, pos + 4);
  header.writeUInt16LE(32, pos + 6);
  header.writeUInt32LE(entry.length, pos + 8);
  header.writeUInt32LE(offset, pos + 12);
  offset += entry.length;
});
await writeFile("src/app/favicon.ico", Buffer.concat([header, ...entries]));
