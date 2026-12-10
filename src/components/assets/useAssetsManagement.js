import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { assetsApi, employeesApi } from "@/api";
import { queryKeys } from "@/constants/queryKeys";
import { toast } from "sonner";
import { Laptop, UserCheck, Clock, CheckCircle2 } from "lucide-react";

const INITIAL_FORM_DATA = {
  catalogItemId: "",
  name: "",
  model: "",
  type: "laptop",
  serialNumber: "",
  specifications: "",
  condition: "good",
  notes: "",
  assignedTo: "none",
};

export function isAssetDisputed(asset) {
  return Boolean(
    asset?.confirmation_status === "disputed" ||
      asset?.confirmationStatus === "disputed" ||
      asset?.is_disputed ||
      asset?.isDisputed
  );
}

export function isAssetConfirmed(asset) {
  return (
    !isAssetDisputed(asset) &&
    Boolean(
      asset?.confirmedByEmployee ||
        asset?.confirmationStatus === "confirmed" ||
        asset?.confirmed_by_employee ||
        asset?.confirmation_status === "confirmed"
    )
  );
}

export function useAssetsManagement() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);
  const [deletingAsset, setDeletingAsset] = useState(null);
  const [resolvingAsset, setResolvingAsset] = useState(null);
  const [resolutionNotes, setResolutionNotes] = useState("");
  const [returningAsset, setReturningAsset] = useState(null);
  const [returnForm, setReturnForm] = useState({
    returnStatus: "returned",
    returnCondition: "good",
    returnNotes: "",
  });
  const [page, setPage] = useState(1);

  const [formData, setFormData] = useState(INITIAL_FORM_DATA);

  const { data: assetsData = [], isLoading: isLoadingAssets } = useQuery({
    queryKey: queryKeys.assets.list(),
    queryFn: async () => {
      const res = await assetsApi.getAssets({ limit: 200 });
      return Array.isArray(res) ? res : res?.data || [];
    },
  });

  const { data: catalogData = [] } = useQuery({
    queryKey: queryKeys.assets.catalog(),
    queryFn: async () => {
      const res = await assetsApi.getCatalog();
      return Array.isArray(res) ? res : res?.data || [];
    },
  });

  const { data: employeesRaw = [] } = useQuery({
    queryKey: queryKeys.employees.allList(),
    queryFn: () => employeesApi.getAllEmployees(),
  });

  const employeesList = useMemo(
    () =>
      (employeesRaw || []).map((e) => ({
        id: e._id || e.id,
        fullName: e.fullName || `${e.firstName || ""} ${e.lastName || ""}`.trim() || e.email,
        email: e.email,
        jobTitle: e.jobTitle || "Team Member",
      })),
    [employeesRaw]
  );

  const invalidateAssets = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.assets.all });
    queryClient.refetchQueries({ queryKey: queryKeys.assets.catalog() });
    queryClient.refetchQueries({ queryKey: queryKeys.assets.list() });
  };

  const resetForm = () => {
    setEditingAsset(null);
    setFormData(INITIAL_FORM_DATA);
  };

  const createAssetMutation = useMutation({
    mutationFn: (data) =>
      assetsApi.createAsset({
        ...(data.catalogItemId ? { catalogItemId: data.catalogItemId } : {}),
        name: data.name,
        model: data.model,
        type: data.type,
        serialNumber: data.serialNumber,
        specifications: data.specifications,
        condition: data.condition,
        notes: data.notes,
        ...(data.assignedTo && data.assignedTo !== "none" ? { assignedTo: data.assignedTo } : {}),
      }),
    onSuccess: () => {
      invalidateAssets();
      toast.success("Asset created and logged successfully");
      setIsFormOpen(false);
      resetForm();
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || err?.message || "Failed to create asset");
    },
  });

  const updateAssetMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const payload = {
        name: data.name,
        model: data.model,
        type: data.type,
        serialNumber: data.serialNumber,
        specifications: data.specifications,
        condition: data.condition,
        notes: data.notes,
      };
      if (data.assignedTo && data.assignedTo !== "none") {
        await assetsApi.assignAsset(id, {
          employeeId: data.assignedTo,
          specifications: data.specifications,
          condition: data.condition,
          serialNumber: data.serialNumber,
          notes: data.notes,
        });
      } else if (editingAsset?.assignedTo) {
        await assetsApi.unassignAsset(id);
      }
      return await assetsApi.updateAsset(id, payload);
    },
    onSuccess: () => {
      invalidateAssets();
      toast.success("Asset updated successfully");
      setIsFormOpen(false);
      resetForm();
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || err?.message || "Failed to update asset");
    },
  });

  const resolveDisputeMutation = useMutation({
    mutationFn: ({ id, notes }) => assetsApi.resolveDispute(id, notes),
    onSuccess: () => {
      invalidateAssets();
      toast.success("Dispute resolved successfully!");
      setResolvingAsset(null);
      setResolutionNotes("");
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || err?.message || "Failed to resolve dispute");
    },
  });

  const deleteAssetMutation = useMutation({
    mutationFn: (id) => assetsApi.deleteAsset(id),
    onSuccess: () => {
      invalidateAssets();
      toast.success("Asset deleted successfully");
      setDeletingAsset(null);
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || err?.message || "Failed to delete asset");
    },
  });

  const markReturnedMutation = useMutation({
    mutationFn: ({ id, data }) => assetsApi.markReturned(id, data),
    onSuccess: (_, variables) => {
      invalidateAssets();
      toast.success(
        variables.data.returnStatus === "pending_return"
          ? "Asset marked as pending return"
          : "Asset marked as returned to stock"
      );
      setReturningAsset(null);
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || err?.message || "Failed to update return status");
    },
  });

  const handleEdit = (asset) => {
    setEditingAsset(asset);
    setFormData({
      catalogItemId:
        asset.catalogItemId?._id ||
        asset.catalogItemId?.id ||
        (typeof asset.catalogItemId === "string" ? asset.catalogItemId : ""),
      name: asset.name || "",
      model: asset.model || "",
      type: asset.type || "laptop",
      serialNumber: asset.serialNumber || "",
      specifications: asset.specifications || "",
      condition: asset.condition || "good",
      notes: asset.notes || "",
      assignedTo: asset.assignedTo?._id || asset.assignedTo?.id || asset.assignedTo || "none",
    });
    setIsFormOpen(true);
  };

  const filteredAssets = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return assetsData.filter((asset) => {
      const disputed = isAssetDisputed(asset);
      const matchesSearch =
        !q ||
        asset.name?.toLowerCase().includes(q) ||
        asset.model?.toLowerCase().includes(q) ||
        asset.serialNumber?.toLowerCase().includes(q) ||
        asset.specifications?.toLowerCase().includes(q) ||
        asset.assignedTo?.fullName?.toLowerCase().includes(q);
      const matchesType =
        selectedType === "all" || asset.type?.toLowerCase() === selectedType.toLowerCase();
      const matchesStatus =
        selectedStatus === "all" ||
        (selectedStatus === "disputed" && disputed) ||
        (selectedStatus === "assigned" && asset.status === "assigned" && !disputed) ||
        (selectedStatus === "available" && asset.status !== "assigned") ||
        (selectedStatus === "pending" &&
          asset.status === "assigned" &&
          !isAssetConfirmed(asset) &&
          !disputed);
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [assetsData, searchTerm, selectedType, selectedStatus]);

  const disputedCount = assetsData.filter(isAssetDisputed).length;
  const assignedCount = assetsData.filter((a) => a.status === "assigned" && a.assignedTo).length;
  const unassignedAssetCount = assetsData.filter(
    (a) => !(a.status === "assigned" && a.assignedTo) && !a.catalogItemId
  ).length;
  const catalogStockCount = catalogData.reduce(
    (sum, item) => sum + (Number(item?.availableQuantity) || 0),
    0
  );
  const availableCount = unassignedAssetCount + catalogStockCount;
  const totalCount = assignedCount + availableCount;
  const pendingConfirmCount = assetsData.filter(
    (a) => a.status === "assigned" && !isAssetConfirmed(a) && !isAssetDisputed(a)
  ).length;

  const paginatedAssets = filteredAssets.slice((page - 1) * 10, page * 10);
  const totalPages = Math.ceil(filteredAssets.length / 10) || 1;

  const metrics = [
    { title: "Total Inventory", value: totalCount, icon: Laptop },
    { title: "Assigned & Active", value: assignedCount, icon: UserCheck },
    { title: "Awaiting Confirmation", value: pendingConfirmCount, icon: Clock },
    { title: "Available in Stock", value: availableCount, icon: CheckCircle2 },
  ];

  return {
    searchTerm, setSearchTerm,
    selectedType, setSelectedType,
    selectedStatus, setSelectedStatus,
    isFormOpen, setIsFormOpen,
    editingAsset, formData, setFormData, resetForm, handleEdit,
    deletingAsset, setDeletingAsset,
    resolvingAsset, setResolvingAsset, resolutionNotes, setResolutionNotes,
    returningAsset, setReturningAsset, returnForm, setReturnForm,
    page, setPage, totalPages,
    isLoadingAssets,
    catalogData,
    employeesList,
    filteredAssets, paginatedAssets,
    disputedCount, metrics,
    isSavingAsset: createAssetMutation.isPending || updateAssetMutation.isPending,
    isResolvingDispute: resolveDisputeMutation.isPending,
    isMarkingReturned: markReturnedMutation.isPending,
    isDeletingAsset: deleteAssetMutation.isPending,
    submitAssetForm: (e) => {
      e.preventDefault();
      if (editingAsset) {
        updateAssetMutation.mutate({ id: editingAsset._id || editingAsset.id, data: formData });
      } else {
        createAssetMutation.mutate(formData);
      }
    },
    confirmResolveDispute: () => {
      if (!resolvingAsset) return;
      resolveDisputeMutation.mutate({ id: resolvingAsset._id || resolvingAsset.id, notes: resolutionNotes });
    },
    confirmDeleteAsset: () => {
      if (!deletingAsset) return;
      deleteAssetMutation.mutate(deletingAsset._id || deletingAsset.id);
    },
    confirmMarkReturned: () => {
      if (!returningAsset) return;
      markReturnedMutation.mutate({
        id: returningAsset._id || returningAsset.id,
        data: returnForm,
      });
    },
  };
}
