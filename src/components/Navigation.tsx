"use client";

import { CheckCircle2, Home, Leaf, MessageCircle, Sprout, UserRound } from "lucide-react";
import Link from "next/link";
import type { AppTab } from "@/types";
import { useDemoStore } from "@/store/useDemoStore";
import { XiaochalingAvatar } from "./XiaochalingAvatar";

const navItems: { id?: AppTab; href: string; label: string; icon: typeof Home }[] = [
  { href: "/", label: "首页", icon: Home },
  { id: "today", href: "/check-in", label: "打卡", icon: CheckCircle2 },
  { id: "garden", href: "/tea-seedling", label: "茶苗", icon: Sprout },
  { id: "teahouse", href: "/tea-house", label: "茶馆", icon: MessageCircle },
  { id: "profile", href: "/profile", label: "我的", icon: UserRound },
];

export function DesktopSidebar() {
  const { activeTab } = useDemoStore();
  return (
    <aside className="desktop-sidebar">
      <Link className="brand-lockup brand-home" href="/" aria-label="返回工作与生活首页"><span className="brand-seal"><Leaf size={18} /></span><div><strong>小茶灵</strong><small>每日陪伴</small></div></Link>
      <nav className="side-nav" aria-label="主导航">
        {navItems.map(({ id, href, label, icon: Icon }) => <Link key={href} href={href} className={id && activeTab === id ? "active" : ""}><Icon size={19} /><span>{label}</span>{id === "teahouse" && <i />}</Link>)}
      </nav>
      <div className="sidebar-companion">
        <XiaochalingAvatar size="medium" />
        <p>{activeTab === "teahouse" ? "茶已泡好，慢慢说。\n我在这里听。" : "你照顾好自己，\n我陪你养大一棵茶树。"}</p>
      </div>
      <div className="demo-stamp"><span />比赛演示数据</div>
    </aside>
  );
}

export function MobileNavigation() {
  const { activeTab } = useDemoStore();
  return (
    <nav className="mobile-nav" aria-label="主导航">
      {navItems.map(({ id, href, label, icon: Icon }) => <Link key={href} href={href} className={id && activeTab === id ? "active" : ""}><Icon size={20} /><span>{label}</span></Link>)}
    </nav>
  );
}
