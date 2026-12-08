import React from 'react';
import {
  Folder,
  FolderPlus,
  FileText,
  UploadCloud,
  Search,
  Lock,
  Globe,
  MoreVertical,
  Edit2,
  Trash2,
  Download,
  ChevronRight,
  LayoutGrid,
  List,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { formatBytes, getFileTypeBadge } from '@/lib/fileFormatUtils';
import { getColorConfig } from './libraryConstants';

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
  onFileSelect,
}) {
  return (
    <>
      {/* Header & Navigation Banner */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-7 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight font-heading">
              Company Document Library
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 max-w-3xl">
              Organize company documents, onboarding forms, and employee resources into secure folders.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <label className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer shadow-2xs transition-colors">
              <UploadCloud className="w-4 h-4 text-slate-600" />
              <span>Upload File</span>
              <input type="file" className="hidden" onChange={onFileSelect} />
            </label>

            <Button
              size="sm"
              onClick={onOpenCreateFolder}
              className="text-xs h-9 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-lg shadow-2xs cursor-pointer gap-1.5"
            >
              <FolderPlus className="w-4 h-4" />
              New Folder
            </Button>
          </div>
        </div>

        {/* Search & View Toggle Bar */}
        <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search folders or documents..."
              className="pl-9 h-9 text-xs bg-slate-50/70 border-slate-200 rounded-lg placeholder:text-slate-400 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <span className="text-xs text-slate-500">
              <span className="font-semibold text-slate-700">{folders.length}</span> folders
              {rootAssets.length > 0 && (
                <> · <span className="font-semibold text-slate-700">{rootAssets.length}</span> files</>
              )}
            </span>

            <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 border border-slate-200/80">
              <button
                type="button"
                onClick={() => onViewModeChange('grid')}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  viewMode === 'grid' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Grid view"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange('list')}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  viewMode === 'list' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                }`}
                title="List view"
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      {loadingFolders ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-44 rounded-xl bg-slate-100 animate-pulse border border-slate-200" />
          ))}
        </div>
      ) : folders.length === 0 && rootAssets.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 mx-auto">
            <Folder className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-900 font-heading">No Document Folders Yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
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
              <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden shadow-2xs">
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
                        className="grid grid-cols-12 gap-3 px-4 py-3 items-center hover:bg-slate-50/80 transition-colors cursor-pointer"
                      >
                        <div className="col-span-6 flex items-center gap-3 min-w-0">
                          <div className={`w-8 h-8 rounded-lg ${color.bg} border ${color.border} flex items-center justify-center ${color.text} shrink-0`}>
                            <Folder className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-900 truncate">{folder.name}</p>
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
                        <div className="col-span-2 text-xs text-slate-600 font-medium">
                          {assetCount} {assetCount === 1 ? 'doc' : 'docs'}
                        </div>
                        <div className="col-span-1 flex justify-end" onClick={(e) => e.stopPropagation()}>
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
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {folders.map((folder) => {
                  const color = getColorConfig(folder.color);
                  const assetCount = folder.assetCount ?? folder.assets?.length ?? 0;
                  return (
                    <div
                      key={folder.id}
                      onClick={() => onSelectFolder(folder)}
                      className="group bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl p-5 transition-all duration-200 shadow-2xs hover:shadow-md cursor-pointer flex flex-col justify-between"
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
                                  className="gap-2 text-rose-600 focus:text-rose-700 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" /> Delete Folder
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>

                        <div>
                          <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors truncate">
                            {folder.name}
                          </h3>
                          <p className="text-xs text-slate-500 line-clamp-2 mt-1 min-h-[2rem]">
                            {folder.description || 'No description provided.'}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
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
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-1">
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
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-8 h-8 rounded-lg ${badge.bg} border ${badge.border} flex items-center justify-center shrink-0`}>
                          <FileText className={`w-4 h-4 ${badge.text}`} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900 truncate">{asset.name}</p>
                          <p className="text-[11px] text-slate-400">
                            {badge.label}{asset.fileSize ? ` · ${formatBytes(asset.fileSize)}` : ''}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <a
                          href={asset.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          download
                          className="h-7 px-2 rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50 inline-flex items-center text-xs"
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
