import {
  BookTemplate,
  Calendar,
  CalendarRange,
  CheckCircle,
  CheckSquare,
  Clock,
  DollarSign,
  FileText,
  FolderArchive,
  Laptop,
  LayoutDashboard,
  Plane,
  Receipt,
  Settings,
  ShieldCheck,
  TrendingUp,
  User,
  Users,
} from "lucide-react";
import { PAGE_ROUTES } from "@/constants/pageRoutes";

const PROFILE_SUB_TABS = new Set(["profile", "documents", "payslips", "job-history"]);

export const ADMIN_NAVIGATION = [
  {
    title: "Dashboard",
    icon: LayoutDashboard,
    isParent: true,
    children: [
      { title: "Overview", url: PAGE_ROUTES.HOME, icon: LayoutDashboard },
      { title: "Approvals", url: PAGE_ROUTES.PENDING_APPROVALS, icon: CheckCircle },
      { title: "Tasks", url: PAGE_ROUTES.TASK_MANAGER, icon: CheckSquare },
    ],
  },
  {
    title: "Employees",
    icon: Users,
    isParent: true,
    children: [
      { title: "All Employees", url: PAGE_ROUTES.EMPLOYEES, icon: Users },
      { title: "Leave Management", url: PAGE_ROUTES.LEAVE_MANAGEMENT, icon: Plane },
      { title: "HR Letter Requests", url: PAGE_ROUTES.HR_LETTERS, icon: FileText },
      import.meta.env.DEV && { title: "Attendance", url: PAGE_ROUTES.ATTENDANCE, icon: Calendar },
    ].filter(Boolean),
  },
  {
    title: "Payroll",
    icon: DollarSign,
    isParent: true,
    children: [
      { title: "Payroll", url: PAGE_ROUTES.PAYROLL, icon: DollarSign },
      { title: "Compensation", url: PAGE_ROUTES.COMPENSATION, icon: DollarSign },
      { title: "Adjustments", url: PAGE_ROUTES.PAYROLL_ADJUSTMENTS, icon: DollarSign },
      { title: "Reports", url: PAGE_ROUTES.PAYROLL_REPORTS, icon: TrendingUp },
      { title: "Statutory", url: PAGE_ROUTES.SETTINGS_STATUTORY, icon: Settings },
      { title: "Loans", url: PAGE_ROUTES.LOANS, icon: DollarSign },
      { title: "Expenses", url: PAGE_ROUTES.EXPENSES, icon: Receipt },
    ],
  },
];

export const SETTINGS_NAVIGATION = {
  title: "Settings",
  icon: Settings,
  isParent: true,
  children: [
    { title: "General Settings", url: PAGE_ROUTES.SETTINGS, icon: Settings },
    { title: "Assets", url: PAGE_ROUTES.SETTINGS_ASSETS, icon: Laptop },
    { title: "Library", url: PAGE_ROUTES.SETTINGS_COMPANY_LIBRARY, icon: FolderArchive },
    { title: "Approval Workflows", url: PAGE_ROUTES.SETTINGS_APPROVAL_WORKFLOWS, icon: CheckCircle },
    { title: "Work Shifts", url: PAGE_ROUTES.SETTINGS_SHIFTS, icon: Clock },
    { title: "Departments", url: PAGE_ROUTES.SETTINGS_DEPARTMENTS, icon: Users },
    { title: "Onboarding Templates", url: PAGE_ROUTES.TEMPLATES, icon: BookTemplate },
    { title: "Employment", url: PAGE_ROUTES.SETTINGS_CLASSES, icon: Settings },
    { title: "Leave Types", url: PAGE_ROUTES.SETTINGS_LEAVE_TYPES, icon: CalendarRange },
    { title: "Public Holidays", url: PAGE_ROUTES.SETTINGS_PUBLIC_HOLIDAYS, icon: Calendar },
    { title: "Audit Logs", url: PAGE_ROUTES.AUDIT_LOGS, icon: ShieldCheck },
  ],
};

