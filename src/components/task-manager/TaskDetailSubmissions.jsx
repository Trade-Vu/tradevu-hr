import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Check, CheckCircle2, Clock, Loader2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { SINGLE_INPUT_SUBTYPES } from "@/constants/onboardingTaskTypes";
import { TASK_STATUSES } from "@/constants/taskStatus";
import { uploadToCloudinary } from "@/utils/cloudinary";
import { companyLibraryApi } from "@/api";
import { validateAssetFile } from "@/lib/fileFormatUtils";

export default function TaskDetailSubmissions({
  selectedTask, currentUser, canEdit, canSubmit, needsUpload, needsInput,
  needsMultiSelect, needsCheckbox = false, isTaskCompleted = false,
  multiSelectOptions, inputLabel, inputPlaceholder, inputSubType,
  nextSubmitStatus, uploadedFilesCount = 0, onSubmitTask,
}) {
  const [responseInput, setResponseInput] = useState("");
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [uploadingFile, setUploadingFile] = useState(false);

  const config = selectedTask?.inputConfig || {};

  useEffect(() => {
    if (!selectedTask) return;
    if (Array.isArray(selectedTask.responseValue)) {
      setSelectedOptions(selectedTask.responseValue);
      setResponseInput("");
    } else if (selectedTask.responseValue !== undefined && selectedTask.responseValue !== null) {
      setSelectedOptions([String(selectedTask.responseValue)]);
      setResponseInput(String(selectedTask.responseValue));
    } else {
      setSelectedOptions([]);
      setResponseInput("");
    }
  }, [selectedTask?.id, selectedTask?.responseValue]);

  const effectiveCanSubmit = canSubmit !== undefined ? canSubmit : canEdit;
  const hasAnyResponse =
    uploadedFilesCount > 0 ||
    (Array.isArray(selectedTask?.responseValue)
      ? selectedTask.responseValue.length > 0
      : selectedTask?.responseValue !== undefined &&
        selectedTask?.responseValue !== null &&
        String(selectedTask.responseValue).trim() !== "") ||
    isTaskCompleted;

  if (!needsUpload && !needsInput && !needsMultiSelect && !needsCheckbox) {
    return null;
  }

  if (!effectiveCanSubmit) {
    if (!hasAnyResponse) {
      return (
        <div className="pt-4 border-t border-slate-100">
          <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/80 space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>Awaiting employee submission</span>
            </div>
            <p className="text-xs font-medium text-slate-800">{inputLabel}</p>
            {needsMultiSelect && multiSelectOptions.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {multiSelectOptions.map((option) => (
                  <span key={option} className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-white text-slate-600 border border-slate-200/80">
                    {option}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      );
    }
    if (needsCheckbox && isTaskCompleted) {
      return (
        <div className="pt-4 border-t border-slate-100">
          <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200/70 flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <div className="min-w-0">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700 block">Acknowledged</span>
              <p className="text-xs font-medium text-slate-900">{inputLabel}</p>
            </div>
          </div>
        </div>
      );
    }
    return null;
  }

  const handleResponseSubmit = (e) => {
    e.preventDefault();
    const val = responseInput.trim();
    if (!val) {
      toast.error("Please enter a response before submitting.");
      return;
    }
    if (inputSubType === SINGLE_INPUT_SUBTYPES.NUMBER && isNaN(Number(val))) {
      toast.error("Please enter a valid numeric value.");
      return;
    }
    onSubmitTask?.(selectedTask, {
      responseValue: val,
      status: nextSubmitStatus,
    });
  };

  const handleOptionToggle = (opt) => {
    const allowMultiple = config.allowMultiple !== false;
    setSelectedOptions((prev) => {
      if (!allowMultiple) return [opt];
      return prev.includes(opt) ? prev.filter((item) => item !== opt) : [...prev, opt];
    });
  };

  const handleMultiSelectSubmit = () => {
    if (selectedOptions.length === 0) {
      toast.error("Please select at least one option.");
      return;
    }
    const valueToSave = config.allowMultiple !== false ? selectedOptions : selectedOptions[0];
    onSubmitTask?.(selectedTask, {
      responseValue: valueToSave,
      status: nextSubmitStatus,
    });
  };

  const handleFileSelected = async (file) => {
    if (!file) return;
    const validation = validateAssetFile(file);
    if (!validation.valid) {
      toast.error(validation.error);
      return;
    }

    try {
      setUploadingFile(true);
      const res = await uploadToCloudinary(file);
      const submissionRecord = {
        fileName: file.name,
        fileUrl: res.secure_url,
        fileSize: file.size,
        fileType: file.type || file.name.split(".").pop()?.toUpperCase() || "FILE",
        uploadedBy: currentUser?.fullName || currentUser?.email || "Employee",
        uploadedAt: new Date().toISOString(),
      };

      const existingSubmissions = Array.isArray(selectedTask.submissions) ? selectedTask.submissions : [];
      const existingUrls = Array.isArray(selectedTask.attachmentUrls) ? selectedTask.attachmentUrls : [];

      try {
        await companyLibraryApi.submitTaskAsset(selectedTask.id, {
          submissionFileUrl: res.secure_url,
          submissionFileName: file.name,
          submissionFileType: file.name.split(".").pop()?.toLowerCase() || "pdf",
          submissionFileSize: file.size,
        });
      } catch {
        // Non-blocking fallback when task isn't linked to a library asset
      }

      onSubmitTask?.(selectedTask, {
        status: nextSubmitStatus,
        attachmentUrls: [res.secure_url, ...existingUrls],
        submissions: [submissionRecord, ...existingSubmissions],
        submissionFileUrl: res.secure_url,
        submissionFileName: file.name,
        submissionFileType: file.type || file.name.split(".").pop()?.toLowerCase() || "pdf",
        submissionFileSize: file.size,
        ...(needsInput ? {} : { responseValue: file.name }),
      });
    } catch (err) {
      toast.error(`Upload failed: ${err.message || "Unable to upload file"}`);
    } finally {
      setUploadingFile(false);
    }
  };

  return (
    <div className="space-y-4 pt-4 border-t border-slate-100">
      {needsCheckbox && (
        <label className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/70 hover:bg-slate-100/70 transition-colors cursor-pointer">
          <Checkbox
            checked={isTaskCompleted}
            onCheckedChange={(checked) => {
              onSubmitTask?.(selectedTask, {
                status: Boolean(checked) ? nextSubmitStatus : TASK_STATUSES.TODO,
              });
            }}
            className="mt-0.5"
          />
          <div className="space-y-0.5 min-w-0">
            <span className="text-xs font-semibold text-slate-900 block">
              {inputLabel}
            </span>
            <span className="text-[11px] text-slate-500 block">
              {isTaskCompleted
                ? "Acknowledged"
                : "Check to confirm and mark this task complete"}
            </span>
          </div>
        </label>
      )}

      {needsUpload && (
        <div className="space-y-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
            {uploadedFilesCount > 0 ? `${inputLabel} — Upload Another File` : inputLabel}
          </span>
          <label className="flex flex-col items-center justify-center gap-2 p-5 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 hover:bg-slate-100/70 hover:border-slate-400 transition-colors cursor-pointer text-center">
            {uploadingFile ? (
              <>
                <Loader2 className="w-5 h-5 text-slate-600 animate-spin" />
                <span className="text-xs font-medium text-slate-600">Uploading file...</span>
              </>
            ) : (
              <>
                <UploadCloud className="w-5 h-5 text-slate-500" />
                <span className="text-xs font-semibold text-slate-800">
                  Click to upload document
                </span>
                <span className="text-[11px] text-slate-400">
                  PDF, PNG, JPG, or DOCX up to 10MB
                </span>
              </>
            )}
            <input
              type="file"
              className="hidden"
              disabled={uploadingFile}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelected(file);
                e.target.value = "";
              }}
            />
          </label>
        </div>
      )}

      {needsInput && (
        <form onSubmit={handleResponseSubmit} className="space-y-2">
          <label
            htmlFor="onboarding-task-response"
            className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block"
          >
            {inputLabel}
          </label>
          {inputSubType === SINGLE_INPUT_SUBTYPES.SHORT_ANSWER ? (
            <div className="space-y-2">
              <Textarea
                id="onboarding-task-response"
                rows={3}
                value={responseInput}
                onChange={(e) => setResponseInput(e.target.value)}
                placeholder={inputPlaceholder}
                className="text-sm bg-white"
              />
              <Button
                type="submit"
                size="sm"
                disabled={!responseInput.trim()}
                className="h-9 px-4 text-xs bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
              >
                <Check className="w-3.5 h-3.5 mr-1.5" />
                Submit Response
              </Button>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row gap-2">
              <Input
                id="onboarding-task-response"
                type={
                  inputSubType === SINGLE_INPUT_SUBTYPES.NUMBER
                    ? "number"
                    : inputSubType === SINGLE_INPUT_SUBTYPES.DATE
                    ? "date"
                    : "text"
                }
                value={responseInput}
                onChange={(e) => setResponseInput(e.target.value)}
                placeholder={inputPlaceholder}
                className="h-9 text-xs bg-white"
              />
              <Button
                type="submit"
                size="sm"
                disabled={!responseInput.trim()}
                className="h-9 px-4 text-xs bg-slate-900 hover:bg-slate-800 text-white shrink-0 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5 mr-1.5" />
                Submit
              </Button>
            </div>
          )}
        </form>
      )}

      {needsMultiSelect && (
        <div className="space-y-2.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
            {inputLabel}
          </span>
          <div className="flex flex-wrap gap-2">
            {multiSelectOptions.map((option) => {
              const active = selectedOptions.includes(option);
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => handleOptionToggle(option)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
          <Button
            type="button"
            size="sm"
            disabled={selectedOptions.length === 0}
            onClick={handleMultiSelectSubmit}
            className="h-8 px-3.5 text-xs bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
          >
            Save Selection
          </Button>
        </div>
      )}
    </div>
  );
}
