import React from 'react';

const GENDER_OPTIONS = [
  { value: 'ALL', label: 'All' },
  { value: 'FEMALE', label: 'Female' },
  { value: 'MALE', label: 'Male' },
];

export default function LeaveTargetingSection({ formData, setFormData }) {
  const currentGenders = Array.isArray(formData.applicableGenders) ? formData.applicableGenders : [];
  const activeValue =
    currentGenders.length === 1 && (currentGenders[0] === 'FEMALE' || currentGenders[0] === 'MALE')
      ? currentGenders[0]
      : 'ALL';

  const handleSelect = (val) => {
    setFormData((prev) => ({
      ...prev,
      applicableGenders: val === 'ALL' ? [] : [val],
    }));
  };

  return (
    <div className="flex items-center justify-between gap-4 px-3.5 py-3">
      <span className="text-sm font-medium text-slate-800">Gender</span>
      <div className="inline-flex items-center rounded-lg bg-slate-100 p-0.5 border border-slate-200/70">
        {GENDER_OPTIONS.map((option) => {
          const isSelected = activeValue === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => handleSelect(option.value)}
              className={`px-2.5 py-1 text-xs rounded-md transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-white text-slate-900 shadow-2xs font-medium'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
