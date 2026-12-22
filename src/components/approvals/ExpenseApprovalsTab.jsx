import React, { useState } from "react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { CheckCircle2, Eye, Loader2, Receipt, XCircle } from "lucide-react";
import DocumentPreviewDialog from "@/components/documents/DocumentPreviewDialog";
import { EmployeeAvatar, EmptyState, formatRelativeAge } from "./ApprovalsUIComponents";

const getEmployeeName = (claim) =>
  claim.employee?.fullName ||
  claim.employeeId?.fullName ||
  claim.employeeId?.employeeCode ||
  "Employee";

export default function ExpenseApprovalsTab({
  expenses = [],
  onApprove,
  onReject,
  isApproving = false,
  isRejecting = false,
  canReview = true,
  searchQuery = "",
}) {
  const [previewDoc, setPreviewDoc] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const handleConfirmReject = () => {
    if (!rejectTarget || !onReject || !rejectionReason.trim()) return;
    onReject({ id: rejectTarget._id || rejectTarget.id, reason: rejectionReason.trim() });
    setRejectTarget(null);
    setRejectionReason("");
  };

  if (expenses.length === 0) {
    return <EmptyState message="No expense claims pending." icon={Receipt} />;
  }

  const q = searchQuery.trim().toLowerCase();
  const visible = q
    ? expenses.filter((c) =>
        [getEmployeeName(c), c.expenseType, c.description]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(q)
      )
    : expenses;

  if (visible.length === 0) {
    return <EmptyState message="No expense claims match your search." icon={Receipt} />;
  }

  return (
    <>
      <div className="rounded-xl border border-slate-200/80 bg-white divide-y divide-slate-100 overflow-hidden">
        {visible.map((claim) => {
          const claimId = claim._id || claim.id;
          const name = getEmployeeName(claim);
          const age = formatRelativeAge(claim.createdAt);

          return (
            <div
              key={claimId}
              className="flex flex-col md:flex-row md:items-center justify-between gap-3 px-4 py-3.5 hover:bg-slate-50/70 transition-colors"
            >
              <div className="flex items-start gap-3 min-w-0">
                <EmployeeAvatar name={name} />
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-sm font-semibold text-slate-900 truncate">{name}</h4>
                    {claim.expenseType && (
                      <span className="capitalize text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                        {claim.expenseType}
                      </span>
                    )}
                    {age && <span className="text-[11px] text-slate-400">{age}</span>}
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-1">
                    {claim.description || "No description provided."}
                  </p>
                  <div className="flex items-center gap-2 text-[11px] text-slate-400">
                    <span>{claim.date ? format(new Date(claim.date), "MMM d, yyyy") : "—"}</span>
                    {claim.receiptUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewDoc({
                            fileUrl: claim.receiptUrl,
                            title: `Receipt · ${name}`,
                            category: "Expense Receipt",
                          })
                        }
                        className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                      >
                        <Eye className="w-3 h-3" /> Receipt
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-4 shrink-0">
                <span className="text-sm font-semibold text-slate-900 tabular-nums">
                  ₦{(claim.amount || 0).toLocaleString()}
                  <span className="ml-1 text-[11px] font-normal text-slate-400">{claim.currency || "NGN"}</span>
                </span>

                {canReview && (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isRejecting}
                      onClick={() => {
                        setRejectTarget(claim);
                        setRejectionReason("");
                      }}
                      className="h-8 px-3 text-xs rounded-lg text-rose-600 border-rose-200 hover:bg-rose-50 gap-1.5 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </Button>
                    <Button
                      size="sm"
                      disabled={isApproving}
                      onClick={() => onApprove(claimId)}
                      className="h-8 px-3.5 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-white gap-1.5 cursor-pointer"
                    >
                      {isApproving ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      Approve
                    </Button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <DocumentPreviewDialog
        document={previewDoc}
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
      />

      <Dialog open={!!rejectTarget} onOpenChange={(open) => !open && setRejectTarget(null)}>
        <DialogContent className="sm:max-w-md rounded-2xl border-slate-200">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-slate-900">Reject expense claim</DialogTitle>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="rejection-reason" className="text-xs font-medium text-slate-700">
              Reason (shared with {rejectTarget ? getEmployeeName(rejectTarget) : "the employee"})
            </Label>
            <Textarea
              id="rejection-reason"
              placeholder="e.g. Missing valid receipt"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="text-xs min-h-[88px] rounded-xl"
            />
          </div>
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setRejectTarget(null)}
              className="h-8 text-xs rounded-lg border-slate-200 cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={isRejecting || !rejectionReason.trim()}
              onClick={handleConfirmReject}
              className="h-8 text-xs rounded-lg bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
            >
              {isRejecting ? "Rejecting..." : "Confirm Rejection"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
