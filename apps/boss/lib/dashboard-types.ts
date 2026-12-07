export type DataMode = "live" | "mixed" | "demo";
export type ServiceState = "live" | "partial" | "demo" | "unavailable";
export type EmployeeId = "copywriter" | "visual" | "customer-service";
export type ActivityKind = "sparkles" | "message" | "file" | "image";

export interface OverviewStat {
  label: string;
  value: string;
  unit: string;
  note: string;
  tone: "mint" | "gold" | "cream";
}

export interface BossTask {
  id: string;
  title: string;
  detail: string;
  value: string;
  action: string;
  href: string;
  done: boolean;
  source: "live" | "status" | "demo";
}

export interface EmployeeArtifact {
  id: string;
  taskName: string;
  typeLabel: string;
  createdAt: string;
  createdAtLabel: string;
  summary: string;
  entryHref: string;
  previewHref: string | null;
  waitingForBoss: boolean;
  approvalLabel: string;
}

export interface AiEmployee {
  id: EmployeeId;
  name: string;
  role: string;
  status: string;
  result: string;
  todayTask: string;
  progress: number;
  state: ServiceState;
  sourceLabel: string;
  actionLabel: string;
  actionHref: string;
  artifact: EmployeeArtifact | null;
  accent: string;
  dark: string;
}

export interface Opportunity {
  id: string;
  company: string;
  contact: string;
  need: string;
  amount: string;
  heat: number;
  stage: string;
  days: string;
  initials: string;
  source: "live" | "demo";
}

export interface RevenuePoint {
  day: string;
  inquiry: number;
  deal: number;
}

export interface LiveActivity {
  id: string;
  time: string;
  title: string;
  detail: string;
  kind: ActivityKind;
  tone: "gold" | "green" | "leaf";
}

export interface ServiceSource {
  id: EmployeeId;
  label: string;
  state: ServiceState;
  detail: string;
}

export interface DashboardSource {
  mode: DataMode;
  label: string;
  lastUpdated: string;
  services: ServiceSource[];
  warnings: string[];
}

export interface DailyContentSummary {
  date: string;
  brandName: string;
  theme: string;
  copyCount: number;
  posterCount: number;
  videoScriptCount: number;
  totalContentCount: number;
  qualityScore: number;
  href: string;
}

export interface DashboardSnapshot {
  companyName: string;
  bossName: string;
  currentDateLabel: string;
  briefTitle: string;
  briefHighlight: string;
  briefDescription: string;
  decisionEstimate: string;
  overviewStats: OverviewStat[];
  bossTasks: BossTask[];
  aiEmployees: AiEmployee[];
  opportunities: Opportunity[];
  revenueData: RevenuePoint[];
  growthHeadline: string;
  growthPrimary: string;
  growthSecondary: string;
  liveActivities: LiveActivity[];
  source: DashboardSource;
  dailyContent: DailyContentSummary | null;
}
