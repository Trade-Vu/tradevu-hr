import React from 'react';
import { Calendar, CheckCircle2, Clock, FileText } from 'lucide-react';
import { CardSpotlight } from '@/components/ui/card-spotlight';

export default function LeaveTypesStatsOverview({ leaveTypes = [] }) {
  const paidCount = leaveTypes.filter((lt) => lt.isPaid).length;
  const noticeCount = leaveTypes.filter(
    (lt) => lt.hasNoticePeriod || (lt.noticePeriodDays > 0) || (lt.noticeDaysRequired > 0)
  ).length;
  const handoverCount = leaveTypes.filter(
    (lt) => lt.requiresHandover || lt.handoverRequirement === 'COMPULSORY'
  ).length;

  const stats = [
    { title: 'Configured Types', value: leaveTypes.length, icon: Calendar },
    { title: 'Paid Types', value: paidCount, icon: CheckCircle2 },
    { title: 'Notice Required', value: noticeCount, icon: Clock },
    { title: 'Handover Required', value: handoverCount, icon: FileText },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {stats.map((item) => {
        const Icon = item.icon;
        return (
          <div key={item.title} className="group block focus:outline-none">
            <CardSpotlight
              radius={280}
              color="rgba(79, 70, 229, 0.06)"
              borderColor="rgba(79, 70, 229, 0.25)"
              className="h-full p-4 sm:p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md border-slate-200/80 bg-white rounded-xl"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700 group-hover:bg-slate-900 group-hover:text-white transition-colors">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">
                {item.title}
              </p>
              <span className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 font-heading tabular-nums">
                {item.value}
              </span>
            </CardSpotlight>
          </div>
        );
      })}
    </div>
  );
}
