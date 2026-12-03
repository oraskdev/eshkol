import sharp from "sharp";
import { mkdir } from "node:fs/promises";
const subjects = {
  kindergarten: [
    "#ffeeac",
    "#fcab99",
    '<circle cx="150" cy="170" r="92"/><rect x="280" y="94" width="156" height="156" rx="18"/><path d="M510 250l103-172 98 172z"/>',
  ],
  parents: [
    "#ffe8dc",
    "#fac1b2",
    '<path d="M65 187l145-117 139 117v118H65zM406 185l129-93 118 93v106H406z"/>',
  ],
  teachers: [
    "#dcf3e5",
    "#95dacf",
    '<rect x="82" y="40" width="553" height="229" rx="20"/><path fill="none" stroke="white" stroke-width="13" d="M141 122h253m-253 52h129m137 25 57-55 49 29 64-72"/>',
  ],
  elementary: [
    "#fbdfb3",
    "#f6bd83",
    '<g stroke="white" stroke-width="5"><rect x="60" y="65" width="240" height="170" rx="10"/><path fill="none" d="M108 65v170m48-170v170m48-170v170m48-170v170M60 150h240"/></g><circle cx="492" cy="150" r="87"/><path fill="white" d="M492 150V63a87 87 0 0 1 87 87z"/>',
  ],
  secondary: [
    "#dfe5ff",
    "#aba8e9",
    '<path fill="none" stroke-width="13" stroke="#383064" d="M69 49v230h590M105 249l154-121 108 36L580 68"/><circle cx="259" cy="128" r="18"/><circle cx="367" cy="164" r="18"/>',
  ],
  exams: [
    "#fce2ef",
    "#dfa6ca",
    '<rect x="120" y="35" width="365" height="263" rx="20"/><path fill="none" stroke="white" stroke-width="12" d="m177 115 17 17 31-40m32 23h136m-219 91 17 16 31-38m34 20h142"/><circle cx="581" cy="156" r="72"/><path fill="none" stroke="white" stroke-width="9" d="M581 110v47l28 15"/>',
  ],
  students: [
    "#dddfff",
    "#a9bcf3",
    '<path d="m38 135 293-105 293 105-293 107zM142 203l190 68 193-68v60l-193 65-190-65z"/><path fill="none" stroke="#383064" stroke-width="12" d="M607 135v109"/>',
  ],
  holidays: [
    "#ffebc9",
    "#f6cc84",
    '<rect x="108" y="58" width="483" height="236" rx="22"/><path fill="none" stroke="white" stroke-width="10" d="M108 118h483m-375 37h46m52 0h46m52 0h46m-242 67h46m52 0h46m52 0h46"/>',
  ],
  technology: [
    "#d0f3ed",
    "#88d5d6",
    '<rect x="184" y="54" width="330" height="244" rx="34"/><g fill="none" stroke="#383064" stroke-width="14"><path d="M80 111h104m-104 90h104m330-90h105m-105 90h105"/></g><path fill="none" stroke="white" stroke-width="13" d="m291 131-51 46 51 46m116-92 51 46-51 46"/>',
  ],
  enrichment: [
    "#eee2fc",
    "#cfb2e8",
    '<circle fill="none" stroke="#383064" stroke-width="26" cx="260" cy="155" r="91"/><path fill="none" stroke="#383064" stroke-width="27" d="m329 224 94 81"/><path d="m523 80 21 49 50 21-50 21-21 51-19-51-51-21 51-21z"/>',
  ],
};
await mkdir("public/editorial", { recursive: true });
for (const [name, [light, dark, shape]] of Object.entries(subjects)) {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630"><defs><linearGradient id="b" x2="1" y2="1"><stop stop-color="' +
    light +
    '"/><stop offset="1" stop-color="' +
    dark +
    '"/></linearGradient></defs><rect width="1200" height="630" fill="url(#b)"/><circle cx="5" cy="600" r="230" fill="white" opacity=".3"/><circle cx="1090" cy="0" r="200" fill="white" opacity=".3"/><g transform="translate(240 120) scale(1.06)" fill="#383064">' +
    shape +
    "</g></svg>";
  await sharp(Buffer.from(svg))
    .resize(1200, 630)
    .webp({ quality: 87 })
    .toFile("public/editorial/" + name + ".webp");
}
