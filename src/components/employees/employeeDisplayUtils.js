import { isOnboardedStatus, isSeparatedStatus } from "@/lib/employmentStatus";

export const EMPLOYEE_STATUS_CONFIG = {
  ACTIVE: {
    label: "Active",
    dot: "bg-emerald-500",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  },
  PENDING_ONBOARDING: {
    label: "Pending Onboarding",
    dot: "bg-blue-500",
    badge: "bg-blue-50 text-blue-700 border-blue-200/80",
  },
  ONGOING_ONBOARDING: {
    label: "Ongoing Onboarding",
    dot: "bg-indigo-500",
    badge: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
  },
  ON_LEAVE: {
    label: "On Leave",
    dot: "bg-amber-500",
    badge: "bg-amber-50 text-amber-700 border-amber-200/80",
  },
  PROBATION: {
    label: "Probation",
    dot: "bg-violet-500",
    badge: "bg-violet-50 text-violet-700 border-violet-200/80",
  },
  SUSPENDED: {
    label: "Suspended",
    dot: "bg-orange-500",
    badge: "bg-orange-50 text-orange-700 border-orange-200/80",
  },
  TERMINATED: {
    label: "Terminated",
    dot: "bg-rose-500",
    badge: "bg-rose-50 text-rose-700 border-rose-200/80",
  },
  RESIGNED: {
    label: "Resigned",
    dot: "bg-slate-400",
    badge: "bg-slate-100 text-slate-700 border-slate-200",
  },
  INACTIVE: {
    label: "Inactive",
    dot: "bg-slate-400",
    badge: "bg-slate-100 text-slate-600 border-slate-200",
  },
  DRAFT: {
    label: "Draft",
    dot: "bg-slate-400",
    badge: "bg-slate-100 text-slate-600 border-slate-200",
  },
};

export function getEmployeeStatusMeta(status) {
  const key = String(status || "ACTIVE").toUpperCase();
  if (EMPLOYEE_STATUS_CONFIG[key]) {
    return EMPLOYEE_STATUS_CONFIG[key];
  }
  const label = key
    .toLowerCase()
    .split("_")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
  return {
    label: label || "Active",
    dot: "bg-slate-400",
    badge: "bg-slate-100 text-slate-600 border-slate-200",
  };
}

const EMPLOYMENT_TYPE_LABELS = {
  FULL_TIME: "Full-Time",
  PART_TIME: "Part-Time",
  CONTRACT: "Contract",
  INTERN: "Intern",
  INTERNSHIP: "Internship",
  TEMPORARY: "Temporary",
  FREELANCE: "Freelance",
};

export function formatEmploymentType(type) {
  if (!type) return "";
  const key = String(type).toUpperCase();
  if (EMPLOYMENT_TYPE_LABELS[key]) {
    return EMPLOYMENT_TYPE_LABELS[key];
  }
  return key
    .toLowerCase()
    .split("_")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function isEmployeeOnboarding(employee) {
  const status = String(employee?.employment_status || employee?.employmentStatus || "").toUpperCase();
  return status === "PENDING_ONBOARDING" || status === "ONGOING_ONBOARDING" || status === "DRAFT";
}

export function canResendEmployeeInvite(employee, canManageInvites) {
  if (!canManageInvites || !employee) return false;
  const statusUpper = String(employee.employment_status || employee.employmentStatus || "DRAFT").toUpperCase();
  const isEmployeeActive =
    statusUpper === "ACTIVE" ||
    Boolean(employee.userActive || employee.isUserActive || employee.isActive);
  return !isEmployeeActive && !isSeparatedStatus(statusUpper) && !isOnboardedStatus(statusUpper);
}

export function getEmployeeInitials(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
}
