import React from 'react';
import { Button } from '@/components/ui/button';
import { Building2, CheckCircle2, Loader2 } from 'lucide-react';
import { ApprovalsSkeleton, EmptyState, formatRelativeAge } from './ApprovalsUIComponents';

export default function DepartmentApprovalsTab({
  loading,
  pendingDepartments,
  isAdmin,
  onApproveDepartment,
  isApprovingDepartment,
  searchQuery = '',
}) {
  if (loading) return <ApprovalsSkeleton />;

  if (pendingDepartments.length === 0) {
    return <EmptyState message="No pending departments." icon={Building2} />;
  }

  const q = searchQuery.trim().toLowerCase();
  const visible = q
    ? pendingDepartments.filter((d) => `${d.name} ${d.code || ''}`.toLowerCase().includes(q))
    : pendingDepartments;

  if (visible.length === 0) {
    return <EmptyState message="No departments match your search." icon={Building2} />;
  }

  return (
    <div className="rounded-xl border border-slate-200/80 bg-white divide-y divide-slate-100 overflow-hidden">
      {visible.map((dept) => (
        <div
          key={dept.id || dept._id}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 hover:bg-slate-50/70 transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200/80 flex items-center justify-center shrink-0">
              <Building2 className="w-4 h-4 text-slate-500" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-semibold text-slate-900 truncate">{dept.name}</h4>
                {dept.createdAt && (
                  <span className="text-[11px] text-slate-400">{formatRelativeAge(dept.createdAt)}</span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">Code: {dept.code || 'N/A'}</p>
            </div>
          </div>

          {isAdmin && (
            <Button
              size="sm"
              onClick={() => onApproveDepartment(dept.id || dept._id)}
              disabled={isApprovingDepartment}
              className="h-8 px-3.5 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-white gap-1.5 self-end sm:self-auto cursor-pointer"
            >
              {isApprovingDepartment ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5" />
              )}
              Approve
            </Button>
          )}
        </div>
      ))}
    </div>
  );
}
