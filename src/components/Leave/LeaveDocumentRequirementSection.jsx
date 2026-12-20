import React from 'react';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';

export default function LeaveDocumentRequirementSection({ formData, setFormData }) {
  const minDays = Number(formData.attachmentMinDays) || 0;

  return (
    <div className="px-3.5 py-3">
      <div className="flex items-center justify-between gap-4">
        <Label htmlFor="requires-attachment" className="text-sm font-medium text-slate-800 cursor-pointer">
          Supporting document
        </Label>
        <Switch
          id="requires-attachment"
          checked={Boolean(formData.requiresAttachment)}
          onCheckedChange={(checked) =>
            setFormData((prev) => ({
              ...prev,
              requiresAttachment: checked,
              attachmentMinDays: checked ? (prev.attachmentMinDays ?? '') : '',
            }))
          }
        />
      </div>

      {formData.requiresAttachment && (
        <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-3">
          <div>
            <Label htmlFor="attachment-min-days" className="text-xs font-medium text-slate-700">
              Exempt up to (days)
            </Label>
            <p className="text-[11px] text-slate-400">
              {minDays === 0
                ? 'Required for all requests'
                : `Required above ${minDays} ${minDays === 1 ? 'day' : 'days'}`}
            </p>
          </div>
          <Input
            id="attachment-min-days"
            type="number"
            min="0"
            value={formData.attachmentMinDays ?? ''}
            onChange={(e) => {
              const val = e.target.value;
              setFormData((prev) => ({
                ...prev,
                attachmentMinDays: val === '' ? '' : Math.max(0, parseInt(val, 10) || 0),
              }));
            }}
            placeholder="0"
            className="h-8 w-24 text-right bg-white tabular-nums"
          />
        </div>
      )}
    </div>
  );
}
