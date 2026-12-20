import React from "react";

export default function EmployeeCardSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {Array(6)
        .fill(0)
        .map((_, i) => (
          <div
            key={i}
            className="bg-white border border-slate-200/80 rounded-xl p-5 flex flex-col animate-pulse"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="rounded-full w-10 h-10 bg-slate-100 shrink-0" />
                <div className="space-y-1.5 flex-1">
                  <div className="w-2/3 h-3.5 rounded bg-slate-100" />
                  <div className="w-1/2 h-3 rounded bg-slate-100" />
                </div>
              </div>
              <div className="w-16 h-5 rounded-full bg-slate-100 shrink-0" />
            </div>
            <div className="mt-4 space-y-2">
              <div className="w-1/2 h-3 rounded bg-slate-100" />
              <div className="w-3/4 h-3 rounded bg-slate-100" />
              <div className="w-2/5 h-3 rounded bg-slate-100" />
            </div>
          </div>
        ))}
    </div>
  );
}
