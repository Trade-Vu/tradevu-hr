import React, { useState, useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import ClassificationFormDialog from './ClassificationFormDialog';
import {
  Plus,
  Trash2,
  Edit,
  RefreshCw,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Users,
  ChevronDown,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { toTitleCase } from '@/lib/utils';
import { toast } from 'sonner';

const PILL_BASE =
  'inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap';
const PILL_INACTIVE =
  'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300';
const PILL_ACTIVE =
  'border-blue-200 bg-blue-50 text-blue-800 hover:border-blue-300 hover:bg-blue-100';

const CARD_BADGE_BASE =
  'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border';

const getItemName = (item) => {
  if (typeof item === 'object' && item !== null) {
    return String(item.name || item.value || '').toUpperCase();
  }
  return String(item || '').toUpperCase();
};

const getItemPermissions = (item) => {
  if (typeof item === 'object' && item !== null) {
    const name = String(item.name || item.value || '').toUpperCase();
    const isMgr = /MANAGER/i.test(name);
    return {
      canManage: typeof item.canManage === 'boolean' ? item.canManage : isMgr,
      canApproveLeave: typeof item.canApproveLeave === 'boolean' ? item.canApproveLeave : isMgr,
    };
  }
  const name = String(item || '').toUpperCase();
  const isMgr = /MANAGER/i.test(name);
  return {
    canManage: isMgr,
    canApproveLeave: isMgr,
  };
};

const resolveUsageCount = (usageCounts, name) => {
  if (!usageCounts || !name) return 0;
  const upper = String(name).trim().toUpperCase();
  const underscore = upper.replace(/[\s-]+/g, '_');
  const spaced = upper.replace(/[_-]+/g, ' ');
  return usageCounts[upper] ?? usageCounts[underscore] ?? usageCounts[spaced] ?? 0;
};

export default function ClassificationListManager({
  title,
  itemLabel,
  description,
  icon: Icon,
  items = [],
  usageCounts = {},
  onSave,
  isSaving = false,
  defaultItems = [],
  placeholder = 'e.g. Full Time',
  hasPermissions = false,
}) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [deleteTargetIndex, setDeleteTargetIndex] = useState(null);
  const [permissionFilter, setPermissionFilter] = useState('all');

  const handleOpenAdd = () => {
    setEditingIndex(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (originalIndex) => {
    setEditingIndex(originalIndex);
    setDialogOpen(true);
  };

  const handleDialogSubmit = ({ name, canManage, canApproveLeave }) => {
    const trimmed = (name || '').trim();
    if (!trimmed) {
      toast.error(`${itemLabel} name cannot be empty`);
      return;
    }

    const upperTrimmed = trimmed.toUpperCase();
    const updated = [...items];
    const newItem = hasPermissions
      ? { name: upperTrimmed, canManage, canApproveLeave }
      : upperTrimmed;

    if (editingIndex !== null) {
      if (updated.some((it, i) => i !== editingIndex && getItemName(it) === upperTrimmed)) {
        toast.error(`${itemLabel} "${trimmed}" already exists`);
        return;
      }
      updated[editingIndex] = newItem;
    } else {
      if (updated.some((it) => getItemName(it) === upperTrimmed)) {
        toast.error(`${itemLabel} "${trimmed}" already exists`);
        return;
      }
      updated.push(newItem);
    }

    onSave(updated, () => {
      setDialogOpen(false);
      setEditingIndex(null);
    });
  };

  const handleConfirmDelete = () => {
    if (deleteTargetIndex === null) return;
    const itemToDelete = toTitleCase(getItemName(items[deleteTargetIndex]));
    const updated = items.filter((_, i) => i !== deleteTargetIndex);
    onSave(updated, () => {
      toast.info(`Removed ${itemToDelete}`);
      setDeleteTargetIndex(null);
    });
  };

  const handleResetDefaults = () => {
    if (defaultItems.length === 0) return;
    onSave(defaultItems, () => {
      toast.success(`Reset ${title} to default options`);
    });
  };

  const filterCounts = useMemo(() => {
    if (!hasPermissions) return null;
    let managers = 0;
    let approvers = 0;
    let escalates = 0;
    items.forEach((it) => {
      const perms = getItemPermissions(it);
      if (perms.canManage) managers += 1;
      if (perms.canApproveLeave) approvers += 1;
      else escalates += 1;
    });
    return {
      all: items.length,
      managers,
      approvers,
      escalates,
    };
  }, [items, hasPermissions]);

  const filteredEntries = useMemo(() => {
    return items
      .map((item, originalIndex) => {
        const name = getItemName(item);
        const perms = hasPermissions ? getItemPermissions(item) : null;
        return { item, originalIndex, name, perms };
      })
      .filter(({ perms }) => {
        if (hasPermissions && perms) {
          if (permissionFilter === 'managers' && !perms.canManage) return false;
          if (permissionFilter === 'approvers' && !perms.canApproveLeave) return false;
          if (permissionFilter === 'escalates' && perms.canApproveLeave) return false;
        }
        return true;
      });
  }, [items, permissionFilter, hasPermissions]);

  const permissionFilterOptions = useMemo(() => {
    if (!filterCounts) return [];
    return [
      { id: 'all', label: 'All Permissions', count: filterCounts.all, icon: ShieldCheck },
      { id: 'managers', label: 'Can Manage', count: filterCounts.managers, icon: ShieldCheck },
      { id: 'approvers', label: 'Can Approve Leave', count: filterCounts.approvers, icon: CheckCircle2 },
      { id: 'escalates', label: 'Escalates to HR', count: filterCounts.escalates, icon: AlertTriangle },
    ];
  }, [filterCounts]);

  const activePermissionOption =
    permissionFilterOptions.find((opt) => opt.id === permissionFilter) || permissionFilterOptions[0];

  const editingItem = editingIndex !== null ? items[editingIndex] : null;
  const editingName = editingItem ? toTitleCase(getItemName(editingItem)) : '';
  const editingPerms = editingItem && hasPermissions ? getItemPermissions(editingItem) : { canManage: false, canApproveLeave: false };
  const editingAssignedCount = editingItem ? resolveUsageCount(usageCounts, getItemName(editingItem)) : 0;

  const deleteTargetItem = deleteTargetIndex !== null ? items[deleteTargetIndex] : null;
  const deleteTargetName = deleteTargetItem ? toTitleCase(getItemName(deleteTargetItem)) : '';
  const deleteTargetCount = deleteTargetItem ? resolveUsageCount(usageCounts, getItemName(deleteTargetItem)) : 0;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-bold tracking-tight text-slate-900">{title}</h3>
            <Badge variant="secondary" className="font-medium text-xs bg-slate-100 text-slate-700">
              {items.length} {items.length === 1 ? 'item' : 'items'}
            </Badge>
          </div>
          {description && <p className="text-sm text-slate-500 mt-1">{description}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {hasPermissions && items.length > 0 && activePermissionOption && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className={`${PILL_BASE} ${permissionFilter !== 'all' ? PILL_ACTIVE : PILL_INACTIVE}`}
                >
                  <activePermissionOption.icon
                    className={`w-3.5 h-3.5 ${
                      permissionFilter !== 'all' ? 'text-blue-700' : 'text-slate-500'
                    }`}
                  />
                  <span>{activePermissionOption.label}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 ${
                      permissionFilter !== 'all' ? 'text-blue-700' : 'text-slate-400'
                    }`}
                  />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                {permissionFilterOptions.map((option) => {
                  const OptionIcon = option.icon;
                  const isSelected = permissionFilter === option.id;
                  return (
                    <DropdownMenuItem
                      key={option.id}
                      onClick={() => setPermissionFilter(option.id)}
                      className={`flex items-center justify-between gap-2 cursor-pointer ${
                        isSelected ? 'bg-blue-50/70 text-blue-800 font-medium' : ''
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <OptionIcon
                          className={`w-3.5 h-3.5 shrink-0 ${
                            isSelected ? 'text-blue-700' : 'text-slate-500'
                          }`}
                        />
                        <span className="truncate">{option.label}</span>
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold tabular-nums leading-none ${
                          isSelected ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {option.count}
                      </span>
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          {defaultItems.length > 0 && items.length === 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleResetDefaults}
              disabled={isSaving}
              className="text-slate-600 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
              Load Defaults
            </Button>
          )}
          <Button
            onClick={handleOpenAdd}
            disabled={isSaving}
            className="h-9 bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
          >
            <Plus className="w-4 h-4 mr-2" /> Add {itemLabel}
          </Button>
        </div>
      </div>

      {/* Equal-Height Cards Grid */}
      {filteredEntries.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 auto-rows-fr">
          {filteredEntries.map(({ originalIndex, name, perms }) => {
            const assignedCount = resolveUsageCount(usageCounts, name);

            return (
              <motion.div
                key={`${name}-${originalIndex}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.15 }}
                className="h-full"
              >
                <Card className="group h-full flex flex-col rounded-xl border border-slate-200/90 bg-white transition-all duration-200 hover:border-slate-300 hover:shadow-md">
                  <CardContent className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-start gap-3 min-w-0">
                        {Icon && (
                          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0 mt-0.5">
                            <Icon className="w-4 h-4" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <h4
                            className="font-semibold text-slate-900 text-[15px] leading-snug line-clamp-2"
                            title={toTitleCase(name)}
                          >
                            {toTitleCase(name)}
                          </h4>
                          <div className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500 tabular-nums">
                            <Users className="w-3 h-3 text-slate-400" />
                            <span>
                              {assignedCount} {assignedCount === 1 ? 'employee' : 'employees'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-0.5 shrink-0">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenEdit(originalIndex)}
                          disabled={isSaving}
                          className="h-7 w-7 p-0 text-slate-400 hover:text-blue-600 hover:bg-blue-50 cursor-pointer"
                          aria-label={`Edit ${toTitleCase(name)}`}
                          title="Edit"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteTargetIndex(originalIndex)}
                          disabled={isSaving}
                          className="h-7 w-7 p-0 text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          aria-label={`Delete ${toTitleCase(name)}`}
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>

                    {hasPermissions && perms ? (
                      <div className="mt-auto pt-3 border-t border-slate-100 flex flex-wrap gap-1.5">
                        {perms.canManage ? (
                          <span className={`${CARD_BADGE_BASE} bg-emerald-50 text-emerald-700 border-emerald-200`}>
                            <ShieldCheck className="w-3 h-3 text-emerald-600" />
                            Can Manage
                          </span>
                        ) : (
                          <span className={`${CARD_BADGE_BASE} bg-slate-50 text-slate-500 border-slate-200 font-medium`}>
                            No Direct Reports
                          </span>
                        )}

                        {perms.canApproveLeave ? (
                          <span className={`${CARD_BADGE_BASE} bg-blue-50 text-blue-700 border-blue-200`}>
                            <CheckCircle2 className="w-3 h-3 text-blue-600" />
                            Can Approve Leave
                          </span>
                        ) : perms.canManage ? (
                          <span className={`${CARD_BADGE_BASE} bg-amber-50 text-amber-700 border-amber-200`}>
                            <AlertTriangle className="w-3 h-3 text-amber-600" />
                            Escalates to HR
                          </span>
                        ) : (
                          <span className={`${CARD_BADGE_BASE} bg-slate-50 text-slate-500 border-slate-200 font-medium`}>
                            No Leave Approval
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                        <span className={`${CARD_BADGE_BASE} ${assignedCount > 0 ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-50 text-slate-500 border-slate-200 font-medium'}`}>
                          {assignedCount > 0 ? 'Active' : 'Unused'}
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Empty Filter State */}
      {items.length > 0 && filteredEntries.length === 0 && (
        <div className="text-center p-8 bg-white rounded-xl border border-slate-200 border-dashed">
          <p className="text-sm font-semibold text-slate-900">No matching {title.toLowerCase()}</p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPermissionFilter('all')}
            className="mt-3 h-8 text-xs cursor-pointer"
          >
            Show All
          </Button>
        </div>
      )}

      {/* Empty State */}
      {items.length === 0 && (
        <div className="text-center p-12 bg-white rounded-xl border border-slate-200 border-dashed">
          <div className="bg-blue-50 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
            <Plus className="w-6 h-6 text-blue-600" />
          </div>
          <h4 className="text-base font-semibold text-slate-900 mb-1">No {title.toLowerCase()} configured</h4>
          <p className="text-sm text-slate-500 mb-4 max-w-sm mx-auto">
            Add options or load the standard defaults.
          </p>
          <div className="flex justify-center gap-3">
            {defaultItems.length > 0 && (
              <Button onClick={handleResetDefaults} variant="outline" size="sm" className="cursor-pointer">
                <RefreshCw className="w-4 h-4 mr-1.5" /> Load Defaults
              </Button>
            )}
            <Button onClick={handleOpenAdd} size="sm" className="bg-slate-900 hover:bg-slate-800 text-white cursor-pointer">
              <Plus className="w-4 h-4 mr-1.5" /> Add First {itemLabel}
            </Button>
          </div>
        </div>
      )}

      {/* Minimalistic Add / Edit Modal */}
      <ClassificationFormDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setEditingIndex(null);
        }}
        mode={editingIndex !== null ? 'edit' : 'add'}
        itemLabel={itemLabel}
        placeholder={placeholder}
        hasPermissions={hasPermissions}
        initialName={editingName}
        initialCanManage={editingPerms.canManage}
        initialCanApproveLeave={editingPerms.canApproveLeave}
        assignedCount={editingAssignedCount}
        isSaving={isSaving}
        onSubmit={handleDialogSubmit}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmationDialog
        open={deleteTargetIndex !== null}
        onOpenChange={(open) => {
          if (!open && !isSaving) setDeleteTargetIndex(null);
        }}
        variant="danger"
        title={`Delete ${itemLabel}?`}
        description={
          deleteTargetCount > 0
            ? `Remove "${deleteTargetName}"? ${deleteTargetCount} active ${
                deleteTargetCount === 1 ? 'employee is' : 'employees are'
              } assigned to it.`
            : `Remove "${deleteTargetName}" from ${title.toLowerCase()}?`
        }
        confirmText="Delete"
        isLoading={isSaving}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
