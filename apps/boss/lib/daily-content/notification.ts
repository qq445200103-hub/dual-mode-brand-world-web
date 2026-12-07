import type { DailyContentManifest, NotificationResult } from "./types.ts";

function contentCenterUrl(date: string, env: NodeJS.ProcessEnv): string {
  const root = (env.XCL_DAILY_CONTENT_DELIVERY_URL || "http://localhost:3004/boss/content-center").replace(/\/$/, "");
  return `${root}?date=${encodeURIComponent(date)}`;
}

export async function notifyDailyPackage(
  manifest: Omit<DailyContentManifest, "notification">,
  env: NodeJS.ProcessEnv = process.env,
  fetcher: typeof fetch = fetch,
): Promise<NotificationResult> {
  const attemptedAt = new Date().toISOString();
  const deliveryUrl = contentCenterUrl(manifest.date, env);
  const webhookUrl = env.XCL_DAILY_CONTENT_WEBHOOK_URL?.trim();
  if (!webhookUrl) {
    return { channel: "content-center", status: "available", attemptedAt, deliveryUrl, detail: "成品已进入内容交付中心；未配置外部通知渠道" };
  }
  const kind = env.XCL_DAILY_CONTENT_WEBHOOK_KIND === "wecom" || env.XCL_DAILY_CONTENT_WEBHOOK_KIND === "dingtalk"
    ? env.XCL_DAILY_CONTENT_WEBHOOK_KIND
    : "generic-webhook";
  const text = `青禾茶业示例 ${manifest.date} 每日内容包已完成：${manifest.theme}（质检 ${manifest.quality.score} 分）\n${deliveryUrl}`;
  const payload = kind === "wecom"
    ? { msgtype: "text", text: { content: text } }
    : kind === "dingtalk"
      ? { msgtype: "text", text: { content: text } }
      : { event: "daily-content.completed", text, manifest: { date: manifest.date, theme: manifest.theme, productName: manifest.productName, deliveryUrl } };
  try {
    const response = await fetcher(webhookUrl, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload), signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return { channel: kind, status: "delivered", attemptedAt, deliveryUrl, detail: "成品已进入内容交付中心，并发送外部通知" };
  } catch (error) {
    return { channel: kind, status: "failed", attemptedAt, deliveryUrl, detail: `成品已保存，但外部通知失败：${error instanceof Error ? error.message : String(error)}` };
  }
}
