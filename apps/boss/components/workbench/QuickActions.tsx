import { PackageOpen, Search } from "lucide-react";

type QuickActionsProps = {
  employeesHref?: string;
  dailyContentHref?: string;
};

export function QuickActions({
  employeesHref = "#common-functions",
  dailyContentHref = "/boss/content-center",
}: QuickActionsProps) {
  return (
    <nav className="quick-actions" aria-label="快捷操作">
      <a className="quick-action-button" href={employeesHref}>
        <Search aria-hidden="true" />
        <span>查看员工</span>
      </a>
      <a className="quick-action-button" href={dailyContentHref}>
        <PackageOpen aria-hidden="true" />
        <span>每日内容包</span>
      </a>
    </nav>
  );
}
