"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  NotificationItem,
  PaymentMethod,
  RoundUpSettings,
  SavingsGoal,
  TransactionCategory,
  TransactionRecord,
  UserProfile,
} from "@/types";
import {
  SEED_GOALS,
  SEED_NOTIFICATIONS,
  SEED_SETTINGS,
  SEED_TRANSACTIONS,
  SEED_USER,
} from "@/data/seedData";
import { calculateRoundUp, formatINR } from "@/lib/roundup";
import { computeSavingsMetrics } from "@/lib/analytics";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

interface AddTransactionInput {
  name: string;
  originalAmount: number;
  transactionDate: string;
  category: TransactionCategory;
  paymentMethod: PaymentMethod;
  description?: string;
  idempotencyKey?: string;
}

interface MoneyboxContextType {
  user: UserProfile;
  isAuthenticated: boolean;
  transactions: TransactionRecord[];
  settings: RoundUpSettings;
  goals: SavingsGoal[];
  notifications: NotificationItem[];
  metrics: ReturnType<typeof computeSavingsMetrics>;
  unreadCount: number;
  toastMessage: string | null;
  lastSavedDelta: number | null;
  showToast: (msg: string) => void;

  // Auth & Profile
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (input: {
    fullName: string;
    email: string;
    password: string;
    monthlyIncomeRange?: string;
    primaryGoalName: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  sendPasswordReset: (email: string) => Promise<{ ok: boolean; message: string }>;
  logout: () => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  resetDemoData: () => void;

  // Settings
  updateSettings: (updates: Partial<RoundUpSettings>) => void;

  // Transactions (Atomic add / edit / delete with automatic reversal)
  addTransaction: (
    input: AddTransactionInput
  ) => Promise<{ ok: boolean; savedAmount?: number; error?: string }>;
  updateTransaction: (
    id: string,
    updates: Partial<Pick<TransactionRecord, "name" | "originalAmount" | "category" | "paymentMethod" | "description" | "transactionDate">>
  ) => void;
  deleteTransaction: (id: string) => void;

  // Goals
  createGoal: (input: {
    goalName: string;
    targetAmount: number;
    targetDate: string;
    manualBoostAmount?: number;
  }) => void;
  updateGoal: (id: string, updates: Partial<SavingsGoal>) => void;
  deleteGoal: (id: string) => void;

  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}

const MoneyboxContext = createContext<MoneyboxContextType | undefined>(undefined);

const STORAGE_KEYS = {
  user: "mb_user_v1",
  auth: "mb_auth_v1",
  tx: "mb_transactions_v1",
  settings: "mb_settings_v1",
  goals: "mb_goals_v1",
  notifs: "mb_notifications_v1",
};

export function MoneyboxProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile>(SEED_USER);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [transactions, setTransactions] = useState<TransactionRecord[]>(SEED_TRANSACTIONS);
  const [settings, setSettings] = useState<RoundUpSettings>(SEED_SETTINGS);
  const [goals, setGoals] = useState<SavingsGoal[]>(SEED_GOALS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(SEED_NOTIFICATIONS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [lastSavedDelta, setLastSavedDelta] = useState<number | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const sUser = localStorage.getItem(STORAGE_KEYS.user);
        if (sUser) setUser(JSON.parse(sUser));
        const sAuth = localStorage.getItem(STORAGE_KEYS.auth);
        if (sAuth !== null) setIsAuthenticated(JSON.parse(sAuth));
        const sTx = localStorage.getItem(STORAGE_KEYS.tx);
        if (sTx) setTransactions(JSON.parse(sTx));
        const sSet = localStorage.getItem(STORAGE_KEYS.settings);
        if (sSet) setSettings(JSON.parse(sSet));
        const sGoals = localStorage.getItem(STORAGE_KEYS.goals);
        if (sGoals) setGoals(JSON.parse(sGoals));
        const sNotifs = localStorage.getItem(STORAGE_KEYS.notifs);
        if (sNotifs) setNotifications(JSON.parse(sNotifs));
      } catch {}
    });
  }, []);

  const persist = (key: string, val: unknown) => {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {}
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const pushNotification = (
    title: string,
    message: string,
    eventType: NotificationItem["eventType"]
  ) => {
    setNotifications((prev) => {
      const next: NotificationItem[] = [
        {
          id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          userId: user.id,
          title,
          message,
          eventType,
          isRead: false,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ];
      persist(STORAGE_KEYS.notifs, next);
      return next;
    });
  };

  const metrics = useMemo(() => computeSavingsMetrics(transactions), [transactions]);

  const login = async (email: string, password: string) => {
    if (!email.trim() || !password.trim()) {
      return { ok: false, error: "Please enter both email and password." };
    }
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { ok: false, error: error.message };
    }
    setIsAuthenticated(true);
    persist(STORAGE_KEYS.auth, true);
    showToast(`Welcome back, ${user.fullName}!`);
    return { ok: true };
  };

  const register = async (input: {
    fullName: string;
    email: string;
    password: string;
    monthlyIncomeRange?: string;
    primaryGoalName: string;
  }) => {
    if (!input.fullName.trim() || !input.email.trim() || input.password.length < 6) {
      return { ok: false, error: "Full name, valid email, and 6+ character password required." };
    }

    let userId = `usr-mb-${Date.now()}`;
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: input.email.trim(),
        password: input.password,
      });
      if (error) return { ok: false, error: error.message };
      if (data.user?.id) userId = data.user.id;
    }

    const newUser: UserProfile = {
      id: userId,
      fullName: input.fullName.trim(),
      email: input.email.trim(),
      monthlyIncomeRange: input.monthlyIncomeRange || "Prefer not to say",
      primaryGoalName: input.primaryGoalName.trim() || "Personal Savings",
      onboarded: false,
      createdAt: new Date().toISOString(),
    };
    setUser(newUser);
    persist(STORAGE_KEYS.user, newUser);
    setIsAuthenticated(true);
    persist(STORAGE_KEYS.auth, true);

    const initialGoal: SavingsGoal = {
      id: `goal-${Date.now()}`,
      userId,
      goalName: newUser.primaryGoalName,
      targetAmount: 10000,
      manualBoostAmount: 0,
      targetDate: new Date(Date.now() + 180 * 86400000).toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
    };
    const nextGoals = [initialGoal];
    setGoals(nextGoals);
    persist(STORAGE_KEYS.goals, nextGoals);
    setTransactions([]);
    persist(STORAGE_KEYS.tx, []);
    setNotifications([]);
    persist(STORAGE_KEYS.notifs, []);

    showToast("Account created! Configure your automatic round-up rules.");
    return { ok: true };
  };

  const sendPasswordReset = async (email: string) => {
    if (!email.trim()) return { ok: false, message: "Enter your registered email." };
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.resetPasswordForEmail(email.trim());
    }
    return {
      ok: true,
      message: `Password reset instructions dispatched to ${email.trim()}.`,
    };
  };

  const logout = () => {
    if (isSupabaseConfigured && supabase) {
      supabase.auth.signOut().catch(() => {});
    }
    setIsAuthenticated(false);
    persist(STORAGE_KEYS.auth, false);
    showToast("Logged out securely.");
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    const next = { ...user, ...updates };
    setUser(next);
    persist(STORAGE_KEYS.user, next);
    showToast("Profile updated.");
  };

  const resetDemoData = () => {
    setUser(SEED_USER);
    setTransactions(SEED_TRANSACTIONS);
    setSettings(SEED_SETTINGS);
    setGoals(SEED_GOALS);
    setNotifications(SEED_NOTIFICATIONS);
    setIsAuthenticated(true);
    persist(STORAGE_KEYS.user, SEED_USER);
    persist(STORAGE_KEYS.tx, SEED_TRANSACTIONS);
    persist(STORAGE_KEYS.settings, SEED_SETTINGS);
    persist(STORAGE_KEYS.goals, SEED_GOALS);
    persist(STORAGE_KEYS.notifs, SEED_NOTIFICATIONS);
    persist(STORAGE_KEYS.auth, true);
    showToast("Demo workspace restored.");
  };

  const updateSettings = (updates: Partial<RoundUpSettings>) => {
    const next = { ...settings, ...updates };
    setSettings(next);
    persist(STORAGE_KEYS.settings, next);
    showToast(
      next.isPaused
        ? "Automatic round-up savings paused."
        : `Round-up preference updated to next ₹${next.incrementRupees}.`
    );
  };

  const addTransaction = async (
    input: AddTransactionInput
  ): Promise<{ ok: boolean; savedAmount?: number; error?: string }> => {
    const key =
      input.idempotencyKey ||
      `tx-${input.name.trim()}-${input.originalAmount}-${input.transactionDate}-${Date.now()}`;

    if (transactions.some((t) => t.idempotencyKey === key)) {
      return { ok: false, error: "Duplicate transaction submission blocked." };
    }

    const amount = Number(input.originalAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      return { ok: false, error: "Amount must be greater than ₹0." };
    }

    let calc = calculateRoundUp(amount, settings, {
      todaySaved: metrics.todaySaved,
      monthSaved: metrics.monthSaved,
    });

    // Server-side validation & idempotency guard
    try {
      const resp = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount,
          settings,
          todaySaved: metrics.todaySaved,
          monthSaved: metrics.monthSaved,
          idempotencyKey: key,
          existingKeys: transactions.map((t) => t.idempotencyKey),
        }),
      });
      if (!resp.ok) {
        const errData = await resp.json();
        return { ok: false, error: errData.error || "Transaction validation failed." };
      }
      const verified = await resp.json();
      calc = {
        originalAmount: verified.originalAmount,
        roundedAmount: verified.roundedAmount,
        savingsAmount: verified.savingsAmount,
        wasCapped: verified.wasCapped,
        capReason: verified.capReason,
      };
    } catch {}

    const record: TransactionRecord = {
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      userId: user.id,
      idempotencyKey: key,
      name: input.name.trim(),
      originalAmount: calc.originalAmount,
      roundedAmount: calc.roundedAmount,
      savingsAmount: calc.savingsAmount,
      incrementApplied: settings.incrementRupees,
      category: input.category,
      paymentMethod: input.paymentMethod,
      description: input.description?.trim() || undefined,
      transactionDate: input.transactionDate,
      createdAt: new Date().toISOString(),
    };

    const nextTx = [record, ...transactions];
    setTransactions(nextTx);
    persist(STORAGE_KEYS.tx, nextTx);

    if (calc.savingsAmount > 0) {
      setLastSavedDelta(calc.savingsAmount);
      setTimeout(() => setLastSavedDelta(null), 2600);
      pushNotification(
        `${formatINR(calc.savingsAmount)} added to your Moneybox!`,
        `Your "${record.name}" spend (${formatINR(record.originalAmount)}) rounded up to ${formatINR(
          record.roundedAmount
        )}.`,
        "roundup"
      );

      // Check goal 50% / 100% milestone crossings
      const prevTotal = metrics.totalSaved;
      const newTotal = prevTotal + calc.savingsAmount;
      for (const g of goals) {
        const beforePct = ((prevTotal + g.manualBoostAmount) / g.targetAmount) * 100;
        const afterPct = ((newTotal + g.manualBoostAmount) / g.targetAmount) * 100;
        if (beforePct < 50 && afterPct >= 50 && afterPct < 100) {
          pushNotification(
            `Congratulations! 50% of "${g.goalName}" reached!`,
            `Your simulated Moneybox savings hit half of your ${formatINR(g.targetAmount)} target.`,
            "goal_milestone"
          );
        } else if (beforePct < 100 && afterPct >= 100) {
          pushNotification(
            `Goal Completed: "${g.goalName}"!`,
            `You reached 100% of your ${formatINR(g.targetAmount)} goal.`,
            "goal_milestone"
          );
        }
      }

      if (metrics.weekSaved < 200 && metrics.weekSaved + calc.savingsAmount >= 200) {
        pushNotification(
          `You have saved ${formatINR(metrics.weekSaved + calc.savingsAmount)} this week!`,
          "Consistent small round-ups are compounding nicely.",
          "weekly_milestone"
        );
      }

      showToast(`${formatINR(calc.savingsAmount)} added to your Moneybox!`);
    } else {
      showToast(calc.capReason || "Transaction recorded (₹0 rounded up).");
    }

    return { ok: true, savedAmount: calc.savingsAmount };
  };

  const updateTransaction = (
    id: string,
    updates: Partial<
      Pick<
        TransactionRecord,
        "name" | "originalAmount" | "category" | "paymentMethod" | "description" | "transactionDate"
      >
    >
  ) => {
    const next = transactions.map((tx) => {
      if (tx.id !== id) return tx;
      const newOrig =
        updates.originalAmount !== undefined ? Number(updates.originalAmount) : tx.originalAmount;
      const recalc = calculateRoundUp(newOrig, {
        ...settings,
        incrementRupees: tx.incrementApplied,
      });
      return {
        ...tx,
        ...updates,
        originalAmount: recalc.originalAmount,
        roundedAmount: recalc.roundedAmount,
        savingsAmount: recalc.savingsAmount,
      };
    });
    setTransactions(next);
    persist(STORAGE_KEYS.tx, next);
    showToast("Transaction updated & Moneybox recalculated.");
  };

  const deleteTransaction = (id: string) => {
    const target = transactions.find((t) => t.id === id);
    const next = transactions.filter((t) => t.id !== id);
    setTransactions(next);
    persist(STORAGE_KEYS.tx, next);
    if (target) {
      showToast(
        `Deleted "${target.name}" and reversed ${formatINR(target.savingsAmount)} from Moneybox.`
      );
    }
  };

  const createGoal = (input: {
    goalName: string;
    targetAmount: number;
    targetDate: string;
    manualBoostAmount?: number;
  }) => {
    const newGoal: SavingsGoal = {
      id: `goal-${Date.now()}`,
      userId: user.id,
      goalName: input.goalName.trim(),
      targetAmount: Math.max(100, Number(input.targetAmount)),
      manualBoostAmount: Math.max(0, Number(input.manualBoostAmount || 0)),
      targetDate: input.targetDate,
      createdAt: new Date().toISOString(),
    };
    const next = [newGoal, ...goals];
    setGoals(next);
    persist(STORAGE_KEYS.goals, next);
    showToast(`Created goal "${newGoal.goalName}".`);
  };

  const updateGoal = (id: string, updates: Partial<SavingsGoal>) => {
    const next = goals.map((g) => (g.id === id ? { ...g, ...updates } : g));
    setGoals(next);
    persist(STORAGE_KEYS.goals, next);
    showToast("Savings goal updated.");
  };

  const deleteGoal = (id: string) => {
    const next = goals.filter((g) => g.id !== id);
    setGoals(next);
    persist(STORAGE_KEYS.goals, next);
    showToast("Savings goal deleted.");
  };

  const markNotificationRead = (id: string) => {
    const next = notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n));
    setNotifications(next);
    persist(STORAGE_KEYS.notifs, next);
  };

  const markAllNotificationsRead = () => {
    const next = notifications.map((n) => ({ ...n, isRead: true }));
    setNotifications(next);
    persist(STORAGE_KEYS.notifs, next);
    showToast("All notifications marked read.");
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <MoneyboxContext.Provider
      value={{
        user,
        isAuthenticated,
        transactions,
        settings,
        goals,
        notifications,
        metrics,
        unreadCount,
        toastMessage,
        lastSavedDelta,
        showToast,
        login,
        register,
        sendPasswordReset,
        logout,
        updateProfile,
        resetDemoData,
        updateSettings,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        createGoal,
        updateGoal,
        deleteGoal,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </MoneyboxContext.Provider>
  );
}

export function useMoneybox() {
  const ctx = useContext(MoneyboxContext);
  if (!ctx) throw new Error("useMoneybox must be used within MoneyboxProvider");
  return ctx;
}
