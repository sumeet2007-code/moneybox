export type RoundUpIncrement = 10 | 20 | 50 | 100;

export type TransactionCategory =
  | "Food"
  | "Coffee"
  | "Shopping"
  | "Travel"
  | "Groceries"
  | "Entertainment"
  | "Bills"
  | "Other";

export type PaymentMethod =
  | "UPI"
  | "Debit Card"
  | "Credit Card"
  | "Cash (Logged)"
  | "NetBanking";

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  monthlyIncomeRange?: string;
  primaryGoalName: string;
  onboarded: boolean;
  createdAt: string;
}

export interface RoundUpSettings {
  incrementRupees: RoundUpIncrement;
  isPaused: boolean;
  dailyLimit: number | null;
  monthlyLimit: number | null;
}

export interface TransactionRecord {
  id: string;
  userId: string;
  idempotencyKey: string;
  name: string;
  originalAmount: number;
  roundedAmount: number;
  savingsAmount: number;
  incrementApplied: RoundUpIncrement;
  category: TransactionCategory;
  paymentMethod: PaymentMethod;
  description?: string;
  transactionDate: string; // YYYY-MM-DD
  createdAt: string;
}

export interface SavingsGoal {
  id: string;
  userId: string;
  goalName: string;
  targetAmount: number;
  manualBoostAmount: number;
  targetDate: string; // YYYY-MM-DD
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  eventType: "roundup" | "weekly_milestone" | "goal_milestone" | "system";
  isRead: boolean;
  createdAt: string;
}

export interface RoundUpResult {
  originalAmount: number;
  roundedAmount: number;
  savingsAmount: number;
  wasCapped: boolean;
  capReason?: string;
}
