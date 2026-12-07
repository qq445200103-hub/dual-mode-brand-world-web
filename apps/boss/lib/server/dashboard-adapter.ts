import "server-only";

import {
  customerPayloadFromSummary,
  normalizeBaseUrl,
  normalizeCopywriterArtifact,
  normalizeInquiriesPayload,
  normalizeVisualArtifact,
  noArtifactBossTask,
} from "@/lib/dashboard-normalizers";
import { createSummaryHeaders, safeHmacSecret } from "@/lib/summary-auth";
import type { AiEmployee, DailyContentSummary, DashboardSnapshot, LiveActivity, ServiceSource } from "@/lib/dashboard-types";
import { fallbackDashboard } from "@/lib/mock-data";
import { readDailyPackage } from "@/lib/daily-content/archive";

const DEFAULT_TIMEOUT_MS = 2500;

function cloneFallback(): DashboardSnapshot {
  return JSON.parse(JSON.stringify(fallbackDashboard)) as DashboardSnapshot;
}

function envUrl(name: string, fallback: string): string {
  return normalizeBaseUrl(process.env[name]) || fallback;
}

function entryUrls() {
  return {
    text: envUrl("NEXT_PUBLIC_XCL_TEXT_WORKSPACE_URL", "http://localhost:3002"),
    visual: envUrl("NEXT_PUBLIC_XCL_VISUAL_WORKSPACE_URL", "http://localhost:3001"),
    customer: envUrl("NEXT_PUBLIC_XCL_CUSTOMER_SERVICE_URL", "http://localhost:3002/tea-service"),
  };
}

function timeoutMs(): number {
  const configured = Number(process.env.XCL_REQUEST_TIMEOUT_MS);
  if (!Number.isFinite(configured)) return DEFAULT_TIMEOUT_MS;
  return Math.max(500, Math.min(8000, Math.trunc(configured)));
}

async function fetchJson(url: string, headers?: HeadersInit): Promise<unknown> {
  const response = await fetch(url, {
    cache: "no-store",
    headers,
    signal: AbortSignal.timeout(timeoutMs()),
  });
  if (!response.ok) throw new Error(`upstream_${response.status}`);
  return response.json();
}

async function checkHealth(baseUrl: string | null, paths = ["/api/health"]): Promise<boolean> {
  if (!baseUrl) return false;
  for (const pathname of paths) {
    try {
      const payload = await fetchJson(`${baseUrl}${pathname}`);
      if (payload && typeof payload === "object" && "ok" in payload && payload.ok === true) return true;
    } catch {
      // Try the next explicit health endpoint.
    }
  }
  return false;
}

async function fetchSignedSummary(baseUrl: string | null, secret: string | null): Promise<unknown> {
  if (!baseUrl || !secret) return null;
  const pathname = "/api/boss-dashboard/summary";
  try {
    return await fetchJson(`${baseUrl}${pathname}`, createSummaryHeaders(secret, pathname));
  } catch {
    return null;
  }
}

function serviceEmployee(snapshot: DashboardSnapshot, id: AiEmployee["id"]): AiEmployee {
  const employee = snapshot.aiEmployees.find((item) => item.id === id);
  if (!employee) throw new Error(`missing_employee_${id}`);
  return employee;
}

function sourceFor(id: AiEmployee["id"], label: string, state: ServiceSource["state"], detail: string): ServiceSource {
  return { id, label, state, detail };
}

function applyEntryUrls(snapshot: DashboardSnapshot): void {
  const urls = entryUrls();
  const copywriter = serviceEmployee(snapshot, "copywriter");
  const visual = serviceEmployee(snapshot, "visual");
  const customer = serviceEmployee(snapshot, "customer-service");
  copywriter.actionHref = urls.text;
  visual.actionHref = urls.visual;
  customer.actionHref = urls.customer;
  snapshot.bossTasks.forEach((task) => {
    if (task.id === "01") task.href = urls.text;
    if (task.id === "02") task.href = urls.visual;
    if (task.id === "03") task.href = urls.customer;
  });
}

