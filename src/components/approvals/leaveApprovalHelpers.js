import { normalizeApprovalRole, getApprovalRoleLabel } from '@/lib/approvalSteps';
import { canEmployeeClassApproveLeave } from '@/lib/roleUtils';

const ROLE_LABELS = {
  LINE_MANAGER: 'Line Manager',
  HEAD_OF_DEPARTMENT: 'Head of Department',
  HR_ADMIN: 'HR Admin',
  SUPER_ADMIN: 'Super Admin',
  FINANCE_ADMIN: 'Finance',
};

const idEq = (a, b) => Boolean(a && b && String(a) === String(b));

function stepLabel(step) {
  const role = normalizeApprovalRole(step?.role);
  if (role === 'OTHER') return step?.approverName || 'Custom Approver';
  return ROLE_LABELS[role] || getApprovalRoleLabel(role);
}

export function getLeaveApprovalStageInfo(leave) {
  const levels = Array.isArray(leave.approvalLevels) ? leave.approvalLevels : [];
  const currentLevelIdx = leave.currentApprovalLevel || 0;

  if (!levels.length) {
    return { role: 'ADMIN', approverLabel: 'Approver', stepNumber: 1, totalSteps: 1 };
  }

  const currentStep = levels[currentLevelIdx] || levels[levels.length - 1];
  const role = normalizeApprovalRole(currentStep?.role);
  return {
    role,
    approverLabel: stepLabel(currentStep),
    stepNumber: Math.min(currentLevelIdx + 1, levels.length),
    totalSteps: levels.length,
    designatedUserId: role === 'OTHER' ? currentStep?.userId : undefined,
    designatedEmployeeId: role === 'OTHER' ? currentStep?.employeeId : undefined,
    approverName: role === 'OTHER' ? currentStep?.approverName : undefined,
  };
}

/** Ordered stage list for the row stepper and the detail timeline. */
export function buildLeaveStageSteps(leave) {
  const levels = Array.isArray(leave.approvalLevels) ? leave.approvalLevels : [];
  const currentIdx = leave.currentApprovalLevel || 0;
  const approved = (leave.approvalHistory || []).filter(
    (h) => String(h.action).toUpperCase() === 'APPROVED'
  );

  if (!levels.length) {
    return [{ index: 0, label: 'Approver', status: 'current', actorName: null, actedAt: null }];
  }

  return levels.map((step, index) => {
    const entry = approved.find((h) => (h.level ?? -1) === index) || (index < currentIdx ? approved[index] : null);
    const status = index < currentIdx ? 'done' : index === currentIdx ? 'current' : 'upcoming';
    return {
      index,
      label: stepLabel(step),
      status,
      actorName: entry?.actorName || null,
      actedAt: entry?.createdAt || entry?.actedAt || entry?.date || null,
    };
  });
}

/**
 * Mirrors backend authorization so the UI only offers Approve/Reject to the
 * person who can actually act on the current stage.
 */
