import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { leaveApi, approvalsApi, organizationsApi, employeesApi } from '@/api';
import { useAuth } from '@/lib/AuthContext';
import { isHrAdmin, isSuperAdmin } from '@/lib/roleUtils';
import { useLeaveTypes, LEAVE_TYPE_KEYS } from '@/hooks/useLeaveTypesQuery';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  formatApprovalChain,
  normalizeApprovalSteps,
  DEFAULT_LEAVE_APPROVAL_STEPS,
  FULL_LEAVE_APPROVAL_FLOW,
} from '@/lib/approvalSteps';
import { toTitleCase } from '@/lib/utils';
import { normalizeEmploymentTypes, normalizeEmployeeClasses } from '@/lib/formOptions';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Calendar, Plus } from 'lucide-react';
import LeaveTypeForm from '@/components/Leave/LeaveTypeForm';
import LeaveTypeCard from '@/components/Leave/LeaveTypeCard';
import LeaveTypesStatsOverview from '@/components/Leave/LeaveTypesStatsOverview';

const DEFAULT_FORM_DATA = {
  name: '',
  code: '',
  daysPerYear: 10,
  isPaid: true,
  requiresApproval: true,
  requiresReliefOfficer: true,
  requiresHandover: false,
  handoverRequirement: 'OPTIONAL',
  hasNoticePeriod: false,
  noticePeriodDays: 0,
  requiresAttachment: false,
  attachmentMinDays: '',
  allowHalfDay: false,
  isProrationEnabled: false,
  isAccrualEnabled: false,
  accrualType: 'ALL_AT_ONCE',
  maxCarryOver: 0,
  approvalMode: 'default',
  approvalSteps: DEFAULT_LEAVE_APPROVAL_STEPS,
  onlyConfirmed: false,
  employmentTypes: [],
  employeeClasses: [],
  applicableGenders: [],
  daysExceptions: [],
};

