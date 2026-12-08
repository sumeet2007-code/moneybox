import type { Metadata } from "next";
import React, { Suspense } from "react";
import "./globals.css";
import { MoneyboxProvider } from "@/lib/store";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Toast } from "@/components/Toast";

export const metadata: Metadata = {
  title: "MONEYBOX — Smart Automatic Savings App (India)",
  description:
    "Spend normally. Save automatically. Automatic INR round-up savings prototype.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#080808] text-white flex flex-col">
        <Suspense fallback={<div className="p-8 text-sm text-[#A0A0A0]">Loading MONEYBOX...</div>}>
          <MoneyboxProvider>
            <Navbar />
            <main className="flex-1 pb-16 md:pb-0">{children}</main>
            <Footer />
            <Toast />
          </MoneyboxProvider>
        </Suspense>
      </body>
    </html>
  );
}
