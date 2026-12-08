import React from "react";
import { ShieldCheck } from "lucide-react";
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
  employeesList = [],
  isSaving,
  onSubmit,
}) {
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onOpenChange(false)}>
      <DialogContent className="max-w-lg bg-white rounded-2xl p-6 border-slate-200/80 shadow-xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-slate-900 font-heading flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-600" />
            <span>{editingAsset ? "Edit Hardware Details" : "Register & Issue Equipment"}</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500 mt-0.5">
            Enter device details and assign to an employee.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4 pt-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">Name *</Label>
              <Input
                placeholder="e.g. MacBook Pro 16-inch"
                value={formData.name}
                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                required
                className="text-xs h-9 bg-slate-50 border-slate-200 focus:bg-white rounded-lg"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">Model</Label>
              <Input
                placeholder="e.g. M3 Max 2024"
                value={formData.model}
                onChange={(e) => setFormData((prev) => ({ ...prev, model: e.target.value }))}
                className="text-xs h-9 bg-slate-50 border-slate-200 focus:bg-white rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">Type</Label>
              <Select
                value={formData.type}
                onValueChange={(val) => setFormData((prev) => ({ ...prev, type: val }))}
              >
                <SelectTrigger className="text-xs h-9 bg-slate-50 border-slate-200 focus:bg-white rounded-lg">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="text-xs">
                  <SelectItem value="laptop">Laptop</SelectItem>
                  <SelectItem value="phone">Smartphone</SelectItem>
                  <SelectItem value="id_card">ID Badge / Access Card</SelectItem>
                  <SelectItem value="modem">Modem / MiFi / Hotspot</SelectItem>
                  <SelectItem value="monitor">External Monitor</SelectItem>
                  <SelectItem value="tablet">Tablet / iPad</SelectItem>
                  <SelectItem value="equipment">Work Tool / Other Gear</SelectItem>
                </SelectContent>
              </Select>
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
              disabled={isSaving}
              className="text-xs h-9 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer"
            >
              {isSaving ? "Saving..." : editingAsset ? "Save Changes" : "Register & Assign"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
