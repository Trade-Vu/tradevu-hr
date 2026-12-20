import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users } from "lucide-react";
import { PAGE_ROUTES } from "@/constants/pageRoutes";
import { toast } from "sonner";
import InviteHRModal from "@/components/dashboard/InviteHRModal";
import { useDepartmentsManagement } from "@/components/settings/departments/useDepartmentsManagement";
import CreateDepartmentDialog from "@/components/settings/departments/CreateDepartmentDialog";
import DepartmentCard from "@/components/settings/departments/DepartmentCard";
import DepartmentDetailDialog from "@/components/settings/departments/DepartmentDetailDialog";
import DeleteDepartmentDialog from "@/components/settings/departments/DeleteDepartmentDialog";

export default function SettingsDepartments() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const currentUserRole = user?.role || "HR_ADMIN";

  const [selectedDeptId, setSelectedDeptId] = useState(null);
  const [deptToDelete, setDeptToDelete] = useState(null);
  const [inviteModalState, setInviteModalState] = useState({
    open: false,
    initialEmail: "",
    isResend: false,
    defaultFullName: "",
    defaultJobTitle: "",
  });

  const {
    deptLoading,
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
  } = useDepartmentsManagement({
    onDeleteSuccess: (deletedId) => {
      if (selectedDeptId === deletedId) setSelectedDeptId(null);
      setDeptToDelete(null);
    },
  });

  const selectedDept = departments.find((d) => d.id === selectedDeptId) || null;

  const handleOpenInviteHR = () => {
    setInviteModalState({
      open: true,
      initialEmail: "",
      isResend: false,
      defaultFullName: "",
      defaultJobTitle: "Head of People",
    });
  };

  const handleResendHRInvite = (admin) => {
    if (admin.isActive) {
      toast.error("This user is already active on the platform and cannot be reinvited.");
      return;
    }
    setInviteModalState({
      open: true,
      initialEmail: admin.email,
      isResend: true,
      defaultFullName: admin.fullName && admin.fullName !== admin.email ? admin.fullName : "",
      defaultJobTitle: admin.jobTitle || "Head of People",
    });
  };

  const handleNavigateEmployee = (employeeId) => {
    navigate(`${PAGE_ROUTES.EMPLOYEE_DETAIL}?id=${employeeId}`);
  };

  return (
    <Card className="border-slate-200">
      <CardHeader className="border-b border-slate-200">
        <div className="flex items-center justify-between">
          <CardTitle>Departments & Hierarchy</CardTitle>
          <CreateDepartmentDialog employees={employees} createDeptMutation={createDeptMutation} />
        </div>
      </CardHeader>

      <CardContent className="p-6">
        {deptLoading ? (
          <p>Loading...</p>
        ) : departments.length === 0 ? (
          <div className="py-8 text-center">
            <Users className="w-12 h-12 mx-auto mb-3 text-slate-300" />
            <p className="text-slate-500">No departments found.</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {departments.map((dept) => (
              <DepartmentCard
                key={dept.id}
                dept={dept}
                currentUserRole={currentUserRole}
                hrAdminsList={hrAdminsList}
                activeHrCount={activeHrCount}
                pendingHrCount={pendingHrCount}
                approvePending={approveDeptMutation.isPending}
                deletePending={deleteDeptMutation.isPending}
                onApprove={(id) => approveDeptMutation.mutate(id)}
                onDelete={setDeptToDelete}
                onViewDetails={setSelectedDeptId}
                onOpenInviteHR={handleOpenInviteHR}
                onResendHRInvite={handleResendHRInvite}
              />
            ))}
          </div>
        )}
      </CardContent>

      <DepartmentDetailDialog
        selectedDept={selectedDept}
        onClose={() => setSelectedDeptId(null)}
        employees={employees}
        hrAdminsList={hrAdminsList}
        currentUserRole={currentUserRole}
        updateDeptMutation={updateDeptMutation}
        updateCapacityMutation={updateCapacityMutation}
        deletePending={deleteDeptMutation.isPending}
        onDeleteRequest={setDeptToDelete}
        onOpenInviteHR={handleOpenInviteHR}
        onResendHRInvite={handleResendHRInvite}
        onNavigateEmployee={handleNavigateEmployee}
      />

      <DeleteDepartmentDialog
        deptToDelete={deptToDelete}
        isPending={deleteDeptMutation.isPending}
        onCancel={() => setDeptToDelete(null)}
        onConfirm={(id) => deleteDeptMutation.mutate(id)}
      />

      <InviteHRModal
        open={inviteModalState.open}
        onOpenChange={(open) => setInviteModalState((prev) => ({ ...prev, open }))}
        initialEmail={inviteModalState.initialEmail}
        isResend={inviteModalState.isResend}
        defaultFullName={inviteModalState.defaultFullName}
        defaultJobTitle={inviteModalState.defaultJobTitle}
        onSuccess={invalidateAll}
      />
    </Card>
  );
}
