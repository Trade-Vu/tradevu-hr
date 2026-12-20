import React from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

function LegendItem({ swatchClass, label, description }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="inline-flex items-center gap-1.5 cursor-pointer select-none">
          <div className={`w-3.5 h-3.5 rounded-sm shrink-0 ${swatchClass}`} />
          <span className="text-xs text-slate-600">{label}</span>
        </div>
      </TooltipTrigger>
      <TooltipContent className="max-w-[220px] text-xs border shadow-md bg-popover text-popover-foreground">
        {description}
      </TooltipContent>
    </Tooltip>
  );
}

export default function LeavePlannerLegend({ viewMode, capacityLimit }) {
  return (
    <TooltipProvider delayDuration={120}>
      <div className="flex flex-wrap items-center justify-end gap-x-5 gap-y-2.5 pt-5 mt-6 border-t border-slate-100">
        <LegendItem
          swatchClass="bg-white border border-slate-300 ring-2 ring-slate-900"
          label="Today"
          description="Current date on the calendar."
        />

        {viewMode === "team" ? (
          <>
            <LegendItem
              swatchClass="bg-white border border-slate-300"
              label="Available"
              description="Working day with no planned or approved team leave."
            />
            <LegendItem
              swatchClass="bg-slate-200/80 border border-slate-300"
              label="Weekend"
              description="Non-working weekend day (automatically excluded)."
            />
            <LegendItem
              swatchClass="bg-sky-100 border border-sky-300"
              label="Holiday"
              description="Organization public holiday (automatically excluded)."
            />
            <div className="flex items-center gap-2.5 pl-4 border-l border-slate-200">
              <span className="text-xs font-medium text-slate-700">Planned Forecast:</span>
              <LegendItem
                swatchClass="bg-orange-300 border border-orange-400"
                label="1"
                description="1 team member has planned leave on this day."
              />
              <LegendItem
                swatchClass="bg-orange-500 border border-orange-600"
                label="2"
                description="2 team members have planned leave on this day."
              />
              <LegendItem
                swatchClass="bg-red-600 border border-red-700"
                label="3+"
                description="3 or more team members have planned leave on this day."
              />
            </div>
            <div className="flex items-center gap-2.5 pl-4 border-l border-slate-200">
              <span className="text-xs font-medium text-slate-700">Approved Leave:</span>
              <LegendItem
                swatchClass="bg-indigo-400 border border-indigo-500"
                label="1"
                description="1 team member has approved leave on this day."
              />
              <LegendItem
                swatchClass="bg-indigo-600 border border-indigo-700"
                label="2"
                description="2 team members have approved leave on this day."
              />
              <LegendItem
                swatchClass="bg-indigo-800 border border-indigo-900"
                label="3+"
                description="3 or more team members have approved leave on this day."
              />
            </div>
            {capacityLimit ? (
              <div className="pl-4 border-l border-slate-200">
                <LegendItem
                  swatchClass="bg-white border border-slate-300 ring-2 ring-red-500 ring-offset-1"
                  label={`Over capacity (${capacityLimit})`}
                  description={`More than ${capacityLimit} team members are scheduled off on this day.`}
                />
              </div>
            ) : null}
          </>
        ) : (
          <>
            <LegendItem
              swatchClass="bg-slate-200/80 border border-slate-300"
              label="Weekend"
              description="Non-working weekend day — automatically excluded from leave calculations."
            />
            <LegendItem
              swatchClass="bg-sky-100 border border-sky-300"
              label="Holiday"
              description="Company public holiday — automatically excluded from leave calculations."
            />
            <LegendItem
              swatchClass="bg-white border border-slate-300"
              label="Available"
              description="Working day you can click to include in your annual leave plan."
            />
            <LegendItem
              swatchClass="bg-emerald-500 border border-emerald-600"
              label="Planned"
              description="Day selected in your annual leave plan. Click again to remove."
            />
          </>
        )}
      </div>
    </TooltipProvider>
  );
}
