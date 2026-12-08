import React from "react";
import Link from "next/link";
import { PiggyBank } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-[#292929] bg-[#080808] pb-24 pt-10 md:pb-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <PiggyBank className="h-4 w-4 text-[#F5C431]" />
            <span className="text-sm font-bold text-white">MONEYBOX India</span>
          </div>
          <p className="text-xs text-[#A0A0A0]">
            Spend normally. Save automatically. Watch your money grow. (Simulated prototype — no real bank transfers)
          </p>
        </div>

        <div className="flex flex-wrap gap-4 text-xs text-[#A0A0A0]">
          <Link href="/dashboard" className="hover:text-[#F5C431]">
            Dashboard
          </Link>
          <Link href="/moneybox" className="hover:text-[#F5C431]">
            Moneybox
          </Link>
          <Link href="/goals" className="hover:text-[#F5C431]">
            Goals
          </Link>
          <Link href="/analytics" className="hover:text-[#F5C431]">
            Analytics
          </Link>
          <Link href="/reports" className="hover:text-[#F5C431]">
            Reports
          </Link>
          <Link href="/settings" className="hover:text-[#F5C431]">
            Settings
          </Link>
        </div>
      </div>
    </footer>
  );
}
