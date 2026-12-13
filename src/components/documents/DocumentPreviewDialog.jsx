import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  getDocumentCategory,
  getDocumentFileName,
  getDocumentTitle,
  getDocumentUrl,
  getDocumentVersion,
  isImageDocument,
  isPdfDocument,
} from './documentFileUtils';

/**
 * Reusable in-app document & image preview dialog.
 * Supports either gallery mode (`documents` + `activeIndex` + `onNavigate`)
 * or single-document mode (`document` + `open`).
 */
export default function DocumentPreviewDialog({
  documents = [],
  activeIndex = null,
  document: singleDocument = null,
  open,
  onClose,
  onOpenChange,
  onNavigate,
}) {
  const isGalleryMode = Array.isArray(documents) && documents.length > 0 && activeIndex !== null;
  const isOpen =
    open !== undefined
      ? Boolean(open)
      : isGalleryMode
        ? activeIndex >= 0 && activeIndex < documents.length
        : Boolean(singleDocument);

  const doc = isGalleryMode ? documents[activeIndex] : singleDocument;
  const url = getDocumentUrl(doc);
  const title = getDocumentTitle(doc);
  const fileName = getDocumentFileName(doc);
  const category = getDocumentCategory(doc);
  const version = getDocumentVersion(doc);
  const isImage = Boolean(url) && isImageDocument(doc);
  const isPdf = Boolean(url) && isPdfDocument(doc);

  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    setZoom(1);
    setRotation(0);
  }, [activeIndex, url]);

  useEffect(() => {
    if (!isOpen || !isGalleryMode || !onNavigate) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowLeft' && activeIndex > 0) {
        onNavigate(activeIndex - 1);
      } else if (e.key === 'ArrowRight' && activeIndex < documents.length - 1) {
        onNavigate(activeIndex + 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isGalleryMode, activeIndex, documents.length, onNavigate]);

  const subtitleParts = [
    category || null,
    fileName && fileName !== title ? fileName : null,
    isGalleryMode && documents.length > 1 ? `${activeIndex + 1} of ${documents.length}` : null,
  ].filter(Boolean);

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(nextOpen) => {
        onOpenChange?.(nextOpen);
        if (!nextOpen) onClose?.();
      }}
    >
      <DialogContent className="max-w-4xl w-[95vw] h-[88vh] p-0 gap-0 overflow-hidden flex flex-col bg-white rounded-2xl border-slate-200">
        <DialogHeader className="px-5 py-3.5 pr-12 border-b border-slate-100 flex flex-row items-center justify-between gap-4 space-y-0 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <DialogTitle className="text-sm sm:text-base font-semibold text-slate-900 font-heading truncate">
                {title}
              </DialogTitle>
              {version !== null && version !== undefined && (
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 shrink-0">
                  v{version}
                </span>
              )}
            </div>
            <DialogDescription className="text-xs text-slate-500 truncate mt-0.5">
              {subtitleParts.length > 0 ? subtitleParts.join(' · ') : 'Document preview'}
            </DialogDescription>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isImage && (
              <>
                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
                  disabled={zoom <= 0.5}
                  className="h-8 w-8 rounded-lg border-slate-200 cursor-pointer"
                  title="Zoom out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </Button>
                <button
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setRotation(0);
                  }}
                  className="px-2 h-8 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 tabular-nums cursor-pointer"
                  title="Reset zoom & rotation"
                >
                  {Math.round(zoom * 100)}%
                </button>
                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  onClick={() => setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
                  disabled={zoom >= 3}
                  className="h-8 w-8 rounded-lg border-slate-200 cursor-pointer"
                  title="Zoom in"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  onClick={() => setRotation((r) => (r + 90) % 360)}
                  className="h-8 w-8 rounded-lg border-slate-200 cursor-pointer"
                  title="Rotate 90°"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </Button>
                <div className="w-px h-5 bg-slate-200 mx-1 hidden sm:block" />
              </>
            )}

            {url && (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 px-2.5 text-xs rounded-lg border-slate-200 gap-1.5"
                  asChild
                >
                  <a href={url} download title="Download file">
                    <Download className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Download</span>
                  </a>
                </Button>
                <Button
                  size="icon"
                  variant="outline"
                  className="h-8 w-8 rounded-lg border-slate-200"
                  asChild
                >
                  <a href={url} target="_blank" rel="noopener noreferrer" title="Open in new tab">
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </Button>
              </>
            )}
          </div>
        </DialogHeader>

        <div className="relative flex-1 overflow-auto bg-slate-50/90 flex items-center justify-center p-4 sm:p-6">
          {isGalleryMode && onNavigate && activeIndex > 0 && (
            <Button
              type="button"
              size="icon"
              variant="outline"
              onClick={() => onNavigate(activeIndex - 1)}
              className="absolute left-3 top-1/2 -translate-y-1/2 z-10 h-9 w-9 rounded-full bg-white/95 border-slate-200 shadow-sm hover:bg-white cursor-pointer"
              title="Previous document"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
          )}

          {isGalleryMode && onNavigate && activeIndex < documents.length - 1 && (
            <Button
              type="button"
              size="icon"
              variant="outline"
              onClick={() => onNavigate(activeIndex + 1)}
              className="absolute right-3 top-1/2 -translate-y-1/2 z-10 h-9 w-9 rounded-full bg-white/95 border-slate-200 shadow-sm hover:bg-white cursor-pointer"
              title="Next document"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          )}

          {isImage ? (
            <div className="flex items-center justify-center min-h-full min-w-full">
              <img
                src={url}
                alt={title}
                style={{
                  transform: `scale(${zoom}) rotate(${rotation}deg)`,
                  transition: 'transform 160ms ease',
                }}
                className="max-h-[70vh] max-w-full object-contain rounded-lg shadow-sm bg-white border border-slate-200/80"
              />
            </div>
          ) : isPdf ? (
            <iframe
              src={url}
              title={title}
              className="w-full h-full rounded-xl border border-slate-200 bg-white"
            />
          ) : (
            <div className="flex flex-col items-center text-center max-w-sm p-8 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
              <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 mb-3">
                <FileText className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-slate-900">{fileName}</p>
              <p className="text-xs text-slate-500 mt-1">
                Inline preview isn&apos;t available for this file format. Download or open it in a new tab to view.
              </p>
              {url && (
                <div className="flex items-center gap-2 mt-4">
                  <Button
                    size="sm"
                    className="h-8 px-3 text-xs rounded-lg bg-slate-900 hover:bg-slate-800 text-white"
                    asChild
                  >
                    <a href={url} download>
                      <Download className="w-3.5 h-3.5 mr-1.5" />
                      Download
                    </a>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 px-3 text-xs rounded-lg border-slate-200"
                    asChild
                  >
                    <a href={url} target="_blank" rel="noopener noreferrer">
                      Open
                    </a>
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
