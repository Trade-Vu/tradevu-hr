export const FOLDER_COLORS = [
  { id: 'indigo', name: 'Indigo', bg: 'bg-indigo-50', border: 'border-indigo-200', text: 'text-indigo-600', dot: 'bg-indigo-500' },
  { id: 'blue', name: 'Blue', bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-600', dot: 'bg-blue-500' },
  { id: 'emerald', name: 'Emerald', bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-600', dot: 'bg-emerald-500' },
  { id: 'amber', name: 'Amber', bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-600', dot: 'bg-amber-500' },
  { id: 'purple', name: 'Purple', bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-600', dot: 'bg-purple-500' },
  { id: 'rose', name: 'Rose', bg: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-600', dot: 'bg-rose-500' },
  { id: 'slate', name: 'Slate', bg: 'bg-slate-50', border: 'border-slate-200', text: 'text-slate-600', dot: 'bg-slate-500' },
];

export function getColorConfig(colorId = 'indigo') {
  return FOLDER_COLORS.find((c) => c.id === colorId) || FOLDER_COLORS[0];
}

export const DEFAULT_EMPLOYMENT_TYPES = ['PERMANENT', 'PROBATIONARY', 'CONTRACT', 'CONSULTANT'];

export const DEFAULT_EMPLOYEE_CLASSES = [
  'INTERN',
  'TEAM MEMBER',
  'MID LEVEL TEAM MEMBER',
  'MID LEVEL MANAGER',
  'SENIOR MANAGER',
  'EXECUTIVE',
];

export function getUploaderDisplayName(asset) {
  if (asset.uploaderName) return asset.uploaderName;
  if (asset.uploadedBy && typeof asset.uploadedBy === 'object') {
    return (
      asset.uploadedBy.fullName ||
      `${asset.uploadedBy.firstName || ''} ${asset.uploadedBy.lastName || ''}`.trim() ||
      asset.uploadedBy.email ||
      'Admin'
    );
  }
  if (typeof asset.uploadedBy === 'string' && asset.uploadedBy.trim()) {
    if (asset.uploadedBy.includes('@') || asset.uploadedBy.includes(' ')) {
      return asset.uploadedBy;
    }
    return 'Admin';
  }
  return 'Admin';
}

export function formatApiError(err, fallback = 'Operation failed') {
  const msg = err?.response?.data?.message || err?.message || fallback;
  return Array.isArray(msg) ? msg.join(', ') : String(msg);
}
