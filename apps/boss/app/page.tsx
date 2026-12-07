import Image from "next/image";
import { BottomNav } from "@/components/workbench/BottomNav";
import { CompetitionDemoShowcase } from "@/components/workbench/CompetitionDemoShowcase";
import { FunctionGrid, type EmployeeStatusItem, type FunctionItem } from "@/components/workbench/FunctionGrid";
import { GreetingHero } from "@/components/workbench/GreetingHero";
import { Header } from "@/components/workbench/Header";
import { MarketingBanner } from "@/components/workbench/MarketingBanner";
import { MetricCards, type DashboardMetric } from "@/components/workbench/MetricCards";
import { QuickActions } from "@/components/workbench/QuickActions";
import { ScoreCard } from "@/components/workbench/ScoreCard";
import { getDashboardSnapshot } from "@/lib/server/dashboard-adapter";
import { createWorkbenchViewModel } from "@/lib/workbench-view-model";

export const dynamic = "force-dynamic";

type HomeProps = {
  searchParams: Promise<{ demo?: string | string[] }>;
};

export default async function Home({ searchParams }: HomeProps) {
  const pageSearchParams = await searchParams;
  const competitionDemo = pageSearchParams.demo === "competition";
  const homeHref = competitionDemo ? "/boss?demo=competition" : "/boss";
  const dashboard = await getDashboardSnapshot();
  const view = createWorkbenchViewModel(dashboard, { competitionDemo });
  const metrics: DashboardMetric[] = view.metrics;
  const employeeRoutes = Object.fromEntries(
    dashboard.aiEmployees.map((employee) => [employee.id, employee.actionHref]),
  );
  const customerEntry = employeeRoutes["customer-service"] || "#";
  const employeeItems: EmployeeStatusItem[] = view.employeeRows;
  const functions: FunctionItem[] = competitionDemo
    ? [
        { id: "video", title: "AI 视频员工", description: "进入视觉工作台制作视频", href: employeeRoutes.visual || "#demo-video", tone: "coral" },
        { id: "opportunities", title: "销售转化", description: "查看模拟销售漏斗", href: "#demo-sales", tone: "cyan" },
        { id: "library", title: "企业资料库", description: "进入文字工作台管理资料", href: employeeRoutes.copywriter || "#demo-library", tone: "blue" },
        { id: "calendar", title: "营销日历", description: "查看员工协作计划", href: "#demo-calendar", tone: "red" },
        { id: "dashboard", title: "经营数据", description: "真实与模拟均有标记", href: "#business-data", tone: "violet" },
      ]
    : [
        { id: "daily-content", title: "每日内容包", description: "脚本、海报、文案和日报已归档", href: "/boss/content-center", tone: "mint" },
        { id: "tasks", title: "老板待办", description: `${view.notificationCount} 件真实事项待处理`, href: view.banner.href, tone: "coral" },
        { id: "opportunities", title: "重点商机", description: view.metrics[2].note, href: customerEntry, tone: "cyan" },
        { id: "dashboard", title: "经营数据", description: "查看今日真实统计", href: "#business-data", tone: "violet" },
        { id: "status", title: "数据状态", description: dashboard.source.label, href: "#data-status", tone: "red" },
        { id: "more", title: "呼叫小茶灵", description: "进入茶客服咨询", href: customerEntry, tone: "gray" },
      ];

  return (
    <div className="xiaochaling-workbench">
      <div className="workbench-canvas">
        <section className="workbench-hero" id="xiaochaling" aria-label="小茶灵老板助手">
          <Image
            src="/boss/images/spring-tea-banner.png"
            alt=""
            fill
            priority
            sizes="(max-width: 768px) 100vw, 1180px"
            className="workbench-hero-image"
          />
          <div className="workbench-hero-haze" />
          <Image
            src="/boss/images/xiaochaling-mascot.png"
            alt="小茶灵捧着茶杯向老板问好"
            width={943}
            height={1669}
            priority
            sizes="(max-width: 640px) 235px, 470px"
            className="workbench-hero-mascot"
          />
          <Header
            notificationCount={view.notificationCount}
            taskHref={view.banner.href}
            homeHref={homeHref}
          />
          <div className="workbench-hero-content">
            <GreetingHero
              bossName={competitionDemo ? "茶厂老板" : dashboard.bossName}
              assistantHref={customerEntry}
            />
            <QuickActions dailyContentHref="/boss/content-center" />
          </div>
        </section>

        <main className="workbench-main">
          <ScoreCard
            score={view.connectedEmployees}
            target={view.totalEmployees}
            status={view.employeeStatus}
            detail={view.employeeDetail}
          />
          {competitionDemo ? (
            <aside className="competition-demo-notice" role="note">
              <strong>比赛演示模式</strong>
              <span>带“模拟”标记的数据用于讲解产品能力，不代表真实销售业绩；三名员工原有入口和真实接口保持不变。</span>
              <a href="/boss">返回真实数据模式</a>
            </aside>
          ) : null}
          <MetricCards metrics={metrics} />
          <MarketingBanner {...view.banner} />
          <FunctionGrid employees={employeeItems} items={functions} statusLabel={dashboard.source.label} />
          {competitionDemo ? <CompetitionDemoShowcase /> : null}

          <footer className="workbench-data-status" id="data-status">
            <span>数据状态：{competitionDemo ? "比赛演示模拟 + 真实接口保留" : dashboard.source.label}</span>
            <span title={dashboard.source.warnings.join("；")}>更新时间 {dashboard.source.lastUpdated}</span>
          </footer>
        </main>
      </div>

      <BottomNav customerHref={customerEntry} homeHref={homeHref} />
    </div>
  );
}
