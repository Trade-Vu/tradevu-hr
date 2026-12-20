import { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { organizationsApi, employeesApi } from "@/api";
import { normalizeEmployeeClasses, normalizeEmploymentTypes } from "@/lib/formOptions";
import { isEligibleManager, formatManagerOption, isSuperAdmin } from "@/lib/roleUtils";
import { useAuth } from "@/lib/AuthContext";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function useAddEmployeeForm({ departments = [] }) {
  const { user } = useAuth();
  const canAssignSystemRole = isSuperAdmin(user);

  const { data: orgData } = useQuery({
    queryKey: ["organization", "me"],
    queryFn: async () => {
      const res = await organizationsApi.getMyOrganization();
      return res?.data || res;
    },
    staleTime: 5 * 60 * 1000,
  });

  const { data: rawEmployees = [], isLoading: loadingEmployees } = useQuery({
    queryKey: ["allEmployees"],
    queryFn: async () => {
      const res = await employeesApi.getAllEmployees();
      return Array.isArray(res) ? res : res?.data || [];
    },
    staleTime: 0,
    refetchOnMount: "always",
  });

  const employeeClasses = useMemo(
    () => normalizeEmployeeClasses(orgData?.employeeClasses),
    [orgData?.employeeClasses]
  );

  const employmentTypes = useMemo(
    () => normalizeEmploymentTypes(orgData?.employmentTypes),
    [orgData?.employmentTypes]
  );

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
    employment_type: "",
    employeeClass: "",
    role: "EMPLOYEE",
  });

  const [touched, setTouched] = useState({});

  useEffect(() => {
    if (!formData.employment_type && employmentTypes.length > 0) {
      setFormData((prev) => ({
        ...prev,
        employment_type: prev.employment_type || employmentTypes[0].value,
      }));
    }
  }, [employmentTypes, formData.employment_type]);

  const allEmployees = useMemo(
    () =>
      (Array.isArray(rawEmployees) ? rawEmployees : []).map((emp) => ({
        ...emp,
        id: String(emp._id || emp.id),
        fullName: emp.fullName || `${emp.firstName || ""} ${emp.lastName || ""}`.trim() || emp.email,
        jobTitle: emp.jobTitle || emp.job_title || "",
        departmentId: emp.departmentId?._id || emp.departmentId?.id || emp.departmentId,
        departmentName: emp.departmentId?.name || emp.department_name || "",
        employeeClass: String(emp.employeeClass || emp.employee_class || "").toUpperCase(),
        status: (emp.employmentStatus || emp.status || "").toUpperCase(),
        employmentStatus: (emp.employmentStatus || emp.status || "").toUpperCase(),
        role: String(emp.role || emp.systemRole || emp.userRole || "").toUpperCase(),
        systemRole: String(emp.role || emp.systemRole || emp.userRole || "").toUpperCase(),
        isSuperAdmin: Boolean(
          emp.isSuperAdmin || emp.role === "SUPER_ADMIN" || emp.systemRole === "SUPER_ADMIN"
        ),
        isHrAdmin: Boolean(emp.isHrAdmin || emp.role === "HR_ADMIN" || emp.systemRole === "HR_ADMIN"),
        userActive: Boolean(emp.userActive ?? emp.isUserActive),
        isUserActive: Boolean(emp.userActive ?? emp.isUserActive),
        isOrgOwner: Boolean(emp.isOrgOwner),
      })),
    [rawEmployees]
  );

  const managerOptions = useMemo(() => {
    const selectedDeptId = formData.department_id ? String(formData.department_id) : "";
    const eligible = allEmployees.filter((candidate) =>
      isEligibleManager(candidate, employeeClasses)
    );

    const sorted = [...eligible].sort((a, b) => {
      const aSameDept = selectedDeptId && String(a.departmentId || "") === selectedDeptId ? 1 : 0;
      const bSameDept = selectedDeptId && String(b.departmentId || "") === selectedDeptId ? 1 : 0;
      if (aSameDept !== bSameDept) return bSameDept - aSameDept;
      return a.fullName.localeCompare(b.fullName);
    });

    return sorted.map((candidate) =>
      formatManagerOption(candidate, departments, employeeClasses)
    );
  }, [allEmployees, departments, employeeClasses, formData.department_id]);

  const trimmedEmail = formData.email?.trim() || "";
  const isEmailValid = EMAIL_REGEX.test(trimmedEmail);
  const showEmailError = Boolean(touched.email && trimmedEmail && !isEmailValid);

  const missingFields = useMemo(() => {
    const missing = [];
    if (!formData.full_name?.trim()) missing.push("Full Name");
    if (!isEmailValid) missing.push("Work Email");
    if (!formData.job_title?.trim()) missing.push("Job Title");
    if (!formData.department_id) missing.push("Department");
    if (!formData.employeeClass) missing.push("Employment Class");
    if (!formData.start_date) missing.push("Start Date");
    return missing;
  }, [formData, isEmailValid]);

  const isFormValid = missingFields.length === 0;

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleBlur = (field) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  };

  const buildSubmissionPayload = () => ({
    ...formData,
    email: trimmedEmail,
    full_name: formData.full_name.trim(),
    job_title: formData.job_title.trim(),
    employment_type: formData.employment_type || employmentTypes[0]?.value || "FULL_TIME",
    role: canAssignSystemRole ? formData.role || "EMPLOYEE" : undefined,
    manager_id: formData.manager_id && formData.manager_id !== "none" ? formData.manager_id : undefined,
    template_id:
      formData.template_id && formData.template_id !== "none" ? formData.template_id : undefined,
  });

  return {
    formData,
    canAssignSystemRole,
    loadingEmployees,
    employeeClasses,
    employmentTypes,
    managerOptions,
    showEmailError,
    missingFields,
    isFormValid,
    handleChange,
    handleBlur,
    buildSubmissionPayload,
  };
}
