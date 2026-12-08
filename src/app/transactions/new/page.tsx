"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Coins, CheckCircle2, Plus } from "lucide-react";
import { useMoneybox } from "@/lib/store";
import { calculateRoundUp, formatINR } from "@/lib/roundup";
import { PaymentMethod, TransactionCategory } from "@/types";

const CATEGORIES: TransactionCategory[] = [
  "Food",
  "Coffee",
  "Shopping",
  "Travel",
  "Groceries",
  "Entertainment",
  "Bills",
  "Other",
];

const PAYMENT_METHODS: PaymentMethod[] = [
  "UPI",
  "Debit Card",
  "Credit Card",
  "NetBanking",
  "Cash (Logged)",
];

export default function AddTransactionPage() {
  const { settings, metrics, addTransaction } = useMoneybox();

  const [name, setName] = useState("");
  const [amount, setAmount] = useState<string>("180");
  const [transactionDate, setTransactionDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [category, setCategory] = useState<TransactionCategory>("Coffee");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("UPI");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successAmount, setSuccessAmount] = useState<number | null>(null);

  const preview = calculateRoundUp(Number(amount), settings, {
    todaySaved: metrics.todaySaved,
    monthSaved: metrics.monthSaved,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const idempotencyKey = `ui-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const res = await addTransaction({
      name,
      originalAmount: Number(amount),
      transactionDate,
      category,
      paymentMethod,
      description,
      idempotencyKey,
    });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error || "Could not add transaction.");
      return;
    }
    setSuccessAmount(res.savedAmount ?? 0);
    setName("");
    setDescription("");
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs text-[#A0A0A0] hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Link>
        <Link href="/settings" className="text-xs text-[#F5C431] hover:underline">
          Active Rule: Next ₹{settings.incrementRupees} {settings.isPaused ? "(Paused)" : ""}
        </Link>
      </div>

      {successAmount !== null && (
        <div className="animate-fade-in mb-card border-[#F5C431]/50 bg-[#F5C431]/10 p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5C431] text-[#080808]">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <div className="text-base font-extrabold text-white">
                {formatINR(successAmount)} added to your Moneybox!
              </div>
              <p className="text-xs text-[#A0A0A0]">
                Transaction recorded &amp; virtual savings balance updated atomically.
              </p>
            </div>
          </div>
          <Link
            href="/moneybox"
            className="rounded-xl bg-[#F5C431] px-3.5 py-2 text-xs font-bold text-[#080808] shrink-0"
          >
            View Moneybox →
          </Link>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-12">
        <form onSubmit={handleSubmit} className="md:col-span-7 mb-card p-6 space-y-4">
          <h1 className="text-xl font-bold text-white">Record a Purchase</h1>

          {error && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
              {error}
            </div>
          )}

          <div>
            <label className="text-xs text-[#A0A0A0]">Transaction Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Blue Tokai Coffee"
              className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs text-[#A0A0A0]">Amount (₹)</label>
              <input
                required
                type="number"
                step="0.01"
                min="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs text-[#A0A0A0]">Date</label>
              <input
                required
                type="date"
                value={transactionDate}
                onChange={(e) => setTransactionDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs text-[#A0A0A0]">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as TransactionCategory)}
                className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-[#A0A0A0]">Payment Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
              >
                {PAYMENT_METHODS.map((pm) => (
                  <option key={pm} value={pm}>
                    {pm}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs text-[#A0A0A0]">Optional Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Notes about this purchase..."
              className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-3.5 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5C431] px-5 py-3 text-sm font-bold text-[#080808] hover:bg-[#e5b525] disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            {submitting ? "Calculating & Saving..." : "Save Transaction & Auto-Round"}
          </button>
        </form>

        {/* Live Calculation Card */}
        <div className="md:col-span-5 mb-card p-6 flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#F5C431]">
                Live Round-Up Preview
              </span>
              <Coins className="h-4 w-4 text-[#F5C431]" />
            </div>
            <p className="mt-1 text-xs text-[#A0A0A0]">
              Calculated from your configured ₹{settings.incrementRupees} rule.
            </p>

            <div className="mt-5 space-y-3 rounded-xl border border-[#292929] bg-[#080808] p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-[#A0A0A0]">Actual Spending</span>
                <span className="font-semibold text-white">{formatINR(preview.originalAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A0A0A0]">Rounded Amount</span>
                <span className="font-semibold text-white">{formatINR(preview.roundedAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-[#292929] pt-3">
                <span className="font-semibold text-white">Added to Moneybox</span>
                <span className="text-lg font-extrabold text-[#F5C431]">
                  +{formatINR(preview.savingsAmount)}
                </span>
              </div>
            </div>

            {preview.wasCapped && preview.capReason && (
              <div className="mt-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-300">
                {preview.capReason}
              </div>
            )}
          </div>

          <div className="text-[11px] text-[#A0A0A0]">
            Formula: Savings = Rounded Amount − Actual Transaction Amount
          </div>
        </div>
      </div>
    </div>
  );
}
