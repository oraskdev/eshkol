import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import sharp from "sharp";
import jsQR from "jsqr";
import { PrismaClient } from "@prisma/client";
const base = process.env.APP_URL,
  dbUrl = process.env.DATABASE_URL;
if (
  !base ||
  !dbUrl ||
  new URL(base).hostname !== "127.0.0.1" ||
  new URL(dbUrl).hostname !== "127.0.0.1" ||
  !/(test|preview)/.test(new URL(dbUrl).pathname)
)
  throw Error("Isolated local app and database required");
const db = new PrismaClient(),
  emails = [],
  headers = { Origin: base, "Content-Type": "application/json" };
async function actor() {
  const email = randomUUID() + "@example.invalid";
  emails.push(email);
  const res = await fetch(base + "/api/learning/auth", {
    method: "POST",
    headers,
    body: JSON.stringify({
      mode: "register",
      adult: true,
      email,
      password: randomUUID(),
      action: "download",
    }),
  });
  assert.equal(res.status, 200);
  return res.headers
    .getSetCookie()
    .find((c) => c.startsWith("kita_learning_session="))
    .split(";")[0];
}
const worksheets = JSON.parse(
  readFileSync("src/lib/learning/worksheet-index.json", "utf8"),
);
const studios = [
  ["picture-bingo", 5],
  ["dictation", 2],
  ["memory-cards", 2],
  ["group-certificate", 1],
  ["family-invite", 1],
  ["shelf-labels", 1],
];
try {
  const other = await actor();
  let cookie = await actor(),
    total = 0;
  const files = [
    ...worksheets.map((w) => [
      "ws-" + w.slug,
      "/worksheets/" + w.slug,
      "download",
      "pdf",
      2,
    ]),
    ...studios.map(([s, n]) => [
      "studio-" + s,
      "/studio/" + s,
      "generate",
      "words",
      n,
    ]),
  ];
  for (const [i, [slug, path, action, value, pages]] of files.entries()) {
    if (i > 0 && i % 18 === 0) cookie = await actor();
    const post = await fetch(base + "/api/learning/action", {
      method: "POST",
      headers: { ...headers, cookie },
      body: JSON.stringify({ slug, action, value }),
    });
    assert.equal(post.status, 200, slug);
    const payload = await post.json(),
      file = new URL(payload.file, base);
    if (!i) {
      assert.equal(
        (await fetch(file, { headers: { cookie: other } })).status,
        403,
      );
      const unsigned = new URL(file);
      unsigned.searchParams.delete("ticket");
      assert.equal(
        (await fetch(unsigned, { headers: { cookie } })).status,
        403,
      );
    }
    const response = await fetch(file, { headers: { cookie } });
    assert.equal(response.status, 200, slug);
    assert.match(response.headers.get("cache-control"), /private, no-store/);
    const pdf = Buffer.from(await response.arrayBuffer()),
      text = execFileSync("pdftotext", ["-", "-"], {
        input: pdf,
        encoding: "utf8",
      });
    assert.equal((text.match(/kitaalef\.com/gi) || []).length, pages, slug);
    for (let page = 1; page <= pages; page++) {
      const raster = execFileSync(
        "pdftoppm",
        [
          "-f",
          String(page),
          "-l",
          String(page),
          "-r",
          "96",
          "-x",
          "48",
          "-y",
          "940",
          "-W",
          "150",
          "-H",
          "120",
          "-png",
          "-",
        ],
        { input: pdf },
      );
      const { data, info } = await sharp(raster)
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
      assert.equal(
        jsQR(new Uint8ClampedArray(data), info.width, info.height)?.data,
        "https://kitaalef.com" + path,
        slug + " QR page " + page,
      );
      total++;
    }
  }
  console.log(
    JSON.stringify({
      worksheetPDFs: worksheets.length,
      studioPDFs: studios.length,
      verifiedPageFootersAndQRs: total,
      crossAccountAndUnsignedRequests: "403",
    }),
  );
} finally {
  await db.learningAccount.deleteMany({ where: { email: { in: emails } } });
  await db.$disconnect();
}
