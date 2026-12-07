import { Bell, Plus, Sprout } from "lucide-react";

type HeaderProps = {
  notificationCount?: number;
  taskHref?: string;
  homeHref?: string;
};

export function Header({
  notificationCount = 0,
  taskHref = "#common-functions",
  homeHref = "/boss",
}: HeaderProps) {
  return (
    <header className="workbench-header">
      <a className="workbench-brand" href={homeHref} aria-label="小茶灵 AI 老板助手首页">
        <span className="workbench-brand-mark" aria-hidden="true">
          <Sprout />
        </span>
        <span>
          <strong>小茶灵</strong>
          <small>AI老板助手</small>
        </span>
      </a>

      <div className="workbench-header-actions">
        <a className="round-icon-button" href="#business-data" aria-label={`${notificationCount} 条待老板确认事项`}>
          <Bell />
          {notificationCount > 0 ? <span className="notification-badge">{notificationCount}</span> : null}
        </a>
        <a className="round-icon-button" href={taskHref} aria-label="打开当前待办">
          <Plus />
        </a>
      </div>
    </header>
  );
}
