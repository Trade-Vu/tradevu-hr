import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const QUICK_RANGES = [
  { key: "7d", label: "Last 7 days" },
  { key: "30d", label: "Last 30 days" },
  { key: "6m", label: "Last 6 months" },
];

export default function DateRangeFilterModal({
  open,
  onOpenChange,
  initialStartDate = "",
  initialEndDate = "",
  onApply,
  onClear,
}) {
  const [draftStart, setDraftStart] = useState(initialStartDate);
  const [draftEnd, setDraftEnd] = useState(initialEndDate);
  const [activeQuickRange, setActiveQuickRange] = useState(null);

  useEffect(() => {
    if (open) {
      setDraftStart(initialStartDate || "");
      setDraftEnd(initialEndDate || "");
      setActiveQuickRange(null);
    }
  }, [open, initialStartDate, initialEndDate]);

  const applyQuickRange = (key) => {
    const end = new Date();
    const start = new Date();
    if (key === "7d") start.setDate(end.getDate() - 7);
    else if (key === "30d") start.setDate(end.getDate() - 30);
    else if (key === "6m") start.setMonth(end.getMonth() - 6);

    setDraftStart(start.toISOString().slice(0, 10));
    setDraftEnd(end.toISOString().slice(0, 10));
    setActiveQuickRange(key);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-2xl p-6">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-slate-900">
            Select date range
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 pt-2">
          <div className="flex flex-wrap gap-2">
            {QUICK_RANGES.map((preset) => (
              <button
                key={preset.key}
                type="button"
                onClick={() => applyQuickRange(preset.key)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  activeQuickRange === preset.key
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600">Start date</label>
              <Input
                type="date"
                value={draftStart}
                onChange={(e) => {
                  setDraftStart(e.target.value);
                  setActiveQuickRange(null);
                }}
                className="h-10 bg-slate-50 border-slate-200 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-600">End date</label>
              <Input
                type="date"
                value={draftEnd}
                onChange={(e) => {
                  setDraftEnd(e.target.value);
                  setActiveQuickRange(null);
                }}
                className="h-10 bg-slate-50 border-slate-200 text-sm"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onClear();
              onOpenChange(false);
            }}
            className="text-sm font-medium text-slate-800 hover:text-slate-600 transition-colors"
          >
            Clear filter
          </button>

          <Button
            type="button"
            onClick={() => {
              onApply(draftStart, draftEnd);
              onOpenChange(false);
            }}
            disabled={!draftStart || !draftEnd}
            className="w-full h-10 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
          >
            Apply filter
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
