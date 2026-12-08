import { NextRequest, NextResponse } from "next/server";
import { calculateRoundUp } from "@/lib/roundup";
import { RoundUpSettings } from "@/types";

/**
 * Server-side Atomic Round-Up Validation & Idempotency Guard
 * Prevents duplicate transaction submissions from double-crediting savings.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      amount,
      settings,
      todaySaved = 0,
      monthSaved = 0,
      idempotencyKey,
      existingKeys = [],
    } = body || {};

    if (!idempotencyKey || typeof idempotencyKey !== "string") {
      return NextResponse.json({ error: "Missing idempotencyKey." }, { status: 400 });
    }
    if (Array.isArray(existingKeys) && existingKeys.includes(idempotencyKey)) {
      return NextResponse.json(
        { error: "Duplicate submission detected. Savings already credited." },
        { status: 409 }
      );
    }

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return NextResponse.json({ error: "Transaction amount must be > ₹0." }, { status: 400 });
    }

    const validSettings: RoundUpSettings = {
      incrementRupees: [10, 20, 50, 100].includes(settings?.incrementRupees)
        ? settings.incrementRupees
        : 20,
      isPaused: Boolean(settings?.isPaused),
      dailyLimit: settings?.dailyLimit ? Number(settings.dailyLimit) : null,
      monthlyLimit: settings?.monthlyLimit ? Number(settings.monthlyLimit) : null,
    };

    const result = calculateRoundUp(numericAmount, validSettings, {
      todaySaved: Number(todaySaved) || 0,
      monthSaved: Number(monthSaved) || 0,
    });

    return NextResponse.json({
      ok: true,
      idempotencyKey,
      ...result,
    });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
