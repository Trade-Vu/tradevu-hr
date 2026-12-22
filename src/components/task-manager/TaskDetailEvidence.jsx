import React, { useMemo, useState } from "react";
import { CheckCircle2, Eye, FileText } from "lucide-react";
import DocumentPreviewDialog from "@/components/documents/DocumentPreviewDialog";

export function collectTaskSubmissions(task) {
  const seen = new Set();
  const list = [];

  const pushFile = (item) => {
    if (!item?.fileUrl) return;
    if (seen.has(item.fileUrl)) return;
    seen.add(item.fileUrl);
    list.push(item);
  };

  if (Array.isArray(task?.submissions)) {
    task.submissions.forEach((sub, idx) =>
      pushFile({
        fileName: sub.fileName || `Document #${idx + 1}`,
        fileUrl: sub.fileUrl,
        fileType: sub.fileType || sub.mimeType || undefined,
        uploadedBy: sub.uploadedBy || task.employeeName || task.assigned_to || "Employee",
        uploadedAt: sub.uploadedAt || task.submittedAt || null,
      })
    );
  }

  if (task?.submissionFileUrl) {
    pushFile({
      fileName: task.submissionFileName || "Submitted Document",
      fileUrl: task.submissionFileUrl,
      fileType: task.submissionFileType || task.submissionMimeType || undefined,
      uploadedBy: task.employeeName || task.assigned_to || "Employee",
      uploadedAt: task.submittedAt || null,
    });
  }

  if (Array.isArray(task?.attachmentUrls)) {
    task.attachmentUrls.forEach((url, idx) =>
      pushFile({
        fileName: `Document Submission #${idx + 1}`,
        fileUrl: url,
        uploadedBy: task.employeeName || task.assigned_to || "Employee",
        uploadedAt: task.submittedAt || null,
      })
    );
  }

  return list;
}

export default function TaskDetailEvidence({ selectedTask, uploadedFiles = [] }) {
  const [previewIndex, setPreviewIndex] = useState(null);

  const previewDocs = useMemo(
    () =>
      uploadedFiles.map((sub, idx) => ({
        fileUrl: sub.fileUrl,
        fileName: sub.fileName || `Attachment #${idx + 1}`,
        fileType: sub.fileType || sub.mimeType,
        title: sub.fileName || `Attachment #${idx + 1}`,
        category: "Task Submission",
      })),
    [uploadedFiles]
  );

  const responseMatchesUploadedFile =
    selectedTask.responseValue &&
    uploadedFiles.some((f) => String(f.fileName) === String(selectedTask.responseValue));

  const showTextResponse =
    selectedTask.responseValue !== undefined &&
    selectedTask.responseValue !== null &&
    String(selectedTask.responseValue).trim() !== "" &&
    !responseMatchesUploadedFile;

  const hasNotes = Boolean(selectedTask.submissionComments || selectedTask.notes);

  if (!showTextResponse && uploadedFiles.length === 0 && !hasNotes) {
    return null;
  }

  return (
    <div className="space-y-3 pt-4 border-t border-slate-100">
      <div className="flex items-center gap-1.5">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
        <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Submitted Evidence
        </h4>
      </div>

      {showTextResponse && (
        <div className="p-3 bg-emerald-50/60 border border-emerald-200/70 rounded-xl space-y-0.5">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700 block">
            Response
          </span>
          <p className="text-xs font-medium text-slate-900 whitespace-pre-wrap">
            {Array.isArray(selectedTask.responseValue)
              ? selectedTask.responseValue.join(", ")
              : String(selectedTask.responseValue)}
          </p>
        </div>
      )}

      {uploadedFiles.length > 0 && (
        <div className="space-y-1.5">
          {uploadedFiles.map((sub, i) => (
            <div
              key={sub.fileUrl || i}
              className="flex items-center justify-between gap-3 p-2.5 bg-slate-50 hover:bg-slate-100/80 border border-slate-200/80 rounded-xl text-xs transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                <div className="min-w-0">
                  <p className="font-semibold text-slate-800 truncate">{sub.fileName}</p>
                  <p className="text-[10px] text-slate-400">
                    {sub.uploadedBy}
                    {sub.uploadedAt ? ` · ${new Date(sub.uploadedAt).toLocaleDateString()}` : ""}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewIndex(i)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-slate-200 font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 shrink-0 cursor-pointer transition-colors"
              >
                <Eye className="w-3 h-3" />
                <span>Preview</span>
              </button>
            </div>
          ))}
        </div>
      )}

      <DocumentPreviewDialog
        documents={previewDocs}
        activeIndex={previewIndex}
        onClose={() => setPreviewIndex(null)}
        onNavigate={setPreviewIndex}
      />

      {hasNotes && (
        <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block mb-0.5">
            Notes
          </span>
          <p className="text-xs text-slate-700">
            {selectedTask.submissionComments || selectedTask.notes}
          </p>
        </div>
      )}
    </div>
  );
}
