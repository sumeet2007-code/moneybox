# MONEYBOX — Smart Automatic Savings App (India / INR)

**Spend normally. Save automatically. Watch your money grow.**

MONEYBOX is a working India-first automatic round-up savings prototype (using simulated virtual money and transactions) built with Next.js App Router, TypeScript, Tailwind CSS, and Supabase PostgreSQL.

---

## Automatic Round-Up Math (`src/lib/roundup.ts`)

`Savings = Rounded Amount - Actual Transaction Amount`

Verified examples across configurable increments (`₹10`, `₹20`, `₹50`, `₹100`):
- **₹180** with **₹20** increment → Rounded **₹200**, Saved **₹20**
- **₹470** with **₹20** increment → Rounded **₹480**, Saved **₹10**
- **₹470** with **₹50** increment → Rounded **₹500**, Saved **₹30**
- **₹850** with **₹100** increment → Rounded **₹900**, Saved **₹50**

Supports instant pause/resume plus optional daily and monthly maximum savings limits. Deleting a transaction automatically reverses its saved amount from the virtual ledger.

---

## Database & Supabase Setup

1. Copy `.env.example` to `.env.local` and provide `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
2. Execute [`supabase/migrations/001_initial_schema.sql`](./supabase/migrations/001_initial_schema.sql) in Supabase SQL Editor to create all 7 tables (`users`, `roundup_settings`, `transactions`, `savings`, `savings_goals`, `notifications`, `monthly_reports`), atomic `record_transaction_with_roundup` RPC, and user-scoped Row Level Security (`auth.uid() = user_id`).

---

## Local Verification & Commands

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
