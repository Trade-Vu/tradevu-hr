import React from "react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { ArrowRight, Banknote, CheckCircle2, Loader2, ShieldAlert } from "lucide-react";
import { EmptyState } from "./ApprovalsUIComponents";

const money = (v) => `₦${(v || 0).toLocaleString()}`;
const safeFormat = (v, fmt) => {
  if (!v) return "—";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? "—" : format(d, fmt);
};

function Stat({ label, value, tone = "text-slate-900" }) {
  return (
    <div className="min-w-0">
      <span className="text-[11px] text-slate-400 block">{label}</span>
      <span className={`text-sm font-semibold tabular-nums ${tone}`}>{value}</span>
    </div>
  );
}

export default function PayrollApprovalsTab({
  payrollRuns = [],
  onApprove,
  isApproving = false,
  canApprove = true,
}) {
  const navigate = useNavigate();

  if (payrollRuns.length === 0) {
    return <EmptyState message="No payroll runs awaiting approval." icon={Banknote} />;
  }

  return (
    <div className="rounded-xl border border-slate-200/80 bg-white divide-y divide-slate-100 overflow-hidden">
      {payrollRuns.map((run) => {
        const runId = run._id || run.id;
        const monthLabel = run.month ? safeFormat(`${run.month}-01`, "MMMM yyyy") : "Unknown month";

        return (
          <div key={runId} className="px-4 py-4 space-y-3 hover:bg-slate-50/50 transition-colors">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <h4 className="text-sm font-semibold text-slate-900">{monthLabel}</h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  {run.employeeCount || 0} employees · {safeFormat(run.periodStart, "MMM d")} –{" "}
                  {safeFormat(run.periodEnd, "MMM d, yyyy")}
                </p>
              </div>
              <div className="flex items-center gap-2 self-end sm:self-auto">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate("/payroll")}
                  className="h-8 px-3 text-xs rounded-lg border-slate-200 text-slate-700 gap-1 cursor-pointer"
                >
                  Inspect <ArrowRight className="w-3 h-3" />
                </Button>
                {canApprove ? (
                  <Button
                    size="sm"
                    disabled={isApproving}
                    onClick={() => onApprove(runId)}
                    className="h-8 px-3.5 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-white gap-1.5 cursor-pointer"
                  >
                    {isApproving ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    )}
                    Approve
                  </Button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600 bg-slate-50 border border-slate-200/80 px-2.5 py-1 rounded-full">
                    <ShieldAlert className="w-3 h-3 text-slate-400" /> Super or Finance Admin only
                  </span>
                )}
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 px-3 py-2.5 rounded-lg bg-slate-50/70 border border-slate-100">
              <Stat label="Gross" value={money(run.totalGross)} />
              <Stat label="Deductions" value={money(run.totalDeductions)} tone="text-slate-600" />
              <Stat label="Net pay" value={money(run.totalNet)} />
              <Stat label="Pay date" value={run.payDate ? safeFormat(run.payDate, "MMM d, yyyy") : "Standard"} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
