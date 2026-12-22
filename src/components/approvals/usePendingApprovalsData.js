import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuth } from '@/lib/AuthContext';
import { approvalsApi, onboardingApi } from '@/api';
import {
  isAdmin as checkIsAdmin,
  isSuperAdmin as checkIsSuperAdmin,
  isHrAdmin as checkIsHrAdmin,
  isFinanceAdmin as checkIsFinanceAdmin,
  isManager as checkIsManager,
} from '@/lib/roleUtils';
import { extractErrorMessage } from '@/lib/utils';
import { isPendingLeaveStatus } from '@/lib/leaveStatus';
import { queryKeys } from '@/constants/queryKeys';
import { createEmployeeLookups, derivePendingApprovalLists } from './approvalsSelectors';
import { useApprovalsSecondaryMutations } from './useApprovalsSecondaryMutations';

export function usePendingApprovalsData() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const { data, isLoading: loading, error } = useQuery({
    queryKey: ['pendingApprovals'],
    queryFn: async () => await approvalsApi.getPendingApprovals(),
    enabled: !!user,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['pendingApprovals'] });
    queryClient.refetchQueries({ queryKey: ['pendingApprovals'] });
    queryClient.invalidateQueries({ queryKey: ['pendingApprovalsCount'] });
    queryClient.refetchQueries({ queryKey: ['pendingApprovalsCount'] });
    queryClient.invalidateQueries({ queryKey: ['leave-requests'] });
    queryClient.invalidateQueries({ queryKey: ['leave-balances'] });
    queryClient.invalidateQueries({ queryKey: ['my-leaves'] });
    queryClient.invalidateQueries({ queryKey: ['my-leave-balances'] });
    queryClient.invalidateQueries({ queryKey: ['payroll-runs'] });
    queryClient.invalidateQueries({ queryKey: ['expense-claims'] });
    queryClient.invalidateQueries({ queryKey: ['notifications'] });
    queryClient.invalidateQueries({ queryKey: ['departments'] });
    queryKeys.tasks.invalidateAll(queryClient);
  };

  const handleError = (err) => {
    toast.error(extractErrorMessage(err, 'Operation failed.'));
  };

  const { mutate: approveEmployee, isPending: isApprovingEmployee, variables: empAppVars } =
    useMutation({
      mutationFn: (v) => approvalsApi.approveEmployee(v.employeeId || v.id),
      onSuccess: () => {
        toast.success('Employee approved successfully!');
        invalidate();
      },
      onError: handleError,
    });

  const { mutate: approveCompletedTasks, isPending: isApprovingTasks } = useMutation({
    mutationFn: (v) => approvalsApi.approveCompletedTasks(v.employeeId, v.taskIds),
    onMutate: async ({ employeeId, taskIds }) => {
      await queryClient.cancelQueries({ queryKey: ['pendingApprovals'] });
      const previousData = queryClient.getQueryData(['pendingApprovals']);
      if (previousData?.employees) {
        const idSet = new Set((taskIds || []).map(String));
        queryClient.setQueryData(['pendingApprovals'], (old) => {
          if (!old?.employees) return old;
          return {
            ...old,
            employees: old.employees.map((emp) => {
              if ((emp.id || emp._id) !== employeeId) return emp;
              const updatedTasks = (emp.onboardingTasks || []).map((t) =>
                idSet.has(String(t.id || t._id))
                  ? { ...t, status: 'approved', isApproved: true }
                  : t
              );
              return { ...emp, onboardingTasks: updatedTasks };
            }),
          };
        });
      }
      return { previousData };
    },
    onError: (err, _v, context) => {
      if (context?.previousData) queryClient.setQueryData(['pendingApprovals'], context.previousData);
      handleError(err);
    },
    onSuccess: async () => {
      toast.success('Tasks approved successfully!');
      invalidate();
      await queryClient.refetchQueries({ queryKey: ['pendingApprovalsCount'] });
      await queryClient.refetchQueries({ queryKey: ['pendingApprovals'] });
    },
  });

  const { mutateAsync: returnTask, isPending: isReturningTask } = useMutation({
    mutationFn: ({ taskId, notes }) =>
      onboardingApi.updateTask(taskId, {
        status: 'todo',
        ...(notes?.trim() ? { notes: notes.trim() } : {}),
      }),
    onSuccess: () => {
      toast.success('Task returned to employee for revision.');
      invalidate();
    },
    onError: (err) => {
      toast.error(extractErrorMessage(err, 'Failed to return task.'));
    },
  });

  const { mutate: approveProbationSetup, isPending: isApprovingProbationSetup } = useMutation({
    mutationFn: (v) => approvalsApi.approveProbationSetup(v.employeeId, v.startDate, v.endDate),
    onSuccess: () => {
      toast.success('Probation period set successfully!');
      invalidate();
    },
    onError: handleError,
  });

  const { mutate: approveProbationEnd, isPending: isApprovingProbationEnd } = useMutation({
    mutationFn: (v) => approvalsApi.approveProbationEnd(v.employeeId),
    onSuccess: () => {
      toast.success('Employee successfully moved to active status!');
      invalidate();
    },
    onError: handleError,
  });

  const { mutate: offboardEmployee, isPending: isOffboarding } = useMutation({
    mutationFn: (id) =>
      approvalsApi.requestOffboarding(id, {
        exitType: 'termination',
        exitDate: new Date().toISOString(),
      }),
    onSuccess: () => {
      toast.success('Employee offboarding initiated!');
      invalidate();
    },
    onError: handleError,
  });

  const { mutate: approveDocument, isPending: isApprovingDoc, variables: docAppVars } = useMutation(
    {
      mutationFn: (v) => approvalsApi.approveDocument(v.id, v.notes),
      onSuccess: () => {
        toast.success('Document approved!');
        invalidate();
      },
      onError: handleError,
    }
  );

  const { mutate: rejectDocument, isPending: isRejectingDoc, variables: docRejVars } = useMutation({
    mutationFn: (v) => approvalsApi.rejectDocument(v.id, v.reason),
    onSuccess: () => {
      toast.success('Document rejected!');
      invalidate();
    },
    onError: handleError,
  });

  const { mutate: approveLeave, isPending: isApprovingLeave, variables: leaveAppVars } = useMutation({
    mutationFn: (v) => approvalsApi.approveLeave(v.id),
    onSuccess: (res, variables) => {
      const updated = res?.data || res;
      if (updated?.status && isPendingLeaveStatus(updated.status)) {
        toast.success('Step approved — awaiting next approver in chain.');
      } else {
        toast.success('Leave approved!');
      }
      queryClient.setQueryData(['pendingApprovals'], (old) => {
        if (!old?.leaveRequests) return old;
        const targetId = String(variables?.id || updated?.id || updated?._id || '');
        const stillPending = updated?.status ? isPendingLeaveStatus(updated.status) : false;
        return {
          ...old,
          leaveRequests: old.leaveRequests
            .map((l) => {
              if (String(l.id || l._id || '') !== targetId) return l;
              if (!stillPending) return null;
              return {
                ...l,
                status: updated.status,
                currentApprovalLevel: updated.currentApprovalLevel ?? l.currentApprovalLevel,
                approvalHistory: updated.approvalHistory ?? l.approvalHistory,
                approvers: updated.approvers ?? l.approvers,
              };
            })
            .filter(Boolean),
        };
      });
      invalidate();
    },
    onError: handleError,
  });

  const { mutate: rejectLeave, isPending: isRejectingLeave, variables: leaveRejVars } = useMutation({
    mutationFn: (v) => approvalsApi.rejectLeave(v.id, v.reason),
    onSuccess: (_res, variables) => {
      toast.success('Leave rejected!');
      queryClient.setQueryData(['pendingApprovals'], (old) => {
        if (!old?.leaveRequests) return old;
        const targetId = String(variables?.id || '');
        return {
          ...old,
          leaveRequests: old.leaveRequests.filter((l) => String(l.id || l._id || '') !== targetId),
        };
      });
      invalidate();
    },
    onError: handleError,
  });

  const secondary = useApprovalsSecondaryMutations(invalidate, handleError);

  const lists = derivePendingApprovalLists(data, user);
  const lookups = createEmployeeLookups(data);

  return {
    user,
    data,
    loading,
    error,
    isAdmin: checkIsAdmin(user),
    isSuperAdmin: checkIsSuperAdmin(user),
    isHrAdmin: checkIsHrAdmin(user),
    isFinanceAdmin: checkIsFinanceAdmin(user),
    isManager: checkIsManager(user),
    ...lists,
    ...lookups,
    approveEmployee,
    isApprovingEmployee,
    empAppVars,
    approveCompletedTasks,
    isApprovingTasks,
    returnTask,
    isReturningTask,
    approveProbationSetup,
    isApprovingProbationSetup,
    approveProbationEnd,
    isApprovingProbationEnd,
    offboardEmployee,
    isOffboarding,
    approveDocument,
    isApprovingDoc,
    docAppVars,
    rejectDocument,
    isRejectingDoc,
    docRejVars,
    approveLeave,
    isApprovingLeave,
    leaveAppVars,
    rejectLeave,
    isRejectingLeave,
    leaveRejVars,
    ...secondary,
    invalidate,
  };
}