export const EMPLOYEE_NAVIGATION = [
  {
    title: "Dashboard",
    icon: LayoutDashboard,
    isParent: true,
    children: [
      { title: "Overview", url: PAGE_ROUTES.EMPLOYEE_SELF_SERVICE, icon: LayoutDashboard },
      { title: "My Profile", url: `${PAGE_ROUTES.EMPLOYEE_SELF_SERVICE}?tab=profile`, icon: User },
      { title: "My Tasks", url: PAGE_ROUTES.TASK_MANAGER, icon: CheckSquare },
      { title: "My Assets", url: `${PAGE_ROUTES.EMPLOYEE_SELF_SERVICE}?tab=assets`, icon: Laptop },
    ],
  },
  {
    title: "HR & Finance",
    icon: FileText,
    isParent: true,
    children: [
      { title: "Library", url: PAGE_ROUTES.COMPANY_LIBRARY, icon: FolderArchive },
      { title: "Leave Management", url: PAGE_ROUTES.LEAVE_MANAGEMENT, icon: Plane },
      { title: "My Loans", url: PAGE_ROUTES.LOANS, icon: DollarSign },
      { title: "Expense Claims", url: PAGE_ROUTES.EXPENSES, icon: Receipt },
    ],
  },
];

export function buildNavItems({
  canSeeAdminViews,
  userIsManager,
  totalApprovalsCount = 0,
  pendingLeaveCount = 0,
  pendingProfilesCount = 0,
  pendingTasksCount = 0,
}) {
  const baseItems = canSeeAdminViews
    ? [...ADMIN_NAVIGATION, SETTINGS_NAVIGATION]
    : [...EMPLOYEE_NAVIGATION];

  return baseItems.map((item) => {
    if (item.title === "Dashboard") {
      const approvalCount = canSeeAdminViews ? totalApprovalsCount : pendingLeaveCount;
      const parentCount = approvalCount + pendingTasksCount;
      const shouldShowEmployeeApprovals =
        !canSeeAdminViews && (userIsManager || pendingLeaveCount > 0 || totalApprovalsCount > 0);
      const baseChildren = shouldShowEmployeeApprovals
        ? [
            item.children[0],
            {
              title: "Approvals",
              url: PAGE_ROUTES.PENDING_APPROVALS,
              icon: CheckCircle,
              badge: pendingLeaveCount > 0 ? pendingLeaveCount : undefined,
            },
            ...item.children.slice(1),
          ]
        : item.children;

      return {
        ...item,
        badge: parentCount > 0 ? parentCount : undefined,
        children: baseChildren.map((child) => {
          if (child.title === "Approvals") {
            return { ...child, badge: approvalCount > 0 ? approvalCount : undefined };
          }
          if (child.title === "Tasks" || child.title === "My Tasks") {
            return { ...child, badge: pendingTasksCount > 0 ? pendingTasksCount : undefined };
          }
          return child;
        }),
      };
    }

    if (item.title === "Employees") {
      const empBadgeCount = pendingLeaveCount + pendingProfilesCount;
      return {
        ...item,
        badge: empBadgeCount > 0 ? empBadgeCount : undefined,
        children: item.children.map((child) =>
          child.title === "Leave Management" && pendingLeaveCount > 0
            ? { ...child, badge: pendingLeaveCount }
            : child
        ),
      };
    }

    if (item.title === "HR & Finance") {
      const hrBadgeCount = userIsManager ? pendingLeaveCount : 0;
      return {
        ...item,
        badge: hrBadgeCount > 0 ? hrBadgeCount : undefined,
        children: item.children.map((child) =>
          child.title === "Leave Management" && hrBadgeCount > 0
            ? { ...child, badge: hrBadgeCount }
            : child
        ),
      };
    }

    return item;
  });
}

export function isNavRouteActive(targetUrl, pathname, search = "") {
  if (!targetUrl) return false;
  const currentPath = String(pathname || "").toLowerCase();
  const currentSearch = String(search || "").toLowerCase();
  const targetLower = targetUrl.toLowerCase();
  const essRoute = PAGE_ROUTES.EMPLOYEE_SELF_SERVICE.toLowerCase();

  if (targetLower === `${essRoute}?tab=profile`) {
    const tab = new URLSearchParams(search).get("tab")?.toLowerCase();
    return currentPath === essRoute && Boolean(tab && PROFILE_SUB_TABS.has(tab));
  }

  if (targetLower.includes("?")) {
    return `${currentPath}${currentSearch}` === targetLower;
  }

  if (targetLower === essRoute) {
    const tab = new URLSearchParams(search).get("tab")?.toLowerCase();
    return currentPath === essRoute && (!tab || tab === "overview");
  }

  return currentPath === targetLower;
}
