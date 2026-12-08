# Leave Approval Workflow: End-to-End Bug Fix & Alignment Specification

This document provides a complete, actionable technical specification for aligning and fixing the Leave Approval workflow across the TradeVu HR Frontend (`tradevu-hr`) and Backend (`tradevu-hr-backend`).

---

## Architecture Overview

```
[Employee Submits Leave Request]
          │
          ▼
[Backend resolves approval chain: LeaveType.approvalSteps || Org ApprovalWorkflow || Default: LINE_MANAGER -> HR_ADMIN]
          │
          ▼
[Initial Status: PENDING_APPROVAL, currentApprovalLevel: 0]
          │
          ├─── Stage 1: Line Manager (or Custom Approver)
          │         └── Approve -> currentApprovalLevel = 1, Status: PENDING_APPROVAL
          │
          ├─── Stage 2: HR Admin (Final Step)
          │         └── Approve -> Status: APPROVED, Balance: pending -> used
          │
          └─── At any stage:
                    └── Reject -> Status: REJECTED, Balance: pending restored
```

---

## TASK 1: Backend `reviewerEmployeeId` Resolution Fallback (Fix 403 Forbidden for Managers)

### Problem
In `tradevu-hr-backend/src/modules/approvals/approvals.controller.ts`, `@CurrentUser('employeeId') employeeId: string` extracts `employeeId` from the JWT session payload. However, in many database records, `user.employeeId` is undefined or not backfilled on the `User` document.
When `assertLeaveApprovalAccess` runs in `leave-approvals.service.ts`:
```typescript
if (requiredRole === 'LINE_MANAGER' || requiredRole === 'MANAGER') {
  if (!requester || !reviewerEmployeeId) {
    throw new ForbiddenException('Only the requester’s Line Manager can approve this step');
  }
```
If `reviewerEmployeeId` is `undefined`, valid Line Managers receive a `403 Forbidden` error even when they are indeed the employee's manager.

### Required Changes

**File:** `tradevu-hr-backend/src/modules/approvals/services/leave-approvals.service.ts`

1. In `progressLeaveApproval` and `requestLeaveInformation`, resolve the effective employee ID from `this.employeeModel` if `reviewerEmployeeId` is falsy:

```typescript
// Add at the beginning of progressLeaveApproval and requestLeaveInformation:
let effectiveEmployeeId = reviewerEmployeeId;
if (!effectiveEmployeeId && Types.ObjectId.isValid(reviewerId)) {
  const reviewerEmployee = await this.employeeModel
    .findOne({
      userId: new Types.ObjectId(reviewerId),
      organizationId: new Types.ObjectId(organizationId),
    })
    .select('_id')
    .lean();
  if (reviewerEmployee) {
    effectiveEmployeeId = reviewerEmployee._id.toString();
  }
}
```

2. Replace references to `reviewerEmployeeId` with `effectiveEmployeeId` in the rest of `progressLeaveApproval`, `requestLeaveInformation`, and `assertLeaveApprovalAccess`.

3. Ensure self-approval prevention checks against both `effectiveEmployeeId` and `leave.employeeId`:
```typescript
if (
  effectiveEmployeeId &&
  leave.employeeId?.toString() === effectiveEmployeeId.toString()
) {
  throw new ForbiddenException('You cannot approve or reject your own leave request');
}
```

---

## TASK 2: Case-Insensitive Action & Parameter Normalization in Leave Review Endpoint

### Problem
In `tradevu-hr-backend/src/modules/leave/leave.controller.ts`:
```typescript
@Put('requests/:id/review')
reviewRequest(..., @Body() dto: ReviewLeaveDto) {
  if (dto.action === ReviewAction.APPROVED) { // strictly 'APPROVED'
    return this.approvalsService.approveLeave(...);
  }
  return this.approvalsService.rejectLeave(...);
}
```
If a client sends `{ action: 'approved' }` (lowercase), `dto.action === ReviewAction.APPROVED` evaluates to `false`, causing the request to be **REJECTED** instead of approved.

### Required Changes

