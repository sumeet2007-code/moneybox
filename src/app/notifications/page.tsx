"use client";

import React from "react";
import { Bell, CheckCheck } from "lucide-react";
import { useMoneybox } from "@/lib/store";

export default function NotificationsPage() {
  const { notifications, unreadCount, markNotificationRead, markAllNotificationsRead } =
    useMoneybox();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#F5C431]">
            <Bell className="h-3.5 w-3.5" /> Savings Alerts
          </span>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Notifications</h1>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#292929] bg-[#151515] px-4 py-2 text-xs font-semibold text-[#F5C431] hover:border-[#F5C431]"
          >
            <CheckCheck className="h-4 w-4" /> Mark All Read ({unreadCount})
          </button>
        )}
      </div>

      <div className="space-y-3">
        {notifications.length === 0 ? (
          <div className="mb-card p-10 text-center text-sm text-[#A0A0A0]">
            You&apos;re all caught up! New round-up and goal milestone alerts will appear here.
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className={`mb-card p-5 flex items-start justify-between gap-4 ${
                !n.isRead ? "border-[#F5C431]/40" : ""
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  {!n.isRead && <span className="h-2 w-2 rounded-full bg-[#F5C431]" />}
                  <h2 className="text-sm font-bold text-white">{n.title}</h2>
                </div>
                <p className="mt-1 text-sm text-[#A0A0A0]">{n.message}</p>
                <span className="mt-2 block text-[11px] text-[#666]">
                  {new Date(n.createdAt).toLocaleString("en-IN")}
                </span>
              </div>

              {!n.isRead && (
                <button
                  type="button"
                  onClick={() => markNotificationRead(n.id)}
                  className="shrink-0 rounded-xl border border-[#292929] px-3 py-1.5 text-xs font-medium text-[#F5C431] hover:border-[#F5C431]"
                >
                  Mark Read
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
