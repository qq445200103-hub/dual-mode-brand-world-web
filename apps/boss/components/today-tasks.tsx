"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Check, Clock3 } from "lucide-react";
import type { BossTask } from "@/lib/dashboard-types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function TodayTasks({ tasks, estimate }: { tasks: BossTask[]; estimate: string }) {
  const [completed, setCompleted] = useState<string[]>(tasks.filter((task) => task.done).map((task) => task.id));

  return (
    <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}>
      <Card className="h-full overflow-hidden p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="mb-1 flex items-center gap-2">
              <span className="text-[10px] font-bold tracking-[0.16em] text-gold">老板决策清单</span>
              <span className="h-px w-6 bg-gold/35" />
            </div>
            <h2 className="font-display text-[21px] font-bold tracking-wide text-ink">今天只需确认这 {tasks.length} 件事</h2>
          </div>
          <div className="flex items-center gap-1.5 rounded-full bg-tea-50 px-3 py-1.5 text-[10px] text-tea-800">
            <Clock3 className="h-3.5 w-3.5" /> {estimate}
          </div>
        </div>

        <div className="mt-5 space-y-2">
          {tasks.map((task) => {
            const isDone = completed.includes(task.id);
            return (
              <div
                key={task.id}
                className={cn(
                  "group flex items-center gap-3 rounded-[18px] border px-3 py-3 transition-all sm:gap-4 sm:px-4",
                  isDone ? "border-tea-900/[0.04] bg-[#F6F8F3] opacity-60" : "border-tea-900/[0.06] bg-[#FCFCF9] hover:-translate-y-0.5 hover:border-tea-800/15 hover:shadow-md",
                )}
              >
                <button
                  onClick={() => setCompleted((items) => isDone ? items.filter((id) => id !== task.id) : [...items, task.id])}
                  className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition", isDone ? "border-tea-800 bg-tea-800 text-white" : "border-tea-900/10 bg-white text-tea-800")}
                  aria-label={isDone ? `取消完成${task.title}` : `完成${task.title}`}
                >
                  {isDone ? <Check className="h-4 w-4" /> : task.id}
                </button>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className={cn("truncate text-[12px] font-semibold text-ink sm:text-[13px]", isDone && "line-through")}>{task.title}</p>
                    <span className={cn("hidden shrink-0 rounded-full px-2 py-0.5 text-[7px] font-bold sm:inline", task.source === "live" ? "bg-[#E4F0E1] text-[#4E825F]" : task.source === "status" ? "bg-[#F1E7D4] text-[#8A6530]" : "bg-[#F5E5DB] text-[#A76645]")}>
                      {task.source === "live" ? "真实线索" : task.source === "status" ? "实时入口" : "演示"}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-[10px] text-tea-900/45">{task.detail}</p>
                </div>
                <div className="hidden shrink-0 text-right sm:block">
                  <p className="text-[10px] font-semibold text-[#9A7537]">{task.value}</p>
                  <p className="mt-1 text-[9px] text-tea-900/35">事项类型</p>
                </div>
                {!isDone && (
                  <Button asChild variant="ghost" size="sm" className="hidden shrink-0 px-2 text-[10px] text-tea-800 md:inline-flex xl:hidden 2xl:inline-flex">
                    <a href={task.href}>{task.action}<ArrowUpRight className="h-3 w-3" /></a>
                  </Button>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-tea-900/[0.06] pt-4">
          <p className="text-[10px] text-tea-900/45">已勾选 <span className="font-semibold text-tea-800">{completed.length}</span> / {tasks.length}</p>
          <span className="text-[9px] font-medium text-tea-900/35">当前页面临时标记</span>
        </div>
      </Card>
    </motion.section>
  );
}
