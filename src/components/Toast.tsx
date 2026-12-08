"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";
import { useMoneybox } from "@/lib/store";

export function Toast() {
  const { toastMessage } = useMoneybox();
  if (!toastMessage) return null;

  return (
    <div className="fixed bottom-20 right-4 z-50 md:bottom-6 md:right-6 animate-fade-in">
      <div className="flex items-center gap-2.5 rounded-2xl border border-[#F5C431]/50 bg-[#151515] px-4 py-3 text-xs font-semibold text-white shadow-2xl">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F5C431]" />
        <span>{toastMessage}</span>
      </div>
    </div>
  );
}
