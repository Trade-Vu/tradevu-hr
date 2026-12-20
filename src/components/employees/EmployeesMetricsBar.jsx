import React from "react";
import { Users, UserCheck, Sparkles, Calendar } from "lucide-react";

export default function EmployeesMetricsBar({
  stats = {},
  currentFilter = "all",
  onSelectFilter,
  isLoading = false,
}) {
  const total = stats.total ?? 0;
  const active = stats.active ?? 0;
  const onboarding = stats.onboarding ?? 0;
  const onLeave = stats.onLeave ?? 0;

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-[84px] rounded-xl bg-white border border-slate-200/80 animate-pulse"
          />
        ))}
      </div>
    );
  }

  const activePct = total > 0 ? Math.round((active / total) * 100) : 0;

  const items = [
    {
      id: "all",
      title: "Total Headcount",
      value: total,
      icon: Users,
    },
    {
      id: "ACTIVE",
      title: "Active",
      value: active,
      badge: total > 0 ? `${activePct}%` : null,
      icon: UserCheck,
    },
    {
      id: "PENDING_ONBOARDING",
      title: "In Onboarding",
      value: onboarding,
      icon: Sparkles,
    },
    {
      id: "ON_LEAVE",
      title: "Out on Leave",
      value: onLeave,
      icon: Calendar,
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {items.map((item) => {
        const Icon = item.icon;
        const isSelected = currentFilter === item.id;

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectFilter?.(item.id)}
            className={`text-left w-full rounded-xl border bg-white p-4 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/15 ${
              isSelected
                ? "border-slate-900 bg-slate-50/60 ring-1 ring-slate-900/5"
                : "border-slate-200/80 hover:border-slate-300"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 truncate">
                {item.title}
              </span>
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isSelected ? "text-slate-900" : "text-slate-400"
                }`}
              />
            </div>

            <div className="mt-2.5 flex items-baseline gap-2">
              <span className="text-2xl font-bold font-heading tabular-nums tracking-tight text-slate-900 leading-none">
                {item.value}
              </span>
              {item.badge && (
                <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-md tabular-nums">
                  {item.badge}
                </span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
