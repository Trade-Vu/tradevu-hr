import React from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Loader2 } from 'lucide-react';

const INPUT_CLASS =
  'flex h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10';

export default function ProbationSetupDialog({ employee, onClose, onSubmit, isSubmitting = false }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const startDate = String(formData.get('startDate') || '');
    const endDate = String(formData.get('endDate') || '');
    if (!startDate || !endDate || endDate <= startDate) {
      toast.error('Probation end date must be after the start date.');
      return;
    }
    onSubmit(
      { employeeId: employee.id || employee._id, startDate, endDate },
      { onSuccess: onClose }
    );
  };

  return (
    <Dialog open={Boolean(employee)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md rounded-2xl border-slate-200">
        <DialogHeader>
          <DialogTitle className="font-heading text-base font-semibold text-slate-900">
            Set probation period
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            {employee?.fullName}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="probation-start" className="text-xs font-medium text-slate-700">
                Start date
              </label>
              <input id="probation-start" type="date" name="startDate" required className={INPUT_CLASS} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="probation-end" className="text-xs font-medium text-slate-700">
                End date
              </label>
              <input id="probation-end" type="date" name="endDate" required className={INPUT_CLASS} />
            </div>
          </div>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-9 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
          >
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Confirm probation period'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
