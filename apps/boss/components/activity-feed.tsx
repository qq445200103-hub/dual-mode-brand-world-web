import { FileText, ImageIcon, MessageCircle, Radio, Sparkles } from "lucide-react";
import type { ActivityKind, DataMode, LiveActivity } from "@/lib/dashboard-types";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const icons: Record<ActivityKind, typeof Sparkles> = {
  sparkles: Sparkles,
  message: MessageCircle,
  file: FileText,
  image: ImageIcon,
};

export function ActivityFeed({ activities, sourceMode }: { activities: LiveActivity[]; sourceMode: DataMode }) {
  return (
    <Card className="h-full p-5 sm:p-6">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.16em] text-tea-800/50">
            ACTIVITY FEED
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#6A9A72] opacity-50" /><span className="relative inline-flex h-2 w-2 rounded-full bg-[#6A9A72]" /></span>
          </div>
          <h2 className="mt-1 font-display text-[21px] font-bold text-ink">小茶灵工作播报</h2>
        </div>
        <div className="text-right">
          <Radio className="ml-auto h-4 w-4 text-tea-800/35" />
          <p className="mt-1 text-[7px] font-bold text-tea-900/30">{sourceMode === "live" ? "实时" : sourceMode === "mixed" ? "混合" : "演示"}</p>
        </div>
      </div>

      <div className="relative mt-5 space-y-4 before:absolute before:bottom-3 before:left-[17px] before:top-3 before:w-px before:bg-tea-900/[0.08]">
        {activities.map((activity) => {
          const Icon = icons[activity.kind];
          return (
            <div key={activity.id} className="relative flex gap-3">
              <div className={cn("relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-4 border-white", activity.tone === "gold" && "bg-[#F1E2C7] text-[#9A7133]", activity.tone === "green" && "bg-tea-100 text-tea-800", activity.tone === "leaf" && "bg-[#EDF0E8] text-[#607263]")}>
                <Icon className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0 flex-1 pt-0.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-[11px] font-semibold text-ink">{activity.title}</p>
                  <time className="shrink-0 text-[9px] text-tea-900/30">{activity.time}</time>
                </div>
                <p className="mt-1 truncate text-[9px] text-tea-900/43">{activity.detail}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 rounded-[14px] bg-[#F7F7F2] py-2.5 text-center text-[9px] font-medium text-tea-800/65">只展示脱敏摘要，不向浏览器传递上游凭据</div>
    </Card>
  );
}
