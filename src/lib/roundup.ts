import { RoundUpResult, RoundUpSettings } from "@/types";

/**
 * Automatic Round-Up Calculation Engine (INR)
 *
 * Examples verified:
 * - ₹180 with ₹20 increment -> ₹200 (Saved ₹20)
 * - ₹470 with ₹20 increment -> ₹480 (Saved ₹10)
 * - ₹470 with ₹50 increment -> ₹500 (Saved ₹30)
 * - ₹850 with ₹100 increment -> ₹900 (Saved ₹50)
 *
 * When `isPaused` is true, savings is ₹0.
 * Optional dailyLimit / monthlyLimit cap savings without breaking invariants:
 *   Savings = Rounded Amount - Actual Transaction Amount
 */
export function calculateRoundUp(
  rawAmount: number,
  settings: RoundUpSettings,
  currentCaps?: { todaySaved?: number; monthSaved?: number }
): RoundUpResult {
  const amount = Number(rawAmount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return {
      originalAmount: 0,
      roundedAmount: 0,
      savingsAmount: 0,
      wasCapped: false,
    };
  }

  if (settings.isPaused) {
    return {
      originalAmount: Number(amount.toFixed(2)),
      roundedAmount: Number(amount.toFixed(2)),
      savingsAmount: 0,
      wasCapped: true,
      capReason: "Round-up savings paused",
    };
  }

  const increment = settings.incrementRupees;
  const remainder = Number((amount % increment).toFixed(2));
  const rawSavings =
    remainder === 0 ? increment : Number((increment - remainder).toFixed(2));

  let cappedSavings = rawSavings;
  let wasCapped = false;
  let capReason: string | undefined;

  if (settings.dailyLimit !== null && settings.dailyLimit > 0) {
    const todaySaved = currentCaps?.todaySaved ?? 0;
    const remainingDaily = Math.max(0, Number((settings.dailyLimit - todaySaved).toFixed(2)));
    if (remainingDaily < cappedSavings) {
      cappedSavings = remainingDaily;
      wasCapped = true;
      capReason = `Daily limit of ₹${settings.dailyLimit} reached`;
    }
  }

  if (settings.monthlyLimit !== null && settings.monthlyLimit > 0) {
    const monthSaved = currentCaps?.monthSaved ?? 0;
    const remainingMonthly = Math.max(0, Number((settings.monthlyLimit - monthSaved).toFixed(2)));
    if (remainingMonthly < cappedSavings) {
      cappedSavings = remainingMonthly;
      wasCapped = true;
      capReason = `Monthly limit of ₹${settings.monthlyLimit} reached`;
    }
  }

  const finalSavings = Number(Math.max(0, cappedSavings).toFixed(2));
  const roundedAmount = Number((amount + finalSavings).toFixed(2));

  return {
    originalAmount: Number(amount.toFixed(2)),
    roundedAmount,
    savingsAmount: finalSavings,
    wasCapped,
    capReason,
  };
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}
