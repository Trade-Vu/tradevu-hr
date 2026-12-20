import React, { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { ChevronRight, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { employeesApi } from "@/api";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  canResendEmployeeInvite,
  getEmployeeInitials,
  getEmployeeStatusMeta,
  isEmployeeOnboarding,
} from "./employeeDisplayUtils";

function formatJoinedDate(dateValue) {
  if (!dateValue) return "—";
  const parsed = new Date(dateValue);
  if (isNaN(parsed.getTime())) return "—";
  return format(parsed, "MMM d, yyyy");
}

function StatusPill({ status }) {
  const meta = getEmployeeStatusMeta(status);
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border whitespace-nowrap ${meta.badge}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${meta.dot}`} />
      <span>{meta.label}</span>
    </span>
  );
}

export default function EmployeeTable({
  employees = [],
  isLoading = false,
  onOpenDetail,
  canManageInvites = false,
}) {
  const queryClient = useQueryClient();
  const [resendingId, setResendingId] = useState(null);

  const handleResend = async (e, employee) => {
    e.stopPropagation();
    try {
      setResendingId(employee.id);
      const res = await employeesApi.resendInvite(employee.id);
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      queryClient.invalidateQueries({ queryKey: ["paginatedEmployees"] });
      if (res?.emailSent === false && res?.inviteUrl) {
        toast.warning(res.message, {
          action: {
            label: "Copy Link",
            onClick: () => {
              navigator.clipboard?.writeText(res.inviteUrl);
              toast.success("Invite link copied to clipboard!");
            },
          },
          duration: 10000,
        });
      } else {
        toast.success(res?.message || `Invitation resent successfully to ${employee.email}!`);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || "Failed to resend invite.");
    } finally {
      setResendingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="divide-y divide-slate-100">
        {Array(5)
          .fill(0)
          .map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-5 py-4 animate-pulse">
              <div className="w-9 h-9 rounded-full bg-slate-100 shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3.5 w-40 bg-slate-100 rounded" />
                <div className="h-3 w-52 bg-slate-100 rounded" />
              </div>
              <div className="hidden md:block h-4 w-16 bg-slate-100 rounded" />
              <div className="h-5 w-24 bg-slate-100 rounded-full" />
              <div className="hidden lg:block h-3 w-20 bg-slate-100 rounded" />
            </div>
          ))}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-50/70 border-b border-slate-200/70">
            <th className="py-3 pl-5 pr-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Employee
            </th>
            <th className="hidden md:table-cell py-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              ID
            </th>
            <th className="py-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Role &amp; Department
            </th>
            <th className="py-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Status
            </th>
            <th className="hidden lg:table-cell py-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Onboarding
            </th>
            <th className="hidden xl:table-cell py-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Joined
            </th>
            <th className="py-3 pl-3 pr-5 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {employees.map((employee) => {
            const statusValue = employee.employment_status || employee.employmentStatus || "ACTIVE";
            const statusUpper = String(statusValue).toUpperCase();
            const showProgress = isEmployeeOnboarding(employee);
            const isCompleted =
              statusUpper === "ACTIVE" || statusUpper === "ON_LEAVE" || statusUpper === "PROBATION";
            const showResend = canResendEmployeeInvite(employee, canManageInvites);
            const progress = Number(employee.progress_percentage ?? 0);

            return (
              <tr
                key={employee.id}
                onClick={() => onOpenDetail?.(employee)}
                className="group hover:bg-slate-50/70 transition-colors cursor-pointer"
              >
                <td className="py-3.5 pl-5 pr-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {employee.avatar_url ? (
                      <img
                        src={employee.avatar_url}
                        alt={employee.full_name}
                        className="w-9 h-9 rounded-full object-cover border border-slate-200/80 shrink-0"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-700 font-semibold text-xs shrink-0">
                        {getEmployeeInitials(employee.full_name)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {employee.full_name}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{employee.email}</p>
                    </div>
                  </div>
                </td>

                <td className="hidden md:table-cell py-3.5 px-3 whitespace-nowrap">
                  <span className="text-[11px] font-mono text-slate-500">
                    {employee.employeeCode || "—"}
                  </span>
                </td>

                <td className="py-3.5 px-3">
                  <p className="text-xs font-medium text-slate-800 truncate max-w-[200px]">
                    {employee.job_title || "—"}
                  </p>
                  <p className="text-xs text-slate-400 truncate max-w-[200px]">
                    {employee.department_name || "Unassigned"}
                  </p>
                </td>

                <td className="py-3.5 px-3 whitespace-nowrap">
                  <StatusPill status={statusValue} />
                </td>

                <td className="hidden lg:table-cell py-3.5 px-3 whitespace-nowrap">
                  {showProgress ? (
                    <div className="flex items-center gap-2">
                      <Progress value={progress} className="w-16 h-1.5 bg-slate-100" />
                      <span className="text-[11px] font-medium text-slate-600 tabular-nums">
                        {progress}%
                      </span>
                    </div>
                  ) : isCompleted ? (
                    <span className="text-xs font-medium text-emerald-700">Completed</span>
                  ) : (
                    <span className="text-xs text-slate-400">—</span>
                  )}
                </td>

                <td className="hidden xl:table-cell py-3.5 px-3 whitespace-nowrap text-xs text-slate-500 tabular-nums">
                  {formatJoinedDate(employee.start_date)}
                </td>

                <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-2">
                    {showResend && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={resendingId === employee.id}
                        onClick={(e) => handleResend(e, employee)}
                        className="h-7 px-2.5 text-[11px] font-medium border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-slate-900 rounded-lg cursor-pointer"
                      >
                        {resendingId === employee.id ? (
                          <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                        ) : (
                          <Send className="w-3 h-3 mr-1" />
                        )}
                        Resend Invite
                      </Button>
                    )}
                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-600 transition-colors" />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
