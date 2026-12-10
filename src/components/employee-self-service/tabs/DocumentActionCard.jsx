import React from 'react';
import { FileText, Upload } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DEFAULT_DOCUMENT_ACCEPT } from '@/components/documents';

export default function DocumentActionCard({ doc, isRejected = false, uploading = false, onFulfill }) {
  const id = doc.id || doc._id;

  return (
    <div
      className={`flex flex-col justify-between p-4 border rounded-xl ${
        isRejected ? 'bg-rose-50/60 border-rose-200/80' : 'bg-amber-50/60 border-amber-200/80'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`flex items-center justify-center w-9 h-9 rounded-lg shrink-0 ${
                isRejected ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-600'
              }`}
            >
              <FileText className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-semibold text-slate-900 truncate">{doc.document_name}</h4>
              <p className="text-xs text-slate-500">{doc.category || 'General'}</p>
            </div>
          </div>
          <Badge
            variant="outline"
            className={`text-[11px] shrink-0 ${
              isRejected
                ? 'bg-rose-100/80 text-rose-700 border-rose-200'
                : 'bg-amber-100/80 text-amber-700 border-amber-200'
            }`}
          >
            {isRejected ? 'Rejected' : 'Upload Needed'}
          </Badge>
        </div>

        {(doc.notes || doc.rejectionReason) && (
          <p className="p-2.5 mt-3 text-xs border rounded-lg text-slate-600 bg-white/80 border-slate-200/70">
            <strong className="text-slate-800">
              {isRejected ? 'Reason for rejection:' : 'HR note:'}
            </strong>{' '}
            {doc.rejectionReason || doc.notes}
          </p>
        )}
      </div>

      <div className="pt-3 mt-4 border-t border-slate-200/60">
        <input
          type="file"
          id={`file-${id}`}
          className="hidden"
          accept={DEFAULT_DOCUMENT_ACCEPT}
          onChange={(e) => e.target.files?.[0] && onFulfill(doc, e.target.files[0])}
        />
        <Button
          size="sm"
          variant={isRejected ? 'outline' : 'default'}
          className={`w-full h-8 text-xs font-medium rounded-lg cursor-pointer ${
            isRejected
              ? 'border-rose-300 text-rose-700 hover:bg-rose-100/70'
              : 'text-white bg-slate-900 hover:bg-slate-800'
          }`}
          onClick={() => document.getElementById(`file-${id}`)?.click()}
          disabled={uploading}
        >
          <Upload className="w-3.5 h-3.5 mr-1.5" />
          {uploading
            ? 'Uploading...'
            : isRejected
              ? 'Re-upload Corrected Document'
              : 'Submit Requested Document'}
        </Button>
      </div>
    </div>
  );
}
