import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Building2,
  Users,
  BookTemplate,
  CalendarRange,
  FolderArchive,
  Laptop,
  UserPlus,
  CheckCircle2,
  ChevronRight,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import {
  organizationsApi,
  onboardingApi,
  companyLibraryApi,
  assetsApi,
  usersApi,
} from "@/api";
import { useDepartments } from "@/hooks/useDepartmentsQuery";
import { useLeaveTypes } from "@/hooks/useLeaveTypesQuery";
import { queryKeys } from "@/constants/queryKeys";
import { PAGE_ROUTES } from "@/constants/pageRoutes";
import { isSuperAdmin, isHrAdmin } from "@/lib/roleUtils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import OrganizationSetup from "@/pages/OrganizationSetup";
import InviteHRModal from "./InviteHRModal";

export default function OverviewSetupBanner({ user, employees = [] }) {
  const canConfigureOrg = isSuperAdmin(user) || isHrAdmin(user);
  const userIsSuperAdmin = isSuperAdmin(user);

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isOrgSetupOpen, setIsOrgSetupOpen] = useState(false);
  const [isInviteHROpen, setIsInviteHROpen] = useState(false);

  const { data: orgData } = useQuery({
    queryKey: ["organization", "me"],
    queryFn: async () => {
      try {
        const res = await organizationsApi.getMyOrganization();
        return res?.data || res;
      } catch {
        return null;
      }
    },
    enabled: Boolean(canConfigureOrg && user?.organizationId),
  });

  const { data: departments = [] } = useDepartments({ enabled: Boolean(canConfigureOrg) });
  const { data: leaveTypes = [] } = useLeaveTypes();

  const { data: templates = [] } = useQuery({
    queryKey: queryKeys.templates.all,
    queryFn: async () => {
      try {
        const res = await onboardingApi.getTemplates();
        return Array.isArray(res) ? res : res?.data || [];
      } catch {
        return [];
      }
    },
    enabled: Boolean(canConfigureOrg),
  });

  const { data: libraryHasItems = false } = useQuery({
    queryKey: ["setup-check", "company-library"],
    queryFn: async () => {
      try {
        const [folders, assets] = await Promise.all([
          companyLibraryApi.getFolders(),
          companyLibraryApi.getAssets(),
        ]);
        return (Array.isArray(folders) && folders.length > 0) || (Array.isArray(assets) && assets.length > 0);
      } catch {
        return false;
      }
    },
    enabled: Boolean(canConfigureOrg),
  });

  const { data: assetsHasItems = false } = useQuery({
    queryKey: ["setup-check", "assets"],
    queryFn: async () => {
      try {
        const [assetsRes, catalogRes] = await Promise.all([
          assetsApi.getAssets({ limit: 1 }),
          assetsApi.getCatalog({ limit: 1 }),
        ]);
        const assetsList = Array.isArray(assetsRes)
          ? assetsRes
          : assetsRes?.data?.data || assetsRes?.data || [];
        const catalogList = Array.isArray(catalogRes)
          ? catalogRes
          : catalogRes?.data?.data || catalogRes?.data || [];
        return assetsList.length > 0 || catalogList.length > 0;
      } catch {
        return false;
      }
    },
    enabled: Boolean(canConfigureOrg),
  });

  const { data: orgUsers = [] } = useQuery({
    queryKey: ["users", "org", "includeInactive"],
    queryFn: async () => {
      try {
        const res = await usersApi.getUsers({ includeInactive: true });
        return Array.isArray(res) ? res : res?.data || [];
      } catch {
        return [];
      }
    },
    enabled: Boolean(userIsSuperAdmin),
  });

  const hasHRInvited = useMemo(() => {
    const hasHrEmp = (employees || []).some(
      (e) => String(e.role || "").toUpperCase() === "HR_ADMIN"
    );
    const hasHrUser = (orgUsers || []).some(
      (u) => String(u.role || "").toUpperCase() === "HR_ADMIN"
    );
    return hasHrEmp || hasHrUser;
  }, [employees, orgUsers]);

  const hasCompletedOrg = Boolean(
    orgData?.setupCompleted ||
      (orgData?.industry && orgData?.companySize && orgData?.country)
  );

  const steps = useMemo(
    () => [
      {
        id: "profile",
        title: "Set up profile",
        description: "Company name, industry & size",
        icon: Building2,
        completed: hasCompletedOrg,
        onClick: () => setIsOrgSetupOpen(true),
      },
      {
        id: "departments",
        title: "Set up departments",
        description: "Create teams & structure",
        icon: Users,
        completed: Array.isArray(departments) && departments.length > 0,
        to: PAGE_ROUTES.SETTINGS_DEPARTMENTS,
      },
      {
        id: "templates",
        title: "Set up onboarding templates",
        description: "Build new-hire task checklists",
        icon: BookTemplate,
        completed: Array.isArray(templates) && templates.length > 0,
        to: PAGE_ROUTES.TEMPLATES,
      },
      {
        id: "leave",
        title: "Set up leave policies",
        description: "Configure quotas & approval rules",
        icon: CalendarRange,
        completed: Array.isArray(leaveTypes) && leaveTypes.length > 0,
        to: PAGE_ROUTES.SETTINGS_LEAVE_TYPES,
      },
      {
        id: "library",
        title: "Update company library",
        description: "Upload policies & handbooks",
        icon: FolderArchive,
        completed: Boolean(libraryHasItems),
        to: PAGE_ROUTES.SETTINGS_COMPANY_LIBRARY,
      },
      {
        id: "assets",
        title: "Update company assets",
        description: "Add hardware catalog or equipment",
        icon: Laptop,
        completed: Boolean(assetsHasItems),
        to: PAGE_ROUTES.SETTINGS_ASSETS,
      },
      {
        id: "employees",
        title: "Add employees",
        description: "Invite or add your workforce",
        icon: UserPlus,
        completed: Array.isArray(employees) && employees.length > 1,
        to: `${PAGE_ROUTES.EMPLOYEES}?action=add`,
      },
    ],
    [hasCompletedOrg, departments, templates, leaveTypes, libraryHasItems, assetsHasItems, employees]
  );

  if (!canConfigureOrg) return null;

  const completedCount = steps.filter((s) => s.completed).length;
  const totalCount = steps.length;
  if (completedCount >= totalCount) return null;

  const progressPct = Math.round((completedCount / totalCount) * 100);

  return (
    <>
      <section className="rounded-2xl border border-slate-200/90 bg-white shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100">
          <div className="space-y-1.5 min-w-0 flex-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="font-heading text-sm sm:text-base font-semibold text-slate-900">
                Workspace Setup
              </h2>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200/70 tabular-nums">
                {completedCount} of {totalCount} done
              </span>
            </div>
            <div className="flex items-center gap-3 max-w-md">
              <div className="h-1.5 flex-1 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-slate-900 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                {progressPct}%
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {userIsSuperAdmin && !hasHRInvited && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsInviteHROpen(true)}
                className="h-8 px-3 text-xs font-medium rounded-lg border-slate-200 text-slate-700 hover:bg-slate-50 gap-1.5 cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5 text-slate-500" />
                <span>Invite Head of HR</span>
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsCollapsed((prev) => !prev)}
              className="h-8 px-2.5 text-xs text-slate-500 hover:text-slate-900 cursor-pointer gap-1"
            >
              <span>{isCollapsed ? "Show steps" : "Hide"}</span>
              {isCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            </Button>
          </div>
        </div>

        {!isCollapsed && (
          <div className="p-3 sm:p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 bg-slate-50/40">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const inner = (
                <div
                  className={`h-full flex items-start justify-between gap-2.5 p-3 rounded-xl border transition-all text-left ${
                    step.completed
                      ? "bg-slate-50/80 border-slate-200/70 text-slate-500"
                      : "bg-white border-slate-200/90 hover:border-slate-300 hover:shadow-xs text-slate-900 cursor-pointer"
                  }`}
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                        step.completed
                          ? "bg-emerald-50 text-emerald-600"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {step.completed ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <Icon className="w-3.5 h-3.5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p
                        className={`text-xs font-semibold leading-snug ${
                          step.completed ? "line-through text-slate-400" : "text-slate-900"
                        }`}
                      >
                        {index + 1}. {step.title}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {step.description}
                      </p>
                    </div>
                  </div>
                  {!step.completed && (
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-1" />
                  )}
                </div>
              );

              if (step.onClick) {
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={step.onClick}
                    className="block w-full text-left focus:outline-none"
                  >
                    {inner}
                  </button>
                );
              }

              return (
                <Link key={step.id} to={step.to} className="block w-full focus:outline-none">
                  {inner}
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <Dialog open={isOrgSetupOpen} onOpenChange={setIsOrgSetupOpen}>
        <DialogContent className="max-w-2xl p-0 bg-transparent border-0 shadow-none">
          <DialogTitle className="sr-only">Company Profile Setup</DialogTitle>
          <DialogDescription className="sr-only">
            Complete your organization profile details including industry, company size, and location.
          </DialogDescription>
          <OrganizationSetup
            asModal={true}
            onComplete={() => setIsOrgSetupOpen(false)}
            onCancel={() => setIsOrgSetupOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <InviteHRModal open={isInviteHROpen} onOpenChange={setIsInviteHROpen} />
    </>
  );
}
