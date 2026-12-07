"use client";

import { Bell, CalendarDays, ChevronDown, Menu, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IpImage } from "@/components/ip-image";

interface HeaderProps {
  bossName: string;
  companyName: string;
  dateLabel: string;
}

export function Header({ bossName, companyName, dateLabel }: HeaderProps) {
  return (
    <header className="relative z-20 flex h-[74px] items-center justify-between border-b border-tea-900/[0.06] bg-rice/85 px-4 backdrop-blur-xl sm:px-6 xl:px-8">
      <div className="flex items-center gap-3">
        <button className="flex h-10 w-10 items-center justify-center rounded-xl border border-tea-900/10 bg-white text-tea-900 lg:hidden" aria-label="打开菜单">
          <Menu className="h-5 w-5" />
        </button>
        <div className="lg:hidden">
          <p className="font-display text-lg font-bold tracking-widest text-tea-950">小茶灵</p>
        </div>
        <div className="hidden items-center gap-2 text-xs text-tea-900/55 md:flex">
          <CalendarDays className="h-4 w-4" />
          <span>{dateLabel}</span>
          <span className="mx-1 h-3 w-px bg-tea-900/10" />
          <span className="rounded-full bg-[#E8E1C8] px-2.5 py-1 font-medium text-[#806127]">宜跟进 · 宜确认</span>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <Button variant="outline" size="icon" className="hidden sm:inline-flex" aria-label="搜索">
          <Search className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="icon" className="relative" aria-label="通知">
          <Bell className="h-4 w-4" />
          <span className="absolute right-2.5 top-2 h-1.5 w-1.5 rounded-full bg-[#C9784B] ring-2 ring-white" />
        </Button>
        <button className="flex items-center gap-2 rounded-full border border-tea-900/[0.08] bg-white py-1.5 pl-1.5 pr-2.5 shadow-sm transition hover:border-tea-900/20">
          <span className="relative block h-8 w-8 overflow-hidden rounded-full bg-tea-900">
            <IpImage className="h-full w-full" />
          </span>
          <span className="hidden text-left sm:block">
            <span className="block text-xs font-semibold text-ink">{bossName}</span>
            <span className="block max-w-32 truncate text-[9px] text-tea-900/45">{companyName}</span>
          </span>
          <ChevronDown className="hidden h-3.5 w-3.5 text-tea-900/40 sm:block" />
        </button>
      </div>
    </header>
  );
}
