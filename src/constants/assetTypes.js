import {
  Laptop,
  Monitor,
  Smartphone,
  Tablet,
  Cpu,
  Layers,
  CreditCard,
  Wifi,
  Car,
  Armchair,
} from "lucide-react";

export const ASSET_TYPES = [
  { value: "laptop", label: "Laptop" },
  { value: "phone", label: "Smartphone" },
  { value: "id_card", label: "ID Badge / Access Card" },
  { value: "modem", label: "Modem / MiFi / Hotspot" },
  { value: "monitor", label: "External Monitor" },
  { value: "tablet", label: "Tablet / iPad" },
  { value: "vehicle", label: "Vehicle" },
  { value: "furniture", label: "Furniture" },
  { value: "equipment", label: "Work Tool / Equipment" },
  { value: "other", label: "Other" },
];

export const ASSET_TYPE_VALUES = ASSET_TYPES.map((t) => t.value);

export const ASSET_TYPE_ICONS = {
  laptop: Laptop,
  desktop: Laptop,
  monitor: Monitor,
  phone: Smartphone,
  tablet: Tablet,
  id_card: CreditCard,
  modem: Wifi,
  vehicle: Car,
  furniture: Armchair,
  equipment: Cpu,
  other: Layers,
};

export function getAssetTypeIcon(type) {
  return ASSET_TYPE_ICONS[(type || "").toLowerCase()] || Laptop;
}

export function formatAssetApiError(err, fallback = "Operation failed") {
  const msg =
    err?.raw?.response?.data?.message ||
    err?.response?.data?.message ||
    err?.message ||
    fallback;
  return Array.isArray(msg) ? msg.join(", ") : String(msg);
}
