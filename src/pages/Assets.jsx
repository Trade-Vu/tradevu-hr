import React from "react";
import { Plus, SlidersHorizontal, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CardSpotlight } from "@/components/ui/card-spotlight";
import { useAssetsManagement } from "@/components/assets/useAssetsManagement";
import AssetInventoryList from "@/components/assets/AssetInventoryList";
import AssetFormModal from "@/components/assets/AssetFormModal";
import AssetModals from "@/components/assets/AssetModals";

export default function Assets() {
  const vm = useAssetsManagement();

  return (
    <div className="p-4 sm:p-6 lg:p-8 mx-auto space-y-6 sm:space-y-8 max-w-7xl font-sans text-slate-900">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200/70">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Asset & Hardware Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Issue, track, and monitor company equipment and inspect employee receipt confirmations.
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
      </div>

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

      {/* Inventory List */}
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

      {/* Add / Edit Modal */}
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

      {/* Delete, Dispute & Config Modals */}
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
