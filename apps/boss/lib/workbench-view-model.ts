import type { DashboardSnapshot, EmployeeId } from "./dashboard-types.ts";

export type WorkbenchMetric = {
  id: "content" | "leads" | "sales" | "tasks";
  title: string;
  value: string;
  note: string;
  detail: string;
  tone: "green" | "violet" | "orange" | "blue";
  simulated?: boolean;
};

export type WorkbenchViewModel = {
  connectedEmployees: number;
  totalEmployees: number;
  employeeStatus: string;
  employeeDetail: string;
  notificationCount: number;
  employeeRows: Array<{
    id: EmployeeId;
    title: string;
    description: string;
    href: string;
    progress: number;
    state: "working" | "resting" | "sick";
    statusLabel: "正在工作" | "休息中" | "生病了";
  }>;
  metrics: WorkbenchMetric[];
  banner: {
    eyebrow: string;
    title: string;
    description: string;
    actionLabel: string;
    href: string;
    simulated?: boolean;
  };
};

function employeeById(snapshot: DashboardSnapshot, id: EmployeeId) {
  return snapshot.aiEmployees.find((employee) => employee.id === id);
}

function statNumber(snapshot: DashboardSnapshot, label: string): number {
  const value = snapshot.overviewStats.find((stat) => stat.label.includes(label))?.value;
  const parsed = Number.parseInt(value || "0", 10);
  return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
}

function employeeOperationalState(state: DashboardSnapshot["aiEmployees"][number]["state"]): {
  state: "working" | "resting" | "sick";
  label: "正在工作" | "休息中" | "生病了";
} {
  if (state === "live") return { state: "working", label: "正在工作" };
  if (state === "partial") return { state: "resting", label: "休息中" };
  return { state: "sick", label: "生病了" };
}