**File:** `tradevu-hr-backend/src/modules/leave/leave.controller.ts`

1. Normalize `dto.action` to uppercase before evaluation:
```typescript
@Put('requests/:id/review')
@Roles(Role.SUPER_ADMIN, Role.HR_ADMIN, Role.MANAGER)
reviewRequest(
  @OrgId() orgId: string,
  @CurrentUser('_id') userId: string,
  @CurrentUser('role') role: string,
  @CurrentUser('employeeId') employeeId: string,
  @Param('id') id: string,
  @Body() dto: ReviewLeaveDto,
) {
  const actionNormalized = String(dto.action || '').trim().toUpperCase();
  if (actionNormalized === ReviewAction.APPROVED || actionNormalized === 'APPROVE') {
    return this.approvalsService.approveLeave(orgId, id, userId, role, employeeId);
  }
  return this.approvalsService.rejectLeave(
    orgId,
    id,
    userId,
    dto.rejectionReason,
    role,
    employeeId,
  );
}
```

2. In `tradevu-hr-backend/src/modules/leave/dto/review-leave.dto.ts`, ensure `rejectionReason` or `reason` is accepted gracefully:
```typescript
import { IsString, IsOptional } from 'class-validator';

export class ReviewLeaveDto {
  @IsString()
  action: string;

  @IsOptional()
  @IsString()
  rejectionReason?: string;

  @IsOptional()
  @IsString()
  reason?: string;
}
```
And inside `reviewRequest`, fallback `dto.rejectionReason || dto.reason`.

---

## TASK 3: Frontend Status Alignment (`NEEDS_INFORMATION` Status Drift)

### Problem
In backend `leave-status.ts`:
```typescript
export const PENDING_LEAVE_STATUSES = [
  LeaveRequestStatus.PENDING_APPROVAL,
  LeaveRequestStatus.PENDING_HR,
  LeaveRequestStatus.PENDING_SUPER_ADMIN,
  LeaveRequestStatus.NEEDS_INFORMATION,
];
```
In frontend `tradevu-hr/src/lib/leaveStatus.js`:
`PENDING_LEAVE_STATUSES` **omits** `NEEDS_INFORMATION`.
When an approver clicks "Request Information", the backend badge count includes it (`1 pending`), but frontend `usePendingApprovalsData.js` filters it out because `isPendingLeaveStatus(l.status)` returns `false`. The user sees a badge count of `1` but an empty list.

### Required Changes

**File:** `tradevu-hr/src/lib/leaveStatus.js`

1. Update `PENDING_LEAVE_STATUSES` to include `NEEDS_INFORMATION`:
```javascript
export const PENDING_LEAVE_STATUSES = [
  LEAVE_STATUS.PENDING_APPROVAL,
  LEAVE_STATUS.PENDING_HR,
  LEAVE_STATUS.PENDING_SUPER_ADMIN,
  LEAVE_STATUS.NEEDS_INFORMATION,
];
```

---

## TASK 4: Harmonize Role Normalization & UI Display in `LeaveApprovalsTab.jsx`

### Problem
The backend saves default approval steps as:
- Step 1: `role: 'LINE_MANAGER'`
- Step 2: `role: 'HR_ADMIN'`

In `tradevu-hr/src/components/approvals/LeaveApprovalsTab.jsx`:
- `getLeaveApprovalStageInfo` checks `if (role === 'MANAGER')` and does NOT check `LINE_MANAGER` or `HEAD_OF_DEPARTMENT`.
- Result: Step 1 renders as `Stage 1/2: Waiting on LINE_MANAGER` with raw underscores and a purple badge.
- `hasManagerApproved` checks `leave.approvalLevels[0]?.role === 'MANAGER'`, which fails because the role is `'LINE_MANAGER'`.
- `HEAD_OF_DEPARTMENT` and `SUPER_ADMIN` authorization checks are missing, causing buttons to appear active for unauthorized users, leading to unexplained 403 toast errors upon click.

### Required Changes

**File:** `tradevu-hr/src/components/approvals/LeaveApprovalsTab.jsx`

