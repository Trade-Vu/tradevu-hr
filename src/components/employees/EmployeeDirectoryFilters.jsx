import React from "react";
import { Building2, LayoutGrid, List, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import FilterDropdown from "@/components/ui/FilterDropdown";
import { cn } from "@/lib/utils";

export default function EmployeeDirectoryFilters({
  searchTerm,
  setSearchTerm,
  statusFilter,
  setStatusFilter,
  departmentFilter = "all",
  setDepartmentFilter,
  departments = [],
  onResetFilters,
  viewMode,
  setViewMode,
}) {
  const hasActiveFilters =
    Boolean(searchTerm?.trim()) || statusFilter !== "all" || departmentFilter !== "all";
  const isDeptFiltered = departmentFilter && departmentFilter !== "all";

  return (
    <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
      <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
        <div className="relative flex-1 min-w-[200px] sm:flex-none sm:w-64 lg:w-72">
          <Search className="absolute w-3.5 h-3.5 -translate-y-1/2 left-3 top-1/2 text-slate-400 pointer-events-none" />
          <Input
            placeholder="Search employees..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-9 w-full pl-9 text-xs sm:text-sm bg-white rounded-lg border-slate-200 focus-visible:ring-slate-900/10"
          />
        </div>

        <FilterDropdown
          value={statusFilter}
          onChange={setStatusFilter}
          placeholder="All Statuses"
          showLeadingIcon={true}
          triggerClassName="h-9 w-full sm:w-40 bg-white"
        />

        <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
          <SelectTrigger
            aria-label="Filter by department"
            className={cn(
              "h-9 w-full sm:w-44 px-3 text-xs sm:text-sm font-medium bg-white border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer",
              isDeptFiltered && "border-slate-900/30 bg-slate-50 text-slate-900 font-semibold"
            )}
          >
            <div className="flex items-center gap-2 truncate">
              <Building2
                className={cn(
                  "w-3.5 h-3.5 shrink-0",
                  isDeptFiltered ? "text-slate-900" : "text-slate-400"
                )}
              />
              <SelectValue placeholder="All Departments" />
            </div>
          </SelectTrigger>
          <SelectContent className="rounded-xl border-slate-200 shadow-lg max-h-72">
            <SelectItem value="all" className="text-xs sm:text-sm cursor-pointer rounded-lg py-2">
              All Departments
            </SelectItem>
            {departments.map((dept) => {
              const id = String(dept._id || dept.id);
              return (
                <SelectItem
                  key={id}
                  value={id}
                  className="text-xs sm:text-sm cursor-pointer rounded-lg py-2"
                >
                  {dept.name}
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>

        {hasActiveFilters && onResetFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onResetFilters}
            className="h-9 px-2.5 text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"
          >
            <X className="w-3.5 h-3.5 mr-1" />
            Reset
          </Button>
        )}
      </div>

      <div className="flex self-end md:self-auto items-center gap-0.5 bg-slate-100/80 border border-slate-200/70 p-0.5 rounded-lg shrink-0">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label="Table view"
          title="Table view"
          className={`h-8 rounded-md px-2.5 cursor-pointer transition-colors ${
            viewMode === "list"
              ? "bg-white shadow-xs text-slate-900 hover:bg-white"
              : "text-slate-500 hover:text-slate-800 hover:bg-transparent"
          }`}
          onClick={() => setViewMode("list")}
        >
          <List className="w-4 h-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label="Grid view"
          title="Grid view"
          className={`h-8 rounded-md px-2.5 cursor-pointer transition-colors ${
            viewMode === "cards"
              ? "bg-white shadow-xs text-slate-900 hover:bg-white"
              : "text-slate-500 hover:text-slate-800 hover:bg-transparent"
          }`}
          onClick={() => setViewMode("cards")}
        >
          <LayoutGrid className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
