import React, { useState, useMemo, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Folder,
  Search,
  ChevronRight,
  LayoutGrid,
  List,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { CardSpotlight } from '@/components/ui/card-spotlight';
import { companyLibraryApi } from '@/api';
import { queryKeys } from '@/constants/queryKeys';
import { getFileExtension } from '@/lib/fileFormatUtils';
import { isImageDocument } from '@/components/documents';
import LibraryFolderView from '@/components/documents/LibraryFolderView';

function getUploaderDisplayName(asset) {
  if (asset.uploaderName) return asset.uploaderName;
  if (asset.uploadedBy && typeof asset.uploadedBy === 'object') {
    return (
      asset.uploadedBy.fullName ||
      `${asset.uploadedBy.firstName || ''} ${asset.uploadedBy.lastName || ''}`.trim() ||
      asset.uploadedBy.email ||
      'Admin'
    );
  }
  if (typeof asset.uploadedBy === 'string' && asset.uploadedBy.trim()) {
    if (asset.uploadedBy.includes('@') || asset.uploadedBy.includes(' ')) {
      return asset.uploadedBy;
    }
    return 'Admin';
  }
  return 'Admin';
}

const FOLDER_COLORS = {
  indigo: { bg: 'bg-indigo-50', border: 'border-indigo-200', text: 'text-indigo-600', hoverBorder: 'hover:border-indigo-300' },
  blue: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-600', hoverBorder: 'hover:border-blue-300' },
  emerald: { bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-600', hoverBorder: 'hover:border-emerald-300' },
  amber: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-600', hoverBorder: 'hover:border-amber-300' },
  purple: { bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-600', hoverBorder: 'hover:border-purple-300' },
  rose: { bg: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-600', hoverBorder: 'hover:border-rose-300' },
  slate: { bg: 'bg-slate-50', border: 'border-slate-200', text: 'text-slate-600', hoverBorder: 'hover:border-slate-300' },
};

export default function CompanyLibrary() {
  const [search, setSearch] = useState('');
  const [activeFolderId, setActiveFolderId] = useState(null);
  const [filterType, setFilterType] = useState('ALL'); // ALL, PDF, SPREADSHEET, DOC
  const [viewMode, setViewMode] = useState(() => {
    try {
      return localStorage.getItem('company_library_view_mode') || 'grid';
    } catch {
      return 'grid';
    }
  });
  const handleViewModeChange = (mode) => {
    setViewMode(mode);
    try {
      localStorage.setItem('company_library_view_mode', mode);
    } catch {
      // ignore storage errors
    }
  };

  // Query folders with backend permission filtering strictly enforced
  const {
    data: folders = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: queryKeys.companyLibrary.folders(search),
    queryFn: () => companyLibraryApi.getFolders(search),
  });

  const activeFolder = useMemo(() => {
    if (!activeFolderId) return null;
    return folders.find((f) => f.id === activeFolderId) || null;
  }, [folders, activeFolderId]);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('breadcrumb-extra', { detail: activeFolder?.name || null })
    );
    return () => {
      window.dispatchEvent(new CustomEvent('breadcrumb-extra', { detail: null }));
    };
  }, [activeFolder?.name]);

  useEffect(() => {
    const handleReset = () => setActiveFolderId(null);
    window.addEventListener('breadcrumb-reset', handleReset);
    return () => window.removeEventListener('breadcrumb-reset', handleReset);
  }, []);

  // Filter assets inside active folder or org-wide
  const displayedAssets = useMemo(() => {
    if (!activeFolder) return [];
    let assets = activeFolder.assets || [];

    if (filterType !== 'ALL') {
      assets = assets.filter((a) => {
        const ext = getFileExtension(a.fileUrl || a.name);
        if (filterType === 'IMAGE') return isImageDocument(a);
        if (filterType === 'PDF') return ext === 'pdf';
        if (filterType === 'SPREADSHEET') return ['xls', 'xlsx', 'csv'].includes(ext);
        if (filterType === 'DOC') return ['doc', 'docx', 'txt'].includes(ext);
        return true;
      });
    }

    if (search) {
      const q = search.toLowerCase();
      assets = assets.filter(
        (a) =>
          a.name?.toLowerCase().includes(q) ||
          a.description?.toLowerCase().includes(q)
      );
    }

    return assets;
  }, [activeFolder, filterType, search]);

  const totalAssetCount = useMemo(() => {
    return folders.reduce((sum, f) => sum + (f.assets?.length || f.assetCount || 0), 0);
  }, [folders]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8 font-sans text-slate-900">
      {/* Root Header (only shown on root folders view) */}
      {!activeFolder && (
        <div className="space-y-5">
          <header className="flex flex-col gap-4 border-b border-slate-200/80 pb-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="font-heading text-2xl font-bold tracking-tight text-slate-900">
                Library & Resources
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-500 max-w-3xl">
                Access official guidelines, policy handbooks, standard form templates, and resources approved for your role and department.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500 shrink-0">
              <span className="font-medium text-slate-700 tabular-nums">
                {folders.length} {folders.length === 1 ? 'folder' : 'folders'}
              </span>
              <span>·</span>
              <span className="font-medium text-slate-700 tabular-nums">
                {totalAssetCount} {totalAssetCount === 1 ? 'file' : 'files'}
              </span>
            </div>
          </header>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search documents or templates..."
                className="pl-9 h-9 text-xs bg-white border-slate-200 rounded-lg placeholder:text-slate-400"
              />
            </div>

            <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100/90 border border-slate-200/80 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => handleViewModeChange('grid')}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Grid view"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleViewModeChange('list')}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
                title="List view"
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Main Content */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-40 rounded-xl bg-slate-100 animate-pulse border border-slate-200" />
          ))}
        </div>
      ) : isError ? (
        <div className="p-8 text-center bg-white rounded-xl border border-rose-200 text-xs text-rose-600">
          Failed to load Library. Please try refreshing the page.
        </div>
      ) : folders.length === 0 ? (
        /* Empty State: No folders matching permissions */
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 mx-auto">
            <BookOpen className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-900 font-heading">
              {search ? 'No Matching Documents Found' : 'No Resources Assigned to Your Profile'}
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {search
                ? `No folders or documents matched your search query "${search}". Try searching for another term.`
                : 'There are currently no document folders visible for your employment class or department. If you need access to specific materials, please contact HR.'}
            </p>
          </div>
          {search && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSearch('')}
              className="text-xs h-8 border-slate-200 text-slate-700"
            >
              Clear Search
            </Button>
          )}
        </div>
      ) : !activeFolder ? (
        /* FOLDERS VIEW (GRID OR LIST) */
        <div className="space-y-4">
          {viewMode === 'list' ? (
            <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden shadow-2xs">
              <div className="grid grid-cols-12 gap-3 px-4 py-2.5 bg-slate-50/80 border-b border-slate-100 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <div className="col-span-8">Folder Name</div>
                <div className="col-span-2">Files</div>
                <div className="col-span-2 text-right">Action</div>
              </div>
              <div className="divide-y divide-slate-100">
                {folders.map((folder) => {
                  const color = FOLDER_COLORS[folder.color] || FOLDER_COLORS.indigo;
                  const assetCount = folder.assets?.length ?? folder.assetCount ?? 0;
                  return (
                    <div
                      key={folder.id}
                      onClick={() => setActiveFolderId(folder.id)}
                      className="grid grid-cols-12 gap-3 px-4 py-3 items-center hover:bg-slate-50/80 transition-colors cursor-pointer"
                    >
                      <div className="col-span-8 flex items-center gap-3 min-w-0">
                        <div className={`w-8 h-8 rounded-lg ${color.bg} border ${color.border} flex items-center justify-center ${color.text} shrink-0`}>
                          <Folder className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900 truncate">{folder.name}</p>
                          <p className="text-[11px] text-slate-400 truncate">
                            {folder.description || 'Official company materials and documents.'}
                          </p>
                        </div>
                      </div>
                      <div className="col-span-2 text-xs text-slate-600 font-medium">
                        {assetCount} {assetCount === 1 ? 'file' : 'files'}
                      </div>
                      <div className="col-span-2 flex justify-end">
                        <span className="text-indigo-600 font-semibold text-[11px] flex items-center gap-0.5">
                          Open <ChevronRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4.5">
            {folders.map((folder) => {
              const color = FOLDER_COLORS[folder.color] || FOLDER_COLORS.indigo;
              const assetCount = folder.assets?.length ?? folder.assetCount ?? 0;

              return (
                <CardSpotlight
                  key={folder.id}
                  radius={240}
                  color="rgba(79, 70, 229, 0.05)"
                  borderColor="rgba(79, 70, 229, 0.2)"
                  onClick={() => setActiveFolderId(folder.id)}
                  className="group bg-white border border-slate-200/80 rounded-xl p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm cursor-pointer flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className={`w-10 h-10 rounded-xl ${color.bg} border ${color.border} flex items-center justify-center ${color.text}`}>
                        <Folder className="w-5 h-5" />
                      </div>

                      <Badge variant="outline" className="text-[11px] bg-slate-50 text-slate-600 border-slate-200 font-medium tabular-nums">
                        {assetCount} {assetCount === 1 ? 'file' : 'files'}
                      </Badge>
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-sm font-semibold text-slate-900 font-heading truncate">
                        {folder.name}
                      </h3>
                      <p className="text-xs text-slate-500 line-clamp-2 min-h-[2rem]">
                        {folder.description || 'Official company materials and documents.'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                    <span className="text-[11px]">Click to view documents</span>
                    <span className="group-hover:translate-x-0.5 transition-transform text-slate-700 font-medium text-[11px] flex items-center gap-0.5">
                      Explore <ChevronRight className="w-3 h-3" />
                    </span>
                  </div>
                </CardSpotlight>
              );
            })}
          </div>
          )}
        </div>
      ) : (
        <LibraryFolderView
          folder={activeFolder}
          folderColor={FOLDER_COLORS[activeFolder.color] || FOLDER_COLORS.indigo}
          displayedAssets={displayedAssets}
          filterType={filterType}
          onFilterChange={setFilterType}
          viewMode={viewMode}
          onViewModeChange={handleViewModeChange}
          onBack={() => setActiveFolderId(null)}
          getUploaderDisplayName={getUploaderDisplayName}
        />
      )}
    </div>
  );
}
