import React from "react";
import { useSearchParams } from "react-router-dom";
import { Plus, SlidersHorizontal, ArrowUpRight, Laptop, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CardSpotlight } from "@/components/ui/card-spotlight";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useAssetsManagement } from "@/components/assets/useAssetsManagement";
import AssetInventoryList from "@/components/assets/AssetInventoryList";
import AssetFormModal from "@/components/assets/AssetFormModal";
import AssetModals from "@/components/assets/AssetModals";
import AssetCatalogTab from "@/components/assets/AssetCatalogTab";

export default function SettingsAssets() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") === "catalog" ? "catalog" : "inventory";
  const vm = useAssetsManagement();

  const handleTabChange = (tab) => {
    setSearchParams(tab === "catalog" ? { tab: "catalog" } : {}, { replace: true });
  };

  const handleIssueFromCatalog = (catalogItem) => {
    vm.resetForm();
    vm.setFormData((prev) => ({
      ...prev,
      name: catalogItem.name || "",
      type: catalogItem.type || "laptop",
      notes: catalogItem.description || "",
    }));
    vm.setIsFormOpen(true);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8 font-sans text-slate-900">
      {/* Header */}
      <header className="flex flex-col gap-4 border-b border-slate-200/80 pb-5 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-slate-900">
            Assets Management
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Manage assigned hardware, employee receipt confirmations, and onboarding catalog stock.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <Button
            variant="outline"
            onClick={() => vm.setIsConfigOpen(true)}
            className="h-9 px-3.5 text-xs font-medium rounded-lg gap-1.5 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Configure</span>
          </Button>
          <Button
            onClick={() => {
              vm.resetForm();
              vm.setIsFormOpen(true);
            }}
            className="h-9 px-4 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-lg shadow-sm gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add & Assign Asset</span>
          </Button>
        </div>
      </header>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
        <TabsList className="bg-slate-100/90 p-1 rounded-xl border border-slate-200/70">
          <TabsTrigger value="inventory" className="text-xs font-medium gap-1.5 px-4 rounded-lg cursor-pointer">
            <Laptop className="w-3.5 h-3.5" />
            Inventory & Assignments
          </TabsTrigger>
          <TabsTrigger value="catalog" className="text-xs font-medium gap-1.5 px-4 rounded-lg cursor-pointer">
            <Package className="w-3.5 h-3.5" />
            Catalog & Stock
          </TabsTrigger>
        </TabsList>

        <TabsContent value="inventory" className="space-y-6 mt-0">
          {/* KPI Spotlight Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
            {vm.metrics.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="group block focus:outline-none">
                  <CardSpotlight
                    radius={280}
                    color="rgba(79, 70, 229, 0.06)"
                    borderColor="rgba(79, 70, 229, 0.25)"
                    className="h-full p-4 sm:p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md border-slate-200/80 bg-white rounded-xl"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700 group-hover:bg-slate-900 group-hover:text-white transition-colors">
                        <Icon className="w-4 h-4" />
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-slate-600 transition-colors" />
                    </div>

                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">
                      {item.title}
                    </p>
                    <span className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 font-heading">
                      {item.value}
                    </span>
                  </CardSpotlight>
                </div>
              );
            })}
          </div>

          <AssetInventoryList
            assets={vm.paginatedAssets}
            totalFilteredCount={vm.filteredAssets.length}
            isLoading={vm.isLoadingAssets}
            searchTerm={vm.searchTerm}
            setSearchTerm={vm.setSearchTerm}
            selectedType={vm.selectedType}
            setSelectedType={vm.setSelectedType}
            selectedStatus={vm.selectedStatus}
            setSelectedStatus={vm.setSelectedStatus}
            disputedCount={vm.disputedCount}
            page={vm.page}
            setPage={vm.setPage}
            totalPages={vm.totalPages}
            onEdit={vm.handleEdit}
            onDelete={vm.setDeletingAsset}
            onResolveDispute={(asset) => {
              vm.setResolvingAsset(asset);
              vm.setResolutionNotes("");
            }}
            onMarkReturn={(asset) => {
              vm.setReturnForm({
                returnStatus: "returned",
                returnCondition: asset.condition || "good",
                returnNotes: "",
              });
              vm.setReturningAsset(asset);
            }}
          />
        </TabsContent>

        <TabsContent value="catalog" className="mt-0">
          <AssetCatalogTab onIssueFromCatalog={handleIssueFromCatalog} />
        </TabsContent>
      </Tabs>

      {/* Modals */}
      <AssetFormModal
        open={vm.isFormOpen}
        onOpenChange={vm.setIsFormOpen}
        editingAsset={vm.editingAsset}
        formData={vm.formData}
        setFormData={vm.setFormData}
        employeesList={vm.employeesList}
        isSaving={vm.isSavingAsset}
        onSubmit={vm.submitAssetForm}
      />

      <AssetModals
        deletingAsset={vm.deletingAsset}
        setDeletingAsset={vm.setDeletingAsset}
        isDeletingAsset={vm.isDeletingAsset}
        onConfirmDelete={vm.confirmDeleteAsset}
        resolvingAsset={vm.resolvingAsset}
        setResolvingAsset={vm.setResolvingAsset}
        resolutionNotes={vm.resolutionNotes}
        setResolutionNotes={vm.setResolutionNotes}
        isResolvingDispute={vm.isResolvingDispute}
        onConfirmResolve={vm.confirmResolveDispute}
        isConfigOpen={vm.isConfigOpen}
        setIsConfigOpen={vm.setIsConfigOpen}
        assetConfig={vm.assetConfig}
        setAssetConfig={vm.setAssetConfig}
        onSaveConfig={vm.saveAssetConfig}
        returningAsset={vm.returningAsset}
        setReturningAsset={vm.setReturningAsset}
        returnForm={vm.returnForm}
        setReturnForm={vm.setReturnForm}
        isMarkingReturned={vm.isMarkingReturned}
        onConfirmMarkReturned={vm.confirmMarkReturned}
      />
    </div>
  );
}
