import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

export default function DepartmentFilterModal({
  open,
  onOpenChange,
  departments = [],
  selectedDepartments = [],
  onApply,
}) {
  const [draftDepts, setDraftDepts] = useState(selectedDepartments);

  useEffect(() => {
    if (open) {
      setDraftDepts(selectedDepartments);
    }
  }, [open, selectedDepartments]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-2xl p-6">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-slate-900">
            Select departments
          </DialogTitle>
        </DialogHeader>

        <div className="max-h-64 overflow-y-auto space-y-2 py-2">
          {departments.map((dept) => {
            const id = String(dept._id || dept.id);
            const checked = draftDepts.includes(id);
            return (
              <label
                key={id}
                className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                <Checkbox
                  checked={checked}
                  onCheckedChange={(val) => {
                    setDraftDepts((prev) =>
                      val ? [...prev, id] : prev.filter((d) => d !== id)
                    );
                  }}
                />
                <span className="text-sm text-slate-800">{dept.name}</span>
              </label>
            );
          })}
          {departments.length === 0 && (
            <p className="text-sm text-slate-500 text-center py-4">No departments found.</p>
          )}
        </div>

        <DialogFooter className="flex items-center justify-between sm:justify-between gap-2 pt-2">
          <button
            type="button"
            onClick={() => setDraftDepts([])}
            className="text-sm font-medium text-slate-700 hover:text-slate-900"
          >
            Clear filter
          </button>
          <Button
            type="button"
            onClick={() => {
              onApply(draftDepts);
              onOpenChange(false);
            }}
            className="rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold h-9 px-4 cursor-pointer"
          >
            Apply filter
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
