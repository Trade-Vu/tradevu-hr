import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Loader2, Users } from 'lucide-react';

export default function ClassificationFormDialog({
  open,
  onOpenChange,
  mode = 'add',
  itemLabel = 'Classification',
  placeholder = 'e.g. Full Time',
  hasPermissions = false,
  initialName = '',
  initialCanManage = false,
  initialCanApproveLeave = false,
  assignedCount = 0,
  isSaving = false,
  onSubmit,
}) {
  const [name, setName] = useState('');
  const [canManage, setCanManage] = useState(false);
  const [canApproveLeave, setCanApproveLeave] = useState(false);

  useEffect(() => {
    if (open) {
      setName(initialName || '');
      setCanManage(Boolean(initialCanManage));
      setCanApproveLeave(Boolean(initialCanApproveLeave));
    }
  }, [open, initialName, initialCanManage, initialCanApproveLeave]);

  const isEdit = mode === 'edit';
  const trimmedUpper = name.trim().toUpperCase();
  const initialUpper = (initialName || '').trim().toUpperCase();
  const isRenamingAssigned = isEdit && assignedCount > 0 && trimmedUpper && trimmedUpper !== initialUpper;

  const handleFormSubmit = (e) => {
    e.preventDefault();
    onSubmit?.({ name, canManage, canApproveLeave });
  };

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !isSaving && onOpenChange?.(nextOpen)}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        <DialogHeader className="px-6 py-4 border-b border-slate-100 text-left">
          <div className="flex items-center justify-between gap-3 pr-6">
            <DialogTitle className="text-base font-semibold text-slate-900">
              {isEdit ? `Edit ${itemLabel}` : `Add ${itemLabel}`}
            </DialogTitle>
            {isEdit && assignedCount > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200 tabular-nums shrink-0">
                <Users className="w-3 h-3 text-slate-500" />
                {assignedCount} assigned
              </span>
            )}
          </div>
          <DialogDescription className="sr-only">
            Configure classification details and permissions.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleFormSubmit} className="px-6 py-5 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="classification-name" className="text-xs font-medium text-slate-700">
              Name <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="classification-name"
              placeholder={placeholder}
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isSaving}
              autoFocus
              className="h-9 bg-white border-slate-200 rounded-lg text-sm"
            />
            {isRenamingAssigned && (
              <p className="text-[11px] text-amber-700">
                {assignedCount} {assignedCount === 1 ? 'employee keeps' : 'employees keep'} the previous label until updated.
              </p>
            )}
          </div>

          {hasPermissions && (
            <div className="space-y-2">
              <div className="rounded-xl border border-slate-200 divide-y divide-slate-100 bg-white">
                <div className="flex items-center justify-between gap-4 px-3.5 py-3">
                  <div>
                    <Label htmlFor="perm-can-manage" className="text-xs font-semibold text-slate-900 cursor-pointer block">
                      Can Manage
                    </Label>
                    <span className="text-[11px] text-slate-500">Assign as direct manager</span>
                  </div>
                  <Switch
                    id="perm-can-manage"
                    checked={canManage}
                    onCheckedChange={setCanManage}
                    disabled={isSaving}
                  />
                </div>

                <div className="flex items-center justify-between gap-4 px-3.5 py-3">
                  <div>
                    <Label htmlFor="perm-can-approve-leave" className="text-xs font-semibold text-slate-900 cursor-pointer block">
                      Can Approve Leave
                    </Label>
                    <span className="text-[11px] text-slate-500">Approve leave &amp; plans</span>
                  </div>
                  <Switch
                    id="perm-can-approve-leave"
                    checked={canApproveLeave}
                    onCheckedChange={setCanApproveLeave}
                    disabled={isSaving}
                  />
                </div>
              </div>

              {!canApproveLeave && (
                <p className="text-[11px] text-amber-700 px-0.5">
                  Leave approvals escalate to HR/Admin.
                </p>
              )}
            </div>
          )}

          <DialogFooter className="pt-3 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange?.(false)}
              disabled={isSaving}
              className="h-9 px-4 text-xs font-semibold rounded-lg border-slate-200 cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSaving || !name.trim()}
              className="h-9 px-4 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-lg cursor-pointer gap-1.5"
            >
              {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{isEdit ? 'Save' : 'Add'}</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