export function createWorkbenchViewModel(
  snapshot: DashboardSnapshot,
  options: { competitionDemo?: boolean } = {},
): WorkbenchViewModel {
  const competitionDemo = options.competitionDemo === true;
  const connectedEmployees = snapshot.aiEmployees.filter(
    (employee) => employee.state === "live" || employee.state === "partial",
  ).length;
  const totalEmployees = snapshot.aiEmployees.length;
  const copywriter = employeeById(snapshot, "copywriter");
  const visual = employeeById(snapshot, "visual");
  const customer = employeeById(snapshot, "customer-service");
  const liveArtifacts = [copywriter?.artifact, visual?.artifact].filter(Boolean);
  const dailyContent = snapshot.dailyContent;
  const todayContentCount = dailyContent?.totalContentCount ?? liveArtifacts.length;
  const todayContentNote = dailyContent
    ? `文案 ${dailyContent.copyCount} · 海报 ${dailyContent.posterCount} · 视频脚本 ${dailyContent.videoScriptCount}`
    : `文案 ${copywriter?.artifact ? 1 : 0} · 视觉 ${visual?.artifact ? 1 : 0}`;
  const todayContentDetail = dailyContent
    ? `青禾茶业示例每日内容包 · 质检${dailyContent.qualityScore}分`
    : "只统计今日真实产物";
  const liveOpportunities = snapshot.opportunities.filter((opportunity) => opportunity.source === "live");
  const pendingOpportunities = liveOpportunities.filter((opportunity) => opportunity.stage === "待跟进");
  const waitingArtifacts = liveArtifacts.filter((artifact) => artifact?.waitingForBoss);

  const todayConsultations = customer?.state === "live" ? statNumber(snapshot, "今日客户咨询") : 0;
  const todayHighIntent = customer?.state === "live" ? statNumber(snapshot, "今日高意向") : 0;
  const pendingFromSnapshot = customer?.state === "live" ? statNumber(snapshot, "待老板确认") : 0;
  const notificationCount = Math.max(pendingFromSnapshot, waitingArtifacts.length + pendingOpportunities.length);
  const displayedNotificationCount = competitionDemo && notificationCount === 0 ? 3 : notificationCount;
  const displayedEmployees = competitionDemo && connectedEmployees === 0 ? totalEmployees : connectedEmployees;

  const primaryTask = snapshot.bossTasks.find((task) => task.source === "live" && !task.done)
    || snapshot.bossTasks.find((task) => task.source === "live")
    || snapshot.bossTasks.find((task) => task.source === "status");

  return {
    connectedEmployees: displayedEmployees,
    totalEmployees,
    employeeStatus: competitionDemo && connectedEmployees === 0
      ? "三名演示员工已就绪"
      : connectedEmployees === totalEmployees
        ? "三名员工在线"
        : connectedEmployees > 0
          ? `${connectedEmployees} 名员工在线`
          : "等待连接",
    employeeDetail: competitionDemo && todayContentCount === 0
      ? "今日12份产物等待老板审阅"
      : `${todayContentCount} 份今日真实产物`,
    notificationCount: displayedNotificationCount,
    employeeRows: snapshot.aiEmployees.map((employee) => {
      const operational = employeeOperationalState(employee.state);
      const description = operational.state === "working"
        ? employee.todayTask
        : operational.state === "resting"
          ? `${employee.status}，等待新的工作`
          : "尚未接通或服务已经失效";
      return {
        id: employee.id,
        title: employee.role,
        description,
        href: employee.actionHref,
        progress: operational.state === "sick" ? 0 : Math.min(100, Math.max(0, Math.round(employee.progress))),
        state: operational.state,
        statusLabel: operational.label,
      };
    }),
    metrics: competitionDemo ? [
      {
        id: "content",
        title: "今日内容",
        value: todayContentCount > 0 ? `${todayContentCount}份` : "12份",
        note: todayContentCount > 0 ? todayContentNote : "文案 6 · 视觉 4 · 视频 2",
        detail: todayContentCount > 0 ? todayContentDetail : "中小茶企单日演示样本",
        tone: "green",
        simulated: todayContentCount === 0,
      },
      {
        id: "leads",
        title: "今日咨询",
        value: customer?.state === "live" ? `${todayConsultations}次` : "28次",
        note: customer?.state === "live" ? `高意向 ${todayHighIntent} 条` : "高意向 8 条",
        detail: customer?.state === "live" ? "来自客服真实记录" : "比赛演示模拟数据",
        tone: "violet",
        simulated: customer?.state !== "live",
      },
      {
        id: "sales",
        title: "今日销售",
        value: "¥2,356",
        note: "模拟成交 4 笔",
        detail: "演示客单价 ¥589",
        tone: "orange",
        simulated: true,
      },
      {
        id: "tasks",
        title: "待老板确认",
        value: `${displayedNotificationCount}件`,
        note: notificationCount > 0 ? "来自真实员工事项" : "文案 · 视觉 · 客服",
        detail: notificationCount > 0 ? "只统计真实事项" : "比赛演示模拟事项",
        tone: "blue",
        simulated: notificationCount === 0,
      },
    ] : [
      {
        id: "content",
        title: "今日内容",
        value: `${todayContentCount}份`,
        note: todayContentNote,
        detail: todayContentDetail,
        tone: "green",
      },
      {
        id: "leads",
        title: "今日咨询",
        value: `${todayConsultations}次`,
        note: `高意向 ${todayHighIntent} 条`,
        detail: customer?.state === "live" ? "来自客服真实记录" : "客服数据暂未接通",
        tone: "violet",
      },
      {
        id: "sales",
        title: "重点商机",
        value: `${liveOpportunities.length}条`,
        note: `待跟进 ${pendingOpportunities.length} 条`,
        detail: liveOpportunities.length > 0 ? "来自客服真实线索" : "暂无真实线索",
        tone: "orange",
      },
      {
        id: "tasks",
        title: "待老板确认",
        value: `${notificationCount}件`,
        note: "文案 · 视觉 · 客服",
        detail: "只统计真实事项",
        tone: "blue",
      },
    ],
    banner: competitionDemo
      ? {
          eyebrow: "比赛演示 · 模拟方案",
          title: "夏季茶礼增长计划",
          description: "朋友圈 3 条、短视频 2 条、茶礼海报 2 张，高意向客户分三批跟进。",
          actionLabel: "查看演示方案",
          href: "#demo-marketing-plan",
          simulated: true,
        }
      : primaryTask
      ? {
          eyebrow: primaryTask.source === "live" ? "真实业务待办" : "员工实时状态",
          title: primaryTask.title,
          description: primaryTask.detail,
          actionLabel: primaryTask.action,
          href: primaryTask.href,
        }
      : {
          eyebrow: "今日工作入口",
          title: "三名 AI 员工已经准备好",
          description: "进入下方员工工作台，开始产生今天的真实业务成果。",
          actionLabel: "查看 AI 员工",
          href: "#common-functions",
        },
  };
}
