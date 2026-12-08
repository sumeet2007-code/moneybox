"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Sparkles } from "lucide-react";
import { useMoneybox } from "@/lib/store";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useMoneybox();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [monthlyIncomeRange, setMonthlyIncomeRange] = useState("₹50,000 – ₹1,00,000");
  const [primaryGoalName, setPrimaryGoalName] = useState("Emergency Fund");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await register({
      fullName,
      email,
      password,
      monthlyIncomeRange,
      primaryGoalName,
    });
    setLoading(false);
    if (!res.ok) {
      setError(res.error || "Could not register account.");
      return;
    }
    router.push("/onboarding");
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
      <div className="mb-card p-6 sm:p-8 space-y-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5C431]/30 bg-[#F5C431]/10 px-3 py-1 text-xs font-semibold text-[#F5C431]">
            <Sparkles className="h-3.5 w-3.5" /> Create MONEYBOX Account
          </span>
          <h1 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
            Build effortless daily savings in INR
          </h1>
          <p className="mt-1 text-sm text-[#A0A0A0]">
            Tell us your primary goal and set your first round-up increment next.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-300">
              {error}
            </div>
          )}

          <div>
            <label className="text-xs font-medium text-[#A0A0A0]">Full Name</label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Aarav Sharma"
              className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-[#A0A0A0]">Email Address</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.in"
              className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-[#A0A0A0]">Password</label>
            <input
              required
              minLength={6}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-[#A0A0A0]">
              Monthly Income Range (Optional)
            </label>
            <select
              value={monthlyIncomeRange}
              onChange={(e) => setMonthlyIncomeRange(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            >
              <option value="Prefer not to say">Prefer not to say</option>
              <option value="Under ₹30,000">Under ₹30,000</option>
              <option value="₹30,000 – ₹60,000">₹30,000 – ₹60,000</option>
              <option value="₹50,000 – ₹1,00,000">₹50,000 – ₹1,00,000</option>
              <option value="₹1,00,000+">₹1,00,000+</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-[#A0A0A0]">First Savings Goal</label>
            <input
              required
              value={primaryGoalName}
              onChange={(e) => setPrimaryGoalName(e.target.value)}
              placeholder="e.g. New Laptop, Travel, Emergency Fund"
              className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5C431] px-5 py-3 text-sm font-bold text-[#080808] hover:bg-[#e5b525] disabled:opacity-60"
          >
            {loading ? "Creating Account..." : "Continue to Round-Up Setup"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="text-center text-xs text-[#A0A0A0]">
          Already saving with MONEYBOX?{" "}
          <Link href="/login" className="font-semibold text-[#F5C431] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
