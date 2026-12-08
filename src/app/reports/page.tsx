"use client";

import React, { useMemo, useState } from "react";
import { FileSpreadsheet, Download, Calendar, TrendingUp, Target } from "lucide-react";
import { useMoneybox } from "@/lib/store";
import { estimateGoalCompletionDate, getMonthKey } from "@/lib/analytics";
import { formatINR } from "@/lib/roundup";

export default function MonthlyReportsPage() {
  const { transactions, goals, metrics } = useMoneybox();

  const availableMonths = useMemo(() => {
    const set = new Set(transactions.map((t) => getMonthKey(t.transactionDate)));
    const arr = Array.from(set).sort().reverse();
    if (arr.length === 0) arr.push(new Date().toISOString().slice(0, 7));
    return arr;
  }, [transactions]);

  const [selectedMonth, setSelectedMonth] = useState<string>(availableMonths[0]);

  const monthTx = useMemo(
    () => transactions.filter((t) => getMonthKey(t.transactionDate) === selectedMonth),
    [transactions, selectedMonth]
  );

  const summary = useMemo(() => {
    let totalSpent = 0;
    let totalSaved = 0;
    const byDay = new Map<string, number>();

    for (const tx of monthTx) {
      totalSpent += tx.originalAmount;
      totalSaved += tx.savingsAmount;
      byDay.set(
        tx.transactionDate,
        Number(((byDay.get(tx.transactionDate) || 0) + tx.savingsAmount).toFixed(2))
      );
    }

    let highestDay = "—";
    let highestDaySaved = 0;
    for (const [d, amt] of byDay.entries()) {
      if (amt > highestDaySaved) {
        highestDaySaved = amt;
        highestDay = d;
      }
    }

    const avgSavings = monthTx.length > 0 ? totalSaved / monthTx.length : 0;

    return {
      totalSpent: Number(totalSpent.toFixed(2)),
      totalSaved: Number(totalSaved.toFixed(2)),
      txCount: monthTx.length,
      avgSavings: Number(avgSavings.toFixed(2)),
      highestDay,
      highestDaySaved,
    };
  }, [monthTx]);

  const primaryGoal = goals[0];
  const goalProgress = primaryGoal
    ? estimateGoalCompletionDate(primaryGoal, metrics.totalSaved, transactions)
    : null;

  const handleDownloadCsv = () => {
    const header = [
      "Month",
      "Date",
      "Transaction Name",
      "Category",
      "Payment Method",
      "Original Amount (INR)",
      "Rounded Amount (INR)",
      "Saved Amount (INR)",
    ].join(",");

    const rows = monthTx.map((t) =>
      [
        selectedMonth,
        t.transactionDate,
        `"${t.name.replace(/"/g, '""')}"`,
        t.category,
        t.paymentMethod,
        t.originalAmount,
        t.roundedAmount,
        t.savingsAmount,
      ].join(",")
    );

    const footer = `\nTOTAL,,Transactions: ${summary.txCount},,,${summary.totalSpent},,${summary.totalSaved}`;
    const csv = `${header}\n${rows.join("\n")}${footer}`;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `moneybox-report-${selectedMonth}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#F5C431]">
            <FileSpreadsheet className="h-3.5 w-3.5" /> Financial Summary
          </span>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Monthly Savings Report</h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="rounded-xl border border-[#292929] bg-[#151515] px-4 py-2.5 text-xs font-semibold text-white focus:border-[#F5C431] focus:outline-none"
          >
            {availableMonths.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleDownloadCsv}
            disabled={monthTx.length === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-[#F5C431] px-4 py-2.5 text-xs font-bold text-[#080808] hover:bg-[#e5b525] disabled:opacity-50"
          >
            <Download className="h-4 w-4" /> Download CSV Summary
          </button>
        </div>
      </div>

      {/* 6 Report Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="mb-card p-5">
          <span className="text-xs text-[#A0A0A0]">Total Spending ({selectedMonth})</span>
          <div className="mt-2 text-2xl font-extrabold text-white">
            {formatINR(summary.totalSpent)}
          </div>
        </div>
        <div className="mb-card p-5">
          <span className="text-xs text-[#A0A0A0]">Total Saved ({selectedMonth})</span>
          <div className="mt-2 text-2xl font-extrabold text-[#F5C431]">
            {formatINR(summary.totalSaved)}
          </div>
        </div>
        <div className="mb-card p-5">
          <span className="text-xs text-[#A0A0A0]">Number of Transactions</span>
          <div className="mt-2 text-2xl font-extrabold text-white">{summary.txCount}</div>
        </div>
        <div className="mb-card p-5">
          <span className="text-xs text-[#A0A0A0]">Average Savings Per Transaction</span>
          <div className="mt-2 text-2xl font-extrabold text-white">
            {formatINR(summary.avgSavings)}
          </div>
        </div>
        <div className="mb-card p-5">
          <div className="flex items-center justify-between text-xs text-[#A0A0A0]">
            <span>Highest Savings Day</span>
            <Calendar className="h-3.5 w-3.5 text-[#F5C431]" />
          </div>
          <div className="mt-2 text-lg font-bold text-white">
            {summary.highestDay} ({formatINR(summary.highestDaySaved)})
          </div>
        </div>
        <div className="mb-card p-5">
          <div className="flex items-center justify-between text-xs text-[#A0A0A0]">
            <span>Primary Goal Progress</span>
            <Target className="h-3.5 w-3.5 text-[#F5C431]" />
          </div>
          <div className="mt-2 text-lg font-bold text-white">
            {primaryGoal ? `${primaryGoal.goalName}: ${goalProgress?.percent}%` : "No active goal"}
          </div>
        </div>
      </div>

      {/* Visual Breakdown Table */}
      <div className="mb-card p-6 space-y-4 overflow-x-auto">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-bold text-white">
            <TrendingUp className="h-4 w-4 text-[#F5C431]" /> Transactions Included ({monthTx.length})
          </h2>
        </div>
        {monthTx.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#A0A0A0]">
            No transactions recorded in {selectedMonth}.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#292929] text-xs uppercase text-[#A0A0A0]">
                <th className="pb-3 pr-4">Date</th>
                <th className="pb-3 pr-4">Transaction</th>
                <th className="pb-3 pr-4">Category</th>
                <th className="pb-3 pr-4">Original</th>
                <th className="pb-3 text-right">Saved</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#292929]">
              {monthTx.map((t) => (
                <tr key={t.id}>
                  <td className="py-3 pr-4 text-xs text-[#A0A0A0]">{t.transactionDate}</td>
                  <td className="py-3 pr-4 font-medium text-white">{t.name}</td>
                  <td className="py-3 pr-4 text-xs text-[#A0A0A0]">{t.category}</td>
                  <td className="py-3 pr-4 text-white">{formatINR(t.originalAmount)}</td>
                  <td className="py-3 text-right font-bold text-[#F5C431]">
                    +{formatINR(t.savingsAmount)}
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
