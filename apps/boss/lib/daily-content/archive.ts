import { access, mkdir, readFile, readdir, rename, writeFile } from "node:fs/promises";
import { constants } from "node:fs";
import path from "node:path";

import { DAILY_ARTIFACT_FILES, type ContentDraft, type DailyContentManifest, type DailyContentPackage, type DailyArtifactFile } from "./types.ts";
import { draftMarketingText } from "./quality.ts";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function assertDailyDate(value: string): string {
  if (!DATE_PATTERN.test(value) || Number.isNaN(Date.parse(`${value}T00:00:00+08:00`))) throw new Error("日期必须为 YYYY-MM-DD 格式");
  return value;
}

export function dailyOutputRoot(env: NodeJS.ProcessEnv = process.env): string {
  return path.resolve(env.XCL_DAILY_CONTENT_OUTPUT_ROOT || path.join(process.cwd(), "data", "daily-content"));
}

export function packageDirectory(date: string, env: NodeJS.ProcessEnv = process.env): string {
  return path.join(dailyOutputRoot(env), assertDailyDate(date));
}

export async function ensureDailyStorage(env: NodeJS.ProcessEnv = process.env): Promise<string> {
  const root = dailyOutputRoot(env);
  await mkdir(root, { recursive: true });
  await access(root, constants.R_OK | constants.W_OK);
  return root;
}

export async function preparePackageDirectory(date: string, force: boolean, env: NodeJS.ProcessEnv = process.env): Promise<string> {
  const directory = packageDirectory(date, env);
  try {
    await access(directory);
    if (!force) return directory;
    const suffix = new Date().toISOString().replaceAll(":", "-").replaceAll(".", "-");
    await rename(directory, `${directory}.previous-${suffix}`);
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code !== "ENOENT") throw error;
  }
  await mkdir(directory, { recursive: true });
  return directory;
}

export async function readDailyPackage(date: string, env: NodeJS.ProcessEnv = process.env): Promise<DailyContentPackage | null> {
  try {
    const directory = packageDirectory(date, env);
    const [manifestText, draftText] = await Promise.all([
      readFile(path.join(directory, "manifest.json"), "utf8"),
      readFile(path.join(directory, "raw-content.json"), "utf8"),
    ]);
    return { manifest: JSON.parse(manifestText) as DailyContentManifest, draft: JSON.parse(draftText) as ContentDraft };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

export async function listDailyPackages(env: NodeJS.ProcessEnv = process.env): Promise<DailyContentPackage[]> {
  const root = await ensureDailyStorage(env);
  const entries = await readdir(root, { withFileTypes: true });
  const dates = entries.filter((entry) => entry.isDirectory() && DATE_PATTERN.test(entry.name)).map((entry) => entry.name).sort().reverse();
  const packages = await Promise.all(dates.map((date) => readDailyPackage(date, env)));
  return packages.filter((item): item is DailyContentPackage => item !== null);
}

export async function recentMarketingTexts(date: string, days = 30, env: NodeJS.ProcessEnv = process.env): Promise<string[]> {
  const cutoff = new Date(`${date}T00:00:00+08:00`);
  cutoff.setDate(cutoff.getDate() - days);
  const packages = await listDailyPackages(env);
  return packages
    .filter((item) => item.manifest.status === "completed" && item.manifest.date < date && new Date(`${item.manifest.date}T00:00:00+08:00`) >= cutoff)
    .map((item) => draftMarketingText(item.draft));
}

export async function writeArtifact(directory: string, name: DailyArtifactFile | "manifest.json", value: string | Buffer): Promise<void> {
  await writeFile(path.join(directory, name), value);
}

export function artifactPath(date: string, file: string, env: NodeJS.ProcessEnv = process.env): string {
  if (!(DAILY_ARTIFACT_FILES as readonly string[]).includes(file)) throw new Error("不允许读取该文件");
  return path.join(packageDirectory(date, env), file);
}
