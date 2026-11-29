// Renders the PWA icon set from the brand SVG. Run: npm run icons
import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";

const GRAPES = [
  [30, 38, "#ffb3d5", "#f43f8e"], [50, 36, "#c9a8ff", "#7c3aed"], [70, 38, "#8fdcff", "#1a9af0"],
  [40, 54, "#ffe08a", "#ffab1a"], [60, 54, "#ffb38a", "#ff6a2b"], [50, 70, "#9af0b8", "#1fb85a"],
  [30, 60, "#c9a8ff", "#6525d3"], [70, 60, "#ffb3d5", "#e11d74"], [50, 86, "#8fdcff", "#3a6df0"],
];

function mark() {
  const defs = GRAPES.map(([, , a, b], i) => `<radialGradient id="g${i}" cx="35%" cy="30%" r="75%"><stop offset="0%" stop-color="#fff" stop-opacity=".95"/><stop offset="22%" stop-color="${a}"/><stop offset="100%" stop-color="${b}"/></radialGradient>`).join("");
  const balls = GRAPES.map(([cx, cy, , b], i) => `<circle cx="${cx}" cy="${cy}" r="11.5" fill="url(#g${i})" stroke="${b}" stroke-width="1"/><ellipse cx="${cx - 4}" cy="${cy - 5}" rx="3.2" ry="2" fill="#fff" opacity=".75" transform="rotate(-30 ${cx - 4} ${cy - 5})"/>`).join("");
  return `<defs>${defs}<linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#a8f08c"/><stop offset="100%" stop-color="#16a34a"/></linearGradient></defs>
  <path d="M50 26 C50 16 54 10 62 7" stroke="#7a4a22" stroke-width="5" stroke-linecap="round" fill="none"/>
  <path d="M53 20 C62 8 82 8 88 20 C80 30 62 30 53 20 Z" fill="url(#leaf)" stroke="#0e7a39" stroke-width="1.5"/>
  ${balls}
  <circle cx="46" cy="53" r="1.6" fill="#231942"/><circle cx="54" cy="53" r="1.6" fill="#231942"/>
  <path d="M46 57 Q50 61 54 57" stroke="#231942" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
}

/** pad = fraction of the canvas kept empty around the mark (maskable needs more). */
function icon({ rounded, pad }) {
  const s = 100 * (1 - pad * 2);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3a157a"/><stop offset="55%" stop-color="#6525d3"/><stop offset="100%" stop-color="#b03bd6"/></linearGradient>
  <radialGradient id="glow" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="#fff" stop-opacity=".9"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
  <rect width="100" height="100" rx="${rounded ? 22 : 0}" fill="url(#bg)"/>
  <circle cx="18" cy="16" r="1.6" fill="#ffc531"/><circle cx="84" cy="78" r="1.8" fill="#ff5fa2"/><circle cx="12" cy="74" r="1.2" fill="#35b8ff"/><circle cx="88" cy="24" r="1.2" fill="#fff"/>
  <circle cx="50" cy="52" r="${42 * (1 - pad * 2)}" fill="url(#glow)"/>
  <g transform="translate(${50 - s / 2} ${50 - s / 2 - 1}) scale(${s / 100})">${mark()}</g>
</svg>`;
}

await mkdir("public/icons", { recursive: true });
const std = icon({ rounded: true, pad: 0.1 });
const mask = icon({ rounded: false, pad: 0.2 });
await writeFile("public/icons/icon.svg", std);
await writeFile("src/app/icon.svg", std);
const png = (svg, size, out) => sharp(Buffer.from(svg), { density: 600 }).resize(size, size).png().toFile(out);
await png(std, 192, "public/icons/icon-192.png");
await png(std, 512, "public/icons/icon-512.png");
await png(mask, 512, "public/icons/maskable-512.png");
await png(mask, 180, "src/app/apple-icon.png");
await png(std, 48, "public/favicon.png");
console.log("icons written");
