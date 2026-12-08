"use client";

import React, { useState } from "react";
import { Target, Plus, Edit3, Trash2, Calendar, X } from "lucide-react";
import { useMoneybox } from "@/lib/store";
import { estimateGoalCompletionDate } from "@/lib/analytics";
import { formatINR } from "@/lib/roundup";
import { SavingsGoal } from "@/types";

export default function GoalsPage() {
  const { goals, metrics, transactions, createGoal, updateGoal, deleteGoal } = useMoneybox();

  const [showAdd, setShowAdd] = useState(false);
  const [goalName, setGoalName] = useState("");
  const [targetAmount, setTargetAmount] = useState("10000");
  const [manualBoostAmount, setManualBoostAmount] = useState("0");
  const [targetDate, setTargetDate] = useState("2027-06-30");

  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalName.trim()) return;
    createGoal({
      goalName,
      targetAmount: Number(targetAmount),
      manualBoostAmount: Number(manualBoostAmount),
      targetDate,
    });
    setGoalName("");
    setShowAdd(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGoal) return;
    updateGoal(editingGoal.id, {
      goalName: editingGoal.goalName,
      targetAmount: Math.max(100, editingGoal.targetAmount),
      manualBoostAmount: Math.max(0, editingGoal.manualBoostAmount),
      targetDate: editingGoal.targetDate,
    });
    setEditingGoal(null);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#F5C431]">
            <Target className="h-3.5 w-3.5" /> Personalized Milestones
          </span>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Savings Goals</h1>
          <p className="mt-1 text-sm text-[#A0A0A0]">
            Progress updates automatically as your Moneybox grows ({formatINR(metrics.totalSaved)} auto-saved).
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd(!showAdd)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#F5C431] px-4 py-2.5 text-xs font-bold text-[#080808] hover:bg-[#e5b525]"
        >
          <Plus className="h-4 w-4" /> {showAdd ? "Close Form" : "New Savings Goal"}
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleCreate} className="mb-card p-6 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs text-[#A0A0A0]">Goal Name</label>
            <input
              required
              value={goalName}
              onChange={(e) => setGoalName(e.target.value)}
              placeholder="e.g. New Smartphone, Education, Emergency Fund"
              className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-3.5 py-2 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-[#A0A0A0]">Target Amount (₹)</label>
            <input
              required
              type="number"
              min={100}
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-3.5 py-2 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-[#A0A0A0]">Starting Boost Amount (₹, optional)</label>
            <input
              type="number"
              min={0}
              value={manualBoostAmount}
              onChange={(e) => setManualBoostAmount(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-3.5 py-2 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-[#A0A0A0]">Target Date</label>
            <input
              required
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-3.5 py-2 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              className="rounded-xl bg-[#F5C431] px-5 py-2.5 text-xs font-bold text-[#080808] hover:bg-[#e5b525]"
            >
              Create Goal
            </button>
          </div>
        </form>
      )}

      {goals.length === 0 ? (
        <div className="mb-card p-10 text-center text-sm text-[#A0A0A0]">
          No savings goals yet. Create your first target above!
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {goals.map((g) => {
            const est = estimateGoalCompletionDate(g, metrics.totalSaved, transactions);
            return (
              <div key={g.id} className="mb-card p-6 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-lg font-bold text-white">{g.goalName}</h2>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => setEditingGoal(g)}
                        className="rounded-lg border border-[#292929] p-1.5 text-[#A0A0A0] hover:text-[#F5C431]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteGoal(g.id)}
                        className="rounded-lg border border-[#292929] p-1.5 text-[#A0A0A0] hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-baseline justify-between text-xs">
                    <span className="text-base font-extrabold text-[#F5C431]">
                      {formatINR(est.currentAmount)}
                    </span>
                    <span className="text-[#A0A0A0]">of {formatINR(g.targetAmount)}</span>
                  </div>

                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#292929]">
                    <div
                      className="h-full rounded-full bg-[#F5C431] transition-all duration-500"
                      style={{ width: `${est.percent}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs text-[#A0A0A0]">
                    <span className="font-semibold text-white">{est.percent}% funded</span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-[#F5C431]" /> Est: {est.estimatedDateLabel}
                    </span>
                  </div>
                </div>

                <div className="border-t border-[#292929] pt-3 text-[11px] text-[#A0A0A0]">
                  Includes {formatINR(metrics.totalSaved)} auto-saved + {formatINR(g.manualBoostAmount)} boost
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editingGoal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <form onSubmit={handleSaveEdit} className="mb-card w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Edit Savings Goal</h3>
              <button
                type="button"
                onClick={() => setEditingGoal(null)}
                className="text-[#A0A0A0] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div>
              <label className="text-xs text-[#A0A0A0]">Goal Name</label>
              <input
                required
                value={editingGoal.goalName}
                onChange={(e) => setEditingGoal({ ...editingGoal, goalName: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-3.5 py-2 text-sm text-white focus:border-[#F5C431] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-[#A0A0A0]">Target Amount (₹)</label>
              <input
                required
                type="number"
                min={100}
                value={editingGoal.targetAmount}
                onChange={(e) =>
                  setEditingGoal({ ...editingGoal, targetAmount: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-3.5 py-2 text-sm text-white focus:border-[#F5C431] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-[#A0A0A0]">Target Date</label>
              <input
                required
                type="date"
                value={editingGoal.targetDate}
                onChange={(e) => setEditingGoal({ ...editingGoal, targetDate: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-3.5 py-2 text-sm text-white focus:border-[#F5C431] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-[#F5C431] py-2.5 text-sm font-bold text-[#080808] hover:bg-[#e5b525]"
            >
              Save Goal Changes
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
