import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { approvalsApi, employeesApi } from '@/api';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { CheckCircle2, XCircle, FileText, UserCircle, Loader2, AlertCircle, Eye } from 'lucide-react';
import { toTitleCase } from '@/lib/utils';
import { DocumentPreviewDialog, DocumentThumbnail, getDocumentUrl } from '@/components/documents';

const RejectInline = ({ onReject, className }) => {
  const [reason, setReason] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  if (!isOpen) {
    return (
      <Button variant="outline" size="sm" className={`text-slate-600 hover:text-red-600 hover:bg-red-50 ${className || ""}`} onClick={() => setIsOpen(true)}>
        <XCircle className="w-4 h-4 mr-1" /> Reject
      </Button>
    );
  }

  return (
    <div className="flex flex-col gap-2 bg-slate-50 p-3 rounded-lg border border-slate-200 w-full sm:w-auto mt-2 sm:mt-0">
      <input 
        type="text" 
        className="text-sm px-3 py-1.5 rounded-md border border-slate-300 w-full" 
        placeholder="Reason for rejection..." 
        value={reason}
        onChange={(e) => setReason(e.target.value)}
      />
      <div className="flex gap-2 justify-end">
        <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)}>Cancel</Button>
        <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white" disabled={!reason.trim()} onClick={() => {
          onReject(reason);
          setIsOpen(false);
          setReason("");
        }}>
          Confirm
        </Button>
      </div>
    </div>
  );
};

