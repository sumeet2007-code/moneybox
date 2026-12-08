"use client";

import React, { useState } from "react";
import { Settings, PauseCircle, PlayCircle, Save } from "lucide-react";
import { useMoneybox } from "@/lib/store";
import { RoundUpIncrement } from "@/types";
import { calculateRoundUp, formatINR } from "@/lib/roundup";

const INCREMENTS: RoundUpIncrement[] = [10, 20, 50, 100];

export default function SettingsPage() {
  const { settings, updateSettings } = useMoneybox();

  const [increment, setIncrement] = useState<RoundUpIncrement>(settings.incrementRupees);
  const [isPaused, setIsPaused] = useState<boolean>(settings.isPaused);
  const [dailyLimit, setDailyLimit] = useState<string>(
    settings.dailyLimit ? String(settings.dailyLimit) : ""
  );
  const [monthlyLimit, setMonthlyLimit] = useState<string>(
    settings.monthlyLimit ? String(settings.monthlyLimit) : ""
  );

  const preview180 = calculateRoundUp(180, {
    incrementRupees: increment,
    isPaused,
    dailyLimit: null,
    monthlyLimit: null,
  });
  const preview470 = calculateRoundUp(470, {
    incrementRupees: increment,
    isPaused,
    dailyLimit: null,
    monthlyLimit: null,
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      incrementRupees: increment,
      isPaused,
      dailyLimit: dailyLimit.trim() && Number(dailyLimit) > 0 ? Number(dailyLimit) : null,
      monthlyLimit: monthlyLimit.trim() && Number(monthlyLimit) > 0 ? Number(monthlyLimit) : null,
    });
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#F5C431]">
          <Settings className="h-3.5 w-3.5" /> Round-Up Engine Preferences
        </span>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Settings</h1>
      </div>

      <form onSubmit={handleSave} className="mb-card p-6 space-y-6">
        <div className="flex items-center justify-between rounded-xl border border-[#292929] bg-[#080808] p-4">
          <div>
            <div className="text-sm font-bold text-white">Automatic Round-Up Savings</div>
            <p className="text-xs text-[#A0A0A0]">
              Pause anytime without losing existing transactions or goals.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsPaused(!isPaused)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              isPaused
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                : "bg-emerald-500/15 text-emerald-300 border border-emerald-500/40"
            }`}
          >
            {isPaused ? (
              <>
                <PlayCircle className="h-4 w-4" /> Paused (Click to Resume)
              </>
            ) : (
              <>
                <PauseCircle className="h-4 w-4" /> Active (Click to Pause)
              </>
            )}
          </button>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#A0A0A0]">
            Round-Up Increment
          </label>
          <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {INCREMENTS.map((inc) => (
              <button
                key={inc}
                type="button"
                onClick={() => setIncrement(inc)}
                className={`rounded-2xl border py-3 text-sm font-bold transition ${
                  increment === inc
                    ? "border-[#F5C431] bg-[#F5C431] text-[#080808]"
                    : "border-[#292929] bg-[#080808] text-white hover:border-[#F5C431]/60"
                }`}
              >
                Next ₹{inc}
              </button>
            ))}
          </div>

          <div className="mt-3 grid gap-2 sm:grid-cols-2 text-xs">
            <div className="rounded-xl border border-[#292929] bg-[#080808] px-3.5 py-2.5 text-[#A0A0A0]">
              ₹180 Coffee → <strong className="text-white">{formatINR(preview180.roundedAmount)}</strong>{" "}
              (<strong className="text-[#F5C431]">+{formatINR(preview180.savingsAmount)}</strong>)
            </div>
            <div className="rounded-xl border border-[#292929] bg-[#080808] px-3.5 py-2.5 text-[#A0A0A0]">
              ₹470 Food → <strong className="text-white">{formatINR(preview470.roundedAmount)}</strong>{" "}
              (<strong className="text-[#F5C431]">+{formatINR(preview470.savingsAmount)}</strong>)
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs text-[#A0A0A0]">Maximum Daily Savings Limit (₹, optional)</label>
            <input
              type="number"
              min={0}
              value={dailyLimit}
              onChange={(e) => setDailyLimit(e.target.value)}
              placeholder="Unlimited"
              className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs text-[#A0A0A0]">Maximum Monthly Savings Limit (₹, optional)</label>
            <input
              type="number"
              min={0}
              value={monthlyLimit}
              onChange={(e) => setMonthlyLimit(e.target.value)}
              placeholder="Unlimited"
              className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-[#F5C431] px-6 py-3 text-sm font-bold text-[#080808] hover:bg-[#e5b525]"
        >
          <Save className="h-4 w-4" /> Save Round-Up Settings
        </button>
      </form>
    </div>
  );
}
