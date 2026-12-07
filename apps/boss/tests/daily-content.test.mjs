import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import sharp from "sharp";

import { generateVerifiedTemplate } from "../lib/daily-content/generator.ts";
import { loadEnterpriseProfile } from "../lib/daily-content/profile.ts";
import { inspectDraft } from "../lib/daily-content/quality.ts";
import { runDailyContent } from "../lib/daily-content/runner.ts";
import { DAILY_ARTIFACT_FILES } from "../lib/daily-content/types.ts";

test("青禾茶业示例核实模板一次生成完整内容并通过规则质检", async () => {
  const profile = await loadEnterpriseProfile();
  const draft = generateVerifiedTemplate(profile, "2026-08-05");
  const report = inspectDraft(draft, profile, [], new Date("2026-08-05T08:00:00+08:00"));
  assert.equal(draft.posts.length, 3);
  assert.deepEqual(new Set(draft.posts.map((post) => post.platform)), new Set(["朋友圈", "抖音", "小红书"]));
  assert.equal(report.passed, true, JSON.stringify(report.issues));
  assert.equal(report.score, 100);
});

test("质检会拦截医疗功效、价格和未经核实号码", async () => {
  const profile = await loadEnterpriseProfile();
  const draft = generateVerifiedTemplate(profile, "2026-08-05");
  draft.posts[0].body += " 可治疗问题，仅售99元，联系13800138000。";
  const report = inspectDraft(draft, profile);
  assert.equal(report.passed, false);
  assert.ok(report.issues.some((item) => item.rule === "prohibited-claim"));
  assert.ok(report.issues.some((item) => item.rule === "unverified-price"));
  assert.ok(report.issues.some((item) => item.rule === "contact-data"));
});

test("每日任务生成八项成品、清单、日志和可用海报", async (t) => {
  const root = await mkdtemp(path.join(tmpdir(), "xcl-daily-content-"));
  t.after(async () => rm(root, { recursive: true, force: true }));
  const env = {
    ...process.env,
    OPENAI_API_KEY: "",
    XCL_DAILY_CONTENT_OUTPUT_ROOT: root,
    XCL_DAILY_CONTENT_DELIVERY_URL: "https://example.com/boss/content-center",
  };
  const manifest = await runDailyContent({ date: "2026-08-05", env, now: () => new Date("2026-08-05T08:00:00+08:00") });
  assert.equal(manifest.status, "completed");
  assert.equal(manifest.generationMode, "verified-template");
  assert.equal(manifest.quality.passed, true);
  const directory = path.join(root, "2026-08-05");
  const files = await readdir(directory);
  for (const file of DAILY_ARTIFACT_FILES) assert.ok(files.includes(file), `${file} 缺失`);
  assert.ok(files.includes("manifest.json"));
  const poster = await readFile(path.join(directory, "poster.png"));
  const metadata = await sharp(poster).metadata();
  assert.equal(metadata.width, 1080);
  assert.equal(metadata.height, 1440);
  const events = (await readFile(path.join(directory, "run-log.ndjson"), "utf8")).trim().split("\n").map(JSON.parse);
  assert.ok(events.some((item) => item.event === "run.completed"));
});
