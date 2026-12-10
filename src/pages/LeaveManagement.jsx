import React from "react";
import { useSearchParams } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Plane, Clock, FileSpreadsheet } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { isInAdminMode, isManager as checkIsManager } from "@/lib/roleUtils";
import { useQuery } from "@tanstack/react-query";
import { approvalsApi } from "@/api";
import LeaveOverview from "./LeaveOverview";
import AllLeaveRequests from "./AllLeaveRequests";
import LeavePlanner from "./LeavePlanner";
import LeaveReports from "./LeaveReports";

export default function LeaveManagement() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, viewMode } = useAuth();
  const isAdmin = isInAdminMode(user, viewMode);
  const isManager = checkIsManager(user);
  const canViewTeamRequests = isAdmin || isManager;

  const requestedTab = searchParams.get("tab") || "overview";
  const currentTab =
    requestedTab === "requests" && !canViewTeamRequests ? "overview" : requestedTab;

  const { data: pendingData } = useQuery({
    queryKey: ["pendingApprovalsCount"],
    queryFn: () => approvalsApi.getPendingCounts(),
    enabled: !!user?.organizationId && canViewTeamRequests,
    staleTime: 30000,
  });
  const pendingLeaveCount = pendingData?.pendingLeaveCount || 0;

  const handleTabChange = (value) => {
    setSearchParams({ tab: value });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8 font-sans text-slate-900">
      <header className="flex flex-col gap-4 border-b border-slate-200/80 pb-5 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-slate-900">
            Leave Management
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Manage your leave requests, view balances, plan capacity, and export reports.
          </p>
        </div>
      </header>

      <Tabs value={currentTab} onValueChange={handleTabChange} className="space-y-6">
        <TabsList className="bg-slate-100/90 p-1 rounded-xl h-auto inline-flex border border-slate-200/70 flex-wrap">
          <TabsTrigger
            value="overview"
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-xs"
          >
            <Plane className="w-3.5 h-3.5" />
            <span>Overview</span>
          </TabsTrigger>
          {canViewTeamRequests && (
            <TabsTrigger
              value="requests"
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-xs"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{isAdmin ? "Requests" : "Team Requests"}</span>
              {pendingLeaveCount > 0 && (
                <span className="ml-1 px-1.5 py-0.5 text-[10px] leading-none rounded-full bg-rose-100 text-rose-700 font-semibold">
                  {pendingLeaveCount}
                </span>
              )}
            </TabsTrigger>
          )}
          <TabsTrigger
            value="planner"
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-xs"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Calendar</span>
          </TabsTrigger>
          <TabsTrigger
            value="reports"
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-xs"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Leave Reports</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6 mt-0">
          <LeaveOverview />
        </TabsContent>
        {canViewTeamRequests && (
          <TabsContent value="requests" className="space-y-6 mt-0">
            <AllLeaveRequests />
          </TabsContent>
        )}
        <TabsContent value="planner" className="space-y-6 mt-0">
          <LeavePlanner />
        </TabsContent>
        <TabsContent value="reports" className="space-y-6 mt-0">
          <LeaveReports />
        </TabsContent>
      </Tabs>
    </div>
  );
}