1. Update `getLeaveApprovalStageInfo`:
```javascript
import { normalizeApprovalRole, getApprovalRoleLabel } from '@/lib/approvalSteps';

function getLeaveApprovalStageInfo(leave) {
  const levels = Array.isArray(leave.approvalLevels) ? leave.approvalLevels : [];
  const currentLevelIdx = leave.currentApprovalLevel || 0;

  if (!levels.length) {
    return {
      label: 'Awaiting Approval',
      role: 'ADMIN',
      badgeClass: 'bg-slate-50 text-slate-700 border-slate-200',
      icon: Clock,
      stepNumber: 1,
      totalSteps: 1,
    };
  }

  const currentStep = levels[currentLevelIdx] || levels[levels.length - 1];
  const role = normalizeApprovalRole(currentStep?.role);
  const stepNumber = Math.min(currentLevelIdx + 1, levels.length);
  const totalSteps = levels.length;

  if (role === 'LINE_MANAGER') {
    return {
      label: totalSteps > 1 ? `Stage ${stepNumber}/${totalSteps}: Waiting on Line Manager` : 'Waiting on Line Manager',
      role: 'LINE_MANAGER',
      badgeClass: 'bg-amber-50 text-amber-700 border-amber-200/80',
      icon: Clock,
      stepNumber,
      totalSteps,
    };
  }

  if (role === 'HEAD_OF_DEPARTMENT') {
    return {
      label: totalSteps > 1 ? `Stage ${stepNumber}/${totalSteps}: Waiting on Head of Department` : 'Waiting on Head of Department',
      role: 'HEAD_OF_DEPARTMENT',
      badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
      icon: UserCheck,
      stepNumber,
      totalSteps,
    };
  }

  if (role === 'HR_ADMIN') {
    return {
      label: totalSteps > 1 ? `Stage ${stepNumber}/${totalSteps}: Waiting on HR Admin` : 'Waiting on HR Admin',
      role: 'HR_ADMIN',
      badgeClass: 'bg-sky-50 text-sky-700 border-sky-200/80',
      icon: UserCheck,
      stepNumber,
      totalSteps,
    };
  }

  if (role === 'SUPER_ADMIN') {
    return {
      label: totalSteps > 1 ? `Stage ${stepNumber}/${totalSteps}: Waiting on Super Admin` : 'Waiting on Super Admin',
      role: 'SUPER_ADMIN',
      badgeClass: 'bg-red-50 text-red-700 border-red-200/80',
      icon: UserCheck,
      stepNumber,
      totalSteps,
    };
  }

  if (role === 'OTHER') {
    const approverName = currentStep?.approverName;
    return {
      label: totalSteps > 1
        ? `Stage ${stepNumber}/${totalSteps}: Waiting on ${approverName || 'Custom Approver'}`
        : `Waiting on ${approverName || 'Custom Approver'}`,
      role: 'OTHER',
      badgeClass: 'bg-purple-50 text-purple-700 border-purple-200/80',
      icon: UserCheck,
      stepNumber,
      totalSteps,
      designatedUserId: currentStep?.userId,
      designatedEmployeeId: currentStep?.employeeId,
      approverName,
    };
  }

  return {
    label: totalSteps > 1 ? `Stage ${stepNumber}/${totalSteps}: Waiting on ${getApprovalRoleLabel(role)}` : `Waiting on ${getApprovalRoleLabel(role)}`,
    role,
    badgeClass: 'bg-slate-50 text-slate-700 border-slate-200/80',
    icon: Clock,
    stepNumber,
    totalSteps,
  };
}
```

2. Update `hasManagerApproved` check in `LeaveApprovalsTab.jsx`:
```javascript
const hasManagerApproved = Boolean(
  (leave.approvalHistory || leave.approvers || []).some(
    (h) =>
      (String(h.action).toUpperCase() === 'APPROVED') &&
      (['LINE_MANAGER', 'MANAGER'].includes(normalizeApprovalRole(h.role)) || h.level === 0)
  ) ||
  ((leave.currentApprovalLevel || 0) > 0 &&
    Array.isArray(leave.approvalLevels) &&
    ['LINE_MANAGER', 'MANAGER'].includes(normalizeApprovalRole(leave.approvalLevels[0]?.role)))
);
```

