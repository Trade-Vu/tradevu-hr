import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Users } from "lucide-react";
import { motion } from "framer-motion";
import { PAGE_ROUTES } from "@/constants/pageRoutes";
import { useAuth } from "@/lib/AuthContext";
import AddEmployeeForm from "../components/employees/AddEmployeeForm";
import BulkImportDialog from "../components/employees/BulkImportDialog";
import InviteEmployeeDialog from "../components/employees/InviteEmployeeDialog";
import EmployeeCard from "../components/employees/EmployeeCard";
import EmployeeCardSkeleton from "../components/employees/EmployeeCardSkeleton";
import EmployeeTable from "../components/employees/EmployeeTable";
import EmployeeDirectoryFilters from "../components/employees/EmployeeDirectoryFilters";
import EmployeesHeader from "../components/employees/EmployeesHeader";
import EmployeesMetricsBar from "../components/employees/EmployeesMetricsBar";
import EmployeeQuickPreviewSheet from "../components/dashboard/EmployeeQuickPreviewSheet";
import EmployeePagination from "../components/employees/EmployeePagination";
import { useEmployeesDirectory } from "../components/employees/useEmployeesDirectory";

const VIEW_MODE_STORAGE_KEY = "tradevu_employees_view_mode";

function getInitialViewMode() {
  try {
    const saved = window.localStorage.getItem(VIEW_MODE_STORAGE_KEY);
    return saved === "cards" || saved === "list" ? saved : "list";
  } catch {
    return "list";
  }
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } },
};

