import { ArrowRight, Flame, Inbox } from "lucide-react";
import type { DataMode, Opportunity } from "@/lib/dashboard-types";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function OpportunityBoard({ opportunities, sourceMode }: { opportunities: Opportunity[]; sourceMode: DataMode }) {
  return (
    <Card className="overflow-hidden p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-bold tracking-[0.16em] text-gold">CUSTOMER LEADS</span>
            <span className="flex h-5 items-center rounded-full bg-[#F7E8D7] px-2 text-[9px] font-bold text-[#B36937]">{opportunities.length} 条重点线索</span>
            <span className="rounded-full bg-tea-100 px-2 py-1 text-[8px] font-bold text-tea-800">{sourceMode === "live" ? "真实数据" : sourceMode === "mixed" ? "部分真实" : "演示数据"}</span>
          </div>
          <h2 className="mt-1 font-display text-[22px] font-bold tracking-wide text-ink">客服员工累计识别的高意向客户</h2>
        </div>
        <button className="hidden items-center gap-1 text-[11px] font-semibold text-tea-800 transition hover:gap-2 sm:flex">
          全部线索 <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {opportunities.length === 0 ? (
        <div className="mt-5 flex min-h-52 flex-col items-center justify-center rounded-[22px] border border-dashed border-tea-900/10 bg-[#FAFAF6] text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-tea-100 text-tea-800"><Inbox className="h-5 w-5" /></span>
          <p className="mt-3 text-[12px] font-semibold text-ink">当前没有高意向线索</p>
          <p className="mt-1 text-[9px] text-tea-900/40">客服产生真实留资后，这里会自动出现脱敏摘要。</p>
        </div>
      ) : (
        <div className="mt-5 space-y-2.5">
          {opportunities.slice(0, 3).map((item, index) => (
            <div key={item.id} className="group grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-[20px] border border-tea-900/[0.06] bg-[#FDFDFB] p-3.5 transition hover:border-tea-800/15 hover:bg-white hover:shadow-md sm:grid-cols-[auto_1.25fr_.9fr_auto_auto] sm:gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-[15px] bg-tea-900 font-display text-[11px] font-bold tracking-wider text-[#E8E1C8]">{item.initials}</div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="truncate text-[12px] font-bold text-ink sm:text-[13px]">{item.company}</h3>
                  {index === 0 && <Badge className="hidden bg-[#F7E8D7] text-[#A85D30] sm:inline-flex">优先</Badge>}
                </div>
                <p className="mt-1 truncate text-[9px] text-tea-900/42">{item.contact}</p>
              </div>
              <div className="hidden min-w-0 sm:block">
                <p className="truncate text-[10px] font-medium text-ink/75">{item.need}</p>
                <p className="mt-1 text-[9px] text-tea-900/36">{item.days}</p>
              </div>
              <div className="hidden text-right sm:block">
                <p className="text-[11px] font-bold text-tea-900">{item.amount}</p>
                <div className="mt-1 flex items-center justify-end gap-1 text-[9px] font-semibold text-[#B36937]"><Flame className="h-3 w-3 fill-current" /> 意向 {item.heat}%</div>
              </div>
              <Badge className="whitespace-nowrap bg-tea-100 text-tea-800">{item.stage}</Badge>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
