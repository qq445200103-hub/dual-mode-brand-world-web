import { AlertTriangle, CheckCircle2, DatabaseZap, Radio } from "lucide-react";
import type { DashboardSource, ServiceState } from "@/lib/dashboard-types";
import { cn } from "@/lib/utils";

const stateLabel: Record<ServiceState, string> = {
  live: "真实数据",
  partial: "实时状态",
  demo: "演示降级",
  unavailable: "不可用",
};

export function DataStatusBar({ source }: { source: DashboardSource }) {
  const isLive = source.mode === "live";
  const isMixed = source.mode === "mixed";
  const StatusIcon = isLive ? CheckCircle2 : isMixed ? DatabaseZap : AlertTriangle;

  return (
    <section
      className={cn(
        "rounded-[20px] border px-4 py-3 sm:flex sm:items-center sm:justify-between",
        isLive && "border-[#7FAB87]/25 bg-[#EDF5EA]",
        isMixed && "border-[#C59A52]/25 bg-[#F5F0E3]",
        source.mode === "demo" && "border-[#BA7A54]/20 bg-[#F7EDE6]",
      )}
      aria-label="业务数据连接状态"
    >
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/80 text-tea-900 shadow-sm">
          <StatusIcon className="h-4 w-4" />
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[11px] font-bold text-ink">{source.label}</p>
            <span className="rounded-full bg-white/70 px-2 py-0.5 text-[8px] font-semibold text-tea-900/55">{source.lastUpdated} 更新</span>
          </div>
          <p className="mt-1 text-[9px] text-tea-900/48">
            {source.mode === "demo" ? "接口未连接时保留可演示页面，但所有演示数据都会明确标记。" : "上游凭据只在服务端使用，浏览器仅接收脱敏后的经营摘要。"}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5 sm:mt-0 sm:justify-end">
        {source.services.map((service) => (
          <span key={service.id} title={service.detail} className="inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/65 px-2.5 py-1 text-[8px] font-semibold text-tea-900/60">
            <Radio className={cn("h-2.5 w-2.5", service.state === "live" && "text-[#4E825F]", service.state === "partial" && "text-[#A77933]", service.state === "demo" && "text-[#B86E4B]")} />
            {service.label} · {stateLabel[service.state]}
          </span>
        ))}
      </div>
    </section>
  );
}
