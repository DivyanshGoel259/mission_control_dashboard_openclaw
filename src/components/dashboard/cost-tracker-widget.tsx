"use client";

import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { DollarSign, TrendingUp, TrendingDown, Loader2 } from "lucide-react";
import { useAnalytics } from "@/hooks/use-agents";

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 shadow-lg">
      <p className="text-[10px] text-[var(--muted-foreground)]">{label}</p>
      <p className="text-sm font-bold text-[var(--foreground)]">${payload[0].value.toFixed(2)}</p>
    </div>
  );
}

export function CostTrackerWidget() {
  const { data, isLoading } = useAnalytics();
  const weeklyData: { day: string; cost: number }[] = data?.weeklyCost || [
    { day: "Mon", cost: 0 }, { day: "Tue", cost: 0 }, { day: "Wed", cost: 0 },
    { day: "Thu", cost: 0 }, { day: "Fri", cost: 0 }, { day: "Sat", cost: 0 }, { day: "Sun", cost: 0 },
  ];
  const totalSpend = weeklyData.reduce((acc, d) => acc + d.cost, 0);
  const avgDaily = totalSpend / (weeklyData.length || 1);
  const last = weeklyData[weeklyData.length - 1]?.cost ?? 0;
  const first = weeklyData[0]?.cost ?? 0;
  const trend = first > 0 ? ((last - first) / first) * 100 : 0;
  const TrendIcon = trend >= 0 ? TrendingUp : TrendingDown;
  const trendColor = trend >= 0 ? "text-emerald-400" : "text-red-400";

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm h-full">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <DollarSign className="h-4 w-4 text-[var(--muted-foreground)]" />
          <h3 className="text-sm font-semibold text-[var(--foreground)]">Cost Tracker</h3>
        </div>
        {!isLoading && (
          <div className={`flex items-center gap-1 text-xs font-medium ${trendColor}`}>
            <TrendIcon className="h-3.5 w-3.5" />
            <span>{Math.abs(trend).toFixed(1)}%</span>
          </div>
        )}
      </div>
      {isLoading ? (
        <div className="flex items-center justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-violet-400" /></div>
      ) : (
        <>
          <div className="mb-4 flex items-end gap-4">
            <div>
              <p className="text-2xl font-bold text-[var(--foreground)]">${totalSpend.toFixed(2)}</p>
              <p className="text-xs text-[var(--muted-foreground)]">7-day total</p>
            </div>
            <div className="pb-1">
              <p className="text-sm font-semibold text-[var(--foreground)]">${avgDaily.toFixed(2)}/day</p>
              <p className="text-xs text-[var(--muted-foreground)]">avg</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={80}>
            <AreaChart data={weeklyData} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="costGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7c3aed" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#7c3aed" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="cost" stroke="#7c3aed" strokeWidth={2} fill="url(#costGrad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
          {totalSpend === 0 && (
            <p className="mt-2 text-center text-[10px] text-[var(--muted-foreground)]">No cost data yet — will populate as agents run</p>
          )}
        </>
      )}
    </div>
  );
}