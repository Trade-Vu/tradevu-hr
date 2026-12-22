import React, { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { CalendarRange, CheckCircle2, Clock, Loader2, Paperclip, XCircle } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { ApprovalsSkeleton, EmployeeAvatar, EmptyState, formatRelativeAge, safeDate } from './ApprovalsUIComponents';
import LeaveApprovalDetailSheet, { LeaveStageDots } from './LeaveApprovalDetailSheet';
import {
  buildLeaveStageSteps,
  evaluateLeaveApprovalAccess,
  filterLeaveRequests,
  getHandoverUrl,
  getLeaveEmployeeName,
} from './leaveApprovalHelpers';

export default function LeaveApprovalsTab({
  loading,
  pendingLeaves,
  getEmployeeName,
  getEmployeeDept,
  onLeaveAction,
  isApprovingLeave,
  leaveAppVars,
  searchQuery = '',
  actionableOnly = false,
}) {
  const { user } = useAuth();
  const [detailId, setDetailId] = useState(null);

  const ctx = useMemo(
    () => ({
      user,
      isSuperAdmin: user?.role === 'SUPER_ADMIN' || Boolean(user?.isOrgOwner),
      isHrAdmin: user?.role === 'HR_ADMIN',
      isManager: user?.role === 'MANAGER',
      currentEmployeeId: user?.employeeId?._id || user?.employeeId?.id || user?.employeeId,
    }),
    [user]
  );

  const accessById = useMemo(() => {
    const map = new Map();
    (pendingLeaves || []).forEach((leave) =>
      map.set(String(leave.id || leave._id), evaluateLeaveApprovalAccess(leave, ctx))
    );
    return map;
  }, [pendingLeaves, ctx]);

  const getName = (leave) => getLeaveEmployeeName(leave, getEmployeeName);
  const getDept = (leave) => {
    const dept = leave.employee?.department?.name || getEmployeeDept?.(leave.employeeId);
    return dept && dept !== 'No Dept' ? dept : '';
  };

  const visibleLeaves = filterLeaveRequests(pendingLeaves || [], {
    searchQuery,
    actionableOnly,
    accessById,
    getName,
    getDept,
  });

  if (loading) return <ApprovalsSkeleton />;

  if (!pendingLeaves?.length) {
    return <EmptyState message="No pending leave requests." icon={CalendarRange} />;
  }

  if (visibleLeaves.length === 0) {
    return (
      <EmptyState
        message={actionableOnly ? 'Nothing is waiting on you right now.' : 'No leave requests match your search.'}
        description={actionableOnly ? 'Switch to "All pending" to see requests at other stages.' : undefined}
        icon={CalendarRange}
      />
    );
  }

  const detailLeave = detailId
    ? (pendingLeaves || []).find((l) => String(l.id || l._id) === detailId)
    : null;
  const isApprovingThis = (leave) => isApprovingLeave && leaveAppVars?.id === (leave.id || leave._id);

  return (
    <>
      <div className="rounded-xl border border-slate-200/80 bg-white divide-y divide-slate-100 overflow-hidden">
        {visibleLeaves.map((leave) => {
          const id = String(leave.id || leave._id);
          const access = accessById.get(id);
          const name = getName(leave);
          const dept = getDept(leave);
          const hasDocs = Boolean(getHandoverUrl(leave) || leave.attachmentUrl);

          return (
            <div
              key={id}
              role="button"
              tabIndex={0}
              onClick={() => setDetailId(id)}
              onKeyDown={(e) => e.key === 'Enter' && setDetailId(id)}
              className="flex flex-col md:flex-row md:items-center justify-between gap-3 px-4 py-3.5 hover:bg-slate-50/70 transition-colors cursor-pointer focus-visible:outline-none focus-visible:bg-slate-50"
            >
              <div className="flex items-start gap-3 min-w-0">
                <EmployeeAvatar name={name} />
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-sm font-semibold text-slate-900 truncate">{name}</h4>
                    {leave.leaveTypeName && (
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                        {leave.leaveTypeName}
                      </span>
                    )}
                    <LeaveStageDots steps={buildLeaveStageSteps(leave)} />
                  </div>
                  <p className="text-xs text-slate-500 flex items-center gap-1.5 flex-wrap">
                    <span>
                      {safeDate(leave.startDate)} → {safeDate(leave.endDate)}
                    </span>
                    <span className="text-slate-300">·</span>
                    <span>
                      {leave.totalDays} {leave.totalDays === 1 ? 'day' : 'days'}
                    </span>
                    {dept && (
                      <>
                        <span className="text-slate-300">·</span>
                        <span>{dept}</span>
                      </>
                    )}
                    {hasDocs && <Paperclip className="w-3 h-3 text-slate-400" aria-label="Has documents" />}
                    {leave.createdAt && (
                      <>
                        <span className="text-slate-300">·</span>
                        <span className="text-slate-400">{formatRelativeAge(leave.createdAt)}</span>
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div
                className="flex items-center gap-2 self-end md:self-auto shrink-0"
                onClick={(e) => e.stopPropagation()}
              >
                {access?.canApprove ? (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 px-3 text-xs rounded-lg text-rose-600 border-rose-200 hover:bg-rose-50 gap-1.5 cursor-pointer"
                      onClick={() => onLeaveAction({ leave, action: 'reject' })}
                    >
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </Button>
                    <Button
                      size="sm"
                      className="h-8 px-3.5 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-white gap-1.5 cursor-pointer"
                      onClick={() => onLeaveAction({ leave, action: 'approve' })}
                      disabled={isApprovingThis(leave)}
                    >
                      {isApprovingThis(leave) ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      Approve
                    </Button>
                  </>
                ) : (
                  <span
                    title={access?.disabledReason || undefined}
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600 bg-slate-50 border border-slate-200/80 px-2.5 py-1 rounded-full max-w-[240px]"
                  >
                    <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                    <span className="truncate">{access?.statusLabel}</span>
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <LeaveApprovalDetailSheet
        leave={detailLeave}
        access={detailLeave ? accessById.get(detailId) : null}
        employeeName={detailLeave ? getName(detailLeave) : ''}
        department={detailLeave ? getDept(detailLeave) : ''}
        onClose={() => setDetailId(null)}
        onAction={(payload) => {
          setDetailId(null);
          onLeaveAction(payload);
        }}
        isApproving={detailLeave ? isApprovingThis(detailLeave) : false}
      />
    </>
  );
}
