"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Clock3, FilePenLine, MessagesSquare, Palette, Zap } from "lucide-react";
import type { AiEmployee, EmployeeId } from "@/lib/dashboard-types";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const icons: Record<EmployeeId, typeof FilePenLine> = {
  copywriter: FilePenLine,
  visual: Palette,
  "customer-service": MessagesSquare,
};

export function AiTeam({ employees }: { employees: AiEmployee[] }) {
  return (
    <section className="mt-7">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <p className="text-[10px] font-bold tracking-[0.16em] text-tea-800/55">AI EMPLOYEE TEAM</p>
          <h2 className="mt-1 font-display text-[22px] font-bold tracking-wide text-ink">三名 AI 员工，今天做什么一目了然</h2>
        </div>
        <p className="hidden text-[10px] text-tea-900/40 sm:block">状态来自真实接口；产物数据未接入时会明确标注</p>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {employees.map((employee, index) => {
          const Icon = icons[employee.id];
          const connected = employee.state === "live" || employee.state === "partial";
          return (
            <motion.div key={employee.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.16 + index * 0.08 }}>
              <Card className="group relative h-full overflow-hidden p-4 transition-all hover:-translate-y-1 hover:shadow-float sm:p-5">
                <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-full opacity-45" style={{ backgroundColor: employee.accent }} />
                <div className="relative flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl" style={{ backgroundColor: employee.accent, color: employee.dark }}>
                      <Icon className="h-5 w-5" />
                      <span className={cn("absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-[3px] border-white", connected ? "bg-[#72A06E]" : "bg-[#C88861]")} />
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate text-[13px] font-bold text-ink">{employee.name}</h3>
                      <p className="mt-0.5 truncate text-[9px] text-tea-900/45">{employee.role}</p>
                    </div>
                  </div>
                  <span className={cn("relative z-10 shrink-0 rounded-full px-2 py-1 text-[8px] font-bold", employee.state === "live" && "bg-[#E4F0E1] text-[#4E825F]", employee.state === "partial" && "bg-[#F1E7D4] text-[#8A6530]", employee.state === "demo" && "bg-[#F5E5DB] text-[#A76645]")}>
                    {employee.sourceLabel}
                  </span>
                </div>

                <div className="relative mt-5 rounded-[16px] bg-[#F8F8F4] p-3.5">
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold text-tea-800">
                    <Zap className="h-3 w-3 fill-current" /> {employee.status}
                  </div>
                  {employee.artifact?.previewHref && (
                    <a href={employee.artifact.entryHref} className="mt-3 block overflow-hidden rounded-[12px] border border-tea-900/[0.07] bg-white">
                      <img src={employee.artifact.previewHref} alt={`${employee.artifact.taskName}安全预览`} className="h-28 w-full object-cover" />
                    </a>
                  )}
                  <div className="mt-3 border-l-2 pl-3" style={{ borderColor: employee.accent }}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[8px] font-bold tracking-[0.12em] text-tea-900/32">今日任务</p>
                      {employee.artifact && (
                        <span className="inline-flex items-center gap-1 text-[8px] font-medium text-tea-900/38">
                          <Clock3 className="h-2.5 w-2.5" /> {employee.artifact.createdAtLabel}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-[10px] font-medium leading-5 text-ink/75">{employee.todayTask}</p>
                  </div>
                  <p className="mt-3 min-h-10 text-[9px] leading-5 text-tea-900/48">{employee.result}</p>
                  {employee.artifact && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-tea-900/[0.06] pt-3">
                      <span className="rounded-full bg-white px-2 py-1 text-[8px] font-semibold text-tea-900/50">{employee.artifact.typeLabel}</span>
                      <span className={cn("rounded-full px-2 py-1 text-[8px] font-bold", employee.artifact.waitingForBoss ? "bg-[#F1E7D4] text-[#8A6530]" : "bg-[#E4F0E1] text-[#4E825F]")}>{employee.artifact.approvalLabel}</span>
                    </div>
                  )}
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-tea-900/[0.06]">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${employee.progress}%` }} transition={{ duration: 0.9, delay: 0.45 + index * 0.1 }} className="h-full rounded-full" style={{ backgroundColor: employee.dark }} />
                  </div>
                </div>

                <a href={employee.actionHref} className="relative mt-4 flex items-center justify-between rounded-[14px] border border-tea-900/[0.07] px-3 py-2.5 text-[10px] font-semibold text-tea-800 transition hover:border-tea-800/20 hover:bg-tea-50">
                  {employee.actionLabel}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
