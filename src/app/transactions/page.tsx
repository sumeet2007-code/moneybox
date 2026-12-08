"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Trash2,
  Edit3,
  Eye,
  X,
  ArrowUpDown,
} from "lucide-react";
import { useMoneybox } from "@/lib/store";
import { formatINR } from "@/lib/roundup";
import { TransactionCategory, TransactionRecord } from "@/types";

const CATEGORIES: Array<"All" | TransactionCategory> = [
  "All",
  "Food",
  "Coffee",
  "Shopping",
  "Travel",
  "Groceries",
  "Entertainment",
  "Bills",
  "Other",
];

export default function TransactionHistoryPage() {
  const { transactions, updateTransaction, deleteTransaction } = useMoneybox();

  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState<"All" | TransactionCategory>("All");
  const [dateFilter, setDateFilter] = useState("");
  const [sortBy, setSortBy] = useState<"date-desc" | "amount-desc" | "amount-asc" | "saved-desc">(
    "date-desc"
  );

  const [detailTx, setDetailTx] = useState<TransactionRecord | null>(null);
  const [editTx, setEditTx] = useState<TransactionRecord | null>(null);
  const [editName, setEditName] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editCategory, setEditCategory] = useState<TransactionCategory>("Other");

  const filtered = useMemo(() => {
    return transactions
      .filter((tx) => {
        if (query.trim()) {
          const q = query.toLowerCase();
          if (
            !tx.name.toLowerCase().includes(q) &&
            !tx.category.toLowerCase().includes(q) &&
            !(tx.description || "").toLowerCase().includes(q)
          ) {
            return false;
          }
        }
        if (catFilter !== "All" && tx.category !== catFilter) return false;
        if (dateFilter && tx.transactionDate !== dateFilter) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "amount-desc") return b.originalAmount - a.originalAmount;
        if (sortBy === "amount-asc") return a.originalAmount - b.originalAmount;
        if (sortBy === "saved-desc") return b.savingsAmount - a.savingsAmount;
        return b.transactionDate.localeCompare(a.transactionDate);
      });
  }, [transactions, query, catFilter, dateFilter, sortBy]);

  const startEdit = (tx: TransactionRecord) => {
    setEditTx(tx);
    setEditName(tx.name);
    setEditAmount(String(tx.originalAmount));
    setEditCategory(tx.category);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTx) return;
    updateTransaction(editTx.id, {
      name: editName.trim(),
      originalAmount: Number(editAmount),
      category: editCategory,
    });
    setEditTx(null);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#F5C431]">
            Complete Ledger
          </span>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Transaction History</h1>
        </div>
        <Link
          href="/transactions/new"
          className="inline-flex items-center gap-2 rounded-xl bg-[#F5C431] px-4 py-2.5 text-xs font-bold text-[#080808] hover:bg-[#e5b525]"
        >
          <Plus className="h-4 w-4" /> Add Transaction
        </Link>
      </div>

      {/* Filters */}
      <div className="mb-card p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#A0A0A0]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search purchases..."
            className="w-full rounded-xl border border-[#292929] bg-[#080808] pl-10 pr-3 py-2 text-sm text-white focus:border-[#F5C431] focus:outline-none"
          />
        </div>

        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value as "All" | TransactionCategory)}
          className="rounded-xl border border-[#292929] bg-[#080808] px-3 py-2 text-sm text-white focus:border-[#F5C431] focus:outline-none"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              Category: {c}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="rounded-xl border border-[#292929] bg-[#080808] px-3 py-2 text-sm text-white focus:border-[#F5C431] focus:outline-none"
        />

        <div className="relative flex items-center">
          <ArrowUpDown className="absolute left-3.5 h-4 w-4 text-[#A0A0A0]" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="w-full rounded-xl border border-[#292929] bg-[#080808] pl-10 pr-3 py-2 text-sm text-white focus:border-[#F5C431] focus:outline-none"
          >
            <option value="date-desc">Newest First</option>
            <option value="amount-desc">Amount: High to Low</option>
            <option value="amount-asc">Amount: Low to High</option>
            <option value="saved-desc">Savings: High to Low</option>
          </select>
        </div>
      </div>

      {/* Transactions List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="mb-card p-10 text-center text-sm text-[#A0A0A0]">
            No transactions match your current filters.
          </div>
        ) : (
          filtered.map((tx) => (
            <div
              key={tx.id}
              className="mb-card p-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-bold text-white">{tx.name}</h2>
                  <span className="rounded-full border border-[#292929] bg-[#080808] px-2.5 py-0.5 text-[11px] text-[#A0A0A0]">
                    {tx.category}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#A0A0A0]">
                  {tx.transactionDate} • {tx.paymentMethod}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-5">
                <div className="text-xs">
                  <span className="text-[#A0A0A0]">Original: </span>
                  <strong className="text-white">{formatINR(tx.originalAmount)}</strong>
                  <span className="mx-2 text-[#555]">|</span>
                  <span className="text-[#A0A0A0]">Rounded: </span>
                  <strong className="text-white">{formatINR(tx.roundedAmount)}</strong>
                </div>

                <span className="rounded-xl bg-[#F5C431]/15 px-3 py-1.5 text-xs font-extrabold text-[#F5C431]">
                  +{formatINR(tx.savingsAmount)} Saved
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDetailTx(tx)}
                    title="View details"
                    className="rounded-lg border border-[#292929] p-2 text-[#A0A0A0] hover:text-white"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(tx)}
                    title="Edit transaction"
                    className="rounded-lg border border-[#292929] p-2 text-[#A0A0A0] hover:text-[#F5C431]"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteTransaction(tx.id)}
                    title="Delete & reverse savings"
                    className="rounded-lg border border-[#292929] p-2 text-[#A0A0A0] hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Details Modal */}
      {detailTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="mb-card w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">{detailTx.name}</h3>
              <button type="button" onClick={() => setDetailTx(null)} className="text-[#A0A0A0] hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-2 rounded-xl border border-[#292929] bg-[#080808] p-4 text-xs">
              <div className="flex justify-between">
                <span className="text-[#A0A0A0]">Date</span>
                <span className="text-white">{detailTx.transactionDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A0A0A0]">Category</span>
                <span className="text-white">{detailTx.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A0A0A0]">Payment Method</span>
                <span className="text-white">{detailTx.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A0A0A0]">Original Amount</span>
                <span className="text-white">{formatINR(detailTx.originalAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A0A0A0]">Rounded Amount</span>
                <span className="text-white">{formatINR(detailTx.roundedAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-[#292929] pt-2">
                <span className="font-semibold text-white">Moneybox Savings</span>
                <span className="font-extrabold text-[#F5C431]">+{formatINR(detailTx.savingsAmount)}</span>
              </div>
            </div>
            {detailTx.description && (
              <p className="text-xs text-[#A0A0A0]">Note: {detailTx.description}</p>
            )}
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <form onSubmit={handleSaveEdit} className="mb-card w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Edit Transaction</h3>
              <button type="button" onClick={() => setEditTx(null)} className="text-[#A0A0A0] hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div>
              <label className="text-xs text-[#A0A0A0]">Transaction Name</label>
              <input
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-3.5 py-2 text-sm text-white focus:border-[#F5C431] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-[#A0A0A0]">Original Amount (₹)</label>
              <input
                required
                type="number"
                step="0.01"
                min="1"
                value={editAmount}
                onChange={(e) => setEditAmount(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-3.5 py-2 text-sm text-white focus:border-[#F5C431] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-[#A0A0A0]">Category</label>
              <select
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value as TransactionCategory)}
                className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-3.5 py-2 text-sm text-white focus:border-[#F5C431] focus:outline-none"
              >
                {CATEGORIES.filter((c) => c !== "All").map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-[#F5C431] py-2.5 text-sm font-bold text-[#080808] hover:bg-[#e5b525]"
            >
              Recalculate &amp; Update
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
