import React, { useState, useEffect, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { organizationsApi, employeesApi } from '@/api';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Briefcase, Layers } from 'lucide-react';
import ClassificationListManager from './ClassificationListManager';

const DEFAULT_EMPLOYMENT_TYPES = [
  'PERMANENT',
  'PROBATIONARY',
  'CONTRACT',
  'CONSULTANT',
];

const DEFAULT_EMPLOYEE_CLASSES = [
  { name: 'INTERN', canManage: false, canApproveLeave: false },
  { name: 'TEAM MEMBER', canManage: false, canApproveLeave: false },
  { name: 'MID LEVEL TEAM MEMBER', canManage: false, canApproveLeave: false },
  { name: 'MID LEVEL MANAGER', canManage: true, canApproveLeave: true },
  { name: 'MANAGER', canManage: true, canApproveLeave: true },
  { name: 'SENIOR MANAGER', canManage: true, canApproveLeave: true },
  { name: 'EXECUTIVE MANAGER', canManage: true, canApproveLeave: true },
];

const OLD_LEGACY_CLASSES = [
  'PERMANENT',
  'PROBATIONARY',
  'CONTRACT',
  'CONSULTANT',
  'INTERN',
  'MANAGERIAL',
];

export default function SettingsClasses() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('types');
  const [types, setTypes] = useState(DEFAULT_EMPLOYMENT_TYPES);
  const [classes, setClasses] = useState(DEFAULT_EMPLOYEE_CLASSES);

  const { data, isLoading } = useQuery({
    queryKey: ['organization', 'me'],
    queryFn: async () => {
      const res = await organizationsApi.getMyOrganization();
      return res?.data || res;
    },
  });

  const { data: rawEmployees = [] } = useQuery({
    queryKey: ['employees', 'list'],
    queryFn: async () => {
      const res = await employeesApi.getAllEmployees();
      return Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
    },
  });

  const { typeCounts, classCounts } = useMemo(() => {
    const tCounts = {};
    const cCounts = {};
    const separatedStatuses = new Set(['TERMINATED', 'RESIGNED', 'OFFBOARDED', 'ARCHIVED']);

    (Array.isArray(rawEmployees) ? rawEmployees : []).forEach((emp) => {
      const status = String(emp.employmentStatus || emp.employment_status || '').trim().toUpperCase();
      if (separatedStatuses.has(status)) return;

      const empType = String(emp.employmentType || emp.employment_type || '').trim().toUpperCase();
      if (empType) {
        tCounts[empType] = (tCounts[empType] || 0) + 1;
      }

      const empClass = String(emp.employeeClass || emp.employee_class || '').trim().toUpperCase();
      if (empClass) {
        cCounts[empClass] = (cCounts[empClass] || 0) + 1;
      }
    });

    return { typeCounts: tCounts, classCounts: cCounts };
  }, [rawEmployees]);

  useEffect(() => {
    if (!data) return;

    // Load Employment Types
    if (Array.isArray(data.employmentTypes) && data.employmentTypes.length > 0) {
      setTypes(data.employmentTypes.map((t) => t.toUpperCase()));
    } else {
      setTypes(DEFAULT_EMPLOYMENT_TYPES);
    }

    // Load Employment Classes
    if (Array.isArray(data.employeeClasses) && data.employeeClasses.length > 0) {
      setClasses(
        data.employeeClasses.map((c) => {
          if (typeof c === 'string') {
            const upper = c.toUpperCase();
            const isMgr = /MANAGER/i.test(upper);
            return { name: upper, canManage: isMgr, canApproveLeave: isMgr };
          }
          const name = String(c?.name || c?.value || '').toUpperCase();
          const isMgr = /MANAGER/i.test(name);
          return {
            name,
            canManage: typeof c?.canManage === 'boolean' ? c.canManage : isMgr,
            canApproveLeave: typeof c?.canApproveLeave === 'boolean' ? c.canApproveLeave : isMgr,
          };
        })
      );
    } else {
      setClasses(DEFAULT_EMPLOYEE_CLASSES);
    }
  }, [data]);

  const updateTypesMutation = useMutation({
    mutationFn: async (newTypes) => {
      const upperTypes = newTypes.map((t) => t.toUpperCase());
      return await organizationsApi.updateMyOrganization({ employmentTypes: upperTypes });
    },
    onSuccess: () => {
      toast.success('Employment types updated successfully');
      queryClient.invalidateQueries({ queryKey: ['organization', 'me'] });
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || err?.message || 'Failed to update employment types');
    },
  });

  const updateClassesMutation = useMutation({
    mutationFn: async (newClasses) => {
      const payloadClasses = newClasses.map((c) => {
        if (typeof c === 'string') {
          const upper = c.toUpperCase();
          const isMgr = /MANAGER/i.test(upper);
          return { name: upper, canManage: isMgr, canApproveLeave: isMgr };
        }
        const name = String(c?.name || c?.value || '').toUpperCase();
        const isMgr = /MANAGER/i.test(name);
        return {
          name,
          canManage: typeof c?.canManage === 'boolean' ? c.canManage : isMgr,
          canApproveLeave: typeof c?.canApproveLeave === 'boolean' ? c.canApproveLeave : isMgr,
        };
      });
      return await organizationsApi.updateMyOrganization({ employeeClasses: payloadClasses });
    },
    onSuccess: () => {
      toast.success('Employment classes updated successfully');
      queryClient.invalidateQueries({ queryKey: ['organization', 'me'] });
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || err?.message || 'Failed to update employment classes');
    },
  });

  const handleSaveTypes = (newTypes, callback) => {
    const previousTypes = types;
    setTypes(newTypes);
    updateTypesMutation.mutate(newTypes, {
      onSuccess: () => {
        callback?.();
      },
      onError: () => {
        setTypes(previousTypes);
      },
    });
  };

  const handleSaveClasses = (newClasses, callback) => {
    const previousClasses = classes;
    setClasses(newClasses);
    updateClassesMutation.mutate(newClasses, {
      onSuccess: () => {
        callback?.();
      },
      onError: () => {
        setClasses(previousClasses);
      },
    });
  };

  if (isLoading) {
    return (
      <div className="p-12 text-center text-slate-500">
        <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-solid border-blue-600 border-r-transparent mb-2" />
        <p className="text-sm">Loading employee classifications...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="border-b border-slate-200 pb-5">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Employment Configuration
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Manage employment agreements (Employment Type) and organizational hierarchies (Employment Class).
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="bg-slate-100 p-1 rounded-xl h-auto inline-flex border border-slate-200/70">
          <TabsTrigger
            value="types"
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm"
          >
            <Briefcase className="w-4 h-4" />
            <span>Employment Type</span>
            <span className="ml-1.5 px-2 py-0.5 text-xs rounded-full bg-slate-200/70 text-slate-700 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700">
              {types.length}
            </span>
          </TabsTrigger>
          <TabsTrigger
            value="classes"
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm"
          >
            <Layers className="w-4 h-4" />
            <span>Employment Class</span>
            <span className="ml-1.5 px-2 py-0.5 text-xs rounded-full bg-slate-200/70 text-slate-700 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700">
              {classes.length}
            </span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="types" className="focus-visible:outline-none">
          <ClassificationListManager
            title="Employment Types"
            itemLabel="Employment Type"
            description="How individuals are engaged with the organization."
            icon={Briefcase}
            items={types}
            usageCounts={typeCounts}
            onSave={handleSaveTypes}
            isSaving={updateTypesMutation.isPending}
            defaultItems={DEFAULT_EMPLOYMENT_TYPES}
            placeholder="e.g. Permanent"
          />
        </TabsContent>

        <TabsContent value="classes" className="focus-visible:outline-none">
          <ClassificationListManager
            title="Employment Classes"
            itemLabel="Employment Class"
            description="Seniority ranks, management rights, and leave approval authority."
            icon={Layers}
            items={classes}
            usageCounts={classCounts}
            hasPermissions={true}
            onSave={handleSaveClasses}
            isSaving={updateClassesMutation.isPending}
            defaultItems={DEFAULT_EMPLOYEE_CLASSES}
            placeholder="e.g. Mid Level Manager"
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
