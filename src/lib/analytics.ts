import { SavingsGoal, TransactionCategory, TransactionRecord } from "@/types";
import { formatINR } from "@/lib/roundup";

export interface SeriesPoint {
  label: string;
  saved: number;
  spent: number;
}

export function getMonthKey(dateStr: string): string {
  return dateStr.slice(0, 7); // YYYY-MM
}

export function computeSavingsMetrics(transactions: TransactionRecord[], refDateIso?: string) {
  const today = (refDateIso || new Date().toISOString()).slice(0, 10);
  const thisMonth = today.slice(0, 7);

  const todayMs = new Date(`${today}T00:00:00Z`).getTime();
  const weekCutoffMs = todayMs - 6 * 86400000;

  let totalSaved = 0;
  let totalSpent = 0;
  let monthSaved = 0;
  let monthSpent = 0;
  let todaySaved = 0;
  let weekSaved = 0;
  let successfulSavingsCount = 0;

  for (const tx of transactions) {
    totalSaved += tx.savingsAmount;
    totalSpent += tx.originalAmount;
    if (tx.savingsAmount > 0) successfulSavingsCount += 1;

    if (tx.transactionDate.startsWith(thisMonth)) {
      monthSaved += tx.savingsAmount;
      monthSpent += tx.originalAmount;
    }
    if (tx.transactionDate === today) {
      todaySaved += tx.savingsAmount;
    }
    const txMs = new Date(`${tx.transactionDate}T00:00:00Z`).getTime();
    if (txMs >= weekCutoffMs && txMs <= todayMs) {
      weekSaved += tx.savingsAmount;
    }
  }

  return {
    totalSaved: Number(totalSaved.toFixed(2)),
    totalSpent: Number(totalSpent.toFixed(2)),
    monthSaved: Number(monthSaved.toFixed(2)),
    monthSpent: Number(monthSpent.toFixed(2)),
    todaySaved: Number(todaySaved.toFixed(2)),
    weekSaved: Number(weekSaved.toFixed(2)),
    transactionCount: transactions.length,
    successfulSavingsCount,
    today,
    thisMonth,
  };
}

export function buildDailySeries(transactions: TransactionRecord[], days = 10): SeriesPoint[] {
  const map = new Map<string, { saved: number; spent: number }>();
  const sorted = [...transactions].sort((a, b) => a.transactionDate.localeCompare(b.transactionDate));
  for (const tx of sorted) {
    const prev = map.get(tx.transactionDate) || { saved: 0, spent: 0 };
    map.set(tx.transactionDate, {
      saved: Number((prev.saved + tx.savingsAmount).toFixed(2)),
      spent: Number((prev.spent + tx.originalAmount).toFixed(2)),
    });
  }
  return Array.from(map.entries())
    .slice(-days)
    .map(([date, vals]) => ({
      label: date.slice(5), // MM-DD
      saved: vals.saved,
      spent: vals.spent,
    }));
}

export function buildWeeklySeries(transactions: TransactionRecord[]): SeriesPoint[] {
  const buckets = new Map<string, { saved: number; spent: number }>();
  const sorted = [...transactions].sort((a, b) => a.transactionDate.localeCompare(b.transactionDate));

  for (const tx of sorted) {
    const d = new Date(`${tx.transactionDate}T00:00:00Z`);
    const day = d.getUTCDay();
    const diffToMon = (day + 6) % 7;
    const monday = new Date(d.getTime() - diffToMon * 86400000);
    const key = monday.toISOString().slice(5, 10); // MM-DD week start
    const prev = buckets.get(key) || { saved: 0, spent: 0 };
    buckets.set(key, {
      saved: Number((prev.saved + tx.savingsAmount).toFixed(2)),
      spent: Number((prev.spent + tx.originalAmount).toFixed(2)),
    });
  }

  return Array.from(buckets.entries())
    .slice(-6)
    .map(([label, vals]) => ({
      label: `Wk ${label}`,
      saved: vals.saved,
      spent: vals.spent,
    }));
}

export function buildMonthlySeries(transactions: TransactionRecord[]): SeriesPoint[] {
  const buckets = new Map<string, { saved: number; spent: number }>();
  const sorted = [...transactions].sort((a, b) => a.transactionDate.localeCompare(b.transactionDate));

  for (const tx of sorted) {
    const m = getMonthKey(tx.transactionDate);
    const prev = buckets.get(m) || { saved: 0, spent: 0 };
    buckets.set(m, {
      saved: Number((prev.saved + tx.savingsAmount).toFixed(2)),
      spent: Number((prev.spent + tx.originalAmount).toFixed(2)),
    });
  }

  return Array.from(buckets.entries()).map(([label, vals]) => ({
    label,
    saved: vals.saved,
    spent: vals.spent,
  }));
}

