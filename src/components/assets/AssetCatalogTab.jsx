import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2, Send } from "lucide-react";
import { assetsApi } from "@/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import { queryKeys } from "@/constants/queryKeys";
import { ASSET_TYPES, formatAssetApiError } from "@/constants/assetTypes";

const EMPTY_FORM = { name: "", type: "", description: "", availableQuantity: "0" };

function getCatalogList(response) {
  const list = Array.isArray(response) ? response : response?.data;
  return Array.isArray(list) ? list : [];
}

export default function AssetCatalogTab({ onIssueFromCatalog }) {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);

  const { data: catalog = [], isLoading, isError } = useQuery({
    queryKey: queryKeys.assets.catalog(),
    queryFn: async () => getCatalogList(await assetsApi.getCatalog()),
  });

  const saveMutation = useMutation({
    mutationFn: async (payload) => {
      if (editingItem) {
        return assetsApi.updateCatalogItem(editingItem._id || editingItem.id, payload);
      }
      return assetsApi.createCatalogItem(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.assets.all });
      queryClient.refetchQueries({ queryKey: queryKeys.assets.catalog() });
      toast.success(editingItem ? "Catalog item updated." : "Catalog item added.");
      setDialogOpen(false);
      setEditingItem(null);
      setFormData(EMPTY_FORM);
    },
    onError: (error) => toast.error(formatAssetApiError(error, "Unable to save catalog item.")),
  });

  const deleteMutation = useMutation({
    mutationFn: (item) => assetsApi.deleteCatalogItem(item._id || item.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.assets.all });
      queryClient.refetchQueries({ queryKey: queryKeys.assets.catalog() });
      toast.success("Catalog item deleted.");
      setDeletingItem(null);
    },
    onError: (error) => toast.error(formatAssetApiError(error, "Unable to delete catalog item.")),
  });

  const openCreateDialog = () => {
    setEditingItem(null);
    setFormData(EMPTY_FORM);
    setDialogOpen(true);
  };

  const openEditDialog = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name || "",
      type: item.type || "",
      description: item.description || "",
      availableQuantity: String(item.availableQuantity ?? 0),
    });
    setDialogOpen(true);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const quantity = Number(formData.availableQuantity);
    if (!formData.name.trim() || !formData.type.trim()) {
      toast.error("Enter an asset name and type.");
      return;
    }
    if (!Number.isInteger(quantity) || quantity < 0) {
      toast.error("Available quantity must be a whole number of zero or more.");
      return;
    }
    saveMutation.mutate({
      name: formData.name.trim(),
      type: formData.type.trim(),
      description: formData.description.trim(),
      availableQuantity: quantity,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <p className="text-xs text-slate-500">
          Maintain equipment types and available stock for onboarding templates.
        </p>
        <Button onClick={openCreateDialog} size="sm" className="h-9 px-3.5 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-lg gap-1.5 cursor-pointer shrink-0">
          <Plus className="h-3.5 w-3.5" />
          Add catalog item
        </Button>
      </div>

      <section className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <Table className="min-w-[640px]">
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="text-right">Available</TableHead>
              <TableHead className="w-32 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={5} className="py-10 text-center text-slate-500">Loading catalog…</TableCell></TableRow>
            ) : isError ? (
              <TableRow><TableCell colSpan={5} className="py-10 text-center text-rose-600">Unable to load the asset catalog. Refresh to try again.</TableCell></TableRow>
            ) : catalog.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-12 text-center">
                  <p className="font-medium text-slate-800">No catalog items yet</p>
                  <p className="mt-1 text-sm text-slate-500">Add equipment to make it available in onboarding templates.</p>
                </TableCell>
              </TableRow>
            ) : catalog.map((item) => (
              <TableRow key={item._id || item.id}>
                <TableCell className="font-medium text-slate-900">{item.name}</TableCell>
                <TableCell className="capitalize">{item.type}</TableCell>
                <TableCell className="max-w-sm truncate text-slate-500">{item.description || "—"}</TableCell>
                <TableCell className="text-right tabular-nums">{item.availableQuantity ?? 0}</TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    {onIssueFromCatalog && (
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Issue ${item.name}`}
                        title="Issue device from catalog"
                        onClick={() => onIssueFromCatalog(item)}
                        className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50"
                      >
                        <Send className="h-3.5 w-3.5" />
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" aria-label={`Edit ${item.name}`} onClick={() => openEditDialog(item)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" aria-label={`Delete ${item.name}`} onClick={() => setDeletingItem(item)}>
                      <Trash2 className="h-4 w-4 text-rose-600" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingItem ? "Edit catalog item" : "Add catalog item"}</DialogTitle>
            <DialogDescription>Set the equipment details and current available stock.</DialogDescription>
          </DialogHeader>
          <form id="asset-catalog-form" onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="catalog-name">Name</Label>
                <Input id="catalog-name" value={formData.name} required onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="catalog-type">Type</Label>
                <Select
                  value={formData.type}
                  onValueChange={(type) => setFormData((prev) => ({ ...prev, type }))}
                >
                  <SelectTrigger id="catalog-type" aria-label="Type">
                    <SelectValue placeholder="Select asset type" />
                  </SelectTrigger>
                  <SelectContent>
                    {ASSET_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="catalog-description">Description</Label>
              <Textarea id="catalog-description" value={formData.description} onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))} rows={3} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="catalog-quantity">Available quantity</Label>
              <Input id="catalog-quantity" type="number" min="0" step="1" value={formData.availableQuantity} onChange={(e) => setFormData((prev) => ({ ...prev, availableQuantity: e.target.value }))} required />
            </div>
          </form>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button type="submit" form="asset-catalog-form" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? "Saving…" : editingItem ? "Save changes" : "Add item"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmationDialog
        open={Boolean(deletingItem)}
        onOpenChange={(open) => !open && setDeletingItem(null)}
        title="Delete catalog item?"
        description={`${deletingItem?.name} will no longer be available for onboarding templates. Existing asset assignments are not changed.`}
        confirmText={deleteMutation.isPending ? "Deleting…" : "Delete"}
        cancelText="Cancel"
        variant="danger"
        isLoading={deleteMutation.isPending}
        onConfirm={() => {
          if (deletingItem) deleteMutation.mutate(deletingItem);
        }}
        onCancel={() => setDeletingItem(null)}
      />
    </div>
  );
}
