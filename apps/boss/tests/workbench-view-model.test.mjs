import test from "node:test";
import assert from "node:assert/strict";
import { createWorkbenchViewModel } from "../lib/workbench-view-model.ts";

function employee(id, state, artifact = null) {
  return {
    id,
    name: id,
    role: id,
    status: "状态",
    result: "结果",
    todayTask: "任务",
    progress: 0,
    state,
    sourceLabel: state,
    actionLabel: "进入",
    actionHref: `https://${id}.example.com`,
    artifact,
    accent: "#fff",
    dark: "#000",
  };
}

function snapshot(overrides = {}) {
  return {
    companyName: "测试茶企",
    bossName: "老板",
    currentDateLabel: "今天",
    briefTitle: "",
    briefHighlight: "",
    briefDescription: "",
    decisionEstimate: "",
    overviewStats: [
      { label: "今日客户咨询", value: "99", unit: "次", note: "演示值", tone: "mint" },
      { label: "今日高意向", value: "88", unit: "条", note: "演示值", tone: "gold" },
      { label: "待老板确认", value: "77", unit: "件", note: "演示值", tone: "cream" },
    ],
    bossTasks: [],
    aiEmployees: [
      employee("copywriter", "demo"),
      employee("visual", "demo"),
      employee("customer-service", "demo"),
    ],
    opportunities: [],
    revenueData: [],
    growthHeadline: "",
    growthPrimary: "",
    growthSecondary: "",
    liveActivities: [],
    source: {
      mode: "demo",
      label: "演示降级数据",
      lastUpdated: "",
      services: [],
      warnings: [],
    },
    dailyContent: null,
    ...overrides,
  };
}

test("新版界面不会把演示降级数字冒充为真实业务数据", () => {
  const view = createWorkbenchViewModel(snapshot());

  assert.equal(view.connectedEmployees, 0);
  assert.equal(view.notificationCount, 0);
  assert.equal(view.metrics[0].value, "0份");
  assert.equal(view.metrics[1].value, "0次");
  assert.equal(view.metrics[2].value, "0条");
  assert.equal(view.metrics[3].value, "0件");
  assert.deepEqual(view.employeeRows.map((item) => [item.statusLabel, item.progress]), [
    ["生病了", 0],
    ["生病了", 0],
    ["生病了", 0],
  ]);
});

test("首页把青禾茶业示例每日内容包计入今日真实内容", () => {
  const view = createWorkbenchViewModel(snapshot({
    dailyContent: {
      date: "2026-08-05",
      brandName: "青禾茶业示例贡茶",
      theme: "一杯茶山里的清风",
      copyCount: 3,
      posterCount: 1,
      videoScriptCount: 1,
      totalContentCount: 5,
      qualityScore: 100,
      href: "/boss/content-center?date=2026-08-05",
    },
  }));

  assert.equal(view.metrics[0].value, "5份");
  assert.equal(view.metrics[0].note, "文案 3 · 海报 1 · 视频脚本 1");
  assert.equal(view.metrics[0].detail, "青禾茶业示例每日内容包 · 质检100分");
  assert.equal(view.employeeDetail, "5 份今日真实产物");
});

test("新版界面直接使用三名员工的现有真实状态、产物和入口", () => {
  const copyArtifact = {
    id: "copy-1",
    taskName: "茶园故事文案",
    typeLabel: "朋友圈文案",
    createdAt: "2026-07-28T01:00:00.000Z",
    createdAtLabel: "09:00",
    summary: "真实文案摘要",
    entryHref: "https://text.example.com/artifact/1",
    previewHref: null,
    waitingForBoss: true,
    approvalLabel: "待老板确认",
  };
  const visualArtifact = {
    ...copyArtifact,
    id: "visual-1",
    taskName: "茶礼海报",
    typeLabel: "视觉作品",
    entryHref: "https://visual.example.com/artifact/1",
    waitingForBoss: false,
    approvalLabel: "已完成",
  };
  const input = snapshot({
    overviewStats: [
      { label: "今日客户咨询", value: "3", unit: "次", note: "真实", tone: "mint" },
      { label: "今日高意向", value: "1", unit: "条", note: "真实", tone: "gold" },
      { label: "待老板确认", value: "2", unit: "件", note: "真实", tone: "cream" },
    ],
    aiEmployees: [
      employee("copywriter", "live", copyArtifact),
      employee("visual", "live", visualArtifact),
      employee("customer-service", "live"),
    ],
    opportunities: [{
      id: "lead-1",
      company: "脱敏客户",
      contact: "138****0000",
      need: "企业送礼",
      amount: "待人工评估",
      heat: 90,
      stage: "待跟进",
      days: "今天",
      initials: "礼",
      source: "live",
    }],
    bossTasks: [{
      id: "01",
      title: "确认真实文案",
      detail: "真实文案摘要",
      value: "待确认",
      action: "查看真实文案",
      href: copyArtifact.entryHref,
      done: false,
      source: "live",
    }],
  });
  const view = createWorkbenchViewModel(input);

  assert.equal(view.connectedEmployees, 3);
  assert.equal(view.notificationCount, 2);
  assert.equal(view.metrics[0].value, "2份");
  assert.equal(view.metrics[1].value, "3次");
  assert.equal(view.metrics[2].value, "1条");
  assert.equal(view.banner.href, copyArtifact.entryHref);
  assert.equal(view.banner.title, "确认真实文案");
  assert.deepEqual(view.employeeRows.map((item) => item.statusLabel), ["正在工作", "正在工作", "正在工作"]);
});

test("在线但暂无产物的员工显示休息中，并保留已有进度", () => {
  const input = snapshot({
    aiEmployees: [
      employee("copywriter", "partial"),
      employee("visual", "partial"),
      employee("customer-service", "unavailable"),
    ],
  });
  input.aiEmployees[0].progress = 100;
  input.aiEmployees[1].progress = 48;
  input.aiEmployees[2].progress = 76;
  const view = createWorkbenchViewModel(input);

  assert.deepEqual(view.employeeRows.map((item) => [item.statusLabel, item.progress]), [
    ["休息中", 100],
    ["休息中", 48],
    ["生病了", 0],
  ]);
  assert.match(view.employeeRows[2].description, /尚未接通|失效/);
});

test("比赛演示模式补齐缺失经营数据且逐项标明模拟", () => {
  const view = createWorkbenchViewModel(snapshot(), { competitionDemo: true });

  assert.equal(view.connectedEmployees, 3);
  assert.equal(view.notificationCount, 3);
  assert.equal(view.metrics[0].value, "12份");
  assert.equal(view.metrics[0].simulated, true);
  assert.equal(view.metrics[1].value, "28次");
  assert.equal(view.metrics[1].simulated, true);
  assert.equal(view.metrics[2].value, "¥2,356");
  assert.equal(view.metrics[2].simulated, true);
  assert.equal(view.employeeDetail, "今日12份产物等待老板审阅");
  assert.equal(view.banner.simulated, true);
  assert.match(view.banner.eyebrow, /模拟/);
});
