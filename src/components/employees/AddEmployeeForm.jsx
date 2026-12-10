import React, { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserPlus, Briefcase, FileText, ShieldCheck } from "lucide-react";
import { useQuery } from '@tanstack/react-query';
import { organizationsApi, employeesApi } from '@/api';
import { normalizeEmployeeClasses } from '@/lib/formOptions';
import { isEligibleManager, formatManagerOption, isSuperAdmin } from '@/lib/roleUtils';
import { useAuth } from '@/lib/AuthContext';

export default function AddEmployeeForm({ templates = [], departments = [], onSubmit, onCancel, isSubmitting }) {
  const { user } = useAuth();
  const canAssignSystemRole = isSuperAdmin(user);
  const { data: orgData } = useQuery({
    queryKey: ['organization', 'me'],
    queryFn: async () => {
      const res = await organizationsApi.getMyOrganization();
      return res?.data || res;
    },
    staleTime: 5 * 60 * 1000,
  });

  const { data: rawEmployees = [], isLoading: loadingEmployees } = useQuery({
    queryKey: ['allEmployees'],
    queryFn: async () => {
      const res = await employeesApi.getAllEmployees();
      return Array.isArray(res) ? res : res?.data || [];
    },
    staleTime: 0,
    refetchOnMount: 'always',
  });

  const allEmployees = useMemo(() => {
    return (Array.isArray(rawEmployees) ? rawEmployees : []).map(emp => ({
      ...emp,
      id: String(emp._id || emp.id),
      fullName: emp.fullName || `${emp.firstName || ''} ${emp.lastName || ''}`.trim() || emp.email,
      jobTitle: emp.jobTitle || emp.job_title || '',
      departmentId: emp.departmentId?._id || emp.departmentId?.id || emp.departmentId,
      departmentName: emp.departmentId?.name || emp.department_name || '',
      employeeClass: String(emp.employeeClass || emp.employee_class || '').toUpperCase(),
      status: (emp.employmentStatus || emp.status || '').toUpperCase(),
      employmentStatus: (emp.employmentStatus || emp.status || '').toUpperCase(),
      role: String(emp.role || emp.systemRole || emp.userRole || '').toUpperCase(),
      systemRole: String(emp.role || emp.systemRole || emp.userRole || '').toUpperCase(),
      isSuperAdmin: Boolean(emp.isSuperAdmin || emp.role === 'SUPER_ADMIN' || emp.systemRole === 'SUPER_ADMIN'),
      isHrAdmin: Boolean(emp.isHrAdmin || emp.role === 'HR_ADMIN' || emp.systemRole === 'HR_ADMIN'),
      userActive: Boolean(emp.userActive ?? emp.isUserActive),
      isUserActive: Boolean(emp.userActive ?? emp.isUserActive),
      isOrgOwner: Boolean(emp.isOrgOwner),
    }));
  }, [rawEmployees]);

  const employeeClasses = normalizeEmployeeClasses(orgData?.employeeClasses);

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    job_title: "",
    department_id: "",
    manager_id: "",
    template_id: "",
    start_date: "",
    status: "not_started",
    progress_percentage: 0,
    employment_type: "FULL_TIME",
    employeeClass: "",
    role: "EMPLOYEE",
  });

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email?.trim() || '');
  const isFormValid = Boolean(
    formData.full_name?.trim() &&
    isEmailValid &&
    formData.start_date &&
    formData.job_title?.trim() &&
    formData.department_id &&
    formData.employeeClass
  );

  const managerOptions = useMemo(() => {
    const eligibleEmployees = allEmployees.filter((candidateEmployee) =>
      isEligibleManager(candidateEmployee, employeeClasses)
    );
    return eligibleEmployees.map((candidateEmployee) =>
      formatManagerOption(candidateEmployee, departments, employeeClasses)
    );
  }, [allEmployees, departments, employeeClasses]);

  const handleDepartmentChange = (deptId) => {
    setFormData(prev => ({
      ...prev,
      department_id: deptId,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isFormValid) return;
    const submissionData = {
      ...formData,
      role: canAssignSystemRole ? (formData.role || 'EMPLOYEE') : undefined,
      manager_id: formData.manager_id && formData.manager_id !== 'none' ? formData.manager_id : undefined,
      template_id: formData.template_id && formData.template_id !== 'none' ? formData.template_id : undefined,
    };
    onSubmit(submissionData);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Card className="max-w-3xl mx-auto border shadow-xs rounded-2xl border-slate-200/80 bg-white overflow-hidden">
      <CardHeader className="px-4 py-4 sm:px-6 sm:py-5 border-b border-slate-200/80 bg-white">
        <CardTitle className="flex items-center gap-2.5 text-lg sm:text-xl font-heading font-bold text-slate-900">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-slate-100 text-slate-700 shrink-0">
            <UserPlus className="w-4 h-4" />
          </div>
          <span>New Employee Information</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 sm:p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Information */}
          <div className="space-y-4">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
              <UserPlus className="w-5 h-5" />
              Personal Information
            </h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <div className="flex items-center justify-between h-5">
                  <Label htmlFor="full_name">Full Name *</Label>
                </div>
                <Input
                  id="full_name"
                  value={formData.full_name}
                  onChange={(e) => handleChange("full_name", e.target.value)}
                  placeholder="John Doe"
                  required
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between h-5">
                  <Label htmlFor="email">Email *</Label>
                </div>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  placeholder="john@company.com"
                  required
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between h-5">
                  <Label htmlFor="start_date">Start Date *</Label>
                </div>
                <Input
                  id="start_date"
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => handleChange("start_date", e.target.value)}
                  required
                />
              </div>
            </div>
          </div>

          {/* Job Information */}
          <div className="space-y-4">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
              <Briefcase className="w-5 h-5" />
              Job Details
            </h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <div className="flex items-center justify-between h-5">
                  <Label htmlFor="job_title">Job Title *</Label>
                </div>
                <Input
                  id="job_title"
                  value={formData.job_title}
                  onChange={(e) => handleChange("job_title", e.target.value)}
                  placeholder="Software Engineer"
                  required
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between h-5">
                  <Label htmlFor="department_id">Department *</Label>
                </div>
                <Select value={formData.department_id} onValueChange={handleDepartmentChange}>
                  <SelectTrigger id="department_id">
                    <SelectValue placeholder="Select department *" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((dept) => (
                      <SelectItem key={dept.id} value={dept.id}>
                        {dept.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between h-5">
                  <Label htmlFor="manager_id">Reports To (Manager)</Label>
                  <span className="text-xs text-slate-400">Optional</span>
                </div>
                <Select
                  value={formData.manager_id || 'none'}
                  onValueChange={(value) => handleChange("manager_id", value === 'none' ? '' : value)}
                  disabled={loadingEmployees}
                >
                  <SelectTrigger id="manager_id">
                    <SelectValue
                      placeholder={
                        loadingEmployees
                          ? "Loading managers..."
                          : managerOptions.length === 0
                            ? "No managers found"
                            : "Select manager (optional)"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No manager selected</SelectItem>
                    {managerOptions.map((mgr) => (
                      <SelectItem key={mgr.value} value={mgr.value}>
                        {mgr.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between h-5">
                  <Label htmlFor="employeeClass">Employment Class *</Label>
                </div>
                <Select value={formData.employeeClass} onValueChange={(value) => handleChange("employeeClass", value)}>
                  <SelectTrigger id="employeeClass">
                    <SelectValue placeholder="Select class *" />
                  </SelectTrigger>
                  <SelectContent>
                    {employeeClasses.map(cls => (
                      <SelectItem key={cls.value} value={cls.value}>{cls.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {canAssignSystemRole && (
                <div className="space-y-2 md:col-span-2">
                  <div className="flex items-center justify-between h-5">
                    <Label htmlFor="system_role" className="flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
                      System Role
                    </Label>
                    <span className="text-xs text-slate-400">Super Admin only</span>
                  </div>
                  <Select value={formData.role || 'EMPLOYEE'} onValueChange={(value) => handleChange("role", value)}>
                    <SelectTrigger id="system_role">
                      <SelectValue placeholder="Select system role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EMPLOYEE">Employee (Standard Access)</SelectItem>
                      <SelectItem value="HR_ADMIN">HR Admin (Workforce &amp; Leave Management)</SelectItem>
                      <SelectItem value="FINANCE_ADMIN">Finance Admin (Payroll &amp; Expenses)</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-slate-500">
                    Controls workspace-level administrative permissions granted when this user accepts their invite.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Onboarding Template */}
          <div className="space-y-4">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
              <FileText className="w-5 h-5" />
              Onboarding Template
            </h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between h-5">
                <Label htmlFor="template_id">Select Template</Label>
                <span className="text-xs text-slate-400">Optional</span>
              </div>
              <Select 
                value={formData.template_id} 
                onValueChange={(value) => handleChange("template_id", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose a template (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No template (Assign default tasks)</SelectItem>
                  {templates.map((template) => {
                    const deptLabel = template.department || template.role_type || 'All Departments';
                    return (
                      <SelectItem key={template.id} value={template.id}>
                        {template.name} ({deptLabel})
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
              <p className="text-sm text-slate-500">
                Templates automatically create tasks and document requests for the employee. If omitted, default tasks are assigned.
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-5 border-t border-slate-200/80">
            <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting} className="w-full sm:w-auto">
              Cancel
            </Button>
            <Button 
              type="submit" 
              isLoading={isSubmitting}
              disabled={!isFormValid || isSubmitting}
              className={`w-full sm:w-auto bg-slate-900 hover:bg-slate-800 text-white transition-all duration-200 ${
                !isFormValid 
                ? 'opacity-60 cursor-not-allowed select-none'
                : 'shadow-xs'
              }`}
            >
              {isSubmitting ? "Creating..." : "Create Employee"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}