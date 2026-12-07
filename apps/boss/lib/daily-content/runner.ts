import { open, unlink } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

import { preparePackageDirectory, readDailyPackage, recentMarketingTexts, writeArtifact } from "./archive.ts";
import { generateVerifiedTemplate, generateWithOpenAI } from "./generator.ts";
import { renderDailyReport, renderPublishCopy, renderVideoScript } from "./markdown.ts";
import { notifyDailyPackage } from "./notification.ts";
import { renderPosterPng } from "./poster.ts";
import { loadEnterpriseProfile } from "./profile.ts";
import { inspectDraft } from "./quality.ts";
import { DAILY_ARTIFACT_FILES, type ContentDraft, type DailyContentManifest, type EnterpriseProfile, type GenerationMode, type RunLogEvent } from "./types.ts";

export interface DailyRunOptions {
  date: string;
  force?: boolean;
  env?: NodeJS.ProcessEnv;
  generateAi?: typeof generateWithOpenAI;
  notify?: typeof notifyDailyPackage;
  renderPoster?: typeof renderPosterPng;
  now?: () => Date;
}

function append(logs: RunLogEvent[], level: RunLogEvent["level"], event: string, message: string, details?: Record<string, unknown>) {
  logs.push({ timestamp: new Date().toISOString(), level, event, message, details });
}

function maxRetries(env: NodeJS.ProcessEnv): number {
  const value = Number(env.XCL_DAILY_CONTENT_MAX_RETRIES || 3);
  return Number.isFinite(value) ? Math.min(5, Math.max(1, Math.trunc(value))) : 3;
}

function artifactLinks(date: string): DailyContentManifest["artifacts"] {
  return Object.fromEntries(DAILY_ARTIFACT_FILES.map((file) => [file, `/boss/api/daily-content/files/${date}/${file}`])) as DailyContentManifest["artifacts"];
}

export async function runDailyContent(options: DailyRunOptions): Promise<DailyContentManifest> {
  const env = options.env || process.env;
  const existing = await readDailyPackage(options.date, env);
  if (existing?.manifest.status === "completed" && !options.force) return existing.manifest;

  const startedAt = (options.now?.() || new Date()).toISOString();
  const runId = randomUUID();
  const directory = await preparePackageDirectory(options.date, Boolean(options.force), env);
  const lockPath = path.join(path.dirname(directory), `.lock-${options.date}`);
  const lock = await open(lockPath, "wx").catch((error) => {
    if ((error as NodeJS.ErrnoException).code === "EEXIST") throw new Error(`${options.date} 的每日内容任务已在运行`);
    throw error;
  });
  const logs: RunLogEvent[] = [];
  try {
    append(logs, "info", "run.started", "每日内容包任务开始", { runId, date: options.date });
    const profile: EnterpriseProfile = await loadEnterpriseProfile(env);
    const history = await recentMarketingTexts(options.date, 30, env);
    append(logs, "info", "profile.loaded", "已读取青禾茶业示例核实资料与近30天内容", { facts: profile.verifiedFacts.length, historicalPackages: history.length });

    let draft: ContentDraft | null = null;
    let quality = null;
    let attempts = 0;
    let generationMode: GenerationMode = "verified-template";
    const apiKey = env.OPENAI_API_KEY?.trim();
    const retries = maxRetries(env);
    let feedback: string[] = [];

    if (apiKey) {
      for (let attempt = 1; attempt <= retries; attempt += 1) {
        attempts = attempt;
        try {
          draft = await (options.generateAi || generateWithOpenAI)(profile, options.date, feedback, env);
          quality = inspectDraft(draft, profile, history, options.now?.() || new Date());
          append(logs, quality.passed ? "info" : "warning", "quality.checked", quality.passed ? "AI 内容通过规则质检" : "AI 内容未通过质检，准备重试", { attempt, score: quality.score, issues: quality.issues });
          if (quality.passed) { generationMode = "openai"; break; }
          feedback = quality.issues.map((item) => item.message);
        } catch (error) {
          append(logs, "warning", "generation.retry", "AI 生成调用失败，准备重试", { attempt, error: error instanceof Error ? error.message : String(error) });
        }
      }
    }

    if (!draft || !quality?.passed) {
      draft = generateVerifiedTemplate(profile, options.date);
      quality = inspectDraft(draft, profile, history, options.now?.() || new Date());
      attempts = Math.max(1, attempts + (apiKey ? 1 : 0));
      generationMode = "verified-template";
      append(logs, quality.passed ? "info" : "error", "fallback.generated", apiKey ? "AI 重试后启用已核实模板保底" : "未配置 AI 密钥，使用已核实企业模板持续交付", { score: quality.score });
    }
    if (!quality.passed) throw new Error(`规则质检未通过：${quality.issues.map((item) => item.message).join("；")}`);

    const poster = await (options.renderPoster || renderPosterPng)(draft, profile, options.date);
    const completedAt = (options.now?.() || new Date()).toISOString();
    const manifestWithoutNotification = {
      schemaVersion: 1 as const,
      clientId: profile.id,
      companyName: profile.companyName,
      brandName: profile.brandName,
      date: options.date,
      runId,
      status: "completed" as const,
      theme: draft.theme,
      productName: draft.productName,
      generationMode,
      attempts,
      startedAt,
      completedAt,
      quality,
      artifacts: artifactLinks(options.date),
    };
    const notification = await (options.notify || notifyDailyPackage)(manifestWithoutNotification, env);
    const manifest: DailyContentManifest = { ...manifestWithoutNotification, notification };
    append(logs, notification.status === "failed" ? "warning" : "info", "notification.finished", notification.detail, { channel: notification.channel, status: notification.status });
    append(logs, "info", "run.completed", "每日内容包已完成并归档", { qualityScore: quality.score, artifacts: DAILY_ARTIFACT_FILES.length });

    await Promise.all([
      writeArtifact(directory, "poster.png", poster),
      writeArtifact(directory, "video-script.md", renderVideoScript(draft, options.date)),
      writeArtifact(directory, "publish-copy.md", renderPublishCopy(draft, options.date)),
      writeArtifact(directory, "daily-report.md", renderDailyReport(draft, profile, quality, options.date, generationMode, attempts)),
      writeArtifact(directory, "qc-report.json", `${JSON.stringify(quality, null, 2)}\n`),
      writeArtifact(directory, "notification.json", `${JSON.stringify(notification, null, 2)}\n`),
      writeArtifact(directory, "raw-content.json", `${JSON.stringify(draft, null, 2)}\n`),
      writeArtifact(directory, "run-log.ndjson", `${logs.map((item) => JSON.stringify(item)).join("\n")}\n`),
      writeArtifact(directory, "manifest.json", `${JSON.stringify(manifest, null, 2)}\n`),
    ]);
    return manifest;
  } finally {
    await lock.close();
    await unlink(lockPath).catch(() => undefined);
  }
}
