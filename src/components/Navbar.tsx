"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  PiggyBank,
  Home,
  ReceiptIndianRupee,
  Target,
  User,
  BarChart3,
  FileSpreadsheet,
  Bell,
  Settings,
  Plus,
} from "lucide-react";
import { useMoneybox } from "@/lib/store";

export function Navbar() {
  const pathname = usePathname();
  const { unreadCount, isAuthenticated, settings } = useMoneybox();

  const desktopLinks = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/transactions", label: "Transactions" },
    { href: "/moneybox", label: "Moneybox" },
    { href: "/goals", label: "Goals" },
    { href: "/analytics", label: "Analytics" },
    { href: "/reports", label: "Reports" },
  ];

  const bottomLinks = [
    { href: "/dashboard", label: "Home", icon: Home },
    { href: "/transactions", label: "Transactions", icon: ReceiptIndianRupee },
    { href: "/moneybox", label: "Moneybox", icon: PiggyBank },
    { href: "/goals", label: "Goals", icon: Target },
    { href: "/profile", label: "Profile", icon: User },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#292929] bg-[#080808]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-6">
            <Link href={isAuthenticated ? "/dashboard" : "/"} className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F5C431] text-[#080808]">
                <PiggyBank className="h-5 w-5" />
              </div>
              <div>
                <span className="text-base font-extrabold tracking-tight text-white">MONEYBOX</span>
                <span className="ml-2 hidden rounded-full border border-[#F5C431]/30 bg-[#F5C431]/10 px-2 py-0.5 text-[10px] font-semibold text-[#F5C431] sm:inline-block">
                  Next ₹{settings.incrementRupees}
                </span>
              </div>
            </Link>

            <nav className="hidden items-center gap-1 lg:flex">
              {desktopLinks.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      active
                        ? "bg-[#151515] text-[#F5C431] border border-[#292929]"
                        : "text-[#A0A0A0] hover:text-white"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/transactions/new"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5C431] px-3.5 py-2 text-xs font-bold text-[#080808] transition hover:bg-[#e5b525]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Add Spend</span>
              <span className="sm:hidden">Add</span>
            </Link>

            <Link
              href="/analytics"
              title="Analytics"
              className="hidden rounded-xl border border-[#292929] bg-[#151515] p-2 text-[#A0A0A0] hover:text-white sm:inline-flex lg:hidden"
            >
              <BarChart3 className="h-4 w-4" />
            </Link>

            <Link
              href="/reports"
              title="Monthly Reports"
              className="hidden rounded-xl border border-[#292929] bg-[#151515] p-2 text-[#A0A0A0] hover:text-white sm:inline-flex lg:hidden"
            >
              <FileSpreadsheet className="h-4 w-4" />
            </Link>

            <Link
              href="/notifications"
              title="Notifications"
              className="relative rounded-xl border border-[#292929] bg-[#151515] p-2 text-[#A0A0A0] hover:text-white"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#F5C431] px-1 text-[10px] font-bold text-[#080808]">
                  {unreadCount}
                </span>
              )}
            </Link>

            <Link
              href="/settings"
              title="Round-Up Settings"
              className="rounded-xl border border-[#292929] bg-[#151515] p-2 text-[#A0A0A0] hover:text-white"
            >
              <Settings className="h-4 w-4" />
            </Link>

            <Link
              href="/profile"
              title="Profile"
              className="hidden rounded-xl border border-[#292929] bg-[#151515] p-2 text-[#A0A0A0] hover:text-white md:inline-flex"
            >
              <User className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#292929] bg-[#080808]/95 backdrop-blur-md md:hidden">
        <div className="grid grid-cols-5">
          {bottomLinks.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-medium ${
                  active ? "text-[#F5C431]" : "text-[#A0A0A0]"
                }`}
              >
                <item.icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
