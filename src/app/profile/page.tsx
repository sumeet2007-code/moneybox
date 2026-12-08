"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { User, Save, RotateCcw, LogOut } from "lucide-react";
import { useMoneybox } from "@/lib/store";
import { formatINR } from "@/lib/roundup";

export default function ProfilePage() {
  const router = useRouter();
  const { user, metrics, updateProfile, resetDemoData, logout } = useMoneybox();

  const [fullName, setFullName] = useState(user.fullName);
  const [monthlyIncomeRange, setMonthlyIncomeRange] = useState(
    user.monthlyIncomeRange || "Prefer not to say"
  );
  const [primaryGoalName, setPrimaryGoalName] = useState(user.primaryGoalName);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      fullName: fullName.trim(),
      monthlyIncomeRange,
      primaryGoalName: primaryGoalName.trim(),
    });
  };

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#F5C431]">
            <User className="h-3.5 w-3.5" /> Account Details
          </span>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Your Profile</h1>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/20"
        >
          <LogOut className="h-3.5 w-3.5" /> Log Out
        </button>
      </div>

      <div className="mb-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-lg font-bold text-white">{user.fullName}</div>
          <div className="text-xs text-[#A0A0A0]">{user.email}</div>
        </div>
        <div className="rounded-xl border border-[#292929] bg-[#080808] px-4 py-2.5 text-right">
          <div className="text-[11px] text-[#A0A0A0]">Virtual Moneybox Total</div>
          <div className="text-lg font-extrabold text-[#F5C431]">{formatINR(metrics.totalSaved)}</div>
        </div>
      </div>

      <form onSubmit={handleSave} className="mb-card p-6 space-y-4">
        <h2 className="text-base font-bold text-white">Edit Account Information</h2>
        <div>
          <label className="text-xs text-[#A0A0A0]">Full Name</label>
          <input
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
          />
        </div>

        <div>
          <label className="text-xs text-[#A0A0A0]">Monthly Income Range</label>
          <select
            value={monthlyIncomeRange}
            onChange={(e) => setMonthlyIncomeRange(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
          >
            <option value="Prefer not to say">Prefer not to say</option>
            <option value="Under ₹30,000">Under ₹30,000</option>
            <option value="₹30,000 – ₹60,000">₹30,000 – ₹60,000</option>
            <option value="₹60,000 – ₹1,00,000">₹60,000 – ₹1,00,000</option>
            <option value="₹1,00,000+">₹1,00,000+</option>
          </select>
        </div>

        <div>
          <label className="text-xs text-[#A0A0A0]">Primary Goal Label</label>
          <input
            value={primaryGoalName}
            onChange={(e) => setPrimaryGoalName(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#F5C431] px-5 py-2.5 text-xs font-bold text-[#080808] hover:bg-[#e5b525]"
          >
            <Save className="h-4 w-4" /> Save Profile
          </button>

          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#292929] px-4 py-2.5 text-xs text-[#A0A0A0] hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Restore Demo Seed Data
          </button>
        </div>
      </form>
    </div>
  );
}
