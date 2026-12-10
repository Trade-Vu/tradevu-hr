import React from 'react';
import {
  User,
  FileText,
  DollarSign,
  Calendar,
} from 'lucide-react';
import { TabsList, TabsTrigger } from '@/components/ui/tabs';

const profileTabs = [
  { value: 'profile', label: 'Personal & Bank Info', icon: User },
  { value: 'documents', label: 'Documents & Contracts', icon: FileText },
  { value: 'payslips', label: 'Payslips', icon: DollarSign },
  { value: 'job-history', label: 'Job & Role History', icon: Calendar },
];

export default function EmployeeSelfServiceTabs() {
  return (
    <TabsList className="bg-slate-100/90 p-1 rounded-xl h-auto inline-flex border border-slate-200/70 min-w-max gap-1">
      {profileTabs.map(({ value, label, icon: Icon }) => (
        <TabsTrigger
          key={value}
          value={value}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-slate-600 transition-all cursor-pointer data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-xs hover:text-slate-900"
        >
          <Icon className="w-3.5 h-3.5" />
          <span>{label}</span>
        </TabsTrigger>
      ))}
    </TabsList>
  );
}
