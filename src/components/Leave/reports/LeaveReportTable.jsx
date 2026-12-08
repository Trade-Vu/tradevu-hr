import React, { useState, useMemo, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, FileSpreadsheet, Loader2 } from "lucide-react";

import LeaveReportRawTable from "./LeaveReportRawTable";
import LeaveReportPagination from "./LeaveReportPagination";

export default function LeaveReportTable({
  headers = [],
  rows = [],
  loadingPreview = false,
  reportType = "summary",
}) {
  const [tableSearch, setTableSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    setCurrentPage(1);
  }, [tableSearch, reportType, pageSize]);

  const filteredRows = useMemo(() => {
    if (!tableSearch) return rows;
    const q = tableSearch.toLowerCase();
    return rows.filter((r) => r.some((c) => String(c || "").toLowerCase().includes(q)));
  }, [rows, tableSearch]);

  const totalCount = filteredRows.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalCount);

  const paginatedRows = useMemo(() => {
    return filteredRows.slice(startIndex, startIndex + pageSize);
  }, [filteredRows, startIndex, pageSize]);

  return (
    <Card className="border-slate-200 shadow-sm rounded-xl overflow-hidden">
      <CardHeader className="bg-slate-50/70 border-b border-slate-100 py-3 px-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <CardTitle className="text-sm font-semibold text-slate-800">
              Live Data Preview
            </CardTitle>
            <Badge variant="outline" className="text-[10px] font-medium bg-white text-slate-600 border-slate-200">
              {totalCount} {reportType === "planning" ? "requests" : "rows"}
            </Badge>
          </div>

          <div className="relative w-60">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <Input
              placeholder="Filter preview rows..."
              value={tableSearch}
              onChange={(e) => setTableSearch(e.target.value)}
              className="h-8 pl-8 text-xs bg-white"
            />
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {loadingPreview ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin mb-3 text-slate-600" />
            <p className="text-xs font-medium">Calculating leave entitlement & balances...</p>
          </div>
        ) : totalCount === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-semibold text-slate-900">No Records Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mt-1">
              No leave records match the selected scope and criteria. Try adjusting your filters.
            </p>
          </div>
        ) : (
          <LeaveReportRawTable
            headers={headers}
            rows={paginatedRows}
            reportType={reportType}
          />
        )}

        <LeaveReportPagination
          startIndex={startIndex}
          endIndex={endIndex}
          totalCount={totalCount}
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          setPageSize={setPageSize}
          setCurrentPage={setCurrentPage}
          itemLabel="records"
        />
      </CardContent>
    </Card>
  );
}
