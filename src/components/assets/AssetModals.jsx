import React from "react";
import { RotateCcw, SlidersHorizontal, PackageCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { toast } from "sonner";

export default function AssetModals({
  deletingAsset,
  setDeletingAsset,
  isDeletingAsset,
  onConfirmDelete,
  resolvingAsset,
  setResolvingAsset,
  resolutionNotes,
  setResolutionNotes,
  isResolvingDispute,
  onConfirmResolve,
  isConfigOpen,
  setIsConfigOpen,
  assetConfig,
  setAssetConfig,
  onSaveConfig,
  returningAsset,
  setReturningAsset,
  returnForm,
  setReturnForm,
  isMarkingReturned,
  onConfirmMarkReturned,
}) {
  return (
    <>
      <ConfirmationDialog
        open={Boolean(deletingAsset)}
        onOpenChange={(isOpen) => !isOpen && setDeletingAsset(null)}
        title="Delete Hardware Asset?"
        description={`Are you sure you want to permanently remove "${deletingAsset?.name}"? This will wipe its audit logs and assignments.`}
        confirmText="Delete Asset"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeletingAsset}
        onConfirm={onConfirmDelete}
        onCancel={() => setDeletingAsset(null)}
      />

      {/* Resolve Dispute Dialog */}
      <Dialog open={Boolean(resolvingAsset)} onOpenChange={(isOpen) => !isOpen && setResolvingAsset(null)}>
        <DialogContent className="max-w-md bg-white rounded-2xl p-6 border-slate-200/80 shadow-xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-900 font-heading flex items-center gap-2">
              <RotateCcw className="w-5 h-5 text-indigo-600" />
              <span>Resolve Asset Dispute</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 mt-1">
              Reconcile reported issue with {resolvingAsset?.assignedTo?.fullName || "Employee"} for {resolvingAsset?.name}.
            </DialogDescription>
          </DialogHeader>

          {resolvingAsset && (
            <div className="my-2 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs space-y-1">
              <span className="text-[10px] font-bold text-rose-800 uppercase tracking-wider block">
                Employee&apos;s Dispute Reason:
              </span>
              <p className="text-rose-950 font-medium">
                &ldquo;{resolvingAsset.dispute_reason || resolvingAsset.disputeReason || "No details provided"}&rdquo;
              </p>
            </div>
          )}

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700">Resolution Notes</Label>
            <Textarea
              placeholder="e.g. Verified serial number with employee or replaced adapter..."
              value={resolutionNotes}
              onChange={(e) => setResolutionNotes(e.target.value)}
              rows={3}
              className="text-xs resize-none bg-slate-50 border-slate-200 focus:bg-white rounded-lg"
            />
          </div>

          <DialogFooter className="mt-5 flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setResolvingAsset(null)}
              className="text-xs h-9 rounded-lg"
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={isResolvingDispute}
              onClick={onConfirmResolve}
              className="text-xs h-9 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer"
            >
              {isResolvingDispute ? "Resolving..." : "Mark Resolved & Confirmed"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Assets Configuration Modal */}
      <Dialog open={isConfigOpen} onOpenChange={setIsConfigOpen}>
        <DialogContent className="max-w-md bg-white rounded-2xl p-6 border-slate-200/80 shadow-xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
              <span>Assets Configuration</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Configure default asset tracking and assignment rules.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">Asset Tag Prefix</Label>
              <Input
                value={assetConfig.autoAssignPrefix}
                onChange={(e) => setAssetConfig((prev) => ({ ...prev, autoAssignPrefix: e.target.value }))}
                placeholder="e.g. AST-"
                className="text-xs h-9 bg-slate-50 border-slate-200 rounded-lg"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">Default Condition</Label>
              <Select
                value={assetConfig.defaultCondition}
                onValueChange={(val) => setAssetConfig((prev) => ({ ...prev, defaultCondition: val }))}
              >
                <SelectTrigger className="text-xs h-9 bg-slate-50 border-slate-200 rounded-lg">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="text-xs">
                  <SelectItem value="excellent">Brand New / Excellent</SelectItem>
                  <SelectItem value="good">Good Condition</SelectItem>
                  <SelectItem value="fair">Fair / Used</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50/60 cursor-pointer">
              <div>
                <p className="text-xs font-semibold text-slate-800">Require Employee Acknowledgment</p>
                <p className="text-[11px] text-slate-500">Employees must confirm receipt of assigned equipment.</p>
              </div>
              <input
                type="checkbox"
                checked={assetConfig.requireAcknowledgment}
                onChange={(e) =>
                  setAssetConfig((prev) => ({ ...prev, requireAcknowledgment: e.target.checked }))
                }
                className="h-4 w-4 accent-indigo-600 rounded"
              />
            </label>
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsConfigOpen(false)}
              className="text-xs h-9 rounded-lg"
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => {
                onSaveConfig(assetConfig);
                setIsConfigOpen(false);
                toast.success("Assets configuration saved");
              }}
              className="text-xs h-9 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold"
            >
              Save Configuration
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Mark Return / Pending Return Modal */}
      <Dialog open={Boolean(returningAsset)} onOpenChange={(isOpen) => !isOpen && setReturningAsset(null)}>
        <DialogContent className="max-w-md bg-white rounded-2xl p-6 border-slate-200/80 shadow-xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-900 font-heading flex items-center gap-2">
              <PackageCheck className="w-5 h-5 text-indigo-600" />
              <span>Asset Return Status</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 mt-1">
              Record return status and condition for {returningAsset?.name}.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">Return Status</Label>
              <Select
                value={returnForm.returnStatus}
                onValueChange={(val) => setReturnForm((prev) => ({ ...prev, returnStatus: val }))}
              >
                <SelectTrigger className="text-xs h-9 bg-slate-50 border-slate-200 rounded-lg">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="text-xs">
                  <SelectItem value="pending_return">Pending Return</SelectItem>
                  <SelectItem value="returned">Returned to Stock</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">Condition on Return</Label>
              <Select
                value={returnForm.returnCondition}
                onValueChange={(val) => setReturnForm((prev) => ({ ...prev, returnCondition: val }))}
              >
                <SelectTrigger className="text-xs h-9 bg-slate-50 border-slate-200 rounded-lg">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="text-xs">
                  <SelectItem value="excellent">Excellent</SelectItem>
                  <SelectItem value="good">Good</SelectItem>
                  <SelectItem value="fair">Fair / Used</SelectItem>
                  <SelectItem value="poor">Damaged / Needs Repair</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">Return Notes</Label>
              <Textarea
                placeholder="e.g. Returned with charger, no screen scratches..."
                value={returnForm.returnNotes}
                onChange={(e) => setReturnForm((prev) => ({ ...prev, returnNotes: e.target.value }))}
                rows={2}
                className="text-xs resize-none bg-slate-50 border-slate-200 rounded-lg"
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setReturningAsset(null)}
              className="text-xs h-9 rounded-lg"
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={isMarkingReturned}
              onClick={onConfirmMarkReturned}
              className="text-xs h-9 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer"
            >
              {isMarkingReturned ? "Updating..." : "Save Return Status"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
