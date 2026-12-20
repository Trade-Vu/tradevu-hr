import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { departmentsApi, employeesApi, usersApi } from "@/api";
import { useDepartments } from "@/hooks/useDepartmentsQuery";
import { toast } from "sonner";

export function useDepartmentsManagement({ onCreateSuccess, onDeleteSuccess } = {}) {
  const queryClient = useQueryClient();

  const { data: rawDepartments = [], isLoading: deptLoading } = useDepartments();

  const { data: rawEmployees = [], isLoading: empLoading } = useQuery({
    queryKey: ["employees", "all"],
    queryFn: async () => employeesApi.getAllEmployees(),
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const { data: rawUsers = [] } = useQuery({
    queryKey: ["users", "org", "includeInactive"],
    queryFn: async () => {
      try {
        const res = await usersApi.getUsers({ includeInactive: true });
        return Array.isArray(res) ? res : res?.data || [];
      } catch {
        return [];
      }
    },
    staleTime: 30 * 1000,
    refetchOnWindowFocus: false,
  });

  const employees = (Array.isArray(rawEmployees) ? rawEmployees : rawEmployees?.data || []).map((emp) => ({
    ...emp,
    id: emp._id || emp.id,
    fullName: emp.fullName || `${emp.firstName || ""} ${emp.lastName || ""}`.trim() || emp.email,
  }));

  const hrAdminUsers = (Array.isArray(rawUsers) ? rawUsers : rawUsers?.data || []).filter(
    (u) => u.role === "HR_ADMIN"
  );

  const hrAdminsList = hrAdminUsers.map((u) => {
    const matchedEmp = employees.find(
      (e) =>
        (u.employeeId && (String(e.id) === String(u.employeeId) || String(e._id) === String(u.employeeId))) ||
        (e.email && u.email && e.email.toLowerCase() === u.email.toLowerCase())
    );
    const fullName = matchedEmp?.fullName || u.fullName || u.email;
    const jobTitle = matchedEmp?.jobTitle || (u.isOrgOwner ? "Org Owner & HR Admin" : "HR Administrator");
    const isActive = Boolean(u.isActive);
    const isInviteExpired = !isActive && u.inviteTokenExpires && new Date(u.inviteTokenExpires) < new Date();
    return {
      userId: u._id || u.id,
      employeeId: matchedEmp?.id || u.employeeId,
      email: u.email,
      fullName,
      jobTitle,
      isActive,
      isInviteExpired,
      lastLogin: u.lastLogin,
      employee: matchedEmp,
    };
  });

  employees.forEach((emp) => {
    if (emp.role === "HR_ADMIN" && !hrAdminsList.some((h) => h.email?.toLowerCase() === emp.email?.toLowerCase())) {
      hrAdminsList.push({
        userId: emp.userId,
        employeeId: emp.id,
        email: emp.email,
        fullName: emp.fullName,
        jobTitle: emp.jobTitle || "HR Administrator",
        isActive: emp.employmentStatus === "ACTIVE",
        isInviteExpired: false,
        employee: emp,
      });
    }
  });

  const activeHrCount = hrAdminsList.filter((h) => h.isActive).length;
  const pendingHrCount = hrAdminsList.filter((h) => !h.isActive).length;

  const departments = (Array.isArray(rawDepartments) ? rawDepartments : rawDepartments?.data || []).map((dept) => {
    const deptId = dept._id || dept.id;
    const deptEmployees = employees.filter((emp) => {
      const empDeptId = emp.departmentId?._id || emp.departmentId?.id || emp.departmentId;
      return empDeptId && String(empDeptId) === String(deptId);
    });
    const headEmpId =
      dept.managerId?._id || dept.managerId?.id || (typeof dept.managerId === "string" ? dept.managerId : null);

    return {
      ...dept,
      id: deptId,
      code: dept.code || "",
      status: dept.status || (dept.isActive ? "APPROVED" : "INACTIVE"),
      headEmployeeId: headEmpId,
      employees: deptEmployees,
    };
  });

  const createDeptMutation = useMutation({
    mutationFn: async (data) =>
      departmentsApi.createDepartment({
        name: data.name,
        code: data.code || undefined,
        managerId: data.headEmployeeId && data.headEmployeeId !== "none" ? data.headEmployeeId : undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["departments"] });
      toast.success("Department created successfully");
      onCreateSuccess?.();
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || err?.message || "Failed to create department");
    },
  });

  const approveDeptMutation = useMutation({
    mutationFn: async (id) => departmentsApi.updateDepartment(id, { status: "APPROVED" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["departments"] });
      toast.success("Department approved");
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || err?.message || "Failed to approve department");
    },
  });

  const deleteDeptMutation = useMutation({
    mutationFn: async (id) => departmentsApi.deleteDepartment(id),
    onSuccess: (_, deletedId) => {
      queryClient.invalidateQueries({ queryKey: ["departments"] });
      toast.success("Department deleted successfully");
      onDeleteSuccess?.(deletedId);
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || err?.message || "Failed to delete department");
    },
  });

  const updateDeptMutation = useMutation({
    mutationFn: async ({ id, headEmployeeId }) =>
      departmentsApi.updateDepartment(id, {
        managerId: headEmployeeId && headEmployeeId !== "none" ? headEmployeeId : null,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["departments"] });
      toast.success("Department head updated");
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || err?.message || "Failed to update department head");
    },
  });

  const updateCapacityMutation = useMutation({
    mutationFn: async ({ id, maxConcurrentLeave }) =>
      departmentsApi.updateDepartment(id, { maxConcurrentLeave }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["departments"] });
      toast.success("Leave capacity updated");
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || err?.message || "Failed to update leave capacity");
    },
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ["users"] });
    queryClient.invalidateQueries({ queryKey: ["employees"] });
    queryClient.invalidateQueries({ queryKey: ["departments"] });
  };

  return {
    deptLoading,
    empLoading,
    employees,
    departments,
    hrAdminsList,
    activeHrCount,
    pendingHrCount,
    createDeptMutation,
    approveDeptMutation,
    deleteDeptMutation,
    updateDeptMutation,
    updateCapacityMutation,
    invalidateAll,
  };
}
