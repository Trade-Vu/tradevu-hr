import React, { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLeaveTypes } from "@/hooks/useLeaveTypesQuery";
import { filterApplicableLeaveTypes, normalizeBalanceList } from "@/components/Leave/leaveEligibilityUtils";
import { leaveApi, approvalsApi } from "@/api";
import { useLeaveEligibleEmployees } from "@/hooks/useLeaveEligibleEmployeesQuery";
import { isLeaveEligibleStatus, isSeparatedStatus } from "@/lib/employmentStatus";
import { isSuperAdmin, isHrAdmin, isManager as checkIsManager, isInAdminMode } from "@/lib/roleUtils";
import { isPendingLeaveStatus } from "@/lib/leaveStatus";
import { Button } from "@/components/ui/button";
import { History, Plus } from "lucide-react";
import { toast } from "sonner";
import { extractErrorMessage, getRefId } from "@/lib/utils";

import LeaveBalances from "@/components/Leave/LeaveBalances";
import LeaveOverviewFormCard from "@/components/Leave/LeaveOverviewFormCard";
import ReliefHandoverConfirmations from "@/components/Leave/ReliefHandoverConfirmations";
import MyLeaveRequests from "@/components/Leave/MyLeaveRequests";
import { getLeaveEmployeeName, getLeaveDepartmentName } from "@/components/Leave/leaveEmployeeUtils";

