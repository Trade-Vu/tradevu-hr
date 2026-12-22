import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CheckCircle2, CalendarRange, Loader2, UserCircle, XCircle } from 'lucide-react';
import { getRefId } from '@/lib/utils';
import {
  ApprovalsSkeleton,
  EmployeeAvatar,
  EmptyState,
  RejectDialog,
  ReviewSection,
  formatRelativeAge,
  safeDate,
} from './ApprovalsUIComponents';
import { isCompletedTask } from './approvalsSelectors';
import TaskReviewDialog from './TaskReviewDialog';
import ProbationSetupDialog from './ProbationSetupDialog';

const PRIMARY_BTN =
  'h-8 px-3.5 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-white gap-1.5 cursor-pointer';
const PILL = 'text-[11px] font-medium px-2 py-0.5 rounded-md border';

const awaitingTasks = (emp) =>
  emp.onboardingTasks?.filter((t) => isCompletedTask(t) && t.status !== 'approved' && !t.isApproved) || [];

const latestDate = (items, key) =>
  items.reduce((max, it) => {
    const v = it?.[key] ? new Date(it[key]).getTime() : 0;
    return v > max ? v : max;
  }, 0) || null;

function Row({ name, subtitle, meta, age, children }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 hover:bg-slate-50/70 transition-colors">
      <div className="flex items-start gap-3 min-w-0">
        <EmployeeAvatar name={name} />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-semibold text-slate-900 truncate">{name}</h4>
            {age && <span className="text-[11px] text-slate-400 shrink-0">{age}</span>}
          </div>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5 truncate">{subtitle}</p>}
          {meta && <div className="mt-1.5">{meta}</div>}
        </div>
      </div>
      <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">{children}</div>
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
  onReturnTask,
  isReturningTask,
  approveProbationSetup,
  isApprovingProbationSetup,
  approveProbationEnd,
  isApprovingProbationEnd,
  approveProbation,
  approveOffboarding,
  rejectOffboarding,
  searchQuery = '',
}) {
  const [taskReviewEmpId, setTaskReviewEmpId] = useState(null);
  const [probationSetupEmp, setProbationSetupEmp] = useState(null);

  if (loading) return <ApprovalsSkeleton />;
  if (totalEmployeeReviewsCount === 0) {
    return <EmptyState message="No pending reviews across the organization." icon={UserCircle} />;
  }

  const q = searchQuery.trim().toLowerCase();
  const matches = (...parts) => !q || parts.filter(Boolean).join(' ').toLowerCase().includes(q);
  const empSubtitle = (emp) => `${emp.jobTitle || 'No Title'} · ${emp.department?.name || 'No Dept'}`;
  const matchesEmp = (emp) => matches(emp.fullName, emp.email, emp.jobTitle, emp.department?.name);

  const employeeReviewRows = unifiedEmployeeIds
    .map((empId) => {
      const eDocs = pendingDocuments.filter((d) => getRefId(d.employeeId) === empId).length;
      const eProfs = pendingProfiles.filter((p) => getRefId(p.employeeId) === empId).length;
      const ePendingOnboarding = pendingProfileReviews.some((e) => (e.id || e._id) === empId);
      if (!ePendingOnboarding && eDocs === 0 && eProfs === 0) return null;
      return { empId, eDocs, eProfs, ePendingOnboarding };
    })
    .filter(Boolean)
    .filter(({ empId }) =>
      matches(getEmployeeName(empId), getEmployeeJobTitle(empId), getEmployeeDept(empId))
    );

  const taskReviewRows = pendingTasksReviews
    .map((emp) => ({ emp, completedTasks: awaitingTasks(emp) }))
    .filter(({ emp, completedTasks }) => completedTasks.length > 0 && matchesEmp(emp));

  const probationSetups = pendingProbationSetups.filter(matchesEmp);
  const probationEnds = pendingProbationEnds.filter(matchesEmp);
  const probations = pendingProbations.filter((p) => matches(p.employee?.fullName));
  const offboardings = pendingOffboardings.filter((o) => matches(o.employee?.fullName, o.exitType));

  const selectedTaskEmp = pendingTasksReviews.find((e) => (e.id || e._id) === taskReviewEmpId);
  const nothingMatches =
    !employeeReviewRows.length &&
    !taskReviewRows.length &&
    !probationSetups.length &&
    !probationEnds.length &&
    !probations.length &&
    !offboardings.length;

  return (
    <div className="space-y-6">
      {nothingMatches && <EmptyState message="No reviews match your search." icon={UserCircle} />}

      {employeeReviewRows.length > 0 && (
        <ReviewSection title="Employee Reviews" count={employeeReviewRows.length}>
          {employeeReviewRows.map(({ empId, eDocs, eProfs, ePendingOnboarding }) => (
            <Row
              key={empId}
              name={getEmployeeName(empId)}
              subtitle={`${getEmployeeJobTitle(empId)} · ${getEmployeeDept(empId)}`}
              meta={
                <div className="flex flex-wrap gap-1.5">
                  {ePendingOnboarding && (
                    <span className={`${PILL} bg-amber-50 text-amber-700 border-amber-200/80`}>Pending Activation</span>
                  )}
                  {eProfs > 0 && (
                    <span className={`${PILL} bg-slate-50 text-slate-700 border-slate-200`}>
                      {eProfs} {eProfs === 1 ? 'Profile Change' : 'Profile Changes'}
                    </span>
                  )}
                  {eDocs > 0 && (
                    <span className={`${PILL} bg-slate-50 text-slate-700 border-slate-200`}>
                      {eDocs} {eDocs === 1 ? 'Document' : 'Documents'}
                    </span>
                  )}
                </div>
              }
            >
              <Button size="sm" className={PRIMARY_BTN} onClick={() => onSelectUnifiedEmployee(empId)}>
                Review
              </Button>
            </Row>
          ))}
        </ReviewSection>
      )}

      {taskReviewRows.length > 0 && (
        <ReviewSection title="Completed Tasks" count={taskReviewRows.length}>
          {taskReviewRows.map(({ emp, completedTasks }) => {
            const empId = emp.id || emp._id;
            return (
              <Row
                key={empId}
                name={emp.fullName}
                subtitle={empSubtitle(emp)}
                age={formatRelativeAge(latestDate(completedTasks, 'completedAt'))}
                meta={
                  <p className="text-xs text-slate-600">
                    {completedTasks.length} {completedTasks.length === 1 ? 'task' : 'tasks'} awaiting approval
                  </p>
                }
              >
                <Button size="sm" className={PRIMARY_BTN} onClick={() => setTaskReviewEmpId(empId)}>
                  Review Tasks ({completedTasks.length})
                </Button>
              </Row>
            );
          })}
        </ReviewSection>
      )}

      {probationSetups.length > 0 && (
        <ReviewSection title="Set Probation Period" count={probationSetups.length}>
          {probationSetups.map((emp) => (
            <Row
              key={emp.id || emp._id}
              name={emp.fullName}
              subtitle={empSubtitle(emp)}
              meta={<p className="text-xs text-slate-500">All onboarding tasks approved.</p>}
            >
              <Button size="sm" className={PRIMARY_BTN} onClick={() => setProbationSetupEmp(emp)}>
                <CalendarRange className="w-3.5 h-3.5" /> Set Probation
              </Button>
            </Row>
          ))}
        </ReviewSection>
      )}

      {probationEnds.length > 0 && (
        <ReviewSection title="Probation Period Ended" count={probationEnds.length}>
          {probationEnds.map((emp) => {
            const empId = emp.id || emp._id;
            return (
              <Row
                key={empId}
                name={emp.fullName}
                subtitle={empSubtitle(emp)}
                meta={<p className="text-xs text-slate-500">Ended {safeDate(emp.probationEndDate)}</p>}
              >
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 px-3 text-xs font-medium rounded-lg text-rose-600 border-rose-200 hover:bg-rose-50 gap-1.5 cursor-pointer"
                  onClick={() => onBeginOffboarding(empId)}
                >
                  <XCircle className="w-3.5 h-3.5" /> Begin Offboarding
                </Button>
                <Button
                  size="sm"
                  className={PRIMARY_BTN}
                  onClick={() => approveProbationEnd({ employeeId: empId })}
                  disabled={isApprovingProbationEnd}
                >
                  {isApprovingProbationEnd ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  )}
                  Confirm Active
                </Button>
              </Row>
            );
          })}
        </ReviewSection>
      )}

      {probations.length > 0 && (
        <ReviewSection title="Probation Requests" count={probations.length}>
          {probations.map((prob) => (
            <Row
              key={prob.id || prob._id}
              name={prob.employee?.fullName || 'Unknown'}
              subtitle={`${safeDate(prob.startDate)} – ${safeDate(prob.endDate)}`}
              age={formatRelativeAge(prob.createdAt)}
            >
              <RejectDialog
                onReject={(reason) => approveProbation({ id: prob.id || prob._id, status: 'REJECTED', comments: reason })}
                title="Reject Probation Request"
              />
              <Button
                size="sm"
                className={PRIMARY_BTN}
                onClick={() => approveProbation({ id: prob.id || prob._id, status: 'APPROVED' })}
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Approve
              </Button>
            </Row>
          ))}
        </ReviewSection>
      )}

      {offboardings.length > 0 && (
        <ReviewSection title="Offboarding Requests" count={offboardings.length}>
          {offboardings.map((off) => (
            <Row
              key={off.id || off._id}
              name={off.employee?.fullName || 'Unknown'}
              subtitle={`${off.exitType} · Exit ${safeDate(off.exitDate)}`}
              age={formatRelativeAge(off.createdAt)}
              meta={off.reason ? <p className="text-xs text-slate-600 line-clamp-2">{off.reason}</p> : null}
            >
              <RejectDialog
                onReject={(reason) => rejectOffboarding({ id: off.id || off._id, comments: reason })}
                title="Reject Offboarding"
              />
              <Button size="sm" className={PRIMARY_BTN} onClick={() => approveOffboarding({ id: off.id || off._id })}>
                <CheckCircle2 className="w-3.5 h-3.5" /> Approve
              </Button>
            </Row>
          ))}
        </ReviewSection>
      )}

      {selectedTaskEmp && (
        <TaskReviewDialog
          open={Boolean(taskReviewEmpId)}
          onOpenChange={(open) => !open && setTaskReviewEmpId(null)}
          employee={selectedTaskEmp}
          completedTasks={awaitingTasks(selectedTaskEmp)}
          onApproveTasks={approveCompletedTasks}
          isApproving={isApprovingTasks}
          onReturnTask={
            onReturnTask
              ? async (args) => {
                  const remaining = awaitingTasks(selectedTaskEmp).length;
                  await onReturnTask(args);
                  if (remaining <= 1) setTaskReviewEmpId(null);
                }
              : undefined
          }
          isReturningTask={isReturningTask}
        />
      )}

      <ProbationSetupDialog
        employee={probationSetupEmp}
        onClose={() => setProbationSetupEmp(null)}
        onSubmit={approveProbationSetup}
        isSubmitting={isApprovingProbationSetup}
      />
    </div>
  );
}
