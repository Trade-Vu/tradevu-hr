import React, { useEffect, useId, useMemo, useState } from 'react';
import { FileText, Image as ImageIcon, Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DEFAULT_DOCUMENT_ACCEPT, formatFileSize } from './documentFileUtils';

export default function FileUploadDropzone({
  file,
  onSelectFile,
  onClearFile,
  accept = DEFAULT_DOCUMENT_ACCEPT,
  helperText = 'PNG, JPG, WEBP, PDF, DOC or DOCX',
  disabled = false,
}) {
  const inputId = useId();
  const [isDragging, setIsDragging] = useState(false);

  const previewUrl = useMemo(() => {
    if (!file || !file.type?.startsWith('image/')) return null;
    return URL.createObjectURL(file);
  }, [file]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFile = (nextFile) => {
    if (!nextFile || disabled) return;
    onSelectFile?.(nextFile);
  };

  return (
    <>
      <input
        id={inputId}
        type="file"
        accept={accept}
        disabled={disabled}
        className="hidden"
        onChange={(event) => {
          handleFile(event.target.files?.[0]);
          event.target.value = '';
        }}
      />

      {file ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2.5">
          {previewUrl && (
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg border border-slate-200/80 bg-white">
              <img
                src={previewUrl}
                alt="Selected file preview"
                className="w-full h-full object-contain"
              />
            </div>
          )}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {previewUrl ? (
                <ImageIcon className="w-4 h-4 text-slate-500 shrink-0" />
              ) : (
                <FileText className="w-4 h-4 text-slate-500 shrink-0" />
              )}
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-900 truncate">{file.name}</p>
                {file.size ? (
                  <p className="text-[11px] text-slate-400">{formatFileSize(file.size)}</p>
                ) : null}
              </div>
            </div>
            {onClearFile && (
              <Button
                type="button"
                size="icon"
                variant="ghost"
                disabled={disabled}
                className="h-7 w-7 text-slate-400 hover:text-slate-700 shrink-0 cursor-pointer"
                onClick={onClearFile}
                title="Remove file"
              >
                <X className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={disabled ? -1 : 0}
          onClick={() => !disabled && document.getElementById(inputId)?.click()}
          onKeyDown={(e) => {
            if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              document.getElementById(inputId)?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          className={`flex flex-col items-center justify-center rounded-xl border border-dashed px-4 py-7 text-center transition-colors ${
            disabled
              ? 'opacity-60 cursor-not-allowed border-slate-200 bg-slate-50'
              : isDragging
                ? 'cursor-pointer border-slate-900 bg-slate-100/70'
                : 'cursor-pointer border-slate-300 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-400'
          }`}
        >
          <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-500 mb-2">
            <Upload className="w-4 h-4" />
          </div>
          <p className="text-xs font-medium text-slate-800">
            Click to upload or drag and drop
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">{helperText}</p>
        </div>
      )}
    </>
  );
}
