import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, ExternalLink, Send, ShieldCheck, Trash2, UserPlus } from "lucide-react";

export function isDefaultHrDepartment(dept) {
  const name = dept?.name?.trim().toLowerCase();
  return name === "human resources" || name === "hr";
}

export default function DepartmentCard({
  dept,
  currentUserRole,
  hrAdminsList,
  activeHrCount,
  pendingHrCount,
  approvePending,
  deletePending,
  onApprove,
  onDelete,
  onViewDetails,
  onOpenInviteHR,
  onResendHRInvite,
}) {
  const isDefaultDept = isDefaultHrDepartment(dept);

  return (
    <Card className="border-slate-200">
      <CardHeader className="pb-4 bg-slate-50">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <CardTitle className="text-lg">{dept.name}</CardTitle>
              {isDefaultDept && (
                <Badge
                  variant="outline"
                  className="text-[11px] font-semibold text-indigo-700 bg-indigo-50 border-indigo-200"
                >
                  Default
                </Badge>
              )}
              {isDefaultDept && pendingHrCount > 0 && (
                <Badge className="text-[10px] font-medium bg-amber-100 text-amber-800 border-amber-300 hover:bg-amber-100">
                  {pendingHrCount} Pending Invite{pendingHrCount > 1 ? "s" : ""}
                </Badge>
              )}
            </div>
            <p className="text-sm text-slate-500">Code: {dept.code || "N/A"}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            {dept.status === "PENDING" && (
              <Badge className="text-orange-700 bg-orange-100">Pending Approval</Badge>
            )}
            <div className="flex gap-2">
              {dept.status === "PENDING" && currentUserRole === "SUPER_ADMIN" && (
                <Button size="sm" onClick={() => onApprove(dept.id)} disabled={approvePending}>
                  Approve
                </Button>
              )}
              {isDefaultDept && currentUserRole === "SUPER_ADMIN" && (
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 text-xs font-semibold text-indigo-600 bg-white border-indigo-200 hover:bg-indigo-50 shadow-xs"
                  onClick={onOpenInviteHR}
                >
                  <UserPlus className="w-3.5 h-3.5 mr-1" />
                  Invite HR
                </Button>
              )}
              {!isDefaultDept && (
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => onDelete(dept)}
                  disabled={deletePending}
                  title="Delete department"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4">
        {isDefaultDept && (
          <div className="mb-4 pb-3 border-b border-slate-100">
            <div className="flex items-center justify-between mb-2">
              <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase tracking-wider">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                HR Admins ({hrAdminsList.length})
              </span>
              <span className="text-[11px] font-medium text-slate-500">
                {activeHrCount} Active{pendingHrCount > 0 ? ` • ${pendingHrCount} Pending` : ""}
              </span>
            </div>

            {pendingHrCount > 0 && (
              <div className="p-2.5 bg-amber-50/90 border border-amber-200 rounded-lg text-xs space-y-1.5 mb-2">
                <p className="text-[11px] font-semibold text-amber-900 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-amber-600" />
                  Pending Invites awaiting acceptance
                </p>
                {hrAdminsList
                  .filter((h) => !h.isActive)
                  .slice(0, 2)
                  .map((h) => (
                    <div
                      key={h.email}
                      className="flex items-center justify-between bg-white/90 px-2 py-1 rounded border border-amber-200/70 text-[11px]"
                    >
                      <div className="truncate max-w-[150px]">
                        <p className="font-semibold text-slate-800 truncate">{h.fullName || h.email}</p>
                        <p className="text-slate-500 text-[10px] truncate">{h.email}</p>
                      </div>
                      {currentUserRole === "SUPER_ADMIN" && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-6 text-[10px] text-amber-900 border-amber-300 hover:bg-amber-100 font-semibold px-2"
                          onClick={() => onResendHRInvite(h)}
                        >
                          <Send className="w-2.5 h-2.5 mr-1" />
                          Resend
                        </Button>
                      )}
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        <h4 className="mb-2 text-sm font-semibold text-slate-700">
          Employees ({dept.employees?.length || 0})
        </h4>
        <div className="space-y-2">
          {dept.employees?.slice(0, 3).map((emp) => (
            <div
              key={emp.id}
              className="flex items-center justify-between p-2 bg-white border rounded border-slate-100"
            >
              <div>
                <p className="text-sm font-medium">{emp.fullName}</p>
                <p className="text-xs text-slate-500">{emp.jobTitle}</p>
              </div>
              {emp.id === dept.headEmployeeId && (
                <Badge className="text-blue-700 border-blue-200 bg-blue-50">Dept Head</Badge>
              )}
            </div>
          ))}
          {!dept.employees?.length && <p className="text-xs text-slate-400">No employees assigned.</p>}
          {dept.employees?.length > 3 && (
            <p className="py-1 text-xs text-center text-slate-500">
              ...and {dept.employees.length - 3} more
            </p>
          )}
        </div>
        <Button
          variant="outline"
          className="w-full mt-4 text-indigo-600 bg-white border-indigo-100 hover:bg-indigo-50 hover:text-indigo-700"
          onClick={() => onViewDetails(dept.id)}
        >
          View Details <ExternalLink className="w-3.5 h-3.5 ml-2" />
        </Button>
      </CardContent>
    </Card>
  );
}
