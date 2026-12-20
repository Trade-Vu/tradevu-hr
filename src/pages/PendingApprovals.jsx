import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UserCircle, CalendarRange, Building2, AlertCircle, Receipt, Banknote } from 'lucide-react';
import { extractErrorMessage, getRefId } from '@/lib/utils';
import UnifiedProfileReviewDialog from '@/components/UnifiedProfileReviewDialog';
import LeaveActionDialog from '@/components/Leave/LeaveActionDialog';
import { usePendingApprovalsData } from '@/components/approvals/usePendingApprovalsData';
import UnifiedReviewsTab from '@/components/approvals/UnifiedReviewsTab';
import LeaveApprovalsTab from '@/components/approvals/LeaveApprovalsTab';
import DepartmentApprovalsTab from '@/components/approvals/DepartmentApprovalsTab';
import ExpenseApprovalsTab from '@/components/approvals/ExpenseApprovalsTab';
import PayrollApprovalsTab from '@/components/approvals/PayrollApprovalsTab';
import ApprovalsOffboardDialog from '@/components/approvals/ApprovalsOffboardDialog';

const TAB_TRIGGER_CLASS =
  'flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-xs';

function TabCount({ count }) {
  if (!count) return null;
  return (
    <span className="ml-1 px-1.5 py-0.5 text-[10px] leading-none rounded-full bg-slate-200/80 text-slate-700 font-semibold tabular-nums">
      {count}
    </span>
  );
}