3. Update permission gates in `LeaveApprovalsTab.jsx`:
```javascript
if (!isSuperAdmin) {
  if (stageInfo.role === 'OTHER') {
    const isDesignated =
      (stageInfo.designatedUserId && String(stageInfo.designatedUserId) === String(user?.id || user?._id)) ||
      (stageInfo.designatedEmployeeId && String(stageInfo.designatedEmployeeId) === String(currentEmployeeId));

    if (!isDesignated && !isHrAdmin) {
      canApprove = false;
      disabledReason = stageInfo.approverName
        ? `Requires approval from designated approver: ${stageInfo.approverName}`
        : 'Requires approval from designated custom approver';
    }
  } else if (stageInfo.role === 'LINE_MANAGER') {
    if (isManager) {
      if (currentEmployeeId) {
        const isAuthorized =
          (leave.employee?.managerId && leave.employee.managerId.toString() === currentEmployeeId.toString()) ||
          (leave.employee?.departmentManagerId && leave.employee.departmentManagerId.toString() === currentEmployeeId.toString());
        if (!isAuthorized) {
          canApprove = false;
          disabledReason = 'Only direct Line Managers or Department Heads can approve this stage';
        }
      }
    } else if (isHrAdmin) {
      canApprove = false;
      disabledReason = 'Requires Line Manager approval first';
    }
  } else if (stageInfo.role === 'HEAD_OF_DEPARTMENT') {
    const isDeptHead = leave.employee?.departmentManagerId && currentEmployeeId && leave.employee.departmentManagerId.toString() === currentEmployeeId.toString();
    if (!isDeptHead && !isHrAdmin) {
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
```

---

## TASK 5: Frontend Normalization Drift in `src/lib/approvalSteps.js`

### Problem
In `tradevu-hr/src/lib/approvalSteps.js`:
```javascript
if (upper === 'OTHER' || upper === 'OTHER*' || upper === 'FINANCE' || upper === 'FINANCE_ADMIN') return 'OTHER';
```
Normalizing `FINANCE_ADMIN` to `'OTHER'` breaks backend steps because backend `approval-step.ts` supports `Role.FINANCE_ADMIN` natively without requiring custom user IDs.

### Required Changes

**File:** `tradevu-hr/src/lib/approvalSteps.js`

1. Keep `FINANCE_ADMIN` intact:
```javascript
export const normalizeApprovalRole = (role) => {
  const upper = String(role || '').trim().toUpperCase();
  if (upper === 'MANAGER' || upper === 'LINE_MANAGER' || upper === 'LINEMANAGER') return 'LINE_MANAGER';
  if (upper === 'HOD' || upper === 'HEAD_OF_DEPARTMENT' || upper === 'DEPARTMENT_HEAD') return 'HEAD_OF_DEPARTMENT';
  if (upper === 'HR_ADMIN' || upper === 'HRADMIN' || upper === 'HR') return 'HR_ADMIN';
  if (upper === 'SUPER_ADMIN' || upper === 'SUPERADMIN') return 'SUPER_ADMIN';
  if (upper === 'FINANCE' || upper === 'FINANCE_ADMIN') return 'FINANCE_ADMIN';
  if (upper === 'OTHER' || upper === 'OTHER*') return 'OTHER';
  return upper;
};
```

---

## TASK 6: Scoped Pending Approvals Access (Manager Privacy & Security)

### Problem
In `tradevu-hr-backend/src/modules/approvals/services/approvals-dashboard.service.ts`:
`getPendingApprovals` returns all leave requests for the entire company. Any user calling `GET /approvals/pending` retrieves all employee leaves. Furthermore, managers see all employees' leave requests instead of only those pending their specific approval level.

### Required Changes

**File:** `tradevu-hr-backend/src/modules/approvals/approvals.controller.ts`

