"use client";

import { motion } from "framer-motion";
import { AudioLines, Building2, Sparkles } from "lucide-react";
import { AnimatedAiWorkshop } from "@/components/animated-ai-workshop";
import { Button } from "@/components/ui/button";
import type { DashboardSnapshot } from "@/lib/dashboard-types";

export function MorningBrief({ dashboard }: { dashboard: DashboardSnapshot }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="hero-card relative overflow-hidden rounded-[36px] bg-tea-950 text-white shadow-[0_30px_80px_rgba(8,44,36,.2)]"
    >
      <div className="absolute inset-0 hero-pattern opacity-35" />
      <div className="absolute -right-28 -top-44 h-[440px] w-[440px] rounded-full border border-white/10" />
      <div className="absolute left-1/3 top-0 h-48 w-48 rounded-full bg-[#4E8975]/10 blur-3xl" />

      <div className="relative z-10 p-4 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.12em] text-[#DDE6C8] sm:text-[11px]">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10">
              <Building2 className="h-3.5 w-3.5" />
            </span>
            小茶灵 · AI 茶企办公室
            <span className="h-px w-8 bg-white/15" />
            <span className="font-normal tracking-normal text-white/45">{dashboard.source.lastUpdated} 更新</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[8px] font-semibold text-white/60 sm:inline-flex">
              <Sparkles className="h-3 w-3 text-[#F1CE8F]" /> 三位员工协同中
            </span>
            <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 border border-white/10 bg-white/[0.06] text-white hover:bg-white/10" aria-label="播放晨报">
              <AudioLines className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        <AnimatedAiWorkshop dashboard={dashboard} />

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/8 pt-4">
          <p className="text-[8px] leading-4 text-white/38">{dashboard.briefDescription}</p>
          <span className="hidden shrink-0 rounded-full bg-white/[0.06] px-3 py-1.5 text-[8px] font-semibold text-[#BDD8CF] sm:inline-flex">真实数据优先 · 降级清晰标注</span>
        </div>
      </div>
    </motion.section>
  );
}
