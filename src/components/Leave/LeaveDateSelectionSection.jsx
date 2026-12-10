import React from "react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { XCircle } from "lucide-react";

const FIELD_LABEL = "text-xs font-medium text-slate-700";
const CONTROL =
  "h-10 text-sm bg-white border-slate-200 rounded-lg px-3.5 focus:border-slate-400 focus:ring-2 focus:ring-slate-900/5 transition-colors w-full";

export default function LeaveDateSelectionSection({
  formData,
  isPastLeave,
  minAllowedDate,
  maxAllowedDays,
  exceedsBalance,
  handleDateChange,
  handleHalfDayToggle,
  handleMultipleDatesToggle,
  addSelectedDate,
  removeSelectedDate,
}) {
  const dateMode = formData.useMultipleDates ? "multiple" : formData.isHalfDay ? "half" : "full";

  const handleDateModeChange = (mode) => {
    if (mode === "full") {
      if (formData.isHalfDay) handleHalfDayToggle(false);
      if (formData.useMultipleDates) handleMultipleDatesToggle(false);
    } else if (mode === "half") {
      if (formData.useMultipleDates) handleMultipleDatesToggle(false);
      if (!formData.isHalfDay) handleHalfDayToggle(true);
    } else {
      if (formData.isHalfDay) handleHalfDayToggle(false);
      if (!formData.useMultipleDates) handleMultipleDatesToggle(true);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex p-0.5 rounded-lg bg-slate-100 border border-slate-200/80">
          {[
            { id: "full", label: "Full Days" },
            { id: "half", label: "Half Day" },
            { id: "multiple", label: "Multiple Dates" },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleDateModeChange(opt.id)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                dateMode === opt.id ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {formData.total_days > 0 && (
          <span
            className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${
              exceedsBalance
                ? "bg-rose-50 text-rose-700 border-rose-200"
                : "bg-slate-50 text-slate-700 border-slate-200"
            }`}
          >
            {formData.total_days} working {formData.total_days === 1 ? "day" : "days"}
          </span>
        )}
      </div>

      {!formData.useMultipleDates ? (
        <div className={`grid gap-4 ${formData.isHalfDay ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"}`}>
          <div className="space-y-1.5">
            <Label className={FIELD_LABEL}>
              {formData.isHalfDay ? "Date" : "Start Date"} <span className="text-rose-500">*</span>
            </Label>
            <Input
              type="date"
              value={formData.start_date}
              min={minAllowedDate}
              max={isPastLeave ? format(new Date(), "yyyy-MM-dd") : undefined}
              onChange={(e) => {
                handleDateChange("start_date", e.target.value);
                if (formData.isHalfDay) handleDateChange("end_date", e.target.value);
              }}
              className={CONTROL}
              required
            />
          </div>

          {!formData.isHalfDay && (
            <div className="space-y-1.5">
              <Label className={FIELD_LABEL}>
                End Date <span className="text-rose-500">*</span>
              </Label>
              <Input
                type="date"
                value={formData.end_date}
                min={formData.start_date || minAllowedDate}
                max={isPastLeave ? format(new Date(), "yyyy-MM-dd") : undefined}
                onChange={(e) => handleDateChange("end_date", e.target.value)}
                className={CONTROL}
                required
              />
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Input
              type="date"
              id="multipleDateInput"
              min={minAllowedDate}
              max={isPastLeave ? format(new Date(), "yyyy-MM-dd") : undefined}
              className={CONTROL}
            />
            <Button
              type="button"
              variant="outline"
              className="h-10 px-3.5 text-xs font-medium rounded-lg shrink-0 cursor-pointer"
              onClick={() => {
                const el = document.getElementById("multipleDateInput");
                if (el?.value) {
                  addSelectedDate(el.value);
                  el.value = "";
                }
              }}
            >
              Add Date
            </Button>
          </div>
          {formData.selectedDates.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {formData.selectedDates.map((date) => (
                <Badge key={date} variant="secondary" className="flex items-center gap-1.5 px-2.5 py-1 text-xs bg-slate-100 text-slate-800">
                  {format(new Date(`${date}T00:00:00`), "MMM d, yyyy")}
                  <XCircle
                    className="w-3.5 h-3.5 cursor-pointer text-slate-400 hover:text-rose-600"
                    onClick={() => removeSelectedDate(date)}
                  />
                </Badge>
              ))}
            </div>
          )}
        </div>
      )}

      {exceedsBalance && (
        <p className="text-xs font-medium text-rose-600">
          Requested {formData.total_days} day(s) exceeds available limit of {maxAllowedDays ?? 0} day(s).
        </p>
      )}
    </div>
  );
}
