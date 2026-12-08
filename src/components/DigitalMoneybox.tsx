"use client";

import React from "react";
import { Coins, Sparkles, PauseCircle } from "lucide-react";
import { formatINR } from "@/lib/roundup";

interface DigitalMoneyboxProps {
  totalSaved: number;
  targetAmount: number;
  goalName?: string;
  isPaused?: boolean;
  deltaSaved?: number | null;
  compact?: boolean;
}

export function DigitalMoneybox({
  totalSaved,
  targetAmount,
  goalName = "Moneybox Vault",
  isPaused = false,
  deltaSaved = null,
  compact = false,
}: DigitalMoneyboxProps) {
  const safeTarget = Math.max(100, targetAmount);
  const fillPct = Math.min(100, Math.max(8, Math.round((totalSaved / safeTarget) * 100)));

  return (
    <div className="mb-card relative overflow-hidden p-6 sm:p-8 flex flex-col items-center justify-between gap-6">
      <div className="flex w-full items-center justify-between">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5C431]/30 bg-[#F5C431]/10 px-3 py-1 text-xs font-semibold text-[#F5C431]">
          <Sparkles className="h-3.5 w-3.5" /> {goalName}
        </span>
        {isPaused ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-300">
            <PauseCircle className="h-3.5 w-3.5" /> Paused
          </span>
        ) : (
          <span className="text-xs font-medium text-emerald-400">● Auto-Saving Active</span>
        )}
      </div>

      {/* Animated Digital Vault / Jar */}
      <div className="relative flex flex-col items-center">
        {deltaSaved && deltaSaved > 0 && (
          <div className="animate-coin-pop absolute -top-6 z-20 inline-flex items-center gap-1 rounded-full bg-[#F5C431] px-3 py-1 text-xs font-bold text-[#080808] shadow-lg">
            <Coins className="h-3.5 w-3.5" /> +{formatINR(deltaSaved)}
          </div>
        )}

        {/* Vault cap */}
        <div className="h-3 w-20 rounded-t-xl border border-b-0 border-[#383838] bg-[#222222]" />

        {/* Vault Body */}
        <div
          className={`relative ${
            compact ? "h-40 w-40" : "h-52 w-52"
          } overflow-hidden rounded-3xl border-2 border-[#383838] bg-[#0B0B0B] shadow-inner`}
        >
          {/* Animated Yellow Savings Fill */}
          <div
            className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#D9A71E] to-[#F5C431] transition-all duration-700 ease-out"
            style={{ height: `${fillPct}%` }}
          >
            <div className="h-2 w-full bg-white/25" />
          </div>

          {/* Center Readout Overlay */}
          <div className="relative z-10 flex h-full flex-col items-center justify-center px-3 text-center">
            <span className="rounded-full bg-[#080808]/80 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#F5C431] backdrop-blur-sm">
              Accumulated
            </span>
            <span className="mt-2 rounded-xl bg-[#080808]/85 px-3.5 py-1.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-white backdrop-blur-sm">
              {formatINR(totalSaved)}
            </span>
            <span className="mt-1.5 rounded-full bg-[#080808]/75 px-2.5 py-0.5 text-[11px] font-medium text-[#A0A0A0]">
              {Math.min(100, Math.round((totalSaved / safeTarget) * 100))}% of {formatINR(safeTarget)}
            </span>
          </div>
        </div>
      </div>

      <p className="text-center text-xs text-[#A0A0A0]">
        Simulated virtual savings vault • Updates atomically on every logged INR spend.
      </p>
    </div>
  );
}
