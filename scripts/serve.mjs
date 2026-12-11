// Both children use the existing Render service. Restart a failed radar without interrupting HTTP traffic.
import { spawn } from "node:child_process";
// Two glibc malloc arenas instead of 8 per core: far less fragmentation on the 512 MB instance.
const ARENAS = { MALLOC_ARENA_MAX: process.env.MALLOC_ARENA_MAX || "2" };
// Cap each process's Prisma pool so the three processes together stay well
// inside what the small Postgres plan can serve (the default is 2×CPUs+1 per
// process). An explicit connection_limit in the URL is kept as it is.
function withPool(url, limit) {
  if (!url || /[?&]connection_limit=/.test(url)) return url;
  return url + (url.includes("?") ? "&" : "?") + "connection_limit=" + limit + "&pool_timeout=20";
}
const web = spawn("node", ["node_modules/next/dist/bin/next", "start"], {
  stdio: "inherit",
  env: {
    ...process.env,
    ...ARENAS,
    ...(process.env.DATABASE_URL && { DATABASE_URL: withPool(process.env.DATABASE_URL, 8) }),
  },
});
// Startup records capability only. No credentials or classroom data are logged.
console.info(
  "Editorial model credential configured",
  Boolean(process.env.OPENAI_API_KEY),
);
let writer,
  radar,
  stopping = false;
function startRadar() {
  const allowed = [
    "PATH",
    "NODE_ENV",
    "RENDER_GIT_COMMIT",
    "DATABASE_URL",
    "KITA_DIGEST",
    "KITA_GUIDE_QUEUE",
    "KITA_NEWS_AUTOPUBLISH",
    // The news process uses the same priced, transactional model ledger as the writer.
    "OPENAI_API_KEY",
    "XAI_API_KEY",
    "KITA_EDITORIAL_MODEL",
    "KITA_TEXT_PROVIDER",
    "KITA_XAI_TEXT_MODEL",
    "KITA_XAI_TEXT_MONTHLY_CAP_USD",
    "KITA_XAI_NEWS_DAILY_CAP_USD",
    "KITA_XAI_NEWS_MONTHLY_RESERVE_USD",
    "RESEND_API_KEY",
    "EMAIL_FROM",
    // Search Console (sitemap resubmit + SEO autopilot coverage jobs run in this process).
    "GSC_SERVICE_ACCOUNT_JSON",
    "GSC_SITE_URL",
    "GA4_PROPERTY_ID",
    "GA4_SERVICE_ACCOUNT_JSON",
    "NODE_EXTRA_CA_CERTS",
    "NODE_USE_SYSTEM_CA",
    "NODE_USE_ENV_PROXY",
    "HTTPS_PROXY",
    "HTTP_PROXY",
    "NO_PROXY",
  ];
  const env = Object.fromEntries(
    allowed
      .filter((key) => process.env[key] !== undefined)
      .map((key) => [key, process.env[key]]),
  );
  if (!env.KITA_TEXT_PROVIDER && env.OPENAI_API_KEY) env.KITA_TEXT_PROVIDER = "openai";
  Object.assign(env, ARENAS);
  if (process.env.KITA_RADAR_DATABASE_URL)
    env.DATABASE_URL = process.env.KITA_RADAR_DATABASE_URL;
  if (env.DATABASE_URL) env.DATABASE_URL = withPool(env.DATABASE_URL, 3);
  radar = spawn("node", ["--import", "tsx", "scripts/editorial/runner.ts"], {
    stdio: "inherit",
    env,
  });
  radar.once("exit", () => {
    if (!stopping) setTimeout(startRadar, 15000).unref();
  });
}
function startWriter() {
  const env = Object.fromEntries(
    [
      "PATH",
      "NODE_ENV",
      "DATABASE_URL",
      "OPENAI_API_KEY",
      "KITA_EDITORIAL_MODEL",
      "KITA_GUIDE_QUEUE",
      // Illustrations: xAI key, persistent disk for the stored images, and image ceilings.
      "XAI_API_KEY",
      "KITA_TEXT_PROVIDER",
      "KITA_XAI_TEXT_MODEL",
      "KITA_XAI_TEXT_MONTHLY_CAP_USD",
      "KITA_XAI_TEXT_DAILY_CAP_USD",
      "KITA_XAI_NEWS_DAILY_CAP_USD",
      "KITA_XAI_NEWS_MONTHLY_RESERVE_USD",
      "KITA_XAI_ALL_TRACKS",
      "STORAGE_DIR",
      "KITA_EDITORIAL_IMAGES",
      "KITA_IMAGE_MODEL",
      "KITA_IMAGE_QUALITY",
      "KITA_IMAGE_RESOLUTION",
      "KITA_IMAGE_PRICE_USD",
      "KITA_IMAGE_CAP_USD",
      "KITA_IMAGE_DAILY_CAP_USD",
      "KITA_IMAGE_MAX_ATTEMPTS",
      "KITA_STORAGE_MIN_FREE_MB",
      "KITA_STORAGE_GC_MAX",
      "KITA_PROVIDER_CONCURRENCY",
      "NODE_EXTRA_CA_CERTS",
      "NODE_USE_SYSTEM_CA",
      "NODE_USE_ENV_PROXY",
      "HTTPS_PROXY",
      "HTTP_PROXY",
      "NO_PROXY",
    ]
      .filter((k) => process.env[k] !== undefined)
      .map((k) => [k, process.env[k]]),
  );
  Object.assign(env, ARENAS);
  if (process.env.KITA_RADAR_DATABASE_URL)
    env.DATABASE_URL = process.env.KITA_RADAR_DATABASE_URL;
  if (env.DATABASE_URL) env.DATABASE_URL = withPool(env.DATABASE_URL, 2);
  writer = spawn(
    "node",
    [
      "--conditions=react-server",
      "--import",
      "tsx",
      "scripts/editorial/author-runner.ts",
    ],
    { stdio: "inherit", env },
  );
  writer.once("exit", () => {
    if (!stopping) setTimeout(startWriter, 30000).unref();
  });
}
if (process.env.KITA_RADAR_ENABLED !== "off") {
  startRadar();
  if (
    (process.env.OPENAI_API_KEY && process.env.KITA_EDITORIAL_MODEL !== "off") ||
    process.env.XAI_API_KEY
  )
    startWriter();
}
for (const signal of ["SIGTERM", "SIGINT"])
  process.on(signal, () => {
    stopping = true;
    radar?.kill(signal);
    writer?.kill(signal);
    web.kill(signal);
  });
web.once("exit", (code) => {
  stopping = true;
  radar?.kill("SIGTERM");
  writer?.kill("SIGTERM");
  process.exitCode = code ?? 1;
});