export function evaluateLeaveApprovalAccess(leave, ctx) {
  const { user, isSuperAdmin, isHrAdmin, isManager, currentEmployeeId } = ctx;
  const stageInfo = getLeaveApprovalStageInfo(leave);
  const waitingOnLabel = `Waiting on ${stageInfo.approverLabel}`;

  const isDesignatedCustomApprover =
    stageInfo.role === 'OTHER' &&
    (idEq(stageInfo.designatedUserId, user?.id || user?._id) ||
      idEq(stageInfo.designatedEmployeeId, currentEmployeeId));

  const hasManagerApproved = Boolean(
    (leave.approvalHistory || leave.approvers || []).some(
      (h) =>
        String(h.action).toUpperCase() === 'APPROVED' &&
        (['LINE_MANAGER', 'MANAGER'].includes(normalizeApprovalRole(h.role)) || h.level === 0)
    ) ||
      ((leave.currentApprovalLevel || 0) > 0 &&
        Array.isArray(leave.approvalLevels) &&
        ['LINE_MANAGER', 'MANAGER'].includes(normalizeApprovalRole(leave.approvalLevels[0]?.role)))
  );

  let canApprove = true;
  let disabledReason = null;

  if (!isSuperAdmin) {
    if (stageInfo.role === 'OTHER') {
      if (!isDesignatedCustomApprover) {
        canApprove = false;
        disabledReason = `Requires approval from ${stageInfo.approverName || 'the designated approver'}`;
      }
    } else if (stageInfo.role === 'LINE_MANAGER') {
      if (isManager) {
        if (currentEmployeeId) {
          const isAuthorizedManager =
            idEq(leave.employee?.managerId, currentEmployeeId) ||
            idEq(leave.employee?.departmentManagerId, currentEmployeeId);
          if (!isAuthorizedManager) {
            canApprove = false;
            disabledReason = 'Only the direct Line Manager or Department Head can approve this stage';
          } else if (!canEmployeeClassApproveLeave(user)) {
            canApprove = false;
            disabledReason = 'Your employment class cannot approve leave requests';
          }
        }
      } else if (isHrAdmin) {
        // HR may step in when there is no line manager or the manager's class can't approve.
        const hasNoLineManager = !leave.employee?.managerId && !leave.employee?.departmentManagerId;
        const lineManagerClassRestricted =
          leave.employee?.managerId && !canEmployeeClassApproveLeave(leave.employee?.managerId);
        if (!hasNoLineManager && !lineManagerClassRestricted) {
          canApprove = false;
          disabledReason = 'Requires Line Manager approval first';
        }
      }
    } else if (stageInfo.role === 'HEAD_OF_DEPARTMENT') {
      const isDepartmentHead = idEq(leave.employee?.departmentManagerId, currentEmployeeId);
      if (isDepartmentHead) {
        if (!canEmployeeClassApproveLeave(user)) {
          canApprove = false;
          disabledReason = 'Your employment class cannot approve leave requests';
        }
      } else if (!isHrAdmin) {
        canApprove = false;
        disabledReason = 'Only the Head of Department can approve this stage';
      }
    } else if (stageInfo.role === 'HR_ADMIN') {
      if (isManager && !isHrAdmin) {
        canApprove = false;
        disabledReason = 'Awaiting final HR Admin review';
      }
    }
  }

  // A manager who already signed off sees a neutral status instead of actions.
  const managerAlreadyActed =
    hasManagerApproved && isManager && !isSuperAdmin && !isHrAdmin && !isDesignatedCustomApprover;
  if (managerAlreadyActed) {
    canApprove = false;
    disabledReason = `You approved · ${waitingOnLabel.toLowerCase()}`;
  }

  return {
    canApprove,
    disabledReason,
    statusLabel: managerAlreadyActed ? 'Approved by you' : waitingOnLabel,
    isDesignatedCustomApprover,
    hasManagerApproved,
    stageInfo,
  };
}

export function getLeaveEmployeeName(leave, getEmployeeName) {
  return leave.employee?.fullName || getEmployeeName?.(leave.employeeId) || 'Employee';
}

export function filterLeaveRequests(leaves, { searchQuery, actionableOnly, accessById, getName, getDept }) {
  const q = String(searchQuery || '').trim().toLowerCase();
  return leaves.filter((leave) => {
    const id = String(leave.id || leave._id);
    if (actionableOnly && !accessById.get(id)?.canApprove) return false;
    if (!q) return true;
    const haystack = [getName(leave), getDept(leave), leave.leaveTypeName, leave.reason]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

export const getReliefStatus = (leave) =>
  String(leave.reliefOfficerStatus || leave.relief_officer_status || 'PENDING').toUpperCase();

export const getHandoverUrl = (leave) => leave.handoverNoteUrl || leave.handover_note_url || null;
