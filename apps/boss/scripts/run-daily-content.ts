import { runDailyContent } from "../lib/daily-content/runner.ts";

const args = process.argv.slice(2);
function option(name: string): string | undefined {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : undefined;
}

const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const date = option("--date") || today;
const outputRoot = option("--output-root");
if (outputRoot) process.env.XCL_DAILY_CONTENT_OUTPUT_ROOT = outputRoot;

const manifest = await runDailyContent({ date, force: args.includes("--force") });
process.stdout.write(`${JSON.stringify({ ok: true, date: manifest.date, status: manifest.status, mode: manifest.generationMode, attempts: manifest.attempts, score: manifest.quality.score, deliveryUrl: manifest.notification.deliveryUrl }, null, 2)}\n`);