export default function Employees() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const canManageInvites =
    ["HR_ADMIN", "SUPER_ADMIN"].includes(user?.role) ||
    Boolean(user?.isOrgOwner || user?.is_organization_owner);

  const action = new URLSearchParams(window.location.search).get("action");
  const [showAddForm, setShowAddForm] = useState(action === "add");
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [viewMode, setViewModeState] = useState(getInitialViewMode);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(null);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const {
    paginatedData,
    loadingPaginated,
    isFetching,
    employeeStats,
    loadingStats,
    templates,
    departments,
    createEmployeeMutation,
    bulkCreateEmployeesMutation,
  } = useEmployeesDirectory({
    page,
    limit,
    searchTerm,
    statusFilter,
    departmentFilter,
    onCreateSuccess: () => setShowAddForm(false),
    onImportSuccess: () => setShowImportDialog(false),
  });

  useEffect(() => {
    setPage(1);
  }, [searchTerm, statusFilter, departmentFilter]);

  const setViewMode = (mode) => {
    setViewModeState(mode);
    try {
      window.localStorage.setItem(VIEW_MODE_STORAGE_KEY, mode);
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  };

  const handleResetFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setDepartmentFilter("all");
    setPage(1);
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
    window.scrollTo({ top: 120, behavior: "smooth" });
  };

  const handleLimitChange = (newLimit) => {
    setLimit(newLimit);
    setPage(1);
  };

  const handleOpenDetail = (empOrId) => {
    if (typeof empOrId === "object" && empOrId !== null) {
      setSelectedEmployee(empOrId);
      setSelectedEmployeeId(empOrId.id || empOrId._id);
    } else {
      setSelectedEmployeeId(empOrId);
      setSelectedEmployee(null);
    }
  };

  const handleCloseDetail = () => {
    setSelectedEmployeeId(null);
    setSelectedEmployee(null);
  };

  const currentEmployees = paginatedData?.employees || [];
  const totalEmployees = employeeStats?.total ?? paginatedData?.totalCount ?? currentEmployees.length;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="p-4 mx-auto space-y-6 md:p-8 max-w-7xl"
    >
      <EmployeesHeader
        showAddForm={showAddForm}
        totalEmployees={totalEmployees}
        canManageInvites={canManageInvites}
        onBackToDirectory={() => {
          setShowAddForm(false);
          navigate(PAGE_ROUTES.EMPLOYEES);
        }}
        onOpenInviteDialog={() => setShowInviteDialog(true)}
        onOpenImportDialog={() => setShowImportDialog(true)}
        onOpenAddForm={() => setShowAddForm(true)}
        itemVariants={itemVariants}
      />

      {showAddForm ? (
        <motion.div variants={itemVariants}>
          <AddEmployeeForm
            templates={templates}
            departments={departments}
            onSubmit={(data) => createEmployeeMutation.mutate(data)}
            onCancel={() => {
              setShowAddForm(false);
              navigate(PAGE_ROUTES.EMPLOYEES);
            }}
            isSubmitting={createEmployeeMutation.isPending}
          />
        </motion.div>
      ) : (
        <motion.div variants={itemVariants} className="space-y-5">
          <EmployeesMetricsBar
            stats={employeeStats}
            currentFilter={statusFilter}
            onSelectFilter={(newFilter) => setStatusFilter(newFilter)}
            isLoading={loadingStats}
          />

          <EmployeeDirectoryFilters
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            departmentFilter={departmentFilter}
            setDepartmentFilter={setDepartmentFilter}
            departments={departments}
            onResetFilters={handleResetFilters}
            viewMode={viewMode}
            setViewMode={setViewMode}
          />

          {loadingPaginated && !paginatedData ? (
            viewMode === "list" ? (
              <div className="overflow-hidden bg-white border rounded-2xl border-slate-200/80">
                <EmployeeTable
                  employees={[]}
                  isLoading={true}
                  onOpenDetail={handleOpenDetail}
                  canManageInvites={canManageInvites}
                />
              </div>
            ) : (
              <EmployeeCardSkeleton />
            )
          ) : currentEmployees.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-16 text-center border border-dashed bg-white border-slate-200 rounded-2xl">
              <div className="flex items-center justify-center w-12 h-12 mb-3 bg-slate-50 border rounded-xl border-slate-200/80">
                <Users className="w-5 h-5 text-slate-400" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900">No employees found</h3>
              <p className="max-w-sm mt-1 text-xs text-slate-500">
                Try adjusting your search or filter criteria.
              </p>
            </div>
          ) : viewMode === "list" ? (
            <div className="relative overflow-hidden bg-white border rounded-2xl border-slate-200/80">
              {(loadingPaginated || isFetching) && (
                <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] z-10 flex items-center justify-center pointer-events-none" />
              )}
              <EmployeeTable
                employees={currentEmployees}
                isLoading={false}
                onOpenDetail={handleOpenDetail}
                canManageInvites={canManageInvites}
              />
              <EmployeePagination
                currentPage={page}
                totalPages={paginatedData?.totalPages || 1}
                totalCount={paginatedData?.totalCount || 0}
                limit={limit}
                onPageChange={handlePageChange}
                onLimitChange={handleLimitChange}
                pageSizeOptions={[10, 25, 50, 100]}
                embedded
              />
            </div>
          ) : (
            <>
              <motion.div
                className="relative grid gap-4 md:grid-cols-2 lg:grid-cols-3"
                variants={containerVariants}
                initial="hidden"
                animate="show"
              >
                {(loadingPaginated || isFetching) && (
                  <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] z-10 flex items-center justify-center pointer-events-none -m-2 p-2 rounded-xl" />
                )}
                {currentEmployees.map((employee) => (
                  <motion.div key={employee.id} variants={itemVariants}>
                    <EmployeeCard employee={employee} onOpenDetail={handleOpenDetail} />
                  </motion.div>
                ))}
              </motion.div>

              <EmployeePagination
                currentPage={page}
                totalPages={paginatedData?.totalPages || 1}
                totalCount={paginatedData?.totalCount || 0}
                limit={limit}
                onPageChange={handlePageChange}
                onLimitChange={handleLimitChange}
                pageSizeOptions={[10, 25, 50, 100]}
              />
            </>
          )}
        </motion.div>
      )}

      <BulkImportDialog
        open={showImportDialog}
        onClose={() => setShowImportDialog(false)}
        onImport={(data) => bulkCreateEmployeesMutation.mutate(data)}
        isImporting={bulkCreateEmployeesMutation.isPending}
        templates={templates}
        departments={departments}
      />

      <InviteEmployeeDialog open={showInviteDialog} onClose={() => setShowInviteDialog(false)} />

      <EmployeeQuickPreviewSheet
        employee={selectedEmployee}
        isOpen={Boolean(selectedEmployeeId)}
        onClose={handleCloseDetail}
      />
    </motion.div>
  );
}
