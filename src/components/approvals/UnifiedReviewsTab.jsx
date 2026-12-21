import React, { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { CheckCircle2, XCircle, CalendarRange, Loader2, UserCircle } from 'lucide-react';
import { getRefId } from '@/lib/utils';
import { ApprovalsSkeleton, EmptyState, RejectDialog, safeDate } from './ApprovalsUIComponents';
import TaskReviewDialog from './TaskReviewDialog';

function getInitials(name = '') {
  return (
    String(name)
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('') || '?'
  );
}

function ReviewSection({ title, count, children }) {
  return (
    <section className="space-y-2.5">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-2">
        <span>{title}</span>
        {typeof count === 'number' && (
          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600 tabular-nums">
            {count}
          </span>
        )}
      </h3>
      <div className="divide-y divide-slate-100 rounded-xl border border-slate-200/80 bg-white overflow-hidden">
        {children}
      </div>
    </section>
  );
}

function EmployeeAvatar({ name }) {
  return (
    <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200/80 text-slate-700 font-semibold text-xs flex items-center justify-center shrink-0">
      {getInitials(name)}
    </div>
  );
}

export default function UnifiedReviewsTab({
  loading,
  totalEmployeeReviewsCount,
  unifiedEmployeeIds,
  pendingDocuments,
  pendingProfiles,
  pendingProfileReviews,
  pendingTasksReviews,
  pendingProbationSetups,
  pendingProbationEnds,
  pendingProbations,
  pendingOffboardings,
  getEmployeeName,
  getEmployeeDept,
  getEmployeeJobTitle,
  onSelectUnifiedEmployee,
  onBeginOffboarding,
  approveCompletedTasks,
  isApprovingTasks,
  approveProbationSetup,
  isApprovingProbationSetup,
  approveProbationEnd,
  isApprovingProbationEnd,
  approveProbation,
  approveOffboarding,
  rejectOffboarding,
}) {
  const [taskReviewEmpId, setTaskReviewEmpId] = useState(null);
  const [probationSetupEmp, setProbationSetupEmp] = useState(null);

  if (loading) return <ApprovalsSkeleton />;

  if (totalEmployeeReviewsCount === 0) {
    return <EmptyState message="No pending reviews across the organization." icon={UserCircle} />;
  }

  const isCompletedTask = (t) =>
    Boolean(t.isCompleted || ['completed', 'done', 'DONE', 'COMPLETED', 'review', 'REVIEW'].includes(t.status));

  const selectedTaskEmp = pendingTasksReviews.find((e) => (e.id || e._id) === taskReviewEmpId);
  const activeTasksForSelectedEmp = selectedTaskEmp
    ? selectedTaskEmp.onboardingTasks?.filter(
        (t) => isCompletedTask(t) && t.status !== 'approved' && !t.isApproved
      ) || []
    : [];

  const employeeReviewRows = unifiedEmployeeIds
    .map((empId) => {
      const eDocs = pendingDocuments.filter((d) => getRefId(d.employeeId) === empId).length;
      const eProfs = pendingProfiles.filter((p) => getRefId(p.employeeId) === empId).length;
      const ePendingOnboarding = pendingProfileReviews.some((e) => (e.id || e._id) === empId);
      if (!ePendingOnboarding && eDocs === 0 && eProfs === 0) return null;
      return { empId, eDocs, eProfs, ePendingOnboarding };
    })
    .filter(Boolean);

  const taskReviewRows = pendingTasksReviews
    .map((emp) => {
      const completedTasks =
        emp.onboardingTasks?.filter(
          (t) => isCompletedTask(t) && t.status !== 'approved' && !t.isApproved
        ) || [];
      if (completedTasks.length === 0) return null;
      return { emp, completedTasks };
    })
    .filter(Boolean);

  return (
    <div className="space-y-6">
      {/* Employee Reviews (Unified View — covers activations, docs, and profile changes) */}
      {employeeReviewRows.length > 0 && (
        <ReviewSection title="Employee Reviews" count={employeeReviewRows.length}>
          {employeeReviewRows.map(({ empId, eDocs, eProfs, ePendingOnboarding }) => {
            const name = getEmployeeName(empId);
            return (
              <div
                key={empId}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <EmployeeAvatar name={name} />
                  <div className="min-w-0">
                    <h4 className="text-sm font-semibold text-slate-900 truncate">{name}</h4>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {getEmployeeJobTitle(empId)} · {getEmployeeDept(empId)}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {ePendingOnboarding && (
                        <Badge variant="outline" className="text-[11px] bg-amber-50 text-amber-700 border-amber-200/80 font-medium">
                          Pending Activation
                        </Badge>
                      )}
                      {eProfs > 0 && (
                        <Badge variant="outline" className="text-[11px] bg-slate-50 text-slate-700 border-slate-200 font-medium">
                          {eProfs} {eProfs === 1 ? 'Profile Change' : 'Profile Changes'}
                        </Badge>
                      )}
                      {eDocs > 0 && (
                        <Badge variant="outline" className="text-[11px] bg-slate-50 text-slate-700 border-slate-200 font-medium">
                          {eDocs} {eDocs === 1 ? 'Document' : 'Documents'}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                  <Button
                    size="sm"
                    className="h-8 px-3.5 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-lg cursor-pointer"
                    onClick={() => onSelectUnifiedEmployee(empId)}
                  >
                    Review
                  </Button>
                </div>
              </div>
            );
          })}
        </ReviewSection>
      )}

      {/* Completed Tasks */}
      {taskReviewRows.length > 0 && (
        <ReviewSection title="Completed Tasks" count={taskReviewRows.length}>
          {taskReviewRows.map(({ emp, completedTasks }) => {
            const empId = emp.id || emp._id;
            return (
              <div
                key={empId}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <EmployeeAvatar name={emp.fullName} />
                  <div className="min-w-0">
                    <h4 className="text-sm font-semibold text-slate-900 truncate">{emp.fullName}</h4>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {emp.jobTitle || 'No Title'} · {emp.department?.name || 'No Dept'}
                    </p>
                    <p className="text-xs text-emerald-700 font-medium mt-1.5 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>
                        {completedTasks.length} {completedTasks.length === 1 ? 'task' : 'tasks'} completed and awaiting approval
                      </span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 px-3 text-xs font-medium rounded-lg border-slate-200 text-slate-700 hover:bg-slate-50 gap-1.5 cursor-pointer"
                    onClick={() => setTaskReviewEmpId(empId)}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>View Tasks ({completedTasks.length})</span>
                  </Button>
                </div>
              </div>
            );
          })}
        </ReviewSection>
      )}

      {/* Probation Setup */}
      {pendingProbationSetups.length > 0 && (
        <ReviewSection title="Set Probation Period" count={pendingProbationSetups.length}>
          {pendingProbationSetups.map((emp) => (
            <div
              key={emp.id || emp._id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 hover:bg-slate-50/70 transition-colors"
            >
              <div className="flex items-start gap-3 min-w-0">
                <EmployeeAvatar name={emp.fullName} />
                <div className="min-w-0">
                  <h4 className="text-sm font-semibold text-slate-900 truncate">{emp.fullName}</h4>
                  <p className="text-xs text-slate-500 mt-0.5 truncate">
                    {emp.jobTitle || 'No Title'} · {emp.department?.name || 'No Dept'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1.5">
                    All onboarding tasks completed. Ready for probation setup.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                <Button
                  size="sm"
                  className="h-8 px-3.5 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-lg gap-1.5 cursor-pointer"
                  onClick={() => setProbationSetupEmp(emp)}
                >
                  <CalendarRange className="w-3.5 h-3.5" />
                  <span>Set Probation</span>
                </Button>
              </div>
            </div>
          ))}
        </ReviewSection>
      )}

      {/* Probation Period Ended */}
      {pendingProbationEnds.length > 0 && (
        <ReviewSection title="Probation Period Ended" count={pendingProbationEnds.length}>
          {pendingProbationEnds.map((emp) => {
            const empId = emp.id || emp._id;
            return (
              <div
                key={empId}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <EmployeeAvatar name={emp.fullName} />
                  <div className="min-w-0">
                    <h4 className="text-sm font-semibold text-slate-900 truncate">{emp.fullName}</h4>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {emp.jobTitle || 'No Title'} · {emp.department?.name || 'No Dept'}
                    </p>
                    <p className="text-xs text-slate-500 mt-1.5">
                      Probation ended on {safeDate(emp.probationEndDate)}.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 px-3 text-xs font-medium rounded-lg text-rose-600 border-rose-200 hover:bg-rose-50 gap-1.5 cursor-pointer"
                    onClick={() => onBeginOffboarding(empId)}
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Begin Offboarding</span>
                  </Button>
                  <Button
                    size="sm"
                    className="h-8 px-3.5 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-white gap-1.5 cursor-pointer"
                    onClick={() => approveProbationEnd({ employeeId: empId })}
                    disabled={isApprovingProbationEnd}
                  >
                    {isApprovingProbationEnd ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    )}
                    <span>Confirm Active</span>
                  </Button>
                </div>
              </div>
            );
          })}
        </ReviewSection>
      )}

      {/* Probation Requests */}
      {pendingProbations.length > 0 && (
        <ReviewSection title="Probation Requests" count={pendingProbations.length}>
          {pendingProbations.map((prob) => (
            <div
              key={prob.id || prob._id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 hover:bg-slate-50/70 transition-colors"
            >
              <div className="flex items-start gap-3 min-w-0">
                <EmployeeAvatar name={prob.employee?.fullName || 'Unknown'} />
                <div className="min-w-0">
                  <h4 className="text-sm font-semibold text-slate-900 truncate">
                    {prob.employee?.fullName || 'Unknown'}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Requested probation: {safeDate(prob.startDate)} – {safeDate(prob.endDate)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                <RejectDialog
                  onReject={(reason) => approveProbation({ id: prob.id || prob._id, status: 'REJECTED', comments: reason })}
                  title="Reject Probation Request"
                />
                <Button
                  size="sm"
                  className="h-8 px-3.5 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-white gap-1.5 cursor-pointer"
                  onClick={() => approveProbation({ id: prob.id || prob._id, status: 'APPROVED' })}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Approve</span>
                </Button>
              </div>
            </div>
          ))}
        </ReviewSection>
      )}

      {/* Offboarding Requests */}
      {pendingOffboardings.length > 0 && (
        <ReviewSection title="Offboarding Requests" count={pendingOffboardings.length}>
          {pendingOffboardings.map((off) => (
            <div
              key={off.id || off._id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 hover:bg-slate-50/70 transition-colors"
            >
              <div className="flex items-start gap-3 min-w-0">
                <EmployeeAvatar name={off.employee?.fullName || 'Unknown'} />
                <div className="min-w-0">
                  <h4 className="text-sm font-semibold text-slate-900 truncate">
                    {off.employee?.fullName || 'Unknown'}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {off.exitType} · Exit date: {safeDate(off.exitDate)}
                  </p>
                  {off.reason && (
                    <p className="text-xs text-slate-600 mt-1.5 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100">
                      &ldquo;{off.reason}&rdquo;
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                <RejectDialog
                  onReject={(reason) => rejectOffboarding({ id: off.id || off._id, comments: reason })}
                  title="Reject Offboarding"
                />
                <Button
                  size="sm"
                  className="h-8 px-3.5 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-white gap-1.5 cursor-pointer"
                  onClick={() => approveOffboarding({ id: off.id || off._id })}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Approve</span>
                </Button>
              </div>
            </div>
          ))}
        </ReviewSection>
      )}

      {/* Task Review Dialog */}
      {selectedTaskEmp && (
        <TaskReviewDialog
          open={Boolean(taskReviewEmpId)}
          onOpenChange={(open) => !open && setTaskReviewEmpId(null)}
          employee={selectedTaskEmp}
          completedTasks={activeTasksForSelectedEmp}
          onApproveTasks={approveCompletedTasks}
          isApproving={isApprovingTasks}
        />
      )}

      {/* Controlled Probation Setup Dialog */}
      <Dialog open={Boolean(probationSetupEmp)} onOpenChange={(open) => !open && setProbationSetupEmp(null)}>
        <DialogContent className="sm:max-w-md rounded-2xl border-slate-200">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg font-semibold text-slate-900">
              Set Probation Period
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Define the probation start and end dates for {probationSetupEmp?.fullName}.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              const startDate = String(formData.get('startDate') || '');
              const endDate = String(formData.get('endDate') || '');
              if (!startDate || !endDate || endDate <= startDate) {
                toast.error('Probation end date must be after the start date.');
                return;
              }
              approveProbationSetup(
                { employeeId: probationSetupEmp.id || probationSetupEmp._id, startDate, endDate },
                { onSuccess: () => setProbationSetupEmp(null) }
              );
            }}
            className="space-y-4 pt-2"
          >
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700">Start Date</label>
                <input
                  type="date"
                  name="startDate"
                  required
                  className="flex h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700">End Date</label>
                <input
                  type="date"
                  name="endDate"
                  required
                  className="flex h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                />
              </div>
            </div>
            <Button
              type="submit"
              disabled={isApprovingProbationSetup}
              className="w-full h-9 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
            >
              {isApprovingProbationSetup ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Confirm Probation Period'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
