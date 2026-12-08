"use client";

import React from "react";
import Link from "next/link";
import {
  Plus,
  TrendingUp,
  Wallet,
  ReceiptIndianRupee,
  Calendar,
  Target,
  ArrowRight,
  PauseCircle,
  PlayCircle,
} from "lucide-react";
import { useMoneybox } from "@/lib/store";
import { formatINR } from "@/lib/roundup";
import { estimateGoalCompletionDate } from "@/lib/analytics";
import { DigitalMoneybox } from "@/components/DigitalMoneybox";

export default function DashboardPage() {
  const {
    user,
    transactions,
    metrics,
    goals,
    settings,
    lastSavedDelta,
    updateSettings,
  } = useMoneybox();

  const primaryGoal = goals[0];
  const primaryGoalEst = primaryGoal
    ? estimateGoalCompletionDate(primaryGoal, metrics.totalSaved, transactions)
    : null;

  const monthlyBudgetTarget = settings.monthlyLimit || 2000;
  const monthProgressPct = Math.min(
    100,
    Math.round((metrics.monthSaved / Math.max(1, monthlyBudgetTarget)) * 100)
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      {/* Greeting Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Hello, {user.fullName}
          </h1>
          <p className="mt-1 text-sm text-[#A0A0A0]">
            Your money is growing, one transaction at a time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => updateSettings({ isPaused: !settings.isPaused })}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
              settings.isPaused
                ? "border-amber-500/40 bg-amber-500/10 text-amber-300"
                : "border-[#292929] bg-[#151515] text-white hover:border-[#F5C431]"
            }`}
          >
            {settings.isPaused ? (
              <>
                <PlayCircle className="h-4 w-4" /> Resume Auto-Save
              </>
            ) : (
              <>
                <PauseCircle className="h-4 w-4 text-[#F5C431]" /> Auto-Save: Next ₹{settings.incrementRupees}
              </>
            )}
          </button>

          <Link
            href="/transactions/new"
            className="inline-flex items-center gap-2 rounded-xl bg-[#F5C431] px-5 py-2.5 text-xs font-bold text-[#080808] hover:bg-[#e5b525]"
          >
            <Plus className="h-4 w-4" /> Add Transaction
          </Link>
        </div>
      </div>

      {/* Main Grid: Animated Moneybox + Metrics */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <DigitalMoneybox
            totalSaved={metrics.totalSaved}
            targetAmount={primaryGoal?.targetAmount || 5000}
            goalName={primaryGoal?.goalName || "Digital Moneybox"}
            isPaused={settings.isPaused}
            deltaSaved={lastSavedDelta}
          />
        </div>

        <div className="lg:col-span-7 flex flex-col justify-between gap-5">
          {/* 4 Core KPIs */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="mb-card p-5">
              <div className="flex items-center justify-between text-[#A0A0A0]">
                <span className="text-xs">Total Money Saved</span>
                <TrendingUp className="h-4 w-4 text-[#F5C431]" />
              </div>
              <div className="mt-2 text-2xl font-extrabold text-[#F5C431]">
                {formatINR(metrics.totalSaved)}
              </div>
              <p className="mt-1 text-[11px] text-[#A0A0A0]">
                Across {metrics.successfulSavingsCount} rounded transactions
              </p>
            </div>

            <div className="mb-card p-5">
              <div className="flex items-center justify-between text-[#A0A0A0]">
                <span className="text-xs">Total Spending</span>
                <Wallet className="h-4 w-4 text-[#F5C431]" />
              </div>
              <div className="mt-2 text-2xl font-extrabold text-white">
                {formatINR(metrics.totalSpent)}
              </div>
              <p className="mt-1 text-[11px] text-[#A0A0A0]">Simulated INR ledger spend</p>
            </div>

            <div className="mb-card p-5">
              <div className="flex items-center justify-between text-[#A0A0A0]">
                <span className="text-xs">Number of Transactions</span>
                <ReceiptIndianRupee className="h-4 w-4 text-[#F5C431]" />
              </div>
              <div className="mt-2 text-2xl font-extrabold text-white">
                {metrics.transactionCount}
              </div>
              <p className="mt-1 text-[11px] text-[#A0A0A0]">Tracked automatically</p>
            </div>

            <div className="mb-card p-5">
              <div className="flex items-center justify-between text-[#A0A0A0]">
                <span className="text-xs">Savings This Month</span>
                <Calendar className="h-4 w-4 text-[#F5C431]" />
              </div>
              <div className="mt-2 text-2xl font-extrabold text-white">
                {formatINR(metrics.monthSaved)}
              </div>
              <p className="mt-1 text-[11px] text-[#A0A0A0]">
                Today: {formatINR(metrics.todaySaved)}
              </p>
            </div>
          </div>

          {/* Monthly Savings Progress + Current Goal */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="mb-card p-5 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-white">Monthly Savings Progress</span>
                <span className="font-bold text-[#F5C431]">{monthProgressPct}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#292929]">
                <div
                  className="h-full rounded-full bg-[#F5C431] transition-all duration-500"
                  style={{ width: `${monthProgressPct}%` }}
                />
              </div>
              <p className="text-[11px] text-[#A0A0A0]">
                {formatINR(metrics.monthSaved)} of {formatINR(monthlyBudgetTarget)} monthly reference
              </p>
            </div>

            <div className="mb-card p-5 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1 font-semibold text-white">
                  <Target className="h-3.5 w-3.5 text-[#F5C431]" />
                  {primaryGoal ? primaryGoal.goalName : "No Active Goal"}
                </span>
                <span className="font-bold text-[#F5C431]">
                  {primaryGoalEst ? `${primaryGoalEst.percent}%` : "0%"}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#292929]">
                <div
                  className="h-full rounded-full bg-emerald-400 transition-all duration-500"
                  style={{ width: `${primaryGoalEst?.percent || 0}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#A0A0A0]">
                <span>
                  {primaryGoalEst ? formatINR(primaryGoalEst.currentAmount) : "₹0"} /{" "}
                  {primaryGoal ? formatINR(primaryGoal.targetAmount) : "₹0"}
                </span>
                <Link href="/goals" className="text-[#F5C431] hover:underline">
                  Goals →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="mb-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white">Recent Rounded Transactions</h2>
          <Link
            href="/transactions"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#F5C431] hover:underline"
          >
            View All ({transactions.length}) <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {transactions.length === 0 ? (
          <div className="rounded-xl border border-[#292929] bg-[#080808] p-8 text-center text-sm text-[#A0A0A0]">
            No transactions yet. Click <strong>Add Transaction</strong> to log your first spend!
          </div>
        ) : (
          <div className="divide-y divide-[#292929]">
            {transactions.slice(0, 5).map((tx) => (
              <div
                key={tx.id}
                className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="text-sm font-semibold text-white">{tx.name}</div>
                  <div className="text-xs text-[#A0A0A0]">
                    {tx.category} • {tx.paymentMethod} • {tx.transactionDate}
                  </div>
                </div>
                <div className="flex items-center gap-5 text-right">
                  <div>
                    <div className="text-xs text-[#A0A0A0]">Spent</div>
                    <div className="text-sm font-medium text-white">
                      {formatINR(tx.originalAmount)} → {formatINR(tx.roundedAmount)}
                    </div>
                  </div>
                  <div className="min-w-[80px] rounded-xl bg-[#F5C431]/10 px-3 py-1.5 text-center">
                    <div className="text-[10px] uppercase text-[#A0A0A0]">Saved</div>
                    <div className="text-sm font-extrabold text-[#F5C431]">
                      +{formatINR(tx.savingsAmount)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
