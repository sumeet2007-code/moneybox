"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Coins,
  PiggyBank,
  ShieldCheck,
  Sparkles,
  Target,
  BarChart3,
  Coffee,
  ShoppingBag,
  Utensils,
} from "lucide-react";
import { calculateRoundUp, formatINR } from "@/lib/roundup";
import { RoundUpIncrement } from "@/types";
import { DigitalMoneybox } from "@/components/DigitalMoneybox";

export default function LandingPage() {
  const [simAmount, setSimAmount] = useState<number>(180);
  const [simIncrement, setSimIncrement] = useState<RoundUpIncrement>(50);

  const preview = calculateRoundUp(simAmount, {
    incrementRupees: simIncrement,
    isPaused: false,
    dailyLimit: null,
    monthlyLimit: null,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 space-y-20">
      {/* Hero */}
      <section className="grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#F5C431]/30 bg-[#F5C431]/10 px-3.5 py-1.5 text-xs font-semibold text-[#F5C431]">
            <Sparkles className="h-3.5 w-3.5" /> India&apos;s Smart Automatic Round-Up Prototype (INR ₹)
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.08]">
            Spend normally. <span className="text-[#F5C431]">Save automatically.</span> Watch your money grow.
          </h1>

          <p className="max-w-2xl text-base text-[#A0A0A0] sm:text-lg leading-relaxed">
            Every chai, Swiggy order, or UPI purchase automatically rounds up to the next ₹10, ₹20, ₹50, or ₹100 — turning everyday Indian spending into effortless goal savings inside your digital Moneybox.
          </p>

          <div className="flex flex-wrap gap-3.5">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-2xl bg-[#F5C431] px-6 py-3.5 text-sm font-bold text-[#080808] transition hover:bg-[#e5b525]"
            >
              Start Saving Free <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-2xl border border-[#292929] bg-[#151515] px-6 py-3.5 text-sm font-semibold text-white transition hover:border-[#F5C431]"
            >
              Open Live Dashboard
            </Link>
          </div>

          <div className="inline-flex items-center gap-2 rounded-xl border border-[#292929] bg-[#151515] px-3.5 py-2 text-xs text-[#A0A0A0]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#F5C431]" />
            Simulated virtual prototype — zero real bank links or real money transfers.
          </div>
        </div>

        {/* Interactive Simulator + Digital Vault */}
        <div className="lg:col-span-5 space-y-4">
          <div className="mb-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#F5C431]">
                Live Round-Up Calculator
              </h2>
              <Coins className="h-4 w-4 text-[#F5C431]" />
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { label: "Coffee ₹180", amt: 180, icon: Coffee },
                { label: "Food ₹470", amt: 470, icon: Utensils },
                { label: "Shop ₹850", amt: 850, icon: ShoppingBag },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setSimAmount(preset.amt)}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-medium transition ${
                    simAmount === preset.amt
                      ? "border-[#F5C431] bg-[#F5C431]/10 text-[#F5C431]"
                      : "border-[#292929] bg-[#080808] text-[#A0A0A0] hover:text-white"
                  }`}
                >
                  <preset.icon className="h-3.5 w-3.5" />
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs text-[#A0A0A0]">Spend Amount (₹)</label>
                <input
                  type="number"
                  min={1}
                  value={simAmount}
                  onChange={(e) => setSimAmount(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-3.5 py-2 text-sm text-white focus:border-[#F5C431] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-[#A0A0A0]">Round-Up Rule</label>
                <select
                  value={simIncrement}
                  onChange={(e) => setSimIncrement(Number(e.target.value) as RoundUpIncrement)}
                  className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-3.5 py-2 text-sm text-white focus:border-[#F5C431] focus:outline-none"
                >
                  <option value={10}>Next ₹10</option>
                  <option value={20}>Next ₹20</option>
                  <option value={50}>Next ₹50</option>
                  <option value={100}>Next ₹100</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 rounded-xl border border-[#292929] bg-[#080808] p-3.5 text-center">
              <div>
                <div className="text-[11px] text-[#A0A0A0]">Spent</div>
                <div className="mt-0.5 text-sm font-bold text-white">{formatINR(preview.originalAmount)}</div>
              </div>
              <div>
                <div className="text-[11px] text-[#A0A0A0]">Rounded</div>
                <div className="mt-0.5 text-sm font-bold text-white">{formatINR(preview.roundedAmount)}</div>
              </div>
              <div>
                <div className="text-[11px] text-[#A0A0A0]">Saved</div>
                <div className="mt-0.5 text-sm font-extrabold text-[#F5C431]">
                  +{formatINR(preview.savingsAmount)}
                </div>
              </div>
            </div>
          </div>

          <DigitalMoneybox
            totalSaved={preview.savingsAmount}
            targetAmount={100}
            goalName="Preview Deposit"
            compact
          />
        </div>
      </section>

      {/* Core Pillars */}
      <section className="grid gap-5 md:grid-cols-3">
        {[
          {
            icon: PiggyBank,
            title: "Configurable Round-Ups",
            desc: "Choose ₹10, ₹20, ₹50, or ₹100 steps. Pause or resume anytime with optional daily and monthly safety caps.",
          },
          {
            icon: Target,
            title: "Goal-Linked Tracking",
            desc: "Save automatically toward a new laptop, emergency reserve, education, or travel with real savings-pace ETAs.",
          },
          {
            icon: BarChart3,
            title: "Real Insights & CSV Reports",
            desc: "Explore daily, weekly, and category-wise analytics plus downloadable monthly CSV summaries.",
          },
        ].map((item) => (
          <div key={item.title} className="mb-card p-6 space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5C431]/15 text-[#F5C431]">
              <item.icon className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-white">{item.title}</h3>
            <p className="text-sm leading-relaxed text-[#A0A0A0]">{item.desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