1. Pass `@CurrentUser() user: any` to `getPendingApprovals`:
```typescript
@Get('pending')
@Roles(Role.SUPER_ADMIN, Role.HR_ADMIN, Role.MANAGER)
getPendingApprovals(
  @OrgId() orgId: string,
  @CurrentUser() user: any,
) {
  return this.approvalsService.getPendingApprovals(orgId, user);
}
```

**File:** `tradevu-hr-backend/src/modules/approvals/approvals.service.ts`

2. Pass `currentUser` into `dashboardService.getPendingApprovals(organizationId, currentUser)`.

**File:** `tradevu-hr-backend/src/modules/approvals/services/approvals-dashboard.service.ts`

3. In `getPendingApprovals(organizationId: string, currentUser?: any)`, apply role-based filtering:
```typescript
async getPendingApprovals(organizationId: string, currentUser?: any) {
  const orgObjectId = new Types.ObjectId(organizationId);
  const userRole = currentUser?.role;
  const isAdmin = ['HR_ADMIN', 'SUPER_ADMIN', 'FINANCE_ADMIN'].includes(userRole) || currentUser?.isOrgOwner;
  const userEmpId = currentUser?.employeeId?.toString() || currentUser?.employee?._id?.toString();

  // If user is a MANAGER, find employees they manage
  let managedEmployeeIds: Types.ObjectId[] = [];
  if (!isAdmin && userEmpId) {
    const managed = await this.employeeModel.find({
      organizationId: orgObjectId,
      $or: [
        { managerId: new Types.ObjectId(userEmpId) },
        // Also include department managed employees if user is department head
      ],
    }).select('_id').lean();
    managedEmployeeIds = managed.map(m => m._id);
  }

  // Filter leave requests query
  const leaveQuery: any = { organizationId: orgObjectId };
  if (!isAdmin) {
    leaveQuery.$or = [
      { employeeId: { $in: managedEmployeeIds } },
      { 'approvalLevels.userId': currentUser?._id?.toString() },
      { 'approvalLevels.employeeId': userEmpId },
    ];
  }

  const [employees, documents, leaveRequests, ...] = await Promise.all([
    this.employeeModel.find({ organizationId: orgObjectId }).populate('departmentId', 'name').lean(),
    this.documentModel.find({ organizationId: orgObjectId }).sort({ createdAt: -1 }).lean(),
    this.leaveModel
      .find(leaveQuery)
      .populate({
        path: 'employeeId',
        select: 'fullName email managerId departmentId',
        populate: { path: 'departmentId', select: 'managerId name' },
      })
      .populate('leaveTypeId', 'name')
      .sort({ createdAt: -1 })
      .lean(),
    // ...
```

---

## TASK 7: Multi-Level Progression Notifications

### Problem
When a Line Manager approves a leave request:
- `progressLeaveApproval` increments `currentApprovalLevel` from `0` to `1` while keeping status `PENDING_APPROVAL`.
- The system **never** notifies the next approver (HR Admin) by email or in-app notification.
- The employee does not receive any update that their line manager approved and the request is now with HR.

### Required Changes

**File:** `tradevu-hr-backend/src/modules/approvals/services/leave-approvals.service.ts`

