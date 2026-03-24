"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  icon: LucideIcon;
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  trend: number; // percentage, positive = up, negative = down
  trendLabel?: string;
  trendIsGood?: boolean; // override: true = green, false = red (e.g. cost down = good)
  index?: number;
}

export function MetricCard({
  icon: Icon,
  label,
  value,
  prefix = "",
  suffix = "",
  decimals = 0,
  trend,
  trendLabel = "vs last period",
  trendIsGood,
  index = 0,
}: MetricCardProps) {
  const [displayValue, setDisplayValue] = useState(0);
  const isPositiveTrend = trend >= 0;
  const isGood = trendIsGood !== undefined ? trendIsGood : isPositiveTrend;

  useEffect(() => {
    const duration = 1000;
    const steps = 40;
    const stepDuration = duration / steps;
    let current = 0;

    const timer = setInterval(() => {
      current += 1;
      const progress = Math.min(current / steps, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(eased * value);

      if (current >= steps) {
        clearInterval(timer);
        setDisplayValue(value);
      }
    }, stepDuration);

    return () => clearInterval(timer);
  }, [value]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.08 }}
      className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm"
    >
      <div className="flex items-center justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/10">
          <Icon className="h-5 w-5 text-violet-400" />
        </div>
        <div
          className={cn(
            "flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
            isGood
              ? "bg-emerald-500/10 text-emerald-400"
              : "bg-red-500/10 text-red-400"
          )}
        >
          {isPositiveTrend ? (
            <TrendingUp className="h-3 w-3" />
          ) : (
            <TrendingDown className="h-3 w-3" />
          )}
          <span>
            {isPositiveTrend ? "+" : ""}
            {trend.toFixed(1)}%
          </span>
        </div>
      </div>

      <div className="mt-4">
        <p className="text-2xl font-bold text-[var(--foreground)]">
          {prefix}
          {displayValue.toFixed(decimals)}
          {suffix}
        </p>
        <p className="mt-1 text-xs text-[var(--muted-foreground)]">{label}</p>
      </div>

      <p className="mt-2 text-[10px] text-[var(--muted-foreground)]">
        {trendLabel}
      </p>
    </motion.div>
  );
}
