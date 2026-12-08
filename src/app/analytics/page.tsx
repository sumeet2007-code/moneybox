"use client";

import React, { useMemo, useState } from "react";
import { BarChart3, Sparkles, TrendingUp, PieChart } from "lucide-react";
import { useMoneybox } from "@/lib/store";
import {
  buildCategoryBreakdown,
  buildCumulativeGrowthSeries,
  buildDailySeries,
  buildMonthlySeries,
  buildWeeklySeries,
  generateRealInsights,
  SeriesPoint,
} from "@/lib/analytics";
import { formatINR } from "@/lib/roundup";

function InteractiveBarChart({
  title,
  data,
  metricKey,
  color = "#F5C431",
}: {
  title: string;
  data: SeriesPoint[];
  metricKey: "saved" | "spent";
  color?: string;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const maxVal = Math.max(1, ...data.map((d) => d[metricKey]));

  return (
    <div className="mb-card p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-white">{title}</h2>
        {hoveredIdx !== null && data[hoveredIdx] ? (
          <span className="text-xs font-semibold text-[#F5C431]">
            {data[hoveredIdx].label}: {formatINR(data[hoveredIdx][metricKey])}
          </span>
        ) : (
          <span className="text-[11px] text-[#A0A0A0]">Hover bars to inspect</span>
        )}
      </div>

      {data.length === 0 ? (
        <p className="py-8 text-center text-xs text-[#A0A0A0]">No transaction data available yet.</p>
      ) : (
        <div className="flex h-44 items-end gap-2 pt-4">
          {data.map((pt, idx) => {
            const pct = Math.max(6, Math.round((pt[metricKey] / maxVal) * 100));
            return (
              <div
                key={pt.label}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="flex flex-1 flex-col items-center justify-end gap-1.5 h-full cursor-pointer"
              >
                <span className="text-[10px] font-medium text-[#A0A0A0]">
                  {pt[metricKey] > 0 ? `₹${Math.round(pt[metricKey])}` : ""}
                </span>
                <div
                  className="w-full max-w-[36px] rounded-t-lg transition-all duration-300"
                  style={{
                    height: `${pct}%`,
                    backgroundColor: hoveredIdx === idx ? "#ffffff" : color,
                  }}
                />
                <span className="text-[10px] text-[#A0A0A0] truncate max-w-full">{pt.label}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function AnalyticsPage() {
  const { transactions } = useMoneybox();

  const daily = useMemo(() => buildDailySeries(transactions, 10), [transactions]);
  const weekly = useMemo(() => buildWeeklySeries(transactions), [transactions]);
  const monthly = useMemo(() => buildMonthlySeries(transactions), [transactions]);
  const growth = useMemo(() => buildCumulativeGrowthSeries(transactions), [transactions]);
  const categories = useMemo(() => buildCategoryBreakdown(transactions), [transactions]);
  const insights = useMemo(() => generateRealInsights(transactions), [transactions]);

  const maxCatSpent = Math.max(1, ...categories.map((c) => c.spent));
  const maxGrowth = Math.max(1, ...growth.map((g) => g.saved));

  // SVG polyline points for cumulative savings growth
  const polyPoints = useMemo(() => {
    if (growth.length === 0) return "";
    if (growth.length === 1) return `150,20`;
    return growth
      .map((pt, idx) => {
        const x = Math.round((idx / (growth.length - 1)) * 280 + 10);
        const y = Math.round(110 - (pt.saved / maxGrowth) * 90);
        return `${x},${y}`;
      })
      .join(" ");
  }, [growth, maxGrowth]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#F5C431]">
          <BarChart3 className="h-3.5 w-3.5" /> Financial Analytics
        </span>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
          Spending &amp; Round-Up Insights
        </h1>
        <p className="mt-1 text-sm text-[#A0A0A0]">
          Every chart and insight below is computed strictly from your stored INR transactions.
        </p>
      </div>

      {/* Real Data Insights */}
      <div className="mb-card p-6 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-[#F5C431]">
          <Sparkles className="h-4 w-4" /> Real-Time Savings Insights
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {insights.map((line) => (
            <div
              key={line}
              className="rounded-xl border border-[#292929] bg-[#080808] px-4 py-3 text-sm text-white"
            >
              {line}
            </div>
          ))}
        </div>
      </div>

      {/* Savings Charts: Daily, Weekly, Monthly + Total Spending */}
      <div className="grid gap-6 lg:grid-cols-2">
        <InteractiveBarChart title="Daily Savings (₹)" data={daily} metricKey="saved" />
        <InteractiveBarChart title="Weekly Savings (₹)" data={weekly} metricKey="saved" />
        <InteractiveBarChart title="Monthly Savings (₹)" data={monthly} metricKey="saved" />
        <InteractiveBarChart
          title="Total Spending by Day (₹)"
          data={daily}
          metricKey="spent"
          color="#525252"
        />
      </div>

      {/* Cumulative Growth Curve + Category Breakdown */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="mb-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold text-white">
              <TrendingUp className="h-4 w-4 text-[#F5C431]" /> Savings Growth Over Time
            </h2>
            <span className="text-xs font-semibold text-[#F5C431]">
              Peak: {formatINR(growth[growth.length - 1]?.saved || 0)}
            </span>
          </div>

          {growth.length === 0 ? (
            <p className="py-8 text-center text-xs text-[#A0A0A0]">Add transactions to plot curve.</p>
          ) : (
            <svg viewBox="0 0 300 125" className="w-full h-44 overflow-visible">
              <line x1="10" y1="110" x2="290" y2="110" stroke="#292929" strokeWidth="1" />
              <polyline
                fill="none"
                stroke="#F5C431"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polyPoints}
              />
              {growth.map((pt, idx) => {
                const x =
                  growth.length === 1
                    ? 150
                    : Math.round((idx / (growth.length - 1)) * 280 + 10);
                const y = Math.round(110 - (pt.saved / maxGrowth) * 90);
                return (
                  <g key={pt.label}>
                    <circle cx={x} cy={y} r="4" fill="#F5C431" stroke="#080808" strokeWidth="2" />
                    <text
                      x={x}
                      y="123"
                      textAnchor="middle"
                      fill="#A0A0A0"
                      fontSize="8"
                    >
                      {pt.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}
        </div>

        <div className="mb-card p-6 space-y-4">
          <h2 className="flex items-center gap-2 text-sm font-bold text-white">
            <PieChart className="h-4 w-4 text-[#F5C431]" /> Category-Wise Spending &amp; Round-Ups
          </h2>
          {categories.length === 0 ? (
            <p className="py-8 text-center text-xs text-[#A0A0A0]">No category activity yet.</p>
          ) : (
            <div className="space-y-3">
              {categories.map((cat) => {
                const pct = Math.max(5, Math.round((cat.spent / maxCatSpent) * 100));
                return (
                  <div key={cat.category} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-white">
                        {cat.category} ({cat.count})
                      </span>
                      <span className="text-[#A0A0A0]">
                        Spent {formatINR(cat.spent)} •{" "}
                        <strong className="text-[#F5C431]">Saved {formatINR(cat.saved)}</strong>
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#292929]">
                      <div
                        className="h-full rounded-full bg-[#F5C431]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
