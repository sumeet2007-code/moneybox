-- MONEYBOX — Smart Automatic Savings App (India / INR)
-- Simulated virtual round-up ledger with Row Level Security & Atomic RPC operations

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. USERS
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  monthly_income_range TEXT,
  primary_goal_name TEXT DEFAULT 'Emergency Fund',
  onboarded BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. ROUNDUP_SETTINGS
CREATE TABLE IF NOT EXISTS public.roundup_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  increment_rupees INTEGER NOT NULL DEFAULT 20 CHECK (increment_rupees IN (10, 20, 50, 100)),
  is_paused BOOLEAN NOT NULL DEFAULT FALSE,
  daily_limit NUMERIC(12, 2) CHECK (daily_limit IS NULL OR daily_limit > 0),
  monthly_limit NUMERIC(12, 2) CHECK (monthly_limit IS NULL OR monthly_limit > 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. TRANSACTIONS
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  idempotency_key TEXT NOT NULL,
  name TEXT NOT NULL,
  original_amount NUMERIC(12, 2) NOT NULL CHECK (original_amount > 0),
  rounded_amount NUMERIC(12, 2) NOT NULL CHECK (rounded_amount >= original_amount),
  savings_amount NUMERIC(12, 2) NOT NULL CHECK (savings_amount >= 0),
  category TEXT NOT NULL CHECK (category IN ('Food', 'Coffee', 'Shopping', 'Travel', 'Groceries', 'Entertainment', 'Bills', 'Other')),
  payment_method TEXT NOT NULL,
  description TEXT,
  transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, idempotency_key)
);

-- 4. SAVINGS (Virtual Ledger Entries linked to Transactions)
CREATE TABLE IF NOT EXISTS public.savings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  transaction_id UUID NOT NULL UNIQUE REFERENCES public.transactions(id) ON DELETE CASCADE,
  amount NUMERIC(12, 2) NOT NULL CHECK (amount >= 0),
  recorded_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. SAVINGS_GOALS
CREATE TABLE IF NOT EXISTS public.savings_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  goal_name TEXT NOT NULL,
  target_amount NUMERIC(12, 2) NOT NULL CHECK (target_amount > 0),
  allocated_base_amount NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (allocated_base_amount >= 0),
  target_date DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('roundup', 'weekly_milestone', 'goal_milestone', 'system')),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. MONTHLY_REPORTS
CREATE TABLE IF NOT EXISTS public.monthly_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  report_month TEXT NOT NULL, -- YYYY-MM
  total_spending NUMERIC(12, 2) NOT NULL DEFAULT 0,
  total_saved NUMERIC(12, 2) NOT NULL DEFAULT 0,
  transaction_count INTEGER NOT NULL DEFAULT 0,
  generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, report_month)
);

-- INDEXES
CREATE INDEX IF NOT EXISTS idx_tx_user_date ON public.transactions(user_id, transaction_date DESC);
CREATE INDEX IF NOT EXISTS idx_savings_user_date ON public.savings(user_id, recorded_date DESC);
CREATE INDEX IF NOT EXISTS idx_goals_user ON public.savings_goals(user_id);
CREATE INDEX IF NOT EXISTS idx_notif_user ON public.notifications(user_id, created_at DESC);

-- ATOMIC TRANSACTION + ROUND-UP LEDGER FUNCTION (Prevents Duplicate Submissions)
CREATE OR REPLACE FUNCTION public.record_transaction_with_roundup(
  p_idempotency_key TEXT,
  p_name TEXT,
  p_original_amount NUMERIC,
  p_rounded_amount NUMERIC,
  p_savings_amount NUMERIC,
  p_category TEXT,
  p_payment_method TEXT,
  p_description TEXT,
  p_transaction_date DATE
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_tx_id UUID;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  INSERT INTO public.transactions (
    user_id, idempotency_key, name, original_amount, rounded_amount, savings_amount,
    category, payment_method, description, transaction_date
  ) VALUES (
    v_user_id, p_idempotency_key, p_name, p_original_amount, p_rounded_amount, p_savings_amount,
    p_category, p_payment_method, p_description, p_transaction_date
  )
  RETURNING id INTO v_tx_id;

  IF p_savings_amount > 0 THEN
    INSERT INTO public.savings (user_id, transaction_id, amount, recorded_date)
    VALUES (v_user_id, v_tx_id, p_savings_amount, p_transaction_date);
  END IF;

  RETURN v_tx_id;
END;
$$;

-- ROW LEVEL SECURITY
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roundup_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.savings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.savings_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.monthly_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_own_select" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "users_own_update" ON public.users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "users_own_insert" ON public.users FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "settings_own_all" ON public.roundup_settings FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "tx_own_all" ON public.transactions FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "savings_own_all" ON public.savings FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "goals_own_all" ON public.savings_goals FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "notif_own_all" ON public.notifications FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "reports_own_all" ON public.monthly_reports FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
