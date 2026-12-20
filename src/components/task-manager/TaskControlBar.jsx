import React from "react";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Search, Users, ChevronDown, RotateCcw } from "lucide-react";

const PILL_BASE =
  "inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap";
const PILL_INACTIVE =
  "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300";
const PILL_ACTIVE =
  "border-blue-200 bg-blue-50 text-blue-800 hover:border-blue-300 hover:bg-blue-100";

export default function TaskControlBar({
  searchQuery,
  setSearchQuery,
  ownerScope,
  setOwnerScope,
  selectedOwner,
  setSelectedOwner,
  ownerOptions = [],
  scopeCounts = { all: 0, mine: 0, team: 0 },
  showTeamScope = false,
}) {
  const hasActiveFilters = Boolean(searchQuery || ownerScope !== "all" || selectedOwner !== "all");
  const activeOwnerLabel =
    selectedOwner === "all"
      ? "All Owners"
      : ownerOptions.find((o) => o.value === selectedOwner)?.label || selectedOwner;

  const scopeTabs = [
    { id: "all", label: "All", count: scopeCounts.all },
    { id: "mine", label: "My Tasks", count: scopeCounts.mine },
    ...(showTeamScope ? [{ id: "team", label: "Employee Tasks", count: scopeCounts.team }] : []),
  ];

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
      {/* Left: Ownership Segmented Control (clarifies Manager vs Employee mix) */}
      <div className="inline-flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200/70 w-fit flex-wrap">
        {scopeTabs.map((tab) => {
          const isActive = ownerScope === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setOwnerScope(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                isActive
                  ? "bg-white text-slate-900 shadow-2xs font-semibold"
                  : "text-slate-600 hover:text-slate-900 font-medium"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-semibold tabular-nums ${
                  isActive ? "bg-slate-100 text-slate-700" : "text-slate-500"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Right: Leave-Report Style Owner Dropdown Pill + Search + Reset */}
      <div className="flex flex-wrap items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className={`${PILL_BASE} ${selectedOwner !== "all" ? PILL_ACTIVE : PILL_INACTIVE}`}
            >
              <Users
                className={`w-3.5 h-3.5 ${selectedOwner !== "all" ? "text-blue-700" : "text-slate-500"}`}
              />
              <span className="max-w-[160px] truncate">{activeOwnerLabel}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 ${selectedOwner !== "all" ? "text-blue-700" : "text-slate-400"}`}
              />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60 max-h-72 overflow-y-auto">
            <DropdownMenuItem
              onClick={() => setSelectedOwner("all")}
              className={`flex items-center justify-between gap-2 cursor-pointer ${
                selectedOwner === "all" ? "bg-blue-50/70 text-blue-800 font-medium" : ""
              }`}
            >
              <span>All Owners</span>
              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600 tabular-nums">
                {scopeCounts.all}
              </span>
            </DropdownMenuItem>
            {ownerOptions.map((owner) => {
              const isSelected = selectedOwner === owner.value;
              return (
                <DropdownMenuItem
                  key={owner.value}
                  onClick={() => setSelectedOwner(owner.value)}
                  className={`flex items-center justify-between gap-2 cursor-pointer ${
                    isSelected ? "bg-blue-50/70 text-blue-800 font-medium" : ""
                  }`}
                >
                  <span className="truncate">{owner.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold tabular-nums shrink-0 ${
                      isSelected ? "bg-blue-100 text-blue-800" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {owner.count}
                  </span>
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="relative w-full sm:w-56">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <Input
            placeholder="Search tasks or people..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-9 pl-8 pr-3 text-xs bg-white border-slate-200 rounded-full focus-visible:ring-slate-900"
          />
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setOwnerScope("all");
              setSelectedOwner("all");
            }}
            className="inline-flex items-center gap-1 h-9 px-2.5 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        )}
      </div>
    </div>
  );
}
