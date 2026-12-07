import {
  BarChart3,
  FilePenLine,
  ShoppingCart,
  UserRoundSearch,
  type LucideIcon,
} from "lucide-react";

export type MetricTone = "green" | "violet" | "orange" | "blue";

export type DashboardMetric = {
  id: "content" | "leads" | "sales" | "tasks";
  title: string;
  value: string;
  note: string;
  detail: string;
  tone: MetricTone;
  simulated?: boolean;
};

const ICONS: Record<DashboardMetric["id"], LucideIcon> = {
  content: FilePenLine,
  leads: UserRoundSearch,
  sales: ShoppingCart,
  tasks: BarChart3,
};

export function MetricCards({ metrics }: { metrics: DashboardMetric[] }) {
  return (
    <section className="metric-grid" aria-label="今日经营数据">
      {metrics.map((metric, index) => {
        const Icon = ICONS[metric.id];

        return (
          <article
            className="metric-card"
            data-tone={metric.tone}
            key={metric.id}
            style={{ "--reveal-delay": `${index * 70}ms` } as React.CSSProperties}
          >
            <div className="metric-card-title">
              <span className="metric-icon" aria-hidden="true"><Icon /></span>
              <span className="metric-title-copy">
                <h3>{metric.title}</h3>
                {metric.simulated ? <small className="metric-demo-badge">模拟</small> : null}
              </span>
            </div>
            <strong className="metric-value">{metric.value}</strong>
            <p>{metric.note}</p>
            <small className={metric.detail.includes("↑") ? "metric-positive" : ""}>{metric.detail}</small>
          </article>
        );
      })}
    </section>
  );
}
