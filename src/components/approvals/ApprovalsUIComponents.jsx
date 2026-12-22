import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { XCircle } from 'lucide-react';

export const safeDate = (val) => {
  if (!val) return 'N/A';
  const asNum = Number(val);
  const parsed = new Date(Number.isNaN(asNum) ? val : asNum);
  return Number.isNaN(parsed.getTime()) ? 'N/A' : parsed.toLocaleDateString();
};

export const formatRelativeAge = (val) => {
  if (!val) return '';
  const asNum = Number(val);
  const parsed = new Date(Number.isNaN(asNum) ? val : asNum);
  if (Number.isNaN(parsed.getTime())) return '';

  const diffMs = Date.now() - parsed.getTime();
  if (diffMs < 0) return 'Just now';

  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;

  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;

  return parsed.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

function getInitials(name = '') {
  return (
    String(name)
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('') || '?'
  );
}

const AVATAR_SIZES = {
  sm: 'w-7 h-7 text-[10px]',
  md: 'w-9 h-9 text-xs',
  lg: 'w-10 h-10 text-sm',
};

export const EmployeeAvatar = ({ name, size = 'md' }) => (
  <div
    className={`${AVATAR_SIZES[size] || AVATAR_SIZES.md} rounded-full bg-slate-100 border border-slate-200/80 text-slate-700 font-semibold flex items-center justify-center shrink-0`}
  >
    {getInitials(name)}
  </div>
);

export const ReviewSection = ({ title, count, icon: Icon, children }) => (
  <section className="space-y-2.5">
    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-2">
      {Icon && <Icon className="w-3.5 h-3.5 text-slate-400" />}
      <span>{title}</span>
      {typeof count === 'number' && (
        <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600 tabular-nums">
          {count}
        </span>
      )}
    </h3>
    <div className="divide-y divide-slate-100 rounded-xl border border-slate-200/80 bg-white overflow-hidden">
      {children}
    </div>
  </section>
);

export const RejectDialog = ({ onReject, title = 'Reject Request', buttonSize = 'sm' }) => {
  const [reason, setReason] = useState('');
  const [open, setOpen] = useState(false);

  const handleReject = () => {
    if (!reason.trim()) return;
    onReject(reason.trim());
    setOpen(false);
    setReason('');
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size={buttonSize}
          className="h-8 px-3 text-xs font-medium rounded-lg text-rose-600 border-rose-200 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <XCircle className="w-3.5 h-3.5" />
          <span>Reject</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md border-slate-200 rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold text-slate-900 tracking-tight">
            {title}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-700">
              Reason for rejection (Required)
            </label>
            <textarea
              className="w-full min-h-[96px] p-3 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 transition-colors resize-none"
              placeholder="Provide a clear reason..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 text-xs rounded-lg border-slate-200 cursor-pointer"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              className="h-8 text-xs bg-rose-600 hover:bg-rose-700 text-white rounded-lg cursor-pointer"
              disabled={!reason.trim()}
              onClick={handleReject}
            >
              Confirm Rejection
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export const ApprovalsSkeleton = () => (
  <div className="rounded-xl border border-slate-200/80 bg-white divide-y divide-slate-100 animate-pulse overflow-hidden">
    {Array(4)
      .fill(0)
      .map((_, i) => (
        <div
          key={i}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between px-4 py-4 gap-4"
        >
          <div className="flex items-center gap-3 flex-1 w-full">
            <div className="w-9 h-9 rounded-full bg-slate-100 shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-3.5 bg-slate-100 rounded w-1/3" />
              <div className="h-3 bg-slate-100 rounded w-1/2" />
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="h-8 w-20 bg-slate-100 rounded-lg" />
            <div className="h-8 w-20 bg-slate-100 rounded-lg" />
          </div>
        </div>
      ))}
  </div>
);

export const EmptyState = ({ message, description, icon: Icon }) => (
  <div className="text-center px-6 py-12 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200/90 bg-white">
    <div className="w-11 h-11 bg-slate-50 border border-slate-200/70 rounded-xl flex items-center justify-center mb-3">
      {Icon && <Icon className="w-5 h-5 text-slate-400" />}
    </div>
    <p className="text-sm font-medium text-slate-700">{message}</p>
    {description && (
      <p className="text-xs text-slate-500 mt-1 max-w-sm">{description}</p>
    )}
  </div>
);
