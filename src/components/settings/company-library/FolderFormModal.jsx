import React from 'react';
import { FolderPlus, Globe, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { FOLDER_COLORS } from './libraryConstants';
import FolderTargetingSection from './FolderTargetingSection';

export default function FolderFormModal({
  open,
  onOpenChange,
  editingFolder,
  folderForm,
  setFolderForm,
  availableClasses,
  availableEmploymentTypes,
  departments,
  employeeOptions,
  isSaving,
  onSubmit,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
        <form onSubmit={onSubmit} className="space-y-5">
          <DialogHeader>
            <DialogTitle className="text-base font-bold font-heading text-slate-900 flex items-center gap-2">
              <FolderPlus className="w-5 h-5 text-indigo-600" />
              <span>{editingFolder ? 'Edit Folder Settings' : 'Create Asset Folder'}</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Define the folder name, color accent, and employee visibility rules.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="folder-name" className="text-xs font-semibold text-slate-700">
                Folder Name <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="folder-name"
                placeholder="e.g. Employee Handbooks"
                value={folderForm.name}
                onChange={(e) => setFolderForm({ ...folderForm, name: e.target.value })}
                className="h-9 text-xs"
                required
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="folder-desc" className="text-xs font-semibold text-slate-700">
                Description
              </Label>
              <Textarea
                id="folder-desc"
                placeholder="Briefly describe what belongs in this folder..."
                value={folderForm.description}
                onChange={(e) => setFolderForm({ ...folderForm, description: e.target.value })}
                rows={2}
                className="text-xs resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">Accent Color</Label>
              <div className="flex flex-wrap gap-2">
                {FOLDER_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setFolderForm({ ...folderForm, color: c.id })}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium cursor-pointer transition-all ${
                      folderForm.color === c.id
                        ? `${c.bg} ${c.border} ${c.text} ring-2 ring-indigo-500/20 font-bold`
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span className={`w-2.5 h-2.5 rounded-full ${c.dot}`} />
                    <span>{c.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-3">
            <Label className="text-xs font-bold text-slate-900 uppercase tracking-wider block">
              Visibility & Access Control
            </Label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div
                onClick={() => setFolderForm({ ...folderForm, isPublic: true })}
                className={`p-3 rounded-xl border cursor-pointer transition-all ${
                  folderForm.isPublic
                    ? 'bg-emerald-50/80 border-emerald-300 ring-2 ring-emerald-500/20'
                    : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Globe className={`w-4 h-4 ${folderForm.isPublic ? 'text-emerald-600' : 'text-slate-400'}`} />
                  <span className="text-xs font-bold text-slate-900">Public to All</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Every employee can view and download files in this folder.
                </p>
              </div>

              <div
                onClick={() => setFolderForm({ ...folderForm, isPublic: false })}
                className={`p-3 rounded-xl border cursor-pointer transition-all ${
                  !folderForm.isPublic
                    ? 'bg-indigo-50/80 border-indigo-300 ring-2 ring-indigo-500/20'
                    : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Lock className={`w-4 h-4 ${!folderForm.isPublic ? 'text-indigo-600' : 'text-slate-400'}`} />
                  <span className="text-xs font-bold text-slate-900">Attribute Restricted</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Restrict visibility by class, employment type, department, or user.
                </p>
              </div>
            </div>

            {!folderForm.isPublic && (
              <FolderTargetingSection
                folderForm={folderForm}
                setFolderForm={setFolderForm}
                availableClasses={availableClasses}
                availableEmploymentTypes={availableEmploymentTypes}
                departments={departments}
                employeeOptions={employeeOptions}
              />
            )}
          </div>

          <DialogFooter className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)} className="text-xs h-8">
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSaving}
              className="text-xs h-8 bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer"
            >
              {editingFolder ? 'Save Changes' : 'Create Folder'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
