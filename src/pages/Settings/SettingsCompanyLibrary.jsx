import React from 'react';
import { useCompanyLibrary } from '@/components/settings/company-library/useCompanyLibrary';
import LibraryRootView from '@/components/settings/company-library/LibraryRootView';
import LibraryFolderDetails from '@/components/settings/company-library/LibraryFolderDetails';
import FolderFormModal from '@/components/settings/company-library/FolderFormModal';
import LibraryAssetModals from '@/components/settings/company-library/LibraryAssetModals';

export default function SettingsCompanyLibrary() {
  const lib = useCompanyLibrary();

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-20">
      {!lib.currentFolder ? (
        <LibraryRootView
          folders={lib.folders}
          rootAssets={lib.rootAssets}
          loadingFolders={lib.loadingFolders}
          search={lib.search}
          setSearch={lib.setSearch}
          viewMode={lib.viewMode}
          onViewModeChange={lib.handleViewModeChange}
          onOpenCreateFolder={lib.openCreateFolder}
          onEditFolder={lib.openEditFolder}
          onSelectFolder={lib.setSelectedFolder}
          onDeleteTarget={lib.setDeleteTarget}
          onOpenUploadModal={lib.openUploadModal}
          onPreviewAsset={lib.setPreviewAsset}
        />
      ) : (
        <LibraryFolderDetails
          folder={lib.currentFolder}
          onBack={() => lib.setSelectedFolder(null)}
          onEditFolder={lib.openEditFolder}
          onOpenUploadModal={lib.openUploadModal}
          onPreviewAsset={lib.setPreviewAsset}
          onRenameAsset={(asset) => {
            lib.setEditingAsset(asset);
            lib.setEditAssetName(asset.name);
          }}
          onDeleteAsset={lib.setDeleteTarget}
        />
      )}

      <FolderFormModal
        open={lib.isFolderModalOpen}
        onOpenChange={lib.setIsFolderModalOpen}
        editingFolder={lib.editingFolder}
        folderForm={lib.folderForm}
        setFolderForm={lib.setFolderForm}
        availableClasses={lib.availableClasses}
        availableEmploymentTypes={lib.availableEmploymentTypes}
        departments={lib.departments}
        employeeOptions={lib.employeeOptions}
        isSaving={lib.isSavingFolder}
        onSubmit={lib.handleFolderSubmit}
      />

      <LibraryAssetModals
        currentFolder={lib.currentFolder}
        folders={lib.folders}
        uploadTargetFolderId={lib.uploadTargetFolderId}
        setUploadTargetFolderId={lib.setUploadTargetFolderId}
        isUploadModalOpen={lib.isUploadModalOpen}
        setIsUploadModalOpen={lib.setIsUploadModalOpen}
        uploadFile={lib.uploadFile}
        onSelectUploadFile={lib.handleDropzoneFileSelect}
        onClearUploadFile={lib.handleClearUploadFile}
        assetName={lib.assetName}
        setAssetName={lib.setAssetName}
        assetDescription={lib.assetDescription}
        setAssetDescription={lib.setAssetDescription}
        isUploading={lib.isUploading}
        isCreatingAsset={lib.isCreatingAsset}
        onUploadSubmit={lib.handleUploadSubmit}
        previewAsset={lib.previewAsset}
        setPreviewAsset={lib.setPreviewAsset}
        editingAsset={lib.editingAsset}
        setEditingAsset={lib.setEditingAsset}
        editAssetName={lib.editAssetName}
        setEditAssetName={lib.setEditAssetName}
        isUpdatingAsset={lib.isUpdatingAsset}
        onRenameSubmit={lib.handleRenameSubmit}
        deleteTarget={lib.deleteTarget}
        setDeleteTarget={lib.setDeleteTarget}
        isDeleting={lib.isDeleting}
        onConfirmDelete={lib.handleConfirmDelete}
      />
    </div>
  );
}