export default function PendingApprovals() {
  const [selectedUnifiedEmployeeId, setSelectedUnifiedEmployeeId] = useState(null);
  const [leaveConfirmState, setLeaveConfirmState] = useState(null);
  const [showOffboardDialog, setShowOffboardDialog] = useState(false);
  const [offboardTargetId, setOffboardTargetId] = useState(null);
  const [offboardForm, setOffboardForm] = useState({ type: 'RESIGNATION', exitDate: '', reason: '' });

  const data = usePendingApprovalsData();

  if (data.error) {
    return (
      <div className="flex justify-center items-center h-64 text-rose-600 bg-rose-50/70 p-4 rounded-xl text-center max-w-lg mx-auto mt-10 border border-rose-200/80 text-sm">
        <AlertCircle className="w-5 h-5 mr-2.5 shrink-0" />
        <span>Error loading approvals: {extractErrorMessage(data.error)}</span>
      </div>
    );
  }

  const canSeePayrollTab = data.isSuperAdmin || data.isFinanceAdmin || data.isHrAdmin;
  const canApprovePayroll = data.isSuperAdmin || data.isFinanceAdmin;

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8 font-sans text-slate-900">
      {/* Unified Profile Review Dialog */}
      <UnifiedProfileReviewDialog
        open={Boolean(selectedUnifiedEmployeeId)}
        onOpenChange={(open) => !open && setSelectedUnifiedEmployeeId(null)}
        employeeId={selectedUnifiedEmployeeId}
        employeeName={data.getEmployeeName(selectedUnifiedEmployeeId)}
        isPendingActivation={data.pendingProfileReviews.some(
          (e) => (e.id || e._id) === selectedUnifiedEmployeeId
        )}
        pendingDocs={data.pendingDocuments.filter(
          (d) => getRefId(d.employeeId) === selectedUnifiedEmployeeId
        )}
        pendingProfiles={data.pendingProfiles.filter(
          (p) => getRefId(p.employeeId) === selectedUnifiedEmployeeId
        )}
      />

      {/* Clean Standalone Header */}
      <header className="flex flex-col gap-4 border-b border-slate-200/80 pb-5 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-slate-900">
            Approvals
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Review and action pending requests across the organization.
          </p>
        </div>
      </header>

      {/* Tabs */}
      <Tabs defaultValue={!data.isAdmin ? 'leaves' : 'unified'} className="space-y-6">
        <TabsList className="bg-slate-100/90 p-1 rounded-xl h-auto inline-flex flex-wrap border border-slate-200/70">
          {(data.isAdmin || data.isManager) && (
            <TabsTrigger value="unified" className={TAB_TRIGGER_CLASS}>
              <UserCircle className="w-3.5 h-3.5" />
              <span>Employee Reviews</span>
              <TabCount count={data.totalEmployeeReviewsCount} />
            </TabsTrigger>
          )}

          <TabsTrigger value="leaves" className={TAB_TRIGGER_CLASS}>
            <CalendarRange className="w-3.5 h-3.5" />
            <span>Leave Requests</span>
            <TabCount count={data.pendingLeaves.length} />
          </TabsTrigger>

          {data.isAdmin && (
            <TabsTrigger value="expenses" className={TAB_TRIGGER_CLASS}>
              <Receipt className="w-3.5 h-3.5" />
              <span>Expense Claims</span>
              <TabCount count={data.pendingExpenses.length} />
            </TabsTrigger>
          )}

          {canSeePayrollTab && (
            <TabsTrigger value="payroll" className={TAB_TRIGGER_CLASS}>
              <Banknote className="w-3.5 h-3.5" />
              <span>Payroll Runs</span>
              <TabCount count={data.pendingPayrollRuns.length} />
            </TabsTrigger>
          )}

          {data.isSuperAdmin && (
            <TabsTrigger value="departments" className={TAB_TRIGGER_CLASS}>
              <Building2 className="w-3.5 h-3.5" />
              <span>Departments</span>
              <TabCount count={data.pendingDepartments.length} />
            </TabsTrigger>
          )}
        </TabsList>

        {(data.isAdmin || data.isManager) && (
          <TabsContent value="unified" className="mt-0 focus-visible:outline-none">
            <UnifiedReviewsTab
              loading={data.loading}
              totalEmployeeReviewsCount={data.totalEmployeeReviewsCount}
              unifiedEmployeeIds={data.unifiedEmployeeIds}
              pendingDocuments={data.pendingDocuments}
              pendingProfiles={data.pendingProfiles}
              pendingProfileReviews={data.pendingProfileReviews}
              pendingTasksReviews={data.pendingTasksReviews}
              pendingProbationSetups={data.pendingProbationSetups}
              pendingProbationEnds={data.pendingProbationEnds}
              pendingProbations={data.pendingProbations}
              pendingOffboardings={data.pendingOffboardings}
              getEmployeeName={data.getEmployeeName}
              getEmployeeDept={data.getEmployeeDept}
              getEmployeeJobTitle={data.getEmployeeJobTitle}
              onSelectUnifiedEmployee={(id) => setSelectedUnifiedEmployeeId(id)}
              onBeginOffboarding={(id) => {
                setOffboardTargetId(id);
                setShowOffboardDialog(true);
              }}
              approveCompletedTasks={data.approveCompletedTasks}
              isApprovingTasks={data.isApprovingTasks}
              approveProbationSetup={data.approveProbationSetup}
              isApprovingProbationSetup={data.isApprovingProbationSetup}
              approveProbationEnd={data.approveProbationEnd}
              isApprovingProbationEnd={data.isApprovingProbationEnd}
              approveProbation={data.approveProbation}
              approveOffboarding={data.approveOffboarding}
              rejectOffboarding={data.rejectOffboarding}
            />
          </TabsContent>
        )}

        <TabsContent value="leaves" className="mt-0 focus-visible:outline-none">
          <LeaveApprovalsTab
            loading={data.loading}
            pendingLeaves={data.pendingLeaves}
            getEmployeeName={data.getEmployeeName}
            onLeaveAction={setLeaveConfirmState}
            isApprovingLeave={data.isApprovingLeave}
            leaveAppVars={data.leaveAppVars}
          />
        </TabsContent>

        <TabsContent value="expenses" className="mt-0 focus-visible:outline-none">
          <ExpenseApprovalsTab
            expenses={data.pendingExpenses}
            onApprove={(id) => data.approveExpense(id)}
            onReject={(payload) => data.rejectExpense(payload)}
            isApproving={data.isApprovingExpense}
            isRejecting={data.isRejectingExpense}
            canReview={data.isAdmin}
          />
        </TabsContent>

        <TabsContent value="payroll" className="mt-0 focus-visible:outline-none">
          <PayrollApprovalsTab
            payrollRuns={data.pendingPayrollRuns}
            onApprove={(id) => data.approvePayrollRun(id)}
            isApproving={data.isApprovingPayroll}
            canApprove={canApprovePayroll}
          />
        </TabsContent>

        <TabsContent value="departments" className="mt-0 focus-visible:outline-none">
          <DepartmentApprovalsTab
            loading={data.loading}
            pendingDepartments={data.pendingDepartments}
            isAdmin={data.isAdmin}
            onApproveDepartment={(id) => data.approveDepartmentMutation.mutate(id)}
            isApprovingDepartment={data.approveDepartmentMutation.isPending}
          />
        </TabsContent>
      </Tabs>

      {/* Offboard Dialog */}
      <ApprovalsOffboardDialog
        open={showOffboardDialog}
        onOpenChange={setShowOffboardDialog}
        offboardForm={offboardForm}
        setOffboardForm={setOffboardForm}
        isSubmitting={data.isRequestingOffboarding}
        onSubmit={() => {
          data.requestOffboarding(
            {
              id: offboardTargetId,
              data: {
                exitType: offboardForm.type,
                exitDate: offboardForm.exitDate,
                reason: offboardForm.reason,
              },
            },
            {
              onSuccess: () => {
                setShowOffboardDialog(false);
                setOffboardForm({ type: 'RESIGNATION', exitDate: '', reason: '' });
              },
            }
          );
        }}
      />

      {/* Leave Action Dialog */}
      <LeaveActionDialog
        open={Boolean(leaveConfirmState)}
        onOpenChange={(open) => !open && setLeaveConfirmState(null)}
        action={leaveConfirmState?.action}
        employeeName={
          leaveConfirmState
            ? (leaveConfirmState.leave.employee?.fullName || data.getEmployeeName(leaveConfirmState.leave.employeeId))
            : ''
        }
        isPending={data.isApprovingLeave || data.isRejectingLeave}
        onConfirm={(reason) => {
          if (!leaveConfirmState) return;
          const { leave, action } = leaveConfirmState;
          const leaveId = leave.id || leave._id;
          const onSuccess = () => setLeaveConfirmState(null);
          if (action === 'approve') {
            data.approveLeave({ id: leaveId }, { onSuccess });
          } else {
            data.rejectLeave({ id: leaveId, reason, attachmentUrl: '' }, { onSuccess });
          }
        }}
      />
    </div>
  );
}
