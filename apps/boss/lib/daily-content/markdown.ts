import type { ContentDraft, EnterpriseProfile, QualityReport } from "./types.ts";

export function renderVideoScript(draft: ContentDraft, date: string): string {
  const video = draft.videoScript;
  const scenes = video.scenes.map((scene, index) => [
    `### ${index + 1}. ${scene.startSecond}—${scene.endSecond}秒`,
    `- 画面：${scene.visual}`,
    `- 旁白：${scene.narration}`,
    `- 字幕：${scene.subtitle}`,
  ].join("\n")).join("\n\n");
  return `# ${video.title}\n\n- 日期：${date}\n- 产品：${draft.productName}\n- 建议时长：${video.durationSeconds}秒\n- 开场钩子：${video.hook}\n\n${scenes}\n\n## 收尾\n\n${video.closing}\n`;
}

export function renderPublishCopy(draft: ContentDraft, date: string): string {
  return `# ${date} 发布文案\n\n${draft.posts.map((post) => [
    `## ${post.platform}｜${post.headline}`,
    "",
    post.body,
    "",
    post.hashtags.map((tag) => tag.startsWith("#") ? tag : `#${tag}`).join(" "),
  ].join("\n")).join("\n\n---\n\n")}\n`;
}

export function renderDailyReport(
  draft: ContentDraft,
  profile: EnterpriseProfile,
  quality: QualityReport,
  date: string,
  mode: string,
  attempts: number,
): string {
  return `# 青禾茶业示例每日内容工作日报\n\n## 今日概况\n\n- 日期：${date}\n- 企业：${profile.companyName}\n- 品牌：${profile.brandName}\n- 今日产品：${draft.productName}\n- 今日主题：${draft.theme}\n- 内容目标：${draft.goal}\n- 生成方式：${mode === "openai" ? "AI 结构化生成" : "已核实企业模板"}\n- 生成尝试：${attempts}次\n\n## 已完成交付\n\n- 短视频脚本：1条（${draft.videoScript.durationSeconds}秒，${draft.videoScript.scenes.length}个分镜）\n- 模板海报：1张（1080×1440 PNG）\n- 发布文案：3条（朋友圈、抖音、小红书各1条）\n- 规则质检：${quality.passed ? "通过" : "未通过"}，${quality.score}分\n\n## 今日总结\n\n${draft.report.summary}\n\n## 下一步建议\n\n${draft.report.nextRecommendation}\n\n## 质检边界\n\n内容已核对企业名称、品牌、产品、敏感表达、未经核实数字与价格、文案数量、视频时间线及近30天重复度。发布前仍建议由企业确认当天库存、售价和实际活动安排。\n`;
}
