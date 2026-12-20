import React, { useMemo } from "react";
import { format, parseISO, isValid } from "date-fns";
import {
  Calendar, Clock, User, Mail, Briefcase, Building,
  CheckCircle2, XCircle, AlertCircle, Hash, CalendarDays,
  Layers, Check, X
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";

const safeFormat = (dateStr, formatStr) => {
  try {
    const d = typeof dateStr === 'string' ? parseISO(dateStr) : new Date(dateStr);
    return isValid(d) ? format(d, formatStr) : dateStr;
  } catch {
    return dateStr;
  }
};

function formatApprovalRole(step) {
  const role = String(step?.role || '').trim().toUpperCase();
  if (role === 'LINE_MANAGER' || role === 'MANAGER') return 'Line Manager';
  if (role === 'HEAD_OF_DEPARTMENT') return 'Head of Department';
  if (role === 'HR_ADMIN') return 'HR Admin';
  if (role === 'SUPER_ADMIN') return 'Super Admin';
  if (role === 'FINANCE_ADMIN' || role === 'FINANCE') return 'Finance Admin';
  if (role === 'OTHER') return step?.approverName || 'Designated Approver';
  return step?.approverName || role || 'Approver';
}

function getConsecutiveDateBlocks(dates = []) {
  if (!dates || dates.length === 0) return [];
  const sorted = [...dates].sort((a, b) => new Date(a) - new Date(b));
  const blocks = [];
  let currentBlock = [sorted[0]];

  for (let i = 1; i < sorted.length; i++) {
    const prevDate = new Date(sorted[i - 1]);
    const currDate = new Date(sorted[i]);
    const diffTime = currDate.getTime() - prevDate.getTime();
    const diffDays = Math.round(diffTime / (1000 * 3600 * 24));

    if (diffDays === 1) {
      currentBlock.push(sorted[i]);
    } else {
      blocks.push(currentBlock);
      currentBlock = [sorted[i]];
    }
  }
  blocks.push(currentBlock);

  return blocks.map(block => ({
    startDate: block[0],
    endDate: block[block.length - 1],
    days: block.length,
    dates: block,
  }));
}

function getMonthlyBreakdown(dates = []) {
  const months = {};
  dates.forEach(d => {
    const dateObj = new Date(d);
    if (!isNaN(dateObj.getTime())) {
      const monthKey = format(dateObj, 'MMMM yyyy');
      if (!months[monthKey]) months[monthKey] = [];
      months[monthKey].push(d);
    }
  });
  return Object.entries(months).map(([month, days]) => ({
    month,
    count: days.length,
    days: days.sort((a, b) => new Date(a) - new Date(b)),
  }));
}

export default function LeavePlanDetailsSheet({
  plan,
  isOpen,
  onClose,
  canReview = false,
  onApprove,
  onReject,
  isReviewing = false
}) {
  const plannedDates = useMemo(() => plan?.plannedDates || [], [plan?.plannedDates]);

  const sortedDates = useMemo(() => {
    return [...plannedDates].sort((a, b) => new Date(a) - new Date(b));
  }, [plannedDates]);

  const dateBlocks = useMemo(() => {
    return getConsecutiveDateBlocks(plannedDates);
  }, [plannedDates]);

  const monthlyBreakdown = useMemo(() => {
    return getMonthlyBreakdown(plannedDates);
  }, [plannedDates]);

  if (!plan) return null;

  const employee = plan.employeeId || {};
  const fullName = employee.fullName || 'Employee';
  const email = employee.email;
  const jobTitle = employee.jobTitle;
  const departmentName = employee.departmentId?.name || (typeof employee.departmentId === 'string' ? employee.departmentId : null);
  const employeeCode = employee.employeeCode;

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-xl p-0 flex flex-col h-full bg-white shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <SheetHeader className="p-6 border-b border-slate-200/80 bg-slate-50/60 shrink-0 text-left">
          <div className="flex items-center justify-between gap-3 pr-6">
            <div>
              <SheetTitle className="text-xl font-bold text-slate-900">
                Annual Leave Plan
              </SheetTitle>
              <SheetDescription className="text-xs text-slate-500 mt-0.5">
                Year {plan.year} Planning & Requested Schedule
              </SheetDescription>
            </div>
            <div>
              {plan.status === 'APPROVED' && (
                <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 flex items-center gap-1 font-semibold text-xs">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Approved
                </Badge>
              )}
              {plan.status === 'REJECTED' && (
                <Badge className="bg-rose-50 text-rose-700 border-rose-200 flex items-center gap-1 font-semibold text-xs">
                  <XCircle className="w-3.5 h-3.5" /> Rejected
                </Badge>
              )}
              {plan.status === 'PENDING' && (
                <Badge className="bg-amber-50 text-amber-700 border-amber-200 flex items-center gap-1 font-semibold text-xs">
                  <Clock className="w-3.5 h-3.5" /> Pending Review
                </Badge>
              )}
            </div>
          </div>
        </SheetHeader>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-blue-50/70 border border-blue-200/80 text-xs text-blue-900">
            <AlertCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <span>
              Annual leave forecast only — approving a plan provides team calendar visibility and does not deduct from the employee&apos;s actual leave balance. The employee must still submit a formal leave request per company policy.
            </span>
          </div>

          {/* User Details Card */}
          <div className="p-4 rounded-xl border border-slate-200/80 bg-gradient-to-br from-white to-slate-50 shadow-sm space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white font-bold text-lg flex items-center justify-center shadow-sm shrink-0">
                {fullName.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="font-semibold text-slate-900 text-base leading-tight truncate">
                  {fullName}
                </h4>
                {jobTitle && (
                  <p className="text-xs text-slate-500 font-medium flex items-center gap-1 mt-0.5 truncate">
                    <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    {jobTitle}
                  </p>
                )}
              </div>
            </div>

            <Separator className="bg-slate-200/60" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 pt-1">
              {email && (
                <div className="flex items-center gap-1.5 truncate">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{email}</span>
                </div>
              )}
              {departmentName && (
                <div className="flex items-center gap-1.5 truncate">
                  <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{departmentName}</span>
                </div>
              )}
              {employeeCode && (
                <div className="flex items-center gap-1.5">
                  <Hash className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>ID: {employeeCode}</span>
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <CalendarDays className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <span className="font-semibold text-slate-900">{plannedDates.length} Total Days</span>
              </div>
            </div>
          </div>

          {/* Review Info if already reviewed */}
          {plan.reviewedAt && (
            <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-lg text-xs text-slate-600 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-medium text-slate-700">Reviewed Date:</span>
                <span>{safeFormat(plan.reviewedAt, 'PPP p')}</span>
              </div>
              {plan.reviewedBy && (
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-700">Reviewed By:</span>
                  <span>{plan.reviewedBy.fullName || plan.reviewedBy.name || plan.reviewedBy.email}</span>
                </div>
              )}
            </div>
          )}

          {/* Approval Sequence & History */}
          {Array.isArray(plan.approvalLevels) && plan.approvalLevels.length > 0 && (
            <div className="space-y-2.5">
              <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Approval Sequence
              </h5>
              <div className="space-y-2">
                {plan.approvalLevels.map((step, idx) => {
                  const currentLevel = plan.currentApprovalLevel || 0;
                  const historyMatch = (plan.approvalHistory || []).find((h) => h.level === idx);
                  const isCompleted =
                    plan.status === 'APPROVED' ||
                    (historyMatch && String(historyMatch.action || '').toUpperCase() === 'APPROVED') ||
                    (plan.status === 'PENDING' && idx < currentLevel);
                  const isRejectedStep =
                    plan.status === 'REJECTED' &&
                    ((historyMatch && String(historyMatch.action || '').toUpperCase() === 'REJECTED') ||
                      idx === currentLevel);
                  const isCurrentStep = plan.status === 'PENDING' && idx === currentLevel;

                  return (
                    <div
                      key={`${step.order || idx}-${step.role}`}
                      className={`p-3 rounded-lg border text-xs flex items-center justify-between gap-2 ${
                        isCurrentStep
                          ? 'bg-amber-50/70 border-amber-200'
                          : isCompleted
                            ? 'bg-emerald-50/50 border-emerald-200/80'
                            : isRejectedStep
                              ? 'bg-rose-50/60 border-rose-200'
                              : 'bg-slate-50 border-slate-200/80'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-5 h-5 rounded-full bg-white border border-slate-200 flex items-center justify-center text-[11px] font-semibold text-slate-700 shrink-0">
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 truncate">
                            {formatApprovalRole(step)}
                          </p>
                          {historyMatch?.actorName && (
                            <p className="text-[11px] text-slate-500 truncate">
                              {historyMatch.action === 'REJECTED' ? 'Rejected' : 'Approved'} by {historyMatch.actorName}
                              {historyMatch.timestamp ? ` · ${safeFormat(historyMatch.timestamp, 'MMM d, yyyy')}` : ''}
                            </p>
                          )}
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className={`text-[10px] font-semibold shrink-0 ${
                          isCompleted
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : isRejectedStep
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : isCurrentStep
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-white text-slate-500 border-slate-200'
                        }`}
                      >
                        {isCompleted
                          ? 'Approved'
                          : isRejectedStep
                            ? 'Rejected'
                            : isCurrentStep
                              ? 'Current Step'
                              : 'Upcoming'}
                      </Badge>
                    </div>
                  );
                })}
              </div>
              {plan.rejectionReason && (
                <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
                  <span className="font-semibold">Rejection reason: </span>
                  {plan.rejectionReason}
                </div>
              )}
            </div>
          )}

          {/* Monthly Breakdown Badges */}
          {monthlyBreakdown.length > 0 && (
            <div className="space-y-2">
              <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Monthly Breakdown
              </h5>
              <div className="flex flex-wrap gap-2">
                {monthlyBreakdown.map((m) => (
                  <div
                    key={m.month}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-700"
                  >
                    <span>{m.month}</span>
                    <Badge variant="secondary" className="px-1.5 py-0 text-[10px] bg-indigo-50 text-indigo-700 border-indigo-200 font-semibold">
                      {m.count} {m.count === 1 ? 'day' : 'days'}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Days breakdown tabs */}
          <div className="space-y-3">
            <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Planned Annual Leave Dates
            </h5>

            <Tabs defaultValue="blocks" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-3 bg-slate-100 p-1 rounded-xl border border-slate-200/70 h-auto">
                <TabsTrigger
                  value="blocks"
                  className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Leave Periods</span>
                  <span className="ml-1 px-1.5 py-0.5 text-[10px] rounded-full bg-slate-200/70 text-slate-700 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700">
                    {dateBlocks.length}
                  </span>
                </TabsTrigger>
                <TabsTrigger
                  value="all"
                  className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>All Days</span>
                  <span className="ml-1 px-1.5 py-0.5 text-[10px] rounded-full bg-slate-200/70 text-slate-700 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700">
                    {plannedDates.length}
                  </span>
                </TabsTrigger>
              </TabsList>

              {/* Leave periods (consecutive blocks) */}
              <TabsContent value="blocks" className="space-y-2.5 mt-0">
                {dateBlocks.length === 0 ? (
                  <p className="text-sm text-slate-500 py-4 text-center">No dates planned yet.</p>
                ) : (
                  dateBlocks.map((block, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl border border-slate-200/80 bg-white hover:bg-slate-50/70 transition-colors flex items-center justify-between gap-3 shadow-xs"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 font-semibold text-xs border border-indigo-100">
                          {idx + 1}
                        </div>
                        <div>
                          <p className="font-semibold text-sm text-slate-900">
                            {block.startDate === block.endDate
                              ? safeFormat(block.startDate, 'EEEE, MMM d, yyyy')
                              : `${safeFormat(block.startDate, 'MMM d')} – ${safeFormat(block.endDate, 'MMM d, yyyy')}`}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {block.startDate === block.endDate
                              ? 'Single day leave'
                              : `${safeFormat(block.startDate, 'EEEE')} to ${safeFormat(block.endDate, 'EEEE')}`}
                          </p>
                        </div>
                      </div>
                      <Badge className="bg-indigo-50 text-indigo-700 border-indigo-200 px-2 py-0.5 text-xs font-semibold shrink-0">
                        {block.days} {block.days === 1 ? 'day' : 'days'}
                      </Badge>
                    </div>
                  ))
                )}
              </TabsContent>

              {/* All individual selected days */}
              <TabsContent value="all" className="mt-0">
                {sortedDates.length === 0 ? (
                  <p className="text-sm text-slate-500 py-4 text-center">No dates planned yet.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {sortedDates.map((dateStr, idx) => (
                      <div
                        key={idx}
                        className="px-3 py-2 rounded-lg border border-slate-200 bg-white flex items-center justify-between text-xs text-slate-800"
                      >
                        <span className="font-medium text-slate-900">
                          {safeFormat(dateStr, 'EEE, MMM d, yyyy')}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          #{idx + 1}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {/* Footer Actions if plan is pending review */}
        {canReview && plan.status === 'PENDING' && (
          <SheetFooter className="p-4 border-t border-slate-200 bg-slate-50 shrink-0 sm:justify-between flex-row items-center gap-2">
            <span className="text-xs text-slate-500 hidden sm:inline">
              Reviewing plan for {fullName}
            </span>
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <Button
                variant="outline"
                size="sm"
                className="text-red-600 hover:text-red-700 hover:bg-red-50 gap-1.5"
                onClick={() => onReject(plan._id || plan.id)}
                disabled={isReviewing}
              >
                <X className="w-4 h-4" />
                Reject Plan
              </Button>
              <Button
                size="sm"
                className="bg-green-600 hover:bg-green-700 text-white gap-1.5"
                onClick={() => onApprove(plan._id || plan.id)}
                disabled={isReviewing}
              >
                <Check className="w-4 h-4" />
                Approve Plan
              </Button>
            </div>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
