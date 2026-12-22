import { getRefId } from '@/lib/utils';
import { isPendingLeaveStatus } from '@/lib/leaveStatus';

export const isCompletedTask = (t) =>
  Boolean(
    t?.isCompleted ||
      ['completed', 'done', 'DONE', 'COMPLETED', 'review', 'REVIEW'].includes(t?.status)
  );

export function derivePendingApprovalLists(data, user) {
  const currentUserId = getRefId(user?.employeeId);
  const allEmployees = (data?.employees || []).filter((e) => {
    const empId = e.id || e._id;
    return empId !== currentUserId;
  });

  const pendingProfileReviews = allEmployees.filter(
    (e) =>
      e.employmentStatus === 'PENDING_APPROVAL' &&
      (!e.onboardingStatus ||
        ['NOT_STARTED', 'not_started', 'SUBMITTED', 'submitted', 'PENDING', 'pending'].includes(
          e.onboardingStatus
        ))
  );

  const pendingTasksReviews = allEmployees.filter((e) =>
    e.onboardingTasks?.some(
      (t) => isCompletedTask(t) && t.status !== 'approved' && !t.isApproved
    )
  );

  const pendingProbationSetups = allEmployees.filter((e) => {
    if (
      e.employmentStatus === 'PENDING_APPROVAL' &&
      ['PROBATION_PENDING', 'probation_pending'].includes(e.onboardingStatus)
    ) {
      return true;
    }
    if (['ONGOING_ONBOARDING', 'PENDING_ONBOARDING'].includes(e.employmentStatus)) {
      if (e.onboardingTasks && e.onboardingTasks.length > 0) {
        return e.onboardingTasks.every((t) => t.status === 'approved' || t.isApproved);
      }
    }
    return false;
  });

  const pendingProbationEnds = allEmployees.filter(
    (e) =>
      e.employmentStatus === 'PROBATION' &&
      e.probationEndDate &&
      new Date(e.probationEndDate) <= new Date()
  );

  const pendingDocuments = (data?.documents || []).filter((d) => {
    const docEmpId = d.employeeId?._id || d.employeeId?.id || d.employeeId;
    if (docEmpId && docEmpId === currentUserId) return false;
    return d.status?.toUpperCase() === 'PENDING';
  });

  const pendingLeaves = (data?.leaveRequests || []).filter((l) => {
    const leaveEmpId = getRefId(l.employeeId);
    if (l.employee?.email === user?.email || (leaveEmpId && leaveEmpId === currentUserId)) {
      return false;
    }
    return isPendingLeaveStatus(l.status);
  });

  const pendingProfiles = (data?.profileUpdateRequests || []).filter((p) => {
    const profEmpId = getRefId(p.employeeId);
    if (profEmpId && profEmpId === currentUserId) return false;
    return p.status?.toUpperCase() === 'PENDING';
  });

  const pendingOffboardings = (data?.allOffboardings || []).filter((o) => {
    const offEmpId = getRefId(o.employeeId || o.employee);
    if (offEmpId && offEmpId === currentUserId) return false;
    return o.status?.toUpperCase() === 'PENDING';
  });

  const pendingProbations = (data?.allProbationRequests || []).filter((p) => {
    const probEmpId = getRefId(p.employeeId || p.employee);
    if (probEmpId && probEmpId === currentUserId) return false;
    return p.status?.toUpperCase() === 'PENDING';
  });

  const pendingDepartments = (data?.departments || []).filter(
    (d) => d.status?.toUpperCase() === 'PENDING'
  );
  const pendingPayrollRuns = data?.payrollRuns || [];
  const pendingExpenses = data?.expenses || [];

  const unifiedEmployeeIds = Array.from(
    new Set(
      [
        ...pendingProfileReviews.map((e) => e.id || e._id),
        ...pendingDocuments.map((d) => d.employeeId?._id || d.employeeId?.id || d.employeeId),
        ...pendingProfiles.map((p) => p.employeeId?._id || p.employeeId?.id || p.employeeId),
      ].filter(Boolean)
    )
  );

  const totalEmployeeReviewsCount =
    unifiedEmployeeIds.length +
    pendingTasksReviews.length +
    pendingProbationSetups.length +
    pendingProbationEnds.length +
    pendingProbations.length +
    pendingOffboardings.length;

  return {
    currentUserId,
    allEmployees,
    pendingProfileReviews,
    pendingTasksReviews,
    pendingProbationSetups,
    pendingProbationEnds,
    pendingDocuments,
    pendingLeaves,
    pendingProfiles,
    pendingOffboardings,
    pendingProbations,
    pendingDepartments,
    pendingPayrollRuns,
    pendingExpenses,
    unifiedEmployeeIds,
    totalEmployeeReviewsCount,
  };
}

export function createEmployeeLookups(data) {
  const getEmployeeName = (empId) => {
    const targetId = getRefId(empId);
    if (typeof empId === 'object' && empId !== null && (empId.fullName || empId.full_name)) {
      return empId.fullName || empId.full_name;
    }
    const emp = data?.employees?.find((e) => (e.id || e._id) === targetId);
    if (emp?.fullName || emp?.full_name) {
      return emp.fullName || emp.full_name;
    }
    const fromLeave = data?.leaveRequests?.find(
      (l) => getRefId(l.employeeId) === targetId && l.employee?.fullName
    );
    return fromLeave?.employee?.fullName || 'Unknown Employee';
  };

  const getEmployeeDept = (empId) => {
    const targetId = getRefId(empId);
    const emp = data?.employees?.find((e) => (e.id || e._id) === targetId);
    const rawDept = emp?.department?.name || emp?.departmentId?.name || emp?.departmentId;
    if (typeof rawDept === 'string' && rawDept.trim() && !/^[a-f\d]{24}$/i.test(rawDept.trim())) {
      return rawDept;
    }
    return 'No Dept';
  };

  const getEmployeeJobTitle = (empId) => {
    const targetId = getRefId(empId);
    const emp = data?.employees?.find((e) => (e.id || e._id) === targetId);
    return emp?.jobTitle || emp?.job_title || 'No Title';
  };

  return { getEmployeeName, getEmployeeDept, getEmployeeJobTitle };
}
