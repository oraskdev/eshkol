// Both children use the existing Render service. Restart a failed radar without interrupting HTTP traffic.
import { spawn } from "node:child_process";
const web = spawn("node", ["node_modules/next/dist/bin/next", "start"], {
  stdio: "inherit",
});
// Startup records capability only. No credentials or classroom data are logged.
console.info("Editorial model credential configured", Boolean(process.env.OPENAI_API_KEY));
let radar,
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
    "RESEND_API_KEY",
    "EMAIL_FROM",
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
  if (process.env.KITA_RADAR_DATABASE_URL)
    env.DATABASE_URL = process.env.KITA_RADAR_DATABASE_URL;
  radar = spawn("node", ["--import", "tsx", "scripts/editorial/runner.ts"], {
    stdio: "inherit",
    env,
  });
  radar.once("exit", () => {
    if (!stopping) setTimeout(startRadar, 15000).unref();
  });
}
if (process.env.KITA_RADAR_ENABLED !== "off") startRadar();
for (const signal of ["SIGTERM", "SIGINT"])
  process.on(signal, () => {
    stopping = true;
    radar?.kill(signal);
    web.kill(signal);
  });
web.once("exit", (code) => {
  stopping = true;
  radar?.kill("SIGTERM");
  process.exitCode = code ?? 1;
});
