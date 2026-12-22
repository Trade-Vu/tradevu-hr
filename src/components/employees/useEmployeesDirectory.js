import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { employeesApi, onboardingApi } from "@/api";
import { useDepartments } from "@/hooks/useDepartmentsQuery";
import { PAGE_ROUTES } from "@/constants/pageRoutes";
import { queryKeys } from "@/constants/queryKeys";

export function useEmployeesDirectory({
  page,
  limit,
  searchTerm,
  statusFilter,
  departmentFilter,
  onCreateSuccess,
  onImportSuccess,
}) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: paginatedData, isLoading: loadingPaginated, isFetching } = useQuery({
    queryKey: ["paginatedEmployees", page, limit, searchTerm, statusFilter, departmentFilter],
    queryFn: async () => {
      const params = { page, limit };
      if (searchTerm) params.search = searchTerm;
      if (statusFilter && statusFilter !== "all") params.status = statusFilter;
      if (departmentFilter && departmentFilter !== "all") params.departmentId = departmentFilter;

      const res = await employeesApi.getEmployees(params);
      const rawList = Array.isArray(res) ? res : res?.data || [];
      const list = rawList.filter((emp) => !emp.isOrgOwner && !emp.is_organization_owner);
      const meta = res?.pagination || res?.meta || {};

      return {
        employees: list.map((emp) => ({
          ...emp,
          id: emp._id || emp.id,
          full_name: emp.fullName,
          job_title: emp.jobTitle,
          phone: emp.phone,
          department_name: emp.departmentId?.name || emp.department?.name || emp.department,
          employment_status: emp.employmentStatus,
          employment_type: emp.employmentType || emp.employment_type,
          employeeCode: emp.employeeCode || emp.employee_code,
          onboarding_status:
            emp.onboardingStatus || (emp.employmentStatus === "ACTIVE" ? "completed" : "in_progress"),
          progress_percentage: emp.onboardingProgress ?? (emp.employmentStatus === "ACTIVE" ? 100 : 50),
          start_date: emp.hireDate,
        })),
        totalCount: meta.total ?? list.length,
        totalPages: meta.totalPages ?? 1,
        currentPage: meta.page ?? page,
      };
    },
    placeholderData: keepPreviousData,
  });

  const { data: employeeStats = {}, isLoading: loadingStats } = useQuery({
    queryKey: ["employeeStats"],
    queryFn: async () => {
      const res = await employeesApi.getStats();
      return res?.data || res || {};
    },
  });

  const { data: templates = [] } = useQuery({
    queryKey: ["templates"],
    queryFn: async () => {
      const res = await onboardingApi.getTemplates();
      const list = Array.isArray(res) ? res : res?.data || [];
      return list.map((t) => ({
        id: t._id || t.id,
        name: t.name,
        department: t.department || t.role_type || "All Departments",
        role_type: t.department || t.role_type || "All Departments",
        taskCount: Array.isArray(t.tasks) ? t.tasks.length : 0,
      }));
    },
    initialData: [],
  });

  const { data: departments = [] } = useDepartments();

  const invalidateDirectory = async () => {
    queryClient.invalidateQueries({ queryKey: ["employees"] });
    queryClient.invalidateQueries({ queryKey: ["paginatedEmployees"] });
    queryClient.invalidateQueries({ queryKey: ["allEmployees"] });
    queryClient.invalidateQueries({ queryKey: ["employeeStats"] });
    queryKeys.tasks.invalidateAll(queryClient);
    await Promise.all([
      queryClient.refetchQueries({ queryKey: ["paginatedEmployees"], type: "all" }),
      queryClient.refetchQueries({ queryKey: ["employeeStats"], type: "all" }),
    ]);
  };

  const createEmployeeMutation = useMutation({
    mutationFn: async (employeeData) => {
      let isoHireDate = undefined;
      if (employeeData.start_date) {
        const d = new Date(employeeData.start_date);
        if (!isNaN(d.getTime())) isoHireDate = d.toISOString();
      }

      return employeesApi.createEmployee({
        fullName: employeeData.full_name,
        email: employeeData.email,
        jobTitle: employeeData.job_title,
        departmentId: employeeData.department_id || undefined,
        managerId: employeeData.manager_id || employeeData.managerId || undefined,
        employmentType: employeeData.employment_type || "FULL_TIME",
        hireDate: isoHireDate,
        basicSalary: parseFloat(employeeData.basic_salary) || 0,
        templateId: employeeData.template_id || undefined,
        employeeClass: employeeData.employeeClass || undefined,
        role: employeeData.role || undefined,
        frontendUrl: window.location.origin,
      });
    },
    onSuccess: async () => {
      await invalidateDirectory();
      queryClient.invalidateQueries({ queryKey: queryKeys.assets.all });
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      toast.success("Employee created and invitation email sent!");
      onCreateSuccess?.();
      navigate(PAGE_ROUTES.EMPLOYEES);
    },
    onError: (error) => {
      const backendMessage = error?.raw?.response?.data?.message || error?.response?.data?.message;
      const message = backendMessage || error?.message || "Failed to create employee";
      toast.error(Array.isArray(message) ? message.join(", ") : message);
    },
  });

  const bulkCreateEmployeesMutation = useMutation({
    mutationFn: async (employeesData) => {
      const payload = employeesData.map((emp) => {
        let isoHireDate = undefined;
        if (emp.start_date) {
          const d = new Date(emp.start_date);
          if (!isNaN(d.getTime())) isoHireDate = d.toISOString();
        }
        return {
          fullName: emp.full_name,
          email: emp.email,
          jobTitle: emp.job_title,
          departmentId: emp.department_id || undefined,
          employmentType: "FULL_TIME",
          hireDate: isoHireDate,
          basicSalary: parseFloat(emp.basic_salary) || 0,
          statusHistory: emp.status_history || undefined,
        };
      });

      return employeesApi.bulkImport(payload);
    },
    onSuccess: (data) => {
      invalidateDirectory();
      onImportSuccess?.();
      if (data?.created > 0) {
        toast.success(`Successfully imported ${data.created} employee${data.created !== 1 ? "s" : ""}!`);
      } else {
        toast.info(data?.errors?.[0]?.message || "No new employees were imported.");
      }
    },
    onError: (error) => {
      toast.error(error.message || "Failed to import employees.");
    },
  });

  return {
    paginatedData,
    loadingPaginated,
    isFetching,
    employeeStats,
    loadingStats,
    templates,
    departments,
    createEmployeeMutation,
    bulkCreateEmployeesMutation,
  };
}
