import React from 'react';
import {
  Folder,
  FolderPlus,
  UploadCloud,
  Search,
  Lock,
  Globe,
  Edit2,
  Trash2,
  Download,
  Eye,
  ChevronRight,
  LayoutGrid,
  List,
  X,
  MoreVertical,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { DocumentThumbnail } from '@/components/documents';
import { formatBytes, getFileTypeBadge } from '@/lib/fileFormatUtils';
import { getColorConfig } from './libraryConstants';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

export default function LibraryRootView({
  folders = [],
  rootAssets = [],
  loadingFolders,
  search,
  setSearch,
  viewMode,
  onViewModeChange,
  onOpenCreateFolder,
  onEditFolder,
  onSelectFolder,
  onDeleteTarget,
  onOpenUploadModal,
  onPreviewAsset,
}) {
  return (
    <>
      <div className="pb-4 space-y-4 border-b border-slate-200">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
             Library
            </h2>
            <p className="max-w-3xl mt-1 text-sm text-slate-500">
              Organize company documents, onboarding forms, and employee resources into secure folders.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onOpenUploadModal}
              className="h-9 px-3.5 rounded-lg border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer shadow-2xs gap-1.5"
            >
              <UploadCloud className="w-4 h-4 text-slate-600" />
              <span>Upload File</span>
            </Button>

            <Button
              size="sm"
              onClick={onOpenCreateFolder}
              className="h-9 gap-1.5"
            >
              <FolderPlus className="w-4 h-4" />
              New Folder
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 min-w-0">
            <Search
              className="absolute w-4 h-4 -translate-y-1/2 pointer-events-none left-3 top-1/2 text-slate-400"
              aria-hidden="true"
            />
            <Input
              type="search"
              name="library-search"
              aria-label="Search folders and documents"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search folders and documents…"
              className="h-10 pr-10 text-sm bg-white rounded-lg border-slate-200 pl-9 placeholder:text-slate-400 focus-visible:ring-blue-500"
            />
            {search && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Clear search"
                onClick={() => setSearch('')}
                className="absolute w-8 h-8 -translate-y-1/2 right-1 top-1/2 text-slate-500 hover:text-slate-900"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </Button>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <span className="text-xs text-slate-500 whitespace-nowrap">
              <span className="font-semibold tabular-nums text-slate-700">{folders.length}</span>{' '}
              {folders.length === 1 ? 'folder' : 'folders'}
              {rootAssets.length > 0 && (
                <>
                  {' '}·{' '}
                  <span className="font-semibold tabular-nums text-slate-700">{rootAssets.length}</span>{' '}
                  {rootAssets.length === 1 ? 'file' : 'files'}
                </>
              )}
            </span>

            <div
              role="group"
              aria-label="Library view"
              className="inline-flex items-center gap-1 p-1 border rounded-lg shrink-0 border-slate-200 bg-slate-50"
            >
              <Button
                type="button"
                size="sm"
                variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                aria-label="Grid view"
                aria-pressed={viewMode === 'grid'}
                onClick={() => onViewModeChange('grid')}
                className={`h-8 gap-1.5 px-2.5 text-xs ${
                  viewMode === 'grid'
                    ? 'bg-blue-50 text-blue-800 shadow-2xs hover:bg-blue-100'
                    : 'text-slate-600 hover:bg-white hover:text-slate-900'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Grid</span>
              </Button>
              <Button
                type="button"
                size="sm"
                variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                aria-label="List view"
                aria-pressed={viewMode === 'list'}
                onClick={() => onViewModeChange('list')}
                className={`h-8 gap-1.5 px-2.5 text-xs ${
                  viewMode === 'list'
                    ? 'bg-blue-50 text-blue-800 shadow-2xs hover:bg-blue-100'
                    : 'text-slate-600 hover:bg-white hover:text-slate-900'
                }`}
              >
                <List className="h-3.5 w-3.5" aria-hidden="true" />
                <span>List</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      {loadingFolders ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="border h-44 rounded-xl bg-slate-100 animate-pulse border-slate-200" />
          ))}
        </div>
      ) : folders.length === 0 && rootAssets.length === 0 ? (
        <div className="p-12 space-y-4 text-center bg-white border border-dashed rounded-2xl border-slate-300">
          <div className="flex items-center justify-center mx-auto text-indigo-600 border border-indigo-100 w-14 h-14 rounded-2xl bg-indigo-50">
            <Folder className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-900 font-heading">No Document Folders Yet</h3>
            <p className="max-w-sm mx-auto text-xs text-slate-500">
              Create organized folders or upload files directly to share with employees.
            </p>
          </div>
          <Button
            size="sm"
            onClick={onOpenCreateFolder}
            className="text-xs h-9 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-lg shadow-2xs gap-1.5 cursor-pointer"
          >
            <FolderPlus className="w-4 h-4" />
            Create First Folder
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {folders.length > 0 && (
            viewMode === 'list' ? (
              <div className="overflow-hidden bg-white border border-slate-200/90 rounded-xl shadow-2xs">
                <div className="grid grid-cols-12 gap-3 px-4 py-2.5 bg-slate-50/80 border-b border-slate-100 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <div className="col-span-6">Name</div>
                  <div className="col-span-3">Access</div>
                  <div className="col-span-2">Items</div>
                  <div className="col-span-1 text-right">Actions</div>
                </div>
                <div className="divide-y divide-slate-100">
                  {folders.map((folder) => {
                    const color = getColorConfig(folder.color);
                    const assetCount = folder.assetCount ?? folder.assets?.length ?? 0;
                    return (
                      <div
                        key={folder.id}
                        onClick={() => onSelectFolder(folder)}
                        className="grid items-center grid-cols-12 gap-3 px-4 py-3 transition-colors cursor-pointer hover:bg-slate-50/80"
                      >
                        <div className="flex items-center min-w-0 col-span-6 gap-3">
                          <div className={`w-8 h-8 rounded-lg ${color.bg} border ${color.border} flex items-center justify-center ${color.text} shrink-0`}>
                            <Folder className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold truncate text-slate-900">{folder.name}</p>
                            {folder.description && (
                              <p className="text-[11px] text-slate-400 truncate">{folder.description}</p>
                            )}
                          </div>
                        </div>
                        <div className="col-span-3">
                          {folder.isPublic ? (
                            <Badge variant="outline" className="text-[10px] bg-emerald-50 text-emerald-700 border-emerald-200 font-medium inline-flex items-center gap-1">
                              <Globe className="w-3 h-3" /> Public
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-[10px] bg-indigo-50 text-indigo-700 border-indigo-200 font-medium inline-flex items-center gap-1">
                              <Lock className="w-3 h-3" /> Restricted
                            </Badge>
                          )}
                        </div>
                        <div className="col-span-2 text-xs font-medium text-slate-600">
                          {assetCount} {assetCount === 1 ? 'doc' : 'docs'}
                        </div>
                        <div className="flex justify-end col-span-1" onClick={(e) => e.stopPropagation()}>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-slate-400 hover:text-slate-700"
                            onClick={(e) => onEditFolder(folder, e)}
                            title="Edit Folder"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {folders.map((folder) => {
                  const color = getColorConfig(folder.color);
                  const assetCount = folder.assetCount ?? folder.assets?.length ?? 0;
                  return (
                    <div
                      key={folder.id}
                      onClick={() => onSelectFolder(folder)}
                      className="flex flex-col justify-between p-5 transition-all duration-200 bg-white border cursor-pointer group border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs hover:shadow-md"
                    >
                      <div className="space-y-3.5">
                        <div className="flex items-start justify-between gap-3">
                          <div className={`w-11 h-11 rounded-xl ${color.bg} border ${color.border} flex items-center justify-center ${color.text} shrink-0 group-hover:scale-105 transition-transform`}>
                            <Folder className="w-5 h-5" />
                          </div>
                          <div className="flex items-center gap-1.5">
                            {folder.isPublic ? (
                              <Badge variant="outline" className="text-[10px] bg-emerald-50 text-emerald-700 border-emerald-200 font-medium flex items-center gap-1">
                                <Globe className="w-3 h-3" /> Public
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="text-[10px] bg-indigo-50 text-indigo-700 border-indigo-200 font-medium flex items-center gap-1">
                                <Lock className="w-3 h-3" /> Restricted
                              </Badge>
                            )}
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                <Button variant="ghost" size="icon" className="h-7 w-7 text-slate-400 hover:text-slate-700">
                                  <MoreVertical className="w-3.5 h-3.5" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="text-xs">
                                <DropdownMenuItem onClick={(e) => onEditFolder(folder, e)} className="gap-2 cursor-pointer">
                                  <Edit2 className="w-3.5 h-3.5 text-slate-500" /> Edit Folder
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onDeleteTarget({ type: 'folder', id: folder.id, name: folder.name, assetCount });
                                  }}
                                  className="gap-2 cursor-pointer text-rose-600 focus:text-rose-700"
                                >
                                  <Trash2 className="w-3.5 h-3.5" /> Delete Folder
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>

                        <div>
                          <h3 className="text-sm font-bold truncate transition-colors text-slate-900 group-hover:text-indigo-600">
                            {folder.name}
                          </h3>
                          <p className="text-xs text-slate-500 line-clamp-2 mt-1 min-h-[2rem]">
                            {folder.description || 'No description provided.'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-3 mt-4 text-xs border-t border-slate-100 text-slate-500">
                        <span className="font-medium text-slate-700">
                          {assetCount} {assetCount === 1 ? 'document' : 'documents'}
                        </span>
                        <span className="group-hover:translate-x-1 transition-transform text-indigo-600 font-semibold text-[11px] flex items-center gap-0.5">
                          Open folder <ChevronRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          )}

          {/* Root-level Loose Files */}
          {rootAssets.length > 0 && (
            <div className="space-y-3">
              <h3 className="px-1 text-xs font-semibold tracking-wider uppercase text-slate-500">
                Files ({rootAssets.length})
              </h3>
              <div className={viewMode === 'list' ? 'bg-white border border-slate-200/90 rounded-xl overflow-hidden shadow-2xs divide-y divide-slate-100' : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'}>
                {rootAssets.map((asset) => {
                  const badge = getFileTypeBadge(asset.fileType);
                  return (
                    <div
                      key={asset.id}
                      className={
                        viewMode === 'list'
                          ? 'px-4 py-3 flex items-center justify-between gap-3 hover:bg-slate-50/80 transition-colors'
                          : 'bg-white border border-slate-200/90 rounded-xl p-4 shadow-2xs flex flex-col justify-between gap-3'
                      }
                    >
                      <div className="flex items-center min-w-0 gap-3">
                        <DocumentThumbnail
                          doc={asset}
                          size="sm"
                          onClick={() => onPreviewAsset?.(asset)}
                        />
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => onPreviewAsset?.(asset)}
                            className="text-xs font-semibold truncate text-slate-900 hover:text-indigo-600 block text-left cursor-pointer"
                          >
                            {asset.name}
                          </button>
                          <p className="text-[11px] text-slate-400">
                            {badge.label}{asset.fileSize ? ` · ${formatBytes(asset.fileSize)}` : ''}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          className="h-7 w-7 border-slate-200 text-slate-600 hover:bg-slate-50"
                          onClick={() => onPreviewAsset?.(asset)}
                          title="Preview document"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Button>
                        <a
                          href={asset.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          download
                          className="inline-flex items-center px-2 text-xs border rounded-md h-7 border-slate-200 text-slate-600 hover:bg-slate-50"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-rose-500 hover:bg-rose-50"
                          onClick={() => onDeleteTarget({ type: 'asset', id: asset.id, name: asset.name })}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
