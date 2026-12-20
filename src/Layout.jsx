import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { PAGE_ROUTES } from "@/constants/pageRoutes";
import { useAuth } from "@/lib/AuthContext";
import { approvalsApi, onboardingApi } from "@/api";
import { TASK_STATUSES, normalizeTaskStatus } from "@/constants/taskStatus";
import { isAdmin, isSuperAdmin, isHrAdmin, hasAdminPrivileges, isManager } from "@/lib/roleUtils";
import { usePendingApprovalsStream } from "@/hooks/usePendingApprovalsStream";
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarRail,
  SidebarInset,
} from "@/components/ui/sidebar";
import { useSidebar } from "@/components/ui/sidebar-context";
import { buildNavItems, isNavRouteActive } from "@/components/layout/navigationConfig";
import SidebarNavItems from "@/components/layout/SidebarNavItems";
import SidebarUserMenu from "@/components/layout/SidebarUserMenu";
import LayoutTopBar from "@/components/layout/LayoutTopBar";
import EmailVerificationBanner from "@/components/layout/EmailVerificationBanner";

function LayoutInner({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, viewMode, changeViewMode } = useAuth();
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";

  const userIsAdmin = isAdmin(user);
  const userIsSuperAdmin = isSuperAdmin(user);
  const userIsHrAdmin = isHrAdmin(user);
  const userHasPrivileges = hasAdminPrivileges(user);
  const userIsManager = isManager(user);
  const canSwitchViews = userIsHrAdmin && !userIsSuperAdmin;
  const canSeeAdminViews = userIsSuperAdmin || (userIsAdmin && viewMode !== "EMPLOYEE");
  const homeRoute = canSeeAdminViews ? PAGE_ROUTES.HOME : PAGE_ROUTES.EMPLOYEE_SELF_SERVICE;

  const pendingCountsStreamEnabled = Boolean(user?.organizationId);
  const { data: pendingData } = useQuery({
    queryKey: ["pendingApprovalsCount"],
    queryFn: () => approvalsApi.getPendingCounts(),
    enabled: pendingCountsStreamEnabled,
    refetchInterval: 60000,
  });
  usePendingApprovalsStream(pendingCountsStreamEnabled);

  const { data: onboardingTasksCount = 0 } = useQuery({
    queryKey: ["pendingOnboardingTasksCount", user?.id || user?._id, user?.role, canSeeAdminViews],
    queryFn: async () => {
      try {
        const res = !canSeeAdminViews && !userIsManager
          ? await onboardingApi.getMyTasks()
          : await onboardingApi.getAllTasks();
        const tasks = Array.isArray(res) ? res : res?.data?.data || res?.data || [];
        const userEmail = String(user?.email || "").toLowerCase().trim();
        const userEmpId = String(user?.employeeId?._id || user?.employeeId || "");

        return tasks.filter((t) => {
          const status = normalizeTaskStatus(t.status, Boolean(t.isCompleted));
          if (status === TASK_STATUSES.DONE) return false;
          const assignedRole = String(t.requiredRole || t.assignedRole || "EMPLOYEE").toUpperCase();
          const taskEmpEmail = String(t.employeeId?.email || "").toLowerCase().trim();
          const taskEmpId = String(t.employeeId?._id || t.employeeId || "");
          const isSelfTask =
            (userEmail && taskEmpEmail === userEmail) || (userEmpId && taskEmpId === userEmpId);

          if (canSeeAdminViews) {
            return (
              isSelfTask ||
              assignedRole === "HR_ADMIN" ||
              status === TASK_STATUSES.REVIEW ||
              (userIsManager && assignedRole === "MANAGER")
            );
          }
          if (userIsManager) {
            return assignedRole === "MANAGER" || (assignedRole === "EMPLOYEE" && isSelfTask);
          }
          return assignedRole === "EMPLOYEE" && (isSelfTask || !taskEmpId);
        }).length;
      } catch {
        return 0;
      }
    },
    enabled: Boolean(user?.organizationId),
    refetchInterval: 60000,
  });

  const navItems = useMemo(
    () =>
      buildNavItems({
        canSeeAdminViews,
        userIsManager,
        totalApprovalsCount: pendingData?.totalApprovalsCount || 0,
        pendingLeaveCount: pendingData?.pendingLeaveCount || 0,
        pendingProfilesCount: pendingData?.pendingProfilesCount || 0,
        pendingTasksCount: onboardingTasksCount,
      }),
    [
      canSeeAdminViews,
      userIsManager,
      pendingData?.totalApprovalsCount,
      pendingData?.pendingLeaveCount,
      pendingData?.pendingProfilesCount,
      onboardingTasksCount,
    ]
  );

  const isRouteActive = useCallback(
    (targetUrl) => isNavRouteActive(targetUrl, location.pathname, location.search),
    [location.pathname, location.search]
  );

  const [openGroups, setOpenGroups] = useState(() => {
    const initial = {};
    navItems.forEach((item) => {
      if (item.children?.some((child) => isRouteActive(child.url))) {
        initial[item.title] = true;
      }
    });
    if (Object.keys(initial).length === 0 && navItems[0]) {
      initial[navItems[0].title] = true;
    }
    return initial;
  });

  useEffect(() => {
    setOpenGroups((prev) => {
      let changed = false;
      const next = { ...prev };
      navItems.forEach((item) => {
        if (item.children?.some((child) => isRouteActive(child.url)) && !next[item.title]) {
          next[item.title] = true;
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  }, [isRouteActive, navItems]);

  const toggleGroup = (title) => {
    setOpenGroups((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  const currentSubItem = useMemo(
    () => navItems.flatMap((item) => item.children || []).find((child) => isRouteActive(child.url)),
    [navItems, isRouteActive]
  );

  const currentParentItem = useMemo(
    () => navItems.find((item) => item.children?.some((child) => isRouteActive(child.url))),
    [navItems, isRouteActive]
  );

  const [extraBreadcrumb, setExtraBreadcrumb] = useState(null);

  useEffect(() => {
    setExtraBreadcrumb(null);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleExtra = (e) => setExtraBreadcrumb(e.detail || null);
    window.addEventListener("breadcrumb-extra", handleExtra);
    return () => window.removeEventListener("breadcrumb-extra", handleExtra);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      navigate(PAGE_ROUTES.LOGIN);
    } catch (error) {
      console.error("Error during logout:", error);
    }
  };

  const handleSwitchViewMode = () => {
    const newMode = canSeeAdminViews ? "EMPLOYEE" : "ADMIN";
    changeViewMode(newMode);
    navigate(newMode === "ADMIN" ? PAGE_ROUTES.HOME : PAGE_ROUTES.EMPLOYEE_SELF_SERVICE);
  };

  const handleResetBreadcrumb = (url) => {
    if (url) navigate(url);
    window.dispatchEvent(new CustomEvent("breadcrumb-reset"));
  };

  return (
    <div className="flex h-screen w-full overflow-hidden font-sans bg-slate-50 text-slate-900">
      <Sidebar
        collapsible="icon"
        className="border-r border-slate-200/70 bg-white transition-all duration-200 z-30 select-none"
      >
        <SidebarHeader className="h-14 p-0 px-4 border-b border-slate-200/70 bg-white flex flex-row items-center box-border shrink-0">
          {isCollapsed ? (
            <div className="flex items-center justify-center w-full h-full">
              <Link
                to={homeRoute}
                className="flex items-center justify-center w-9 h-9 rounded-xl bg-slate-900 text-white shadow-xs hover:scale-105 transition-transform"
              >
                <img
                  src="/logo-icon.png"
                  alt="Tradevu"
                  className="object-contain w-5 h-5 invert brightness-0"
                />
              </Link>
            </div>
          ) : (
            <div className="flex items-center w-full h-full gap-3">
              <Link to={homeRoute} className="flex items-center gap-2.5 min-w-0 group focus:outline-none">
                <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-slate-900 text-white shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                  <img
                    src="/logo-icon.png"
                    alt="Tradevu Logo"
                    className="object-contain w-5 h-5 invert brightness-0"
                  />
                </div>
                <div className="flex flex-col justify-center min-w-0">
                  <span className="font-heading font-bold text-base tracking-tight truncate text-slate-900 leading-none">
                    Tradevu
                  </span>
                  <span className="text-[10px] text-slate-400 truncate uppercase font-semibold tracking-wider mt-1 leading-none">
                    {canSeeAdminViews ? "HR Workspace" : "Employee Portal"}
                  </span>
                </div>
              </Link>
            </div>
          )}
        </SidebarHeader>

        <SidebarContent className="px-2 group-data-[collapsible=icon]:px-0 py-3 overflow-y-auto custom-scrollbar bg-white">
          <SidebarNavItems
            navItems={navItems}
            isCollapsed={isCollapsed}
            openGroups={openGroups}
            onToggleGroup={toggleGroup}
            isRouteActive={isRouteActive}
          />
        </SidebarContent>

        <SidebarUserMenu
          user={user}
          isCollapsed={isCollapsed}
          userIsSuperAdmin={userIsSuperAdmin}
          userIsHrAdmin={userIsHrAdmin}
          canSwitchViews={canSwitchViews}
          canSeeAdminViews={canSeeAdminViews}
          onSwitchViewMode={handleSwitchViewMode}
          onNavigate={navigate}
          onLogout={handleLogout}
        />

        <SidebarRail />
      </Sidebar>

      <SidebarInset className="flex flex-col flex-1 min-w-0 overflow-hidden bg-slate-50">
        <LayoutTopBar
          currentParentItem={currentParentItem}
          currentSubItem={currentSubItem}
          extraBreadcrumb={extraBreadcrumb}
          canSwitchViews={canSwitchViews}
          canSeeAdminViews={canSeeAdminViews}
          onResetBreadcrumb={handleResetBreadcrumb}
        />

        <EmailVerificationBanner />

        <main className="flex-1 overflow-y-auto">
          <div className="p-4 md:p-8 max-w-7xl mx-auto w-full">{children}</div>
        </main>
      </SidebarInset>
    </div>
  );
}

export default function Layout({ children }) {
  return (
    <SidebarProvider>
      <LayoutInner>{children}</LayoutInner>
    </SidebarProvider>
  );
}