export default function LeaveOverview() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const { user, refreshUser, viewMode } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [isPastLeave, setIsPastLeave] = useState(false);
  const [prefillValues, setPrefillValues] = useState(null);

  useEffect(() => {
    const requestStart = searchParams.get("requestStart");
    const requestEnd = searchParams.get("requestEnd");
    const leaveTypeId = searchParams.get("leaveTypeId");
    if (requestStart) {
      setPrefillValues({
        startDate: requestStart,
        endDate: requestEnd || requestStart,
        leaveTypeId: leaveTypeId || "",
      });
      setIsPastLeave(false);
      setShowForm(true);
      const next = new URLSearchParams(searchParams);
      next.delete("requestStart");
      next.delete("requestEnd");
      next.delete("leaveTypeId");
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  // When in Employee view mode, HR Admin is strictly limited to regular employee access.
  const isAdmin = isInAdminMode(user, viewMode);
  const isManager = checkIsManager(user);
  const selfEmploymentStatus = user?.employeeId?.employmentStatus;
  const canRequestForSelf = !selfEmploymentStatus || isLeaveEligibleStatus(selfEmploymentStatus);

  useEffect(() => {
    if (!canRequestForSelf) refreshUser();
  }, []);

  const { data: rawLeaveTypes = [] } = useLeaveTypes();
  const leaveTypes = useMemo(() => {
    if (isAdmin) return rawLeaveTypes;
    if (!canRequestForSelf) return [];
    return filterApplicableLeaveTypes(rawLeaveTypes, user?.employeeId);
  }, [isAdmin, canRequestForSelf, rawLeaveTypes, user?.employeeId]);

  const { data: employees = [] } = useLeaveEligibleEmployees();

  const { data: publicHolidays = [] } = useQuery({
    queryKey: ['publicHolidays'],
    queryFn: async () => {
      const res = await leaveApi.getPublicHolidays();
      return Array.isArray(res) ? res : res?.data || [];
    },
  });

  const activeEmployeeId = getRefId(user?.employeeId);

  const { data: leaveRequests = [] } = useQuery({
    queryKey: ['leave-requests', 'my', activeEmployeeId],
    queryFn: async () => {
      const payload = await leaveApi.getMyRequests({ page: 1, limit: 100 });

      const list = Array.isArray(payload) ? payload : payload?.data || [];
      return list.map(l => {
        const emp = l.employeeId || {};
        const typeName = l.leaveTypeId?.name || l.leaveType?.name || 'Annual Leave';

        return {
          ...l,
          id: l._id || l.id,
          employee_email: emp.email || l.employee_email || (typeof emp === 'string' ? emp : ''),
          employee_name: getLeaveEmployeeName(l),
          department_name: getLeaveDepartmentName(l),
          leave_type: typeName,
          start_date: l.startDate || l.start_date,
          end_date: l.endDate || l.end_date,
          total_days: l.totalDays || l.total_days || 0,
          isHalfDay: !!l.isHalfDay,
          selectedDates: l.selectedDates || [],
          attachment_url: l.attachmentUrl || l.attachment_url || '',
          handover_note: l.handoverNote || l.handover_note || '',
          handover_note_url: l.handoverNoteUrl || l.handover_note_url || '',
          relief_officer_id: l.reliefOfficerId?._id || l.reliefOfficerId?.id || l.reliefOfficerId || '',
          relief_officer_name: l.reliefOfficerId?.fullName || l.reliefOfficerId?.name || '',
          relief_officer_status: l.reliefOfficerStatus || 'PENDING',
          relief_officer_comments: l.reliefOfficerComments || '',
          approvers: l.approvers || [],
          isAnnualPlan: Boolean(l.isAnnualPlan || l.leavePlanId),
          isPastLeave: Boolean(l.isPastLeave),
        };
      });
    },
    enabled: !!user,
    initialData: [],
  });

  const { data: reliefRequests = [] } = useQuery({
    queryKey: ['relief-requests'],
    queryFn: async () => {
      const res = await leaveApi.getReliefRequests();
      return Array.isArray(res) ? res : res?.data || [];
    },
    enabled: !!user,
  });

  const confirmReliefMutation = useMutation({
    mutationFn: async ({ id, action, comments }) => {
      return leaveApi.confirmReliefHandover(id, { action, comments });
    },
    onSuccess: (_, vars) => {
      toast.success(vars.action === 'CONFIRMED' ? 'Handover note confirmed successfully!' : 'Handover confirmation declined.');
      queryClient.invalidateQueries({ queryKey: ['relief-requests'] });
      queryClient.invalidateQueries({ queryKey: ['leave-requests'] });
      queryClient.invalidateQueries({ queryKey: ['pendingApprovals'] });
      queryClient.invalidateQueries({ queryKey: ['pendingApprovalsCount'] });
      queryClient.refetchQueries({ queryKey: ['pendingApprovalsCount'] });
    },
    onError: (err) => {
      toast.error(extractErrorMessage(err, 'Failed to update handover confirmation.'));
    }
  });

  const { data: leaveBalances = [], isLoading: isLoadingBalances, refetch: refetchBalances } = useQuery({
    queryKey: ['leave-balances', activeEmployeeId],
    queryFn: async () => {
      const res = activeEmployeeId
        ? await leaveApi.getBalances(activeEmployeeId)
        : await leaveApi.getMyBalance(new Date().getFullYear());

      return normalizeBalanceList(res);
    },
    enabled: !!user,
  });

  const updateLeaveMutation = useMutation({
    mutationFn: async ({ id, status, reason }) => {
      if (status === 'APPROVED') {
        return approvalsApi.approveLeave(id);
      } else if (status === 'REJECTED') {
        return approvalsApi.rejectLeave(id, reason || 'Rejected by reviewer');
      } else if (status === 'CANCELLED') {
        return leaveApi.cancelRequest(id);
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['leave-requests'] });
      queryClient.invalidateQueries({ queryKey: ['leave-balances'] });
      queryClient.invalidateQueries({ queryKey: ['pendingApprovals'] });
      queryClient.invalidateQueries({ queryKey: ['pendingApprovalsCount'] });
      queryClient.refetchQueries({ queryKey: ['pendingApprovalsCount'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      
      let actionText = 'updated';
      if (variables.status === 'APPROVED') actionText = 'approved';
      if (variables.status === 'REJECTED') actionText = 'rejected';
      if (variables.status === 'CANCELLED') actionText = 'cancelled';
      
      toast.success(`Leave request successfully ${actionText}`);
    },
    onError: (error) => {
      console.error(error);
      toast.error(extractErrorMessage(error, "Failed to update leave request."));
    }
  });

  const handleCancel = (request) => {
    updateLeaveMutation.mutate({ id: request.id, status: 'CANCELLED' });
  };

  const safeDate = (val) => {
    if (!val) return new Date();
    const d = new Date(val);
    if (!isNaN(d.getTime())) return d;
    const num = Number(val);
    if (!isNaN(num)) return new Date(num);
    return new Date();
  };

  const isOwnLeaveRequest = (request) => {
    const requestEmployeeId = getRefId(request.employeeId) || getRefId(request.employee_id);
    const currentEmployeeId = getRefId(user?.employeeId) || getRefId(user?.employee);
    const requestEmail = String(request.employee_email || request.employeeId?.email || '').toLowerCase();
    const currentEmail = String(user?.email || '').toLowerCase();

    return Boolean(
      (requestEmployeeId && currentEmployeeId && requestEmployeeId === currentEmployeeId) ||
      (requestEmail && currentEmail && requestEmail === currentEmail)
    );
  };

  const myRequests = leaveRequests.filter(isOwnLeaveRequest);

  const handleFormSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ['leave-requests'] });
    queryClient.invalidateQueries({ queryKey: ['pendingApprovals'] });
    queryClient.invalidateQueries({ queryKey: ['pendingApprovalsCount'] });
    queryClient.refetchQueries({ queryKey: ['pendingApprovalsCount'] });
    queryClient.invalidateQueries({ queryKey: ['notifications'] });
    refetchBalances();
    setShowForm(false);
    setIsPastLeave(false);
  };

  return (
    <div className="space-y-6">
      {/* Section Header & Actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-base sm:text-lg font-semibold text-slate-900">
            {isAdmin ? "Configured Leave Policies" : "Leave Balances"}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {isAdmin
              ? "Active leave categories and annual quotas configured for your organization."
              : "Your available leave days, configured entitlement, and pending requests for the year."}
          </p>
        </div>

        {leaveTypes.length > 0 && !isAdmin && !canRequestForSelf && (
          <p className="max-w-xs text-xs text-slate-500">
            {isSeparatedStatus(selfEmploymentStatus)
              ? "Leave requests are not available for former employees."
              : "You'll be able to request leave once your onboarding is complete."}
          </p>
        )}

        {leaveTypes.length > 0 && (isAdmin || canRequestForSelf) && (
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <Button
              onClick={() => {
                setShowForm(true);
                setIsPastLeave(true);
              }}
              variant="outline"
              className="h-9 px-3.5 text-xs font-medium rounded-lg border-slate-200 text-slate-700 hover:bg-slate-50 gap-1.5 cursor-pointer"
            >
              <History className="w-3.5 h-3.5" />
              <span>Log Past Leave</span>
            </Button>
            <Button
              onClick={() => {
                setShowForm(true);
                setIsPastLeave(false);
              }}
              className="h-9 px-4 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-lg shadow-sm gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>New Leave Request</span>
            </Button>
          </div>
        )}
      </div>

      <LeaveBalances
        leaveBalances={leaveBalances}
        leaveTypes={leaveTypes}
        isAdmin={isAdmin}
        isLoading={isLoadingBalances}
      />

      {/* Request Form Modal */}
      <LeaveOverviewFormCard
        isOpen={showForm}
        user={user}
        isAdmin={isAdmin}
        isPastLeave={isPastLeave}
        initialValues={prefillValues}
        employees={employees}
        leaveTypes={leaveTypes}
        leaveBalances={leaveBalances}
        publicHolidays={publicHolidays}
        onClose={() => {
          setShowForm(false);
          setIsPastLeave(false);
          setPrefillValues(null);
        }}
        onSuccess={handleFormSuccess}
      />

      <ReliefHandoverConfirmations
        requests={reliefRequests}
        onConfirm={confirmReliefMutation.mutate}
        isPending={confirmReliefMutation.isPending}
        safeDate={safeDate}
      />

      <MyLeaveRequests
        requests={myRequests}
        onCancel={handleCancel}
        safeDate={safeDate}
      />
    </div>
  );
}
