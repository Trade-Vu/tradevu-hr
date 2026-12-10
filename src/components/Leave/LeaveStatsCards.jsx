import React from "react";
import { CardSpotlight } from "@/components/ui/card-spotlight";
import { isPendingLeaveStatus, normalizeLeaveStatus, LEAVE_STATUS } from "@/lib/leaveStatus";
import { motion } from "framer-motion";

export const StatsSkeleton = () => (
  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
    {Array(3).fill(0).map((_, i) => (
      <div key={i} className="rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 animate-pulse">
        <div className="w-24 h-3 rounded bg-slate-100" />
        <div className="w-12 h-7 mt-2 rounded bg-slate-100" />
        <div className="w-28 h-2.5 mt-2 rounded bg-slate-100" />
      </div>
    ))}
  </div>
);

const isInCurrentMonth = (dateVal) => {
  if (!dateVal) return false;
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return false;
  const now = new Date();
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
};

export default function LeaveStatsCards({
  requests = [],
  totalRequests,
  isLoading = false,
  itemVariants,
}) {
  if (isLoading) {
    return <StatsSkeleton />;
  }

  const pendingCount = requests.filter((l) => isPendingLeaveStatus(l.status)).length;
  const approvedThisMonthCount = requests.filter(
    (l) =>
      normalizeLeaveStatus(l.status) === LEAVE_STATUS.APPROVED &&
      isInCurrentMonth(l.reviewedAt || l.start_date || l.startDate || l.createdAt)
  ).length;
  const totalCount = typeof totalRequests === "number" ? totalRequests : requests.length;

  const stats = [
    {
      label: "Pending Approvals",
      value: pendingCount,
      hint: pendingCount === 0 ? "All caught up" : "Awaiting review",
    },
    {
      label: "Approved This Month",
      value: approvedThisMonthCount,
      hint: "Current calendar month",
    },
    {
      label: "Total Requests",
      value: totalCount,
      hint: "Across all statuses",
    },
  ];

  return (
    <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {stats.map((stat) => (
        <CardSpotlight
          key={stat.label}
          radius={220}
          color="rgba(79, 70, 229, 0.05)"
          borderColor="rgba(79, 70, 229, 0.2)"
          className="rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm"
        >
          <p className="text-xs font-medium text-slate-500">{stat.label}</p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-900 font-heading tabular-nums">
            {stat.value}
          </p>
          <p className="mt-1.5 text-[11px] text-slate-400">{stat.hint}</p>
        </CardSpotlight>
      ))}
    </motion.div>
  );
}
