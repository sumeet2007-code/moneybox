import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "MONEYBOX",
    currency: "INR",
    supabaseConfigured: isSupabaseConfigured,
    mode: "simulated-roundup-ledger",
    timestamp: new Date().toISOString(),
  });
}
