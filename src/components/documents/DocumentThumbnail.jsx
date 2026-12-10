import React, { useEffect, useState } from 'react';
import { Eye, FileText } from 'lucide-react';
import {
  getDocumentTitle,
  getDocumentUrl,
  getFileExtension,
  isImageDocument,
} from './documentFileUtils';

export default function DocumentThumbnail({ doc, size = 'sm', onClick, className = '' }) {
  const url = getDocumentUrl(doc);
  const title = getDocumentTitle(doc);
  const isImage = Boolean(url) && isImageDocument(doc);
  const ext = getFileExtension(doc);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [url]);

  if (size === 'lg') {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={!url || !onClick}
        className={`group relative aspect-[16/10] w-full overflow-hidden bg-slate-100/80 border-b border-slate-100 flex items-center justify-center cursor-pointer disabled:cursor-default focus:outline-none ${className}`}
      >
        {isImage && !imgError ? (
          <img
            src={url}
            alt={title}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex flex-col items-center gap-1.5 text-slate-400">
            <FileText className="w-8 h-8 stroke-[1.5]" />
            <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded bg-white border border-slate-200/80 text-slate-500">
              {ext}
            </span>
          </div>
        )}
        {url && onClick && (
          <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/25 transition-colors flex items-center justify-center">
            <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/95 text-slate-900 text-xs font-medium shadow-sm">
              <Eye className="w-3.5 h-3.5" />
              Preview
            </span>
          </div>
        )}
      </button>
    );
  }

  const dims = size === 'md' ? 'w-14 h-14' : 'w-11 h-11';

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!url || !onClick}
      className={`group relative ${dims} rounded-lg overflow-hidden border border-slate-200/80 bg-slate-100/80 flex items-center justify-center shrink-0 cursor-pointer disabled:cursor-default focus:outline-none ${className}`}
      title={url && onClick ? 'Preview document' : undefined}
    >
      {isImage && !imgError ? (
        <>
          <img
            src={url}
            alt={title}
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
          />
          {onClick && (
            <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/35 transition-colors flex items-center justify-center">
              <Eye className="w-3.5 h-3.5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          )}
        </>
      ) : (
        <div className="flex flex-col items-center justify-center text-slate-500">
          <FileText className="w-4 h-4" />
          <span className="text-[8px] font-semibold leading-none mt-0.5 text-slate-400">
            {ext}
          </span>
        </div>
      )}
    </button>
  );
}
