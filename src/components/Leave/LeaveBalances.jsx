import React from 'react';
import { Calendar } from 'lucide-react';
import { PAGE_ROUTES } from '@/constants/pageRoutes';
import { Card, CardContent } from '@/components/ui/card';
import { CardSpotlight } from '@/components/ui/card-spotlight';
import { Button } from '@/components/ui/button';

export default function LeaveBalances({ leaveBalances = [], leaveTypes = [], isAdmin = false, isLoading = false }) {
  if (isAdmin) {
    if (leaveTypes.length === 0) {
      return (
        <Card className="border-slate-200/80 shadow-none rounded-xl bg-white">
          <CardContent className="flex flex-col items-center justify-center p-10 text-center">
            <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 mb-3">
              <Calendar className="w-4 h-4" />
            </div>
            <p className="text-sm font-medium text-slate-900">No leave types configured</p>
            <p className="max-w-md mx-auto mt-1 text-xs text-slate-500">
              Define leave types in Settings to initialize employee leave balances.
            </p>
            <Button
              variant="outline"
              className="mt-4 h-8 px-3 text-xs font-medium rounded-lg border-slate-200 cursor-pointer"
              onClick={() => {
                window.location.href = PAGE_ROUTES.SETTINGS_LEAVE_TYPES || PAGE_ROUTES.SETTINGS;
              }}
            >
              Configure Leave Types
            </Button>
          </CardContent>
        </Card>
      );
    }

    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {leaveTypes.map((type) => {
          const days = type.defaultDays ?? 0;
          return (
            <CardSpotlight
              key={type.id || type._id}
              radius={220}
              color="rgba(79, 70, 229, 0.05)"
              borderColor="rgba(79, 70, 229, 0.2)"
              className="rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm"
            >
              <p className="text-xs font-medium text-slate-500 truncate">{type.name}</p>
              <div className="mt-1.5 flex items-baseline gap-1.5">
                <span className="text-2xl font-semibold tracking-tight text-slate-900 font-heading tabular-nums">
                  {days}
                </span>
                <span className="text-xs text-slate-400">
                  {days === 1 ? 'day' : 'days'} / yr
                </span>
              </div>
              <p className="mt-1.5 text-[11px] text-slate-400">
                {type.isPaid ? 'Paid' : 'Unpaid'}
              </p>
            </CardSpotlight>
          );
        })}
      </div>
    );
  }

  if (!isAdmin && isLoading && leaveBalances.length === 0) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-[92px] rounded-xl bg-slate-100/80 animate-pulse border border-slate-200/60"
          />
        ))}
      </div>
    );
  }

  if (leaveBalances.length === 0 && leaveTypes.length === 0) {
    return (
      <Card className="border-slate-200/80 shadow-none rounded-xl bg-white">
        <CardContent className="flex flex-col items-center justify-center p-10 text-center">
          <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 mb-3">
            <Calendar className="w-4 h-4" />
          </div>
          <p className="text-sm font-medium text-slate-900">No leave balances available</p>
          <p className="max-w-md mx-auto mt-1 text-xs text-slate-500">
            Leave entitlements will appear here once your onboarding is approved and active.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {leaveBalances.length > 0
        ? leaveBalances.map((balance, index) => {
            const balanceTypeId = String(balance.leaveTypeId?._id || balance.leaveTypeId || '');
            const type = leaveTypes.find(
              (lt) => String(lt._id || lt.id) === balanceTypeId
            );
            const leaveName =
              type?.name ||
              balance.leaveType ||
              (typeof balance.leaveTypeId === 'object' && balance.leaveTypeId?.name) ||
              'Leave';
            const available = balance.available ?? 0;
            const totalEntitled = balance.entitledDays ?? balance.totalEntitled ?? 0;
            const earnedLeave = balance.earnedLeave ?? totalEntitled;
            const isAccrualEnabled = Boolean(balance.isAccrualEnabled);
            const isPreConfirmation = Boolean(balance.isPreConfirmation);
            const isConfirmationYear = Boolean(balance.isConfirmationYear);
            const confirmedMonths = balance.confirmedMonthsInYear ?? 12;
            const isFullAccessOverride = balance.accrualOverrideSource === 'EMPLOYEE' && !isAccrualEnabled;
            const used = balance.used ?? 0;
            const pending = balance.pending ?? 0;

            return (
              <CardSpotlight
                key={balance.id || balance._id || `balance-${index}`}
                radius={220}
                color="rgba(79, 70, 229, 0.05)"
                borderColor="rgba(79, 70, 229, 0.2)"
                className="rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm"
              >
                <p className="text-xs font-medium text-slate-500 truncate">{leaveName}</p>
                <div className="mt-1.5 flex items-baseline gap-1.5">
                  <span className="text-2xl font-semibold tracking-tight text-slate-900 font-heading tabular-nums">
                    {available}
                  </span>
                  <span className="text-xs text-slate-400 tabular-nums">
                    {isAccrualEnabled && !isPreConfirmation
                      ? `of ${earnedLeave} earned`
                      : `of ${totalEntitled} ${totalEntitled === 1 ? 'day' : 'days'}`}
                  </span>
                </div>
                {(isPreConfirmation || isConfirmationYear || (isAccrualEnabled && !isPreConfirmation) || isFullAccessOverride) && (
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {isPreConfirmation && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
                        Pending confirmation
                      </span>
                    )}
                    {isConfirmationYear && !isPreConfirmation && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-200">
                        Confirmation yr · {confirmedMonths}/12 mos
                      </span>
                    )}
                    {isAccrualEnabled && !isPreConfirmation && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-sky-50 text-sky-700 border border-sky-200">
                        Earned · {totalEntitled}d/yr
                      </span>
                    )}
                    {isFullAccessOverride && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Full access override
                      </span>
                    )}
                  </div>
                )}
                <p className="mt-1.5 text-[11px] text-slate-400 tabular-nums">
                  {used} used · {pending} pending
                </p>
              </CardSpotlight>
            );
          })
        : leaveTypes.map((type) => {
            const days = type?.defaultDays ?? 0;
            return (
              <CardSpotlight
                key={type.id || type._id}
                radius={220}
                color="rgba(79, 70, 229, 0.05)"
                borderColor="rgba(79, 70, 229, 0.2)"
                className="rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm"
              >
                <p className="text-xs font-medium text-slate-500 truncate">{type.name}</p>
                <div className="mt-1.5 flex items-baseline gap-1.5">
                  <span className="text-2xl font-semibold tracking-tight text-slate-900 font-heading tabular-nums">
                    {days}
                  </span>
                  <span className="text-xs text-slate-400">
                    {days === 1 ? 'day' : 'days'}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  {type?.code ?? 'Not initialized'}
                </p>
              </CardSpotlight>
            );
          })}
    </div>
  );
}
