"use client";

import { Bot, Home, Target, UserRound } from "lucide-react";

const nav = [
  { label: "首页", icon: Home, active: true },
  { label: "商机", icon: Target },
  { label: "AI 员工", icon: Bot },
  { label: "我的", icon: UserRound },
];

export function MobileNav() {
  return (
    <nav className="fixed inset-x-3 bottom-3 z-50 flex h-16 items-center justify-around rounded-[22px] border border-white/60 bg-white/90 px-2 shadow-float backdrop-blur-xl lg:hidden">
      {nav.map((item) => {
        const Icon = item.icon;
        return (
          <button key={item.label} className={`flex min-w-[54px] flex-col items-center gap-1 text-[9px] font-medium ${item.active ? "text-tea-900" : "text-tea-900/40"}`}>
            <span className={`flex h-8 w-9 items-center justify-center rounded-xl ${item.active ? "bg-tea-900 text-white" : ""}`}>
              <Icon className="h-4 w-4" />
            </span>
            {item.label}
          </button>
        );
      })}
    </nav>
  );
}
