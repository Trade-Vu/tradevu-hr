import React from "react";
import { ShieldCheck, Package } from "lucide-react";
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

export default function AssetFormModal({
  open,
  onOpenChange,
  editingAsset,
  formData,
  setFormData,
  catalogItems = [],
  employeesList = [],
  isSaving,
  onSubmit,
  onGoToCatalog,
}) {
  const isEditing = Boolean(editingAsset);
  const selectedCatalogItem = catalogItems.find(
    (item) => (item._id || item.id) === formData.catalogItemId
  );
  const hasCatalogItems = catalogItems.length > 0;
  const canSubmit = isEditing
    ? Boolean(formData.name?.trim())
    : Boolean(formData.catalogItemId && (selectedCatalogItem?.availableQuantity ?? 0) > 0);

  const handleSelectCatalogItem = (catalogItemId) => {
    const item = catalogItems.find((c) => (c._id || c.id) === catalogItemId);
    if (!item) return;
    setFormData((prev) => ({
      ...prev,
      catalogItemId,
      name: item.name || "",
      type: item.type || "laptop",
    }));
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onOpenChange(false)}>
      <DialogContent className="max-w-lg bg-white rounded-2xl p-6 border-slate-200/80 shadow-xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-slate-900 font-heading flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-600" />
            <span>{isEditing ? "Edit Hardware Details" : "Issue Equipment from Stock"}</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500 mt-0.5">
            {isEditing
              ? "Update device details or assignment."
              : "Select tracked equipment from Catalog & Stock and assign to an employee."}
          </DialogDescription>
        </DialogHeader>

        {!isEditing && !hasCatalogItems ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 mx-auto">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">No items in Catalog & Stock</p>
              <p className="text-xs text-slate-500 mt-1">
                Add equipment to your catalog first before issuing it to employees.
              </p>
            </div>
            {onGoToCatalog && (
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  onOpenChange(false);
                  onGoToCatalog();
                }}
                className="h-9 px-4 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-lg cursor-pointer"
              >
                Go to Catalog & Stock
              </Button>
            )}
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4 pt-2">
            {/* Catalog Item Selector (Create) or Read-only Equipment Info (Edit) */}
            {!isEditing ? (
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">Equipment (from Stock) *</Label>
                <Select
                  value={formData.catalogItemId || ""}
                  onValueChange={handleSelectCatalogItem}
                >
                  <SelectTrigger className="text-xs h-9 bg-slate-50 border-slate-200 focus:bg-white rounded-lg">
                    <SelectValue placeholder="Select catalog equipment" />
                  </SelectTrigger>
                  <SelectContent className="text-xs">
                    {catalogItems.map((item) => {
                      const id = item._id || item.id;
                      const qty = item.availableQuantity ?? 0;
                      return (
                        <SelectItem key={id} value={id} disabled={qty <= 0}>
                          {item.name} · {item.type} ({qty > 0 ? `${qty} in stock` : "Out of stock"})
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">Name *</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                    required
                    className="text-xs h-9 bg-slate-50 border-slate-200 focus:bg-white rounded-lg"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">Type</Label>
                  <Input
                    value={formData.type}
                    disabled
                    className="text-xs h-9 bg-slate-100 border-slate-200 rounded-lg capitalize"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">Model</Label>
                <Input
                  placeholder="e.g. M3 Max 2024"
                  value={formData.model}
                  onChange={(e) => setFormData((prev) => ({ ...prev, model: e.target.value }))}
                  className="text-xs h-9 bg-slate-50 border-slate-200 focus:bg-white rounded-lg"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">Serial Number</Label>
                <Input
                  placeholder="e.g. C02G45XPQ05D"
                  value={formData.serialNumber}
                  onChange={(e) => setFormData((prev) => ({ ...prev, serialNumber: e.target.value }))}
                  className="text-xs h-9 font-mono bg-slate-50 border-slate-200 focus:bg-white rounded-lg"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">Specifications</Label>
              <Input
                placeholder="e.g. 36GB RAM, 1TB SSD, Space Black"
                value={formData.specifications}
                onChange={(e) => setFormData((prev) => ({ ...prev, specifications: e.target.value }))}
                className="text-xs h-9 bg-slate-50 border-slate-200 focus:bg-white rounded-lg"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">Condition</Label>
                <Select
                  value={formData.condition}
                  onValueChange={(val) => setFormData((prev) => ({ ...prev, condition: val }))}
                >
                  <SelectTrigger className="text-xs h-9 bg-slate-50 border-slate-200 focus:bg-white rounded-lg">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="text-xs">
                    <SelectItem value="excellent">Brand New / Excellent</SelectItem>
                    <SelectItem value="good">Good Condition</SelectItem>
                    <SelectItem value="fair">Fair / Used</SelectItem>
                    <SelectItem value="poor">Maintenance Needed</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">Assign To</Label>
                <Select
                  value={formData.assignedTo}
                  onValueChange={(val) => setFormData((prev) => ({ ...prev, assignedTo: val }))}
                >
                  <SelectTrigger className="text-xs h-9 bg-slate-50 border-slate-200 focus:bg-white rounded-lg">
                    <SelectValue placeholder="Keep Unassigned" />
                  </SelectTrigger>
                  <SelectContent className="text-xs max-h-56">
                    <SelectItem value="none">Unassigned / In Stock</SelectItem>
                    {employeesList.map((emp) => (
                      <SelectItem key={emp.id} value={emp.id}>
                        {emp.fullName} ({emp.jobTitle})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">Notes</Label>
              <Textarea
                placeholder="e.g. Issued with power adapter and carrying bag."
                value={formData.notes}
                onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
                className="text-xs resize-none h-18 bg-slate-50 border-slate-200 focus:bg-white rounded-lg"
              />
            </div>

            <DialogFooter className="mt-5 flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onOpenChange(false)}
                className="text-xs h-9 rounded-lg"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isSaving || !canSubmit}
                className="text-xs h-9 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer"
              >
                {isSaving ? "Saving..." : isEditing ? "Save Changes" : "Issue Equipment"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
