"use client";

import { motion } from "framer-motion";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface CostEntry {
  name: string;
  value: number;
  color: string;
}

interface CostBreakdownChartProps {
  data: CostEntry[];
  title: string;
  subtitle?: string;
  index?: number;
}

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    payload: CostEntry;
  }>;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const entry = payload[0];

  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 py-3 shadow-xl">
      <p className="mb-1 text-xs font-medium text-[var(--muted-foreground)]">
        {entry.name}
      </p>
      <p className="text-sm font-semibold text-[var(--foreground)]">
        ${entry.value.toLocaleString("en-US", { minimumFractionDigits: 2 })}
      </p>
    </div>
  );
}

function CustomLegend({
  payload,
}: {
  payload?: Array<{
    value: string;
    color: string;
    payload: { value: number };
  }>;
}) {
  if (!payload) return null;
  const total = payload.reduce((sum, entry) => sum + entry.payload.value, 0);

  return (
    <div className="flex flex-col gap-3 pl-4">
      {payload.map((entry, i) => {
        const pct = ((entry.payload.value / total) * 100).toFixed(0);
        return (
          <div key={i} className="flex items-center gap-3">
            <span
              className="h-3 w-3 shrink-0 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <div className="flex flex-1 items-center justify-between gap-4">
              <span className="text-xs text-[var(--muted-foreground)]">
                {entry.value}
              </span>
              <span className="text-xs font-semibold text-[var(--foreground)]">
                {pct}%
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function CostBreakdownChart({
  data,
  title,
  subtitle,
  index = 0,
}: CostBreakdownChartProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm"
    >
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-[var(--foreground)]">
          {title}
        </h3>
        {subtitle && (
          <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
            {subtitle}
          </p>
        )}
      </div>

      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="40%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={3}
              dataKey="value"
              stroke="none"
            >
              {data.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              layout="vertical"
              align="right"
              verticalAlign="middle"
              content={<CustomLegend />}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
