"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { TrendingUp } from "lucide-react";
import type { RevenuePoint } from "@/lib/dashboard-types";
import { Card } from "@/components/ui/card";

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; color: string; name: string }>; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-tea-900/10 bg-white/95 px-3 py-2 text-[10px] shadow-xl backdrop-blur">
      <p className="mb-1 font-semibold text-ink">{label}</p>
      {payload.map((item) => <p key={item.name} style={{ color: item.color }}>{item.name === "inquiry" ? "咨询" : "留资"}：{item.value}</p>)}
    </div>
  );
}

interface GrowthChartProps {
  data: RevenuePoint[];
  headline: string;
  primary: string;
  secondary: string;
}

export function GrowthChart({ data, headline, primary, secondary }: GrowthChartProps) {
  const hasActivity = data.some((item) => item.inquiry > 0 || item.deal > 0);
  return (
    <Card className="h-full overflow-hidden p-5 sm:p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[10px] font-bold tracking-[0.16em] text-tea-800/50">CUSTOMER MOMENTUM</p>
          <h2 className="mt-1 font-display text-[21px] font-bold text-ink">{headline}</h2>
        </div>
        <span className="rounded-full border border-tea-900/[0.08] bg-[#FAFAF7] px-3 py-1.5 text-[9px] font-medium text-tea-900/55">近 7 天</span>
      </div>

      <div className="mt-5 flex items-end gap-4">
        <div>
          <p className="text-[10px] text-tea-900/45">客服员工承接结果</p>
          <div className="mt-1 flex items-baseline gap-2">
            <strong className="font-display text-[25px] font-bold text-tea-950">{primary}</strong>
          </div>
        </div>
        <div className="mb-1 ml-auto text-right">
          <p className="text-[9px] text-tea-900/35">老板需关注</p>
          <p className="mt-1 flex items-center justify-end text-[12px] font-bold text-[#A77933]">{secondary} <TrendingUp className="ml-1 h-3 w-3" /></p>
        </div>
      </div>

      <div className="mt-1 h-[155px] w-full">
        {hasActivity ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 18, right: 2, left: 2, bottom: 0 }}>
              <defs>
                <linearGradient id="inquiryFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#245C4F" stopOpacity={0.26} /><stop offset="100%" stopColor="#245C4F" stopOpacity={0} /></linearGradient>
                <linearGradient id="dealFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#C59A52" stopOpacity={0.18} /><stop offset="100%" stopColor="#C59A52" stopOpacity={0} /></linearGradient>
              </defs>
              <CartesianGrid stroke="#173F35" strokeOpacity={0.06} vertical={false} />
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "#718079", fontSize: 9 }} dy={8} />
              <Tooltip content={<ChartTooltip />} cursor={{ stroke: "#173F35", strokeOpacity: 0.12 }} />
              <Area name="inquiry" type="monotone" dataKey="inquiry" stroke="#245C4F" strokeWidth={2.3} fill="url(#inquiryFill)" activeDot={{ r: 4, fill: "#245C4F", stroke: "#fff", strokeWidth: 2 }} />
              <Area name="deal" type="monotone" dataKey="deal" stroke="#C59A52" strokeWidth={1.7} fill="url(#dealFill)" activeDot={{ r: 3, fill: "#C59A52", stroke: "#fff", strokeWidth: 2 }} />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center text-[10px] text-tea-900/35">等待产生第一条真实咨询记录</div>
        )}
      </div>
      <div className="mt-2 flex justify-center gap-5 text-[9px] text-tea-900/45">
        <span className="flex items-center gap-1.5"><i className="h-1.5 w-4 rounded-full bg-tea-800" />客户咨询</span>
        <span className="flex items-center gap-1.5"><i className="h-1.5 w-4 rounded-full bg-gold" />有效留资</span>
      </div>
    </Card>
  );
}
