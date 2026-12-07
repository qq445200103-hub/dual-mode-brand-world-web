import type { ContentDraft, EnterpriseProfile, QualityIssue, QualityReport } from "./types.ts";

function normalized(text: string): string {
  return text.toLowerCase().replace(/[\s\p{P}\p{S}]+/gu, "");
}

function grams(text: string): Set<string> {
  const value = normalized(text);
  const result = new Set<string>();
  for (let index = 0; index < value.length - 2; index += 1) result.add(value.slice(index, index + 3));
  return result;
}

export function contentSimilarity(left: string, right: string): number {
  const a = grams(left);
  const b = grams(right);
  if (!a.size || !b.size) return 0;
  let intersection = 0;
  for (const item of a) if (b.has(item)) intersection += 1;
  return intersection / new Set([...a, ...b]).size;
}

export function draftMarketingText(draft: ContentDraft): string {
  return [
    draft.theme, draft.goal, draft.videoScript.title, draft.videoScript.hook, draft.videoScript.closing,
    ...draft.videoScript.scenes.flatMap((scene) => [scene.visual, scene.narration, scene.subtitle]),
    ...draft.posts.flatMap((post) => [post.headline, post.body, ...post.hashtags]),
    draft.poster.eyebrow, draft.poster.title, draft.poster.subtitle, draft.poster.footer,
    draft.report.summary, draft.report.nextRecommendation,
  ].join("\n");
}

function issue(issues: QualityIssue[], rule: string, message: string, severity: QualityIssue["severity"] = "error") {
  issues.push({ rule, severity, message });
}

export function inspectDraft(
  draft: ContentDraft,
  profile: EnterpriseProfile,
  historicalTexts: string[] = [],
  now = new Date(),
): QualityReport {
  const issues: QualityIssue[] = [];
  const text = draftMarketingText(draft);
  const product = profile.products.find((item) => item.id === draft.productId);

  if (!product || draft.productName !== product.name) issue(issues, "verified-product", "产品名称或产品编号不在企业资料中");
  if (!text.includes(profile.brandName) && !profile.shortNames.some((name) => text.includes(name))) {
    issue(issues, "brand-present", "内容没有出现已核实品牌名称");
  }
  for (const forbidden of profile.prohibitedClaims) {
    if (text.includes(forbidden)) issue(issues, "prohibited-claim", `出现禁用或未经核实表达：${forbidden}`);
  }
  if (/\b1[3-9]\d{9}\b/.test(text)) issue(issues, "contact-data", "出现未经核实的手机号码");
  if (/[¥￥]\s*\d|\d+(?:\.\d+)?\s*元/.test(text)) issue(issues, "unverified-price", "出现未经核实的价格");
  const numericClaims = [...text.matchAll(/\d{2,}/g)].map((match) => match[0]);
  for (const claim of numericClaims) {
    if (!profile.allowedNumericClaims.includes(claim)) issue(issues, "unverified-number", `出现未经白名单核实的数字：${claim}`);
  }

  if (draft.posts.length !== 3) issue(issues, "post-count", `发布文案应为3条，实际为${draft.posts.length}条`);
  const platforms = new Set(draft.posts.map((post) => post.platform));
  for (const expected of ["朋友圈", "抖音", "小红书"] as const) if (!platforms.has(expected)) issue(issues, "platform-coverage", `缺少${expected}发布文案`);
  for (const post of draft.posts) {
    if (post.body.length < 45 || post.body.length > 260) issue(issues, "post-length", `${post.platform}正文长度不在45至260字范围内`);
    if (post.hashtags.length < 2 || post.hashtags.length > 5) issue(issues, "hashtag-count", `${post.platform}话题数量不合格`);
  }

  const video = draft.videoScript;
  if (video.durationSeconds < 25 || video.durationSeconds > 60) issue(issues, "video-duration", "视频时长不在25至60秒范围内");
  if (video.scenes.length < 4 || video.scenes.length > 7) issue(issues, "scene-count", "视频分镜数量应为4至7个");
  let expectedStart = 0;
  for (const [index, scene] of video.scenes.entries()) {
    if (scene.startSecond !== expectedStart || scene.endSecond <= scene.startSecond) issue(issues, "scene-timeline", `第${index + 1}个分镜时间不连续`);
    expectedStart = scene.endSecond;
    if (scene.subtitle.length > 22) issue(issues, "subtitle-length", `第${index + 1}个分镜字幕超过22字`);
  }
  if (expectedStart !== video.durationSeconds) issue(issues, "scene-total", "分镜结束时间与视频总时长不一致");
  if (draft.poster.title.length < 4 || draft.poster.title.length > 22) issue(issues, "poster-title", "海报标题应为4至22字");
  if (draft.poster.subtitle.length > 34) issue(issues, "poster-subtitle", "海报副标题超过34字");

  for (const previous of historicalTexts) {
    const similarity = contentSimilarity(text, previous);
    if (similarity >= 0.82) {
      issue(issues, "history-deduplication", `与近30天内容重复度过高（${Math.round(similarity * 100)}%）`);
      break;
    }
  }

  const errorCount = issues.filter((item) => item.severity === "error").length;
  const warningCount = issues.length - errorCount;
  return {
    passed: errorCount === 0,
    score: Math.max(0, 100 - errorCount * 14 - warningCount * 4),
    checkedAt: now.toISOString(),
    issues,
    checks: ["企业资料一致性", "敏感词与医疗功效", "价格与联系方式", "数字事实白名单", "交付数量", "文案长度", "视频分镜时间线", "海报字数", "近30天去重"],
  };
}
