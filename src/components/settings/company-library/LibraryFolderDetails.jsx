import React from 'react';
import {
  Folder,
  FileText,
  UploadCloud,
  Lock,
  MoreVertical,
  Edit2,
  Trash2,
  Download,
  ExternalLink,
  ArrowLeft,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { formatBytes, getFileTypeBadge } from '@/lib/fileFormatUtils';
import { getColorConfig, getUploaderDisplayName } from './libraryConstants';

export default function LibraryFolderDetails({
  folder,
  onBack,
  onEditFolder,
  onFileSelect,
  onRenameAsset,
  onDeleteAsset,
}) {
  const color = getColorConfig(folder.color);
  const assets = folder.assets || [];

  return (
    <div className="space-y-5">
      {/* Folder Details Banner */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-5 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={onBack}
              className="h-10 px-2.5 border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg cursor-pointer shrink-0 mt-0.5"
              title="Back to folders"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div className={`w-10 h-10 rounded-lg ${color.bg} border ${color.border} flex items-center justify-center ${color.text} shrink-0 mt-0.5`}>
              <Folder className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 font-heading">{folder.name}</h2>
                {folder.isPublic ? (
                  <Badge variant="outline" className="text-[10px] bg-emerald-50 text-emerald-700 border-emerald-200 font-medium">
                    Public to All
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-[10px] bg-indigo-50 text-indigo-700 border-indigo-200 font-medium">
                    Attribute Restricted
                  </Badge>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {folder.description || 'No folder description.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => onEditFolder(folder, e)}
              className="text-xs h-8 border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer"
            >
              <Edit2 className="w-3.5 h-3.5 mr-1 text-slate-500" />
              Edit Folder Rules
            </Button>

            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer shadow-2xs transition-colors">
              <UploadCloud className="w-3.5 h-3.5 text-white" />
              <span>Upload Document</span>
              <input type="file" className="hidden" onChange={onFileSelect} />
            </label>
          </div>
        </div>

        {/* Permissions Summary Bar */}
        <div className="p-3 bg-slate-50/80 rounded-lg border border-slate-200/80 text-xs flex flex-wrap items-center gap-3">
          <span className="font-semibold text-slate-700 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-indigo-600" />
            <span>Audience Rules:</span>
          </span>

          {folder.isPublic ? (
            <span className="text-slate-600">All employees in the company have access.</span>
          ) : (
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              {folder.allowedClasses?.length > 0 && (
                <span className="text-slate-600">
                  <strong>Classes:</strong> {folder.allowedClasses.join(', ')}
                </span>
              )}
              {folder.allowedEmploymentTypes?.length > 0 && (
                <span className="text-slate-600">
                  • <strong>Types:</strong> {folder.allowedEmploymentTypes.join(', ')}
                </span>
              )}
              {folder.allowedDepartmentIds?.length > 0 && (
                <span className="text-slate-600">
                  • <strong>Departments:</strong> {folder.allowedDepartmentIds.length} targeted
                </span>
              )}
              {folder.allowedUserIds?.length > 0 && (
                <span className="text-slate-600">
                  • <strong>Specific Users:</strong> {folder.allowedUserIds.length} targeted
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Documents in Folder */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-5 shadow-2xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <FileText className="w-4 h-4 text-indigo-600" />
            <span>Documents & Files ({assets.length})</span>
          </h3>
        </div>

        {assets.length === 0 ? (
          <div className="p-10 border border-dashed border-slate-200 rounded-xl text-center space-y-3 bg-slate-50/50">
            <UploadCloud className="w-10 h-10 text-slate-300 mx-auto" />
            <div className="space-y-1">
              <h4 className="text-xs font-semibold text-slate-800">Folder is Empty</h4>
              <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                Upload templates, PDFs, guides, or forms into this folder to share with employees.
              </p>
            </div>
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer shadow-2xs transition-colors">
              <UploadCloud className="w-3.5 h-3.5 text-white" />
              <span>Select File to Upload</span>
              <input type="file" className="hidden" onChange={onFileSelect} />
            </label>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {assets.map((asset) => {
              const badge = getFileTypeBadge(asset.fileType);
              return (
                <div
                  key={asset.id}
                  className="py-3 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/80 -mx-2 px-3 rounded-lg transition-colors"
                >
                  <div className="flex items-start gap-3 truncate">
                    <div className={`w-9 h-9 rounded-lg ${badge.bg} border ${badge.border} flex items-center justify-center shrink-0 mt-0.5`}>
                      <FileText className={`w-4 h-4 ${badge.text}`} />
                    </div>
                    <div className="truncate space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
                          {asset.name}
                        </span>
                        <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full border ${badge.bg} ${badge.text} ${badge.border}`}>
                          {badge.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-slate-500">
                        {asset.fileSize && <span>{formatBytes(asset.fileSize)}</span>}
                        <span>•</span>
                        <span>Uploaded {new Date(asset.createdAt).toLocaleDateString()}</span>
                        <span>•</span>
                        <span>by {getUploaderDisplayName(asset)}</span>
                      </div>
                      {asset.description && (
                        <p className="text-[11px] text-slate-500 truncate max-w-md">{asset.description}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 self-end sm:self-auto shrink-0">
                    <a
                      href={asset.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      download
                      className="h-8 px-2.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 inline-flex items-center gap-1 text-xs font-medium cursor-pointer shadow-2xs"
                    >
                      <Download className="w-3.5 h-3.5 text-slate-500" />
                      <span>Download</span>
                    </a>
                    <a
                      href={asset.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="h-8 w-8 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 inline-flex items-center justify-center cursor-pointer shadow-2xs"
                      title="Open preview in new tab"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                    </a>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer">
                          <MoreVertical className="w-3.5 h-3.5" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="text-xs">
                        <DropdownMenuItem onClick={() => onRenameAsset(asset)} className="gap-2 cursor-pointer">
                          <Edit2 className="w-3.5 h-3.5 text-slate-500" /> Rename Document
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => onDeleteAsset({ type: 'asset', id: asset.id, name: asset.name })}
                          className="gap-2 text-rose-600 focus:text-rose-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete File
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
