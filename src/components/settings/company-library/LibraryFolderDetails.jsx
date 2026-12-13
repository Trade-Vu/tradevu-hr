import React, { useMemo, useState } from 'react';
import {
  UploadCloud,
  Lock,
  MoreVertical,
  Edit2,
  Trash2,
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
import { getFileExtension } from '@/lib/fileFormatUtils';
import { isImageDocument } from '@/components/documents';
import LibraryFolderView from '@/components/documents/LibraryFolderView';
import { getUploaderDisplayName } from './libraryConstants';

export default function LibraryFolderDetails({
  folder,
  onBack,
  onEditFolder,
  onOpenUploadModal,
  onRenameAsset,
  onDeleteAsset,
}) {
  const [filterType, setFilterType] = useState('ALL');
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

  const displayedAssets = useMemo(() => {
    const assets = folder?.assets || [];
    if (filterType === 'ALL') return assets;
    return assets.filter((a) => {
      const ext = getFileExtension(a.fileUrl || a.name);
      if (filterType === 'IMAGE') return isImageDocument(a);
      if (filterType === 'PDF') return ext === 'pdf';
      if (filterType === 'SPREADSHEET') return ['xls', 'xlsx', 'csv'].includes(ext);
      if (filterType === 'DOC') return ['doc', 'docx', 'txt'].includes(ext);
      return true;
    });
  }, [folder?.assets, filterType]);

  const titleBadge = folder.isPublic ? (
    <Badge variant="outline" className="text-[10px] bg-emerald-50 text-emerald-700 border-emerald-200 font-medium">
      Public to All
    </Badge>
  ) : (
    <Badge variant="outline" className="text-[10px] bg-indigo-50 text-indigo-700 border-indigo-200 font-medium">
      Attribute Restricted
    </Badge>
  );

  const headerActions = (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={(e) => onEditFolder(folder, e)}
        className="text-xs h-9 border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer"
      >
        <Edit2 className="w-3.5 h-3.5 mr-1.5 text-slate-500" />
        Edit Folder Rules
      </Button>
      <Button
        type="button"
        size="sm"
        onClick={onOpenUploadModal}
        className="h-9 px-3.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer gap-1.5"
      >
        <UploadCloud className="w-3.5 h-3.5" />
        <span>Upload Document</span>
      </Button>
    </>
  );

  const subHeader = (
    <div className="px-4 py-2.5 bg-white rounded-xl border border-slate-200/80 text-xs flex flex-wrap items-center gap-2.5">
      <span className="font-semibold text-slate-700 flex items-center gap-1.5">
        <Lock className="w-3.5 h-3.5 text-slate-500" />
        <span>Audience Rules:</span>
      </span>
      {folder.isPublic ? (
        <span className="text-slate-500">All employees in the company have access.</span>
      ) : (
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-600">
          {folder.allowedClasses?.length > 0 && (
            <span><strong>Classes:</strong> {folder.allowedClasses.join(', ')}</span>
          )}
          {folder.allowedEmploymentTypes?.length > 0 && (
            <span>• <strong>Types:</strong> {folder.allowedEmploymentTypes.join(', ')}</span>
          )}
          {folder.allowedDepartmentIds?.length > 0 && (
            <span>• <strong>Departments:</strong> {folder.allowedDepartmentIds.length} targeted</span>
          )}
          {folder.allowedUserIds?.length > 0 && (
            <span>• <strong>Specific Users:</strong> {folder.allowedUserIds.length} targeted</span>
          )}
        </div>
      )}
    </div>
  );

  const renderExtraActions = (asset) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer"
        >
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
  );

  const emptyAction = (
    <Button
      type="button"
      size="sm"
      onClick={onOpenUploadModal}
      className="h-8 px-3.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer gap-1.5"
    >
      <UploadCloud className="w-3.5 h-3.5" />
      <span>Upload Document</span>
    </Button>
  );

  return (
    <LibraryFolderView
      folder={folder}
      displayedAssets={displayedAssets}
      filterType={filterType}
      onFilterChange={setFilterType}
      viewMode={viewMode}
      onViewModeChange={handleViewModeChange}
      onBack={onBack}
      getUploaderDisplayName={getUploaderDisplayName}
      showDescription={false}
      titleBadge={titleBadge}
      headerActions={headerActions}
      subHeader={subHeader}
      sectionTitle="Documents & Files"
      renderExtraActions={renderExtraActions}
      emptyAction={emptyAction}
    />
  );
}
