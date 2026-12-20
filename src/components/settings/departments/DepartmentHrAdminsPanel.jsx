import React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, Mail, Send, ShieldCheck, UserPlus } from "lucide-react";

export default function DepartmentHrAdminsPanel({
  hrAdminsList,
  currentUserRole,
  onOpenInviteHR,
  onResendHRInvite,
  onViewProfile,
}) {
  const canInviteHrAdmin = currentUserRole === "SUPER_ADMIN";

  return (
    <div className="mb-6 p-4 sm:p-5 bg-gradient-to-br from-indigo-50/50 via-slate-50 to-violet-50/30 rounded-2xl border border-indigo-100">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-600" />
            <h3 className="text-base font-bold text-slate-900">HR Administrators</h3>
            <Badge variant="outline" className="bg-white text-indigo-700 border-indigo-200 text-xs">
              {hrAdminsList.length} Total
            </Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Team members with full HR Administrator and workflow approval access across Tradevu HR.
          </p>
        </div>
        {canInviteHrAdmin && (
          <Button
            size="sm"
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs h-8 shadow-xs shrink-0"
            onClick={onOpenInviteHR}
          >
            <UserPlus className="w-3.5 h-3.5 mr-1.5" />
            Invite HR Admin
          </Button>
        )}
      </div>

      <div className="space-y-2.5">
        {hrAdminsList.length === 0 ? (
          <p className="text-xs text-slate-500 italic p-3 bg-white rounded-lg border border-slate-100">
            No HR Administrators found. Click Invite HR Admin to add one.
          </p>
        ) : (
          hrAdminsList.map((admin) => {
            const initials = (admin.fullName || admin.email)
              .split(" ")
              .map((n) => n[0])
              .join("")
              .substring(0, 2)
              .toUpperCase();
            return (
              <div
                key={admin.email}
                className="flex items-center justify-between p-3.5 bg-white rounded-xl border border-slate-200/80 shadow-xs hover:border-indigo-200 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex items-center justify-center w-10 h-10 text-xs font-bold text-indigo-700 rounded-full bg-indigo-50 border border-indigo-100 shrink-0">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-slate-900 truncate">{admin.fullName}</span>
                      {admin.isActive ? (
                        <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] font-semibold px-2 py-0.5">
                          Active
                        </Badge>
                      ) : (
                        <Badge className="bg-amber-50 text-amber-700 border-amber-200 text-[10px] font-semibold px-2 py-0.5 flex items-center gap-1">
                          <Clock className="w-2.5 h-2.5" />
                          Invite Pending
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5 flex-wrap">
                      <span className="flex items-center gap-1 truncate">
                        <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                        {admin.email}
                      </span>
                      <span>•</span>
                      <span className="truncate">{admin.jobTitle || "Head of People"}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 ml-3">
                  {canInviteHrAdmin && !admin.isActive && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-amber-800 border-amber-300 hover:bg-amber-100 font-semibold text-xs h-8"
                      onClick={() => onResendHRInvite(admin)}
                    >
                      <Send className="w-3 h-3 mr-1.5" />
                      Resend Invite
                    </Button>
                  )}
                  {admin.employeeId && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-slate-600 hover:text-slate-900 text-xs h-8"
                      onClick={() => onViewProfile(admin.employeeId)}
                    >
                      Profile
                    </Button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
