import { normalizeBaseUrl } from "./dashboard-normalizers.ts";
import { createSummaryHeaders, safeHmacSecret } from "./summary-auth.ts";
import { access } from "node:fs/promises";
import { constants } from "node:fs";
import path from "node:path";

const SUMMARY_PATH = "/api/boss-dashboard/summary";

export interface BossReadinessConfig {
  textBaseUrl: string | null;
  visualBaseUrl: string | null;
  customerBaseUrl: string | null;
  textSecret: string | null;
  visualSecret: string | null;
  publicTextUrl: string | null;
  publicVisualUrl: string | null;
  publicCustomerUrl: string | null;
  dailyContentOutputRoot: string | null;
  dailyContentSecret: string | null;
  dailyContentDeliveryUrl: string | null;
  timeoutMs: number;
  missingConfig: string[];
}

type ProbeState = "ready" | "unavailable";

export interface BossReadinessReport {
  ok: boolean;
  service: "xiaochaling-boss";
  basePath: "/boss";
  listen: "localhost:3004";
  config: {
    complete: boolean;
    missing: string[];
  };
  upstreams: {
    textHealth: ProbeState;
    textSummary: ProbeState;
    visualReadiness: ProbeState;
    visualSummary: ProbeState;
    customerHealth: ProbeState;
  };
  dailyContent: { storage: ProbeState };
}

function boundedTimeout(value: string | undefined): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return 2500;
  return Math.max(500, Math.min(8000, Math.trunc(parsed)));
}

export function readBossReadinessConfig(env: NodeJS.ProcessEnv = process.env): BossReadinessConfig {
  const values = {
    textBaseUrl: normalizeBaseUrl(env.XCL_TEXT_API_BASE_URL),
    visualBaseUrl: normalizeBaseUrl(env.XCL_VISUAL_API_BASE_URL),
    customerBaseUrl: normalizeBaseUrl(env.XCL_CUSTOMER_API_BASE_URL),
    textSecret: safeHmacSecret(env.XCL_TEXT_SUMMARY_HMAC_SECRET),
    visualSecret: safeHmacSecret(env.XCL_VISUAL_SUMMARY_HMAC_SECRET),
    publicTextUrl: normalizeBaseUrl(env.NEXT_PUBLIC_XCL_TEXT_WORKSPACE_URL),
    publicVisualUrl: normalizeBaseUrl(env.NEXT_PUBLIC_XCL_VISUAL_WORKSPACE_URL),
    publicCustomerUrl: normalizeBaseUrl(env.NEXT_PUBLIC_XCL_CUSTOMER_SERVICE_URL),
    dailyContentOutputRoot: env.XCL_DAILY_CONTENT_OUTPUT_ROOT && path.isAbsolute(env.XCL_DAILY_CONTENT_OUTPUT_ROOT) ? path.resolve(env.XCL_DAILY_CONTENT_OUTPUT_ROOT) : null,
    dailyContentSecret: safeHmacSecret(env.XCL_DAILY_CONTENT_CRON_SECRET),
    dailyContentDeliveryUrl: normalizeBaseUrl(env.XCL_DAILY_CONTENT_DELIVERY_URL),
  };
  const required: Array<[keyof typeof values, string]> = [
    ["textBaseUrl", "XCL_TEXT_API_BASE_URL"],
    ["visualBaseUrl", "XCL_VISUAL_API_BASE_URL"],
    ["customerBaseUrl", "XCL_CUSTOMER_API_BASE_URL"],
    ["textSecret", "XCL_TEXT_SUMMARY_HMAC_SECRET"],
    ["visualSecret", "XCL_VISUAL_SUMMARY_HMAC_SECRET"],
    ["publicTextUrl", "NEXT_PUBLIC_XCL_TEXT_WORKSPACE_URL"],
    ["publicVisualUrl", "NEXT_PUBLIC_XCL_VISUAL_WORKSPACE_URL"],
    ["publicCustomerUrl", "NEXT_PUBLIC_XCL_CUSTOMER_SERVICE_URL"],
    ["dailyContentOutputRoot", "XCL_DAILY_CONTENT_OUTPUT_ROOT"],
    ["dailyContentSecret", "XCL_DAILY_CONTENT_CRON_SECRET"],
    ["dailyContentDeliveryUrl", "XCL_DAILY_CONTENT_DELIVERY_URL"],
  ];
  return {
    ...values,
    timeoutMs: boundedTimeout(env.XCL_REQUEST_TIMEOUT_MS),
    missingConfig: required.filter(([key]) => !values[key]).map(([, name]) => name),
  };
}

async function probeJson(
  url: string,
  timeoutMs: number,
  headers?: HeadersInit,
): Promise<unknown | null> {
  try {
    const response = await fetch(url, {
      cache: "no-store",
      headers,
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

function isOkPayload(value: unknown): boolean {
  return value !== null && typeof value === "object" && "ok" in value && value.ok === true;
}

export async function getBossReadinessReport(
  env: NodeJS.ProcessEnv = process.env,
): Promise<BossReadinessReport> {
  const config = readBossReadinessConfig(env);
  const textHeaders = config.textSecret ? createSummaryHeaders(config.textSecret, SUMMARY_PATH) : undefined;
  const visualHeaders = config.visualSecret ? createSummaryHeaders(config.visualSecret, SUMMARY_PATH) : undefined;

  const [textHealth, textSummary, visualReadiness, visualSummary, customerHealth] = await Promise.all([
    config.textBaseUrl ? probeJson(`${config.textBaseUrl}/api/health`, config.timeoutMs) : null,
    config.textBaseUrl && textHeaders
      ? probeJson(`${config.textBaseUrl}${SUMMARY_PATH}`, config.timeoutMs, textHeaders)
      : null,
    config.visualBaseUrl ? probeJson(`${config.visualBaseUrl}/api/readiness`, config.timeoutMs) : null,
    config.visualBaseUrl && visualHeaders
      ? probeJson(`${config.visualBaseUrl}${SUMMARY_PATH}`, config.timeoutMs, visualHeaders)
      : null,
    config.customerBaseUrl ? probeJson(`${config.customerBaseUrl}/api/health`, config.timeoutMs) : null,
  ]);

  const upstreams = {
    textHealth: isOkPayload(textHealth) ? "ready" : "unavailable",
    textSummary: isOkPayload(textSummary) ? "ready" : "unavailable",
    visualReadiness: isOkPayload(visualReadiness) ? "ready" : "unavailable",
    visualSummary: isOkPayload(visualSummary) ? "ready" : "unavailable",
    customerHealth: isOkPayload(customerHealth) ? "ready" : "unavailable",
  } as const;
  let dailyStorage: ProbeState = "unavailable";
  if (config.dailyContentOutputRoot) {
    try {
      await access(config.dailyContentOutputRoot, constants.R_OK | constants.W_OK);
      dailyStorage = "ready";
    } catch {
      dailyStorage = "unavailable";
    }
  }
  const complete = config.missingConfig.length === 0;
  return {
    ok: complete && dailyStorage === "ready" && Object.values(upstreams).every((state) => state === "ready"),
    service: "xiaochaling-boss",
    basePath: "/boss",
    listen: "localhost:3004",
    config: { complete, missing: config.missingConfig },
    upstreams,
    dailyContent: { storage: dailyStorage },
  };
}
