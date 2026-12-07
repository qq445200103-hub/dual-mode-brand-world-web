import Image from "next/image";
import {
  Bot,
  ChartPie,
  House,
  UserRound,
  UsersRound,
} from "lucide-react";

type BottomNavProps = {
  customerHref: string;
  employeeHref?: string;
  dataHref?: string;
  homeHref?: string;
};

export function BottomNav({
  customerHref,
  employeeHref = "#common-functions",
  dataHref = "#business-data",
  homeHref = "/boss",
}: BottomNavProps) {
  return (
    <nav className="bottom-nav" aria-label="主要导航">
      <a className="bottom-nav-item is-active" href={homeHref}>
        <House />
        <span>首页</span>
      </a>
      <a className="bottom-nav-item" href={employeeHref}>
        <Bot />
        <span>AI员工</span>
      </a>
      <a className="bottom-nav-item" href={customerHref}>
        <UsersRound />
        <span>客户管理</span>
      </a>
      <a className="bottom-nav-mascot" href="#xiaochaling" aria-label="呼叫小茶灵">
        <span>
          <Image
            src="/boss/images/xiaochaling-mascot.png"
            alt="小茶灵"
            fill
            sizes="72px"
            className="bottom-nav-mascot-image"
          />
        </span>
      </a>
      <a className="bottom-nav-item" href={dataHref}>
        <ChartPie />
        <span>数据看板</span>
      </a>
      <a className="bottom-nav-item" href="#data-status">
        <UserRound />
        <span>状态</span>
      </a>
    </nav>
  );
}
