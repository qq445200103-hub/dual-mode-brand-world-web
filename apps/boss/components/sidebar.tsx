"use client";

import {
  BarChart3,
  Bot,
  ChevronRight,
  CircleHelp,
  LayoutDashboard,
  Megaphone,
  Settings,
  Target,
} from "lucide-react";
import { navItems } from "@/lib/mock-data";
import type { ServiceSource } from "@/lib/dashboard-types";
import { cn } from "@/lib/utils";
import { IpImage } from "@/components/ip-image";

const icons = [LayoutDashboard, Target, Bot, Megaphone, BarChart3];

export function Sidebar({ activeServices, services }: { activeServices: number; services: ServiceSource[] }) {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[220px] flex-col overflow-hidden bg-tea-950 text-white lg:flex xl:w-[236px]">
      <div className="pointer-events-none absolute -left-16 top-24 h-56 w-56 rounded-full bg-[#4F816F]/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -right-24 h-60 w-60 rounded-full border border-white/[0.06]" />

      <div className="relative flex h-[82px] items-center gap-3 border-b border-white/[0.08] px-6">
        <div className="relative h-10 w-10 overflow-hidden rounded-[15px] border border-white/15 bg-white/10">
          <IpImage className="h-full w-full" />
        </div>
        <div>
          <p className="font-display text-xl font-bold tracking-[0.16em]">小茶灵</p>
          <p className="mt-0.5 text-[9px] uppercase tracking-[0.25em] text-white/45">AI Boss Desk</p>
        </div>
      </div>

      <nav className="relative flex-1 px-3 pt-7">
        <p className="mb-3 px-3 text-[10px] font-medium tracking-[0.22em] text-white/35">老板工作台</p>
        <div className="space-y-1.5">
          {navItems.map((item, index) => {
            const Icon = icons[index];
            return (
              <button
                key={item}
                className={cn(
                  "group flex h-12 w-full items-center gap-3 rounded-2xl px-3 text-left text-[13px] font-medium transition-all",
                  index === 0 ? "bg-white/[0.12] text-white shadow-inner shadow-white/[0.04]" : "text-white/57 hover:bg-white/[0.06] hover:text-white",
                )}
              >
                <span className={cn("flex h-8 w-8 items-center justify-center rounded-xl", index === 0 ? "bg-[#DDE6C8] text-tea-950" : "bg-white/[0.05]")}>
                  <Icon className="h-4 w-4" />
                </span>
                <span>{item}</span>
                {index === 0 && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#DDE6C8]" />}
              </button>
            );
          })}
        </div>
      </nav>

      <div className="relative px-4 pb-5">
        <div className="mb-4 rounded-[22px] border border-white/[0.09] bg-white/[0.06] p-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-[11px] font-medium text-white/70">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#A6C69C] opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#BBD9B2]" />
              </span>
              AI 团队连接
            </div>
            <span className="text-[10px] text-white/35">{activeServices} / 3</span>
          </div>
          <div className="space-y-1.5">
            {services.map((service) => (
              <div key={service.id} className="flex items-center justify-between text-[9px] text-white/45">
                <span>{service.label}</span>
                <span className={cn(service.state === "live" && "text-[#CDE6C5]", service.state === "partial" && "text-[#E7D09D]")}>{service.state === "live" ? "已接入" : service.state === "partial" ? "仅状态" : "演示"}</span>
              </div>
            ))}
          </div>
          <button className="mt-3 flex items-center gap-1 text-[11px] font-medium text-[#DDE6C8] transition hover:text-white">
            查看连接说明 <ChevronRight className="h-3 w-3" />
          </button>
        </div>

        <div className="flex items-center justify-between border-t border-white/[0.08] px-1 pt-4 text-white/45">
          <button className="flex items-center gap-2 text-[11px] transition hover:text-white"><CircleHelp className="h-4 w-4" /> 帮助</button>
          <button aria-label="设置" className="transition hover:text-white"><Settings className="h-4 w-4" /></button>
        </div>
      </div>
    </aside>
  );
}
