import type { BossTask, EmployeeArtifact, LiveActivity, Opportunity, RevenuePoint } from "@/lib/dashboard-types";

const CATEGORY_LABELS: Record<string, string> = {
  gift: "企业礼赠",
  self: "日常自饮",
  collection: "收藏存茶",
  bulk: "批量采购",
};

type UnknownRecord = Record<string, unknown>;

export interface NormalizedCustomerSnapshot {
  enabled: boolean;
  retentionDays: number;
  total: number;
  leadCount: number;
  todayConsultations: number;
  todayHighIntent: number;
  pendingLeads: number;
  opportunities: Opportunity[];
  revenueData: RevenuePoint[];
  activities: LiveActivity[];
}

function isRecord(value: unknown): value is UnknownRecord {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function safeText(value: unknown, fallback: string, max = 160): string {
  if (typeof value !== "string") return fallback;
  const cleaned = value.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim();
  return cleaned ? cleaned.slice(0, max) : fallback;
}

function safeNumber(value: unknown, fallback = 0, max = 1_000_000): number {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.max(0, Math.min(max, Math.trunc(number)));
}

function safeDate(value: unknown): Date | null {
  if (typeof value !== "string") return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function maskedContact(value: unknown): string {
  const contact = safeText(value, "联系方式已脱敏", 100);
  if (contact.includes("*")) return contact;
  const phoneMasked = contact.replace(/(^|\D)(1[3-9]\d)\d{4}(\d{4})(?!\d)/g, "$1$2****$3");
  if (phoneMasked !== contact) return phoneMasked;
  const emailAt = contact.indexOf("@");
  if (emailAt > 0) return `${contact.slice(0, Math.min(2, emailAt))}***${contact.slice(emailAt)}`;
  if (contact.length <= 4) return `${contact.slice(0, 1)}***`;
  return `${contact.slice(0, 2)}***${contact.slice(-2)}`;
}

function chinaDateKey(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function chinaTime(date: Date | null): string {
  if (!date) return "时间未知";
  return new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

function leadDateLabel(date: Date | null, now: Date): string {
  if (!date) return "时间未知";
  const time = chinaTime(date);
  const dateKey = chinaDateKey(date);
  if (dateKey === chinaDateKey(now)) return `今天 ${time}`;

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (dateKey === chinaDateKey(yesterday)) return `昨天 ${time}`;

  const dateParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    month: "numeric",
    day: "numeric",
  }).formatToParts(date);
  const values = Object.fromEntries(dateParts.map((part) => [part.type, part.value]));
  return `${Number(values.month)}月${Number(values.day)}日 ${time}`;
}

function initialsFor(category: string): string {
  return CATEGORY_LABELS[category]?.slice(0, 2) || "咨询";
}

function safeWorkspaceHref(baseUrl: string, value: unknown, fallback: string): string {
  const safeBase = normalizeBaseUrl(baseUrl);
  if (!safeBase || typeof value !== "string") return fallback;
  const pathname = value.trim();
  if (!pathname.startsWith("/") || pathname.startsWith("//") || pathname.includes("\\") || /[\r\n]/.test(pathname)) {
    return fallback;
  }
  try {
    const base = new URL(safeBase);
    const resolved = new URL(pathname, `${safeBase}/`);
    return resolved.origin === base.origin ? resolved.toString() : fallback;
  } catch {
    return fallback;
  }
}

function normalizeArtifactRecord(
  value: unknown,
  kind: "copywriter" | "visual",
  workspaceBaseUrl: string,
  now: Date,
): EmployeeArtifact | null {
  if (!isRecord(value)) return null;
  const createdAt = safeDate(value.createdAt);
  if (!createdAt || chinaDateKey(createdAt) !== chinaDateKey(now)) return null;
  const status = safeText(value.status, "", 30);
  if (!["completed", "running", "waiting_review"].includes(status)) return null;
  const summary = safeText(value.summary, "", 120);
  const taskName = safeText(value.taskName, "", 80);
  if (!summary || !taskName) return null;

  const fallbackEntry = normalizeBaseUrl(workspaceBaseUrl) || "#";
  const entryHref = safeWorkspaceHref(workspaceBaseUrl, value.artifactPath, fallbackEntry);
  const previewHref = kind === "visual"
    ? safeWorkspaceHref(workspaceBaseUrl, value.previewPath, "") || null
    : null;
  const waiting = value.waitingForBossConfirm === true || value.waitingForBossChoice === true;
  return {
    id: safeText(value.id, `${kind}-today`, 100),
    taskName,
    typeLabel: safeText(kind === "copywriter" ? value.capability : value.workType, kind === "copywriter" ? "文案生成" : "视觉作品", 40),
    createdAt: createdAt.toISOString(),
    createdAtLabel: chinaTime(createdAt),
    summary,
    entryHref,
    previewHref,
    waitingForBoss: waiting,
    approvalLabel: waiting ? (kind === "copywriter" ? "待老板确认" : "待老板选择") : "已完成",
  };
}

export function normalizeBaseUrl(value: string | undefined): string | null {
  const input = value?.trim();
  if (!input) return null;
  try {
    const url = new URL(input);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return null;
    const loopback = ["127.0.0.1", "localhost", "::1"].includes(url.hostname);
    if (url.protocol === "http:" && !loopback) return null;
    url.hash = "";
    url.search = "";
    url.pathname = url.pathname.replace(/\/+$/, "");
    return url.toString().replace(/\/$/, "");
  } catch {
    return null;
  }
}

export function safeCookieHeader(value: string | undefined): string | null {
  const cookie = value?.trim();
  if (!cookie || cookie.length > 4096 || /[\r\n]/.test(cookie)) return null;
  return cookie;
}

export function noArtifactBossTask(
  kind: "copywriter" | "visual",
  online: boolean,
  href: string,
): BossTask {
  const copywriter = kind === "copywriter";
  const employee = copywriter ? "文案" : "视觉";
  const output = copywriter ? "文案" : "作品";
  return {
    id: copywriter ? "01" : "02",
    title: online ? `等待今天的${output}产物` : `${employee}工作台暂不可用`,
    detail: online
      ? `${employee}工作台在线，今天尚无可审核的真实${output}产物。`
      : `${employee}接口当前不可用，未使用模拟${output}冒充真实产物。`,
    value: online ? "暂无真实产物" : "接口降级",
    action: copywriter ? "进入文字工作台" : "进入视觉工作台",
    href,
    done: false,
    source: online ? "status" : "demo",
  };
}

export function normalizeCopywriterArtifact(
  payload: unknown,
  workspaceBaseUrl: string,
  now = new Date(),
): EmployeeArtifact | null {
  if (!isRecord(payload)) return null;
  return normalizeArtifactRecord(payload.copywriter, "copywriter", workspaceBaseUrl, now);
}

export function normalizeVisualArtifact(
  payload: unknown,
  workspaceBaseUrl: string,
  now = new Date(),
): EmployeeArtifact | null {
  if (!isRecord(payload)) return null;
  return normalizeArtifactRecord(payload.visual, "visual", workspaceBaseUrl, now);
}

export function customerPayloadFromSummary(payload: unknown): unknown {
  return isRecord(payload) && isRecord(payload.customerService) ? payload.customerService : null;
}

export function normalizeInquiriesPayload(payload: unknown, now = new Date()): NormalizedCustomerSnapshot | null {
  if (!isRecord(payload)) return null;

  const leads = Array.isArray(payload.highIntentLeads) ? payload.highIntentLeads.filter(isRecord) : [];
  const records = Array.isArray(payload.records) ? payload.records.filter(isRecord) : [];
  const opportunities = leads.slice(0, 6).map((lead, index): Opportunity => {
    const category = safeText(lead.demandCategory, "self", 20);
    const status = safeText(lead.status, "pending", 20);
    const createdAt = safeDate(lead.createdAt);
    return {
      id: safeText(lead.id, `lead-${index}`, 100),
      company: safeText(lead.displayName, `访客 · ${String(index + 1).padStart(2, "0")}`, 60),
      contact: maskedContact(lead.contactMasked),
      need: safeText(lead.need, CATEGORY_LABELS[category] || "茶叶咨询", 180),
      amount: "待人工评估",
      heat: status === "pending" ? 92 : 76,
      stage: status === "contacted" ? "已联系" : "待跟进",
      days: leadDateLabel(createdAt, now),
      initials: initialsFor(category),
      source: "live",
    };
  });

  const dayDates = Array.from({ length: 7 }, (_, offset) => {
    const date = new Date(now);
    date.setDate(date.getDate() - (6 - offset));
    return date;
  });
  const dayMap = new Map(dayDates.map((date) => [chinaDateKey(date), { inquiry: 0, deal: 0 }]));
  records.forEach((record) => {
    const createdAt = safeDate(record.createdAt);
    if (!createdAt) return;
    const bucket = dayMap.get(chinaDateKey(createdAt));
    if (!bucket) return;
    if (record.type === "chat") bucket.inquiry += 1;
    if (record.type === "lead") bucket.deal += 1;
  });
  const revenueData = dayDates.map((date, index): RevenuePoint => {
    const bucket = dayMap.get(chinaDateKey(date)) || { inquiry: 0, deal: 0 };
    return {
      day: index === 6 ? "今天" : new Intl.DateTimeFormat("zh-CN", { weekday: "short", timeZone: "Asia/Shanghai" }).format(date),
      ...bucket,
    };
  });

  const activities = records.slice(0, 3).map((record, index): LiveActivity => {
    const isLead = record.type === "lead";
    const createdAt = safeDate(record.createdAt);
    return {
      id: safeText(record.id, `activity-${index}`, 100),
      time: chinaTime(createdAt),
      title: isLead ? "客服员工收到一条客户留资" : "客服员工完成一次茶叶咨询",
      detail: isLead
        ? safeText(record.need, "客户留下联系方式，等待人工跟进", 120)
        : safeText(record.question, "客户完成茶叶问题咨询", 120),
      kind: isLead ? "sparkles" : "message",
      tone: isLead ? "gold" : "green",
    };
  });

  return {
    enabled: payload.enabled === true,
    retentionDays: safeNumber(payload.retentionDays, 90, 3650),
    total: safeNumber(payload.total),
    leadCount: safeNumber(payload.leadCount),
    todayConsultations: safeNumber(payload.todayConsultations),
    todayHighIntent: safeNumber(payload.todayHighIntent),
    pendingLeads: safeNumber(payload.pendingLeads),
    opportunities,
    revenueData,
    activities,
  };
}