export default function UnifiedProfileReviewDialog({ 
  open, 
  onOpenChange, 
  employeeName, 
  employeeId,
  isPendingActivation,
  pendingDocs = [],
  pendingProfiles = []
}) {
  const queryClient = useQueryClient();
  const [isApprovingAll, setIsApprovingAll] = useState(false);
  const [previewDocIndex, setPreviewDocIndex] = useState(null);

  const { data: employeeData } = useQuery({
    queryKey: ['employeeDetails', employeeId],
    queryFn: () => employeesApi.getEmployeeById(employeeId),
    enabled: !!employeeId && open,
  });
  
  const empInfo = employeeData;

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['pendingApprovals'] });
    queryClient.refetchQueries({ queryKey: ['pendingApprovals'] });
    queryClient.invalidateQueries({ queryKey: ['pendingApprovalsCount'] });
    queryClient.refetchQueries({ queryKey: ['pendingApprovalsCount'] });
    queryClient.invalidateQueries({ queryKey: ['employees'] });
    queryClient.invalidateQueries({ queryKey: ['employeeDetails'] });
    queryClient.invalidateQueries({ queryKey: ['notifications'] });
  };

  const handleError = (err) => {
    const errMsg = err.response?.data?.message || err.message || "Operation failed.";
    toast.error(errMsg);
  };

  const { mutateAsync: approveEmployee } = useMutation({
    mutationFn: (variables) => approvalsApi.approveEmployee(variables.employeeId || variables.id),
    onSuccess: () => { toast.success("Activation approved!"); invalidate(); },
    onError: handleError
  });

  const { mutateAsync: rejectEmployee } = useMutation({
    mutationFn: (variables) => approvalsApi.rejectEmployee(variables.employeeId || variables.id, variables.reason),
    onSuccess: () => { toast.success("Activation rejected."); invalidate(); onOpenChange(false); },
    onError: handleError
  });

  const { mutateAsync: approveDocument } = useMutation({
    mutationFn: (variables) => approvalsApi.approveDocument(variables.id, variables.notes),
    onSuccess: () => { toast.success("Document approved!"); invalidate(); },
    onError: handleError
  });

  const { mutateAsync: rejectDocument } = useMutation({
    mutationFn: (variables) => approvalsApi.rejectDocument(variables.id, variables.reason),
    onSuccess: () => { toast.success("Document rejected!"); invalidate(); },
    onError: handleError
  });

  const { mutateAsync: approveProfile } = useMutation({
    mutationFn: (variables) => approvalsApi.approveProfileUpdate(variables.id),
    onSuccess: () => { toast.success("Profile update approved!"); invalidate(); },
    onError: handleError
  });

  const { mutateAsync: rejectProfile } = useMutation({
    mutationFn: (variables) => approvalsApi.rejectProfileUpdate(variables.id, variables.reason),
    onSuccess: () => { toast.success("Profile update rejected!"); invalidate(); },
    onError: handleError
  });

  const handleApproveAll = async () => {
    setIsApprovingAll(true);
    try {
      const promises = [];
      if (isPendingActivation) {
        promises.push(approveEmployee({ employeeId }));
      }
      for (const doc of pendingDocs) {
        promises.push(approveDocument({ id: doc.id || doc._id }));
      }
      for (const prof of pendingProfiles) {
        promises.push(approveProfile({ id: prof.id || prof._id }));
      }
      await Promise.allSettled(promises);
      toast.success("All pending actions processed.");
      invalidate();
      onOpenChange(false);
    } catch (e) {
      console.error(e);
      toast.error("Some approvals failed.");
    } finally {
      setIsApprovingAll(false);
    }
  };

  return (
    <>
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl p-0 border-slate-200 shadow-2xl">
        <DialogHeader className="px-6 py-4 border-b border-slate-100 bg-white sticky top-0 z-10">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="font-heading text-lg font-semibold text-slate-900 tracking-tight flex items-center gap-2">
                <UserCircle className="w-5 h-5 text-slate-500" />
                Reviewing: {employeeName}
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500 mt-0.5">
                Unified review for profile activation, data updates, and documents.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="p-6 space-y-8 bg-slate-50/50">
          {/* Activation Step */}
          {isPendingActivation && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 shadow-sm">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-semibold text-amber-900">Pending Activation / Probation</h4>
                  <p className="text-sm text-amber-700 mt-1">
                    This employee's profile is currently pending approval. Activating their account will change their status to onboarding.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Employee Information */}
          {empInfo && (
            <div className="space-y-3">
              <h3 className="font-semibold text-slate-800 flex items-center gap-2 text-lg">
                <UserCircle className="w-5 h-5 text-slate-500" /> 
                Submitted Information
              </h3>
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Phone Number</p>
                  <p className="text-sm text-slate-900 font-medium">{empInfo.phone || '-'}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Personal Email</p>
                  <p className="text-sm text-slate-900 font-medium">{empInfo.privateEmail || '-'}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Date of Birth</p>
                  <p className="text-sm text-slate-900 font-medium">
                    {empInfo.dateOfBirth ? (isNaN(Number(empInfo.dateOfBirth)) ? new Date(empInfo.dateOfBirth) : new Date(Number(empInfo.dateOfBirth))).toLocaleDateString() : '-'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Gender</p>
                  <p className="text-sm text-slate-900 font-medium">{toTitleCase(empInfo.gender) || '-'}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Nationality</p>
                  <p className="text-sm text-slate-900 font-medium capitalize">{empInfo.nationality || '-'}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Marital Status</p>
                  <p className="text-sm text-slate-900 font-medium">{toTitleCase(empInfo.maritalStatus) || '-'}</p>
                </div>
              </div>
            </div>
          )}

          {/* Profile Updates */}
          {pendingProfiles.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-semibold text-slate-800 flex items-center gap-2 text-lg">
                <UserCircle className="w-5 h-5 text-slate-500" /> 
                Data Changes ({pendingProfiles.length})
              </h3>
              <div className="grid gap-3">
                {pendingProfiles.map(update => (
                  <div key={update.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
                    <div>
                      <p className="text-sm text-slate-500 font-medium uppercase tracking-wider">{update.fieldName}</p>
                      <div className="flex items-center gap-2 mt-1 text-sm bg-slate-50 p-2 rounded-lg inline-flex">
                        <span className="text-slate-400 line-through">{update.currentValue || '(empty)'}</span>
                        <span className="text-slate-300">→</span>
                        <span className="text-indigo-600 font-semibold">{update.requestedValue}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-3 sm:mt-0">
                      <RejectInline onReject={(reason) => rejectProfile({ id: update.id, reason, attachmentUrl: "" })} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Documents */}
          {pendingDocs.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-slate-400" />
                Documents ({pendingDocs.length})
              </h3>
              <div className="divide-y divide-slate-100 bg-white border border-slate-200/80 rounded-xl overflow-hidden">
                {pendingDocs.map((doc, idx) => {
                  const docId = doc.id || doc._id;
                  const url = getDocumentUrl(doc);
                  return (
                    <div
                      key={docId || idx}
                      onClick={() => url && setPreviewDocIndex(idx)}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 transition-colors ${
                        url ? 'cursor-pointer hover:bg-slate-50/70' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <DocumentThumbnail
                          doc={doc}
                          size="sm"
                          onClick={
                            url
                              ? (e) => {
                                  e.stopPropagation();
                                  setPreviewDocIndex(idx);
                                }
                              : undefined
                          }
                        />
                        <div className="min-w-0">
                          <h4 className="text-sm font-semibold text-slate-900 truncate">
                            {doc.name || doc.document_name}
                          </h4>
                          <Badge variant="outline" className="mt-1 text-[10px] bg-slate-50 text-slate-600 border-slate-200">
                            {doc.category || 'General'}
                          </Badge>
                        </div>
                      </div>
                      <div
                        className="flex flex-wrap items-center gap-2 self-end sm:self-auto shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {url && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-8 px-3 text-xs rounded-lg border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                            onClick={() => setPreviewDocIndex(idx)}
                          >
                            <Eye className="w-3.5 h-3.5 mr-1.5 text-slate-500" />
                            Preview
                          </Button>
                        )}
                        <RejectInline onReject={(reason) => rejectDocument({ id: docId, reason, attachmentUrl: "" })} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {!isPendingActivation && pendingProfiles.length === 0 && pendingDocs.length === 0 && (
            <div className="text-center p-8 bg-white rounded-xl border border-dashed border-slate-200">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
              <h3 className="font-semibold text-slate-900">All caught up</h3>
              <p className="text-slate-500 text-sm mt-1">There are no more pending actions for this employee.</p>
            </div>
          )}
        </div>

        {/* Footer Action */}
        {(isPendingActivation || pendingDocs.length > 0 || pendingProfiles.length > 0) && (
          <div className="p-4 border-t border-slate-100 bg-white sticky bottom-0 z-10 flex flex-wrap items-center justify-end gap-3 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
            {isPendingActivation && (
              <RejectInline 
                className="px-4 py-2 text-sm font-medium rounded-lg h-auto" 
                onReject={(reason) => rejectEmployee({ employeeId, reason })} 
              />
            )}
            <Button
              className="h-9 px-4 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-lg shadow-sm cursor-pointer"
              onClick={handleApproveAll}
              disabled={isApprovingAll}
            >
              {isApprovingAll ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <CheckCircle2 className="w-4 h-4 mr-1.5" />}
              Approve
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>

    <DocumentPreviewDialog
      documents={pendingDocs}
      activeIndex={previewDocIndex}
      onClose={() => setPreviewDocIndex(null)}
      onNavigate={setPreviewDocIndex}
    />
    </>
  );
}
