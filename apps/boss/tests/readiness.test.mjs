import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";

import { readBossReadinessConfig } from "../lib/readiness.ts";

test("老板工作台 readiness 只接受完整且安全的部署配置", () => {
  const secret = "deployment-readiness-secret-at-least-32-bytes";
  const config = readBossReadinessConfig({
    XCL_TEXT_API_BASE_URL: "http://localhost:3002",
    XCL_VISUAL_API_BASE_URL: "http://localhost:3001",
    XCL_CUSTOMER_API_BASE_URL: "http://localhost:3002",
    XCL_TEXT_SUMMARY_HMAC_SECRET: secret,
    XCL_VISUAL_SUMMARY_HMAC_SECRET: `${secret}-visual`,
    NEXT_PUBLIC_XCL_TEXT_WORKSPACE_URL: "https://example.com/text",
    NEXT_PUBLIC_XCL_VISUAL_WORKSPACE_URL: "https://example.com/canvas",
    NEXT_PUBLIC_XCL_CUSTOMER_SERVICE_URL: "https://example.com/tea-service",
    XCL_DAILY_CONTENT_OUTPUT_ROOT: path.resolve("data/daily-content"),
    XCL_DAILY_CONTENT_CRON_SECRET: `${secret}-cron`,
    XCL_DAILY_CONTENT_DELIVERY_URL: "https://example.com/boss/content-center",
    XCL_REQUEST_TIMEOUT_MS: "9000",
  });

  assert.deepEqual(config.missingConfig, []);
  assert.equal(config.timeoutMs, 8000);
});

test("老板工作台 readiness 仅返回缺失项名称，不携带密钥值", () => {
  const invalidSecret = "short-secret";
  const config = readBossReadinessConfig({
    XCL_TEXT_API_BASE_URL: "http://public.example",
    XCL_TEXT_SUMMARY_HMAC_SECRET: invalidSecret,
  });
  assert.ok(config.missingConfig.includes("XCL_TEXT_API_BASE_URL"));
  assert.ok(config.missingConfig.includes("XCL_TEXT_SUMMARY_HMAC_SECRET"));
  assert.doesNotMatch(JSON.stringify(config.missingConfig), /short-secret/);
});