export function buildCumulativeGrowthSeries(transactions: TransactionRecord[]): SeriesPoint[] {
  const daily = buildDailySeries(transactions, 14);
  let runningSaved = 0;
  let runningSpent = 0;
  return daily.map((pt) => {
    runningSaved = Number((runningSaved + pt.saved).toFixed(2));
    runningSpent = Number((runningSpent + pt.spent).toFixed(2));
    return {
      label: pt.label,
      saved: runningSaved,
      spent: runningSpent,
    };
  });
}

export function buildCategoryBreakdown(transactions: TransactionRecord[]) {
  const map = new Map<TransactionCategory, { spent: number; saved: number; count: number }>();
  for (const tx of transactions) {
    const prev = map.get(tx.category) || { spent: 0, saved: 0, count: 0 };
    map.set(tx.category, {
      spent: Number((prev.spent + tx.originalAmount).toFixed(2)),
      saved: Number((prev.saved + tx.savingsAmount).toFixed(2)),
      count: prev.count + 1,
    });
  }
  return Array.from(map.entries())
    .map(([category, data]) => ({ category, ...data }))
    .sort((a, b) => b.spent - a.spent);
}

export function generateRealInsights(transactions: TransactionRecord[]): string[] {
  if (transactions.length === 0) {
    return ["Add your first transaction to unlock personalized INR round-up insights."];
  }

  const metrics = computeSavingsMetrics(transactions);
  const monthly = buildMonthlySeries(transactions);
  const cats = buildCategoryBreakdown(transactions);
  const insights: string[] = [];

  insights.push(`You saved ${formatINR(metrics.weekSaved)} over the last 7 days.`);

  if (monthly.length >= 2) {
    const curr = monthly[monthly.length - 1];
    const prev = monthly[monthly.length - 2];
    if (prev.saved > 0) {
      const pct = Math.round(((curr.saved - prev.saved) / prev.saved) * 100);
      if (pct >= 0) {
        insights.push(`Your savings changed by +${pct}% (${curr.label} vs ${prev.label}).`);
      } else {
        insights.push(`Your savings changed by ${pct}% (${curr.label} vs ${prev.label}).`);
      }
    }
  } else {
    insights.push(
      `Total accumulated savings this month stands at ${formatINR(metrics.monthSaved)} across ${metrics.transactionCount} transactions.`
    );
  }

  if (cats[0]) {
    insights.push(
      `Highest spending category: ${cats[0].category} (${formatINR(cats[0].spent)}), contributing ${formatINR(cats[0].saved)} to your Moneybox.`
    );
  }

  const avgSaved = metrics.transactionCount > 0 ? metrics.totalSaved / metrics.transactionCount : 0;
  insights.push(`Average automatic round-up per purchase: ${formatINR(Number(avgSaved.toFixed(2)))}.`);

  return insights;
}

export function estimateGoalCompletionDate(
  goal: SavingsGoal,
  totalVirtualSavings: number,
  transactions: TransactionRecord[]
): { currentAmount: number; percent: number; estimatedDateLabel: string } {
  const currentAmount = Number((totalVirtualSavings + goal.manualBoostAmount).toFixed(2));
  const percent = Math.min(100, Math.round((currentAmount / Math.max(1, goal.targetAmount)) * 100));

  if (currentAmount >= goal.targetAmount) {
    return { currentAmount, percent: 100, estimatedDateLabel: "Goal Reached!" };
  }

  const dates = Array.from(new Set(transactions.map((t) => t.transactionDate))).sort();
  if (dates.length === 0 || totalVirtualSavings <= 0) {
    return { currentAmount, percent, estimatedDateLabel: `Target: ${goal.targetDate}` };
  }

  const firstMs = new Date(`${dates[0]}T00:00:00Z`).getTime();
  const lastMs = new Date(`${dates[dates.length - 1]}T00:00:00Z`).getTime();
  const spanDays = Math.max(1, Math.round((lastMs - firstMs) / 86400000) + 1);
  const dailyRate = totalVirtualSavings / spanDays;

  if (dailyRate <= 0) {
    return { currentAmount, percent, estimatedDateLabel: `Target: ${goal.targetDate}` };
  }

  const remaining = goal.targetAmount - currentAmount;
  const daysNeeded = Math.ceil(remaining / dailyRate);
  const est = new Date(Date.now() + daysNeeded * 86400000);
  return {
    currentAmount,
    percent,
    estimatedDateLabel: est.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
  };
}
