import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Laptop, Trash2 } from "lucide-react";
import { assetsApi } from "@/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "react-router-dom";
import { PAGE_ROUTES } from "@/constants/pageRoutes";
import { queryKeys } from "@/constants/queryKeys";

const SELECT_PLACEHOLDER = "__choose_asset__";

function getCatalogList(response) {
  const list = Array.isArray(response) ? response : response?.data;
  return Array.isArray(list) ? list : [];
}

export default function TemplateAssetRequirements({ formData, setFormData }) {
  const { data: catalog = [], isLoading, isError } = useQuery({
    queryKey: queryKeys.assets.catalog(),
    queryFn: async () => getCatalogList(await assetsApi.getCatalog()),
  });

  const selectedIds = new Set((formData.assets || []).map((asset) => asset.catalogItemId));
  const availableItems = catalog.filter((item) => !selectedIds.has(item._id || item.id));

  const addAsset = (catalogItemId) => {
    if (!catalogItemId || catalogItemId === SELECT_PLACEHOLDER) return;
    setFormData((previous) => ({
      ...previous,
      assets: [...(previous.assets || []), { catalogItemId, quantity: 1 }],
    }));
  };

  const updateQuantity = (catalogItemId, quantity) => {
    setFormData((previous) => ({
      ...previous,
      assets: (previous.assets || []).map((asset) =>
        asset.catalogItemId === catalogItemId ? { ...asset, quantity } : asset
      ),
    }));
  };

  const removeAsset = (catalogItemId) => {
    setFormData((previous) => ({
      ...previous,
      assets: (previous.assets || []).filter((asset) => asset.catalogItemId !== catalogItemId),
    }));
  };

  return (
    <section className="space-y-5 rounded-xl border border-slate-200/90 bg-white p-5 shadow-2xs sm:p-6">
      <header className="flex items-start gap-3 border-b border-slate-100 pb-3">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-cyan-100 bg-cyan-50 text-cyan-700">
          <Laptop className="h-4 w-4" />
        </div>
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-slate-900">Required Equipment</h2>
          <p className="mt-0.5 text-xs text-slate-500">Specify assets and quantities to reserve when this template is used.</p>
        </div>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Select onValueChange={addAsset} value={SELECT_PLACEHOLDER}>
          <SelectTrigger aria-label="Select catalog asset" className="w-full sm:max-w-md">
            <SelectValue placeholder={isLoading ? "Loading assets…" : "Choose catalog asset"} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={SELECT_PLACEHOLDER} disabled>
              {isLoading ? "Loading assets…" : isError ? "Unable to load assets" : availableItems.length ? "Choose catalog asset" : "No more assets available"}
            </SelectItem>
            {availableItems.map((item) => {
              const id = item._id || item.id;
              return <SelectItem key={id} value={id}>{item.name} · {item.type}</SelectItem>;
            })}
          </SelectContent>
        </Select>
      </div>

      {formData.assets?.length ? (
        <div className="space-y-2">
          {formData.assets.map((asset) => {
            const catalogItem = catalog.find((item) => (item._id || item.id) === asset.catalogItemId);
            const availableQty = catalogItem?.availableQuantity ?? 0;
            const requestedQty = Number(asset.quantity) || 0;
            const hasStockShortfall = catalogItem && requestedQty > availableQty;
            return (
              <div key={asset.catalogItemId} className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 p-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="truncate text-sm font-medium text-slate-900">{catalogItem?.name || "Catalog asset"}</p>
                    {hasStockShortfall && (
                      <span className="rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                        Exceeds stock ({availableQty} available)
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    {catalogItem ? `${catalogItem.type} · ${availableQty} currently available` : `Asset ID: ${asset.catalogItemId}`}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Label htmlFor={`asset-quantity-${asset.catalogItemId}`} className="text-xs text-slate-600">Quantity</Label>
                  <Input
                    id={`asset-quantity-${asset.catalogItemId}`}
                    type="number"
                    min="1"
                    step="1"
                    value={asset.quantity}
                    onChange={(event) => updateQuantity(asset.catalogItemId, event.target.value)}
                    className="h-9 w-20"
                  />
                </div>
                <Button type="button" variant="ghost" size="icon" aria-label={`Remove ${catalogItem?.name || "asset"}`} onClick={() => removeAsset(asset.catalogItemId)}>
                  <Trash2 className="h-4 w-4 text-rose-600" />
                </Button>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-slate-200 p-4 text-center text-sm text-slate-500">No equipment requirements selected.</p>
      )}

      {isError ? (
        <p role="alert" className="text-xs text-rose-600">Unable to load the asset catalog. Try again before saving this template.</p>
      ) : catalog.length === 0 && !isLoading && (
        <p className="text-xs text-slate-500">
          Add equipment in <Link to={PAGE_ROUTES.SETTINGS_ASSETS} className="font-medium text-indigo-600 underline">Settings → Assets</Link> first.
        </p>
      )}

      <div className="flex items-start justify-between gap-4 rounded-lg border border-amber-200 bg-amber-50/70 p-4">
        <div className="space-y-1">
          <Label htmlFor="allow-onboarding-without-stock" className="cursor-pointer text-sm font-medium text-slate-900">
            Allow onboarding without available stock
          </Label>
          <p className="text-xs leading-relaxed text-slate-600">
            When off, creating an employee from this template requires the requested equipment to be in stock.
          </p>
        </div>
        <Switch
          id="allow-onboarding-without-stock"
          checked={Boolean(formData.allowOnboardingWithoutStock)}
          onCheckedChange={(checked) => setFormData((previous) => ({ ...previous, allowOnboardingWithoutStock: checked }))}
          aria-label="Allow onboarding without available stock"
        />
      </div>
    </section>
  );
}
