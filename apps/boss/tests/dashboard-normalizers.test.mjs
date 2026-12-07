import test from "node:test";
import assert from "node:assert/strict";
import {
  customerPayloadFromSummary,
  normalizeBaseUrl,
  normalizeCopywriterArtifact,
  normalizeInquiriesPayload,
  normalizeVisualArtifact,
  noArtifactBossTask,
  safeCookieHeader,
} from "../lib/dashboard-normalizers.ts";
import { createSummaryHeaders, safeHmacSecret } from "../lib/summary-auth.ts";

test("API base URL only allows HTTPS or loopback HTTP", () => {
  assert.equal(normalizeBaseUrl("https://text.example.com/"), "https://text.example.com");
  assert.equal(normalizeBaseUrl("http://localhost:3002/"), "http://localhost:3002");
  assert.equal(normalizeBaseUrl("http://example.com"), null);
  assert.equal(normalizeBaseUrl("file:///etc/passwd"), null);
  assert.equal(normalizeBaseUrl("https://user:pass@example.com"), null);
});

test("server cookie rejects empty, oversized, or newline values", () => {
  assert.equal(safeCookieHeader("session=abc"), "session=abc");
  assert.equal(safeCookieHeader(""), null);
  assert.equal(safeCookieHeader("session=abc\r\nX-Test: injected"), null);
  assert.equal(safeCookieHeader(`session=${"x".repeat(5000)}`), null);
});

test("customer payload becomes a bounded, masked dashboard snapshot", () => {
  const now = new Date("2026-07-16T03:00:00.000Z");
  const result = normalizeInquiriesPayload({
    enabled: true,
    retentionDays: 90,
    total: 2,
    leadCount: 1,
    todayConsultations: 1,
    todayHighIntent: 1,
    pendingLeads: 1,
    highIntentLeads: [{
      id: "lead_123",
      displayName: "访客 · A123",
      contactMasked: "demo_contact_abcdef",
      need: "企业送礼 100 份",
      demandCategory: "gift",
      status: "pending",
      createdAt: "2026-07-16T02:20:00.000Z",
    }],
    records: [
      { id: "msg_1", type: "chat", question: "适合送礼吗？", createdAt: "2026-07-16T02:00:00.000Z" },
      { id: "lead_123", type: "lead", need: "企业送礼 100 份", createdAt: "2026-07-16T02:20:00.000Z" },
    ],
  }, now);

  assert.ok(result);
  assert.equal(result.todayConsultations, 1);
  assert.equal(result.opportunities[0].source, "live");
  assert.equal(result.opportunities[0].contact, "de***ef");
  assert.equal(result.opportunities[0].days, "今天 10:20");
  assert.equal(result.revenueData.at(-1).inquiry, 1);
  assert.equal(result.revenueData.at(-1).deal, 1);
});

test("历史客服线索显示真实日期而不是一律标成今天", () => {
  const result = normalizeInquiriesPayload({
    enabled: true,
    highIntentLeads: [{
      id: "lead_old",
      displayName: "访客 · OLD1",
      contactMasked: "138****0007",
      need: "企业送礼",
      demandCategory: "gift",
      status: "pending",
      createdAt: "2026-07-16T08:53:30.695Z",
    }],
    records: [],
  }, new Date("2026-07-22T03:00:00.000Z"));

  assert.ok(result);
  assert.equal(result.opportunities[0].days, "7月16日 16:53");
});

test("无真实产物时使用明确状态文案，不冒充已完成产物", () => {
  const copywriter = noArtifactBossTask("copywriter", true, "https://text.example.com");
  const visual = noArtifactBossTask("visual", false, "https://visual.example.com");

  assert.equal(copywriter.source, "status");
  assert.match(copywriter.detail, /尚无可审核的真实文案产物/);
  assert.doesNotMatch(copywriter.detail, /已准备|已完成/);
  assert.equal(visual.source, "demo");
  assert.match(visual.detail, /未使用模拟作品冒充真实产物/);
});

test("invalid payload is rejected", () => {
  assert.equal(normalizeInquiriesPayload(null), null);
  assert.equal(normalizeInquiriesPayload([]), null);
});

test("HMAC configuration stays server-only and produces bounded request headers", () => {
  assert.equal(safeHmacSecret("short"), null);
  const secret = "isolated-test-summary-secret-32-bytes";
  const headers = createSummaryHeaders(secret, "/api/boss-dashboard/summary", "1721100000000");
  assert.equal(headers["X-XCL-Timestamp"], "1721100000000");
  assert.match(headers["X-XCL-Signature"], /^[a-f0-9]{64}$/);
  assert.doesNotMatch(JSON.stringify(headers), new RegExp(secret));
});

test("文案真实摘要只接受今日、限长和同源产物入口", () => {
  const now = new Date("2026-07-16T04:00:00.000Z");
  const artifact = normalizeCopywriterArtifact({
    copywriter: {
      id: "copy_today",
      taskName: "生成茶园故事朋友圈文案",
      capability: "朋友圈文案",
      status: "completed",
      createdAt: "2026-07-16T03:00:00.000Z",
      summary: "茶园晨雾里的第一杯茶，等待老板确认。",
      artifactPath: "/desktop",
      waitingForBossConfirm: true,
    },
  }, "http://localhost:35202", now);
  assert.ok(artifact);
  assert.equal(artifact.taskName, "生成茶园故事朋友圈文案");
  assert.equal(artifact.entryHref, "http://localhost:35202/desktop");
  assert.equal(artifact.approvalLabel, "待老板确认");
});

test("视觉摘要拒绝跨域预览并提取待老板选择状态", () => {
  const artifact = normalizeVisualArtifact({
    visual: {
      id: "visual_today",
      taskName: "制作企业茶礼海报",
      workType: "手机竖版海报",
      status: "completed",
      createdAt: "2026-07-16T03:10:00.000Z",
      summary: "已完成一张企业礼赠场景海报。",
      artifactPath: "/canvas?projectId=safe-demo",
      previewPath: "https://evil.example/preview.png",
      waitingForBossChoice: true,
    },
  }, "http://localhost:35301", new Date("2026-07-16T04:00:00.000Z"));
  assert.ok(artifact);
  assert.equal(artifact.entryHref, "http://localhost:35301/canvas?projectId=safe-demo");
  assert.equal(artifact.previewHref, null);
  assert.equal(artifact.approvalLabel, "待老板选择");
});

test("老板摘要中的客服区可单独提取", () => {
  const customer = { enabled: true, todayConsultations: 1 };
  assert.equal(customerPayloadFromSummary({ customerService: customer }), customer);
  assert.equal(customerPayloadFromSummary({ customerService: "unsafe" }), null);
});
