"use client";

import { CheckCircle2, Home, MessageCircle, Sprout, UserRound } from "lucide-react";
import Link from "next/link";

export function WorldNavigation({ onHome }: { onHome: () => void }) {
  return (
    <nav className="world-navigation" aria-label="小茶灵主导航" data-world-control>
      <button type="button" className="is-active" onClick={onHome} aria-label="双叶首页">
        <Home size={21} />
        <span>首页</span>
      </button>
      <Link href="/check-in" aria-label="健康打卡">
        <CheckCircle2 size={21} />
        <span>打卡</span>
      </Link>
      <Link className="world-navigation__seed" href="/tea-seedling" aria-label="茶苗养成">
        <Sprout size={30} strokeWidth={1.8} />
      </Link>
      <Link href="/tea-house" aria-label="进入茶馆">
        <MessageCircle size={21} />
        <span>茶馆</span>
      </Link>
      <Link href="/profile" aria-label="进入个人中心">
        <UserRound size={21} />
        <span>我的</span>
      </Link>
    </nav>
  );
}