1. In `progressLeaveApproval`, add notification dispatch when advancing to the next level:
```typescript
// Inside progressLeaveApproval after leave.save():
if (nextStatus === LeaveRequestStatus.PENDING_APPROVAL && currentLevel + 1 < levels.length) {
  const nextStep = levels[leave.currentApprovalLevel];
  const nextRole = nextStep?.role;

  // 1. Notify employee of progression
  const requester = await this.employeeModel.findById(leave.employeeId).select('userId fullName email').lean();
  if (requester?.userId) {
    await this.notificationsService.create({
      organizationId,
      userId: requester.userId.toString(),
      type: NotificationType.GENERAL,
      title: 'Leave Request Progress Update',
      message: `Your leave request was approved by your Line Manager and has moved to ${nextStep?.approverName || nextRole} for review.`,
      link: '/leavemanagement',
      notificationData: { leaveRequestId: leave._id.toString(), status: leave.status },
    }).catch(() => {});
  }

  // 2. Notify next approvers (e.g. HR Admins)
  if (nextRole === 'HR_ADMIN' || nextRole === 'SUPER_ADMIN') {
    const hrUsers = await this.userModel.find({
      organizationId: new Types.ObjectId(organizationId),
      role: { $in: ['HR_ADMIN', 'SUPER_ADMIN'] },
      isActive: true,
    }).select('_id email fullName').lean();

    for (const hr of hrUsers) {
      await this.notificationsService.create({
        organizationId,
        userId: hr._id.toString(),
        type: NotificationType.PENDING_APPROVAL,
        title: 'Leave Request Awaiting HR Approval',
        message: `${requester?.fullName || 'An employee'}'s leave request has been approved by their Line Manager and is awaiting your review.`,
        link: '/pendingapprovals',
        notificationData: { leaveRequestId: leave._id.toString() },
      }).catch(() => {});
    }
  } else if (nextRole === 'OTHER' && nextStep?.userId) {
    await this.notificationsService.create({
      organizationId,
      userId: nextStep.userId,
      type: NotificationType.PENDING_APPROVAL,
      title: 'Leave Request Awaiting Your Approval',
      message: `${requester?.fullName || 'An employee'}'s leave request is awaiting your review.`,
      link: '/pendingapprovals',
      notificationData: { leaveRequestId: leave._id.toString() },
    }).catch(() => {});
  }
}
```

---

## TASK 8: Resetting Leave Type Approval Steps on Switching to Org Default

### Problem
In `tradevu-hr/src/components/Leave/LeaveTypeForm.jsx`:
When a user toggles the radio group from "Custom steps for this leave type" to "Organization default", `formData.approvalSteps` retains its existing array. Submitting the form continues to send `approvalSteps: [...]` to the backend, preventing the leave type from ever reverting to the organization default.

### Required Changes

**File:** `tradevu-hr/src/components/Leave/LeaveTypeForm.jsx`

1. Clear `approvalSteps` when switching to `default`:
```jsx
<RadioGroup
  value={formData.approvalMode || 'default'}
  onValueChange={(approvalMode) =>
    setFormData((prev) => ({
      ...prev,
      approvalMode,
      approvalSteps:
        approvalMode === 'custom'
          ? (prev.approvalSteps && prev.approvalSteps.length > 0 ? prev.approvalSteps : DEFAULT_LEAVE_APPROVAL_STEPS)
          : [], // Clear steps so it defaults to org workflow
    }))
  }
  className="space-y-2"
>
```

---

## Verification & Test Checklist

After applying the changes, verify the following scenarios:

1. **Manager Approval (JWT Fallback)**:
   - Log in as a Line Manager whose `user.employeeId` is unpopulated in MongoDB.
   - Open Pending Approvals and click **Approve** on a direct report's leave request.
   - Confirm approval succeeds without `403 Forbidden`.

2. **Stage Progression**:
   - For a 2-stage workflow (`LINE_MANAGER` -> `HR_ADMIN`), confirm:
     - Stage 1 displays badge: `Stage 1/2: Waiting on Line Manager` (Amber).
     - After Line Manager approves, request updates to `Stage 2/2: Waiting on HR Admin` (Sky Blue).
     - Employee receives in-app progress update notification.
     - HR Admin receives notification in Pending Approvals.
     - Final approval by HR Admin sets status to `APPROVED` and moves balance from `pending` to `used`.

3. **Status Filter Consistency (`NEEDS_INFORMATION`)**:
   - Submit a leave request and have an approver request information.
   - Confirm the request remains visible in the Pending Approvals tab and the badge count accurately reflects the item.

4. **Review Endpoint Casing**:
   - Send `PUT /leave/requests/:id/review` with `{ action: 'approved' }` and `{ action: 'APPROVED' }`. Both must approve rather than reject.

5. **Reverting Leave Type to Org Default**:
   - Edit a leave type, change approval mode to "Organization default", and save.
   - Confirm `approvalSteps` is empty (`[]`) and new requests follow the organization's default workflow.
