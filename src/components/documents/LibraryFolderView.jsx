import React, { useState } from 'react';
import {
  ArrowLeft,
  Download,
  Eye,
  FileText,
  LayoutGrid,
  List,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { formatBytes, getFileTypeBadge } from '@/lib/fileFormatUtils';
import {
  DocumentPreviewDialog,
  DocumentThumbnail,
} from '@/components/documents';

const FILTER_OPTIONS = [
  { key: 'ALL', label: 'All' },
  { key: 'IMAGE', label: 'Images' },
  { key: 'PDF', label: 'PDFs' },
  { key: 'SPREADSHEET', label: 'Spreadsheets' },
  { key: 'DOC', label: 'Word / Docs' },
];

export default function LibraryFolderView({
  folder,
  displayedAssets = [],
  filterType,
  onFilterChange,
  viewMode,
  onViewModeChange,
  onBack,
  getUploaderDisplayName,
  showDescription = true,
  titleBadge = null,
  headerActions = null,
  subHeader = null,
  sectionTitle = 'Available Resources',
  renderExtraActions = null,
  emptyAction = null,
}) {
  const [previewIndex, setPreviewIndex] = useState(null);
  const totalInFolder = folder?.assets?.length || 0;

  return (
    <div className="space-y-6">
      {/* Clean Standalone Folder Header */}
      <header className="flex flex-col gap-4 border-b border-slate-200/80 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={onBack}
            className="h-9 w-9 rounded-lg border-slate-200 text-slate-600 hover:text-slate-900 shrink-0 cursor-pointer"
            title="Back to Library"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="font-heading text-2xl font-bold tracking-tight text-slate-900 truncate">
                {folder.name}
              </h1>
              {titleBadge}
            </div>
            {showDescription && (
              <p className="mt-1 text-xs sm:text-sm text-slate-500 max-w-2xl">
                {folder.description || 'Browse, preview, and download documents in this folder.'}
              </p>
            )}
          </div>
        </div>
        {headerActions && <div className="flex items-center gap-2 shrink-0">{headerActions}</div>}
      </header>

      {subHeader}

      {/* Filter Segmented Bar + View Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 rounded-xl bg-slate-100/90 border border-slate-200/70 overflow-x-auto max-w-full gap-0.5">
          {FILTER_OPTIONS.map((opt) => {
            const active = filterType === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => onFilterChange(opt.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.key === 'ALL' ? `All (${totalInFolder})` : opt.label}
              </button>
            );
          })}
        </div>

        {displayedAssets.length > 0 && (
          <ToggleGroup
            type="single"
            value={viewMode}
            onValueChange={(val) => val && onViewModeChange(val)}
            aria-label="Choose resources view"
            className="bg-slate-100/90 p-0.5 rounded-lg border border-slate-200/70 self-start sm:self-auto shrink-0"
          >
            <ToggleGroupItem
              value="list"
              aria-label="List view"
              title="List view"
              className="h-7 w-7 p-0 rounded-md cursor-pointer"
            >
              <List className="w-3.5 h-3.5" />
            </ToggleGroupItem>
            <ToggleGroupItem
              value="grid"
              aria-label="Grid view"
              title="Grid view"
              className="h-7 w-7 p-0 rounded-md cursor-pointer"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </ToggleGroupItem>
          </ToggleGroup>
        )}
      </div>

      {/* Resources Surface */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
            <FileText className="w-3.5 h-3.5 text-slate-400" />
            <span>{sectionTitle} ({displayedAssets.length})</span>
          </h2>
        </div>

        <div className="p-4 sm:p-5">
          {displayedAssets.length === 0 ? (
            <div className="py-12 border border-dashed border-slate-200 rounded-xl text-center space-y-3 bg-slate-50/40">
              <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 mx-auto">
                <FileText className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-900">No documents in this view</p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  {filterType !== 'ALL'
                    ? `No ${filterType.toLowerCase()} files found in this folder.`
                    : 'This folder does not contain any resources yet.'}
                </p>
              </div>
              {filterType === 'ALL' && emptyAction}
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayedAssets.map((asset, idx) => {
                const badge = getFileTypeBadge(asset.fileType);
                return (
                  <div
                    key={asset.id || idx}
                    className="flex flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-white transition-shadow hover:shadow-sm"
                  >
                    <DocumentThumbnail
                      doc={asset}
                      size="lg"
                      onClick={() => asset.fileUrl && setPreviewIndex(idx)}
                    />
                    <div className="p-3.5 flex flex-col flex-1 justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-medium text-slate-900 truncate">
                            {asset.name}
                          </p>
                          <Badge
                            variant="outline"
                            className={`text-[10px] font-medium shrink-0 ${badge.bg} ${badge.text} ${badge.border}`}
                          >
                            {badge.label}
                          </Badge>
                        </div>
                        {asset.description && (
                          <p className="text-xs text-slate-500 line-clamp-2">
                            {asset.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-2.5 border-t border-slate-100 gap-2">
                        <span className="text-[11px] text-slate-400 truncate">
                          {asset.fileSize ? `${formatBytes(asset.fileSize)} · ` : ''}
                          {new Date(asset.createdAt).toLocaleDateString()}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          {asset.fileUrl && (
                            <>
                              <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                className="h-7 w-7 rounded-md text-slate-500 hover:text-slate-900 cursor-pointer"
                                onClick={() => setPreviewIndex(idx)}
                                title="Preview"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                className="h-7 w-7 rounded-md text-slate-500 hover:text-slate-900"
                                asChild
                              >
                                <a href={asset.fileUrl} download title="Download">
                                  <Download className="w-3.5 h-3.5" />
                                </a>
                              </Button>
                            </>
                          )}
                          {renderExtraActions?.(asset)}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200/80 overflow-hidden bg-white">
              {displayedAssets.map((asset, idx) => {
                const badge = getFileTypeBadge(asset.fileType);
                return (
                  <div
                    key={asset.id || idx}
                    onClick={() => asset.fileUrl && setPreviewIndex(idx)}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 transition-colors ${
                      asset.fileUrl ? 'cursor-pointer hover:bg-slate-50/70' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <DocumentThumbnail
                        doc={asset}
                        size="sm"
                        onClick={
                          asset.fileUrl
                            ? (e) => {
                                e.stopPropagation();
                                setPreviewIndex(idx);
                              }
                            : undefined
                        }
                      />

                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-slate-900 truncate">
                            {asset.name}
                          </span>
                          <Badge
                            variant="outline"
                            className={`text-[10px] font-medium shrink-0 ${badge.bg} ${badge.text} ${badge.border}`}
                          >
                            {badge.label}
                          </Badge>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
                          {asset.fileSize && <span>{formatBytes(asset.fileSize)}</span>}
                          {asset.fileSize && <span>·</span>}
                          <span>Updated {new Date(asset.createdAt).toLocaleDateString()}</span>
                          <span>·</span>
                          <span>by {getUploaderDisplayName(asset)}</span>
                        </div>

                        {asset.description && (
                          <p className="text-xs text-slate-500 truncate max-w-xl">
                            {asset.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div
                      className="flex items-center gap-2 self-end sm:self-auto shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {asset.fileUrl && (
                        <>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setPreviewIndex(idx)}
                            className="h-8 px-3 rounded-lg border-slate-200 text-slate-700 hover:bg-slate-50 gap-1.5 text-xs font-medium cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5 text-slate-500" />
                            <span>Preview</span>
                          </Button>
                          <Button
                            size="sm"
                            className="h-8 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white gap-1.5 text-xs font-medium"
                            asChild
                          >
                            <a href={asset.fileUrl} download>
                              <Download className="w-3.5 h-3.5" />
                              <span>Download</span>
                            </a>
                          </Button>
                        </>
                      )}
                      {renderExtraActions?.(asset)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <DocumentPreviewDialog
        documents={displayedAssets}
        activeIndex={previewIndex}
        onClose={() => setPreviewIndex(null)}
        onNavigate={setPreviewIndex}
      />
    </div>
  );
}
