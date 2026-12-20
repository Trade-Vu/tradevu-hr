import React, { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Calendar, Loader2, Mail, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import { employeesApi } from "@/api";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  canResendEmployeeInvite,
  formatEmploymentType,
  getEmployeeInitials,
  getEmployeeStatusMeta,
  isEmployeeOnboarding,
} from "./employeeDisplayUtils";

export default function EmployeeCard({ employee, onOpenDetail }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isResending, setIsResending] = useState(false);
  const canManageInvites =
    ["HR_ADMIN", "SUPER_ADMIN"].includes(user?.role) ||
    Boolean(user?.isOrgOwner || user?.is_organization_owner);

  const statusMeta = getEmployeeStatusMeta(
    employee.employment_status || employee.employmentStatus
  );
  const employmentTypeLabel = formatEmploymentType(
    employee.employment_type || employee.employmentType
  );
  const showOnboardingBar = isEmployeeOnboarding(employee);
  const canShowResend = canResendEmployeeInvite(employee, canManageInvites);
  const progress = Number(employee.progress_percentage ?? 0);
  const hasFooter = Boolean(employmentTypeLabel || canShowResend);
  const hasValidStartDate =
    employee.start_date && !isNaN(new Date(employee.start_date).getTime());

  const handleResend = async (e) => {
    e.stopPropagation();
    try {
      setIsResending(true);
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
      setIsResending(false);
    }
  };

  return (
    <div
      onClick={() => onOpenDetail?.(employee)}
      className="h-full bg-white border border-slate-200/80 rounded-xl hover:border-slate-300 transition-colors p-5 flex flex-col cursor-pointer"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {employee.avatar_url ? (
            <img
              src={employee.avatar_url}
              alt={employee.full_name}
              className="w-10 h-10 rounded-full object-cover border border-slate-200/80 shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-700 font-semibold text-sm shrink-0">
              {getEmployeeInitials(employee.full_name)}
            </div>
          )}
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-slate-900 truncate">
              {employee.full_name}
            </h3>
            <p className="text-xs text-slate-500 truncate">
              {employee.job_title || "Team Member"}
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border whitespace-nowrap shrink-0 ${statusMeta.badge}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusMeta.dot}`} />
          <span>{statusMeta.label}</span>
        </span>
      </div>

      {/* Metadata */}
      <div className="mt-4 space-y-2 text-xs text-slate-500">
        {(employee.department_name || employee.employeeCode) && (
          <div className="flex items-center gap-1.5 text-slate-600 min-w-0">
            <span className="truncate font-medium">
              {employee.department_name || "Unassigned"}
            </span>
            {employee.employeeCode && (
              <>
                <span className="text-slate-300">·</span>
                <span className="font-mono text-[11px] text-slate-400 shrink-0">
                  {employee.employeeCode}
                </span>
              </>
            )}
          </div>
        )}

        <div className="flex items-center gap-2 min-w-0">
          <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="truncate">{employee.email}</span>
        </div>

        {employee.phone && (
          <div className="flex items-center gap-2 min-w-0">
            <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate tabular-nums">{employee.phone}</span>
          </div>
        )}

        {hasValidStartDate && (
          <div className="flex items-center gap-2 min-w-0">
            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>Joined {format(new Date(employee.start_date), "MMM d, yyyy")}</span>
          </div>
        )}
      </div>

      {/* Onboarding Progress (only shown when onboarding) */}
      {showOnboardingBar && (
        <div className="mt-4 space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-400 font-medium">Onboarding</span>
            <span className="font-semibold text-slate-700 tabular-nums">{progress}%</span>
          </div>
          <Progress value={progress} className="h-1.5 bg-slate-100" />
        </div>
      )}

      {/* Conditional Footer */}
      {hasFooter && (
        <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          {employmentTypeLabel ? (
            <span className="text-[11px] font-medium text-slate-500">
              {employmentTypeLabel}
            </span>
          ) : (
            <span />
          )}

          {canShowResend && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={isResending}
              onClick={handleResend}
              className="h-7 px-2.5 text-[11px] font-medium border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-slate-900 rounded-lg cursor-pointer"
            >
              {isResending ? (
                <Loader2 className="w-3 h-3 mr-1 animate-spin" />
              ) : (
                <Send className="w-3 h-3 mr-1" />
              )}
              Resend Invite
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
