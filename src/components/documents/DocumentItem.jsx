import React from 'react';
import { Download, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import DocumentThumbnail from './DocumentThumbnail';
import {
  getDocumentCategory,
  getDocumentFileName,
  getDocumentTitle,
  getDocumentUrl,
  getDocumentVersion,
} from './documentFileUtils';

/**
 * Reusable list or grid item for an uploaded document.
 * Works across Employee Self-Service, Company Library, and Employee Detail views.
 */
export default function DocumentItem({
  doc,
  view = 'list',
  badge = null,
  extraActions = null,
  onPreview,
}) {
  const url = getDocumentUrl(doc);
  const title = getDocumentTitle(doc);
  const fileName = getDocumentFileName(doc);
  const category = getDocumentCategory(doc);
  const version = getDocumentVersion(doc);
  const metaText = [category || 'General', fileName && fileName !== title ? fileName : null]
    .filter(Boolean)
    .join(' · ');

  if (view === 'grid') {
    return (
      <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-white transition-shadow hover:shadow-sm">
        <DocumentThumbnail doc={doc} size="lg" onClick={url && onPreview ? onPreview : undefined} />
        <div className="p-3.5 flex flex-col flex-1 justify-between gap-3">
          <div>
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-medium text-slate-900 truncate">{title}</p>
              {version !== null && version !== undefined && (
                <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 shrink-0">
                  v{version}
                </span>
              )}
            </div>
            {metaText && <p className="text-xs text-slate-500 truncate mt-0.5">{metaText}</p>}
          </div>

          <div className="flex items-center justify-between pt-2.5 border-t border-slate-100 gap-2">
            <div>{badge}</div>
            <div className="flex items-center gap-1">
              {url && (
                <>
                  {onPreview && (
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 rounded-md text-slate-500 hover:text-slate-900 cursor-pointer"
                      onClick={onPreview}
                      title="Preview"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </Button>
                  )}
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7 rounded-md text-slate-500 hover:text-slate-900"
                    asChild
                  >
                    <a href={url} download title="Download">
                      <Download className="w-3.5 h-3.5" />
                    </a>
                  </Button>
                </>
              )}
              {extraActions}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={() => url && onPreview?.()}
      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 transition-colors ${
        url && onPreview ? 'cursor-pointer hover:bg-slate-50/70' : ''
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <DocumentThumbnail
          doc={doc}
          size="sm"
          onClick={
            url && onPreview
              ? (e) => {
                  e.stopPropagation();
                  onPreview();
                }
              : undefined
          }
        />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-medium text-slate-900 truncate">{title}</p>
            {version !== null && version !== undefined && (
              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 shrink-0">
                v{version}
              </span>
            )}
          </div>
          {metaText && <p className="text-xs text-slate-500 truncate mt-0.5">{metaText}</p>}
        </div>
      </div>

      <div
        className="flex items-center gap-2 self-end sm:self-auto shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        {badge}
        {url && (
          <>
            {onPreview && (
              <Button
                type="button"
                size="icon"
                variant="outline"
                className="h-8 w-8 rounded-lg border-slate-200 text-slate-600 hover:text-slate-900 cursor-pointer"
                onClick={onPreview}
                title="Preview"
              >
                <Eye className="w-3.5 h-3.5" />
              </Button>
            )}
            <Button
              size="icon"
              variant="outline"
              className="h-8 w-8 rounded-lg border-slate-200 text-slate-600 hover:text-slate-900"
              asChild
            >
              <a href={url} download title="Download">
                <Download className="w-3.5 h-3.5" />
              </a>
            </Button>
          </>
        )}
        {extraActions}
      </div>
    </div>
  );
}
