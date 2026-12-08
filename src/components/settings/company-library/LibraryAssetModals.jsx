import React from 'react';
import { UploadCloud, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog';
import { formatBytes, getFileExtension } from '@/lib/fileFormatUtils';

export default function LibraryAssetModals({
  currentFolder,
  folders = [],
  uploadTargetFolderId,
  setUploadTargetFolderId,
  isUploadModalOpen,
  setIsUploadModalOpen,
  uploadFile,
  assetName,
  setAssetName,
  assetDescription,
  setAssetDescription,
  isUploading,
  isCreatingAsset,
  onUploadSubmit,
  editingAsset,
  setEditingAsset,
  editAssetName,
  setEditAssetName,
  isUpdatingAsset,
  onRenameSubmit,
  deleteTarget,
  setDeleteTarget,
  isDeleting,
  onConfirmDelete,
}) {
  return (
    <>
      {/* Upload Document Dialog */}
      <Dialog open={isUploadModalOpen} onOpenChange={setIsUploadModalOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={onUploadSubmit} className="space-y-4">
            <DialogHeader>
              <DialogTitle className="text-base font-bold font-heading text-slate-900 flex items-center gap-2">
                <UploadCloud className="w-5 h-5 text-indigo-600" />
                <span>
                  {currentFolder ? `Upload to ${currentFolder.name}` : 'Upload Document'}
                </span>
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500">
                Provide a display name and optional instructions for this file.
              </DialogDescription>
            </DialogHeader>

            {uploadFile && (
              <div className="p-3 bg-indigo-50/70 border border-indigo-200/70 rounded-xl flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5 truncate">
                  <FileText className="w-4 h-4 text-indigo-600 shrink-0" />
                  <div className="truncate">
                    <span className="font-semibold text-slate-900 block truncate">{uploadFile.name}</span>
                    <span className="text-[10px] text-slate-500">{formatBytes(uploadFile.size)}</span>
                  </div>
                </div>
                <Badge variant="outline" className="text-[10px] bg-white text-indigo-700 border-indigo-200 shrink-0">
                  {getFileExtension(uploadFile.name).toUpperCase()}
                </Badge>
              </div>
            )}

            <div className="space-y-3">
              {!currentFolder && folders.length > 0 && (
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">Destination Folder</Label>
                  <Select
                    value={uploadTargetFolderId || 'auto-general'}
                    onValueChange={(val) => setUploadTargetFolderId(val === 'auto-general' ? '' : val)}
                  >
                    <SelectTrigger className="h-9 text-xs">
                      <SelectValue placeholder="General (Default)" />
                    </SelectTrigger>
                    <SelectContent className="text-xs">
                      <SelectItem value="auto-general">General (Default)</SelectItem>
                      {folders.map((f) => (
                        <SelectItem key={f.id} value={f.id}>
                          {f.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-1">
                <Label htmlFor="asset-name" className="text-xs font-semibold text-slate-700">
                  Display Name <span className="text-rose-500">*</span>
                </Label>
                <Input
                  id="asset-name"
                  placeholder="e.g. Standard NDA (2026)"
                  value={assetName}
                  onChange={(e) => setAssetName(e.target.value)}
                  className="h-9 text-xs"
                  required
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="asset-desc" className="text-xs font-semibold text-slate-700">
                  Notes (Optional)
                </Label>
                <Textarea
                  id="asset-desc"
                  placeholder="Optional notes for employees..."
                  value={assetDescription}
                  onChange={(e) => setAssetDescription(e.target.value)}
                  rows={2}
                  className="text-xs resize-none"
                />
              </div>
            </div>

            <DialogFooter className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isUploading}
                onClick={() => setIsUploadModalOpen(false)}
                className="text-xs h-8"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isUploading || isCreatingAsset}
                className="text-xs h-8 bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer"
              >
                {isUploading ? 'Uploading...' : 'Upload & Save'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Rename Document Dialog */}
      <Dialog open={Boolean(editingAsset)} onOpenChange={(open) => !open && setEditingAsset(null)}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={onRenameSubmit} className="space-y-4">
            <DialogHeader>
              <DialogTitle className="text-base font-bold font-heading text-slate-900">
                Rename Document
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500">
                Update the display name shown to employees.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-1">
              <Label htmlFor="rename-asset" className="text-xs font-semibold text-slate-700">
                Display Name
              </Label>
              <Input
                id="rename-asset"
                value={editAssetName}
                onChange={(e) => setEditAssetName(e.target.value)}
                className="h-9 text-xs"
                required
              />
            </div>

            <DialogFooter className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setEditingAsset(null)}
                className="text-xs h-8"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isUpdatingAsset}
                className="text-xs h-8 bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer"
              >
                Save Name
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={
          deleteTarget?.type === 'folder'
            ? `Delete Folder "${deleteTarget?.name}"?`
            : `Delete Document "${deleteTarget?.name}"?`
        }
        description={
          deleteTarget?.type === 'folder'
            ? `Are you sure you want to delete this folder? ${
                deleteTarget?.assetCount
                  ? `All ${deleteTarget.assetCount} contained files will be permanently removed.`
                  : 'All contained files will be permanently removed.'
              }`
            : `Are you sure you want to delete "${deleteTarget?.name}"? Employees will no longer have access to this file.`
        }
        confirmText={deleteTarget?.type === 'folder' ? 'Delete Folder' : 'Delete Document'}
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={onConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