export default function SettingsLeaveTypes() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [leaveTypeToDelete, setLeaveTypeToDelete] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_FORM_DATA);

  const { data: orgData } = useQuery({
    queryKey: ['organization', 'me'],
    queryFn: async () => {
      const res = await organizationsApi.getMyOrganization();
      return res?.data || res;
    },
  });
  const employmentTypeOptions = normalizeEmploymentTypes(orgData?.employmentTypes);
  const employeeClassOptions = normalizeEmployeeClasses(orgData?.employeeClasses);

  const { data: rawEmployees = [] } = useQuery({
    queryKey: ['employees', 'list'],
    queryFn: async () => {
      const res = await employeesApi.getAllEmployees();
      return Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
    },
  });
  const employees = (Array.isArray(rawEmployees) ? rawEmployees : []).map((emp) => ({
    id: String(emp._id || emp.id),
    userId: emp.userId?._id || emp.userId?.id || emp.userId || undefined,
    fullName: emp.fullName || `${emp.firstName || ''} ${emp.lastName || ''}`.trim() || emp.email,
    email: emp.email,
    jobTitle: emp.jobTitle || emp.job_title || '',
    employmentStatus: emp.employmentStatus || emp.employment_status || emp.status || '',
    userActive: emp.userActive,
    isActive: emp.isActive,
    employeeClass: emp.employeeClass || emp.employee_class || '',
  }));

  const { data: workflowData } = useQuery({
    queryKey: ['workflows'],
    queryFn: approvalsApi.getWorkflows,
  });
  const workflows = Array.isArray(workflowData) ? workflowData : workflowData?.data || [];
  const defaultLeaveWorkflow = workflows.find((workflow) => workflow.type === 'leave' && workflow.isActive !== false);
  const defaultChainLabel = defaultLeaveWorkflow?.levels?.length
    ? formatApprovalChain(defaultLeaveWorkflow.levels)
    : formatApprovalChain(DEFAULT_LEAVE_APPROVAL_STEPS);

  const { data: leaveTypes = [], isLoading } = useLeaveTypes();

  const { mutate: createLeaveType, isPending: isCreating } = useMutation({
    mutationFn: (variables) => leaveApi.createLeaveType(variables),
    onSuccess: () => {
      toast.success("Leave Type created successfully!");
      queryClient.invalidateQueries({ queryKey: LEAVE_TYPE_KEYS.all });
      queryClient.invalidateQueries({ queryKey: ['leave-balances'] });
      queryClient.invalidateQueries({ queryKey: ['leave-balance-my'] });
      queryClient.invalidateQueries({ queryKey: ['employee-leave-balances'] });
      resetForm();
    },
    onError: (err) => {
      toast.error(err.response?.errors?.[0]?.message || err.message || "Failed to create leave type.");
    }
  });

  const { mutate: updateLeaveType, isPending: isUpdating } = useMutation({
    mutationFn: ({ id, ...variables }) => leaveApi.updateLeaveType(id, variables),
    onSuccess: () => {
      toast.success("Leave Type updated successfully!");
      queryClient.invalidateQueries({ queryKey: LEAVE_TYPE_KEYS.all });
      queryClient.invalidateQueries({ queryKey: ['leave-balances'] });
      queryClient.invalidateQueries({ queryKey: ['leave-balance-my'] });
      queryClient.invalidateQueries({ queryKey: ['employee-leave-balances'] });
      resetForm();
    },
    onError: (err) => {
      toast.error(err.response?.errors?.[0]?.message || err.message || "Failed to update leave type.");
    }
  });

  const isPending = isCreating || isUpdating;
  const canDeleteLeaveTypes = isSuperAdmin(user) || isHrAdmin(user);

  const { mutate: deleteLeaveType, isPending: isDeleting } = useMutation({
    mutationFn: (id) => leaveApi.deleteLeaveType(id),
    onSuccess: () => {
      toast.success('Leave Type deleted successfully!');
      queryClient.invalidateQueries({ queryKey: LEAVE_TYPE_KEYS.all });
      setLeaveTypeToDelete(null);
    },
    onError: (err) => {
      toast.error(err.message || 'Failed to delete leave type.');
    },
  });

  const resetForm = () => {
    setIsAdding(false);
    setEditingId(null);
    setFormData(DEFAULT_FORM_DATA);
  };

  const hydrateOtherStepApprovers = (steps, employeesList = []) => {
    const normalized = normalizeApprovalSteps(steps);
    return normalized.map((step) => {
      if (String(step.role || '').toUpperCase() !== 'OTHER') return step;
      const matched = employeesList.find(
        (emp) =>
          (step.employeeId && String(emp.id) === String(step.employeeId)) ||
          (step.userId && emp.userId && String(emp.userId) === String(step.userId)),
      );
      if (!matched) return step;
      return {
        ...step,
        ...(step.userId || matched.userId ? { userId: String(step.userId || matched.userId) } : {}),
        employeeId: String(step.employeeId || matched.id),
        approverName: step.approverName || matched.fullName || 'Custom Approver',
      };
    });
  };

  const handleEdit = (lt) => {
    const approvalSteps = hydrateOtherStepApprovers(lt.approvalSteps, employees);
    const hasNotice = Boolean(lt.hasNoticePeriod || (lt.noticePeriodDays && lt.noticePeriodDays > 0) || (lt.noticeDaysRequired && lt.noticeDaysRequired > 0));
    const noticeDays = hasNotice ? (lt.noticePeriodDays ?? lt.noticeDaysRequired ?? 0) : 0;
    const requiresHandover = Boolean(lt.requiresHandover || lt.handoverRequirement === 'COMPULSORY');

    setFormData({
      name: lt.name,
      code: lt.code || '',
      daysPerYear: lt.defaultDays ?? lt.daysPerYear ?? 10,
      isPaid: lt.isPaid,
      requiresApproval: lt.requiresApproval,
      requiresReliefOfficer: lt.requiresReliefOfficer !== false,
      requiresHandover,
      handoverRequirement: requiresHandover ? 'COMPULSORY' : 'OPTIONAL',
      hasNoticePeriod: hasNotice,
      noticePeriodDays: noticeDays,
      requiresAttachment: lt.requiresAttachment ?? DEFAULT_FORM_DATA.requiresAttachment,
      attachmentMinDays: lt.attachmentMinDays ?? DEFAULT_FORM_DATA.attachmentMinDays,
      allowHalfDay: false,
      isProrationEnabled:
        typeof lt.isProrationEnabled === 'boolean'
          ? lt.isProrationEnabled
          : (/annual/i.test(lt.name || '') || String(lt.code || '').toLowerCase() === 'annual'),
      isAccrualEnabled: Boolean(lt.isAccrualEnabled || lt.accrualType === 'MONTHLY'),
      accrualType: (lt.isAccrualEnabled || lt.accrualType === 'MONTHLY') ? 'MONTHLY' : 'ALL_AT_ONCE',
      maxCarryOver: lt.maxCarryOver ?? 0,
      approvalMode: approvalSteps.length > 0 ? 'custom' : 'default',
      approvalSteps: approvalSteps.length > 0 ? approvalSteps : DEFAULT_LEAVE_APPROVAL_STEPS,
      onlyConfirmed: Boolean(lt.onlyConfirmed),
      employmentTypes: Array.isArray(lt.employmentTypes) ? lt.employmentTypes : [],
      employeeClasses: Array.isArray(lt.employeeClasses) ? lt.employeeClasses : [],
      applicableGenders: Array.isArray(lt.applicableGenders) ? lt.applicableGenders : [],
      daysExceptions: Array.isArray(lt.daysExceptions) ? lt.daysExceptions : [],
    });
    setEditingId(lt.id || lt._id);
    setIsAdding(true);
  };

  const handleDelete = (lt) => {
    const leaveTypeId = lt.id || lt._id;
    if (!leaveTypeId) return;
    setLeaveTypeToDelete({ id: leaveTypeId, name: lt.name });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name) return toast.error("Name is required");
    
    const useCustomSteps = formData.requiresApproval && formData.approvalMode === 'custom';
    if (useCustomSteps && formData.approvalSteps.length === 0) {
      return toast.error('Add at least one approval step, or use the organization default.');
    }
    if (useCustomSteps) {
      const hasUnassignedOther = (formData.approvalSteps || []).some(
        (step) => String(step.role).toUpperCase() === 'OTHER' && !step.userId && !step.employeeId
      );
      if (hasUnassignedOther) {
        return toast.error('Please designate a specific employee for all approval steps marked "Other".');
      }
    }

    const noticeDays = formData.hasNoticePeriod ? Math.max(0, parseInt(formData.noticePeriodDays, 10) || 0) : 0;
    const isHandoverRequired = Boolean(formData.requiresHandover || formData.handoverRequirement === 'COMPULSORY');
    const defaultDaysVal = parseFloat(formData.daysPerYear) || 0;

    if (Array.isArray(formData.daysExceptions) && formData.daysExceptions.length > 0) {
      const invalidEx = formData.daysExceptions.find((ex) => {
        const d = Number(ex.days);
        return isNaN(d) || d < 0;
      });
      if (invalidEx) {
        const targetLabel = invalidEx.subjectName || invalidEx.subjectId || invalidEx.category || 'exception';
        return toast.error(
          `Exception days for "${targetLabel}" cannot be negative.`
        );
      }
    }

    const payload = {
      name: formData.name,
      code: formData.code || undefined,
      defaultDays: parseFloat(formData.daysPerYear) || 0,
      isPaid: formData.isPaid,
      requiresApproval: formData.requiresApproval,
      requiresReliefOfficer: formData.requiresReliefOfficer !== false,
      requiresHandover: isHandoverRequired,
      handoverRequirement: isHandoverRequired ? 'COMPULSORY' : 'OPTIONAL',
      hasNoticePeriod: Boolean(formData.hasNoticePeriod),
      noticePeriodDays: noticeDays,
      noticeDaysRequired: noticeDays,
      requiresAttachment: Boolean(formData.requiresAttachment),
      attachmentMinDays: formData.requiresAttachment ? Math.max(0, parseInt(formData.attachmentMinDays, 10) || 0) : 0,
      allowHalfDay: false,
      isProrationEnabled: Boolean(formData.isProrationEnabled),
      isAccrualEnabled: Boolean(formData.isAccrualEnabled),
      accrualType: formData.isAccrualEnabled ? 'MONTHLY' : 'ALL_AT_ONCE',
      maxCarryOver: formData.maxCarryOver ?? 0,
      approvalSteps: useCustomSteps ? hydrateOtherStepApprovers(formData.approvalSteps, employees) : [],
      onlyConfirmed: Boolean(formData.onlyConfirmed),
      employmentTypes: Array.isArray(formData.employmentTypes) ? formData.employmentTypes : [],
      employeeClasses: Array.isArray(formData.employeeClasses) ? formData.employeeClasses : [],
      applicableGenders: Array.isArray(formData.applicableGenders) ? formData.applicableGenders : [],
      daysExceptions: Array.isArray(formData.daysExceptions) ? formData.daysExceptions : [],
    };

    if (editingId) {
      updateLeaveType({ id: editingId, ...payload });
    } else {
      createLeaveType(payload);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Leave Types</h2>
          <p className="mt-1 text-sm text-slate-500">
            Configure leave policies, quotas, and approval rules.
          </p>
        </div>
        <Button
          onClick={() => {
            resetForm();
            setIsAdding(true);
          }}
          className="h-9 px-4 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-lg gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Leave Type
        </Button>
      </div>

      {/* Summary Stats Overview */}
      <LeaveTypesStatsOverview leaveTypes={leaveTypes} />

      {/* Grid of Leave Types */}
      {isLoading ? (
        <Card className="border-slate-200">
          <CardContent className="p-12 text-center text-slate-500">
            <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-solid border-blue-600 border-r-transparent mb-2" />
            <p className="text-sm">Loading leave types...</p>
          </CardContent>
        </Card>
      ) : leaveTypes.length === 0 ? (
        <div className="text-center p-12 bg-white rounded-xl border border-slate-200 border-dashed">
          <div className="bg-blue-50 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
            <Calendar className="w-6 h-6 text-blue-600" />
          </div>
          <h4 className="text-base font-semibold text-slate-900 mb-1">No leave types configured</h4>
          <p className="text-sm text-slate-500 mb-4 max-w-sm mx-auto">
            Create your organization's leave policies, quotas, and applicable workforce groups.
          </p>
            <Button onClick={() => { resetForm(); setIsAdding(true); }}>
            <Plus className="w-4 h-4 mr-2" /> Create First Leave Type
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 auto-rows-fr">
          {leaveTypes.map((lt) => (
            <LeaveTypeCard
              key={lt.id || lt._id}
              leaveType={lt}
              defaultChainLabel={defaultChainLabel}
              canDelete={canDeleteLeaveTypes}
              isDeleting={isDeleting}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Modal Dialog Form */}
      <LeaveTypeForm
        isOpen={isAdding}
        onOpenChange={(open) => {
          if (!open) resetForm();
          else setIsAdding(true);
        }}
        formData={formData}
        setFormData={setFormData}
        onSubmit={handleSubmit}
        onCancel={resetForm}
        isPending={isPending}
        editingId={editingId}
        defaultChainLabel={defaultChainLabel}
        employmentTypeOptions={employmentTypeOptions}
        employeeClassOptions={employeeClassOptions}
        employees={employees}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={!!leaveTypeToDelete}
        onOpenChange={(open) => !open && setLeaveTypeToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete leave type?</AlertDialogTitle>
            <AlertDialogDescription>
              This will deactivate {leaveTypeToDelete?.name || 'this leave type'} and remove it from available leave types. Existing records will not be deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={() => deleteLeaveType(leaveTypeToDelete.id)}
              disabled={isDeleting}
            >
              {isDeleting ? 'Deleting...' : 'Delete leave type'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
