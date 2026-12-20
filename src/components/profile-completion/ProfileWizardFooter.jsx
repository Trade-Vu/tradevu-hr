import React from "react";
import { Button } from "@/components/ui/button";

export default function ProfileWizardFooter({
  step,
  hasCSVStep,
  importResults,
  csvFile,
  csvError,
  isSubmitting,
  isImporting,
  onBack,
  onNext,
  onSubmit,
  onCsvImport,
  onFinishAfterCsv,
}) {
  return (
    <div className="flex justify-between pt-6 border-t border-slate-100">
      {step > 1 && !importResults ? (
        <Button variant="outline" onClick={onBack} disabled={isSubmitting || isImporting}>
          Back
        </Button>
      ) : (
        <div />
      )}

      {step < 2 && (
        <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={onNext}>
          Continue
        </Button>
      )}
      {step === 2 && (
        <Button
          className="bg-indigo-600 hover:bg-indigo-700"
          onClick={onSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting
            ? "Submitting..."
            : hasCSVStep
            ? "Continue to Import"
            : "Complete Profile"}
        </Button>
      )}
      {step === 3 && !importResults && (
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={onFinishAfterCsv}
            disabled={isSubmitting || isImporting}
          >
            Skip &amp; Finish
          </Button>
          <Button
            className="bg-indigo-600 hover:bg-indigo-700"
            onClick={onCsvImport}
            disabled={!csvFile || isImporting || !!csvError}
            data-testid="csv-import-btn"
          >
            {isImporting ? "Importing..." : "Import Employees"}
          </Button>
        </div>
      )}
      {step === 3 && importResults && (
        <Button
          className="bg-indigo-600 hover:bg-indigo-700"
          onClick={onFinishAfterCsv}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Finishing..." : "Go to Dashboard"}
        </Button>
      )}
    </div>
  );
}
