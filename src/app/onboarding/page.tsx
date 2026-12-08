"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Sliders, Sparkles } from "lucide-react";
import { useMoneybox } from "@/lib/store";
import { RoundUpIncrement } from "@/types";
import { calculateRoundUp, formatINR } from "@/lib/roundup";

const INCREMENTS: RoundUpIncrement[] = [10, 20, 50, 100];

export default function OnboardingPage() {
  const router = useRouter();
  const { user, settings, updateSettings, updateProfile, goals, updateGoal } = useMoneybox();

  const [increment, setIncrement] = useState<RoundUpIncrement>(settings.incrementRupees);
  const [dailyLimit, setDailyLimit] = useState<string>(
    settings.dailyLimit ? String(settings.dailyLimit) : "500"
  );
  const [monthlyLimit, setMonthlyLimit] = useState<string>(
    settings.monthlyLimit ? String(settings.monthlyLimit) : "5000"
  );
  const [goalTarget, setGoalTarget] = useState<number>(goals[0]?.targetAmount || 10000);

  const sample = calculateRoundUp(180, {
    incrementRupees: increment,
    isPaused: false,
    dailyLimit: null,
    monthlyLimit: null,
  });

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      incrementRupees: increment,
      isPaused: false,
      dailyLimit: dailyLimit.trim() ? Number(dailyLimit) : null,
      monthlyLimit: monthlyLimit.trim() ? Number(monthlyLimit) : null,
    });
    if (goals[0]) {
      updateGoal(goals[0].id, { targetAmount: Math.max(100, goalTarget) });
    }
    updateProfile({ onboarded: true });
    router.push("/dashboard");
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="mb-card p-6 sm:p-8 space-y-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5C431]/30 bg-[#F5C431]/10 px-3 py-1 text-xs font-semibold text-[#F5C431]">
            <Sliders className="h-3.5 w-3.5" /> Step 2 of 2 • Round-Up Preferences
          </span>
          <h1 className="mt-3 text-2xl font-bold text-white">
            Hi {user.fullName}, configure your Moneybox rules
          </h1>
          <p className="mt-1 text-sm text-[#A0A0A0]">
            Choose how aggressively you want every transaction rounded up into simulated savings.
          </p>
        </div>

        <form onSubmit={handleFinish} className="space-y-6">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#A0A0A0]">
              Round Up Purchases To The Next
            </label>
            <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {INCREMENTS.map((inc) => (
                <button
                  key={inc}
                  type="button"
                  onClick={() => setIncrement(inc)}
                  className={`rounded-2xl border py-3.5 text-center transition ${
                    increment === inc
                      ? "border-[#F5C431] bg-[#F5C431] text-[#080808] font-extrabold"
                      : "border-[#292929] bg-[#080808] text-white hover:border-[#F5C431]/60"
                  }`}
                >
                  ₹{inc}
                </button>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#292929] bg-[#080808] px-3.5 py-2.5 text-xs text-[#A0A0A0]">
              <Sparkles className="h-4 w-4 text-[#F5C431] shrink-0" />
              Example: A ₹180 coffee purchase rounds up to{" "}
              <strong className="text-white">{formatINR(sample.roundedAmount)}</strong>, adding{" "}
              <strong className="text-[#F5C431]">{formatINR(sample.savingsAmount)}</strong> to your Moneybox.
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs text-[#A0A0A0]">Optional Daily Cap (₹)</label>
              <input
                type="number"
                min={0}
                value={dailyLimit}
                onChange={(e) => setDailyLimit(e.target.value)}
                placeholder="No limit"
                className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs text-[#A0A0A0]">Optional Monthly Cap (₹)</label>
              <input
                type="number"
                min={0}
                value={monthlyLimit}
                onChange={(e) => setMonthlyLimit(e.target.value)}
                placeholder="No limit"
                className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
              />
            </div>
          </div>

          {goals[0] && (
            <div>
              <label className="text-xs text-[#A0A0A0]">
                Target Amount for &ldquo;{goals[0].goalName}&rdquo; (₹)
              </label>
              <input
                type="number"
                min={100}
                required
                value={goalTarget}
                onChange={(e) => setGoalTarget(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
              />
            </div>
          )}

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5C431] px-5 py-3.5 text-sm font-bold text-[#080808] hover:bg-[#e5b525]"
          >
            Finish Onboarding &amp; Open Dashboard
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
