"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Headphones,
  MessageCircleMore,
  Paintbrush,
  PenLine,
  Radio,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import type { AiEmployee, DashboardSnapshot, EmployeeId, OverviewStat } from "@/lib/dashboard-types";
import { cn } from "@/lib/utils";

type StationTheme = {
  id: EmployeeId;
  number: string;
  department: string;
  activity: string;
  color: string;
  pale: string;
  ink: string;
  glow: string;
  tool: LucideIcon;
};

const THEMES: Record<EmployeeId, StationTheme> = {
  copywriter: {
    id: "copywriter",
    number: "01",
    department: "内容工坊",
    activity: "把茶故事写成传播力",
    color: "#E9A45F",
    pale: "#FFF0DA",
    ink: "#8A5225",
    glow: "rgba(233, 164, 95, .34)",
    tool: PenLine,
  },
  visual: {
    id: "visual",
    number: "02",
    department: "视觉画室",
    activity: "把卖点变成好画面",
    color: "#9687D4",
    pale: "#EEEAFB",
    ink: "#594B96",
    glow: "rgba(150, 135, 212, .34)",
    tool: Paintbrush,
  },
  "customer-service": {
    id: "customer-service",
    number: "03",
    department: "客户前台",
    activity: "把咨询变成可跟进线索",
    color: "#6CC0AB",
    pale: "#DFF4ED",
    ink: "#2F7565",
    glow: "rgba(108, 192, 171, .34)",
    tool: Headphones,
  },
};

