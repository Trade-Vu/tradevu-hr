import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UserCircle, CalendarRange, Building2, AlertCircle, Receipt, Banknote, Search, X } from 'lucide-react';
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

function ScopeToggle({ value, onChange }) {
  const options = [
    { key: false, label: 'All pending' },
    { key: true, label: 'Actionable by me' },
  ];
  return (
    <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100/90 border border-slate-200/70" role="group" aria-label="Leave scope">
      {options.map((opt) => (
        <button
          key={opt.label}
          type="button"
          aria-pressed={value === opt.key}
          onClick={() => onChange(opt.key)}
          className={`h-7 px-3 rounded-md text-xs font-medium transition-colors cursor-pointer ${
            value === opt.key ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export default function PendingApprovals() {
  const [selectedUnifiedEmployeeId, setSelectedUnifiedEmployeeId] = useState(null);
  const [leaveConfirmState, setLeaveConfirmState] = useState(null);
  const [showOffboardDialog, setShowOffboardDialog] = useState(false);
  const [offboardTargetId, setOffboardTargetId] = useState(null);
  const [offboardForm, setOffboardForm] = useState({ type: 'RESIGNATION', exitDate: '', reason: '' });

  const data = usePendingApprovalsData();
  const [activeTab, setActiveTab] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [actionableOnly, setActionableOnly] = useState(false);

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
  const currentTab = activeTab || (!data.isAdmin ? 'leaves' : 'unified');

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
      <Tabs value={currentTab} onValueChange={setActiveTab} className="space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <TabsList className="bg-slate-100/90 p-1 rounded-xl h-auto inline-flex flex-wrap border border-slate-200/70 self-start">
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

          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            {currentTab === 'leaves' && <ScopeToggle value={actionableOnly} onChange={setActionableOnly} />}
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by employee or department..."
                aria-label="Search approvals"
                className="w-full h-9 pl-8 pr-8 text-xs rounded-lg border border-slate-200 bg-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 [&::-webkit-search-cancel-button]:hidden"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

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
              onReturnTask={data.returnTask}
              isReturningTask={data.isReturningTask}
              searchQuery={searchQuery}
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
            getEmployeeDept={data.getEmployeeDept}
            onLeaveAction={setLeaveConfirmState}
            isApprovingLeave={data.isApprovingLeave}
            leaveAppVars={data.leaveAppVars}
            searchQuery={searchQuery}
            actionableOnly={actionableOnly}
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
            searchQuery={searchQuery}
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
            searchQuery={searchQuery}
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
