import React, { useMemo, useState } from 'react';
import { CheckCircle2, Clock, FileText, LayoutGrid, List, Upload } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import {
  DEFAULT_DOCUMENT_ACCEPT,
  DocumentItem,
  DocumentPreviewDialog,
  FileUploadDropzone,
} from '@/components/documents';
import DocumentActionCard from './DocumentActionCard';

const DOCUMENT_CATEGORIES = [
  'Employment Contract',
  'Offer Letter',
  'Government ID',
  'Passport Photograph',
  'Tax Forms',
  'Bank Details',
  'Educational Certificates',
  'Certificates & Qualifications',
  'Compliance Forms',
  'Guarantor Documents',
  'Payroll Support Documents',
  'Other',
];

export default function DocumentsTab({
  documents = [],
  isOpen,
  onOpenChange,
  uploadData,
  setUploadData,
  isUploading,
  isPending,
  onUpload,
  uploadingDocId,
  onFulfill,
}) {
  const [view, setView] = useState('list');
  const [previewIndex, setPreviewIndex] = useState(null);

  const requested = useMemo(
    () =>
      documents.filter(
        (doc) => String(doc.status).toLowerCase() === 'pending_upload' || (!doc.fileUrl && !doc.file_url)
      ),
    [documents]
  );
  const rejected = useMemo(
    () => documents.filter((doc) => String(doc.status).toLowerCase() === 'rejected'),
    [documents]
  );
  const uploaded = useMemo(
    () => documents.filter((doc) => !requested.includes(doc) && !rejected.includes(doc)),
    [documents, requested, rejected]
  );

  const renderNewVersionAction = (doc, isGrid) => {
    const docId = doc.id || doc._id;
    const inputId = `replace-${view}-${docId}`;
    const uploading = uploadingDocId === docId;

    return (
      <>
        <input
          type="file"
          id={inputId}
          className="hidden"
          accept={DEFAULT_DOCUMENT_ACCEPT}
          onChange={(e) => e.target.files?.[0] && onFulfill(doc, e.target.files[0])}
        />
        <Button
          type="button"
          size={isGrid ? 'icon' : 'sm'}
          variant="ghost"
          className={
            isGrid
              ? 'h-7 w-7 rounded-md text-slate-500 hover:text-slate-900 cursor-pointer'
              : 'h-8 px-2.5 text-xs text-slate-600 hover:text-slate-900 rounded-lg cursor-pointer'
          }
          onClick={() => document.getElementById(inputId)?.click()}
          disabled={uploading}
          title="Upload new version"
        >
          <Upload className={isGrid ? 'w-3.5 h-3.5' : 'w-3.5 h-3.5 mr-1.5'} />
          {!isGrid && (uploading ? 'Uploading...' : 'New Version')}
        </Button>
      </>
    );
  };

  return (
    <>
      <Card className="overflow-hidden border-slate-200/80 shadow-xs bg-white rounded-2xl">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base sm:text-lg font-semibold text-slate-900 font-heading">My Documents</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Preview, download, or upload new versions of your employment documents
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {uploaded.length > 0 && (
              <ToggleGroup
                type="single"
                value={view}
                onValueChange={(val) => val && setView(val)}
                aria-label="Choose documents view"
                className="bg-slate-100/90 p-0.5 rounded-lg border border-slate-200/70"
              >
                <ToggleGroupItem value="list" aria-label="List view" title="List view" className="h-7 w-7 p-0 rounded-md cursor-pointer">
                  <List className="w-3.5 h-3.5" />
                </ToggleGroupItem>
                <ToggleGroupItem value="grid" aria-label="Grid view" title="Grid view" className="h-7 w-7 p-0 rounded-md cursor-pointer">
                  <LayoutGrid className="w-3.5 h-3.5" />
                </ToggleGroupItem>
              </ToggleGroup>
            )}

            <Dialog open={isOpen} onOpenChange={onOpenChange}>
              <DialogTrigger asChild>
                <Button className="h-9 px-4 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-lg shadow-sm gap-1.5 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Document</span>
                </Button>
              </DialogTrigger>

              <DialogContent className="sm:max-w-md rounded-2xl">
                <DialogHeader>
                  <DialogTitle className="font-heading text-lg font-semibold text-slate-900">
                    Upload Document
                  </DialogTitle>
                  <DialogDescription className="text-xs text-slate-500">
                    Add an image, PDF, or Word document to your employee profile.
                  </DialogDescription>
                </DialogHeader>

                <div className="py-2 space-y-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-slate-700">Document Name</Label>
                    <Input
                      placeholder="e.g. National ID Card"
                      value={uploadData.name}
                      onChange={(e) => setUploadData((old) => ({ ...old, name: e.target.value }))}
                      className="h-9 text-xs bg-slate-50 border-slate-200 focus:bg-white rounded-lg"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-slate-700">Category</Label>
                    <select
                      className="flex w-full h-9 px-3 py-1.5 text-xs bg-slate-50 border rounded-lg border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                      value={uploadData.category}
                      onChange={(e) => setUploadData((old) => ({ ...old, category: e.target.value }))}
                    >
                      {DOCUMENT_CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-slate-700">File</Label>
                    <FileUploadDropzone
                      file={uploadData.file}
                      onSelectFile={(file) =>
                        setUploadData((old) => ({
                          ...old,
                          file,
                          name: old.name || file.name.replace(/\.[^/.]+$/, ''),
                        }))
                      }
                      onClearFile={() => setUploadData((old) => ({ ...old, file: null }))}
                      disabled={isUploading || isPending}
                    />
                  </div>
                </div>

                <DialogFooter className="gap-2">
                  <Button variant="outline" size="sm" className="h-9 text-xs rounded-lg border-slate-200 cursor-pointer" onClick={() => onOpenChange(false)}>
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    className="h-9 px-4 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
                    disabled={!uploadData.name || !uploadData.file || isUploading || isPending}
                    onClick={onUpload}
                  >
                    {isUploading || isPending ? 'Uploading...' : 'Upload Document'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <CardContent className="p-4 sm:p-6 space-y-6">
          {documents.length === 0 ? (
            <div className="flex flex-col items-center py-14 text-center">
              <div className="w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 mb-3">
                <FileText className="w-5 h-5" />
              </div>
              <p className="text-sm font-semibold text-slate-900">No documents uploaded yet</p>
              <p className="mt-1 max-w-sm text-xs text-slate-500">
                Upload your employment documents or wait for HR to request them here.
              </p>
            </div>
          ) : (
            <>
              {requested.length > 0 && (
                <section className="space-y-3">
                  <h4 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <Clock className="w-3.5 h-3.5 text-amber-500" />
                    <span>Action Required ({requested.length})</span>
                  </h4>
                  <div className="grid gap-3 md:grid-cols-2">
                    {requested.map((doc) => (
                      <DocumentActionCard
                        key={doc.id || doc._id}
                        doc={doc}
                        isRejected={false}
                        uploading={uploadingDocId === (doc.id || doc._id)}
                        onFulfill={onFulfill}
                      />
                    ))}
                  </div>
                </section>
              )}

              {rejected.length > 0 && (
                <section className="space-y-3">
                  <h4 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <Clock className="w-3.5 h-3.5 text-rose-500" />
                    <span>Revisions Needed ({rejected.length})</span>
                  </h4>
                  <div className="grid gap-3 md:grid-cols-2">
                    {rejected.map((doc) => (
                      <DocumentActionCard
                        key={doc.id || doc._id}
                        doc={doc}
                        isRejected={true}
                        uploading={uploadingDocId === (doc.id || doc._id)}
                        onFulfill={onFulfill}
                      />
                    ))}
                  </div>
                </section>
              )}

              {uploaded.length > 0 && (
                <section className="space-y-3">
                  <h4 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Uploaded Documents ({uploaded.length})</span>
                  </h4>
                  <div
                    className={
                      view === 'grid'
                        ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'
                        : 'divide-y divide-slate-100 rounded-xl border border-slate-200/80 overflow-hidden bg-white'
                    }
                  >
                    {uploaded.map((doc, idx) => {
                      const approved = String(doc.status).toLowerCase() === 'approved';
                      const statusBadge = (
                        <Badge
                          variant="outline"
                          className={`text-[11px] font-medium ${
                            approved
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                              : 'bg-slate-50 text-slate-700 border-slate-200'
                          }`}
                        >
                          {approved ? 'Approved' : 'Under Review'}
                        </Badge>
                      );

                      return (
                        <DocumentItem
                          key={doc.id || doc._id || idx}
                          doc={doc}
                          view={view}
                          badge={statusBadge}
                          onPreview={() => setPreviewIndex(idx)}
                          extraActions={renderNewVersionAction(doc, view === 'grid')}
                        />
                      );
                    })}
                  </div>
                </section>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <DocumentPreviewDialog
        documents={uploaded}
        activeIndex={previewIndex}
        onClose={() => setPreviewIndex(null)}
        onNavigate={setPreviewIndex}
      />
    </>
  );
}
