export type GenerationMode = "openai" | "verified-template";

export interface EnterpriseProduct {
  id: string;
  name: string;
  style: string;
  audiences: string[];
  safeSellingPoints: string[];
  visualKeywords: string[];
}

export interface EnterpriseProfile {
  id: string;
  companyName: string;
  brandName: string;
  shortNames: string[];
  location: string;
  foundedYear: number;
  representative: string;
  positioning: string;
  businessScope: string[];
  verifiedFacts: string[];
  allowedNumericClaims: string[];
  tone: string[];
  prohibitedClaims: string[];
  products: EnterpriseProduct[];
  contentPrinciples: string[];
  brandColors: { teaGreen: string; moss: string; ivory: string; gold: string };
  assets: { posterBackground: string; logo: string };
  sourceDocuments: string[];
}

export interface VideoScene {
  startSecond: number;
  endSecond: number;
  visual: string;
  narration: string;
  subtitle: string;
}

export interface VideoScript {
  title: string;
  durationSeconds: number;
  hook: string;
  scenes: VideoScene[];
  closing: string;
}

export interface PublishPost {
  platform: "朋友圈" | "抖音" | "小红书";
  headline: string;
  body: string;
  hashtags: string[];
}

export interface PosterCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  footer: string;
}

export interface ContentDraft {
  theme: string;
  goal: string;
  productId: string;
  productName: string;
  videoScript: VideoScript;
  posts: PublishPost[];
  poster: PosterCopy;
  report: { summary: string; nextRecommendation: string };
}

export interface QualityIssue {
  rule: string;
  severity: "error" | "warning";
  message: string;
}

export interface QualityReport {
  passed: boolean;
  score: number;
  checkedAt: string;
  issues: QualityIssue[];
  checks: string[];
}

export interface NotificationResult {
  channel: "content-center" | "generic-webhook" | "wecom" | "dingtalk";
  status: "delivered" | "available" | "failed";
  attemptedAt: string;
  deliveryUrl: string;
  detail: string;
}

export const DAILY_ARTIFACT_FILES = [
  "poster.png",
  "video-script.md",
  "publish-copy.md",
  "daily-report.md",
  "qc-report.json",
  "run-log.ndjson",
  "notification.json",
  "raw-content.json",
] as const;

export type DailyArtifactFile = typeof DAILY_ARTIFACT_FILES[number];

export interface DailyContentManifest {
  schemaVersion: 1;
  clientId: string;
  companyName: string;
  brandName: string;
  date: string;
  runId: string;
  status: "completed" | "failed";
  theme: string;
  productName: string;
  generationMode: GenerationMode;
  attempts: number;
  startedAt: string;
  completedAt: string;
  quality: QualityReport;
  notification: NotificationResult;
  artifacts: Record<DailyArtifactFile, string>;
}

export interface RunLogEvent {
  timestamp: string;
  level: "info" | "warning" | "error";
  event: string;
  message: string;
  details?: Record<string, unknown>;
}

export interface DailyContentPackage {
  manifest: DailyContentManifest;
  draft: ContentDraft;
}