function TeaSpiritFigure({ theme, index }: { theme: StationTheme; index: number }) {
  const reduceMotion = useReducedMotion();
  const ToolIcon = theme.tool;

  return (
    <motion.div
      animate={reduceMotion ? undefined : { y: [0, -7, 0], rotate: [0, index === 1 ? 1.4 : -1, 0] }}
      transition={{ duration: 2.8 + index * 0.38, repeat: Infinity, ease: "easeInOut" }}
      className="relative h-[108px] w-[92px] shrink-0"
    >
      <motion.span
        animate={reduceMotion ? undefined : { scale: [0.75, 1, 0.75], opacity: [0.28, 0.65, 0.28] }}
        transition={{ duration: 2.4, repeat: Infinity, delay: index * 0.3 }}
        className="absolute inset-x-3 bottom-0 h-7 rounded-[50%] blur-lg"
        style={{ backgroundColor: theme.glow }}
      />
      <svg viewBox="0 0 100 120" className="relative h-full w-full drop-shadow-xl" role="img" aria-label={`${theme.department}的小茶灵正在工作`}>
        <path d="M51 17c3-9 11-12 18-9-1 8-7 13-18 13Z" fill="#D1E9BC" />
        <path d="M49 19c-1-8-6-13-13-14-1 8 4 14 13 17Z" fill="#8FBE80" />
        <path d="M49 11v14" stroke="#ECF6DF" strokeWidth="3" strokeLinecap="round" />
        <path
          d="M14 68V56C14 33 30 19 50 19s36 14 36 37v48l-9-8-9 9-9-9-9 9-9-9-9 9-9-9-9 8V68Z"
          fill={theme.color}
        />
        <path d="M23 54c8-20 32-28 50-14" fill="none" stroke="rgba(255,255,255,.25)" strokeWidth="5" strokeLinecap="round" />
        <ellipse cx="36" cy="62" rx="3.7" ry="4.8" fill="#173F35" />
        <ellipse cx="64" cy="62" rx="3.7" ry="4.8" fill="#173F35" />
        <circle cx="30" cy="71" r="5" fill="rgba(255,255,255,.2)" />
        <circle cx="70" cy="71" r="5" fill="rgba(255,255,255,.2)" />
        <path d="M43 73c4 4 10 4 14 0" fill="none" stroke="#173F35" strokeWidth="2.5" strokeLinecap="round" />
        {theme.id === "customer-service" ? (
          <>
            <path d="M23 59c-6 2-9 7-9 14v7" fill="none" stroke="#E4FAF3" strokeWidth="4" strokeLinecap="round" />
            <path d="M77 59c6 2 9 7 9 14v7" fill="none" stroke="#E4FAF3" strokeWidth="4" strokeLinecap="round" />
            <rect x="10" y="76" width="9" height="15" rx="4.5" fill="#F1FFFA" />
            <rect x="81" y="76" width="9" height="15" rx="4.5" fill="#F1FFFA" />
          </>
        ) : null}
      </svg>
      <motion.span
        animate={reduceMotion ? undefined : { rotate: theme.id === "visual" ? [-9, 10, -9] : [-4, 5, -4] }}
        transition={{ duration: 2.1, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-1 right-0 flex h-9 w-9 items-center justify-center rounded-2xl border border-white/70 bg-white shadow-lg"
        style={{ color: theme.ink }}
      >
        <ToolIcon className="h-4 w-4" strokeWidth={2.2} />
      </motion.span>
    </motion.div>
  );
}

function MonitorContent({ employee, theme }: { employee: AiEmployee; theme: StationTheme }) {
  if (employee.artifact?.previewHref) {
    return (
      <img
        src={employee.artifact.previewHref}
        alt={`${employee.artifact.taskName}安全预览`}
        className="h-full w-full object-cover opacity-90"
      />
    );
  }

  return (
    <div className="flex h-full flex-col justify-between p-2.5">
      <div className="flex items-center gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: theme.color }} />
        <span className="text-[7px] font-bold tracking-[0.12em] text-white/50">TODAY TASK</span>
      </div>
      <p className="line-clamp-2 text-[9px] font-medium leading-4 text-white/82">{employee.todayTask}</p>
      <div className="flex gap-1">
        <span className="h-1 flex-1 rounded-full bg-white/12">
          <motion.span
            initial={{ width: 0 }}
            animate={{ width: `${employee.progress}%` }}
            transition={{ duration: 1.1, delay: 0.45 }}
            className="block h-full rounded-full"
            style={{ backgroundColor: theme.color }}
          />
        </span>
        <span className="text-[7px] text-white/38">{employee.progress}%</span>
      </div>
    </div>
  );
}

function OfficeStation({ employee, index }: { employee: AiEmployee; index: number }) {
  const theme = THEMES[employee.id];
  const connected = employee.state === "live" || employee.state === "partial";

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: 0.12 + index * 0.12, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -5 }}
      className="group relative min-h-[272px] overflow-hidden rounded-[26px] border border-white/10 bg-[#0B332F]/74 p-3.5 shadow-[0_20px_45px_rgba(4,24,22,.18)] backdrop-blur-md"
    >
      <div className="absolute inset-x-0 top-0 h-20 opacity-70" style={{ background: `linear-gradient(180deg, ${theme.glow}, transparent)` }} />
      <div className="relative flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-display text-xl font-bold text-white/18">{theme.number}</span>
          <div>
            <p className="text-[10px] font-bold text-white">{theme.department}</p>
            <p className="mt-0.5 text-[7px] text-white/38">{theme.activity}</p>
          </div>
        </div>
        <span
          className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/10 px-2 py-1 text-[7px] font-semibold text-white/62"
        >
          <span className={cn("h-1.5 w-1.5 rounded-full", connected ? "bg-[#BDE2AF]" : "bg-[#DCA179]")} />
          {employee.sourceLabel}
        </span>
      </div>

      <div className="relative mt-3 h-[132px]">
        <div className="absolute right-0 top-0 h-[80px] w-[126px] rounded-[12px] border-[5px] border-[#1A2A28] bg-[#101D1C] shadow-[0_12px_24px_rgba(0,0,0,.22)]">
          <div className="h-full overflow-hidden rounded-[6px] bg-[#143934]">
            <MonitorContent employee={employee} theme={theme} />
          </div>
          <span className="absolute -bottom-4 left-1/2 h-4 w-1 -translate-x-1/2 bg-[#293B38]" />
          <span className="absolute -bottom-4 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-[#293B38]" />
        </div>

        <div className="absolute bottom-1 right-[-6px] h-[48px] w-[150px]">
          <div className="absolute inset-x-0 top-0 h-3 rounded-sm bg-[#D5C4A6] shadow-[0_6px_14px_rgba(0,0,0,.18)]" />
          <div className="absolute bottom-0 left-3 h-10 w-2 bg-[#A8906C]" />
          <div className="absolute bottom-0 right-3 h-10 w-2 bg-[#A8906C]" />
        </div>

        <div className="absolute bottom-0 left-0">
          <TeaSpiritFigure theme={theme} index={index} />
        </div>

        {theme.id === "copywriter" ? (
          <motion.div
            animate={{ y: [0, -5, 0], rotate: [-3, 2, -3] }}
            transition={{ duration: 2.8, repeat: Infinity }}
            className="absolute right-[116px] top-1 h-8 w-6 rounded-sm bg-[#FFF7E6] p-1 shadow-lg"
          >
            <i className="block h-0.5 rounded bg-[#D79C5C]/45" />
            <i className="mt-1 block h-0.5 w-4/5 rounded bg-[#D79C5C]/35" />
          </motion.div>
        ) : null}
        {theme.id === "visual" ? (
          <motion.div
            animate={{ rotate: [0, 8, -5, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="absolute right-[114px] top-1 grid h-8 w-8 grid-cols-2 gap-1 rounded-full bg-white/90 p-1.5 shadow-lg"
          >
            <i className="rounded-full bg-[#E9A45F]" /><i className="rounded-full bg-[#6CC0AB]" />
            <i className="rounded-full bg-[#D97E7E]" /><i className="rounded-full bg-[#9687D4]" />
          </motion.div>
        ) : null}
        {theme.id === "customer-service" ? (
          <div className="absolute right-[112px] top-2 flex items-end gap-0.5">
            {[8, 15, 22].map((height, soundIndex) => (
              <motion.i
                key={height}
                animate={{ height: [5, height, 5] }}
                transition={{ duration: 1.2, delay: soundIndex * 0.12, repeat: Infinity }}
                className="block w-1 rounded-full bg-[#8ED8C6]"
              />
            ))}
          </div>
        ) : null}
      </div>

      <div className="relative mt-2 border-t border-white/8 pt-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-[11px] font-bold text-white">{employee.name}</p>
            <p className="mt-0.5 truncate text-[8px] text-white/40">{employee.status}</p>
          </div>
          <a
            href={employee.actionHref}
            className="flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1.5 text-[8px] font-bold transition hover:brightness-105"
            style={{ backgroundColor: theme.pale, color: theme.ink }}
          >
            进入工位 <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>
      </div>
    </motion.article>
  );
}

function findStat(stats: OverviewStat[], matcher: string) {
  return stats.find((stat) => stat.label.includes(matcher));
}

function BossConsole({ dashboard }: { dashboard: DashboardSnapshot }) {
  const stats = dashboard.overviewStats;
  const consultations = findStat(stats, "客户咨询");
  const highIntent = findStat(stats, "高意向");
  const approvals = findStat(stats, "待老板确认");
  const customerEntry = dashboard.aiEmployees.find((employee) => employee.id === "customer-service")?.actionHref || "#";

  return (
    <motion.aside
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.55, delay: 0.42 }}
      className="relative flex min-h-[272px] min-w-0 flex-col overflow-hidden rounded-[28px] border border-[#D5E9DF] bg-[#F8F1E5] p-4 text-tea-950 shadow-[0_24px_60px_rgba(4,27,24,.2)] sm:p-5"
    >
      <div className="absolute -right-12 -top-14 h-40 w-40 rounded-full bg-[#DCECE3] blur-2xl" />
      <div className="relative flex min-w-0 items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[8px] font-bold tracking-[0.18em] text-[#7B9B90]">BOSS CONSOLE</p>
          <h2 className="mt-1 font-display text-lg font-bold">老板指挥台</h2>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/80 px-2 py-1 text-[7px] font-semibold text-[#4F7B6F]">
          <Radio className="h-3 w-3" /> 数据同步中
        </span>
      </div>

      <div className="relative mt-4 rounded-[20px] bg-[#173F35] p-4 text-white">
        <span className="absolute -left-2 top-6 h-4 w-4 rotate-45 bg-[#173F35]" />
        <div className="flex gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#A7D8C9]">
            <MessageCircleMore className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[8px] font-bold tracking-[0.12em] text-[#9DC9BC]">客服小灵汇报</p>
            <p className="mt-1 text-[12px] font-medium leading-5">
              老板，今天接待 <strong className="text-[#F1CE8F]">{consultations?.value || "0"} 次</strong>咨询，
              发现 <strong className="text-[#F1CE8F]">{highIntent?.value || "0"} 条</strong>高意向。
            </p>
          </div>
        </div>
      </div>

      <div className="relative mt-3 grid grid-cols-3 gap-2">
        {[consultations, highIntent, approvals].map((stat) =>
          stat ? (
            <div key={stat.label} className="min-w-0 rounded-[16px] border border-tea-900/[0.07] bg-white/70 px-1.5 py-3 text-center">
              <p className="truncate text-[7px] text-tea-900/45">{stat.label}</p>
              <p className="mt-1 font-display text-xl font-bold text-tea-950">
                {stat.value}<span className="ml-0.5 text-[8px] font-normal text-tea-900/40">{stat.unit}</span>
              </p>
            </div>
          ) : null,
        )}
      </div>

      <div className="relative mt-auto pt-4">
        <a
          href={customerEntry}
          className="flex items-center justify-between rounded-[15px] bg-[#E4EBDD] px-3.5 py-3 text-[10px] font-bold text-tea-900 transition hover:bg-[#D8E4D0]"
        >
          查看客服与今日商机
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>
    </motion.aside>
  );
}

export function AnimatedAiWorkshop({ dashboard }: { dashboard: DashboardSnapshot }) {
  return (
    <div data-testid="animated-employee-workshop" className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_310px]">
      <div className="office-floor-grid relative overflow-hidden rounded-[30px] border border-white/10 bg-[#0C2E2B]/70 p-3.5 sm:p-5">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_10%,rgba(131,190,168,.13),transparent_48%)]" />
        <div className="relative mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-[8px] font-bold tracking-[0.2em] text-[#8EC0B1]">
              <Sparkles className="h-3 w-3" /> TEA SPIRIT OFFICE
            </div>
            <h2 className="mt-1 font-display text-xl font-bold text-white sm:text-[24px]">三间工坊，一条真实经营链</h2>
          </div>
          <p className="max-w-[260px] text-[8px] leading-4 text-white/38">每位员工独立分工，成果最终汇入老板指挥台。</p>
        </div>

        <div className="relative grid gap-3 sm:grid-cols-3">
          {dashboard.aiEmployees.map((employee, index) => (
            <OfficeStation key={employee.id} employee={employee} index={index} />
          ))}
        </div>

        <div className="relative mt-4 flex items-center gap-2 text-[7px] font-semibold tracking-[0.12em] text-white/28">
          <span>内容生产</span><i className="h-px flex-1 bg-gradient-to-r from-[#E9A45F]/45 via-[#9687D4]/45 to-[#6CC0AB]/45" />
          <span>视觉包装</span><i className="h-px flex-1 bg-gradient-to-r from-[#9687D4]/45 to-[#6CC0AB]/45" />
          <span>客户承接</span>
        </div>
      </div>

      <BossConsole dashboard={dashboard} />
    </div>
  );
}