function formatNow(now: Date): { date: string; time: string } {
  return {
    date: new Intl.DateTimeFormat("zh-CN", {
      timeZone: "Asia/Shanghai",
      year: "numeric",
      month: "long",
      day: "numeric",
      weekday: "long",
    }).format(now),
    time: new Intl.DateTimeFormat("zh-CN", {
      timeZone: "Asia/Shanghai",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(now),
  };
}

function shanghaiDateKey(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

async function getDailyContentSummary(date: string): Promise<DailyContentSummary | null> {
  try {
    const dailyPackage = await readDailyPackage(date);
    if (!dailyPackage || dailyPackage.manifest.status !== "completed" || !dailyPackage.manifest.quality.passed) return null;
    const copyCount = dailyPackage.draft.posts.length;
    const posterCount = dailyPackage.manifest.artifacts["poster.png"] ? 1 : 0;
    const videoScriptCount = dailyPackage.draft.videoScript.scenes.length > 0 ? 1 : 0;
    return {
      date,
      brandName: dailyPackage.manifest.brandName,
      theme: dailyPackage.manifest.theme,
      copyCount,
      posterCount,
      videoScriptCount,
      totalContentCount: copyCount + posterCount + videoScriptCount,
      qualityScore: dailyPackage.manifest.quality.score,
      href: `/boss/content-center?date=${encodeURIComponent(date)}`,
    };
  } catch {
    return null;
  }
}

export async function getDashboardSnapshot(): Promise<DashboardSnapshot> {
  const snapshot = cloneFallback();
  applyEntryUrls(snapshot);

  const now = new Date();
  const todayKey = shanghaiDateKey(now);
  const formatted = formatNow(now);
  snapshot.currentDateLabel = formatted.date;
  snapshot.source.lastUpdated = formatted.time;

  const textBase = normalizeBaseUrl(process.env.XCL_TEXT_API_BASE_URL);
  const visualBase = normalizeBaseUrl(process.env.XCL_VISUAL_API_BASE_URL);
  const customerBase = normalizeBaseUrl(process.env.XCL_CUSTOMER_API_BASE_URL) || textBase;
  const textSecret = safeHmacSecret(process.env.XCL_TEXT_SUMMARY_HMAC_SECRET);
  const visualSecret = safeHmacSecret(process.env.XCL_VISUAL_SUMMARY_HMAC_SECRET);

  const [textOnline, visualOnline, customerOnline, textSummary, separateCustomerSummary, visualSummary, dailyContent] = await Promise.all([
    checkHealth(textBase),
    checkHealth(visualBase, ["/api/readiness", "/api/health"]),
    checkHealth(customerBase),
    fetchSignedSummary(textBase, textSecret),
    customerBase === textBase ? Promise.resolve(null) : fetchSignedSummary(customerBase, textSecret),
    fetchSignedSummary(visualBase, visualSecret),
    getDailyContentSummary(todayKey),
  ]);
  snapshot.dailyContent = dailyContent;
  const customerSummary = customerBase === textBase ? textSummary : separateCustomerSummary;
  const urls = entryUrls();

  const services: ServiceSource[] = [];
  const copywriter = serviceEmployee(snapshot, "copywriter");
  const copywriterArtifact = normalizeCopywriterArtifact(textSummary, urls.text, now);
  if (copywriterArtifact) {
    copywriter.state = "live";
    copywriter.sourceLabel = "真实产物";
    copywriter.status = `${copywriterArtifact.typeLabel}已完成`;
    copywriter.result = copywriterArtifact.summary;
    copywriter.todayTask = copywriterArtifact.taskName;
    copywriter.progress = 100;
    copywriter.artifact = copywriterArtifact;
    copywriter.actionHref = copywriterArtifact.entryHref;
    copywriter.actionLabel = "查看今日文案";
    services.push(sourceFor("copywriter", "文案员工", "live", `${copywriterArtifact.createdAtLabel} 完成 · ${copywriterArtifact.approvalLabel}`));
  } else if (textOnline) {
    copywriter.state = "partial";
    copywriter.sourceLabel = "实时状态";
    copywriter.status = "文字工作台在线";
    copywriter.result = textSecret ? "服务在线，但今日没有可读取的真实文案产物" : "服务在线；只读摘要凭据尚未配置";
    copywriter.todayTask = "继续产出茶企文案并等待老板确认";
    copywriter.progress = 100;
    services.push(sourceFor("copywriter", "文案员工", "partial", textSecret ? "今日无真实产物" : "只读摘要未授权"));
  } else {
    services.push(sourceFor("copywriter", "文案员工", "demo", textBase ? "接口暂不可用" : "尚未配置接口"));
  }

  const visual = serviceEmployee(snapshot, "visual");
  const visualArtifact = normalizeVisualArtifact(visualSummary, urls.visual, now);
  if (visualArtifact) {
    visual.state = "live";
    visual.sourceLabel = "真实产物";
    visual.status = `${visualArtifact.typeLabel}已完成`;
    visual.result = visualArtifact.summary;
    visual.todayTask = visualArtifact.taskName;
    visual.progress = 100;
    visual.artifact = visualArtifact;
    visual.actionHref = visualArtifact.entryHref;
    visual.actionLabel = "查看今日作品";
    services.push(sourceFor("visual", "视觉员工", "live", `${visualArtifact.createdAtLabel} 完成 · ${visualArtifact.approvalLabel}`));
  } else if (visualOnline) {
    visual.state = "partial";
    visual.sourceLabel = "实时状态";
    visual.status = "视觉工作台在线";
    visual.result = visualSecret ? "服务在线，但今日没有可读取的真实视觉产物" : "服务在线；只读摘要凭据尚未配置";
    visual.todayTask = "继续制作茶企视觉物料并等待老板挑选";
    visual.progress = 100;
    services.push(sourceFor("visual", "视觉员工", "partial", visualSecret ? "今日无真实产物" : "只读摘要未授权"));
  } else {
    services.push(sourceFor("visual", "视觉员工", "demo", visualBase ? "接口暂不可用" : "尚未配置接口"));
  }

  const customerPayload = customerPayloadFromSummary(customerSummary);
  if (customerOnline && !customerPayload) {
    snapshot.source.warnings.push(textSecret
      ? "客服服务在线，但 HMAC 只读摘要暂不可用，线索区域已安全降级。"
      : "客服服务在线，但未配置短期 HMAC 只读凭据，线索区域已安全降级。");
  }

  const customerData = normalizeInquiriesPayload(customerPayload, now);
  const customer = serviceEmployee(snapshot, "customer-service");
  if (customerData) {
    customer.state = "live";
    customer.sourceLabel = "真实线索";
    customer.status = customerData.enabled ? "正在承接网站茶叶咨询" : "接口在线，客服功能暂未开启";
    customer.result = `今日 ${customerData.todayConsultations} 次咨询，${customerData.todayHighIntent} 条高意向线索`;
    customer.todayTask = customerData.pendingLeads > 0 ? `提醒老板跟进 ${customerData.pendingLeads} 条待处理线索` : "继续承接客户咨询";
    customer.progress = customerData.enabled ? 92 : 24;
    services.push(sourceFor("customer-service", "客服员工", "live", `真实线索 · 保留 ${customerData.retentionDays} 天`));

    snapshot.overviewStats = [
      { label: "今日客户咨询", value: String(customerData.todayConsultations), unit: "次", note: "来自客服真实记录", tone: "mint" },
      { label: "今日高意向", value: String(customerData.todayHighIntent), unit: "条", note: `累计 ${customerData.pendingLeads} 条待跟进`, tone: "gold" },
      { label: "待老板确认", value: String(Math.min(9, customerData.pendingLeads + Number(Boolean(copywriterArtifact?.waitingForBoss)) + Number(Boolean(visualArtifact?.waitingForBoss)))), unit: "件", note: "仅统计真实事项", tone: "cream" },
    ];
    snapshot.briefTitle = "三名 AI 员工已经到岗。";
    snapshot.briefHighlight = `${customerData.todayHighIntent} 条高意向线索`;
    snapshot.briefDescription = customerData.enabled
      ? `客服员工今天已承接 ${customerData.todayConsultations} 次咨询；已接通的文案和视觉产物会在下方明确显示。`
      : "客服数据已接通，但公开客服当前关闭；开启前请先确认隐私文案与人工联系方式。";
    snapshot.opportunities = customerData.opportunities;
    snapshot.revenueData = customerData.revenueData;
    snapshot.growthHeadline = "本周客户承接";
    snapshot.growthPrimary = `今日咨询 ${customerData.todayConsultations} 次`;
    snapshot.growthSecondary = `高意向 ${customerData.todayHighIntent} 条`;
    if (customerData.activities.length > 0) snapshot.liveActivities = customerData.activities;

    const liveTasks = customerData.opportunities.filter((item) => item.stage === "待跟进").slice(0, 3).map((item, index) => ({
      id: String(index + 1).padStart(2, "0"),
      title: `跟进${item.company}`,
      detail: item.need,
      value: "高意向线索",
      action: "查看客服线索",
      href: entryUrls().text,
      done: false,
      source: "live" as const,
    }));
    snapshot.bossTasks = [
      ...liveTasks,
      ...snapshot.bossTasks.filter((task) => task.id !== "03").map((task) => ({ ...task, source: "status" as const })),
    ].slice(0, 3).map((task, index) => ({ ...task, id: String(index + 1).padStart(2, "0") }));
  } else if (customerOnline) {
    customer.state = "partial";
    customer.sourceLabel = "实时状态";
    customer.status = "客服服务在线";
    customer.result = "健康检查正常；线索摘要需要服务端只读会话";
    services.push(sourceFor("customer-service", "客服员工", "partial", "服务在线，线索摘要未授权"));
  } else {
    services.push(sourceFor("customer-service", "客服员工", "demo", customerBase ? "接口暂不可用" : "尚未配置接口"));
  }

  const textTask = copywriterArtifact ? {
    id: "01",
    title: `确认${copywriterArtifact.typeLabel}`,
    detail: copywriterArtifact.summary,
    value: copywriterArtifact.approvalLabel,
    action: "查看真实文案",
    href: copywriterArtifact.entryHref,
    done: !copywriterArtifact.waitingForBoss,
    source: "live" as const,
  } : noArtifactBossTask("copywriter", textOnline, urls.text);
  const visualTask = visualArtifact ? {
    id: "02",
    title: `选择${visualArtifact.typeLabel}`,
    detail: visualArtifact.summary,
    value: visualArtifact.approvalLabel,
    action: "查看真实作品",
    href: visualArtifact.entryHref,
    done: !visualArtifact.waitingForBoss,
    source: "live" as const,
  } : noArtifactBossTask("visual", visualOnline, urls.visual);
  const customerTask = snapshot.bossTasks.find((task) => task.source === "live") || {
    ...cloneFallback().bossTasks[2],
    href: urls.customer,
    source: customerOnline ? "status" as const : "demo" as const,
  };
  snapshot.bossTasks = [textTask, visualTask, customerTask].map((task, index) => ({
    ...task,
    id: String(index + 1).padStart(2, "0"),
  }));

  const artifactActivities: LiveActivity[] = [];
  if (copywriterArtifact) {
    artifactActivities.push({
      id: `activity-${copywriterArtifact.id}`,
      time: copywriterArtifact.createdAtLabel,
      title: "文案员工完成一份真实产物",
      detail: copywriterArtifact.summary,
      kind: "file",
      tone: "green",
    });
  }
  if (visualArtifact) {
    artifactActivities.push({
      id: `activity-${visualArtifact.id}`,
      time: visualArtifact.createdAtLabel,
      title: "视觉员工完成一份真实作品",
      detail: visualArtifact.summary,
      kind: "image",
      tone: "leaf",
    });
  }
  if (artifactActivities.length > 0) snapshot.liveActivities = [...artifactActivities, ...snapshot.liveActivities].slice(0, 4);

  snapshot.source.services = services;
  const states = services.map((service) => service.state);
  if (states.every((state) => state === "live")) {
    snapshot.source.mode = "live";
    snapshot.source.label = "真实业务数据";
    snapshot.source.warnings = [];
  } else if (states.some((state) => state === "live" || state === "partial")) {
    snapshot.source.mode = "mixed";
    snapshot.source.label = "真实状态 + 演示降级";
  } else {
    snapshot.source.mode = "demo";
    snapshot.source.label = "演示降级数据";
  }

  return snapshot;
}
