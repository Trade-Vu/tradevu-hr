import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { approvalsApi, payrollApi, expensesApi } from '@/api';
import { extractErrorMessage } from '@/lib/utils';

/** Profile, offboarding, probation, department, payroll and expense mutations. */
export function useApprovalsSecondaryMutations(invalidate, handleError) {
  const { mutate: approveProfile, isPending: isApprovingProfile, variables: profAppVars } =
    useMutation({
      mutationFn: (v) => approvalsApi.approveProfileUpdate(v.id),
      onSuccess: () => {
        toast.success('Profile update approved!');
        invalidate();
      },
      onError: handleError,
    });

  const { mutate: rejectProfile, isPending: isRejectingProfile, variables: profRejVars } =
    useMutation({
      mutationFn: (v) => approvalsApi.rejectProfileUpdate(v.id, v.reason),
      onSuccess: () => {
        toast.success('Profile update rejected!');
        invalidate();
      },
      onError: handleError,
    });

  const { mutate: approveOffboarding } = useMutation({
    mutationFn: (v) => approvalsApi.approveOffboarding(v.id, v.comments),
    onSuccess: () => {
      toast.success('Offboarding approved!');
      invalidate();
    },
    onError: handleError,
  });

  const { mutate: rejectOffboarding } = useMutation({
    mutationFn: (v) => approvalsApi.rejectOffboarding(v.id, v.comments),
    onSuccess: () => {
      toast.success('Offboarding rejected!');
      invalidate();
    },
    onError: handleError,
  });

  const { mutate: approveProbation } = useMutation({
    mutationFn: (v) => approvalsApi.approveProbationSetup(v.id, v.startDate, v.endDate),
    onSuccess: () => {
      toast.success('Probation request updated!');
      invalidate();
    },
    onError: handleError,
  });

  const { mutate: requestOffboarding, isPending: isRequestingOffboarding } = useMutation({
    mutationFn: ({ id, data: offData }) => approvalsApi.requestOffboarding(id, offData),
    onSuccess: () => {
      toast.success('Offboarding request submitted for approval.');
      invalidate();
    },
    onError: (err) => toast.error(extractErrorMessage(err, 'Failed to submit offboarding request.')),
  });

  const approveDepartmentMutation = useMutation({
    mutationFn: async (id) => await approvalsApi.approveDepartment(id),
    onSuccess: () => {
      toast.success('Department approved successfully.');
      invalidate();
    },
    onError: (err) => toast.error(extractErrorMessage(err, 'Failed to approve department.')),
  });

  const { mutate: approvePayrollRun, isPending: isApprovingPayroll } = useMutation({
    mutationFn: (runId) => payrollApi.approveRun(runId),
    onSuccess: () => {
      toast.success('Payroll run approved successfully!');
      invalidate();
    },
    onError: handleError,
  });

  const { mutate: approveExpense, isPending: isApprovingExpense } = useMutation({
    mutationFn: (expenseId) => expensesApi.approveExpense(expenseId),
    onSuccess: () => {
      toast.success('Expense claim approved!');
      invalidate();
    },
    onError: handleError,
  });

  const { mutate: rejectExpense, isPending: isRejectingExpense } = useMutation({
    mutationFn: ({ id, reason }) => expensesApi.rejectExpense(id, reason),
    onSuccess: () => {
      toast.success('Expense claim rejected!');
      invalidate();
    },
    onError: handleError,
  });

  return {
    approveProfile,
    isApprovingProfile,
    profAppVars,
    rejectProfile,
    isRejectingProfile,
    profRejVars,
    approveOffboarding,
    rejectOffboarding,
    approveProbation,
    requestOffboarding,
    isRequestingOffboarding,
    approveDepartmentMutation,
    approvePayrollRun,
    isApprovingPayroll,
    approveExpense,
    isApprovingExpense,
    rejectExpense,
    isRejectingExpense,
  };
}
