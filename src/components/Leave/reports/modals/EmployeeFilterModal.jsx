import React, { useState, useMemo, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Search, X } from "lucide-react";

export default function EmployeeFilterModal({
  open,
  onOpenChange,
  employees = [],
  selectedEmployeeId,
  isIndividualScope,
  onSelect,
}) {
  const [empSearch, setEmpSearch] = useState("");

  useEffect(() => {
    if (open) setEmpSearch("");
  }, [open]);

  const filteredEmployees = useMemo(() => {
    if (!empSearch.trim()) return employees;
    const q = empSearch.toLowerCase();
    return employees.filter((emp) => {
      const name = `${emp.firstName || ""} ${emp.lastName || ""} ${emp.fullName || ""}`.toLowerCase();
      return name.includes(q) || (emp.email || "").toLowerCase().includes(q);
    });
  }, [employees, empSearch]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-2xl p-6">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-slate-900">
            Select employee
          </DialogTitle>
        </DialogHeader>

        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <Input
            placeholder="Search employee..."
            value={empSearch}
            onChange={(e) => setEmpSearch(e.target.value)}
            className="pl-9 h-10"
          />
          {empSearch && (
            <button
              type="button"
              onClick={() => setEmpSearch("")}
              className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="max-h-64 overflow-y-auto space-y-1 py-2">
          {filteredEmployees.map((emp) => {
            const id = String(emp._id || emp.id);
            const name = emp.fullName || `${emp.firstName || ""} ${emp.lastName || ""}`.trim();
            const isSelected = String(selectedEmployeeId) === id && isIndividualScope;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  onSelect(id);
                  onOpenChange(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                  isSelected
                    ? "bg-violet-50 text-violet-700 font-medium"
                    : "hover:bg-slate-50 text-slate-800"
                }`}
              >
                {name}
              </button>
            );
          })}
          {filteredEmployees.length === 0 && (
            <p className="text-sm text-slate-500 text-center py-4">No employees found.</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
