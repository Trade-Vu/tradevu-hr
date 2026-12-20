import React, { useRef } from "react";
import { AlertCircle, CheckCircle2, FileSpreadsheet } from "lucide-react";

export default function EmployeeCsvImportStep({
  importResults,
  csvFile,
  csvError,
  csvPreview,
  onFileChange,
}) {
  const csvInputRef = useRef(null);

  return (
    <div className="space-y-6">
      {importResults ? (
        <div className="py-6 space-y-4 text-center">
          <div className="flex items-center justify-center w-16 h-16 mx-auto bg-green-100 rounded-full">
            <CheckCircle2 className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="font-semibold text-slate-900">Import successful!</h3>
          <p className="text-sm text-slate-600">
            {importResults.length} employees imported into the system.
          </p>
        </div>
      ) : (
        <>
          <div className="p-4 text-sm text-indigo-800 border border-indigo-100 bg-indigo-50 rounded-xl">
            <p>
              <strong>Required columns:</strong> fullName, email, jobTitle, hireDate
            </p>
            <p>
              <strong>Optional columns:</strong> department, employmentType, basicSalary
            </p>
          </div>

          <div className="overflow-hidden bg-white border rounded-lg">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-xs font-medium tracking-wider text-left uppercase text-slate-500">
                    fullName
                  </th>
                  <th className="px-4 py-3 text-xs font-medium tracking-wider text-left uppercase text-slate-500">
                    email
                  </th>
                  <th className="px-4 py-3 text-xs font-medium tracking-wider text-left uppercase text-slate-500">
                    jobTitle
                  </th>
                  <th className="px-4 py-3 text-xs font-medium tracking-wider text-left uppercase text-slate-500">
                    department
                  </th>
                  <th className="px-4 py-3 text-xs font-medium tracking-wider text-left uppercase text-slate-500">
                    hireDate
                  </th>
                </tr>
              </thead>
              <tbody className="font-mono text-xs divide-y divide-slate-200 text-slate-600">
                <tr>
                  <td className="px-4 py-2">Jane Smith</td>
                  <td className="px-4 py-2">jane@example.com</td>
                  <td className="px-4 py-2">Engineering Manager</td>
                  <td className="px-4 py-2">Engineering</td>
                  <td className="px-4 py-2">2024-03-01</td>
                </tr>
                <tr>
                  <td className="px-4 py-2">John Doe</td>
                  <td className="px-4 py-2">john@example.com</td>
                  <td className="px-4 py-2">Marketing Lead</td>
                  <td className="px-4 py-2">Marketing</td>
                  <td className="px-4 py-2">2024-03-15</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div
            className="p-8 text-center transition-colors border-2 border-dashed cursor-pointer border-slate-300 rounded-xl hover:bg-slate-50"
            onClick={() => csvInputRef.current?.click()}
          >
            <input
              ref={csvInputRef}
              type="file"
              className="hidden"
              accept=".csv"
              onChange={onFileChange}
              data-testid="csv-file-input"
            />
            <FileSpreadsheet className="w-10 h-10 mx-auto mb-3 text-indigo-400" />
            <p className="text-sm font-medium text-slate-700">
              {csvFile ? csvFile.name : "Click to select a CSV file"}
            </p>
            <p className="mt-1 text-xs text-slate-500">CSV format only</p>
          </div>

          {csvError && (
            <div className="flex items-start gap-2 p-3 text-sm text-red-700 border border-red-100 rounded-lg bg-red-50">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              {csvError}
            </div>
          )}

          {csvPreview.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-slate-700">
                Preview (first {csvPreview.length} rows):
              </p>
              <div className="overflow-x-auto border rounded-lg border-slate-200">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50">
                    <tr>
                      {Object.keys(csvPreview[0]).map((col) => (
                        <th key={col} className="px-3 py-2 font-medium text-left text-slate-600">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {csvPreview.map((row, i) => (
                      <tr key={i} className="border-t border-slate-100">
                        {Object.values(row).map((val, j) => (
                          <td key={j} className="px-3 py-2 text-slate-700 truncate max-w-[120px]">
                            {val}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
