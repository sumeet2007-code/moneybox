"use client";

import React from "react";
import Link from "next/link";
import { PiggyBank, Calendar, TrendingUp, CheckCircle2, Plus } from "lucide-react";
import { useMoneybox } from "@/lib/store";
import { formatINR } from "@/lib/roundup";
import { DigitalMoneybox } from "@/components/DigitalMoneybox";

export default function MoneyboxPage() {
  const { transactions, metrics, goals, settings, lastSavedDelta } = useMoneybox();

  const primaryGoal = goals[0];
  const savedTransactions = transactions.filter((t) => t.savingsAmount > 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#F5C431]">
            <PiggyBank className="h-3.5 w-3.5" /> Digital Moneybox Vault
          </span>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Your Automatic Savings</h1>
        </div>

        <Link
          href="/transactions/new"
          className="inline-flex items-center gap-2 rounded-xl bg-[#F5C431] px-4 py-2.5 text-xs font-bold text-[#080808] hover:bg-[#e5b525]"
        >
          <Plus className="h-4 w-4" /> Add Purchase
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <DigitalMoneybox
            totalSaved={metrics.totalSaved}
            targetAmount={primaryGoal?.targetAmount || 5000}
            goalName={primaryGoal?.goalName || "Accumulated Vault"}
            isPaused={settings.isPaused}
            deltaSaved={lastSavedDelta}
          />
        </div>

        <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
          <div className="mb-card p-6">
            <div className="flex items-center justify-between text-[#A0A0A0]">
              <span className="text-xs">Total Accumulated Savings</span>
              <TrendingUp className="h-4 w-4 text-[#F5C431]" />
            </div>
            <div className="mt-2 text-3xl font-extrabold text-[#F5C431]">
              {formatINR(metrics.totalSaved)}
            </div>
          </div>

          <div className="mb-card p-6">
            <div className="flex items-center justify-between text-[#A0A0A0]">
              <span className="text-xs">Monthly Savings</span>
              <Calendar className="h-4 w-4 text-[#F5C431]" />
            </div>
            <div className="mt-2 text-3xl font-extrabold text-white">
              {formatINR(metrics.monthSaved)}
            </div>
          </div>

          <div className="mb-card p-6">
            <div className="flex items-center justify-between text-[#A0A0A0]">
              <span className="text-xs">Daily Savings (Today)</span>
              <Calendar className="h-4 w-4 text-[#F5C431]" />
            </div>
            <div className="mt-2 text-3xl font-extrabold text-white">
              {formatINR(metrics.todaySaved)}
            </div>
          </div>

          <div className="mb-card p-6">
            <div className="flex items-center justify-between text-[#A0A0A0]">
              <span className="text-xs">Successful Round-Ups</span>
              <CheckCircle2 className="h-4 w-4 text-[#F5C431]" />
            </div>
            <div className="mt-2 text-3xl font-extrabold text-white">
              {metrics.successfulSavingsCount}
            </div>
          </div>
        </div>
      </div>

      {/* Savings History Table */}
      <div className="mb-card p-6 space-y-4 overflow-x-auto">
        <h2 className="text-base font-bold text-white">Savings History Ledger</h2>
        {savedTransactions.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#A0A0A0]">
            No round-up deposits recorded yet.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#292929] text-xs uppercase tracking-wider text-[#A0A0A0]">
                <th className="pb-3 pr-4">Date</th>
                <th className="pb-3 pr-4">Transaction</th>
                <th className="pb-3 pr-4">Purchase Amount</th>
                <th className="pb-3 text-right">Amount Saved</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#292929]">
              {savedTransactions.map((tx) => (
                <tr key={tx.id}>
                  <td className="py-3 pr-4 text-xs text-[#A0A0A0] whitespace-nowrap">
                    {tx.transactionDate}
                  </td>
                  <td className="py-3 pr-4 font-medium text-white">
                    {tx.name}{" "}
                    <span className="ml-1 text-xs text-[#A0A0A0]">({tx.category})</span>
                  </td>
                  <td className="py-3 pr-4 text-white">{formatINR(tx.originalAmount)}</td>
                  <td className="py-3 text-right font-bold text-[#F5C431]">
                    +{formatINR(tx.savingsAmount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
