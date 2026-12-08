"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, KeyRound, Sparkles } from "lucide-react";
import { useMoneybox } from "@/lib/store";

export default function LoginPage() {
  const router = useRouter();
  const { login, sendPasswordReset, resetDemoData } = useMoneybox();

  const [email, setEmail] = useState("aarav.sharma@example.in");
  const [password, setPassword] = useState("demo123");
  const [error, setError] = useState("");
  const [resetMode, setResetMode] = useState(false);
  const [resetNotice, setResetNotice] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await login(email, password);
    setLoading(false);
    if (!res.ok) {
      setError(res.error || "Sign in failed.");
      return;
    }
    router.push("/dashboard");
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await sendPasswordReset(email);
    setResetNotice(res.message);
  };

  const handleDemo = () => {
    resetDemoData();
    router.push("/dashboard");
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="mb-card p-6 sm:p-8 space-y-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5C431]/30 bg-[#F5C431]/10 px-3 py-1 text-xs font-semibold text-[#F5C431]">
            <Lock className="h-3.5 w-3.5" /> Secure Sign In
          </span>
          <h1 className="mt-3 text-2xl font-bold text-white">
            {resetMode ? "Reset Password" : "Welcome back to MONEYBOX"}
          </h1>
          <p className="mt-1 text-xs text-[#A0A0A0]">
            {resetMode
              ? "Enter your email to receive reset instructions."
              : "Sign in to view your virtual savings, goals, and INR reports."}
          </p>
        </div>

        {!resetMode ? (
          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
                {error}
              </div>
            )}

            <div>
              <label className="text-xs text-[#A0A0A0]">Email Address</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs text-[#A0A0A0]">Password</label>
                <button
                  type="button"
                  onClick={() => setResetMode(true)}
                  className="text-xs text-[#F5C431] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5C431] px-5 py-3 text-sm font-bold text-[#080808] hover:bg-[#e5b525] disabled:opacity-60"
            >
              {loading ? "Signing In..." : "Sign In"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleReset} className="space-y-4">
            {resetNotice && (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
                {resetNotice}
              </div>
            )}
            <div>
              <label className="text-xs text-[#A0A0A0]">Registered Email</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#292929] bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#F5C431] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F5C431] px-5 py-3 text-sm font-bold text-[#080808] hover:bg-[#e5b525]"
            >
              <KeyRound className="h-4 w-4" /> Send Reset Link
            </button>
            <button
              type="button"
              onClick={() => {
                setResetMode(false);
                setResetNotice("");
              }}
              className="w-full text-center text-xs text-[#A0A0A0] hover:text-white"
            >
              ← Back to Login
            </button>
          </form>
        )}

        <div className="border-t border-[#292929] pt-4 space-y-3">
          <button
            type="button"
            onClick={handleDemo}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#292929] bg-[#080808] px-4 py-2.5 text-xs font-semibold text-white hover:border-[#F5C431]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#F5C431]" />
            Load Demo Account (Aarav Sharma)
          </button>

          <p className="text-center text-xs text-[#A0A0A0]">
            New to MONEYBOX?{" "}
            <Link href="/register" className="font-semibold text-[#F5C431] hover:underline">
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
