import {
  BarChart3,
  CalendarDays,
  Clapperboard,
  ClipboardCheck,
  ImageIcon,
  LibraryBig,
  Sparkles,
  UsersRound,
  WandSparkles,
  type LucideIcon,
} from "lucide-react";

export type FunctionItem = {
  id: string;
  title: string;
  description: string;
  href: string;
  tone: "blue" | "mint" | "coral" | "slate" | "cyan" | "violet" | "red" | "gray";
};

export type EmployeeStatusItem = {
  id: "copywriter" | "visual" | "customer-service";
  title: string;
  description: string;
  href: string;
  progress: number;
  state: "working" | "resting" | "sick";
  statusLabel: "正在工作" | "休息中" | "生病了";
};

const ICONS: Record<string, LucideIcon> = {
  copywriter: WandSparkles,
  visual: ImageIcon,
  "customer-service": UsersRound,
  video: Clapperboard,
  customers: UsersRound,
  library: LibraryBig,
  dashboard: BarChart3,
  tasks: ClipboardCheck,
  opportunities: UsersRound,
  status: Sparkles,
  calendar: CalendarDays,
  more: Sparkles,
};

export function FunctionGrid({
  employees,
  items,
  statusLabel,
}: {
  employees: EmployeeStatusItem[];
  items: FunctionItem[];
  statusLabel?: string;
}) {
  return (
    <section className="functions-section" id="common-functions" aria-labelledby="functions-heading">
      <div className="section-heading">
        <h2 id="functions-heading">AI 员工状态</h2>
        {statusLabel ? <span>{statusLabel}</span> : null}
      </div>

      <div className="employee-status-list">
        {employees.map((employee, index) => {
          const Icon = ICONS[employee.id];
          return (
            <a
              className="employee-status-row"
              data-employee={employee.id}
              data-state={employee.state}
              href={employee.href}
              key={employee.id}
              style={{ "--employee-delay": `${index * 80}ms` } as React.CSSProperties}
            >
              <span className="employee-status-identity">
                <span className="employee-status-icon" aria-hidden="true"><Icon /></span>
                <span>
                  <strong>{employee.title}</strong>
                  <small>{employee.description}</small>
                </span>
              </span>
              <span className="employee-progress-block">
                <span className="employee-progress-meta">
                  <span>今日工作进度</span>
                  <strong>{employee.progress}%</strong>
                </span>
                <span
                  aria-label={`${employee.title}今日工作进度 ${employee.progress}%`}
                  aria-valuemax={100}
                  aria-valuemin={0}
                  aria-valuenow={employee.progress}
                  className="employee-progress-track"
                  role="progressbar"
                >
                  <i style={{ "--employee-progress": `${employee.progress}%` } as React.CSSProperties} />
                </span>
              </span>
              <span className="employee-state-badge"><i aria-hidden="true" />{employee.statusLabel}</span>
            </a>
          );
        })}
      </div>

      <div className="function-tools-heading">
        <h3>常用入口</h3>
        <span>点击即可进入对应工作区</span>
      </div>

      <div className="function-grid">
        {items.map((item) => {
          const Icon = ICONS[item.id] || Sparkles;

          return (
            <a className="function-card" data-tone={item.tone} href={item.href} key={item.id}>
              <span className="function-icon" aria-hidden="true"><Icon /></span>
              <span>
                <strong>{item.title}</strong>
                <small>{item.description}</small>
              </span>
            </a>
          );
        })}
      </div>
    </section>
  );
}
