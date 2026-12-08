import React from "react";
import {
  Laptop,
  Monitor,
  Smartphone,
  Tablet,
  Cpu,
  Layers,
  CreditCard,
  Wifi,
  Search,
  Edit,
  Trash2,
  AlertTriangle,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  PackageCheck,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";
import { isAssetDisputed, isAssetConfirmed } from "./useAssetsManagement";

const ASSET_ICONS = {
  laptop: Laptop,
  monitor: Monitor,
  phone: Smartphone,
  tablet: Tablet,
  desktop: Laptop,
  id_card: CreditCard,
  modem: Wifi,
  equipment: Cpu,
  other: Layers,
};

export default function AssetInventoryList({
  assets = [],
  totalFilteredCount = 0,
  isLoading,
  searchTerm,
  setSearchTerm,
  selectedType,
  setSelectedType,
  selectedStatus,
  setSelectedStatus,
  disputedCount,
  page,
  setPage,
  totalPages,
  onEdit,
  onDelete,
  onResolveDispute,
  onMarkReturn,
}) {
  return (
    <Card className="border-slate-200/80 shadow-xs rounded-2xl overflow-hidden bg-white">
      <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-slate-900 font-heading">
            Hardware Inventory
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Browse, reassign, or audit employee possession confirmations
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-56">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search name, S/N, staff..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              className="pl-9 h-9 text-xs bg-slate-50 border-slate-200 focus:bg-white rounded-lg"
            />
          </div>

          <Select value={selectedType} onValueChange={(v) => { setSelectedType(v); setPage(1); }}>
            <SelectTrigger className="w-36 h-9 text-xs bg-slate-50 border-slate-200 rounded-lg">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent className="text-xs">
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="laptop">Laptops</SelectItem>
              <SelectItem value="phone">Smartphones</SelectItem>
              <SelectItem value="id_card">ID Cards</SelectItem>
              <SelectItem value="modem">Modems / MiFi</SelectItem>
              <SelectItem value="monitor">Monitors</SelectItem>
              <SelectItem value="tablet">Tablets</SelectItem>
              <SelectItem value="equipment">Work Tools</SelectItem>
            </SelectContent>
          </Select>

          <Select value={selectedStatus} onValueChange={(v) => { setSelectedStatus(v); setPage(1); }}>
            <SelectTrigger className="w-44 h-9 text-xs bg-slate-50 border-slate-200 rounded-lg">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent className="text-xs">
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="disputed">Flagged ({disputedCount})</SelectItem>
              <SelectItem value="assigned">Assigned</SelectItem>
              <SelectItem value="pending">Pending Confirmation</SelectItem>
              <SelectItem value="available">Available in Stock</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <CardContent className="p-0">
        {isLoading ? (
          <div className="p-12 text-center text-xs text-slate-500">Loading hardware inventory...</div>
        ) : assets.length === 0 ? (
          <div className="py-16 text-center px-4">
            <Laptop className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h4 className="text-sm font-semibold text-slate-900">No Hardware Found</h4>
            <p className="text-xs text-slate-500 mt-1">
              {searchTerm || selectedType !== "all" || selectedStatus !== "all"
                ? "Try clearing your search or filters."
                : "Click 'Add & Assign Asset' to register your first device."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {assets.map((asset) => {
              const IconComponent = ASSET_ICONS[asset.type?.toLowerCase()] || Laptop;
              const isAssigned = asset.status === "assigned" && asset.assignedTo;
              const isDisputed = isAssetDisputed(asset);
              const isConfirmed = isAssetConfirmed(asset);
              const confirmedAt = asset.confirmedAt || asset.confirmed_at;
              const issuedAt = asset.assignedAt || asset.assigned_date;
              const returnStatus = asset.returnStatus || asset.return_status || asset.assignment_status;
              const isPendingReturn = returnStatus === "pending_return";
              const isReturned = returnStatus === "returned";

              return (
                <div
                  key={asset._id || asset.id}
                  className={`p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors ${
                    isDisputed ? "bg-rose-50/30 hover:bg-rose-50/50" : "hover:bg-slate-50/70"
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-center text-slate-700 shrink-0">
                      <IconComponent className="w-5 h-5 text-slate-700" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h4 className="text-sm font-semibold text-slate-900 truncate">{asset.name}</h4>
                        {asset.model && (
                          <span className="text-[11px] font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                            {asset.model}
                          </span>
                        )}
                        <span className="text-[11px] font-medium capitalize px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                          {asset.type}
                        </span>
                        <span className="text-[11px] font-medium capitalize px-2 py-0.5 rounded-md bg-slate-100/70 text-slate-600">
                          {asset.condition || "Good"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5 text-xs text-slate-500 flex-wrap">
                        {asset.serialNumber && (
                          <span className="font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-700 text-[11px] font-medium">
                            S/N: {asset.serialNumber}
                          </span>
                        )}
                        {asset.specifications && (
                          <span className="text-slate-600 truncate max-w-sm">{asset.specifications}</span>
                        )}
                      </div>

                      {isDisputed && (
                        <div className="mt-2 p-2.5 rounded-lg bg-rose-50 border border-rose-200/90 text-xs text-rose-900 flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <span className="font-semibold text-rose-950 block">Employee Dispute:</span>
                            <p className="text-[11px] text-rose-800">
                              &ldquo;{asset.dispute_reason || asset.disputeReason || "No explanation provided"}&rdquo;
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Assigned Personnel */}
                  <div className="w-full md:w-56 shrink-0 flex items-center gap-2.5">
                    {isAssigned ? (
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0">
                          {(asset.assignedTo?.fullName || "E").charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900 truncate">
                            {asset.assignedTo?.fullName || "Assigned Staff"}
                          </p>
                          <p className="text-[11px] text-slate-400 truncate">
                            {issuedAt ? `Issued ${format(new Date(issuedAt), "MMM d, yyyy")}` : "Assigned"}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400 font-medium italic">Unassigned / In Stock</span>
                    )}
                  </div>

                  {/* Status & Actions */}
                  <div className="w-full md:w-60 shrink-0 flex items-center justify-between md:justify-end gap-2">
                    <div className="text-right">
                      {isDisputed ? (
                        <Badge className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full border bg-rose-50 text-rose-700 border-rose-300">
                          Flagged for Review
                        </Badge>
                      ) : isPendingReturn ? (
                        <Badge className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full border bg-amber-50 text-amber-700 border-amber-300">
                          Pending Return
                        </Badge>
                      ) : isReturned ? (
                        <Badge className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full border bg-slate-100 text-slate-700 border-slate-200">
                          Returned
                        </Badge>
                      ) : isAssigned ? (
                        <div className="flex flex-col items-end gap-0.5">
                          <Badge
                            className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${
                              isConfirmed
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-amber-50 text-amber-700 border-amber-300"
                            }`}
                          >
                            {isConfirmed ? "Confirmed" : "Pending Confirmation"}
                          </Badge>
                          {isConfirmed && confirmedAt && (
                            <span className="text-[10px] text-slate-400">
                              {format(new Date(confirmedAt), "MMM d, yyyy")}
                            </span>
                          )}
                        </div>
                      ) : (
                        <Badge variant="outline" className="text-[10px] bg-slate-50 text-slate-600 border-slate-200 px-2.5 py-0.5 rounded-full">
                          In Stock
                        </Badge>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      {isDisputed && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onResolveDispute(asset)}
                          className="h-8 px-2 text-xs text-indigo-700 bg-indigo-50 border-indigo-200 hover:bg-indigo-100 rounded-lg gap-1 font-semibold cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Resolve</span>
                        </Button>
                      )}
                      {isAssigned && (
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => onMarkReturn(asset)}
                          className="w-8 h-8 rounded-lg text-slate-500 hover:text-indigo-700 hover:bg-indigo-50 cursor-pointer"
                          title="Update return status"
                        >
                          <PackageCheck className="w-3.5 h-3.5" />
                        </Button>
                      )}
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => onEdit(asset)}
                        className="w-8 h-8 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => onDelete(asset)}
                        className="w-8 h-8 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <div className="px-5 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>
              Page {page} of {totalPages} ({totalFilteredCount} items)
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-lg"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-lg"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
