import React, { useState } from 'react';
import { Sparkles, Users, Briefcase, Building, User, Check, Search, X, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

export default function FolderTargetingSection({
  folderForm,
  setFolderForm,
  availableClasses,
  availableEmploymentTypes,
  departments,
  employeeOptions,
}) {
  const [userSearch, setUserSearch] = useState('');
  const [isUserPickerOpen, setIsUserPickerOpen] = useState(false);

  const toggleItem = (field, value) => {
    setFolderForm((prev) => {
      const list = prev[field] || [];
      return {
        ...prev,
        [field]: list.includes(value) ? list.filter((item) => item !== value) : [...list, value],
      };
    });
  };

  const filteredEmployees = employeeOptions.filter((emp) => {
    if (!userSearch.trim()) return true;
    const q = userSearch.toLowerCase();
    return (
      emp.name?.toLowerCase().includes(q) ||
      emp.email?.toLowerCase().includes(q) ||
      emp.subtitle?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/90 space-y-4">
      <div className="flex items-center gap-1.5 text-xs text-indigo-900 font-semibold">
        <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
        <span>Targeting Rules (Leave unselected for no restriction)</span>
      </div>

      {/* Employee Classes */}
      <div className="space-y-1.5">
        <Label className="text-[11px] font-bold text-slate-700 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Users className="w-3 h-3 text-slate-500" />
            Employee Classes
          </span>
          {folderForm.allowedClasses.length > 0 && (
            <button
              type="button"
              onClick={() => setFolderForm({ ...folderForm, allowedClasses: [] })}
              className="text-[10px] text-indigo-600 hover:underline cursor-pointer"
            >
              Clear
            </button>
          )}
        </Label>
        <div className="flex flex-wrap gap-1.5">
          {availableClasses.map((cls) => {
            const isSelected = folderForm.allowedClasses.includes(cls);
            return (
              <button
                key={cls}
                type="button"
                onClick={() => toggleItem('allowedClasses', cls)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors border ${
                  isSelected
                    ? 'bg-slate-900 border-slate-900 text-white shadow-2xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {isSelected && <Check className="w-3 h-3 inline mr-1" />}
                {cls}
              </button>
            );
          })}
        </div>
      </div>

      {/* Employment Types */}
      <div className="space-y-1.5">
        <Label className="text-[11px] font-bold text-slate-700 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Briefcase className="w-3 h-3 text-slate-500" />
            Employment Types
          </span>
          {folderForm.allowedEmploymentTypes.length > 0 && (
            <button
              type="button"
              onClick={() => setFolderForm({ ...folderForm, allowedEmploymentTypes: [] })}
              className="text-[10px] text-indigo-600 hover:underline cursor-pointer"
            >
              Clear
            </button>
          )}
        </Label>
        <div className="flex flex-wrap gap-1.5">
          {availableEmploymentTypes.map((type) => {
            const isSelected = folderForm.allowedEmploymentTypes.includes(type);
            return (
              <button
                key={type}
                type="button"
                onClick={() => toggleItem('allowedEmploymentTypes', type)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors border ${
                  isSelected
                    ? 'bg-slate-900 border-slate-900 text-white shadow-2xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {isSelected && <Check className="w-3 h-3 inline mr-1" />}
                {type}
              </button>
            );
          })}
        </div>
      </div>

      {/* Department */}
      <div className="space-y-1.5">
        <Label className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
          <Building className="w-3 h-3 text-slate-500" />
          Department
        </Label>
        <Select
          value={folderForm.allowedDepartmentIds[0] || 'all'}
          onValueChange={(val) =>
            setFolderForm({ ...folderForm, allowedDepartmentIds: val === 'all' ? [] : [val] })
          }
        >
          <SelectTrigger className="h-8 text-xs bg-white">
            <SelectValue placeholder="All Departments" />
          </SelectTrigger>
          <SelectContent className="text-xs">
            <SelectItem value="all">All Departments</SelectItem>
            {departments.map((dept) => (
              <SelectItem key={dept.id} value={dept.id}>
                {dept.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Specific Employees */}
      <div className="space-y-2 pt-2 border-t border-slate-200/80">
        <div className="flex items-center justify-between">
          <Label className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
            <User className="w-3 h-3 text-slate-500" />
            <span>Specific Employees ({folderForm.allowedUserIds?.length || 0})</span>
          </Label>
          {folderForm.allowedUserIds?.length > 0 && (
            <button
              type="button"
              onClick={() => setFolderForm({ ...folderForm, allowedUserIds: [] })}
              className="text-[10px] text-indigo-600 hover:underline cursor-pointer"
            >
              Clear All
            </button>
          )}
        </div>

        <Popover open={isUserPickerOpen} onOpenChange={setIsUserPickerOpen}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              className="w-full h-8.5 px-3 text-xs justify-between bg-white border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-normal"
            >
              <span className="truncate">
                {folderForm.allowedUserIds?.length > 0
                  ? `${folderForm.allowedUserIds.length} employee(s) selected`
                  : 'Select employees...'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-80 sm:w-96 p-0 text-xs shadow-xl rounded-xl">
            <div className="p-2.5 border-b border-slate-100 bg-slate-50/60 relative">
              <Search className="w-3.5 h-3.5 absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Search employees..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="h-8 text-xs pl-8 bg-white border-slate-200"
                autoFocus
              />
            </div>
            <div className="max-h-56 overflow-y-auto p-1.5 divide-y divide-slate-50">
              {filteredEmployees.map((emp) => {
                const isSelected =
                  (folderForm.allowedUserIds || []).includes(emp.id) ||
                  (folderForm.allowedUserIds || []).includes(emp.employeeId);
                return (
                  <button
                    key={emp.id}
                    type="button"
                    onClick={() => toggleItem('allowedUserIds', emp.id)}
                    className={`w-full text-left p-2 rounded-lg flex items-center justify-between gap-2.5 cursor-pointer transition-colors ${
                      isSelected ? 'bg-slate-100/90 text-slate-900 font-medium' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="truncate">
                      <div className="text-xs truncate font-medium text-slate-900">{emp.name}</div>
                      <div className="text-[10px] text-slate-500 truncate">{emp.email}</div>
                    </div>
                    <div
                      className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                        isSelected ? 'bg-slate-900 border-slate-900 text-white' : 'border-slate-300 bg-white'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 text-white" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </PopoverContent>
        </Popover>

        {folderForm.allowedUserIds?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {folderForm.allowedUserIds.map((userId) => {
              const emp = employeeOptions.find((e) => e.id === userId || e.employeeId === userId);
              return (
                <span
                  key={userId}
                  className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-900 text-white text-[10px] font-medium"
                >
                  <span className="truncate max-w-[120px]">{emp?.name || 'User'}</span>
                  <button
                    type="button"
                    onClick={() => toggleItem('allowedUserIds', userId)}
                    className="hover:text-rose-300 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
